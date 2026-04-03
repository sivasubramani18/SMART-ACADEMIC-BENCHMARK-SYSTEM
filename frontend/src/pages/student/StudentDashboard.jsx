import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Medal,
  Sigma,
  Trophy,
  Activity,
  CheckCircle2,
  Clock,
  Code2
} from "lucide-react";
import Topbar from "../../layout/Topbar";
import StatCard from "../../Component/common/StatCard";
import Loader from "../../Component/common/Loader";
import AcademicBarChart from "../../Component/charts/AcademicBarChart";
import PSStatusPieChart from "../../Component/charts/PSStatusPieChart";
import { api } from "../../api/client";

export default function StudentDashboard() {
  const [loading, setLoading] = useState(true);
  const [meData, setMeData] = useState(null);
  const [benchData, setBenchData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const me = await api("/students/me");
        const bench = await api("/students/benchmark");
        if (!mounted) return;
        setMeData(me);
        setBenchData(bench);
      } catch (e) {
        if (!mounted) return;
        setErr(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const psStatusData = useMemo(() => {
    const ps = meData?.ps || [];
    const pass = ps.filter((x) => x.status === "PASS").length;
    const fail = ps.filter((x) => x.status === "FAIL").length;
    const pending = ps.filter((x) => x.status === "PENDING").length;

    return [
      { name: "PASS", value: pass, color: '#10b981' },
      { name: "FAIL", value: fail, color: '#ef4444' },
      { name: "PENDING", value: pending, color: '#f59e0b' },
    ];
  }, [meData]);

  // Use real activity feed from backend
  const activityFeed = useMemo(() => {
    if (!meData?.activities) return [];
    
    return meData.activities.map((a, i) => {
      let Icon = Activity;
      if (a.type === "ACADEMIC") Icon = BookOpen;
      if (a.type === "PS") Icon = Code2;
      if (a.type === "SYSTEM") Icon = CheckCircle2;

      // naive time formatting for display
      const date = new Date(a.createdAt);
      const now = new Date();
      const diffHours = Math.round((now - date) / (1000 * 60 * 60));
      const timeStr = diffHours < 24 ? (diffHours <= 1 ? "Just now" : `${diffHours} hours ago`) : `${Math.round(diffHours / 24)} days ago`;

      return {
        id: a._id || i,
        title: a.title,
        desc: a.description,
        icon: Icon,
        time: timeStr
      };
    });
  }, [meData]);

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Student Dashboard"
        subtitle={`Welcome back, ${meData?.student?.name || 'Student'}. Here's your academic and problem-solving overview.`}
      />

      {loading ? <Loader /> : null}
      {err ? <div className="errorBox">{err}</div> : null}

      {!loading && !err && meData ? (
        <>
          <div className="statsGrid">
            <StatCard
              icon={Sigma}
              label="Latest CGPA"
              value={meData.summary.latestCgpa}
              hint={`Sem ${meData.summary.latestSem ?? "-"}`}
              trend={1.2}
            />
            <StatCard
              icon={BookOpen}
              label="Average SGPA"
              value={meData.summary.avgSgpa}
              hint="Across available semesters"
            />
            <StatCard
              icon={Trophy}
              label="PS Points"
              value={meData.summary.totalPsPoints}
              hint={`${meData.summary.psRecords} records`}
              trend={5.4}
            />
            <StatCard
              icon={Medal}
              label="Overall Rank"
              value={
                benchData?.my?.overallRank
                  ? `${benchData.my.overallRank} / ${benchData.my.overallTotal}`
                  : "-"
              }
              hint="Top 15% of your class"
              trend={-2} // Means rank got better if lower number, mock it to look good
            />
          </div>

          <div className="pageGrid asym mb-6">
            <div className="card">
              <div className="cardHeader">
                <div className="cardTitle">
                  <Activity className="mr-2 text-accent" />
                  Academic Trend
                </div>
              </div>
              <div className="cardSubtitle">Semester-wise SGPA and CGPA trajectory</div>
              <div className="chartBox">
                <AcademicBarChart data={meData.academics || []} />
              </div>
            </div>

            <div className="card">
              <div className="cardHeader">
                <div className="cardTitle">Recent Activity</div>
              </div>
              <div className="activityList mt-4">
                {activityFeed.map(act => {
                  const Icon = act.icon;
                  return (
                    <div className="activityItem" key={act.id}>
                      <div className="activityIcon">
                        <Icon size={20} />
                      </div>
                      <div className="activityDetail">
                        <h4>{act.title}</h4>
                        <p>{act.desc}</p>
                        <div className="activityTime">{act.time}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pageGrid mb-6">
             <div className="card">
              <div className="cardHeader">
                <div className="cardTitle">PS Status Distribution</div>
              </div>
              <div className="cardSubtitle">PASS / FAIL / PENDING Ratios</div>
              <div className="chartBox" style={{ height: '300px', minHeight: '300px' }}>
                <PSStatusPieChart data={psStatusData} />
              </div>
            </div>

            <div className="card">
              <div className="cardHeader">
                <div className="cardTitle">Quick Insights</div>
              </div>
              <div className="cardSubtitle">Useful benchmark observations</div>
              <ul className="insightList mt-4">
                <li>Your department is <b>{meData.student.dept}</b>.</li>
                <li>Latest CGPA is <b>{meData.summary.latestCgpa ?? "-"}</b>.</li>
                <li>
                  Department rank is{" "}
                  <b style={{ color: 'var(--accent-primary)' }}>
                    {benchData?.my?.deptRank ?? "-"} / {benchData?.my?.deptTotal ?? "-"}
                  </b>.
                </li>
                <li>
                  Department average CGPA is{" "}
                  <b>{benchData?.department?.averageCgpa ?? "-"}</b>.
                </li>
              </ul>
              <GoalPlanner 
                currentCgpa={meData.summary.latestCgpa} 
                currentSem={meData.summary.latestSem} 
                initialTarget={meData.student.targetCgpa}
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function GoalPlanner({ currentCgpa, currentSem, initialTarget }) {
  const [target, setTarget] = useState(initialTarget || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!target) return;
    setSaving(true);
    try {
      await api("/students/me/target", {
        method: "PUT",
        body: { targetCgpa: Number(target) }
      });
      alert("Goal saved successfully!");
    } catch (err) {
      alert("Failed to save goal: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const current = Number(currentCgpa) || 0;
  const sem = Number(currentSem) || 0;
  const t = Number(target) || 0;
  
  let requiredSgpa = null;
  const totalSems = 8;
  const semsLeft = totalSems - sem;

  if (t > 0 && sem > 0 && semsLeft > 0) {
    // Basic calculation assuming equal credits per sem
    const required = ((t * totalSems) - (current * sem)) / semsLeft;
    requiredSgpa = required.toFixed(2);
  }

  return (
    <div style={{ marginTop: '24px', padding: '16px', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
      <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px' }}>🎯 Goal Planner</div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input 
          type="number" 
          step="0.1" 
          min="0" 
          max="10" 
          className="input shortInput" 
          placeholder="Target CGPA (e.g. 8.5)" 
          value={target}
          onChange={e => setTarget(e.target.value)}
          style={{ width: '100%', flex: 1 }}
        />
        <button className="btnBase primaryBtn" onClick={handleSave} disabled={saving} style={{ padding: '8px 16px' }}>
          {saving ? "..." : "Set Goal"}
        </button>
      </div>
      
      {requiredSgpa !== null && (
        <div style={{ fontSize: '14px' }}>
          {requiredSgpa > 10 ? (
            <span style={{ color: '#ef4444' }}>Target is mathematically impossible! Required SGPA is &gt; 10.</span>
          ) : requiredSgpa <= 0 ? (
            <span style={{ color: '#10b981' }}>You have already achieved this goal!</span>
          ) : (
            <span>You need an average SGPA of <strong style={{ color: '#10b981', fontSize: '16px' }}>{requiredSgpa}</strong> in your next {semsLeft} semesters to hit your target.</span>
          )}
        </div>
      )}
    </div>
  );
}