import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function FacultyDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/admin/faculty-overview")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const chartData = useMemo(() => (data?.supportNeeded || []).map((item) => ({ label: item.roll, value: item.readinessScore })), [data]);

  if (loading) return <Loader label="Loading faculty workspace..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Department pulse" title={`${data.dept} department dashboard`} subtitle="See who is leading, who needs support, and which active interventions are shaping department performance." />

      <div className="statsGrid compactGrid">
        <div className="miniMetric"><span>Students</span><b>{data.summary.studentCount}</b></div>
        <div className="miniMetric"><span>Average CGPA</span><b>{data.summary.avgCgpa}</b></div>
        <div className="miniMetric"><span>Average attendance</span><b>{data.summary.avgAttendance}%</b></div>
        <div className="miniMetric"><span>Average readiness</span><b>{data.summary.avgReadiness}</b></div>
      </div>

      <div className="twoColGrid">
        <Card title="Students needing support" subtitle="Lower readiness means more faculty attention needed">
          {chartData.length ? <ComparisonBarChart data={chartData} /> : <EmptyState title="No support data yet" subtitle="Student academic and PS records are needed before this chart can be shown." />}
        </Card>
        <Card title="Top performers" subtitle="Department role models for the current benchmark cycle">
          {data.topStudents.length ? (
            <div className="stackList">
              {data.topStudents.map((item) => (
                <div className="insightCard" key={item.roll}>
                  <strong>{item.name} ({item.roll})</strong>
                  <p>CGPA {item.latestCgpa} | Attendance {item.attendance}% | Weak skill {item.weakSkill}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No top performer data" subtitle="This panel stays empty until department academic records are uploaded." />
          )}
        </Card>
      </div>

      <div className="twoColGrid">
        <Card title="Open interventions" subtitle="Current mentoring or remediation tasks">
          {data.interventions.length ? (
            <div className="stackList">
              {data.interventions.map((item) => (
                <div className="insightCard" key={item._id || item.id}>
                  <strong>{item.roll} | {item.status}</strong>
                  <p>{item.title}</p>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No open interventions" subtitle="Faculty can create a new intervention from the interventions page whenever a student needs support." />
          )}
        </Card>
        <Card title="Support shortlist" subtitle="Recommended outreach order for this cycle">
          {data.supportNeeded.length ? (
            <div className="stackList">
              {data.supportNeeded.map((item) => (
                <div className="insightCard" key={item.roll}>
                  <strong>{item.name}</strong>
                  <p>Readiness {item.readinessScore} | Weak skill {item.weakSkill} | Attendance {item.attendance}%</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No shortlist yet" subtitle="Faculty shortlists are generated after academic and PS data are available for the department." />
          )}
        </Card>
      </div>

      <Card title="Department roster" subtitle="Full roster with latest quality indicators">
        <Table
          columns={[
            { key: "roll", label: "Roll" },
            { key: "name", label: "Name" },
            { key: "latestCgpa", label: "Latest CGPA" },
            { key: "attendance", label: "Attendance" },
            { key: "readinessScore", label: "Readiness" },
            { key: "weakSkill", label: "Weak Skill" },
            { key: "mentor", label: "Mentor" },
          ]}
          rows={data.roster}
        />
      </Card>
    </div>
  );
}
