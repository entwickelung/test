import React from "react";

// Herz mit "F" als SVG-Badge (gut skalierbar, barrierefrei)
export default function FounderBadge({ title = "Founder", className = "" }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center ml-2 ${className}`}
      style={{ verticalAlign: "middle" }}
    >
      <svg
        width="20" height="20" viewBox="0 0 32 32"
        aria-hidden="true"
        style={{ display: "inline-block" }}
      >
        <circle cx="16" cy="16" r="15" fill="#D62C86" />
        <path
          d="M16 24s-8-5.5-8-11.5C8 7 13 7 16 13c3-6 8-6 8 0C24 18.5 16 24 16 24z"
          fill="#fff"
        />
        <text
          x="16" y="19.5"
          textAnchor="middle"
          fontWeight="bold"
          fontSize="10"
          fill="#D62C86"
          fontFamily="Arial, sans-serif"
        >
          F
        </text>
      </svg>
    </span>
  );
}