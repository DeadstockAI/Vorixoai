import { useEffect, useState } from "react";
import { minimumPeers, storeNiches } from "../data/storeBenchmarks";
import { workspaceRequest } from "../services/workspace";
import "./StoreBenchmark.css";

function BenchmarkResults({ report }) {
  return (
    <div className="store-benchmark-results">
      <div className="store-benchmark-score">
        <span>Store score</span>
        <strong>{report.score}<small> / 100</small></strong>
        <span>50 means you match the niche average.</span>
      </div>
      <div className="store-benchmark-comparison">
        {[["Your 30-day sell-through", report.sellThrough], ["Niche average", report.average]].map(([label, value]) => (
          <div key={label}>
            <div><span>{label}</span><strong>{value}%</strong></div>
            <div className="store-benchmark-track" aria-hidden="true"><span style={{ width: `${value}%` }} /></div>
          </div>
        ))}
        {!report.demo && <p>Compared with {report.peerCount} opted-in peer stores.</p>}
      </div>
    </div>
  );
}

export function DemoStoreBenchmark({ report }) {
  return (
    <section className="store-benchmark" aria-label="Demo store benchmark">
      <h2>Store benchmark</h2>
      <p>Example comparison with a sample niche average.</p>
      <BenchmarkResults report={report} />
    </section>
  );
}

export default function StoreBenchmark() {
  const [report, setReport] = useState(null);
  const [niche, setNiche] = useState("");
  const [csvLast30Days, setCsvLast30Days] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    workspaceRequest("store-benchmark", { action: "status" })
      .then((result) => {
        if (!mounted) return;
        setReport(result);
        setNiche(result.niche ?? "");
      })
      .catch((err) => { if (mounted) setError(err.message); });
    return () => { mounted = false; };
  }, []);

  async function update(action) {
    setError("");
    setBusy(true);
    try {
      const result = await workspaceRequest("store-benchmark", { action, niche, csvLast30Days });
      setReport(result);
      if (action === "leave") setCsvLast30Days(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="store-benchmark" aria-labelledby="store-benchmark-title">
      <h2 id="store-benchmark-title">Store benchmark</h2>
      <p>Compare how much of your inventory sold over 30 days with stores in the same niche.</p>
      {report?.ready && <BenchmarkResults report={report} />}
      {report?.enrolled && !report.ready && (
        <p role="status">{report.stale
          ? "Refresh your benchmark with current inventory to compare again."
          : `Your sell-through is ${report.sellThrough}%. A score will appear when at least ${minimumPeers} other stores in your niche have shared recent data.`}</p>
      )}
      <details open={!report?.ready || undefined}>
        <summary>{report?.enrolled ? "Benchmark settings" : "Join the benchmark"}</summary>
        <p>Other stores only see the group average. Your store name and product details aren’t displayed. You can leave at any time.</p>
        <form onSubmit={(event) => { event.preventDefault(); update("publish"); }}>
          <label>Store niche
            <select required value={niche} onChange={(event) => setNiche(event.target.value)}>
              <option value="">Select a niche</option>
              {Object.entries(storeNiches).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="store-benchmark-checkbox">
            <input type="checkbox" checked={csvLast30Days} onChange={(event) => setCsvLast30Days(event.target.checked)} />
            My uploaded CSV contains the last 30 days of sales
          </label>
          <div className="store-benchmark-actions">
            <button type="submit" disabled={busy}>{report?.enrolled ? "Refresh benchmark" : "Opt in and compare"}</button>
            {report?.enrolled && <button type="button" disabled={busy} onClick={() => update("leave")}>Leave benchmark</button>}
          </div>
        </form>
      </details>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
