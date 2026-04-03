import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Tabs from "../../Component/common/Tabs";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import ComparisonBarChart from "../../Component/charts/ComparisonBarChart";
import Table from "../../Component/common/Table";
import { api } from "../../api/client";

export default function StudentBenchmark() {
  const [tab, setTab] = useState("CGPA");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);

  const [sem, setSem] = useState(4);
  const [skill, setSkill] = useState("PYTHON");
  const [level, setLevel] = useState(2);

  async function loadData() {
    setErr("");
    setLoading(true);

    try {
      let out;
      if (tab === "CGPA") out = await api("/students/benchmark");
      else if (tab === "SGPA") out = await api(`/students/benchmark/sgpa?sem=${sem}`);
      else out = await api(`/students/benchmark/ps?skill=${skill}&level=${level}`);

      setData(out);
    } catch (e) {
      setErr(e.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line
  }, [tab]);

  const compareData = useMemo(() => {
    if (!data) return [];

    if (tab === "CGPA") {
      return [
        { label: "Me", value: data.my?.cgpa ?? 0 },
        { label: "Dept Avg", value: data.department?.averageCgpa ?? 0 },
        { label: "Dept Topper", value: data.department?.topper?.cgpa ?? 0 },
        { label: "Overall Topper", value: data.overall?.topper?.cgpa ?? 0 },
      ];
    }

    if (tab === "SGPA") {
      return [
        { label: "Me", value: data.my?.sgpa ?? 0 },
        { label: "Dept Avg", value: data.department?.averageSgpa ?? 0 },
        { label: "Dept Topper", value: data.department?.topper?.sgpa ?? 0 },
        { label: "Overall Topper", value: data.overall?.topper?.sgpa ?? 0 },
      ];
    }

    return [
      { label: "Me", value: data.my?.points ?? 0 },
      { label: "Dept Avg", value: data.department?.averagePoints ?? 0 },
      { label: "Dept Topper", value: data.department?.topper?.points ?? 0 },
      { label: "Overall Topper", value: data.overall?.topper?.points ?? 0 },
    ];
  }, [data, tab]);

  return (
    <div>
      <Topbar
        title="Benchmark Center"
        subtitle="Compare yourself with department and overall toppers"
      />

      <Card
        title="Benchmark Type"
        subtitle="Switch benchmark mode and apply filters"
        right={
          <button className="primaryBtn smallBtn" onClick={loadData}>
            Refresh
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

        {tab === "SGPA" && (
          <div className="filterRow">
            <input
              className="input shortInput"
              value={sem}
              onChange={(e) => setSem(e.target.value)}
              placeholder="Semester"
            />
            <button className="ghostBtn" onClick={loadData}>Apply</button>
          </div>
        )}

        {tab === "PS" && (
          <div className="filterRow">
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
            <button className="ghostBtn" onClick={loadData}>Apply</button>
          </div>
        )}
      </Card>

      {loading ? <Loader label="Loading benchmark..." /> : null}
      {err ? <div className="errorBox">{err}</div> : null}
      {!loading && !err && !data ? <EmptyState /> : null}

      {!loading && !err && data ? (
        <>
          <div className="statsGrid benchmarkStats">
            <div className="miniMetric">
              <span>My Rank</span>
              <b>{data.my?.overallRank ?? "-"} / {data.my?.overallTotal ?? "-"}</b>
            </div>
            <div className="miniMetric">
              <span>Dept Rank</span>
              <b>{data.my?.deptRank ?? "-"} / {data.my?.deptTotal ?? "-"}</b>
            </div>
            <div className="miniMetric">
              <span>Department</span>
              <b>{data.department?.dept ?? "-"}</b>
            </div>
            <div className="miniMetric">
              <span>Topper</span>
              <b>{data.overall?.topper?.roll ?? "-"}</b>
            </div>
          </div>

          <div className="pageGrid">
            <Card title="Comparison Chart" subtitle="Me vs averages vs toppers">
              <ComparisonBarChart data={compareData} />
            </Card>

            <Card title="Insight Summary" subtitle="Performance interpretation">
              <ul className="insightList">
                <li>
                  You are ranked <b>{data.my?.overallRank ?? "-"}</b> overall.
                </li>
                <li>
                  Department topper is <b>{data.department?.topper?.roll ?? "-"}</b>.
                </li>
                <li>
                  Overall topper is <b>{data.overall?.topper?.roll ?? "-"}</b>.
                </li>
                <li>
                  Your department average is{" "}
                  <b>
                    {tab === "CGPA"
                      ? data.department?.averageCgpa
                      : tab === "SGPA"
                      ? data.department?.averageSgpa
                      : data.department?.averagePoints}
                  </b>.
                </li>
              </ul>
            </Card>
          </div>

          <div className="pageGrid">
            <Card title="Top 5 Overall">
              <Table
                columns={[
                  { key: "roll", label: "Roll" },
                  { key: "name", label: "Name" },
                  { key: "dept", label: "Dept" },
                  {
                    key: "value",
                    label: tab === "PS" ? "Points" : tab,
                    render: (r) => r.points ?? r.sgpa ?? r.cgpa,
                  },
                ]}
                rows={data.compare?.top5Overall || []}
              />
            </Card>

            <Card title="Top 5 Department">
              <Table
                columns={[
                  { key: "roll", label: "Roll" },
                  { key: "name", label: "Name" },
                  { key: "dept", label: "Dept" },
                  {
                    key: "value",
                    label: tab === "PS" ? "Points" : tab,
                    render: (r) => r.points ?? r.sgpa ?? r.cgpa,
                  },
                ]}
                rows={data.compare?.top5Dept || []}
              />
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}