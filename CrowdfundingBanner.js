import React from "react";

// GoFundMe-URL deiner Kampagne
const GOFUNDME_URL = "https://www.gofundme.com/f/meine-vision-deine-verbindung-unterstutze-gayhearts-dating"; // <--- ANPASSEN!

export default function CrowdfundingBanner() {
  // Optional: Telemetrie-Event
  const handleClick = () => {
    if (window.gtag) window.gtag("event", "crowdfunding_banner_clicked");
    window.open(GOFUNDME_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-pink-400 via-red-400 to-yellow-400 text-white rounded-lg shadow-md cursor-pointer hover:scale-105 transition mb-4"
      style={{ minHeight: 48 }}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label="Kampagne unterstützen"
    >
      <span role="img" aria-label="Herz" style={{ fontSize: 22 }}>❤️</span>
      <span className="font-semibold text-base">
        Werde Founder! Unterstütze unsere Vision.
      </span>
    </div>
  );
}