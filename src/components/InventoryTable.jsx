import "./InventoryTable.css";

const inventory = [
  {
    product: "Classic Black Hoodie",
    sku: "HD-102",
    quantity: 42,
    cost: "$25",
    value: "$1,050",
    status: "Dead Stock",
    action: "Discount 20%",
  },
  {
    product: "White Sneakers",
    sku: "SN-211",
    quantity: 8,
    cost: "$80",
    value: "$640",
    status: "Healthy",
    action: "Keep Stock",
  },
  {
    product: "Water Bottle",
    sku: "WB-087",
    quantity: 65,
    cost: "$12",
    value: "$780",
    status: "Slow Moving",
    action: "Bundle",
  },
];

function InventoryTable() {
  return (
    <div className="inventory-table-card">
      <div className="table-header">
        <h2>Inventory Overview</h2>
        <button>View All</button>
      </div>

      <table className="inventory-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Qty</th>
            <th>Cost</th>
            <th>Value</th>
            <th>Status</th>
            <th>AI Action</th>
          </tr>
        </thead>

        <tbody>
          {inventory.map((item, index) => (
            <tr key={index}>
              <td>{item.product}</td>
              <td>{item.sku}</td>
              <td>{item.quantity}</td>
              <td>{item.cost}</td>
              <td>{item.value}</td>

              <td>
                <span className={`status ${item.status.replace(" ", "-").toLowerCase()}`}>
                  {item.status}
                </span>
              </td>

              <td>{item.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;