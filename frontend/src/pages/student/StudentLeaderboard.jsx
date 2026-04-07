import React, { useMemo, useState } from "react";
import { Medal } from "lucide-react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import { api } from "../../api/client";
import { BENCHMARK_TABS, DEPTS, SKILLS } from "../../utils/constants";

export default function StudentLeaderboard() {
  const [tab, setTab] = useState("CGPA");
  const [dept, setDept] = useState("ALL");
  const [order, setOrder] = useState("top");
  const [limit, setLimit] = useState(10);
  const [sem, setSem] = useState(6);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(3);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function fetchRows() {
    setLoading(true);
    setErr("");
    try {
      const deptFilter = dept === "ALL" ? "" : `&dept=${dept}`;
      const out =
        tab === "CGPA"
          ? await api(`/rankings/cgpa?order=${order}&limit=${limit}${deptFilter}`)
          : tab === "SGPA"
          ? await api(`/rankings/sgpa?sem=${sem}&order=${order}&limit=${limit}${deptFilter}`)
          : await api(`/rankings/ps?skill=${skill}&level=${level}&order=${order}&limit=${limit}${deptFilter}`);
      setRows(out.data || []);
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  }

  const columns = useMemo(() => {
    const base = [
      { key: "rank", label: "Rank", render: (row) => <RankBadge index={rows.indexOf(row)} order={order} /> },
      { key: "roll", label: "Roll" },
      { key: "name", label: "Name" },
      { key: "dept", label: "Dept" },
    ];

    if (tab === "CGPA") return [...base, { key: "cgpa", label: "CGPA" }];
    if (tab === "SGPA") return [...base, { key: "sgpa", label: "SGPA" }];
    return [...base, { key: "skill", label: "Skill" }, { key: "level", label: "Level" }, { key: "points", label: "Points" }, { key: "status", label: "Status" }];
  }, [rows, tab, order]);

  return (
    <div>
      <Topbar eyebrow="Leaderboard" title="Explore top and bottom performers" subtitle="Scan institution-level rankings by cumulative academics, semester results, or problem-solving skill performance." />
      <Card title="Ranking controls" subtitle="Adjust the scope, metric, and ranking direction" right={<button className="primaryBtn" onClick={fetchRows}>Run leaderboard</button>}>
        <Tabs tabs={BENCHMARK_TABS.map((item) => ({ key: item, label: item }))} active={tab} onChange={setTab} />
        <div className="filterBar multiLine">
          <select className="input shortInput" value={dept} onChange={(e) => setDept(e.target.value)}>{DEPTS.map((item) => <option key={item}>{item}</option>)}</select>
          <select className="input shortInput" value={order} onChange={(e) => setOrder(e.target.value)}><option value="top">Top performers</option><option value="bottom">Bottom performers</option></select>
          <input className="input shortInput" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="Limit" />
          {tab === "SGPA" ? <input className="input shortInput" value={sem} onChange={(e) => setSem(e.target.value)} placeholder="Semester" /> : null}
          {tab === "PS" ? (
            <>
              <select className="input shortInput" value={skill} onChange={(e) => setSkill(e.target.value)}>{SKILLS.map((item) => <option key={item}>{item}</option>)}</select>
              <input className="input shortInput" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Level" />
            </>
          ) : null}
        </div>
      </Card>

      {loading ? <Loader label="Building leaderboard..." /> : null}
      {err ? <div className="errorBox">{err}</div> : null}

      {!loading && rows.length ? (
        <Card title="Ranking results" subtitle={`Showing ${rows.length} records`}>
          <Table columns={columns} rows={rows} />
        </Card>
      ) : !loading ? <EmptyState title="No ranking results" subtitle="Run the leaderboard after academic or PS data is available for the selected filter." /> : null}
    </div>
  );
}

function RankBadge({ index, order }) {
  if (order === "bottom") return <span className="rankChip">#{index + 1}</span>;
  if (index === 0) return <span className="rankChip gold"><Medal size={14} /> 1</span>;
  if (index === 1) return <span className="rankChip silver"><Medal size={14} /> 2</span>;
  if (index === 2) return <span className="rankChip bronze"><Medal size={14} /> 3</span>;
  return <span className="rankChip">#{index + 1}</span>;
}
