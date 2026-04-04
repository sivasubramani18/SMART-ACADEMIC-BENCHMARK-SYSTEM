import React, { useEffect, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import Table from "../../Component/common/Table";
import { api } from "../../api/client";

export default function FacultyInterventions() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/admin/faculty-overview")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading intervention workspace..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Interventions" title="At-risk students and mentoring actions" subtitle="A focused faculty page for support prioritization, open intervention tracking, and follow-up planning." />

      <div className="twoColGrid">
        <Card title="Open intervention notes" subtitle="Current department-level faculty actions">
          <div className="stackList">
            {data.interventions.map((item) => (
              <div className="insightCard" key={item.id}>
                <div>
                  <strong>{item.roll} - {item.status}</strong>
                  <p>{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Priority outreach list" subtitle="Students who should be contacted first">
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
        </Card>
      </div>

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
