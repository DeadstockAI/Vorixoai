import { useInventory } from "../data/InventoryState";
import demoInventory from "../data/demoInventory";

function Upload() {
  const { setAnalysis } = useInventory();

  function loadDemo() {
    const recoverableCash = demoInventory.reduce(
      (sum, item) => sum + item.quantity * item.cost,
      0
    );

    setAnalysis({
      recoverableCash: Math.round(recoverableCash),
      deadStock: demoInventory.filter((p) => p.daysUnsold > 90).length,
      slowMovers: demoInventory.filter(
        (p) => p.daysUnsold > 60 && p.daysUnsold <= 90
      ).length,
      inventoryHealth: 92,
      products: demoInventory,
    });
  }

  return (
    <div style={{ textAlign: "center" }}>
      <button
        onClick={loadDemo}
        style={{
          background: "var(--vorixo-purple)",
          color: "white",
          border: "none",
          padding: "16px 30px",
          borderRadius: "12px",
          fontSize: "18px",
          fontWeight: "700",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        🚀 Try Demo Data
      </button>

      <p style={{ color: "#6b7280" }}>
        Instantly load sample inventory and see how the AI analyzes it.
      </p>
    </div>
  );
}

export default Upload;