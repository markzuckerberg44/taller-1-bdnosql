"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import type { Garment } from "@/garments";

export default function StorePage() {
  const [garments, setGarments] = useState<Garment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedGarment, setSelectedGarment] = useState<Garment | null>(null);

  const fetchGarments = useCallback(async () => {
    try {
      const response = await fetch("/api/garments");
      const result = await response.json();
      if (result.success) {
        setGarments(result.data);
      }
    } catch {
      console.error("Failed to load garments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGarments();
  }, [fetchGarments]);

  const categories = useMemo(() => {
    const cats = new Set(garments.map((g) => g.category));
    return ["all", ...Array.from(cats)];
  }, [garments]);

  const filteredGarments = useMemo(() => {
    if (activeCategory === "all") return garments;
    return garments.filter((g) => g.category === activeCategory);
  }, [garments, activeCategory]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const renderAttributes = (attrs: Garment["attributes"]) => {
    return Object.entries(attrs)
      .slice(0, 3)
      .map(([key, value]) => (
        <span key={key} className={styles.attrBadge}>
          {Array.isArray(value) ? value.join(", ") : String(value)}
        </span>
      ));
  };

  return (
    <div className={styles.page}>
      <nav className={styles.navbar}>
        <span className={styles.logo}>Autos mega certeros</span>
        <div className={styles.navLinks}>
          <Link href="/admin" className={styles.adminLink}>
            Panel Admin
          </Link>
        </div>
      </nav>

      <section className={styles.hero}>
        <span className={styles.heroBgText}>911</span>

        <div className={styles.heroInfo}>
          <div className={styles.heroTag}>Modelo Destacado</div>
          <h1 className={styles.heroTitle}>PORSCHE</h1>
          <p className={styles.heroModel}>911 Turbo S · 2024</p>

          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>2.6s</span>
              <span className={styles.heroStatLabel}>0-100 km/h</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>650</span>
              <span className={styles.heroStatLabel}>CV</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>330</span>
              <span className={styles.heroStatLabel}>km/h Máx</span>
            </div>
          </div>

          <div className={styles.heroPrice}>
            <span className={styles.heroPriceValue}>$276,000</span>
            <span className={styles.heroPriceSuffix}>Precio base</span>
          </div>
        </div>

        <div className={styles.heroImageWrapper}>
          <Image
            src="/Porsche-PNG-Image-with-Transparent-Background.png"
            alt="Porsche 911 Turbo S"
            width={700}
            height={350}
            className={styles.heroImage}
            priority
          />
        </div>
      </section>

      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Catálogo</h2>
        <span className={styles.sectionCount}>
          {filteredGarments.length} vehículo{filteredGarments.length !== 1 && "s"}
        </span>
      </div>

      {!loading && garments.length > 0 && (
        <div className={styles.filters}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`${styles.filterBtn} ${activeCategory === cat ? styles.filterBtnActive : ""
                }`}
              onClick={() => setActiveCategory(cat)}
              id={`filter-${cat}`}
            >
              {cat === "all" ? "Todos" : cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className={styles.loadingGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.skeleton}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonBody}>
                <div className={styles.skeletonLine} />
                <div
                  className={`${styles.skeletonLine} ${styles.skeletonLineShort}`}
                />
                <div
                  className={`${styles.skeletonLine} ${styles.skeletonLinePrice}`}
                />
              </div>
            </div>
          ))}
        </div>
      ) : filteredGarments.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🏎️</div>
          <h2 className={styles.emptyTitle}>Sin vehículos aún</h2>
          <p className={styles.emptyText}>
            Ingresá al{" "}
            <Link href="/admin" style={{ color: "var(--text-primary)", fontWeight: 600, textDecoration: "underline" }}>
              Panel Admin
            </Link>{" "}
            para agregar tu primer vehículo
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredGarments.map((garment) => (
            <article
              key={garment.id}
              className={styles.card}
              onClick={() => setSelectedGarment(garment)}
              id={`garment-${garment.id}`}
            >
              <div className={styles.cardImage}>
                {garment.imageUrl ? (
                  <>
                    <img src={garment.imageUrl} alt={garment.name} />
                    <span className={styles.cardCategory}>
                      {garment.category}
                    </span>
                  </>
                ) : (
                  <div className={styles.cardImagePlaceholder}>
                    🏎️
                    <span className={styles.cardCategory}>
                      {garment.category}
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardName}>{garment.name}</h3>
                <p className={styles.cardDescription}>{garment.description}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.cardPrice}>
                    {formatPrice(garment.price)}
                  </span>
                  <div className={styles.cardAttrs}>
                    {renderAttributes(garment.attributes)}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedGarment && (
        <div
          className={styles.modal}
          onClick={() => setSelectedGarment(null)}
          id="garment-modal"
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{selectedGarment.name}</h2>
              <button
                className={styles.modalClose}
                onClick={() => setSelectedGarment(null)}
                id="modal-close"
              >
                ✕
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.modalPrice}>
                {formatPrice(selectedGarment.price)}
              </div>
              <p className={styles.modalDescription}>
                {selectedGarment.description}
              </p>

              {Object.keys(selectedGarment.attributes).length > 0 && (
                <div className={styles.modalAttrs}>
                  {Object.entries(selectedGarment.attributes).map(
                    ([key, value]) => (
                      <div key={key} className={styles.modalAttrRow}>
                        <span className={styles.modalAttrKey}>{key}</span>
                        <span className={styles.modalAttrValue}>
                          {Array.isArray(value)
                            ? value.join(", ")
                            : String(value)}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}

              <div className={styles.modalMeta}>
                Clave: garment:{selectedGarment.id}
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className={styles.footer}>
        AutoVault — Desarrollado con Next.js + LevelDB
      </footer>
    </div>
  );
}
