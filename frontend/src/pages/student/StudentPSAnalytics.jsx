import React, { useEffect, useMemo, useState } from "react";
import { Binary, Code2, Sparkles, Trophy } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import PSStatusPieChart from "../../Component/charts/PSStatusPieChart";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function StudentPSAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/students/me")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const statusData = useMemo(() => {
    const ps = data?.ps || [];
    return [
      { name: "PASS", value: ps.filter((row) => row.status === "PASS").length, color: "#1f9d73" },
      { name: "FAIL", value: ps.filter((row) => row.status === "FAIL").length, color: "#c05656" },
      { name: "PENDING", value: ps.filter((row) => row.status === "PENDING").length, color: "#d6a24d" },
    ];
  }, [data]);

  const bySkill = useMemo(() => {
    return (data?.ps || []).map((row) => ({ label: row.skill, value: row.points }));
  }, [data]);

  if (loading) return <Loader label="Loading skill matrix..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Skill matrix" title="Problem-solving and skill benchmarks" subtitle="Track how your technical outcomes are distributed and which skills deserve the next focused sprint." />

      <div className="statsGrid compactGrid">
        <div className="miniMetric"><span><Trophy size={14} /> Total PS points</span><b>{data.summary.totalPsPoints}</b></div>
        <div className="miniMetric"><span><Code2 size={14} /> Records</span><b>{data.summary.psRecords}</b></div>
        <div className="miniMetric"><span><Sparkles size={14} /> Pass rate</span><b>{data.summary.passRate}%</b></div>
        <div className="miniMetric"><span><Binary size={14} /> Focus area</span><b>{data.student.focusArea}</b></div>
      </div>

      <div className="twoColGrid">
        <Card title="Outcome distribution" subtitle="Pass, fail, and pending mix">
          <PSStatusPieChart data={statusData} />
        </Card>
        <Card title="Skill scores" subtitle="How each skill lane is currently performing">
          <ComparisonBarChart data={bySkill} />
        </Card>
      </div>

      <Card title="Skill record table" subtitle="Detailed problem-solving outcomes from the demo dataset">
        <Table
          columns={[
            { key: "skill", label: "Skill" },
            { key: "level", label: "Level" },
            { key: "points", label: "Points" },
            { key: "attempts", label: "Attempts" },
            { key: "status", label: "Status" },
            { key: "date", label: "Updated" , render: (row) => new Date(row.date).toLocaleDateString() },
          ]}
          rows={data.ps}
        />
      </Card>
    </div>
  );
}
