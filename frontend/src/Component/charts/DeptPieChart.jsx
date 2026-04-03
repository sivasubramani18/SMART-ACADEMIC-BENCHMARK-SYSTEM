import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  Cell,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4"];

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
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: payload[0].payload.fill || payload[0].color }}></div>
        <div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>{payload[0].name}</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{payload[0].value} Students</div>
        </div>
      </div>
    );
  }
  return null;
};

export default function DeptPieChart({ data = [] }) {
  const safeData =
    data && data.length
      ? data.map((item) => ({
          name: item.dept,
          value: item.count,
        }))
      : [
          { name: "No Data", value: 1 },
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
            {safeData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}