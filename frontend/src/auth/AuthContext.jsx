import React, { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [dept, setDept] = useState(localStorage.getItem("dept"));

  const value = useMemo(() => {
    return {
      token,
      role,
      dept,
      isAuthed: Boolean(token),
      async login(email, password) {
        const out = await api("/auth/login", {
          method: "POST",
          body: { email, password },
        });

        localStorage.setItem("token", out.token);
        localStorage.setItem("role", out.role);
        if (out.dept) localStorage.setItem("dept", out.dept);
        setToken(out.token);
        setRole(out.role);
        setDept(out.dept || null);
        return out.role;
      },
      logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("dept");
        setToken(null);
        setRole(null);
        setDept(null);
      },
    };
  }, [token, role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}