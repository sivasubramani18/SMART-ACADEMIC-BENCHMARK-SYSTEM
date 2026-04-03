import React from "react";

export default function EmptyState({ title = "No data", subtitle = "Try again later." }) {
  return (
    <div className="emptyState">
      <h3>{title}</h3>
      <p>{subtitle}</p>
    </div>
  );
}