function TopProductsTable() {
  const products = [
    {
      name: "Blue Hoodie",
      days: 142,
      value: 2450,
      action: "Discount",
    },
    {
      name: "Black Sneakers",
      days: 118,
      value: 1980,
      action: "Bundle",
    },
    {
      name: "Coffee Mug",
      days: 96,
      value: 760,
      action: "Promote",
    },
    {
      name: "Wireless Mouse",
      days: 83,
      value: 1290,
      action: "Discount",
    },
    {
      name: "Gaming Keyboard",
      days: 74,
      value: 2150,
      action: "Restock Soon",
    },
  ];

  return (
    <div
      style={{
        background: "white",
        borderRadius: "24px",
        padding: "35px",
        marginTop: "30px",
        boxShadow: "0 15px 45px rgba(0,0,0,.08)",
      }}
    >
      <h2>📦 Products Requiring Attention</h2>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "25px",
        }}
      >
        <thead>
          <tr
            style={{
              background: "var(--vorixo-purple-surface)",
            }}
          >
            <th style={header}>Product</th>
            <th style={header}>Days Unsold</th>
            <th style={header}>Inventory Value</th>
            <th style={header}>AI Recommendation</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product, index) => (
            <tr key={index}>
              <td style={cell}>{product.name}</td>

              <td style={cell}>{product.days}</td>

              <td style={cell}>
                ${product.value.toLocaleString()}
              </td>

              <td
                style={{
                  ...cell,
                  fontWeight: "700",
                  color:
                    product.action === "Discount"
                      ? "#ef4444"
                      : product.action === "Bundle"
                      ? "#f59e0b"
                      : product.action === "Promote"
                      ? "#22c55e"
                      : "#3b82f6",
                }}
              >
                {product.action}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p
        style={{
          color: "#6b7280",
          marginTop: "20px",
          fontSize: "14px",
        }}
      >
        * These are sample products for now. Once Shopify or uploaded inventory
        is connected, this table will automatically show the customer's real
        products.
      </p>
    </div>
  );
}

const header = {
  textAlign: "left",
  padding: "15px",
  borderBottom: "1px solid #e5e7eb",
};

const cell = {
  padding: "15px",
  borderBottom: "1px solid #f1f5f9",
};

export default TopProductsTable;
