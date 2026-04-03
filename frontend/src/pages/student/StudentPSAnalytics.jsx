import React, { useEffect, useMemo, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import PSStatusPieChart from "../../Component/charts/PSStatusPieChart";
import { api } from "../../api/client";

export default function StudentPSAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const out = await api("/students/me");
        if (!mounted) return;
        setData(out);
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

  const pieData = useMemo(() => {
    const ps = data?.ps || [];
    return [
      { name: "PASS", value: ps.filter((x) => x.status === "PASS").length },
      { name: "FAIL", value: ps.filter((x) => x.status === "FAIL").length },
      { name: "PENDING", value: ps.filter((x) => x.status === "PENDING").length },
    ];
  }, [data]);

  return (
    <div>
      <Topbar
        title="PS Analytics"
        subtitle="Track your skill-wise PS performance and results"
      />

      {loading ? <Loader /> : null}
      {err ? <div className="errorBox">{err}</div> : null}
      {!loading && !err && !data ? <EmptyState /> : null}

      {!loading && !err && data ? (
        <>
          <div className="pageGrid">
            <Card title="PS Status Split">
              <PSStatusPieChart data={pieData} />
            </Card>

            <Card title="Quick PS Summary">
              <ul className="insightList">
                <li>Total points: <b>{data.summary.totalPsPoints}</b></li>
                <li>Total records: <b>{data.summary.psRecords}</b></li>
                <li>Best use: benchmark by skill and level</li>
              </ul>
            </Card>
          </div>

          <Card title="PS Records Table">
            <Table
              columns={[
                { key: "skill", label: "Skill" },
                { key: "level", label: "Level" },
                { key: "points", label: "Points" },
                { key: "attempts", label: "Attempts" },
                { key: "status", label: "Status" },
                {
                  key: "date",
                  label: "Date",
                  render: (r) => String(r.date).slice(0, 10),
                },
              ]}
              rows={data.ps || []}
            />
          </Card>
        </>
      ) : null}
    </div>
  );
}