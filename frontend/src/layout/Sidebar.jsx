import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Trophy,
  BarChart3,
  GraduationCap,
  Code2,
  Upload,
  Filter,
} from "lucide-react";

function LinkItem({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => `sideLink ${isActive ? "sideLinkActive" : ""}`}
    >
      <Icon size={18} />
      <span>{label}</span>
      <div style={{ 
        position: 'absolute', 
        right: '12px', 
        opacity: 0, 
        transition: 'opacity 0.2s',
        className: 'linkArrow'
      }} className="linkArrow">→</div>
    </NavLink>
  );
}

export default function Sidebar({ role, mobileOpen, setMobileOpen }) {
  return (
    <aside className="sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <div className="brandLogo">S</div>
        <div>
          <div className="brandTitle">Smart Academic</div>
          <div className="brandSub">{role?.toUpperCase()} PORTAL</div>
        </div>
      </div>

      <div className={`sidebarLinks ${mobileOpen ? 'open' : ''}`}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', marginBottom: '8px', marginTop: '16px' }}>
          MAIN MENU
        </div>
        {role === "admin" ? (
          <>
            <LinkItem to="/admin" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/admin/import" label="Import Center" icon={Upload} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/admin/analytics" label="Analytics" icon={Filter} onClick={() => setMobileOpen(false)} />
          </>
        ) : role === "faculty" ? (
          <>
            <LinkItem to="/faculty" label="Faculty Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} />
          </>
        ) : (
          <>
            <LinkItem to="/student" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/student/benchmark" label="Benchmark" icon={Trophy} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/student/leaderboard" label="Leaderboard" icon={BarChart3} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/student/academics" label="Academics" icon={GraduationCap} onClick={() => setMobileOpen(false)} />
            <LinkItem to="/student/ps" label="PS Analytics" icon={Code2} onClick={() => setMobileOpen(false)} />
          </>
        )}
      </div>

      <div style={{ marginTop: 'auto', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>System Status</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#10b981', fontWeight: 500 }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
          All services operational
        </div>
      </div>
    </aside>
  );
}