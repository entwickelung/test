import React from "react";
import FounderBadge from "./FounderBadge";

/**
 * ChatHeader zeigt den Chatpartner oben im Chat, inkl. Founder-Badge wenn vorhanden
 * 
 * Props:
 * - user: { displayName: string, photoURL: string, isFounder: boolean, ... }
 */
export default function ChatHeader({ user }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 border-b">
      <img
        src={user.photoURL || "/default-avatar.png"}
        alt={user.displayName}
        className="w-10 h-10 rounded-full object-cover border"
      />
      <span className="text-base font-semibold">{user.displayName}</span>
      {user.isFounder && <FounderBadge />}
      {/* Hier ggf. Statusanzeige, Button etc. */}
    </div>
  );
}