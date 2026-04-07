import React from "react";
import { NavLink } from "react-router-dom";
import { BarChart3, BellRing, BookOpenCheck, BriefcaseBusiness, Database, FileText, LayoutDashboard, LibraryBig, Shield, Sparkles, Trophy, UsersRound, ClipboardList } from "lucide-react";

function LinkItem({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink to={to} onClick={onClick} className={({ isActive }) => `sideLink ${isActive ? "sideLinkActive" : ""}`}>
      <Icon size={18} />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ role, mobileOpen, setMobileOpen }) {
  const closeMenu = () => setMobileOpen(false);

  return (
    <aside className={`sidebar ${mobileOpen ? "sidebarOpen" : ""}`}>
      <div className="brandBlock">
        <div className="brandLogo">SB</div>
        <div>
          <div className="brandTitle">Smart Academic</div>
          <div className="brandSub">Benchmark System</div>
        </div>
      </div>

      <div className="sidebarSectionLabel">Workspace</div>
      <div className="sidebarLinks">
        {role === "admin" ? (
          <>
            <LinkItem to="/admin" label="Executive Dashboard" icon={LayoutDashboard} onClick={closeMenu} />
            <LinkItem to="/admin/analytics" label="Analytics Studio" icon={BarChart3} onClick={closeMenu} />
            <LinkItem to="/admin/reports" label="Reports Center" icon={FileText} onClick={closeMenu} />
            <LinkItem to="/admin/data-lab" label="Data Lab" icon={Database} onClick={closeMenu} />
          </>
        ) : role === "faculty" ? (
          <>
            <LinkItem to="/faculty" label="Department Pulse" icon={UsersRound} onClick={closeMenu} />
            <LinkItem to="/faculty/interventions" label="Interventions" icon={ClipboardList} onClick={closeMenu} />
          </>
        ) : (
          <>
            <LinkItem to="/student" label="Success Hub" icon={LayoutDashboard} onClick={closeMenu} />
            <LinkItem to="/student/benchmark" label="Benchmark Lab" icon={Trophy} onClick={closeMenu} />
            <LinkItem to="/student/academics" label="Academic Trend" icon={BookOpenCheck} onClick={closeMenu} />
            <LinkItem to="/student/subjects" label="Subject Insights" icon={LibraryBig} onClick={closeMenu} />
            <LinkItem to="/student/ps" label="Skill Matrix" icon={Sparkles} onClick={closeMenu} />
            <LinkItem to="/student/career" label="Career Readiness" icon={BriefcaseBusiness} onClick={closeMenu} />
            <LinkItem to="/student/support" label="Alerts and Support" icon={BellRing} onClick={closeMenu} />
            <LinkItem to="/student/leaderboard" label="Leaderboard" icon={Shield} onClick={closeMenu} />
          </>
        )}
      </div>

      <div className="sidebarStatusCard">
        <div className="sidebarSectionLabel">System state</div>
        <strong>MongoDB storage active</strong>
        <p>Admin uploads and academic records now come from the database collections.</p>
      </div>
    </aside>
  );
}
