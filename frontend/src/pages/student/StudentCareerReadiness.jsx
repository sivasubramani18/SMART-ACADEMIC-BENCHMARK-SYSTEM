import React, { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, Gauge, Target, UserRoundCheck } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";

export default function StudentCareerReadiness() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [benchmark, setBenchmark] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api("/students/me"), api("/students/benchmark")])
      .then(([me, bench]) => {
        setProfile(me);
        setBenchmark(bench);
      })
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const chartData = useMemo(() => {
    if (!profile) return [];
    return [
      { label: "Readiness", value: profile.summary.readinessScore },
      { label: "Attendance", value: profile.summary.attendance },
      { label: "CGPA x10", value: (profile.summary.latestCgpa || 0) * 10 },
      { label: "PS Points", value: profile.summary.totalPsPoints },
    ];
  }, [profile]);

  if (loading) return <Loader label="Loading career readiness view..." />;
  if (err) return <div className="errorBox">{err}</div>;

  const student = profile.student;
  const gap = Math.max(0, Number((student.targetCgpa - (profile.summary.latestCgpa || 0)).toFixed(2)));

  return (
    <div>
      <Topbar eyebrow="Career readiness" title="Placement and progression readiness" subtitle="Track how academics, attendance, and skill output combine into employability readiness for the current semester cycle." />

      <div className="statsGrid compactGrid">
        <div className="miniMetric"><span><Gauge size={14} /> Readiness Score</span><b>{profile.summary.readinessScore}</b></div>
        <div className="miniMetric"><span><Target size={14} /> Target Gap</span><b>{gap}</b></div>
        <div className="miniMetric"><span><BriefcaseBusiness size={14} /> Career Track</span><b>{student.placementTrack}</b></div>
        <div className="miniMetric"><span><UserRoundCheck size={14} /> Mentor</span><b>{student.mentor}</b></div>
      </div>

      <div className="twoColGrid">
        <Card title="Career profile" subtitle="Current positioning for internships and placements">
          <div className="stackList">
            <div className="insightCard"><div><strong>Focus area</strong><p>{student.focusArea}</p></div></div>
            <div className="insightCard"><div><strong>Department benchmark rank</strong><p>{benchmark.my?.deptRank || "-"} out of {benchmark.my?.deptTotal || "-"}</p></div></div>
            <div className="insightCard"><div><strong>Credits completed</strong><p>{student.creditsCompleted}</p></div></div>
            <div className="insightCard"><div><strong>Placement recommendation</strong><p>Build one portfolio project aligned to {student.placementTrack} and improve your weakest PS skill this month.</p></div></div>
          </div>
        </Card>
        <Card title="Readiness factors" subtitle="Normalized components used in the current readiness view">
          {chartData.some((item) => item.value > 0) ? <ComparisonBarChart data={chartData} /> : <EmptyState title="No readiness factors yet" subtitle="Attendance, academics, and PS scores are needed to build this view." />}
        </Card>
      </div>
    </div>
  );
}
