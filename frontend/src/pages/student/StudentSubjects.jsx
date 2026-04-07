import React, { useEffect, useMemo, useState } from "react";
import { BookMarked, FlaskConical, GraduationCap, TriangleAlert } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function StudentSubjects() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [sem, setSem] = useState(6);

  useEffect(() => {
    api("/students/subjects")
      .then((out) => {
        setData(out);
        setSem(out.analytics.latestSem || 1);
      })
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredRows = useMemo(() => (data?.rows || []).filter((row) => Number(row.sem) === Number(sem)), [data, sem]);
  const chartData = useMemo(() => filteredRows.map((row) => ({ label: row.subjectCode, value: row.mark })), [filteredRows]);

  if (loading) return <Loader label="Loading subject analytics..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Subject insights" title="Subject-wise academic intelligence" subtitle="Go beyond SGPA and CGPA with subject-level score patterns, strongest areas, and subjects needing revision support." />

      <div className="statsGrid compactGrid">
        <div className="miniMetric"><span><BookMarked size={14} /> Strongest subject</span><b>{data.analytics.strongest?.subjectName || "-"}</b></div>
        <div className="miniMetric"><span><TriangleAlert size={14} /> Weakest subject</span><b>{data.analytics.weakest?.subjectName || "-"}</b></div>
        <div className="miniMetric"><span><GraduationCap size={14} /> Theory average</span><b>{data.analytics.theoryAverage}</b></div>
        <div className="miniMetric"><span><FlaskConical size={14} /> Practical average</span><b>{data.analytics.practicalAverage}</b></div>
      </div>

      <div className="twoColGrid">
        <Card title="Average by subject" subtitle="Overall subject consistency across recorded semesters">
          {data.analytics.subjectAverages.length ? (
            <Table
              columns={[
                { key: "subjectName", label: "Subject" },
                { key: "category", label: "Category" },
                { key: "credits", label: "Credits" },
                { key: "averageMark", label: "Average Mark" },
              ]}
              rows={data.analytics.subjectAverages}
            />
          ) : (
            <EmptyState title="No subject averages yet" subtitle="Upload subject marks to build subject-level analytics." />
          )}
        </Card>
        <Card title="Semester subject marks" subtitle="Review one semester in detail">
          <div className="plannerBox">
            <div className="inputGroup">
              <label>Select semester</label>
              <input className="input" value={sem} onChange={(e) => setSem(e.target.value)} />
            </div>
            {chartData.length ? <ComparisonBarChart data={chartData} /> : <EmptyState title="No semester marks yet" subtitle="There are no subject marks for the selected semester." />}
          </div>
        </Card>
      </div>

      <Card title={`Semester ${sem} subject report`} subtitle="Theory, practical, credits, grade point, and pass-review status">
        <Table
          columns={[
            { key: "subjectCode", label: "Code" },
            { key: "subjectName", label: "Subject" },
            { key: "category", label: "Category" },
            { key: "credits", label: "Credits" },
            { key: "mark", label: "Mark" },
            { key: "gradePoint", label: "Grade Point" },
            { key: "status", label: "Status" },
          ]}
          rows={filteredRows}
        />
      </Card>
    </div>
  );
}
