import React, { useEffect, useState } from "react";
import { Banknote, CheckSquare, ExternalLink, Percent } from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";

export default function LoansPage() {
  const { language, t, loanChecklist, setLoanChecklist } = useApp();
  const [loanData, setLoanData] = useState(null);
  const [activeLoanId, setActiveLoanId] = useState("short-term-crop-loan");

  useEffect(() => {
    fetch("/api/loans")
      .then((r) => r.json())
      .then((d) => setLoanData(d))
      .catch(() => {});
  }, []);

  if (!loanData) {
    return (
      <div className="main-container">
        <div className="card">{t("common.loading")}</div>
      </div>
    );
  }

  const activeLoan =
    loanData.loan_types.find((l) => l.id === activeLoanId) || loanData.loan_types[0];
  const sub = loanData.interest_subvention;

  const toggleDoc = (docId) => {
    setLoanChecklist((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  return (
    <div className="main-container">
      <div className="hero-banner">
        <div>
          <h2>
            <Banknote size={24} style={{ verticalAlign: "text-bottom", marginInlineEnd: "0.45rem" }} aria-hidden="true" />
            <span>{t("loans.title")}</span>
          </h2>
          <p>{t("loans.subtitle")}</p>
        </div>
      </div>

      {/* Loan Type Tabs (Short-Term Crop Loan vs Long-Term Equipment Loan) */}
      <section className="card" aria-labelledby="loan-types-heading">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBlockEnd: "1.15rem" }}>
          {loanData.loan_types.map((lt) => (
            <button
              key={lt.id}
              type="button"
              className={`btn ${activeLoanId === lt.id ? "btn-navy" : "btn-secondary"}`}
              onClick={() => setActiveLoanId(lt.id)}
            >
              {pickLang(lt.category, language)}
            </button>
          ))}
        </div>

        <h3 id="loan-types-heading" style={{ margin: "0 0 0.9rem", color: "#0e2744" }}>
          {pickLang(activeLoan.category, language)}
        </h3>

        <div className="metrics-grid" style={{ marginBlockEnd: "1.2rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("loans.tenure")}</div>
            <div style={{ fontWeight: 700, marginTop: "0.25rem" }}>{pickLang(activeLoan.tenure, language)}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.purpose")}</div>
            <div style={{ fontSize: "0.9rem", marginTop: "0.25rem" }}>{pickLang(activeLoan.purpose, language)}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.limitBasis")}</div>
            <div style={{ fontSize: "0.9rem", marginTop: "0.25rem" }}>{pickLang(activeLoan.credit_limit_basis, language)}</div>
          </div>
        </div>

        <h4 style={{ margin: "0 0 0.75rem", color: "#14532d" }}>{t("loans.stepByStep")}</h4>
        <div className="timeline-track">
          {activeLoan.steps.map((st) => (
            <div key={st.step} className="timeline-step">
              <span className="timeline-step-day">Step {st.step}</span>
              <h5 style={{ margin: "0 0 0.3rem", fontSize: "0.96rem", color: "#0e2744" }}>
                {pickLang(st.title, language)}
              </h5>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "#374151" }}>
                {pickLang(st.detail, language)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Documentation Checklist */}
      <section className="card" aria-labelledby="doc-checklist-heading">
        <div className="section-heading">
          <div>
            <h2 id="doc-checklist-heading">
              <CheckSquare size={22} color="#15803d" aria-hidden="true" />
              <span>{t("loans.checklistTitle")}</span>
            </h2>
            <p className="section-subtitle">{t("loans.checklistSub")}</p>
          </div>
        </div>

        <div style={{ display: "grid", gap: "0.65rem" }}>
          {loanData.document_checklist.map((doc) => {
            const checked = Boolean(loanChecklist[doc.id]);
            return (
              <label
                key={doc.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.75rem",
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  border: `1.5px solid ${checked ? "#16a34a" : "#d1ddd4"}`,
                  background: checked ? "#f0fdf4" : "#ffffff",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleDoc(doc.id)}
                  style={{ width: "20px", height: "20px", marginTop: "2px", accentColor: "#15803d" }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                    <strong style={{ color: "#0e2744" }}>{pickLang(doc.name, language)}</strong>
                    <span className="pill-badge">
                      {doc.mandatory ? t("loans.mandatory") : t("loans.optional")}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.86rem", color: "#4b5563", marginTop: "0.2rem" }}>
                    {pickLang(doc.notes, language)}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* KCC Interest Subvention & Repayment Terms */}
      <section className="card" aria-labelledby="subvention-heading">
        <div className="section-heading">
          <div>
            <h2 id="subvention-heading">
              <Percent size={22} color="#14365d" aria-hidden="true" />
              <span>{pickLang(sub.headline, language)}</span>
            </h2>
          </div>
        </div>

        <div className="metrics-grid" style={{ marginBlockEnd: "1rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("loans.baseRate")}</div>
            <div className="metric-value">{sub.base_rate}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.priDiscount")}</div>
            <div className="metric-value" style={{ color: "#1d4ed8" }}>−{sub.prompt_repayment_incentive}</div>
          </div>
          <div className="metric-box" style={{ background: "#f0fdf4", borderColor: "#86efac" }}>
            <div className="metric-label">{t("loans.effectiveRate")}</div>
            <div className="metric-value" style={{ color: "#15803d" }}>{sub.effective_rate}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.maxLimit")}</div>
            <div className="metric-value">{sub.max_limit_for_subvention}</div>
          </div>
        </div>

        <p style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", color: "#1f2937" }}>
          {pickLang(sub.summary, language)}
        </p>

        <div className="metric-box" style={{ marginBlockEnd: "1rem" }}>
          <div style={{ fontWeight: 800, color: "#0e2744", marginBlockEnd: "0.4rem" }}>
            {t("loans.repaymentTerms")}
          </div>
          <ul style={{ margin: 0, paddingInlineStart: "1.15rem", fontSize: "0.9rem", display: "grid", gap: "0.35rem" }}>
            {pickLang(sub.repayment_terms, language).map((term, idx) => (
              <li key={idx}>{term}</li>
            ))}
          </ul>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
          {sub.official_links.map((lnk, idx) => (
            <a
              key={idx}
              href={lnk.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <span>{pickLang(lnk.label, language)}</span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
