import React from "react";
import { Link, useLocation } from "react-router-dom";

// Hier sind alle zentralen Navigationslinks deiner App definiert.
// Erweitere oder ändere dieses Array, wenn du neue Seiten hinzufügst.
const navLinks = [
  { to: "/", label: "Startseite" },
  { to: "/register", label: "Registrieren" },
  { to: "/profile/settings", label: "Profil" },
  { to: "/verify", label: "Verifizierung" },
];

export default function Navigation() {
  const location = useLocation();
  return (
    <nav style={{
      background: "#fff",
      borderBottom: "1px solid #eee",
      padding: "12px 0",
      marginBottom: 24,
      display: "flex",
      justifyContent: "center",
      gap: 20
    }}>
      {navLinks.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          style={{
            color: location.pathname === link.to ? "#d62c86" : "#222",
            fontWeight: location.pathname === link.to ? "bold" : "normal",
            textDecoration: "none",
            fontSize: "1.1rem",
            padding: "6px 12px",
            borderRadius: 6,
            background: location.pathname === link.to ? "#f7e9f4" : "transparent"
          }}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}