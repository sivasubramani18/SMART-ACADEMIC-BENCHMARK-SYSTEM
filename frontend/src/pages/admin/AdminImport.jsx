import React, { useEffect, useState } from "react";
import { DatabaseBackup, Plus, RotateCcw } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import { api } from "../../api/client";

const initialForm = {
  roll: "",
  name: "",
  dept: "CSE",
  batch: "2023-2027",
  mentor: "Faculty Mentor",
  attendance: 85,
  targetCgpa: 8.2,
  placementTrack: "Industry Ready",
  focusArea: "Core Skills",
};

export default function AdminImport() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [roster, setRoster] = useState([]);
  const [message, setMessage] = useState("");

  async function loadRoster() {
    setLoading(true);
    try {
      const out = await api("/admin/roster");
      setRoster(out.rows || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoster();
  }, []);

  async function resetDemoData() {
    setBusy(true);
    setMessage("");
    try {
      const out = await api("/admin/reset-demo-data", { method: "POST" });
      setMessage(out.msg);
      setForm(initialForm);
      await loadRoster();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function createStudent() {
    setBusy(true);
    setMessage("");
    try {
      const out = await api("/admin/students", { method: "POST", body: form });
      setMessage(`Student created. Demo credentials: ${out.credentials.email} / ${out.credentials.password}`);
      setForm(initialForm);
      await loadRoster();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Topbar eyebrow="Data lab" title="Manage the seeded testing dataset" subtitle="Clear the current dataset, restore the curated dummy data, or add fresh student records for frontend and backend testing." />

      <div className="twoColGrid">
        <Card title="Reset demo data" subtitle="Wipe current local data and restore the prepared benchmark dataset">
          <div className="stackList">
            <div className="softPanel">This action restores the application to a clean, fully testable state with seeded student, faculty, and admin records.</div>
            <button className="primaryBtn" onClick={resetDemoData} disabled={busy}><RotateCcw size={16} /> Restore seeded dataset</button>
          </div>
        </Card>

        <Card title="Create a student" subtitle="Add a manual record directly into the local backend datastore">
          <div className="formGrid">
            {Object.entries(form).map(([key, value]) => (
              <div className="inputGroup" key={key}>
                <label>{formatLabel(key)}</label>
                <input className="input" value={value} onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button className="primaryBtn" onClick={createStudent} disabled={busy}><Plus size={16} /> Add student</button>
        </Card>
      </div>

      {message ? <div className="softPanel successPanel">{message}</div> : null}
      {loading ? <Loader label="Loading current roster..." /> : null}

      {!loading ? (
        <Card title="Current roster snapshot" subtitle="All students currently stored in the local data file">
          <Table
            columns={[
              { key: "roll", label: "Roll" },
              { key: "name", label: "Name" },
              { key: "dept", label: "Dept" },
              { key: "batch", label: "Batch" },
              { key: "latestCgpa", label: "Latest CGPA" },
              { key: "attendance", label: "Attendance" },
            ]}
            rows={roster}
          />
        </Card>
      ) : null}
    </div>
  );
}

function formatLabel(value) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
}
