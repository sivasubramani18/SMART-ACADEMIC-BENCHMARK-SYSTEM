import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  Cell,
} from "recharts";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '12px 20px',
        borderRadius: '12px',
        color: 'white',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: payload[0].payload.color || payload[0].color }}></div>
        <div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>{payload[0].name}</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{payload[0].value}</div>
        </div>
      </div>
    );
  }
  return null;
};

export default function PSStatusPieChart({ data = [] }) {
  const safeData =
    data && data.some((item) => item.value > 0)
      ? data
      : [
          { name: "PASS", value: 1, color: '#10b981' },
          { name: "FAIL", value: 0, color: '#ef4444' },
          { name: "PENDING", value: 0, color: '#f59e0b' },
        ];

  return (
    <div className="chartBox">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={safeData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={65}
            paddingAngle={5}
            stroke="none"
          >
            {safeData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: "20px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}