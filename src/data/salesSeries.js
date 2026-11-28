const dayMs = 86400000;

export const salesRanges = {
  3: "Last 3 Days",
  7: "Last 7 Days",
  30: "Last 30 Days",
  "3m": "Last 3 Months",
  "6m": "Last 6 Months",
  "12m": "Last Year",
  "36m": "Last 3 Years",
  total: "Total",
};

export function dailySalesSeries(days, length, now = Date.now()) {
  return Array.from({ length }, (_, index) => {
    const date = new Date(now - (length - 1 - index) * dayMs).toISOString().slice(0, 10);
    const value = days?.[date];
    return { date, units: Number.isFinite(value) ? value : null };
  });
}

export function salesRangeDays(days, range, now = Date.now()) {
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  if (range === "total") {
    const first = Object.keys(days ?? {}).sort()[0];
    return first ? Math.max(1, (today - Date.parse(first)) / dayMs + 1) : 1;
  }
  if (!range.endsWith("m")) return Number(range);
  const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - parseInt(range, 10), 1));
  const monthEnd = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0));
  monthStart.setUTCDate(Math.min(today.getUTCDate(), monthEnd.getUTCDate()));
  return (today - monthStart) / dayMs + 1;
}

export function availableSalesSeries(days, range, now = Date.now()) {
  const series = dailySalesSeries(days, salesRangeDays(days, range, now), now);
  const firstReported = series.findIndex(({ units }) => units !== null);
  if (firstReported === -1) return [];
  const lastReported = series.findLastIndex(({ units }) => units !== null);
  return series.slice(firstReported, lastReported + 1);
}

export function getDemoSales() {
  return Object.fromEntries(dailySalesSeries({}, 1461).map(({ date }, index) => {
    const units = Math.round(18 + index * 0.013 + Math.sin(index * 0.028) * 8 + Math.sin(index * 0.37) * 5 + Math.cos(index * 1.7) * 2);
    return [date, units];
  }));
}
