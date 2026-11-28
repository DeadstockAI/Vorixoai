import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { nextRecommendation, recommendationKey, recommendationStatuses } from "../data/recommendationStatus";
import "./RecommendationWorkflow.css";

export function NextRecommendation({ recommendations, statuses, to }) {
  const next = nextRecommendation(recommendations, statuses);
  return (
    <section className="recommendation-next" aria-label="Next step">
      <div>
        <h2>Next step</h2>
        {next ? <p><strong>{next.product}</strong> · {next.action}</p> : (
          <p>{recommendations.length ? "You’ve reviewed every recommendation from your latest scan." : "Run an inventory scan to get your first recommendation."}</p>
        )}
      </div>
      <Link to={next ? `${to}?focus=${encodeURIComponent(recommendationKey(next))}` : to}>
        {next ? "Review recommendation" : "Open recommendations"} <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

export function RecommendationStatusPicker({ item, status, onStatus }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(event) {
    setBusy(true);
    setError("");
    try {
      await onStatus(recommendationKey(item), event.target.value);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="recommendation-status-control">
      <label>Status <select aria-label={`Status for ${item.product}`} value={status ?? "To do"} onChange={change} disabled={busy}>
        {recommendationStatuses.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function RecommendationCard({ item, className, children }) {
  const [params] = useSearchParams();
  const focused = params.get("focus") === recommendationKey(item);
  const card = useRef(null);
  useEffect(() => {
    if (focused) {
      card.current?.focus({ preventScroll: true });
      card.current?.scrollIntoView({ block: "center" });
    }
  }, [focused]);

  return (
    <article ref={card} className={`recommendation-tile ${className ?? ""}`} data-recommendation-focus={focused || undefined} tabIndex={focused ? -1 : undefined}>
      {children}
    </article>
  );
}

export function RecommendationHeading({ item, to }) {
  const priority = item.priority ?? "Medium";
  return (
    <header className="recommendation-tile-heading">
      <div>
        {to ? <Link to={to} className="recommendation-tile-product">{item.product} <span aria-hidden="true">↗</span></Link>
          : <p className="recommendation-tile-product">{item.product}</p>}
        <h3>{item.action}</h3>
      </div>
      <span className="recommendation-tile-priority" data-priority={priority.toLowerCase()}>{priority} priority</span>
    </header>
  );
}
