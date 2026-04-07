import React, { useEffect, useMemo, useState } from "react";
import { BookText, CalendarRange, GraduationCap, TrendingUp } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import AcademicBarChart from "../../Component/charts/AcademicBarChart";
import { api } from "../../api/client";

export default function StudentAcademics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/students/me")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const semesterHighlights = useMemo(
    () =>
      (data?.academics || []).map((item) => ({
        sem: item.sem,
        headline: `Semester ${item.sem}`,
        detail: `SGPA ${item.sgpa} | CGPA ${item.cgpa} | Attendance ${item.attendance}%`,
      })),
    [data]
  );

  if (loading) return <Loader label="Loading academic trajectory..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Academic trend" title="Your academic progression" subtitle="Review semester performance, continuity, and the consistency signals that matter most for long-term growth." />

      <div className="statsGrid compactGrid">
        <div className="miniMetric"><span><TrendingUp size={14} /> Latest CGPA</span><b>{data.summary.latestCgpa}</b></div>
        <div className="miniMetric"><span><GraduationCap size={14} /> Average SGPA</span><b>{data.summary.avgSgpa}</b></div>
        <div className="miniMetric"><span><CalendarRange size={14} /> Recorded semesters</span><b>{data.summary.academicRecords}</b></div>
        <div className="miniMetric"><span><BookText size={14} /> Attendance</span><b>{data.summary.attendance}%</b></div>
      </div>

      <div className="twoColGrid">
        <Card title="Academic curve" subtitle="SGPA and CGPA over time">
          {data.academics.length ? <AcademicBarChart data={data.academics} /> : <EmptyState title="No academic records yet" subtitle="Upload semester academic details from admin to populate this chart." />}
        </Card>
        <Card title="Semester checkpoints" subtitle="A narrative view of each recorded term">
          {semesterHighlights.length ? (
            <div className="stackList">
              {semesterHighlights.map((item) => (
                <div className="insightCard" key={item.sem}>
                  <strong>{item.headline}</strong>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No semester checkpoints" subtitle="This area stays empty until academic data is uploaded for the student." />
          )}
        </Card>
      </div>

      <Card title="Semester report" subtitle="All academic records available in MongoDB">
        <Table
          columns={[
            { key: "sem", label: "Semester" },
            { key: "sgpa", label: "SGPA" },
            { key: "cgpa", label: "CGPA" },
            { key: "attendance", label: "Attendance" },
          ]}
          rows={data.academics}
        />
      </Card>
    </div>
  );
}
