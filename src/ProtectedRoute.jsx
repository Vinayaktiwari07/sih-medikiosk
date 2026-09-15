import React from "react";
import { Navigate } from "react-router-dom";

/**
 * Wrap any dashboard route with this. If no one is logged in, or the
 * logged-in role doesn't match the route, it bounces back to /login
 * instead of rendering the page.
 *
 * Swap localStorage for your real auth (e.g. a token from your backend)
 * once you have login working end-to-end — this is just enough to stop
 * someone typing /receptionist straight into the address bar.
 */
export default function ProtectedRoute({ allowedRole, children }) {
  const loggedInRole = localStorage.getItem("sih_role");

  if (!loggedInRole) {
    return <Navigate to="/login" replace />;
  }

  if (loggedInRole !== allowedRole) {
    // Logged in, but as the wrong role — send them to their own dashboard
    // instead of silently letting them view someone else's.
    return <Navigate to={`/${loggedInRole.toLowerCase()}`} replace />;
  }

  return children;
}
