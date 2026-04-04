import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import Sidebar from "./Sidebar";

export default function AppLayout() {
  const { role, logout, user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="appShell">
      <Sidebar role={role} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="mainWrap">
        <div className="shellToolbar">
          <button className="iconBtn mobileOnly" onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="shellIdentity">
            <div className="identityTitle">{user?.name || "Academic User"}</div>
            <div className="identityMeta">{role?.toUpperCase()} {user?.dept ? `- ${user.dept}` : ""}</div>
          </div>
          <button className="ghostBtn" onClick={handleLogout}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
