import React from "react";

const CROP_PALETTES = {
  soybean: { bg: "#ecfccb", accent: "#4d7c0f", motif: "pods" },
  cotton: { bg: "#f0fdf4", accent: "#15803d", motif: "boll" },
  maize: { bg: "#fef9c3", accent: "#ca8a04", motif: "cob" },
  pigeonpeas: { bg: "#ffedd5", accent: "#b45309", motif: "pods" },
  groundnut: { bg: "#fef3c7", accent: "#92400e", motif: "nut" },
  rice: { bg: "#dcfce7", accent: "#166534", motif: "grain" },
  wheat: { bg: "#fef08a", accent: "#a16207", motif: "grain" },
  sugarcane: { bg: "#dcfce7", accent: "#14532d", motif: "cane" },
  chickpea: { bg: "#fef3c7", accent: "#854d0e", motif: "pods" },
  pomegranate: { bg: "#ffe4e6", accent: "#be123c", motif: "fruit" },
  banana: { bg: "#fef9c3", accent: "#a16207", motif: "fruit" },
  mango: { bg: "#ffedd5", accent: "#c2410c", motif: "fruit" },
  grapes: { bg: "#f3e8ff", accent: "#7e22ce", motif: "fruit" },
  orange: { bg: "#ffedd5", accent: "#ea580c", motif: "fruit" },
};

export default function CropIllustration({ cropKey, color, size = 56 }) {
  const pal = CROP_PALETTES[cropKey] || {
    bg: "#eef4ef",
    accent: color || "#15803d",
    motif: "leaf",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-hidden="true"
      style={{
        display: "block",
        borderRadius: "12px",
        background: pal.bg,
        border: `1.5px solid ${pal.accent}33`,
        flexShrink: 0,
      }}
    >
      <circle cx="32" cy="32" r="24" fill={`${pal.accent}18`} />
      {pal.motif === "boll" && (
        <g>
          <path d="M32 50V30" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 38c4 4 16 4 20 0" stroke="#15803d" strokeWidth="3" fill="none" />
          <circle cx="25" cy="27" r="8" fill="#ffffff" stroke={pal.accent} strokeWidth="2" />
          <circle cx="39" cy="27" r="8" fill="#ffffff" stroke={pal.accent} strokeWidth="2" />
          <circle cx="32" cy="20" r="9" fill="#ffffff" stroke={pal.accent} strokeWidth="2" />
        </g>
      )}
      {pal.motif === "cob" && (
        <g>
          <ellipse cx="32" cy="30" rx="9" ry="16" fill="#eab308" stroke="#a16207" strokeWidth="2" />
          <path d="M26 22h12M25 29h14M26 36h12M32 16v28" stroke="#fef08a" strokeWidth="1.5" />
          <path d="M21 30c-3 10 3 18 11 20M43 30c3 10-3 18-11 20" stroke="#15803d" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}
      {pal.motif === "pods" && (
        <g>
          <path d="M22 46c-2-14 6-26 20-30" stroke={pal.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M24 38c6-14 14-18 22-18-2 10-8 20-22 18z" fill={pal.accent} opacity="0.85" />
          <circle cx="31" cy="33" r="3" fill="#fef9c3" />
          <circle cx="37" cy="27" r="3" fill="#fef9c3" />
        </g>
      )}
      {pal.motif === "nut" && (
        <g>
          <path d="M24 26c-4 0-7 4-6 9 1 4 4 6 8 5 3-1 5 1 8 0 4-1 7-5 6-10-1-4-5-6-9-4-2 1-5 0-7 0z" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <path d="M22 30h16" stroke="#fef3c7" strokeWidth="1.5" strokeDasharray="3 2" />
        </g>
      )}
      {pal.motif === "grain" && (
        <g>
          <path d="M32 50V16" stroke={pal.accent} strokeWidth="2.8" strokeLinecap="round" />
          {[20, 27, 34, 41].map((y) => (
            <g key={y}>
              <ellipse cx="26" cy={y} rx="4.5" ry="2.6" transform={`rotate(-25 26 ${y})`} fill={pal.accent} />
              <ellipse cx="38" cy={y - 2} rx="4.5" ry="2.6" transform={`rotate(25 38 ${y - 2})`} fill={pal.accent} />
            </g>
          ))}
        </g>
      )}
      {pal.motif === "cane" && (
        <g>
          <path d="M26 50V18M38 50V14" stroke={pal.accent} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M23 28h6M23 38h6M35 24h6M35 35h6" stroke="#fef9c3" strokeWidth="2" />
        </g>
      )}
      {(pal.motif === "fruit" || pal.motif === "leaf") && (
        <g>
          <circle cx="32" cy="34" r="13" fill={pal.accent} opacity="0.9" />
          <path d="M32 21c2-6 8-8 12-6-2 5-6 8-12 6z" fill="#15803d" />
          <circle cx="27" cy="30" r="3" fill="#ffffff" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}
