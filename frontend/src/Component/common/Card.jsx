import React from "react";

export default function Card({ title, subtitle, children, right }) {
  return (
    <div className="card">
      {(title || subtitle || right) && (
        <div className="cardHeader">
          <div>
            {title && <h3 className="cardTitle">{title}</h3>}
            {subtitle && <p className="cardSubtitle">{subtitle}</p>}
          </div>
          {right ? <div>{right}</div> : null}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}