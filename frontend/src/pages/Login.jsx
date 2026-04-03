import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, ShieldCheck, ArrowRight, Lock, Mail } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);

    try {
      const role = await login(email, password);
      // add a small delay for smoother transition effect
      setTimeout(() => {
        if (role === "admin") navigate("/admin", { replace: true });
        else if (role === "faculty") navigate("/faculty", { replace: true });
        else navigate("/student", { replace: true });
      }, 400);
    } catch (error) {
      setErr(error.message);
      setBusy(false);
    }
  }

  return (
    <div className="loginPage">
      <div className="loginLeft">
        <div className="loginOrb1"></div>
        <div className="loginOrb2"></div>
        
        <div className="loginContent">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '99px', marginBottom: '24px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#60a5fa', boxShadow: '0 0 10px #60a5fa' }}></span>
            <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '1px' }}>SYSTEM V2.0 LIVE</span>
          </div>

          <h1>Smart Academic Benchmark Portal</h1>
          <p>
            Experience the next generation of academic analytics based on your performance, PS benchmarks, and leaderboard rankings.
          </p>

          <div className="loginFeatures">
            <div className="loginFeature">
              <div style={{ background: 'rgba(59,130,246,0.2)', padding: '12px', borderRadius: '12px', color: '#60a5fa' }}>
                <GraduationCap size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', margin: '0 0 4px 0' }}>Student Analytics</h3>
                <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>Track growth and benchmark metrics</span>
              </div>
            </div>

            <div className="loginFeature" style={{ animationDelay: '0.2s' }}>
              <div style={{ background: 'rgba(139,92,246,0.2)', padding: '12px', borderRadius: '12px', color: '#a78bfa' }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', margin: '0 0 4px 0' }}>Admin Controls</h3>
                <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>Import data, filter and generate insights</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="loginRight">
        <form className="loginCard animate-fade-in" onSubmit={handleSubmit}>
          <div>
            <h2>Welcome back</h2>
            <p>Please enter your details to sign in.</p>
          </div>

          {err && (
            <div className="errorBox animate-fade-in">
              <Lock size={18} />
              {err}
            </div>
          )}

          <div className="inputGroup">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input
                className="input"
                style={{ width: '100%', paddingLeft: '44px' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="std001@clg.com"
                required
              />
            </div>
          </div>

          <div className="inputGroup">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input
                className="input"
                style={{ width: '100%', paddingLeft: '44px' }}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button className="primaryBtn" disabled={busy} style={{ width: '100%', marginTop: '8px', padding: '14px' }}>
            {busy ? (
              <span className="flex-between" style={{ justifyContent: 'center', gap: '10px' }}>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }}></span>
                Authenticating...
              </span>
            ) : (
              <span className="flex-between" style={{ width: '100%' }}>
                <span style={{ margin: '0 auto' }}>Sign In</span>
                <ArrowRight size={18} style={{ marginLeft: '-18px' }} />
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}