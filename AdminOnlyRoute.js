import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminOnlyRoute({ children }) {
  const { currentUser, profile } = useAuth();

  // Nicht eingeloggt? -> Weiterleitung zur Startseite
  if (!currentUser) return <Navigate to="/" />;

  // Kein Admin? -> Weiterleitung zur Startseite
  if (!profile?.isAdmin) return <Navigate to="/" />;

  // Admin und eingeloggt: Zugriff gewähren
  return children;
}