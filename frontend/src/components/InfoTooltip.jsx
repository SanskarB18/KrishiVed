import React, { useState } from "react";
import { HelpCircle } from "lucide-react";

export default function InfoTooltip({ text, label = "More information" }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="tooltip-trigger" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        style={{
          border: "none",
          background: "transparent",
          padding: 0,
          display: "inline-flex",
          color: "inherit",
          cursor: "help",
        }}
      >
        <HelpCircle size={15} aria-hidden="true" />
      </button>
      {open && (
        <span className="tooltip-bubble" role="tooltip">
          {text}
        </span>
      )}
    </span>
  );
}
