import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", revenue: 4200 },
  { month: "Feb", revenue: 5100 },
  { month: "Mar", revenue: 4900 },
  { month: "Apr", revenue: 6500 },
  { month: "May", revenue: 7900 },
  { month: "Jun", revenue: 9200 },
];

function SalesChart() {
  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 20,
            left: -10,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--vorixo-purple)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--vorixo-purple)" stopOpacity={0.03} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#ECECEC"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="month"
            tick={{ fill: "#6B7280", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: "#6B7280", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "none",
              boxShadow: "0 10px 25px rgba(0,0,0,.15)",
            }}
          />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--vorixo-purple)"
            strokeWidth={4}
            fill="url(#purpleGradient)"
            activeDot={{
              r: 6,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SalesChart;
