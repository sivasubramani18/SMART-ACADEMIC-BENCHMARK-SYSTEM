import React, { useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import { apiUpload } from "../../api/client";

function UploadPanel({ title, endpoint, subtitle }) {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleUpload() {
    if (!file) {
      setMsg("Please choose a CSV file");
      return;
    }

    setBusy(true);
    setMsg("");

    try {
      const out = await apiUpload(endpoint, file);
      setMsg(`Success. Count: ${out.count ?? out.totalRows ?? "-"}`);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="uploadPanel">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>

      <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button className="primaryBtn" onClick={handleUpload} disabled={busy}>
        {busy ? "Uploading..." : "Upload"}
      </button>

      {msg ? <div className="uploadMsg">{msg}</div> : null}
    </div>
  );
}

export default function AdminImport() {
  return (
    <div>
      <Topbar
        title="Import Center"
        subtitle="Upload students, academics and PS CSV files"
      />

      <Card title="CSV Upload Panels">
        <div className="uploadGrid">
          <UploadPanel
            title="Students CSV"
            endpoint="/import/students"
            subtitle="roll, name, dept, batch"
          />
          <UploadPanel
            title="Academics CSV"
            endpoint="/import/academics"
            subtitle="roll, sem, sgpa, cgpa"
          />
          <UploadPanel
            title="PS CSV"
            endpoint="/import/ps"
            subtitle="roll, skill, level, attempts, points, status, date"
          />
        </div>
      </Card>
    </div>
  );
}