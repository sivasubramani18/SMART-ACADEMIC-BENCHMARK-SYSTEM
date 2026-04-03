import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  Trophy,
  BarChart3,
  Building2,
  TrendingUp
} from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import StatCard from "../../Component/common/StatCard";
import Loader from "../../Component/common/Loader";
import DeptPieChart from "../../Component/charts/DeptPieChart";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";
import { DEPTS } from "../../utils/constants";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [topper, setTopper] = useState(null);
  const [deptData, setDeptData] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const top = await api("/rankings/cgpa?order=top&limit=1");
        const deptCalls = await Promise.all(
          DEPTS.filter((d) => d !== "ALL").map(async (dept) => {
            const out = await api(`/rankings/cgpa?dept=${dept}&order=top&limit=200`);
            return {
              dept,
              count: out.data.length,
              average:
                out.data.length > 0
                  ? Number(
                      (
                        out.data.reduce((sum, x) => sum + (Number(x.cgpa) || 0), 0) /
                        out.data.length
                      ).toFixed(2)
                    )
                  : 0,
            };
          })
        );

        if (!mounted) return;
        setTopper(top.data?.[0] || null);
        setDeptData(deptCalls);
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

  const totalStudents = useMemo(
    () => deptData.reduce((sum, x) => sum + x.count, 0),
    [deptData]
  );

  const avgDeptChart = deptData.map((x) => ({
    label: x.dept,
    value: x.average,
  }));

  // Find top performing department for insights
  const topDept = useMemo(() => {
    if (!deptData.length) return null;
    return [...deptData].sort((a,b) => b.average - a.average)[0];
  }, [deptData]);

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Admin Control Center"
        subtitle="Overview of department distribution, topper insights, and university-wide analytics"
      />

      {loading ? <Loader /> : null}
      {err ? <div className="errorBox mb-6">{err}</div> : null}

      {!loading && !err && (
        <>
          <div className="statsGrid mb-6">
            <StatCard icon={Users} label="Total Students" value={totalStudents} hint="Active records" trend={3.2} />
            <StatCard icon={Trophy} label="University Topper" value={topper?.roll ?? "-"} hint={topper?.name ?? "No student data"} />
            <StatCard icon={BarChart3} label="Highest CGPA" value={topper?.cgpa ?? "-"} hint={topper?.dept ?? "Department"} trend={0.5} />
            <StatCard icon={Building2} label="Departments Active" value={deptData.length} hint="CSE/ECE/IT/MECH..." />
          </div>

          <div className="pageGrid mb-6">
            <Card title="Average CGPA by Department" subtitle="Computed from current student progress rankings">
              <div className="chartBox">
                <ComparisonBarChart data={avgDeptChart} />
              </div>
            </Card>
            
            <div style={{ display: 'grid', gridTemplateRows: '1fr auto', gap: '24px' }}>
              <Card title="Department Distribution" subtitle="Total student count by department spread">
                <div className="chartBox">
                  <DeptPieChart data={deptData} />
                </div>
              </Card>

              {topDept && (
                <div className="card" style={{ background: 'var(--accent-gradient)', color: 'white', border: 'none', marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.2)', borderRadius: '16px', backdropFilter: 'blur(10px)' }}>
                      <TrendingUp size={32} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.8, marginBottom: '4px' }}>Top Performing Dept</div>
                      <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{topDept.dept}</div>
                      <div style={{ fontSize: '14px', marginTop: '4px', opacity: 0.9 }}>Leading with an average CGPA of <b>{topDept.average}</b></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="card">
            <div className="cardHeader">
              <div className="cardTitle">System Tasks</div>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <button className="btnBase primaryBtn">Generate Universal Report</button>
              <button className="btnBase ghostBtn">Export Rankings (CSV)</button>
              <button className="btnBase dangerBtn">Clear Stale Records</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}