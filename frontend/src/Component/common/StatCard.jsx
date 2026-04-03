import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({ icon: Icon, label, value, hint, trend = 0 }) {
  return (
    <div className="statCard">
      <div className="statIconWrap">
        {Icon ? <Icon size={28} /> : null}
      </div>
      <div className="statContent">
        <div className="statLabel">{label}</div>
        <div className="statValue">{value ?? "-"}</div>
        {trend !== 0 && (
          <div className={`statTrend ${trend > 0 ? 'trendUp' : 'trendDown'}`}>
            {trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {Math.abs(trend)}% vs last month
          </div>
        )}
        {hint && trend === 0 ? <div className="statTrend" style={{ color: 'var(--text-secondary)' }}>{hint}</div> : null}
      </div>
    </div>
  );
}