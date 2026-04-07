import React, { useEffect, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import { api } from "../../api/client";

export default function FacultyInterventions() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ roll: "", title: "", note: "", status: "OPEN", actionType: "MENTORING" });
  const [err, setErr] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadPage() {
    setLoading(true);
    try {
      const [overview, studentRows] = await Promise.all([api("/admin/faculty-overview"), api("/admin/students/list")]);
      setData(overview);
      setStudents(studentRows.rows || []);
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPage();
  }, []);

  async function handleSubmit() {
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/interventions", { method: "POST", body: form });
      setMessage("Intervention saved for the selected student.");
      setForm({ roll: "", title: "", note: "", status: "OPEN", actionType: "MENTORING" });
      await loadPage();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loader label="Loading intervention workspace..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Interventions" title="At-risk students and mentoring actions" subtitle="Create targeted student support notes and monitor all open faculty interventions." />

      {message ? <div className="softPanel successPanel">{message}</div> : null}

      <div className="twoColGrid">
        <Card title="Open intervention notes" subtitle="Current department-level faculty actions">
          {data.interventions.length ? (
            <div className="stackList">
              {data.interventions.map((item) => (
                <div className="insightCard" key={item._id || item.id}>
                  <div>
                    <strong>{item.roll} - {item.status}</strong>
                    <p>{item.title}</p>
                    <p>{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No interventions yet" subtitle="Create a targeted note for a student in your department." />
          )}
        </Card>
        <Card title="Priority outreach list" subtitle="Students who should be contacted first">
          {data.supportNeeded.length ? (
            <div className="stackList">
              {data.supportNeeded.map((item) => (
                <div className="insightCard" key={item.roll}>
                  <div>
                    <strong>{item.name} ({item.roll})</strong>
                    <p>Readiness {item.readinessScore} | Attendance {item.attendance}% | Weak skill {item.weakSkill}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No shortlist yet" subtitle="Upload academics and PS records to generate department priorities." />
          )}
        </Card>
      </div>

      <Card title="Create intervention" subtitle="Assign a new mentoring or remediation action to a specific student">
        <div className="formGrid">
          <div className="inputGroup">
            <label>Student roll</label>
            <input className="input" list="faculty-student-list" value={form.roll} onChange={(e) => setForm((current) => ({ ...current, roll: e.target.value }))} />
            <datalist id="faculty-student-list">
              {students.map((student) => (
                <option key={student.roll} value={student.roll}>{student.name}</option>
              ))}
            </datalist>
          </div>
          <div className="inputGroup">
            <label>Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))} />
          </div>
          <div className="inputGroup">
            <label>Status</label>
            <input className="input" value={form.status} onChange={(e) => setForm((current) => ({ ...current, status: e.target.value }))} />
          </div>
          <div className="inputGroup">
            <label>Action type</label>
            <input className="input" value={form.actionType} onChange={(e) => setForm((current) => ({ ...current, actionType: e.target.value }))} />
          </div>
          <div className="inputGroup">
            <label>Note</label>
            <textarea className="input" value={form.note} onChange={(e) => setForm((current) => ({ ...current, note: e.target.value }))} />
          </div>
        </div>
        <button className="primaryBtn" onClick={handleSubmit} disabled={busy}>Save intervention</button>
      </Card>

      <Card title="Support roster" subtitle="Students requiring close mentoring attention">
        <Table
          columns={[
            { key: "roll", label: "Roll" },
            { key: "name", label: "Name" },
            { key: "latestCgpa", label: "Latest CGPA" },
            { key: "attendance", label: "Attendance" },
            { key: "readinessScore", label: "Readiness" },
            { key: "weakSkill", label: "Weak Skill" },
          ]}
          rows={data.supportNeeded}
        />
      </Card>
    </div>
  );
}
