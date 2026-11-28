import {
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { auth } from "../firebase";

import {
  cleanInventoryProduct,
  saveInventory,
} from "../services/inventory";

import AppSidebar from "../components/AppSidebar";

import "./UploadInventory.css";

const REQUIRED_COLUMNS = [
  "product",
  "quantity",
  "cost",
  "price",
  "unitssold",
];

function normalizeHeader(header) {
  return String(header || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

function parseCSVLine(line) {
  const values = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const character = line[i];
    const nextCharacter = line[i + 1];

    if (
      character === '"' &&
      insideQuotes &&
      nextCharacter === '"'
    ) {
      current += '"';
      i += 1;
      continue;
    }

    if (character === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (
      character === "," &&
      !insideQuotes
    ) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += character;
  }

  values.push(current.trim());

  return values;
}

function parseCSV(text) {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => line.trim() !== "");

  if (lines.length < 2) {
    throw new Error(
      "Your CSV needs a header row and at least one product."
    );
  }

  const rawHeaders = parseCSVLine(lines[0]);
  const headers = rawHeaders.map(normalizeHeader);

  const missingColumns = REQUIRED_COLUMNS.filter(
    (column) => !headers.includes(column)
  );

  if (missingColumns.length > 0) {
    const readableColumns = missingColumns.map(
      (column) => {
        if (column === "unitssold") {
          return "Units Sold";
        }

        return (
          column.charAt(0).toUpperCase() +
          column.slice(1)
        );
      }
    );

    throw new Error(
      `Missing required columns: ${readableColumns.join(
        ", "
      )}`
    );
  }

  const indexes = {
    product: headers.indexOf("product"),
    quantity: headers.indexOf("quantity"),
    cost: headers.indexOf("cost"),
    price: headers.indexOf("price"),
    unitsSold: headers.indexOf("unitssold"),
    imageUrl: headers.indexOf("imageurl"),
  };

  const products = [];

  for (
    let lineIndex = 1;
    lineIndex < lines.length;
    lineIndex += 1
  ) {
    const values = parseCSVLine(
      lines[lineIndex]
    );

    const productName = values[
      indexes.product
    ]?.trim();

    if (!productName) {
      continue;
    }

    const product = cleanInventoryProduct({
      product: productName,
      quantity: values[indexes.quantity],
      cost: values[indexes.cost],
      price: values[indexes.price],
      unitsSold: values[indexes.unitsSold],
      imageUrl: values[indexes.imageUrl],
    });

    products.push(product);
  }

  if (products.length === 0) {
    throw new Error(
      "Vorixo couldn't find any valid products in this CSV."
    );
  }

  return products;
}

function UploadInventory() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [fileName, setFileName] =
    useState("");

  const [products, setProducts] =
    useState([]);

  const [error, setError] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [dragging, setDragging] =
    useState(false);

  async function processFile(file) {
    setError("");
    setProducts([]);

    if (!file) {
      return;
    }

    if (
      !file.name
        .toLowerCase()
        .endsWith(".csv")
    ) {
      setFileName("");

      setError(
        "Please choose a CSV file."
      );

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileName("");

      setError(
        "That file is too large. Please use a CSV smaller than 5 MB."
      );

      return;
    }

    try {
      const text = await file.text();
      const parsedProducts = parseCSV(text);

      setFileName(file.name);
      setProducts(parsedProducts);
    } catch (err) {
      console.error(err);

      setFileName("");

      setError(
        err.message ||
          "Vorixo couldn't read this CSV."
      );
    }
  }

  function handleFileChange(event) {
    const file =
      event.target.files?.[0];

    processFile(file);

    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const file =
      event.dataTransfer.files?.[0];

    processFile(file);
  }

  async function handleSave() {
    const user = auth.currentUser;

    if (!user) {
      setError(
        "Please log in again before importing inventory."
      );

      return;
    }

    if (products.length === 0) {
      setError(
        "Choose a valid CSV before continuing."
      );

      return;
    }

    try {
      setSaving(true);
      setError("");

      await saveInventory(
        user.uid,
        products
      );

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Vorixo couldn't save your inventory."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="upload-shell">
      <AppSidebar />

      <main className="upload-main">
        <header className="upload-header">
          <div>
            <span className="upload-eyebrow">
              INVENTORY IMPORT
            </span>

            <h1>Upload inventory</h1>

            <p>
              Bring your inventory into Vorixo
              with a CSV file.
            </p>
          </div>

          <Link
            to="/inventory"
            className="upload-view-button"
          >
            View inventory
            <span>→</span>
          </Link>
        </header>

        <section className="upload-layout">
          <div className="upload-primary-card">
            <div className="upload-card-heading">
              <div>
                <span>01</span>

                <div>
                  <h2>Import your data</h2>

                  <p>
                    Select a CSV from your
                    computer or drag it below.
                  </p>
                </div>
              </div>

              <span className="upload-format-badge">
                CSV
              </span>
            </div>

            <div
              className={
                dragging
                  ? "upload-dropzone dragging"
                  : "upload-dropzone"
              }
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() =>
                setDragging(false)
              }
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                hidden
              />

              <div className="upload-file-icon">
                CSV
              </div>

              <h3>
                Drop your inventory file here
              </h3>

              <p>
                Or choose a CSV from your
                computer.
              </p>

              <button
                type="button"
                className="upload-choose-button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                Choose CSV
              </button>

              <span className="upload-limit">
                Maximum file size: 5 MB
              </span>
            </div>
          </div>

          <aside className="upload-requirements">
            <div className="upload-requirements-heading">
              <span>02</span>

              <div>
                <h2>Required columns</h2>

                <p>
                  Make sure your CSV includes
                  these five fields.
                </p>
              </div>
            </div>

            <div className="upload-column-list">
              <div>
                <strong>Product</strong>
                <span>Product or item name</span>
              </div>

              <div>
                <strong>Quantity</strong>
                <span>
                  Units currently in stock
                </span>
              </div>

              <div>
                <strong>Cost</strong>
                <span>Cost per unit</span>
              </div>

              <div>
                <strong>Price</strong>
                <span>Selling price per unit</span>
              </div>

              <div>
                <strong>Units Sold</strong>
                <span>
                  Units sold during your
                  measurement period
                </span>
              </div>
            </div>

            <div className="upload-help-box">
              <span>SUPPORTED NOW</span>

              <strong>CSV inventory files</strong>

              <p>
                Additional integrations and
                file types can be added later.
              </p>
            </div>
          </aside>
        </section>

        {error && (
          <div className="upload-error">
            <div className="upload-error-mark">
              !
            </div>

            <div>
              <strong>
                We couldn't use that file.
              </strong>

              <span>{error}</span>
            </div>
          </div>
        )}

        {products.length > 0 && (
          <section className="upload-ready">
            <div className="upload-ready-left">
              <div className="upload-ready-check">
                ✓
              </div>

              <div>
                <span>READY TO IMPORT</span>

                <h2>{fileName}</h2>

                <p>
                  Vorixo found{" "}
                  <strong>
                    {products.length}
                  </strong>{" "}
                  valid products.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="upload-save-button"
            >
              {saving
                ? "Importing..."
                : "Import Inventory"}

              {!saving && <span>→</span>}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default UploadInventory;
