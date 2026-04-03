import React, { useMemo, useState, useEffect } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import { downloadCsv } from "../../utils/export";

export default function FacultyDashboard() {
  const { dept } = useAuth();
  
  const [tab, setTab] = useState("CGPA");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [order, setOrder] = useState("top");
  const [limit, setLimit] = useState(10);
  const [sem, setSem] = useState(4);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(2);

  async function fetchData() {
    setErr("");
    setLoading(true);

    try {
      const d = dept ? `&dept=${dept}` : "";

      let out;
      if (tab === "CGPA") {
        out = await api(`/rankings/cgpa?order=${order}&limit=${limit}${d}`);
      } else if (tab === "SGPA") {
        out = await api(`/rankings/sgpa?sem=${sem}&order=${order}&limit=${limit}${d}`);
      } else {
        out = await api(`/rankings/ps?skill=${skill}&level=${level}&order=${order}&limit=${limit}${d}`);
      }

      setRows(out.data || []);
    } catch (e) {
      setErr(e.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [tab]);

  const chartData = useMemo(() => {
    return rows.slice(0, 5).map((r) => ({
      label: r.roll,
      value: r.cgpa ?? r.sgpa ?? r.points ?? 0,
    }));
  }, [rows]);

  const columns = useMemo(() => {
    if (tab === "CGPA") {
      return [
        { key: "roll", label: "Roll" },
        { key: "name", label: "Name" },
        { key: "cgpa", label: "CGPA" },
      ];
    }
    if (tab === "SGPA") {
      return [
        { key: "roll", label: "Roll" },
        { key: "name", label: "Name" },
        { key: "sgpa", label: "SGPA" },
      ];
    }
    return [
      { key: "roll", label: "Roll" },
      { key: "name", label: "Name" },
      { key: "points", label: "Points" },
      { key: "status", label: "Status" },
    ];
  }, [tab]);

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Faculty Dashboard"
        subtitle={`Viewing analytics for ${dept || "-"} Department`}
      />

      <Card
        title="Department Filters"
        subtitle="Analyze your department's performance"
        right={
          <button className="primaryBtn smallBtn" onClick={fetchData}>
            Apply
          </button>
        }
      >
        <Tabs
          tabs={[
            { key: "CGPA", label: "CGPA (Overall)" },
            { key: "SGPA", label: "SGPA (Semester)" },
            { key: "PS", label: "Problem Solving" },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="filterRow mt-4" style={{ background: 'var(--bg-color)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <div className="inputGroup">
            <label>Order</label>
            <select className="input shortInput" value={order} onChange={(e) => setOrder(e.target.value)}>
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>

          <div className="inputGroup">
             <label>Limit</label>
             <input
              className="input shortInput"
              style={{ width: '80px' }}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="10"
             />
          </div>

          {tab === "SGPA" && (
            <div className="inputGroup">
             <label>Sem</label>
             <input
              className="input shortInput"
              style={{ width: '80px' }}
              value={sem}
              onChange={(e) => setSem(e.target.value)}
              placeholder="Sem"
             />
            </div>
          )}

          {tab === "PS" && (
            <>
              <div className="inputGroup">
               <label>Skill</label>
               <input
                className="input shortInput"
                style={{ width: '100px' }}
                value={skill}
                onChange={(e) => setSkill(e.target.value.toUpperCase())}
                placeholder="Skill"
               />
              </div>
              <div className="inputGroup">
               <label>Level</label>
               <input
                className="input shortInput"
                style={{ width: '80px' }}
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                placeholder="Level"
               />
              </div>
            </>
          )}
        </div>
      </Card>

      {loading ? <Loader label="Fetching records..." /> : null}
      {err ? <div className="errorBox mb-4">{err}</div> : null}

      {!loading && !err && rows.length ? (
        <>
          <div className="pageGrid mb-6">
            <Card title="Top 5 Performance Chart">
              <ComparisonBarChart data={chartData} />
            </Card>

            <Card title="Department Briefing" subtitle="Summary of the current view">
              <ul className="insightList">
                <li>Total records found in your department: <b>{rows.length}</b>.</li>
                <li>Currently sorting by: <b>{order === 'top' ? 'Highest' : 'Lowest'}</b> {tab}.</li>
                <li>Download the full list to identify students needing attention.</li>
              </ul>
            </Card>
          </div>

          <Card 
            title="Department Ranking Results" 
            right={
              <button className="ghostBtn smallBtn" onClick={() => downloadCsv(rows, `faculty_export_${dept}_${tab}.csv`)}>
                Export to CSV
              </button>
            }
          >
            <Table columns={columns} rows={rows} />
          </Card>
        </>
      ) : null}

      {!loading && !err && !rows.length ? <EmptyState /> : null}
    </div>
  );
}
