import {
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import demoInventory from "../data/demoInventory";

import "./DemoInventory.css";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function DemoInventory() {
  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState("All");

  const filteredProducts =
    useMemo(() => {
      const searchValue =
        search.toLowerCase().trim();

      return demoInventory.filter(
        (product) => {
          const matchesSearch =
            !searchValue ||
            product.product
              .toLowerCase()
              .includes(searchValue);

          const matchesFilter =
            filter === "All" ||
            product.status === filter;

          return (
            matchesSearch &&
            matchesFilter
          );
        }
      );
    }, [search, filter]);

  const inventoryCost =
    demoInventory.reduce(
      (total, item) =>
        total +
        item.quantity * item.cost,
      0
    );

  const retailValue =
    demoInventory.reduce(
      (total, item) =>
        total +
        item.quantity * item.price,
      0
    );

  const needsAttention =
    demoInventory.filter(
      (item) =>
        item.status === "At Risk" ||
        item.status === "Slow Moving"
    ).length;

  return (
    <div className="demo-inventory-shell">
      <aside className="demo-inventory-sidebar">
        <div>
          <Link
            to="/"
            className="demo-inventory-brand"
          >
            <span>Vori</span>
            <strong>x</strong>
            <span>o</span>
            <strong>AI</strong>
          </Link>

          <div className="demo-inventory-mode">
            <span>INTERACTIVE DEMO</span>
            <strong>
              Sample Workspace
            </strong>
          </div>

          <nav className="demo-inventory-nav">
            <Link to="/demo">
              <span>01</span>

              <div>
                <strong>Overview</strong>
                <small>
                  Business summary
                </small>
              </div>
            </Link>

            <Link
              to="/demo/inventory"
              className="active"
            >
              <span>02</span>

              <div>
                <strong>Inventory</strong>
                <small>
                  Explore sample products
                </small>
              </div>
            </Link>

            <Link to="/demo#demo-recommendations">
              <span>03</span>

              <div>
                <strong>
                  Recommendations
                </strong>
                <small>
                  Sample opportunities
                </small>
              </div>
            </Link>
          </nav>
        </div>

        <div className="demo-inventory-bottom">
          <Link to="/#pricing">
            Start with Vorixo
            <span>→</span>
          </Link>

          <Link
            to="/"
            className="demo-inventory-back"
          >
            ← Back to website
          </Link>
        </div>
      </aside>

      <main className="demo-inventory-main">
        <div className="demo-inventory-topbar">
          <div>
            <span>VORIXO PRODUCT DEMO</span>

            <strong>
              Sample Inventory Workspace
            </strong>
          </div>

          <div>
            <span>DEMO DATA</span>

            <Link to="/#pricing">
              Start Free Trial →
            </Link>
          </div>
        </div>

        <header className="demo-inventory-header">
          <div>
            <span>SAMPLE INVENTORY</span>

            <h1>
              Explore the inventory.
            </h1>

            <p>
              Search and filter the same
              example products used throughout
              the Vorixo demo.
            </p>
          </div>

          <Link to="/demo">
            ← Overview
          </Link>
        </header>

        <section className="demo-inventory-stats">
          <article>
            <span>PRODUCTS</span>
            <strong>
              {demoInventory.length}
            </strong>
            <p>Example products</p>
          </article>

          <article>
            <span>INVENTORY COST</span>
            <strong>
              {money(inventoryCost)}
            </strong>
            <p>Sample stock cost</p>
          </article>

          <article>
            <span>RETAIL VALUE</span>
            <strong>
              {money(retailValue)}
            </strong>
            <p>Sample retail value</p>
          </article>

          <article className="demo-inventory-purple">
            <span>NEEDS ATTENTION</span>
            <strong>
              {needsAttention}
            </strong>
            <p>
              Slow-moving or at-risk
            </p>
          </article>
        </section>

        <section className="demo-inventory-panel">
          <div className="demo-inventory-panel-header">
            <div>
              <span>PRODUCT CATALOG</span>
              <h2>Demo inventory</h2>
            </div>

            <span>
              {filteredProducts.length} of{" "}
              {demoInventory.length} products
            </span>
          </div>

          <div className="demo-inventory-tools">
            <div>
              <label htmlFor="demo-search">
                Search products
              </label>

              <input
                id="demo-search"
                type="text"
                placeholder="Search by product name..."
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="demo-filter">
                Status
              </label>

              <select
                id="demo-filter"
                value={filter}
                onChange={(event) =>
                  setFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All statuses
                </option>

                <option value="Healthy">
                  Healthy
                </option>

                <option value="Slow Moving">
                  Slow Moving
                </option>

                <option value="At Risk">
                  At Risk
                </option>
              </select>
            </div>
          </div>

          <div className="demo-inventory-table-wrap">
            <table className="demo-inventory-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>QUANTITY</th>
                  <th>COST</th>
                  <th>PRICE</th>
                  <th>UNITS SOLD</th>
                  <th>STOCK COST</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(
                  (product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="demo-product">
                          <span>
                            {product.product
                              .charAt(0)
                              .toUpperCase()}
                          </span>

                          <strong>
                            {product.product}
                          </strong>
                        </div>
                      </td>

                      <td>
                        {product.quantity}
                      </td>

                      <td>
                        {money(product.cost)}
                      </td>

                      <td>
                        {money(product.price)}
                      </td>

                      <td>
                        {product.unitsSold}
                      </td>

                      <td>
                        {money(
                          product.quantity *
                            product.cost
                        )}
                      </td>

                      <td>
                        <span
                          className={`demo-product-status ${product.status
                            .toLowerCase()
                            .replace(
                              /\s+/g,
                              "-"
                            )}`}
                        >
                          {product.status}
                        </span>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {filteredProducts.length ===
            0 && (
            <div className="demo-no-products">
              <strong>
                No matching products
              </strong>

              <p>
                Try another search or
                filter.
              </p>
            </div>
          )}
        </section>

        <div className="demo-inventory-cta">
          <div>
            <span>
              THIS IS SAMPLE DATA
            </span>

            <strong>
              Ready to analyze your own
              inventory?
            </strong>
          </div>

          <Link to="/#pricing">
            Start Free Trial
            <span>→</span>
          </Link>
        </div>
      </main>
    </div>
  );
}

export default DemoInventory;