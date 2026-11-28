import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { availableSalesSeries, salesRanges } from "../data/salesSeries";
import "./LandingDashboardPreview.css";
import "./DashboardPreview.css";

const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const longDateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const yearLabel = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "UTC" });

function salesDateTicks(series, range) {
  if (series.length <= 7) return series.map(({ date }, day) => ({ day, label: dateLabel.format(new Date(date)) }));

  const last = series.length - 1;
  const monthInterval = range === "3m" || range === "6m" ? 1 : series.length <= 366 ? 3 : 12;
  const ticks = [];
  for (let day = 1; day < last; day++) {
    const date = new Date(series[day].date);
    if (series.length <= 31 ? day % 7 !== 0
      : date.getUTCDate() !== 1 || date.getUTCMonth() % monthInterval !== 0) continue;
    const format = series.length <= 31 ? dateLabel : monthInterval === 12 ? yearLabel : monthLabel;
    ticks.push({ day, label: format.format(date) });
  }
  const endpoint = series.length <= 31 ? dateLabel : longDateLabel;
  const edgeGap = last * 0.12;
  return [
    { day: 0, label: endpoint.format(new Date(series[0].date)) },
    ...ticks.filter(({ day }) => day >= edgeGap && last - day >= edgeGap),
    { day: last, label: endpoint.format(new Date(series[last].date)) },
  ];
}

