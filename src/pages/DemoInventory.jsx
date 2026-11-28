import { useContext } from "react";
import { ProductCatalog, ProductDetails } from "../components/ProductCatalog";
import { Link, useSearchParams } from "react-router-dom";
import demoInventory from "../data/demoInventory";
import DemoWorkspace from "./DemoWorkspace";
import { businessProposal, DemoActionContext } from "../data/demoActions";
import "./DemoInventory.css";

const statuses = ["All statuses", "Needs attention", "Healthy", "Slow Moving", "At Risk"];
export default function DemoInventory() {
  return <DemoWorkspace page="Inventory"><DemoCatalog /></DemoWorkspace>;
}

function DemoCatalog() {
  const { actionState } = useContext(DemoActionContext);
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const requestedStatus = params.get("status");
  const status = statuses.includes(requestedStatus) ? requestedStatus : statuses[0];
  const selectedProduct = demoInventory.find((item) => item.id === params.get("product"));
  const selected = actionState.applied && selectedProduct?.id === businessProposal.id
    ? { ...selectedProduct, price: businessProposal.price }
    : selectedProduct;

  const products = demoInventory.filter((item) => {
    const matchesSearch = item.product.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus = status === statuses[0] || item.status === status ||
      (status === "Needs attention" && ["Slow Moving", "At Risk"].includes(item.status));
    return matchesSearch && matchesStatus;
  });

  function updateFilter(name, value, replace = false) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace });
  }

  function productLink(id) {
    const next = new URLSearchParams(params);
    if (id) next.set("product", id);
    else next.delete("product");
    return { search: next.toString() };
  }

  return (
    <>
      <header className="demo-header">
        <div>
          <h1>Inventory</h1>
          <p>Browse sample products and see where stock needs attention.</p>
        </div>
        <Link to="/demo" className="demo-button">Back to overview</Link>
      </header>

      {selected && <ProductDetails product={selected} closeTo={productLink()} />}

      <section className="demo-panel" aria-labelledby="demo-catalog-title">
        <div className="demo-panel-heading">
          <h2 id="demo-catalog-title">Product catalog</h2>
          <span role="status">{products.length} of {demoInventory.length} products</span>
        </div>

        <div className="demo-inventory-tools">
          <label>
            Search products
            <input type="search" placeholder="Search by product name" value={search}
              onChange={(event) => updateFilter("q", event.target.value, true)} />
          </label>
          <label>
            Status
            <select value={status} onChange={(event) => updateFilter("status", event.target.value === statuses[0] ? "" : event.target.value)}>
              {statuses.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          {(search || status !== statuses[0]) && (
            <button type="button" className="demo-button" onClick={() => setParams(selected ? { product: selected.id } : {})}>
              Clear filters
            </button>
          )}
        </div>

        {products.length ? (
          <ProductCatalog products={products} selectedId={selected?.id} productLink={productLink} />
        ) : (
          <p className="demo-empty">No matching products. Try another search or status.</p>
        )}
      </section>
    </>
  );
}
