import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import DoctorPage from "./pages/DoctorPage";
import ReceptionistPage from "./pages/ReceptionistPage";
import PatientPage from "./pages/PatientPage";
import ProtectedRoute from "./ProtectedRoute";

// Small wrappers so each page component stays framework-agnostic
// (they take onNavigate/onLogout callbacks instead of importing
// react-router-dom themselves).

function LoginRoute() {
  const navigate = useNavigate();
  return <LoginPage onNavigate={(path) => navigate(path)} />;
}

function DoctorRoute() {
  const navigate = useNavigate();
  return <DoctorPage onLogout={() => navigate("/login")} />;
}

function ReceptionistRoute() {
  const navigate = useNavigate();
  return <ReceptionistPage onLogout={() => navigate("/login")} />;
}

function PatientRoute() {
  const navigate = useNavigate();
  return <PatientPage onNavigate={(path) => navigate(path)} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />

        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRole="Doctor">
              <DoctorRoute />
            </ProtectedRoute>
          }
        />

        <Route
          path="/receptionist"
          element={
            <ProtectedRoute allowedRole="Receptionist">
              <ReceptionistRoute />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient"
          element={
            <ProtectedRoute allowedRole="Patient">
              <PatientRoute />
            </ProtectedRoute>
          }
        />

        {/* Root and unknown URLs go to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
