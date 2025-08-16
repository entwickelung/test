import React from "react";
import FounderBadge from "./FounderBadge";

/**
 * UserProfileCard zeigt einen Nutzer mit Profilbild, Name und ggf. Founder-Badge
 * 
 * Props:
 * - user: { displayName: string, photoURL: string, isFounder: boolean, ... }
 */
export default function UserProfileCard({ user }) {
  return (
    <div className="flex items-center gap-3 bg-white rounded-lg shadow p-4">
      <img
        src={user.photoURL || "/default-avatar.png"}
        alt={user.displayName}
        className="w-14 h-14 rounded-full object-cover border"
      />
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">{user.displayName}</span>
          {user.isFounder && <FounderBadge />}
        </div>
        {/* Hier ggf. weitere Userinfos */}
      </div>
    </div>
  );
}