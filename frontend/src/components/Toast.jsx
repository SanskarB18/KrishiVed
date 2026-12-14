import React from "react";
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Toast() {
  const { toast, dismissToast, t } = useApp();
  if (!toast) return null;

  return (
    <div className="toast-region" role="status" aria-live="polite">
      <div className={`toast-card ${toast.type || "success"}`}>
        {toast.type === "error" ? (
          <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        ) : toast.type === "warning" ? (
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        ) : (
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        )}
        <span style={{ flex: 1 }}>{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label={t("common.dismiss")}
          style={{
            background: "transparent",
            border: "none",
            color: "#ffffff",
            cursor: "pointer",
            padding: "2px",
            display: "inline-flex",
          }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
