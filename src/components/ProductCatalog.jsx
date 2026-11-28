import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./ProductCatalog.css";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

function ProductPhoto({ product }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="product-photo" aria-hidden="true">
      {product.imageUrl && !failed ? (
        <img src={product.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span>{product.product.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
}

export function ProductCatalog({ products, selectedId, productLink }) {
  return (
    <ul className="product-catalog-grid">
      {products.map((product) => (
        <li key={product.id}>
          <Link to={productLink(product.id)} aria-current={selectedId === product.id ? "true" : undefined}>
            <ProductPhoto key={product.imageUrl} product={product} />
            <div className="product-card-caption">
              <strong>{product.product}</strong>
              <span>{product.quantity} in stock · {product.status}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProductDetails({ product, closeTo }) {
  const heading = useRef(null);
  const titleId = useId();

  useEffect(() => {
    heading.current?.focus();
  }, [product.id]);

  const { quantity, unitsSold, price, cost, status } = product;
  const totalUnits = unitsSold == null ? 0 : quantity + unitsSold;
  const metrics = [
    ["Inventory status", status],
    ["Units in stock", quantity],
    [product.salesWindowDays ? "Units sold (30 days)" : "Units sold", unitsSold ?? "Unavailable"],
    ["Sell-through", totalUnits ? percent.format(unitsSold / totalUnits) : "—"],
    ["Unit cost", cost == null ? "Unavailable" : currency.format(cost)],
    ["Unit price", currency.format(price)],
    ["Stock cost", cost == null ? "Unavailable" : currency.format(quantity * cost)],
    ["Retail value on hand", currency.format(quantity * price)],
  ];
  let nextStep = "Monitor sales and stock levels before placing your next order.";
  if (unitsSold == null) {
    nextStep = "Import sales data to assess demand and decide whether stock needs attention.";
  } else if (quantity === 0) {
    nextStep = unitsSold > 0
      ? "Check recent demand and supplier lead times before deciding how much to reorder."
      : "Check whether this product should stay in the catalog before restocking.";
  } else if (status === "At Risk") {
    nextStep = "Check your margin, then test a small markdown or bundle before ordering more.";
  } else if (status === "Slow Moving") {
    nextStep = "Try featuring this product alongside a bestseller and check whether sales improve.";
  }

  return (
    <section className="product-details" aria-labelledby={titleId}>
      <ProductPhoto key={product.imageUrl} product={product} />
      <div>
        <div className="product-details-heading">
          <h2 id={titleId} ref={heading} tabIndex={-1}>{product.product}</h2>
          <Link to={closeTo}>Close details</Link>
        </div>
        <dl>
          {metrics.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p><strong>Suggested next step</strong><br />{nextStep}</p>
      </div>
    </section>
  );
}
