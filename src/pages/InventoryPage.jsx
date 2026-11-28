import {
  useMemo,
  useState,
} from "react";

import { Link, useSearchParams } from "react-router-dom";

import { useLiveInventory } from "../services/liveInventory";
import AppSidebar from "../components/AppSidebar";
import { ProductCatalog, ProductDetails } from "../components/ProductCatalog";

import "./InventoryPage.css";

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function InventoryPage() {
  const [params, setParams] = useSearchParams();
  const { inventory, loading, error, syncMessage } = useLiveInventory({ refreshStore: true });
  const [search, setSearch] = useState("");
  const requestedStatus = params.get("status");
  const statusFilter = ["Needs attention", "Healthy", "Slow Moving", "At Risk"].includes(requestedStatus) ? requestedStatus : "All";

  const filteredInventory = useMemo(() => {
    const searchValue = search
      .trim()
      .toLowerCase();

    return inventory.filter((product) => {
      const productName = String(
        product.product || ""
      ).toLowerCase();

      const matchesSearch =
        !searchValue ||
        productName.includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        product.status === statusFilter ||
        (statusFilter === "Needs attention" && ["Slow Moving", "At Risk"].includes(product.status));

      return matchesSearch && matchesStatus;
    });
  }, [inventory, search, statusFilter]);

  const stats = useMemo(() => {
    const totalCost = inventory.reduce(
      (total, product) =>
        total +
        Number(product.quantity || 0) *
          Number(product.cost || 0),
      0
    );

    const totalRetailValue = inventory.reduce(
      (total, product) =>
        total +
        Number(product.quantity || 0) *
          Number(product.price || 0),
      0
    );

    const needsAttention = inventory.filter(
      (product) =>
        product.status === "At Risk" ||
        product.status === "Slow Moving"
    ).length;

    return {
      products: inventory.length,
      totalCost,
      totalRetailValue,
      needsAttention,
    };
  }, [inventory]);

  const selected = inventory.find((product) => product.id === params.get("product"));

  function productLink(id) {
    const next = new URLSearchParams(params);
    if (id) next.set("product", id);
    else next.delete("product");
    return { search: next.toString() };
  }

  return (
    <div className="inventory-shell">
      <AppSidebar />

      <main className="inventory-main">
        <header className="inventory-header">
          <div>
            <span className="inventory-eyebrow">
              INVENTORY
            </span>

            <h1>Inventory overview</h1>

            <p>
              Review your products, stock levels,
              value, and inventory health.
            </p>
          </div>

          <Link to="/upload" className="inventory-upload-button">
            Upload inventory <span>→</span>
          </Link>
        </header>
        {syncMessage && <p role="status">{syncMessage}</p>}

        <section className="inventory-stats">
          <article>
            <div className="inventory-stat-top">
              <span>PRODUCTS</span>
              <small>01</small>
            </div>

            <strong>{stats.products}</strong>

            <p>Products currently imported</p>
          </article>

          <article>
            <div className="inventory-stat-top">
              <span>INVENTORY COST</span>
              <small>02</small>
            </div>

            <strong>
              {formatMoney(stats.totalCost)}
            </strong>

            <p>Capital currently held in stock</p>
          </article>

          <article>
            <div className="inventory-stat-top">
              <span>RETAIL VALUE</span>
              <small>03</small>
            </div>

            <strong>
              {formatMoney(stats.totalRetailValue)}
            </strong>

            <p>Current inventory at retail price</p>
          </article>

          <article className="inventory-stat-highlight">
            <div className="inventory-stat-top">
              <span>NEEDS ATTENTION</span>
              <small>04</small>
            </div>

            <strong>{stats.needsAttention}</strong>

            <p>Slow-moving or at-risk products</p>
          </article>
        </section>

        {!loading && !error && selected && <ProductDetails product={selected} closeTo={productLink()} />}

        <section className="inventory-panel">
          <div className="inventory-panel-heading">
            <div>
              <span>PRODUCT CATALOG</span>
              <h2>Your inventory</h2>
            </div>

            <div className="inventory-result-count">
              {filteredInventory.length} of{" "}
              {inventory.length} products
            </div>
          </div>

          <div className="inventory-toolbar">
            <div className="inventory-search">
              <label htmlFor="inventory-search">
                Search products
              </label>

              <input
                id="inventory-search"
                type="text"
                value={search}
                placeholder="Search by product name..."
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <div className="inventory-filter">
              <label htmlFor="status-filter">
                Inventory status
              </label>

              <select
                id="status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setParams((current) => {
                    const next = new URLSearchParams(current);
                    if (event.target.value === "All") next.delete("status");
                    else next.set("status", event.target.value);
                    return next;
                  })
                }
              >
                <option value="All">
                  All statuses
                </option>

                <option value="Healthy">
                  Healthy
                </option>

                <option value="Needs attention">Needs attention</option>

                <option value="Slow Moving">
                  Slow Moving
                </option>

                <option value="At Risk">
                  At Risk
                </option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="inventory-state">
              <div className="inventory-loader" />
              <p>Loading inventory...</p>
            </div>
          ) : error ? (
            <div className="inventory-state inventory-error">
              <strong>
                Inventory unavailable
              </strong>
              <p>{error}</p>
            </div>
          ) : inventory.length === 0 ? (
            <div className="inventory-empty">
              <div className="inventory-empty-icon">
                +
              </div>

              <span>NO INVENTORY YET</span>

              <h2>
                Import your first inventory file.
              </h2>

              <p>
                Upload a CSV to start tracking
                products and inventory health.
              </p>

              <Link to="/upload">
                Upload inventory
                <span>→</span>
              </Link>
            </div>
          ) : (
            <>
              <ProductCatalog products={filteredInventory} selectedId={selected?.id} productLink={productLink} />

              {filteredInventory.length === 0 && (
                <div className="inventory-no-results">
                  <strong>
                    No matching products
                  </strong>

                  <p>
                    Try changing your search or
                    status filter.
                  </p>
                </div>
              )}

              <div className="inventory-footer">
                <span>
                  Showing{" "}
                  <strong>
                    {filteredInventory.length}
                  </strong>{" "}
                  products
                </span>

                <span>
                  {stats.needsAttention} need
                  attention
                </span>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default InventoryPage;
