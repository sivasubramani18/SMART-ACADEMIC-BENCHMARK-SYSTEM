import React, { useEffect, useState } from "react";
import { BellRing, ClipboardList, Info } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import { api } from "../../api/client";

export default function StudentSupportCenter() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/students/support")
      .then((out) => setData(out))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading alerts and support..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar eyebrow="Alerts and support" title="Announcements, interventions, and guidance" subtitle="A dedicated support space for notices, academic follow-up, and practical next steps for your progress." />

      <div className="twoColGrid">
        <Card title="Announcements" subtitle="System and institution updates relevant to students">
          {data.announcements.length ? (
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
          ) : (
            <EmptyState title="No announcements" subtitle="Admins have not published any student announcements yet." />
          )}
        </Card>

        <Card title="Your interventions" subtitle="Faculty or system actions currently tied to your profile">
          <div className="stackList">
            {data.interventions.length ? data.interventions.map((item) => (
              <div className="insightCard" key={item.id}>
                <ClipboardList size={16} />
                <div>
                  <strong>{item.status}</strong>
                  <p>{item.note}</p>
                  <span className="muted">Owner: {item.owner}</span>
                </div>
              </div>
            )) : (
              <div className="insightCard">
                <Info size={16} />
                <div>
                  <strong>No active intervention</strong>
                  <p>Your profile currently has no active faculty remediation note.</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card title="Recommended next actions" subtitle="Actions generated from your current academic and skill profile">
        {data.recommendations.length ? (
          <div className="stackList">
            {data.recommendations.map((item) => (
              <div className="insightCard" key={item.title}>
                <BellRing size={16} />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No recommended actions" subtitle="This area stays empty until your academic or PS records suggest a next step." />
        )}
      </Card>
    </div>
  );
}
