import React from "react";

export default function Topbar({ title, subtitle }) {
  return (
    <div style={{ marginBottom: '32px' }}>
      <h1 className="pageTitle">{title}</h1>
      {subtitle && <p className="pageSubtitle">{subtitle}</p>}
    </div>
  );
}