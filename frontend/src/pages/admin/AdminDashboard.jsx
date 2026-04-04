import React, { useEffect, useMemo, useState } from "react";
import { ActivitySquare, ShieldAlert, Sparkles, Users } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import StatCard from "../../Component/common/StatCard";
import Loader from "../../Component/common/Loader";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import DeptPieChart from "../../Component/charts/DeptPieChart";
import { api } from "../../api/client";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/admin/overview")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const chartData = useMemo(() => (data?.deptStats || []).map((item) => ({ label: item.dept, value: item.avgCgpa })), [data]);
  const deptDistribution = useMemo(() => (data?.deptStats || []).map((item) => ({ dept: item.dept, count: item.studentCount })), [data]);

  if (loading) return <Loader label="Loading executive dashboard..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Admin command center" title="Institution overview" subtitle="Monitor academic quality, benchmark intensity, and intervention priorities from one coordinated control surface." />

      <div className="statsGrid">
        <StatCard icon={Users} label="Students tracked" value={data.summary.totalStudents} hint="Seeded demo records" />
        <StatCard icon={Sparkles} label="Overall average CGPA" value={data.summary.overallAvgCgpa} hint="Latest semester benchmark" />
        <StatCard icon={ActivitySquare} label="Total PS points" value={data.summary.totalPsPoints} hint="Across all students" />
        <StatCard icon={ShieldAlert} label="High-risk students" value={data.summary.highRiskCount} hint="Needs intervention soon" />
      </div>

      <div className="twoColGrid">
        <Card title="Department quality index" subtitle="Average CGPA by department">
          <ComparisonBarChart data={chartData} />
        </Card>
        <Card title="Department distribution" subtitle="Student spread across departments">
          <DeptPieChart data={deptDistribution} />
        </Card>
      </div>

      <div className="twoColGrid">
        <Card title="Watchlist" subtitle="Students needing immediate review">
          <div className="stackList">
            {data.watchlist.map((item) => (
              <div className="insightCard" key={item.roll}>
                <strong>{item.name} ({item.roll})</strong>
                <p>{item.dept} | CGPA {item.cgpa} | Attendance {item.attendance}% | Risk {item.riskLabel}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Active interventions" subtitle="Open mentoring or remediation tasks">
          <div className="stackList">
            {data.interventions.map((item) => (
              <div className="insightCard" key={item.id}>
                <strong>{item.roll} | {item.status}</strong>
                <p>{item.note}</p>
                <span className="muted">Owner: {item.owner}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Announcements" subtitle="Institution-wide updates for demo testing">
        <div className="stackList">
          {data.announcements.map((item) => (
            <div className="announcementRow" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
              </div>
              <div className="announcementMeta">
                <span>{item.priority}</span>
                <span>{new Date(item.date).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
