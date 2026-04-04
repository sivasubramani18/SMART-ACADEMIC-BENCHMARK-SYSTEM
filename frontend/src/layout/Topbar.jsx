import React from "react";

export default function Topbar({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="pageHeader">
      <div>
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1 className="pageTitle">{title}</h1>
        {subtitle ? <p className="pageSubtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="pageActions">{actions}</div> : null}
    </div>
  );
}
