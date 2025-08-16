import React from "react";

export default function FounderVerifyModal({ open, onClose, userId }) {
  const [copied, setCopied] = React.useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(userId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
      aria-modal="true"
    >
      <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute right-2 top-2 text-lg text-gray-400 hover:text-gray-600"
          aria-label="Schließen"
        >×</button>
        <h2 className="text-xl font-bold mb-3">Spende verifizieren</h2>
        <p className="mb-3">
          Vielen Dank für deine Unterstützung!<br />
          Um dein <b>Founder-Badge</b> zu erhalten, sende uns einen Screenshot deiner Spendenbestätigung an:<br />
          <a href="mailto:spenden@gayhearts.app" className="text-pink-700 hover:underline">spendenbestätigung@gayhearts.app</a>
        </p>
        <p className="mb-2">
          <b>Wichtig:</b> Gib in der E-Mail bitte deine User-ID an:
        </p>
        <div className="flex items-center mb-2">
          <code className="bg-gray-100 rounded px-2 py-1 text-sm font-mono mr-2">{userId}</code>
          <button
            onClick={handleCopy}
            className="bg-pink-500 hover:bg-pink-700 text-white px-2 py-1 rounded text-xs font-bold"
          >
            {copied ? "Kopiert!" : "Kopieren"}
          </button>
        </div>
        <div className="text-xs text-gray-500">
          Bitte beachte: Die manuelle Prüfung kann bis zu 48 Stunden dauern.
        </div>
      </div>
    </div>
  );
}