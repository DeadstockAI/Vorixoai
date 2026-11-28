import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "../components/AppSidebar";
import { workspaceRequest } from "../services/workspace";
import { confirmCurrentPassword } from "../services/auth";
import ShopifyConnectionCard from "./ShopifyConnectionCard";
import "./InventoryPage.css";
import "./ConnectStore.css";

const samplePayload = JSON.stringify({
  action: "sync",
  revision: 1,
  currency: "USD",
  products: [{ id: "SKU-001", name: "Canvas Daypack", quantity: 42, price: 48, cost: 19, unitsSold: 7 }],
}, null, 2);

export default function ConnectStore() {
  const [connection, setConnection] = useState(null);
  const [syncKey, setSyncKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    let mounted = true;
    workspaceRequest("standalone-store", { action: "status" })
      .then((result) => { if (mounted) setConnection(result); })
      .catch((err) => { if (mounted) setError(err.message); });
    return () => { mounted = false; };
  }, []);

  async function manageKey(action) {
    setBusy(true);
    setError("");
    setNotice("");
    setSyncKey("");
    try {
      await confirmCurrentPassword(password);
      const result = await workspaceRequest("standalone-store", { action });
      setConnection((current) => ({ ...current, active: result.active }));
      setSyncKey(result.key ?? "");
      setNotice(result.active ? "Sync key created." : "Sync key revoked. Previously imported products are still in Inventory.");
    } catch (err) {
      setError(err.code?.startsWith("auth/") ? "Couldn’t confirm your password. Check it and try again." : err.message);
    } finally {
      setPassword("");
      setBusy(false);
    }
  }

  return (
    <div className="inventory-shell">
      <AppSidebar />
      <main className="inventory-main connect-store">
        <header className="inventory-header">
          <div>
            <h1>Connect your store</h1>
            <p>Choose how Vorixo gets your inventory. This workspace belongs to your signed-in account.</p>
          </div>
          <Link className="inventory-upload-button" to="/dashboard">Continue to Overview <span aria-hidden="true">→</span></Link>
        </header>

        <div className="connect-store-options">
          <section className="inventory-panel">
            <h2>Upload a CSV</h2>
            <p>Use an inventory export from any store to get started.</p>
            <Link className="inventory-upload-button" to="/upload">Upload inventory</Link>
          </section>
          <ShopifyConnectionCard />
        </div>

        <section className="inventory-panel" aria-labelledby="standalone-title">
          <h2 id="standalone-title">Standalone store</h2>
          <p>If you can change your store’s backend, give it a private sync key so it can send inventory snapshots to this workspace.</p>
          {connection && (
            <p>{connection.active ? "Sync key active." : "No active sync key."}
              {connection.syncedAt && ` Last sync: ${new Date(connection.syncedAt).toLocaleString()} · ${connection.count} products.`}</p>
          )}
          <form onSubmit={(event) => { event.preventDefault(); manageKey("create-key"); }}>
            <label className="connect-store-key">Confirm your Vorixo password
              <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy} />
            </label>
            <div className="connect-store-actions">
            <button type="submit" className="inventory-upload-button" disabled={busy || !password}>{connection?.active ? "Replace sync key" : "Create sync key"}</button>
            {connection?.active && <button type="button" className="inventory-upload-button" disabled={busy || !password}
              onClick={() => manageKey("revoke-key")}>Revoke sync key</button>}
            </div>
          </form>
          {notice && <p role="status">{notice}</p>}
          {error && <p role="alert">{error}</p>}
          {syncKey && (
            <label className="connect-store-key">
              Copy this key now. Vorixo shows it once. Store it in your store’s server environment.
              <input readOnly value={syncKey} onFocus={(event) => event.target.select()} />
            </label>
          )}
          <details>
            <summary>Setup for your store developer</summary>
            <p>Send a POST request to <code>{window.location.origin}/api/standalone-store</code> with <code>Authorization: Bearer YOUR_SYNC_KEY</code> and <code>Content-Type: application/json</code>.</p>
            <p>Send a complete USD catalog of up to 240 products. Increase the revision for every new snapshot. Use stable product IDs. Products omitted in a newer snapshot are removed from the standalone catalog. Use 30-day units sold when available. An optional <code>imageUrl</code> can point to a public HTTPS photo.</p>
            <pre>{samplePayload}</pre>
          </details>
        </section>
      </main>
    </div>
  );
}
