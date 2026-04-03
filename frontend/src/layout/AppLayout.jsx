import React, { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Sidebar from "./Sidebar";
import { LogOut, Moon, Sun, Bell, Menu } from "lucide-react";

export default function AppLayout() {
  const { role, logout, user } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState("light");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="appShell">
      <div className="sidebarWrap">
        <Sidebar role={role} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      </div>

      <div className="mainWrap animate-fade-in">
        <div className="topbar">
          <div>
            <button className="iconBtn" style={{ display: 'none' }} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu size={20} />
            </button>
            <div className="flex-between">
              {/* Mobile menu handled in responsive CSS, this topbar area is generic */}
            </div>
          </div>
          <div className="topbarActions">
            <button className="iconBtn" onClick={toggleTheme} title="Toggle Theme">
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button className="iconBtn" title="Notifications">
               <Bell size={20} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px', paddingLeft: '16px', borderLeft: '1px solid var(--border-color)' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{role === 'admin' ? 'Administrator' : 'Student'}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Status: Active</div>
              </div>
              <button className="ghostBtn" onClick={handleLogout} style={{ padding: '8px', borderRadius: '50%' }} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}