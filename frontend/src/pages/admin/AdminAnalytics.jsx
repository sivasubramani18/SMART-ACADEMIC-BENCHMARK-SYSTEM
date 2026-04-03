import React, { useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Table from "../../Component/common/Table";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import { api } from "../../api/client";
import { DEPTS } from "../../utils/constants";
import { downloadCsv } from "../../utils/export";

export default function AdminAnalytics() {
  const [tab, setTab] = useState("CGPA");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [dept, setDept] = useState("ALL");
  const [order, setOrder] = useState("top");
  const [limit, setLimit] = useState(10);
  const [sem, setSem] = useState(4);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(2);

  async function fetchData() {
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
        { key: "dept", label: "Dept" },
        { key: "cgpa", label: "CGPA" },
      ];
    }
    if (tab === "SGPA") {
      return [
        { key: "roll", label: "Roll" },
        { key: "name", label: "Name" },
        { key: "dept", label: "Dept" },
        { key: "sgpa", label: "SGPA" },
      ];
    }
    return [
      { key: "roll", label: "Roll" },
      { key: "name", label: "Name" },
      { key: "dept", label: "Dept" },
      { key: "skill", label: "Skill" },
      { key: "level", label: "Level" },
      { key: "points", label: "Points" },
      { key: "status", label: "Status" },
    ];
  }, [tab]);

  return (
    <div>
      <Topbar
        title="Analytics & Rankings"
        subtitle="Admin filtering console for performance analysis"
      />

      <Card
        title="Filters"
        subtitle="Choose a ranking type and set criteria"
        right={
          <button className="primaryBtn smallBtn" onClick={fetchData}>
            Apply
          </button>
        }
      >
        <Tabs
          tabs={[
            { key: "CGPA", label: "CGPA" },
            { key: "SGPA", label: "SGPA" },
            { key: "PS", label: "PS" },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="filterRow">
          <select className="input shortInput" value={dept} onChange={(e) => setDept(e.target.value)}>
            {DEPTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select className="input shortInput" value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
          </select>

          <input
            className="input shortInput"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="Limit"
          />

          {tab === "SGPA" && (
            <input
              className="input shortInput"
              value={sem}
              onChange={(e) => setSem(e.target.value)}
              placeholder="Sem"
            />
          )}

          {tab === "PS" && (
            <>
              <input
                className="input shortInput"
                value={skill}
                onChange={(e) => setSkill(e.target.value.toUpperCase())}
                placeholder="Skill"
              />
              <input
                className="input shortInput"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                placeholder="Level"
              />
            </>
          )}
        </div>
      </Card>

      {loading ? <Loader label="Fetching analytics..." /> : null}
      {err ? <div className="errorBox">{err}</div> : null}

      {!loading && !err && rows.length ? (
        <>
          <div className="pageGrid">
            <Card title="Top 5 Chart" subtitle="Visual snapshot">
              <ComparisonBarChart data={chartData} />
            </Card>

            <Card title="Quick Insight" subtitle="Interpreting current filter result">
              <ul className="insightList">
                <li>Showing <b>{rows.length}</b> records.</li>
                <li>Current mode: <b>{tab}</b>.</li>
                <li>Department filter: <b>{dept}</b>.</li>
                <li>Order: <b>{order}</b>.</li>
              </ul>
            </Card>
          </div>

          <Card 
            title="Filtered Results" 
            right={
              <button className="ghostBtn smallBtn" onClick={() => downloadCsv(rows, `export_${tab}_${dept}.csv`)}>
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