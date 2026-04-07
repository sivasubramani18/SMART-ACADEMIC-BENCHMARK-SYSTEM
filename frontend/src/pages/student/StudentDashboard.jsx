import React, { useEffect, useMemo, useState } from "react";
import { Award, BookOpenCheck, BrainCircuit, Flag, Gauge, Sparkles, Target, TrendingUp } from "lucide-react";
import Topbar from "../../layout/Topbar";
import StatCard from "../../Component/common/StatCard";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import AcademicBarChart from "../../Component/charts/AcademicBarChart";
import PSStatusPieChart from "../../Component/charts/PSStatusPieChart";
import { api } from "../../api/client";

export default function StudentDashboard() {
  const [loading, setLoading] = useState(true);
  const [meData, setMeData] = useState(null);
  const [benchData, setBenchData] = useState(null);
  const [target, setTarget] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api("/students/me"), api("/students/benchmark")])
      .then(([me, bench]) => {
        setMeData(me);
        setBenchData(bench);
        setTarget(String(me.student.targetCgpa || ""));
      })
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const psStatusData = useMemo(() => {
    const ps = meData?.ps || [];
    return [
      { name: "PASS", value: ps.filter((row) => row.status === "PASS").length, color: "#1f9d73" },
      { name: "FAIL", value: ps.filter((row) => row.status === "FAIL").length, color: "#c05656" },
      { name: "PENDING", value: ps.filter((row) => row.status === "PENDING").length, color: "#d6a24d" },
    ];
  }, [meData]);

  const requiredSgpa = useMemo(() => {
    if (!meData?.summary?.latestCgpa || !target) return null;
    const latestSem = meData.summary.latestSem || 0;
    const semsLeft = Math.max(0, 8 - latestSem);
    if (!semsLeft) return null;
    return Number((((Number(target) * 8) - (meData.summary.latestCgpa * latestSem)) / semsLeft).toFixed(2));
  }, [meData, target]);

  async function saveTarget() {
    setSaving(true);
    setMessage("");
    try {
      const out = await api("/students/me/target", { method: "PUT", body: { targetCgpa: Number(target) } });
      setMeData((current) => ({ ...current, student: out.student }));
      setMessage("Target updated in MongoDB.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader label="Preparing your success workspace..." />;
  if (err) return <div className="errorBox">{err}</div>;

  return (
    <div>
      <Topbar
        eyebrow="Student success hub"
        title={`Welcome back, ${meData.student.name}`}
        subtitle="Monitor academic momentum, benchmark standing, and the next actions that will improve your readiness score."
      />

      <section className="heroPanel">
        <div>
          <div className="heroMetricLabel">Current benchmark pulse</div>
          <div className="heroMetricValue">#{benchData?.my?.overallRank || "-"}</div>
          <p className="heroMetricCopy">
            You are placed {benchData?.my?.overallRank || "-"} out of {benchData?.my?.overallTotal || "-"} in the current overall CGPA benchmark.
          </p>
        </div>
        <div className="heroHighlights">
          <div className="heroPill"><Award size={16} /> {benchData?.department?.dept} rank #{benchData?.my?.deptRank || "-"}</div>
          <div className="heroPill"><Target size={16} /> Readiness {meData.summary.readinessScore}</div>
          <div className="heroPill"><Gauge size={16} /> Attendance {meData.summary.attendance}%</div>
        </div>
      </section>

      <div className="statsGrid">
        <StatCard icon={TrendingUp} label="Latest CGPA" value={meData.summary.latestCgpa} hint={`Semester ${meData.summary.latestSem}`} trend={Math.max(meData.summary.improvementDelta, 0)} />
        <StatCard icon={BookOpenCheck} label="Average SGPA" value={meData.summary.avgSgpa} hint="Across recorded semesters" />
        <StatCard icon={Sparkles} label="PS Points" value={meData.summary.totalPsPoints} hint={`${meData.summary.psRecords} skill records`} />
        <StatCard icon={BrainCircuit} label="Readiness Score" value={meData.summary.readinessScore} hint="Composite academic + skills health" />
      </div>

      <div className="twoColGrid">
        <Card title="Academic trajectory" subtitle="Semester-by-semester performance pattern">
          {meData.academics.length ? <AcademicBarChart data={meData.academics} /> : <EmptyState title="No academic records yet" subtitle="Upload semester academic details from the admin panel to see this chart." />}
        </Card>
        <Card title="Skill status mix" subtitle="Where your current PS outcomes stand">
          {meData.ps.length ? <PSStatusPieChart data={psStatusData} /> : <EmptyState title="No PS records yet" subtitle="This chart appears after PS skill results are uploaded for your profile." />}
        </Card>
      </div>

      <div className="twoColGrid">
        <Card title="Action recommendations" subtitle="Generated from your current profile">
          {meData.recommendations.length ? (
            <div className="stackList">
              {meData.recommendations.map((item) => (
                <div key={item.title} className="insightCard">
                  <div className={`priorityDot priority-${item.priority}`}></div>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recommendations right now" subtitle="Recommendations will appear when academics, attendance, or PS scores need follow-up." />
          )}
        </Card>

        <Card title="Goal planner" subtitle="Estimate the average SGPA needed to hit your target CGPA">
          <div className="plannerBox">
            <div className="inputGroup">
              <label>Target CGPA</label>
              <input className="input" type="number" step="0.1" min="0" max="10" value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
            <button className="primaryBtn" onClick={saveTarget} disabled={saving}>{saving ? "Saving..." : "Save target"}</button>
            {requiredSgpa !== null ? (
              <div className="softPanel">
                {requiredSgpa > 10
                  ? "This target is currently unrealistic without revising the academic plan."
                  : `You need an average SGPA of ${requiredSgpa} in the remaining semesters to hit this target.`}
              </div>
            ) : null}
            {message ? <div className="muted">{message}</div> : null}
          </div>
        </Card>
      </div>

      <Card title="Recent activity" subtitle="Latest updates captured in the system">
        {meData.activities.length ? (
          <div className="activityFeed">
            {meData.activities.map((activity) => (
              <div className="activityRow" key={activity.id}>
                <Flag size={16} />
                <div>
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                </div>
                <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No activity yet" subtitle="Activity entries appear when admins or faculty add records or interventions." />
        )}
      </Card>
    </div>
  );
}
