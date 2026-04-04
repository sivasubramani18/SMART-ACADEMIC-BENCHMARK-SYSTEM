import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ allowRoles, children }) {
  const { isAuthed, role } = useAuth();

  if (!isAuthed) return <Navigate to="/login" replace />;

  if (allowRoles && !allowRoles.includes(role)) {
    const fallback = role === "admin" ? "/admin" : role === "faculty" ? "/faculty" : "/student";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