function SalesChart({ days, range, sample }) {
  const [now] = useState(Date.now);
  const [activeIndex, setActiveIndex] = useState(null);
  const series = availableSalesSeries(days, range, now);
  const recorded = series.filter(({ units }) => units !== null);
  const bucketSize = Math.max(1, Math.ceil(series.length / 90));
  const plot = [];
  for (let start = 0; start < series.length; start += bucketSize) {
    const bucket = series.slice(start, start + bucketSize);
    const known = bucket.filter(({ units }) => units !== null);
    const sold = known.reduce((sum, day) => sum + day.units, 0);
    const units = known.length ? sold / known.length : null;
    plot.push({ date: bucket[0].date, end: bucket.at(-1).date, day: start + bucket.length - 1, units, sold, reported: known.length, length: bucket.length });
  }
  const peak = plot.reduce((max, { units }) => Math.max(max, units ?? 0), 0);
  const step = Math.max(1, Math.ceil(peak / 3.8));
  const max = step * 4;
  const x = (day) => series.length === 1 ? 500 : 5 + day * 990 / (series.length - 1);
  const y = (units) => 180 - units * 180 / max;
  const axisDate = series.length > 180 ? longDateLabel : dateLabel;

  const ticks = salesDateTicks(series, range);

  const active = plot[activeIndex];
  const activeX = active ? x(active.day) : 0;
  const tooltipDate = active && [active.date, ...(active.date === active.end ? [] : [active.end])]
    .map((date) => axisDate.format(new Date(date))).join(" – ");

  function showPoint(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width * 1000;
    const nearest = plot.reduce((best, point, index) =>
      Math.abs(x(point.day) - position) < Math.abs(x(plot[best].day) - position) ? index : best, 0);
    setActiveIndex(nearest);
  }

  function movePoint(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    setActiveIndex((index) => Math.min(plot.length - 1, Math.max(0, (index ?? 0) + direction)));
  }
  const total = recorded.reduce((sum, { units }) => sum + units, 0);

  return (
    <figure className="preview-sales-chart">
      <figcaption>
        <strong>{sample ? "Sample sales over time" : "Sales over time"}</strong>
        {recorded.length > 0 && <span>{total.toLocaleString()} units sold · {recorded.length} of {series.length} days reported</span>}
      </figcaption>
      {!recorded.length ? <p>No dated sales are available for this range. Connect a store that provides daily sales to populate the chart.</p> : (
        <>
          <p className="preview-sales-unit">{bucketSize === 1 ? "Units sold per day" : "Average units per reported day"}</p>
          <div className="preview-sales-plot">
            <div className="preview-sales-scale" aria-hidden="true">
              {[4, 3, 2, 1, 0].map((tick) => <span key={tick}>{(tick * step).toLocaleString()}</span>)}
            </div>
            <div className="preview-sales-interactive" tabIndex={0} role="group"
              aria-label="Sales graph. Use the left and right arrow keys to check sales."
              onPointerMove={showPoint} onPointerDown={showPoint} onPointerLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex((index) => index ?? plot.findIndex(({ units }) => units !== null))}
              onBlur={() => setActiveIndex(null)} onKeyDown={movePoint}>
            <svg className="preview-sales-line" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
              {plot.map(({ date, day, units }, index) => {
                if (units === null) return null;
                const previous = plot[index - 1]?.units;
                if (previous == null) {
                  if (plot[index + 1]?.units != null) return null;
                  return <line key={date} className="sales-flat" x1={x(day)} x2={x(day)} y1={y(units)} y2={y(units)} />;
                }
                const direction = units > previous ? "up" : units < previous ? "down" : "flat";
                return (
                  <line key={date} className={`sales-${direction}`}
                    x1={x(plot[index - 1].day)} y1={y(previous)} x2={x(day)} y2={y(units)} />
                );
              })}
              {active && (
                <g className="preview-sales-marker">
                  <line x1={activeX} x2={activeX} y1="0" y2="180" />
                  {active.units !== null && <line className="preview-sales-dot" x1={activeX} x2={activeX} y1={y(active.units)} y2={y(active.units)} />}
                </g>
              )}
            </svg>
            {active && (
              <div className="preview-sales-tooltip" role="status" style={{ left: `clamp(0px, ${activeX / 10}% - 82px, 100% - 164px)` }}>
                <strong>{tooltipDate}</strong>
                <span>{active.units === null ? "No sales data" : `${active.sold.toLocaleString()} units sold`}</span>
                {active.units !== null && active.length > 1 && (
                  <small>{active.units.toLocaleString(undefined, { maximumFractionDigits: 1 })} units/day · {active.reported} of {active.length} days</small>
                )}
              </div>
            )}
            </div>
            <div className="preview-sales-axis" aria-label="Dates in UTC">
              {ticks.map(({ day, label }) => (
                <span key={day} style={{ left: `${x(day) / 10}%` }}>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <details className="preview-sales-data">
            <summary>View daily totals</summary>
            <ul>{recorded.map(({ date, units }) => <li key={date}>{axisDate.format(new Date(date))} · {units.toLocaleString()}</li>)}</ul>
          </details>
        </>
      )}
    </figure>
  );
}

export default function DashboardPreview({
  stats,
  rows,
  salesDays,
  sampleSales = false,
  activityLabel = "Days",
  tableTitle = "Top Dead Stock Products",

  reportTo = "/demo",
  reportLabel = "View Full Report",
}) {
  const headingId = useId();
  const [range, setRange] = useState("30");
  const [salesDate, setSalesDate] = useState("");
  const salesOnDate = salesDays?.[salesDate];
  return (
    <div className="dashboard-preview-frame">
    <section className="landing-dashboard-preview workspace-dashboard-card" aria-labelledby={headingId}>
      <div className="preview-header">
        <h2 id={headingId}>Dashboard</h2>
        <select className="range-button" aria-label="Sales date range" value={range} onChange={(event) => setRange(event.target.value)}>
          {Object.entries(salesRanges).map(([days, label]) => <option key={days} value={days}>{label}</option>)}
        </select>
      </div>

      <div className="preview-stats">
        {stats.map(({ label, value, note, tone, to }) => {
          const content = <><p>{label}</p><h3>{value}</h3><small data-tone={tone}>{note}</small></>;
          return to ? <Link className="preview-stat" key={label} to={to}>{content}</Link>
            : <div className="preview-stat" key={label}>{content}</div>;
        })}
      </div>

      <form className="sales-date-lookup" onSubmit={(event) => {
        event.preventDefault();
        setSalesDate(new FormData(event.currentTarget).get("salesDate"));
      }}>
        <label>Find sales by date <input type="date" name="salesDate" required /></label>
        <button type="submit">Show sales</button>
        <span role="status">{salesDate && (Number.isFinite(salesOnDate)
          ? `${salesOnDate.toLocaleString()} ${salesOnDate === 1 ? "unit" : "units"} sold`
          : "No sales were reported for this date.")}</span>
      </form>
      <SalesChart key={range} days={salesDays} range={range} sample={sampleSales} />

      <div className="products-card">
        <h3>{tableTitle}</h3>
        <div className="preview-table-wrap">
          <table>
            <thead><tr>
              <th scope="col">Product</th>
              <th scope="col">{activityLabel}</th>
              <th scope="col">Recommendation</th>
              <th scope="col">Recovery</th>
            </tr></thead>
            <tbody>
              {!rows.length && <tr><td colSpan={4}>No products to review yet.</td></tr>}
              {rows.map(({ name, activity, action, recovery, productTo, actionTo }) => (
                <tr key={productTo ?? name}>
                  <th scope="row">{productTo ? <Link to={productTo}>{name}</Link> : name}</th>
                  <td className="preview-activity">{activity}</td>
                  <td>{actionTo ? <Link to={actionTo} className="tag">{action}</Link>
                    : <span className="tag">{action}</span>}</td>
                  <td>{recovery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Link to={reportTo} className="report-link">{reportLabel} <span aria-hidden="true">→</span></Link>
    </section>
    </div>
  );
}
