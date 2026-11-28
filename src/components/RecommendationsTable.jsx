import { useInventory } from "../data/InventoryState";

function RecommendationsTable() {
  const { analysis } = useInventory();

  const recommendations = analysis?.recommendations || [];

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "24px",
        padding: "30px",
        boxShadow: "0 15px 40px rgba(0,0,0,.08)",
        marginTop: "35px",
      }}
    >
      <h2
        style={{
          marginBottom: "20px",
          color: "#111827",
        }}
      >
        Top Products Needing Attention
      </h2>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr style={{ color: "#6b7280" }}>
            <th align="left">Product</th>
            <th align="left">AI Action</th>
            <th align="right">Potential Recovery</th>
          </tr>
        </thead>

        <tbody>
          {recommendations.length === 0 ? (
            <tr>
              <td
                colSpan="3"
                style={{
                  padding: "25px",
                  textAlign: "center",
                  color: "#9ca3af",
                }}
              >
                Upload inventory to see AI recommendations.
              </td>
            </tr>
          ) : (
            recommendations.map((item, index) => (
              <tr
                key={index}
                style={{
                  borderTop: "1px solid #eee",
                }}
              >
                <td style={{ padding: "16px 0" }}>
                  {item.product}
                </td>

                <td>
                  <span
                    style={{
                      background: "var(--vorixo-purple-tint)",
                      color: "var(--vorixo-purple)",
                      padding: "6px 12px",
                      borderRadius: "999px",
                      fontWeight: "600",
                    }}
                  >
                    {item.action}
                  </span>
                </td>

                <td
                  align="right"
                  style={{
                    fontWeight: "700",
                  }}
                >
                  ${item.recovery}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default RecommendationsTable;