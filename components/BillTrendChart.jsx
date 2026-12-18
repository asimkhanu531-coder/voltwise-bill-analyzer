"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export default function BillTrendChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e6e5e2" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#8d8d8d" }}
            axisLine={{ stroke: "#e6e5e2" }}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12, fill: "#8d8d8d" }}
            axisLine={{ stroke: "#e6e5e2" }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12, fill: "#8d8d8d" }}
            axisLine={{ stroke: "#e6e5e2" }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "14px",
              border: "1px solid #e6e5e2",
              fontSize: "12px",
              backgroundColor: "#ffffff",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar
            yAxisId="left"
            dataKey="units"
            name="Units (kWh)"
            fill="#b15f2c"
            radius={[6, 6, 0, 0]}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="amount"
            name="Bill (PKR)"
            stroke="#0a0a0a"
            strokeWidth={2}
            dot={{ r: 3, fill: "#0a0a0a" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
