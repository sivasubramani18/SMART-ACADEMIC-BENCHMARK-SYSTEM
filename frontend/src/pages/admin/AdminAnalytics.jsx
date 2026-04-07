import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api("/admin/overview"), api("/admin/roster")])
      .then(([overview, roster]) => setData({ overview, roster: roster.rows || [] }))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const readinessChart = useMemo(
    () => (data?.overview?.watchlist || []).map((item) => ({ label: item.roll, value: item.readinessScore })),
    [data]
  );

  if (loading) return <Loader label="Loading analytics studio..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Analytics studio" title="Cohort analytics and data inspection" subtitle="Cross-check department quality, readiness gaps, and roster detail directly from MongoDB." />

      <div className="twoColGrid">
        <Card title="Readiness pressure map" subtitle="Lower scores indicate higher attention needed">
          {readinessChart.length ? <ComparisonBarChart data={readinessChart} /> : <EmptyState title="No readiness chart yet" subtitle="Academic and PS records are needed to generate readiness pressure data." />}
        </Card>
        <Card title="Department summary grid" subtitle="Average quality indicators by department">
          <Table
            columns={[
              { key: "dept", label: "Dept" },
              { key: "studentCount", label: "Students" },
              { key: "avgCgpa", label: "Avg CGPA" },
              { key: "avgAttendance", label: "Avg Attendance" },
              { key: "avgPsPoints", label: "Avg PS Points" },
              { key: "riskCount", label: "Risk Count" },
            ]}
            rows={data.overview.deptStats}
          />
        </Card>
      </div>

      <Card title="Full roster analytics" subtitle="Detailed student records for audit and testing">
        <Table
          columns={[
            { key: "roll", label: "Roll" },
            { key: "name", label: "Name" },
            { key: "dept", label: "Dept" },
            { key: "mentor", label: "Mentor" },
            { key: "latestCgpa", label: "Latest CGPA" },
            { key: "attendance", label: "Attendance" },
            { key: "placementTrack", label: "Placement Track" },
            { key: "focusArea", label: "Focus Area" },
          ]}
          rows={data.roster}
        />
      </Card>
    </div>
  );
}
