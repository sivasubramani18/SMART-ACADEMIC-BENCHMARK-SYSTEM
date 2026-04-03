import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppLayout from "./layout/AppLayout";

import Login from "./pages/Login";


import StudentBenchmark from "./pages/student/StudentBenchmark";
import StudentAcademics from "./pages/student/StudentAcademics";
import StudentPSAnalytics from "./pages/student/StudentPSAnalytics";
import StudentLeaderboard from "./pages/student/StudentLeaderboard";
import StudentDashboard from "./pages/student/studentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminImport from "./pages/admin/AdminImport";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import FacultyDashboard from "./pages/faculty/FacultyDashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<AppLayout />}>
        <Route
          path="/student"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/benchmark"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentBenchmark />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/academics"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentAcademics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/ps"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentPSAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/leaderboard"
          element={
            <ProtectedRoute allowRoles={["student"]}>
              <StudentLeaderboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/import"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminImport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowRoles={["admin"]}>
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowRoles={["faculty"]}>
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}