import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";
import { BENCHMARK_TABS, SKILLS } from "../../utils/constants";

export default function StudentBenchmark() {
  const [tab, setTab] = useState("CGPA");
  const [sem, setSem] = useState(6);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(3);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  async function loadData(nextTab = tab) {
    setLoading(true);
    setErr("");
    try {
      const out =
        nextTab === "CGPA"
          ? await api("/students/benchmark")
          : nextTab === "SGPA"
          ? await api(`/students/benchmark/sgpa?sem=${sem}`)
          : await api(`/students/benchmark/ps?skill=${skill}&level=${level}`);
      setData(out);
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(tab);
  }, [tab]);

  const chartData = useMemo(() => {
    if (!data) return [];
    const valueKey = tab === "CGPA" ? "cgpa" : tab === "SGPA" ? "sgpa" : "points";
    return [
      { label: "You", value: data.my?.[valueKey] || 0 },
      { label: "Dept Avg", value: data.department?.[tab === "CGPA" ? "averageCgpa" : tab === "SGPA" ? "averageSgpa" : "averagePoints"] || 0 },
      { label: "Dept Topper", value: data.department?.topper?.[valueKey] || 0 },
      { label: "Overall Topper", value: data.overall?.topper?.[valueKey] || 0 },
    ];
  }, [data, tab]);

  const rows = data?.compare?.top5Overall || [];

  return (
    <div>
      <Topbar eyebrow="Benchmark lab" title="Compare your standing with confidence" subtitle="Switch between cumulative performance, semester output, and skill benchmarks to spot gaps faster." />

      <Card
        title="Benchmark controls"
        subtitle="Tune the comparison dimension and refresh the live MongoDB data"
        right={<button className="primaryBtn" onClick={() => loadData()}>Refresh view</button>}
      >
        <Tabs tabs={BENCHMARK_TABS.map((item) => ({ key: item, label: item }))} active={tab} onChange={setTab} />
        <div className="filterBar">
          {tab === "SGPA" ? <input className="input shortInput" value={sem} onChange={(e) => setSem(e.target.value)} placeholder="Semester" /> : null}
          {tab === "PS" ? (
            <>
              <select className="input shortInput" value={skill} onChange={(e) => setSkill(e.target.value)}>
                {SKILLS.map((item) => <option key={item}>{item}</option>)}
              </select>
              <input className="input shortInput" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Level" />
            </>
          ) : null}
          {tab !== "CGPA" ? <button className="ghostBtn" onClick={() => loadData()}>Apply filters</button> : null}
        </div>
      </Card>

      {loading ? <Loader label="Recomputing your benchmark..." /> : null}
      {err ? <div className="errorBox">{err}</div> : null}

      {!loading && data ? (
        <>
          <div className="statsGrid compactGrid">
            <div className="miniMetric"><span>Overall rank</span><b>{data.my?.overallRank || "-"} / {data.my?.overallTotal || "-"}</b></div>
            <div className="miniMetric"><span>Department rank</span><b>{data.my?.deptRank || "-"} / {data.my?.deptTotal || "-"}</b></div>
            <div className="miniMetric"><span>Department</span><b>{data.department?.dept}</b></div>
            <div className="miniMetric"><span>Top performer</span><b>{data.overall?.topper?.name || "-"}</b></div>
          </div>

          <div className="twoColGrid">
            <Card title="Performance spread" subtitle="You versus averages and toppers">
              {chartData.some((item) => item.value > 0) ? <ComparisonBarChart data={chartData} /> : <EmptyState title="No benchmark chart yet" subtitle="This chart appears when benchmark records exist for the selected filter." />}
            </Card>
            <Card title="Interpretation" subtitle="Quick reading of the current benchmark view">
              <div className="stackList">
                <div className="insightCard"><strong>Your current value</strong><p>{tab === "CGPA" ? data.my?.cgpa : tab === "SGPA" ? data.my?.sgpa : data.my?.points}</p></div>
                <div className="insightCard"><strong>Department average</strong><p>{tab === "CGPA" ? data.department?.averageCgpa : tab === "SGPA" ? data.department?.averageSgpa : data.department?.averagePoints}</p></div>
                <div className="insightCard"><strong>Gap to topper</strong><p>{tab === "CGPA" ? ((data.overall?.topper?.cgpa || 0) - (data.my?.cgpa || 0)).toFixed(2) : tab === "SGPA" ? ((data.overall?.topper?.sgpa || 0) - (data.my?.sgpa || 0)).toFixed(2) : (data.overall?.topper?.points || 0) - (data.my?.points || 0)}</p></div>
              </div>
            </Card>
          </div>

          <div className="twoColGrid">
            <Card title="Top 5 overall">
              <Table columns={benchmarkColumns(tab)} rows={rows} />
            </Card>
            <Card title="Top 5 in your department">
              <Table columns={benchmarkColumns(tab)} rows={data.compare?.top5Dept || []} />
            </Card>
          </div>
        </>
      ) : !loading ? <EmptyState title="No benchmark data" subtitle="Upload academic or PS records to generate benchmark comparisons." /> : null}
    </div>
  );
}

function benchmarkColumns(tab) {
  return [
    { key: "roll", label: "Roll" },
    { key: "name", label: "Name" },
    { key: "dept", label: "Dept" },
    { key: "score", label: tab === "PS" ? "Points" : tab, render: (row) => row.points ?? row.sgpa ?? row.cgpa },
  ];
}
