import React, { useEffect, useState } from "react";
import Topbar from "../../layout/Topbar";
import Card from "../../Component/common/Card";
import Loader from "../../Component/common/Loader";
import EmptyState from "../../Component/common/EmptyState";
import Table from "../../Component/common/Table";
import AcademicBarChart from "../../Component/charts/AcademicBarChart";
import { api } from "../../api/client";

export default function StudentAcademics() {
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

  return (
    <div>
      <Topbar
        title="Academic Analytics"
        subtitle="Semester-wise academic report and chart view"
      />

      {loading ? <Loader /> : null}
      {err ? <div className="errorBox">{err}</div> : null}
      {!loading && !err && !data ? <EmptyState /> : null}

      {!loading && !err && data ? (
        <>
          <Card title="Academic Performance Chart">
            <AcademicBarChart data={data.academics || []} />
          </Card>

          <Card title="Semester Report" subtitle="SGPA / CGPA by semester">
            <Table
              columns={[
                { key: "sem", label: "Semester" },
                { key: "sgpa", label: "SGPA" },
                { key: "cgpa", label: "CGPA" },
              ]}
              rows={data.academics || []}
            />
          </Card>
        </>
      ) : null}
    </div>
  );
}