import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ProductCatalog, ProductDetails } from "../components/ProductCatalog";
import { changedStore, originalStore } from "../data/mockShopifyStore";
import { mapShopifyVariant, reconcileShopifyCatalog } from "../data/shopifyCatalog";
import { calculateInventoryStatus } from "../services/inventory";
import DemoWorkspace from "./DemoWorkspace";
import "./MockStore.css";

export default function MockStore() {
  const [params, setParams] = useSearchParams();
  const [staged, setStaged] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const source = staged ? changedStore : originalStore;
  const selected = catalog.find((item) => item.id === params.get("product"));

  function productLink(id) {
    return { search: id ? new URLSearchParams({ product: id }).toString() : "" };
  }

  function syncCatalog() {
    const sales = new Map(source.map((item) => [item.id, item.unitsSold]));
    const incoming = source.map((item) => mapShopifyVariant(item, sales));
    const result = reconcileShopifyCatalog(catalog, incoming);
    setCatalog(result.products.map((item) => ({ ...item, status: calculateInventoryStatus(item) })));
    setReceipt({
      added: result.added.length,
      updated: result.updated.length,
      removed: result.removed.length,
      unchanged: result.products.length - result.added.length - result.updated.length,
    });
    if (selected && result.removed.includes(selected.id)) setParams({}, { replace: true });
  }

  function reset() {
    setStaged(false);
    setCatalog([]);
    setReceipt(null);
    setParams({}, { replace: true });
  }

  return (
    <DemoWorkspace page="Mock Shopify store">
      <header className="demo-header">
        <div>
          <h1>Mock Shopify store</h1>
          <p>Try a Shopify catalog sync locally with sample products, photos, stock, and 30-day sales.</p>
        </div>
        <Link className="demo-button" to="/demo/inventory">Back to demo inventory</Link>
      </header>

      <div className="mock-store-panels">
        <section className="demo-panel" aria-labelledby="mock-source-title">
          <h2 id="mock-source-title">Sample store</h2>
          <p>{staged ? "The daypack has new sales and stock. The 750 mL bottle replaces the 500 mL bottle." : "Sync these products first, then stage changes and sync again."}</p>
          <ul className="mock-store-source">
            {source.map((item) => (
              <li key={item.id}><strong>{item.product.title}{item.title === "Default Title" ? "" : ` · ${item.title}`}</strong>
                <span>{item.inventoryQuantity} in stock · {item.unitsSold} sold</span></li>
            ))}
          </ul>
          <div className="mock-store-actions">
            <button type="button" className="demo-button" disabled={!receipt || staged} onClick={() => setStaged(true)}>Stage store changes</button>
            <button type="button" className="demo-button" onClick={reset}>Reset test</button>
          </div>
        </section>

        <section className="demo-panel" aria-labelledby="mock-sync-title">
          <h2 id="mock-sync-title">Vorixo sync</h2>
          <p>Sync updates the mock catalog by Shopify variant ID. Repeating it with the same data should show zero changes.</p>
          <div className="mock-store-actions">
            <button type="button" className="demo-button demo-button-primary" onClick={syncCatalog}>Sync catalog</button>
          </div>
          <div role="status" className="mock-sync-result">
            {receipt ? `${receipt.added} added · ${receipt.updated} updated · ${receipt.removed} removed · ${receipt.unchanged} unchanged` : "No sync run yet."}
          </div>
        </section>
      </div>

      {selected && <ProductDetails product={selected} closeTo={productLink()} />}

      <section className="demo-panel" aria-labelledby="mock-catalog-title">
        <div className="demo-panel-heading demo-section-heading">
          <h2 id="mock-catalog-title">Imported catalog</h2>
          <span>{catalog.length} product variants</span>
        </div>
        {catalog.length ? (
          <ProductCatalog products={catalog} selectedId={selected?.id} productLink={productLink} />
        ) : <p>Run your first sync to see imported products.</p>}
      </section>
    </DemoWorkspace>
  );
}
