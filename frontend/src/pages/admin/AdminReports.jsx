import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import Table from "../../Component/common/Table";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function AdminReports() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api("/admin/overview"), api("/admin/roster")])
      .then(([overview, roster]) => setData({ overview, roster: roster.rows || [] }))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const riskChart = useMemo(() => {
    if (!data) return [];
    return data.overview.deptStats.map((item) => ({ label: item.dept, value: item.riskCount }));
  }, [data]);

  if (loading) return <Loader label="Preparing reports center..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Reports center" title="Academic benchmark reporting" subtitle="A management view for institutional reporting, quality review, and intervention planning based on the current demo dataset." />

      <div className="twoColGrid">
        <Card title="Department risk count" subtitle="Students below expected academic stability by department">
          <ComparisonBarChart data={riskChart} />
        </Card>
        <Card title="Report snapshot" subtitle="Useful summary lines for review meetings">
          <div className="stackList">
            <div className="insightCard"><div><strong>Total students</strong><p>{data.overview.summary.totalStudents}</p></div></div>
            <div className="insightCard"><div><strong>Top performer</strong><p>{data.overview.summary.topPerformer?.name || "-"} - CGPA {data.overview.summary.topPerformer?.cgpa || "-"}</p></div></div>
            <div className="insightCard"><div><strong>Overall average CGPA</strong><p>{data.overview.summary.overallAvgCgpa}</p></div></div>
            <div className="insightCard"><div><strong>High-risk learners</strong><p>{data.overview.summary.highRiskCount}</p></div></div>
          </div>
        </Card>
      </div>

      <Card title="Institution roster report" subtitle="Compact student report table for export or manual review">
        <Table
          columns={[
            { key: "roll", label: "Roll" },
            { key: "name", label: "Name" },
            { key: "dept", label: "Dept" },
            { key: "batch", label: "Batch" },
            { key: "attendance", label: "Attendance" },
            { key: "latestCgpa", label: "Latest CGPA" },
            { key: "placementTrack", label: "Placement Track" },
          ]}
          rows={data.roster}
        />
      </Card>
    </div>
  );
}
