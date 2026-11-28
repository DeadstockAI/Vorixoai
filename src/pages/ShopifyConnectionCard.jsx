import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { confirmCurrentPassword } from "../services/auth";
import { workspaceRequest } from "../services/workspace";

export default function ShopifyConnectionCard() {
  const [params] = useSearchParams();
  const callback = params.get("shopify");
  const [connection, setConnection] = useState(null);
  const [shop, setShop] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;
    workspaceRequest("shopify-connection", { action: "status" })
      .then((result) => { if (mounted) setConnection(result); })
      .catch((err) => { if (mounted) setMessage(err.message); });
    if (callback === "connected") {
      workspaceRequest("shopify-import", {}).catch(() => {
        if (mounted) setMessage("Shopify is connected. Open Inventory to retry the first sync.");
      });
    }
    return () => { mounted = false; };
  }, [callback]);

  async function manage(event) {
    event.preventDefault();
    if (busy || !password) return;
    const action = connection.shop ? "disconnect" : "start";
    setBusy(true);
    setMessage("");
    try {
      await confirmCurrentPassword(password);
      const result = await workspaceRequest("shopify-connection", { action, shop });
      if (result.url) window.location.assign(result.url);
      else {
        setConnection((current) => ({ ...current, shop: null }));
        setMessage("Shopify disconnected. Previously imported products are still in Inventory.");
      }
    } catch (err) {
      setMessage(err.code?.startsWith("auth/") ? "Couldn’t confirm your password." : err.message);
    } finally {
      setPassword("");
      setBusy(false);
    }
  }

  return (
    <section className="inventory-panel">
      <h2>Shopify</h2>
      <p>Approve read-only access in Shopify to import products and stock into this workspace.</p>
      {connection?.shop && <p>Connected to <strong>{connection.shop}</strong>.</p>}
      {connection?.available === false && <p>Shopify authorization is awaiting server setup.</p>}
      {callback === "failed" && !message && <p role="status">Shopify didn’t finish authorization. Try connecting again.</p>}
      {message && <p role="status">{message}</p>}
      {(connection?.available || connection?.shop) && (
        <form onSubmit={manage}>
          {!connection.shop && (
            <label className="connect-store-key">Shopify store hostname
              <input type="text" placeholder="your-store.myshopify.com" autoCapitalize="none" value={shop}
                onChange={(event) => setShop(event.target.value)} required disabled={busy} />
            </label>
          )}
          <label className="connect-store-key">Confirm your Vorixo password
            <input type="password" autoComplete="current-password" value={password}
              onChange={(event) => setPassword(event.target.value)} required disabled={busy} />
          </label>
          <div className="connect-store-actions">
            <button className="inventory-upload-button" type="submit" disabled={busy}>
              {connection.shop ? "Disconnect Shopify" : "Authorize in Shopify"}
            </button>
            {connection.shop && <Link to="/inventory">Open inventory</Link>}
          </div>
        </form>
      )}
    </section>
  );
}
