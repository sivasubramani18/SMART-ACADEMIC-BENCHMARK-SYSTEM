import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '12px 16px',
        borderRadius: '12px',
        color: 'white',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
      }}>
        <div style={{ margin: '0 0 8px 0', fontWeight: 'bold', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>Semester {label}</div>
        {payload.map((entry, index) => (
          <div key={index} style={{ color: entry.color, display: 'flex', gap: '12px', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ textTransform: 'uppercase', fontSize: '12px' }}>{entry.name}</span>
            <span style={{ fontWeight: 'bold' }}>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AcademicBarChart({ data }) {
  // If data is empty, insert a dummy to visualize empty state nicely or return empty
  const formattedData = data?.length ? data : [
    { sem: 1, sgpa: 0, cgpa: 0 }, { sem: 2, sgpa: 0, cgpa: 0 }
  ];

  return (
    <div className="chartBox">
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorSgpa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorCgpa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
          <XAxis dataKey="sem" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
          <Area type="monotone" dataKey="sgpa" name="SGPA" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSgpa)" activeDot={{ r: 6, strokeWidth: 0 }} />
          <Area type="monotone" dataKey="cgpa" name="CGPA" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorCgpa)" activeDot={{ r: 6, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}