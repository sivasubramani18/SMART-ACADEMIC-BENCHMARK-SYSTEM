import React, { useEffect, useMemo, useState } from "react";
import { ActivitySquare, ShieldAlert, Sparkles, Users } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import StatCard from "../../Component/common/StatCard";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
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
        <StatCard icon={Users} label="Students tracked" value={data.summary.totalStudents} hint="MongoDB records" />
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
          {data.watchlist.length ? (
            <div className="stackList">
              {data.watchlist.map((item) => (
                <div className="insightCard" key={item.roll}>
                  <strong>{item.name} ({item.roll})</strong>
                  <p>{item.dept} | CGPA {item.cgpa} | Attendance {item.attendance}% | Risk {item.riskLabel}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No watchlist items" subtitle="Students appear here once academic and attendance data are available." />
          )}
        </Card>
        <Card title="Active interventions" subtitle="Open mentoring or remediation tasks">
          {data.interventions.length ? (
            <div className="stackList">
              {data.interventions.map((item) => (
                <div className="insightCard" key={item._id || item.id}>
                  <strong>{item.roll} | {item.status}</strong>
                  <p>{item.title}</p>
                  <p>{item.note}</p>
                  <span className="muted">Owner: {item.owner}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No active interventions" subtitle="Admins and faculty can create targeted student interventions from the data and faculty pages." />
          )}
        </Card>
      </div>

      <Card title="Announcements" subtitle="Institution-wide updates published to the database">
        {data.announcements.length ? (
          <div className="stackList">
            {data.announcements.map((item) => (
              <div className="announcementRow" key={item._id || item.id}>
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
        ) : (
          <EmptyState title="No announcements yet" subtitle="Use the admin data page to publish announcements for students or faculty." />
        )}
      </Card>
    </div>
  );
}
