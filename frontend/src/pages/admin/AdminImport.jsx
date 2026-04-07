import React, { useEffect, useState } from "react";
import { DatabaseBackup, Plus, Upload } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import { api, apiUpload } from "../../api/client";

const studentInitial = {
  roll: "",
  name: "",
  dept: "CSE",
  batch: "2023-2027",
  email: "",
  password: "student123",
  phone: "",
  mentor: "",
  attendance: 85,
  targetCgpa: 8.2,
  placementTrack: "",
  focusArea: "",
  creditsCompleted: 0,
};

const facultyInitial = {
  name: "",
  email: "",
  password: "faculty123",
  dept: "CSE",
  designation: "Assistant Professor",
  phone: "",
  officeLocation: "",
};

const interventionInitial = {
  roll: "",
  title: "",
  note: "",
  status: "OPEN",
  actionType: "MENTORING",
};

export default function AdminImport() {
  const [studentForm, setStudentForm] = useState(studentInitial);
  const [facultyForm, setFacultyForm] = useState(facultyInitial);
  const [interventionForm, setInterventionForm] = useState(interventionInitial);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [roster, setRoster] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [message, setMessage] = useState("");
  const [uploadFiles, setUploadFiles] = useState({ students: null, academics: null, subjects: null, ps: null });

  async function loadData() {
    setLoading(true);
    try {
      const [rosterOut, facultyOut] = await Promise.all([api("/admin/roster"), api("/admin/faculty/list")]);
      setRoster(rosterOut.rows || []);
      setFaculty(facultyOut.rows || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBootstrap() {
    setBusy(true);
    setMessage("");
    try {
      const out = await api("/admin/bootstrap-dataset", { method: "POST" });
      setMessage(`${out.msg}. Student count: ${out.studentCount}`);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateStudent() {
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/students", { method: "POST", body: studentForm });
      setMessage("Student added to MongoDB successfully.");
      setStudentForm(studentInitial);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateFaculty() {
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/faculty", { method: "POST", body: facultyForm });
      setMessage("Faculty record added to MongoDB successfully.");
      setFacultyForm(facultyInitial);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateIntervention() {
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/interventions", { method: "POST", body: interventionForm });
      setMessage("Intervention assigned to the selected student.");
      setInterventionForm(interventionInitial);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpload(type) {
    const file = uploadFiles[type];
    if (!file) {
      setMessage(`Choose a CSV file for ${type} upload first.`);
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const out = await apiUpload(`/admin/import/${type}`, file);
      setMessage(`${out.collection} upload completed. Imported ${out.imported} rows.`);
      setUploadFiles((current) => ({ ...current, [type]: null }));
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Topbar eyebrow="Data lab" title="MongoDB admin operations" subtitle="Add students and faculty, upload academic collections, and create targeted student interventions from one admin workspace." />

      {message ? <div className="softPanel successPanel">{message}</div> : null}

      <div className="twoColGrid">
        <Card title="Bootstrap dataset" subtitle="Ensure MongoDB has the baseline admin, faculty, and 100+ student records">
          <div className="stackList">
            <div className="softPanel">Use this once to ensure the Atlas database has the baseline records. Existing records stay in place.</div>
            <button className="primaryBtn" onClick={handleBootstrap} disabled={busy}><DatabaseBackup size={16} /> Ensure baseline dataset</button>
          </div>
        </Card>

        <Card title="Upload CSV collections" subtitle="Upload each data type into its matching MongoDB collection">
          <div className="stackList">
            <UploadRow label="Students CSV" file={uploadFiles.students} setFile={(file) => setUploadFiles((current) => ({ ...current, students: file }))} onUpload={() => handleUpload("students")} busy={busy} />
            <UploadRow label="Academics CSV" file={uploadFiles.academics} setFile={(file) => setUploadFiles((current) => ({ ...current, academics: file }))} onUpload={() => handleUpload("academics")} busy={busy} />
            <UploadRow label="Subject Marks CSV" file={uploadFiles.subjects} setFile={(file) => setUploadFiles((current) => ({ ...current, subjects: file }))} onUpload={() => handleUpload("subjects")} busy={busy} />
            <UploadRow label="PS Skills CSV" file={uploadFiles.ps} setFile={(file) => setUploadFiles((current) => ({ ...current, ps: file }))} onUpload={() => handleUpload("ps")} busy={busy} />
          </div>
        </Card>
      </div>

      <div className="twoColGrid">
        <Card title="Add new student" subtitle="Create both the student profile and the login account in MongoDB">
          <div className="formGrid">
            {Object.entries(studentForm).map(([key, value]) => (
              <div className="inputGroup" key={key}>
                <label>{formatLabel(key)}</label>
                <input className="input" value={value} onChange={(e) => setStudentForm((current) => ({ ...current, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button className="primaryBtn" onClick={handleCreateStudent} disabled={busy}><Plus size={16} /> Add student</button>
        </Card>

        <Card title="Add new faculty" subtitle="Create faculty profile plus faculty login credentials">
          <div className="formGrid">
            {Object.entries(facultyForm).map(([key, value]) => (
              <div className="inputGroup" key={key}>
                <label>{formatLabel(key)}</label>
                <input className="input" value={value} onChange={(e) => setFacultyForm((current) => ({ ...current, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button className="primaryBtn" onClick={handleCreateFaculty} disabled={busy}><Plus size={16} /> Add faculty</button>
        </Card>
      </div>

      <div className="twoColGrid">
        <Card title="Assign intervention" subtitle="Create a student-specific mentoring or remediation note">
          <div className="formGrid">
            {Object.entries(interventionForm).map(([key, value]) => (
              <div className="inputGroup" key={key}>
                <label>{formatLabel(key)}</label>
                {key === "note" ? (
                  <textarea className="input" value={value} onChange={(e) => setInterventionForm((current) => ({ ...current, [key]: e.target.value }))} />
                ) : (
                  <input className="input" value={value} onChange={(e) => setInterventionForm((current) => ({ ...current, [key]: e.target.value }))} />
                )}
              </div>
            ))}
          </div>
          <button className="primaryBtn" onClick={handleCreateIntervention} disabled={busy}><Plus size={16} /> Save intervention</button>
        </Card>

        <Card title="Faculty directory" subtitle="Faculty currently available in the database">
          {loading ? (
            <Loader label="Loading faculty..." />
          ) : faculty.length ? (
            <Table
              columns={[
                { key: "name", label: "Name" },
                { key: "dept", label: "Dept" },
                { key: "email", label: "Email" },
                { key: "designation", label: "Designation" },
              ]}
              rows={faculty}
            />
          ) : (
            <EmptyState title="No faculty records" subtitle="Create the first faculty account using the form on this page." />
          )}
        </Card>
      </div>

      {loading ? <Loader label="Loading roster..." /> : (
        <Card title="Student roster" subtitle="Current student profiles stored in MongoDB">
          {roster.length ? (
            <Table
              columns={[
                { key: "roll", label: "Roll" },
                { key: "name", label: "Name" },
                { key: "dept", label: "Dept" },
                { key: "batch", label: "Batch" },
                { key: "email", label: "Email" },
                { key: "attendance", label: "Attendance" },
                { key: "latestCgpa", label: "Latest CGPA" },
              ]}
              rows={roster}
            />
          ) : (
            <EmptyState title="No student records" subtitle="Upload students or run the baseline bootstrap to populate the database." />
          )}
        </Card>
      )}
    </div>
  );
}

function UploadRow({ label, file, setFile, onUpload, busy }) {
  return (
    <div className="softPanel">
      <strong>{label}</strong>
      <p className="muted">{file ? file.name : "Choose a CSV file"}</p>
      <div className="stackList">
        <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="primaryBtn" onClick={onUpload} disabled={busy}><Upload size={16} /> Upload</button>
      </div>
    </div>
  );
}

function formatLabel(value) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
}
