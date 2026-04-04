import React, { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

function readLocalUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [dept, setDept] = useState(localStorage.getItem("dept"));
  const [user, setUser] = useState(readLocalUser());

  const value = useMemo(
    () => ({
      token,
      role,
      dept,
      user,
      isAuthed: Boolean(token),
      async login(email, password) {
        const out = await api("/auth/login", {
          method: "POST",
          body: { email, password },
        });

        localStorage.setItem("token", out.token);
        localStorage.setItem("role", out.role);
        localStorage.setItem("dept", out.dept || "");
        localStorage.setItem("user", JSON.stringify(out.user || null));
        setToken(out.token);
        setRole(out.role);
        setDept(out.dept || null);
        setUser(out.user || null);
        return out.role;
      },
      logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("dept");
        localStorage.removeItem("user");
        setToken(null);
        setRole(null);
        setDept(null);
        setUser(null);
      },
    }),
    [token, role, dept, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
