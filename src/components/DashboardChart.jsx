import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useInventory } from "../data/InventoryState";

function DashboardChart() {
  const { analysis } = useInventory();

  const data = [
    {
      name: "Healthy",
      value: analysis?.healthy || 0,
    },
    {
      name: "Slow",
      value: analysis?.slowMovers || 0,
    },
    {
      name: "Dead",
      value: analysis?.deadStock || 0,
    },
    {
      name: "Restock",
      value: analysis?.restock || 0,
    },
  ];

  return (
    <div
      style={{
        background: "white",
        borderRadius: "24px",
        padding: "30px",
        marginTop: "35px",
        boxShadow: "0 15px 40px rgba(0,0,0,.08)",
      }}
    >
      <h2>📈 Inventory Analytics</h2>

      <div style={{ width: "100%", height: 350 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />

            <Bar
              dataKey="value"
              fill="var(--vorixo-purple)"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default DashboardChart;