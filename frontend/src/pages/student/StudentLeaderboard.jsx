import React, { useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import { api } from "../../api/client";
import { DEPTS } from "../../utils/constants";
import { Award } from "lucide-react";

export default function StudentLeaderboard() {
  const [tab, setTab] = useState("CGPA");
  const [dept, setDept] = useState("ALL");
  const [order, setOrder] = useState("top");
  const [limit, setLimit] = useState(10);
  const [sem, setSem] = useState(4);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(2);

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");

  const RankBadge = ({ index }) => {
    if (order !== "top") return <span>#{index + 1}</span>;
    if (index === 0) return <span className="badge gold"><Award size={14} /> 1st</span>;
    if (index === 1) return <span className="badge silver"><Award size={14} /> 2nd</span>;
    if (index === 2) return <span className="badge bronze"><Award size={14} /> 3rd</span>;
    return <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>#{index + 1}</span>;
  };

  const columns = useMemo(() => {
    let base = [
      { key: "rank", label: "Rank", render: (row, idx) => <RankBadge index={rows.indexOf(row)} /> },
      { key: "roll", label: "Roll" },
      { key: "name", label: "Name", render: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span> },
      { key: "dept", label: "Dept" },
    ];
    
    if (tab === "CGPA") {
      base.push({ key: "cgpa", label: "CGPA", render: (r) => <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>{r.cgpa}</span> });
    } else if (tab === "SGPA") {
      base.push({ key: "sgpa", label: "SGPA", render: (r) => <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>{r.sgpa}</span> });
    } else {
      base.push(
        { key: "skill", label: "Skill" },
        { key: "level", label: "Level" },
        { key: "points", label: "Points", render: (r) => <span style={{ color: '#10b981', fontWeight: 800 }}>{r.points}</span> },
        { key: "status", label: "Status" }
      );
    }
    return base;
  }, [tab, order, rows]);

  async function fetchRows() {
    setErr("");
    setLoading(true);
    try {
      const d = dept === "ALL" ? "" : `&dept=${dept}`;

      let out;
      if (tab === "CGPA") {
        out = await api(`/rankings/cgpa?order=${order}&limit=${limit}${d}`);
      } else if (tab === "SGPA") {
        out = await api(`/rankings/sgpa?sem=${sem}&order=${order}&limit=${limit}${d}`);
      } else {
        out = await api(
          `/rankings/ps?skill=${skill}&level=${level}&order=${order}&limit=${limit}${d}`
        );
      }

      setRows(out.data || []);
    } catch (e) {
      setErr(e.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Leaderboard & Rankings"
        subtitle="Explore top and bottom performers by different criteria with dynamic gamification badges."
      />

      <Card
        title="Filters"
        subtitle="Choose ranking type and filter criteria"
        right={
          <button className="primaryBtn smallBtn" onClick={fetchRows}>
            Apply & Fetch
          </button>
        }
      >
        <Tabs
          tabs={[
            { key: "CGPA", label: "CGPA Rankings" },
            { key: "SGPA", label: "SGPA Rankings" },
            { key: "PS", label: "Problem Solving" },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="filterRow mt-4" style={{ background: 'var(--bg-color)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div className="inputGroup">
            <label>Department</label>
            <select className="input shortInput" value={dept} onChange={(e) => setDept(e.target.value)}>
              {DEPTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="inputGroup">
            <label>Order</label>
            <select className="input shortInput" value={order} onChange={(e) => setOrder(e.target.value)}>
              <option value="top">Top Performers</option>
              <option value="bottom">Bottom Performers</option>
            </select>
          </div>

          <div className="inputGroup">
            <label>Limit</label>
            <input
              className="input shortInput"
              style={{ width: '100px' }}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="10"
            />
          </div>

          {tab === "SGPA" && (
            <div className="inputGroup">
              <label>Semester</label>
              <input
                className="input shortInput"
                style={{ width: '100px' }}
                value={sem}
                onChange={(e) => setSem(e.target.value)}
                placeholder="4"
              />
            </div>
          )}

          {tab === "PS" && (
            <>
              <div className="inputGroup">
                <label>Skill</label>
                <input
                  className="input shortInput"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value.toUpperCase())}
                  placeholder="PYTHON"
                />
              </div>
              <div className="inputGroup">
                <label>Level</label>
                <input
                  className="input shortInput"
                  style={{ width: '80px' }}
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  placeholder="2"
                />
              </div>
            </>
          )}
        </div>
      </Card>

      {loading ? <Loader label="Loading rankings..." /> : null}
      {err ? <div className="errorBox mb-4">{err}</div> : null}

      {!loading && !err && (
        <Card title="Results" subtitle={rows.length > 0 ? `Showing ${rows.length} students` : "Apply filters to view results."}>
          {rows.length ? <Table columns={columns} rows={rows} /> : <EmptyState />}
        </Card>
      )}
    </div>
  );
}