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
        <div className="card" style={{ display: "grid", gap: "0.7rem" }}>
          <div className="skeleton-line" style={{ width: "40%", height: 22 }} />
          <div className="skeleton-line" style={{ width: "80%" }} />
        </div>
      </div>
    );
  }

  const activeLoan = loanData.loan_types.find((l) => l.id === activeLoanId) || loanData.loan_types[0];
  const sub = loanData.interest_subvention;

  const toggleDoc = (docId) => {
    setLoanChecklist((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  const totalDocs = loanData.document_checklist.length;
  const readyDocs = loanData.document_checklist.filter((d) => Boolean(loanChecklist[d.id])).length;

  return (
    <div className="main-container">
      <section className="page-header-card">
        <div>
          <h1>
            <Banknote size={22} style={{ verticalAlign: "text-bottom", marginInlineEnd: "0.45rem" }} aria-hidden="true" />
            <span>{t("loans.title")}</span>
          </h1>
          <p>{t("loans.subtitle")}</p>
        </div>
      </section>

      {/* Loan Type Selector */}
      <section className="card" aria-labelledby="loan-types-heading">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBlockEnd: "1.15rem" }}>
          {loanData.loan_types.map((lt) => (
            <button
              key={lt.id}
              type="button"
              className={`btn ${activeLoanId === lt.id ? "btn-primary" : "btn-outline"}`}
              onClick={() => setActiveLoanId(lt.id)}
            >
              {pickLang(lt.category, language)}
            </button>
          ))}
        </div>

        <h2 id="loan-types-heading" style={{ margin: "0 0 0.9rem", fontSize: "1.1rem", color: "var(--slate-900)" }}>
          {pickLang(activeLoan.category, language)}
        </h2>

        <div className="metrics-grid" style={{ marginBlockEnd: "1.2rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("loans.tenure")}</div>
            <div style={{ fontWeight: 700, marginTop: "0.25rem", fontSize: "0.93rem" }}>
              {pickLang(activeLoan.tenure, language)}
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.purpose")}</div>
            <div style={{ fontSize: "0.88rem", marginTop: "0.25rem", color: "var(--slate-700)" }}>
              {pickLang(activeLoan.purpose, language)}
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.limitBasis")}</div>
            <div style={{ fontSize: "0.88rem", marginTop: "0.25rem", color: "var(--slate-700)" }}>
              {pickLang(activeLoan.credit_limit_basis, language)}
            </div>
          </div>
        </div>

        <h3 style={{ margin: "0 0 0.75rem", fontSize: "0.98rem", color: "var(--forest-900)" }}>
          {t("loans.stepByStep")}
        </h3>
        <div className="timeline-track">
          {activeLoan.steps.map((st) => (
            <div key={st.step} className="timeline-step">
              <span className="timeline-step-day tabular-nums">Step {st.step}</span>
              <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", color: "var(--slate-900)" }}>
                {pickLang(st.title, language)}
              </h4>
              <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--slate-700)" }}>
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
              <CheckSquare size={20} color="#1f6a46" aria-hidden="true" />
              <span>{t("loans.checklistTitle")}</span>
            </h2>
            <p className="section-subtitle">{t("loans.checklistSub")}</p>
          </div>
          <span className="pill-badge tabular-nums">
            {t("loans.checklistProgress")}: {readyDocs}/{totalDocs}
          </span>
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
                  border: `1.5px solid ${checked ? "#1f6a46" : "var(--border-hairline)"}`,
                  background: checked ? "var(--forest-50)" : "#ffffff",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleDoc(doc.id)}
                  style={{ width: "20px", height: "20px", marginTop: "2px", accentColor: "#1f6a46" }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                    <strong style={{ color: "var(--slate-900)" }}>{pickLang(doc.name, language)}</strong>
                    <span className="pill-badge">
                      {doc.mandatory ? t("loans.mandatory") : t("loans.optional")}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--slate-600)", marginTop: "0.2rem" }}>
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
              <Percent size={20} color="#1f6a46" aria-hidden="true" />
              <span>{pickLang(sub.headline, language)}</span>
            </h2>
          </div>
        </div>

        <div className="metrics-grid tabular-nums" style={{ marginBlockEnd: "1rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("loans.baseRate")}</div>
            <div className="metric-value">{sub.base_rate}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.priDiscount")}</div>
            <div className="metric-value" style={{ color: "var(--sky-700)" }}>
              −{sub.prompt_repayment_incentive}
            </div>
          </div>
          <div className="metric-box" style={{ background: "var(--forest-50)", borderColor: "#bbf7d0" }}>
            <div className="metric-label">{t("loans.effectiveRate")}</div>
            <div className="metric-value" style={{ color: "var(--forest-800)" }}>
              {sub.effective_rate}
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("loans.maxLimit")}</div>
            <div className="metric-value">{sub.max_limit_for_subvention}</div>
          </div>
        </div>

        <p style={{ margin: "0 0 0.85rem", fontSize: "0.93rem", color: "var(--slate-700)" }}>
          {pickLang(sub.summary, language)}
        </p>

        <div className="metric-box" style={{ marginBlockEnd: "1rem" }}>
          <div style={{ fontWeight: 700, color: "var(--slate-900)", marginBlockEnd: "0.4rem" }}>
            {t("loans.repaymentTerms")}
          </div>
          <ul
            style={{
              margin: 0,
              paddingInlineStart: "1.15rem",
              fontSize: "0.88rem",
              display: "grid",
              gap: "0.35rem",
              color: "var(--slate-700)",
            }}
          >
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
