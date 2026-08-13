import React, { useState } from "react";
import { REAL_TECHNOLOGIES } from "../data/realData";
import {
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Search,
  Zap,
} from "lucide-react";

export const TechnologyPage = ({
  openQuoteModalForDevice,
  openProductDetail,
}) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTechModal, setActiveTechModal] = useState(null);

  const technologies = REAL_TECHNOLOGIES || [];

  const categories = [
    "All",
    "Laser Hair Removal",
    "Fractional Resurfacing",
    "Non-Surgical Facelift",
    "RF Microneedling",
    "Picosecond Laser",
    "Medical Hydro-Facial",
  ];

  /* =========================
     SEARCH + CATEGORY FILTER
  ========================= */

  const filteredTechnologies = technologies.filter((technology) => {
    const matchesCategory =
      selectedCategory === "All" ||
      technology.category === selectedCategory;

    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      query === "" ||
      technology.name?.toLowerCase().includes(query) ||
      technology.category?.toLowerCase().includes(query) ||
      technology.description?.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  const handleViewSpecs = (tech) => {
    if (openProductDetail) {
      openProductDetail(tech.slug || tech.id);
    } else {
      setActiveTechModal(tech);
    }
  };

  return (
    <div
      style={{
        padding: "3.5rem 0 5rem 0",
        backgroundColor: "#F8FAFC",
      }}
    >
      <div className="container">

        {/* =========================
            PAGE HEADER
        ========================= */}

        <div
          className="section-header"
          style={{ marginBottom: "2rem" }}
        >
          <span className="text-eyebrow">
            ADVANCED MEDICAL DEVICES
          </span>

          <h1 className="heading-lg">
            Aesthetic Technology Catalogue
          </h1>

          <p
            className="text-lead"
            style={{
              marginTop: "0.5rem",
              maxWidth: "760px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            Clinically validated, FDA & CE medical-grade aesthetic
            workstations engineered for precision outcomes.
          </p>
        </div>

        {/* =========================
            SEARCH BAR
        ========================= */}

        <div
          className="technology-search-wrapper"
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "1.5rem",
          }}
        >
          <div
            className="technology-search"
            style={{
              width: "100%",
              maxWidth: "620px",
              position: "relative",
            }}
          >
            <Search
              size={20}
              style={{
                position: "absolute",
                left: "1.1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#64748B",
                pointerEvents: "none",
              }}
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search technologies, treatments, devices..."
              aria-label="Search technologies"
              style={{
                width: "100%",
                height: "54px",
                padding: "0 3.2rem 0 3.1rem",
                borderRadius: "999px",
                border: "1px solid #D9E2EC",
                backgroundColor: "#FFFFFF",
                color: "#0B4DA2",
                fontSize: "0.95rem",
                outline: "none",
                boxSizing: "border-box",
                boxShadow:
                  "0 4px 18px rgba(10, 25, 47, 0.06)",
                transition: "all 0.2s",
              }}
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                style={{
                  position: "absolute",
                  right: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  border: "none",
                  backgroundColor: "#F1F5F9",
                  color: "#64748B",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.9rem",
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* =========================
            CATEGORY FILTERS
        ========================= */}

        <div
          className="technology-categories"
          style={{
            display: "flex",
            gap: "0.5rem",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "3rem",
          }}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: "0.6rem 1.25rem",
                borderRadius: "var(--radius-pill)",
                fontSize: "0.875rem",
                fontWeight:
                  selectedCategory === cat ? 700 : 500,
                backgroundColor:
                  selectedCategory === cat
                    ? "#0B4DA2"
                    : "#FFFFFF",
                color:
                  selectedCategory === cat
                    ? "#FFFFFF"
                    : "#334155",
                border: "1px solid",
                borderColor:
                  selectedCategory === cat
                    ? "#0B4DA2"
                    : "#E2E8F0",
                boxShadow:
                  selectedCategory === cat
                    ? "0 4px 12px rgba(11,77,162,0.2)"
                    : "none",
                transition: "all 0.2s",
                cursor: "pointer",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* =========================
            SEARCH RESULT MESSAGE
        ========================= */}

        {searchQuery.trim() && (
          <div
            style={{
              textAlign: "center",
              marginBottom: "1.5rem",
              color: "#64748B",
              fontSize: "0.9rem",
            }}
          >
            {filteredTechnologies.length > 0
              ? `Showing ${filteredTechnologies.length} result${
                  filteredTechnologies.length > 1 ? "s" : ""
                } for "${searchQuery}"`
              : `No technologies found for "${searchQuery}"`}
          </div>
        )}

        {/* =========================
            TECHNOLOGY CARDS
        ========================= */}

        <div
          className="tech-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "2rem",
          }}
        >
          {filteredTechnologies.map((tech) => {
            const deviceStyle = {
              'tech-diode-master': { scale: 1.45 },
              'tech-cosmofrax-co2': { scale: 1.45 },
              'tech-cosmofreeze': { scale: 1.55 },
              'tech-koolvaq': { scale: 1.35 },
              'tech-cosmosonic-us900': { scale: 1.45 },
              'tech-hydroderm-re1': { scale: 1.7 }
            }[tech.id] || { scale: 1.45 };

            return (
              <div
                key={tech.id}
                className="glass-card"
                style={{
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "#FFFFFF",
                }}
              >
                {/* =========================
                    IMAGE
                ========================= */}
                 <div
                  className="tech-card-image"
                  onClick={() => handleViewSpecs(tech)}
                  style={{
                    position: "relative",
                    height: "260px",
                    background: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0",
                    borderBottom: "1px solid #E2E8F0",
                    cursor: "pointer",
                    overflow: "hidden"
                  }}
                  title={`View detailed specs for ${tech.name}`}
                >
                  <img
                    src={tech.imageUrl}
                    alt={tech.name}
                    style={{
                      height: "100%",
                      width: "100%",
                      objectFit: "contain",
                      mixBlendMode: "multiply",
                      '--device-scale': String(deviceStyle.scale)
                    }}
                  />
                </div>

              {/* =========================
                  CARD CONTENT
              ========================= */}

              <div
                className="tech-card-content"
                style={{
                  padding: "1.5rem",
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                {/* NAME */}
                <h3
                  onClick={() => handleViewSpecs(tech)}
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 700,
                    color: "#0B4DA2",
                    marginBottom: "1.25rem",
                    cursor: "pointer",
                    lineHeight: "1.35",
                    textAlign: "center",
                  }}
                >
                  {tech.name}
                </h3>

                {/* GET QUOTE BUTTON */}
                <div className="tech-card-actions" style={{ marginTop: "auto" }}>
                  <button
                    onClick={() =>
                      openQuoteModalForDevice(tech.name)
                    }
                    className="btn btn-orange"
                    style={{
                      width: "100%",
                      padding: "0.65rem 1rem",
                      fontSize: "0.875rem",
                      fontWeight: "700",
                      borderRadius: "999px",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 12px rgba(243, 111, 33, 0.15)",
                    }}
                  >
                    Get Quote
                  </button>
                </div>
              </div>
            </div>
          )})}
        </div>

        {/* =========================
            NO RESULTS
        ========================= */}

        {filteredTechnologies.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "4rem 1rem",
              backgroundColor: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid #E2E8F0",
            }}
          >
            <Search
              size={40}
              color="#94A3B8"
              style={{ marginBottom: "1rem" }}
            />

            <h3
              style={{
                color: "#0B4DA2",
                marginBottom: "0.5rem",
              }}
            >
              No technologies found
            </h3>

            <p
              style={{
                color: "#64748B",
                marginBottom: "1rem",
              }}
            >
              Try another search term or select a different category.
            </p>

            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="btn btn-outline-blue"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* =========================
            DETAILED SPEC MODAL
        ========================= */}

        {activeTechModal && (
          <div
            className="modal-overlay"
            onClick={() => setActiveTechModal(null)}
          >
            <div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: "2rem",
                maxWidth: "680px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "1.25rem",
                  alignItems: "center",
                  marginBottom: "1.25rem",
                }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "12px",
                    background:
                      "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.5rem",
                    flexShrink: 0,
                    boxShadow:
                      "0 4px 12px rgba(11,77,162,0.08)",
                  }}
                >
                  <img
                    src={activeTechModal.imageUrl}
                    alt={activeTechModal.name}
                    style={{
                      maxHeight: "100%",
                      maxWidth: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <span
                    className="badge-pro"
                    style={{ marginBottom: "0.35rem" }}
                  >
                    {activeTechModal.category}
                  </span>

                  <h2
                    className="heading-md"
                    style={{
                      color: "#0B4DA2",
                      fontSize: "1.25rem",
                    }}
                  >
                    {activeTechModal.name}
                  </h2>

                  <p
                    style={{
                      fontSize: "0.825rem",
                      color: "#F36F21",
                      fontWeight: 700,
                    }}
                  >
                    {activeTechModal.tagline}
                  </p>
                </div>

                <button
                  onClick={() => setActiveTechModal(null)}
                  style={{
                    color: "#64748B",
                    fontSize: "1.2rem",
                    padding: "0.25rem",
                  }}
                >
                  ✕
                </button>
              </div>

              {/* MODAL SPECS */}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  backgroundColor: "#F8FAFC",
                  padding: "1rem",
                  borderRadius: "var(--radius-sm)",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#64748B",
                    }}
                  >
                    Wavelength
                  </div>

                  <div
                    style={{
                      fontWeight: 700,
                      color: "#0B4DA2",
                      fontSize: "0.9rem",
                    }}
                  >
                    {activeTechModal.wavelength}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#64748B",
                    }}
                  >
                    Power Output
                  </div>

                  <div
                    style={{
                      fontWeight: 700,
                      color: "#0B4DA2",
                      fontSize: "0.9rem",
                    }}
                  >
                    {activeTechModal.powerOutput}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#64748B",
                    }}
                  >
                    Cooling System
                  </div>

                  <div
                    style={{
                      fontWeight: 700,
                      color: "#0B4DA2",
                      fontSize: "0.9rem",
                    }}
                  >
                    {activeTechModal.coolingSystem}
                  </div>
                </div>
              </div>

              {/* CLINICAL APPLICATIONS */}

              <h4
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "#1E293B",
                  marginBottom: "0.5rem",
                }}
              >
                Clinical Applications
              </h4>

              <ul
                style={{
                  listStyle: "none",
                  marginBottom: "1.25rem",
                }}
              >
                {activeTechModal.applications?.map(
                  (app, idx) => (
                    <li
                      key={idx}
                      style={{
                        fontSize: "0.875rem",
                        color: "#475569",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        marginBottom: "0.35rem",
                      }}
                    >
                      <CheckCircle
                        size={16}
                        color="#0B4DA2"
                      />
                      {app}
                    </li>
                  )
                )}
              </ul>

              {/* BENEFITS */}

              <h4
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "#1E293B",
                  marginBottom: "0.5rem",
                }}
              >
                Key Clinical Benefits
              </h4>

              <ul
                style={{
                  listStyle: "none",
                  marginBottom: "1.5rem",
                }}
              >
                {activeTechModal.benefits?.map(
                  (benefit, idx) => (
                    <li
                      key={idx}
                      style={{
                        fontSize: "0.875rem",
                        color: "#475569",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        marginBottom: "0.35rem",
                      }}
                    >
                      <Zap
                        size={16}
                        color="#F36F21"
                      />
                      {benefit}
                    </li>
                  )
                )}
              </ul>

              <button
                onClick={() => {
                  const techName = activeTechModal.name;
                  setActiveTechModal(null);
                  openQuoteModalForDevice(techName);
                }}
                className="btn btn-orange"
                style={{ width: "100%" }}
              >
                Request Quote for {activeTechModal.name}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =========================
          RESPONSIVE STYLES
      ========================= */}

      <style>{`
        .tech-card-image {
          padding: 0 !important;
          overflow: hidden !important;
          background: #FFFFFF !important;
        }

        .tech-card-image img {
          max-height: 100% !important;
          max-width: 100% !important;
          height: 100% !important;
          width: 100% !important;
          object-fit: contain !important;
          mix-blend-mode: multiply !important;
          transform: scale(var(--device-scale, 1.2)) !important;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }

        .glass-card:hover .tech-card-image img {
          transform: scale(calc(var(--device-scale, 1.2) * 1.03)) !important;
        }

        .technology-search input:focus {
          border-color: #0B4DA2 !important;
          box-shadow: 0 0 0 3px rgba(11, 77, 162, 0.08) !important;
        }

        /* =========================
           TABLET
        ========================= */

        @media (max-width: 992px) {

          .tech-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 1.25rem !important;
          }

        }

        /* =========================
           MOBILE
        ========================= */

        @media (max-width: 600px) {

          .tech-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 0.75rem !important;
          }

          .technology-search-wrapper {
            padding: 0 0.75rem;
          }

          .technology-search input {
            height: 46px !important;
            font-size: 0.78rem !important;
          }

          .technology-categories {
            gap: 0.35rem !important;
            margin-bottom: 1.5rem !important;
            padding: 0 0.5rem;
          }

          .technology-categories button {
            font-size: 0.68rem !important;
            padding: 0.42rem 0.65rem !important;
          }

          /* IMAGE */

          .tech-card-image {
            height: 165px !important;
            padding: 0 !important;
          }

          .tech-card-image img {
            max-height: 100% !important;
            height: 100% !important;
            width: 100% !important;
          }

          /* CARD */

          .tech-card-content {
            padding: 0.75rem !important;
          }

          .tech-card-content h3 {
            font-size: 0.92rem !important;
            line-height: 1.3 !important;
            margin-bottom: 0.5rem !important;
          }

          /* GET QUOTE BUTTON */

          .tech-card-actions {
            margin-top: auto !important;
            width: 100% !important;
          }

          .tech-card-actions button {
            height: 32px !important;
            min-height: 32px !important;
            padding: 0 !important;
            font-size: 0.72rem !important;
            border-radius: 999px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-weight: 700 !important;
          }

          /* MODAL */

          .modal-content {
            width: calc(100% - 1.5rem) !important;
            max-height: 90vh;
            overflow-y: auto;
            padding: 1rem !important;
          }

        }

      `}</style>
    </div>
  );
};