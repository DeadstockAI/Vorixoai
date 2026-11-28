import "./RecommendationEvidence.css";

const count = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function RecommendationEvidence({ evidence }) {
  if (!evidence) {
    return <p className="recommendation-evidence">No inventory figures were saved with this recommendation.</p>;
  }

  const { quantity, unitsSold, cost, price, salesWindowDays } = evidence;
  const facts = [
    ["In stock", quantity, count],
    [salesWindowDays ? `Units sold · ${salesWindowDays} days` : "Units sold", unitsSold, count],
    ["Unit cost", cost, dollars],
    ...(Number.isFinite(price) ? [["Selling price", price, dollars]] : []),
  ];

  return (
    <div className="recommendation-evidence">
      <strong>Inventory behind this recommendation</strong>
      <dl>
        {facts.map(([label, value, format]) => (
          <div key={label}><dt>{label}</dt><dd>{Number.isFinite(value) ? format.format(value) : "Unavailable"}</dd></div>
        ))}
      </dl>
      {Number.isFinite(unitsSold) && !salesWindowDays && <small>The sales period wasn’t provided.</small>}
      {!Number.isFinite(unitsSold) && <small>Sales data is missing, so demand is uncertain.</small>}
      {!Number.isFinite(cost) && <small>Check your unit cost before applying a discount.</small>}
    </div>
  );
}
