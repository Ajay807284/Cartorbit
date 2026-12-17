import React from "react";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cartorbit-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6C3BCE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#FFD84D" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="14"
        fill="#32166D"
        fillOpacity="0.12"
        stroke="url(#cartorbit-grad)"
        strokeWidth="2"
      />
      <ellipse
        cx="24"
        cy="24"
        rx="16"
        ry="7.5"
        transform="rotate(-28 24 24)"
        stroke="#6C3BCE"
        strokeWidth="2.2"
      />
      <ellipse
        cx="24"
        cy="24"
        rx="16"
        ry="7.5"
        transform="rotate(28 24 24)"
        stroke="#FFD84D"
        strokeOpacity="0.9"
        strokeWidth="1.8"
        strokeDasharray="4 3"
      />
      <circle cx="24" cy="24" r="5.5" fill="url(#cartorbit-grad)" />
      <circle cx="37" cy="17" r="2.8" fill="#FFD84D" />
    </svg>
  );
}
