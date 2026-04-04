import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Radar, Sparkles } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { api } from "../api/client";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("cse001@smartacademic.local");
  const [password, setPassword] = useState("student123");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    api("/auth/demo-accounts").then((out) => setAccounts(out.accounts || [])).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const role = await login(email, password);
      navigate(role === "admin" ? "/admin" : role === "faculty" ? "/faculty" : "/student", { replace: true });
    } catch (error) {
      setErr(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="loginPage">
      <section className="loginHeroPanel">
        <div className="eyebrow">Smart Academic Benchmark System</div>
        <h1 className="loginHeroTitle">A sharper operating system for academic performance, benchmarking, and intervention.</h1>
        <p className="loginHeroText">
          Track student growth, identify risks early, and compare performance across academics and skill benchmarks with a professional analytics workspace.
        </p>
        <div className="heroFeatureGrid">
          <div className="heroFeatureCard">
            <Radar size={20} />
            <div>
              <strong>Benchmark Intelligence</strong>
              <p>Compare by department, semester, and skill lane with clear rankings.</p>
            </div>
          </div>
          <div className="heroFeatureCard">
            <Sparkles size={20} />
            <div>
              <strong>Actionable Dashboards</strong>
              <p>Student, faculty, and admin journeys are tailored for real decisions.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="loginFormPanel">
        <form className="loginCard" onSubmit={handleSubmit}>
          <div>
            <div className="eyebrow">Sign in</div>
            <h2>Use the seeded demo workspace</h2>
            <p className="muted">The system now starts with clean dummy data so every feature can be tested immediately.</p>
          </div>

          {err ? <div className="errorBox">{err}</div> : null}

          <div className="inputGroup">
            <label>Email</label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="inputGroup">
            <label>Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <button className="primaryBtn fullWidthBtn" disabled={busy}>
            <LockKeyhole size={16} />
            {busy ? "Signing in..." : "Enter workspace"}
            <ArrowRight size={16} />
          </button>

          <div className="demoAccountList">
            {accounts.map((account) => (
              <button
                type="button"
                key={account.role}
                className="demoAccountCard"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                }}
              >
                <div>
                  <strong>{account.role}</strong>
                  <p>{account.description}</p>
                </div>
                <span>{account.email}</span>
              </button>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
