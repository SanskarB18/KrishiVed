import React, { useEffect, useState } from "react";
import { ExternalLink, FileCheck2, Landmark } from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";

export default function SchemesPage() {
  const { language, t } = useApp();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState("ALL");

  useEffect(() => {
    fetch("/api/schemes")
      .then((r) => r.json())
      .then((d) => setSchemes(d.schemes || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ["ALL", ...Array.from(new Set(schemes.map((s) => s.category.en)))];
  const filtered =
    selectedCat === "ALL" ? schemes : schemes.filter((s) => s.category.en === selectedCat);

  return (
    <div className="main-container">
      <div className="hero-banner">
        <div>
          <h2>
            <Landmark size={24} style={{ verticalAlign: "text-bottom", marginInlineEnd: "0.45rem" }} aria-hidden="true" />
            <span>{t("schemes.title")}</span>
          </h2>
          <p>{t("schemes.subtitle")}</p>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {categories.map((cat) => {
          const sample = schemes.find((s) => s.category.en === cat);
          const label = cat === "ALL" ? t("schemes.allCategories") : pickLang(sample?.category, language);
          return (
            <button
              key={cat}
              type="button"
              className={`btn ${selectedCat === cat ? "btn-navy" : "btn-secondary"}`}
              style={{ minBlockSize: "40px" }}
              onClick={() => setSelectedCat(cat)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="card">{t("common.loading")}</div>
      ) : (
        <div style={{ display: "grid", gap: "1.15rem" }}>
          {filtered.map((s) => (
            <article key={s.id} className="card">
              <div className="section-heading">
                <div>
                  <span className="pill-badge" style={{ marginBlockEnd: "0.4rem" }}>
                    {s.code} · {pickLang(s.category, language)}
                  </span>
                  <h3>{pickLang(s.name, language)}</h3>
                </div>
                <a
                  href={s.portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <span>{pickLang(s.portal_label, language)}</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>

              <p style={{ margin: "0 0 1rem", color: "#1f2937" }}>
                {pickLang(s.description, language)}
              </p>

              <div className="input-grid-two">
                <div className="metric-box">
                  <div style={{ fontWeight: 800, color: "#14365d", marginBlockEnd: "0.45rem" }}>
                    {t("schemes.eligibility")}
                  </div>
                  <ul style={{ margin: 0, paddingInlineStart: "1.15rem", fontSize: "0.88rem", display: "grid", gap: "0.35rem" }}>
                    {pickLang(s.eligibility, language).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: "grid", gap: "0.8rem" }}>
                  <div className="metric-box" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                    <div style={{ fontWeight: 800, color: "#15803d", marginBlockEnd: "0.3rem" }}>
                      {t("schemes.benefits")}
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#14532d" }}>
                      {pickLang(s.benefits, language)}
                    </div>
                  </div>

                  <div className="metric-box">
                    <div style={{ fontWeight: 800, color: "#14365d", marginBlockEnd: "0.35rem" }}>
                      <FileCheck2 size={15} style={{ verticalAlign: "text-bottom" }} aria-hidden="true" />{" "}
                      {t("schemes.documents")}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                      {pickLang(s.documents, language).map((doc, i) => (
                        <span key={i} className="pill-badge">
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
