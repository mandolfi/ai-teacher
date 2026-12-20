"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LANGS } from "../data/i18n";
import { SITE, readStoredLang, storeLang, type PathCard } from "../data/site-i18n";
import type { Lang } from "../data/types";
import "./landing.css";

/**
 * Public landing page: explains the service only.
 * Lesson content is never rendered here — it lives behind /login.
 */
export default function Landing() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    setLang(readStoredLang());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const chooseLang = (next: Lang) => {
    setLang(next);
    storeLang(next);
  };

  const t = SITE[lang];

  return (
    <div className="landing">
      <header className="lp-header">
        <div className="lp-header-inner">
          <Link href="/" className="lp-brand" aria-label={t.legal.home}>
            <span className="lp-brand-icon" aria-hidden="true">🎓</span> AI Teacher
          </Link>
          <nav className="lp-nav" aria-label="AI Teacher">
            <a href="#paths">{t.nav.paths}</a>
            <a href="#how">{t.nav.how}</a>
            <a href="#faq">{t.nav.faq}</a>
          </nav>
          <div className="lp-header-actions">
            <div className="lang-switch" role="group" aria-label={t.langLabel}>
              {LANGS.map(({ code, label }) => (
                <button
                  key={code}
                  type="button"
                  className={code === lang ? "active" : undefined}
                  aria-pressed={code === lang}
                  onClick={() => chooseLang(code)}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link href="/login" className="lp-login">{t.nav.login}</Link>
            <Link href="/login" className="btn primary small lp-start">{t.nav.startFree}</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-inner">
            <div className="lp-hero-copy">
              <p className="tagline">{t.hero.eyebrow}</p>
              <h1>{t.hero.title}</h1>
              <p className="lp-hero-sub">{t.hero.sub}</p>
              <div className="lp-hero-actions">
                <Link href="/login" className="btn primary big">{t.hero.primary}</Link>
                <a href="#paths" className="btn lp-btn-outline big">{t.hero.secondary}</a>
              </div>
            </div>

            <div className="lp-preview" aria-hidden="true">
              <p className="lp-preview-title">🗺️ {t.hero.preview.title}</p>
              <div className="lp-preview-path lp-preview-base">
                <span className="lp-preview-emoji">🌱</span>
                <div>
                  <strong>{t.hero.preview.base}</strong>
                  <div className="lp-preview-bar"><span style={{ width: "70%" }} /></div>
                </div>
                <span className="lp-preview-check">✓</span>
              </div>
              <div className="lp-preview-path lp-preview-advanced">
                <span className="lp-preview-emoji">🚀</span>
                <div>
                  <strong>{t.hero.preview.advanced}</strong>
                  <div className="lp-preview-bar"><span style={{ width: "42%" }} /></div>
                </div>
                <span className="lp-preview-check">⭐</span>
              </div>
              <div className="lp-preview-lab">
                <span className="lp-preview-emoji">🧪</span>
                <div>
                  <strong>{t.hero.preview.lab}</strong>
                  <small>{t.hero.preview.labText}</small>
                </div>
                <svg className="lp-preview-net" viewBox="0 0 72 44" role="presentation">
                  <path d="M10 8 L36 14 L62 10 M10 22 L36 14 L62 24 M10 36 L36 30 L62 24 M36 14 L36 30 M10 22 L36 30" stroke="currentColor" strokeWidth="1.6" fill="none" opacity="0.55" />
                  <circle cx="10" cy="8" r="4" fill="#fdcb6e" />
                  <circle cx="10" cy="22" r="4" fill="#fdcb6e" />
                  <circle cx="10" cy="36" r="4" fill="#fdcb6e" />
                  <circle cx="36" cy="14" r="4.5" fill="#00b894" />
                  <circle cx="36" cy="30" r="4.5" fill="#00b894" />
                  <circle cx="62" cy="10" r="4" fill="#e84393" />
                  <circle cx="62" cy="24" r="4" fill="#e84393" />
                </svg>
              </div>
              <div className="lp-preview-foot">
                <span>🏅 {t.hero.preview.xp}</span>
                <span>☁️ {t.hero.preview.sync}</span>
              </div>
            </div>
          </div>

          <ul className="lp-points">
            {t.hero.points.map((point) => (
              <li key={point.title} className="lp-point">
                <span className="lp-point-icon" aria-hidden="true">{point.icon}</span>
                <strong>{point.title}</strong>
                <p>{point.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="paths" className="lp-section">
          <p className="lp-eyebrow">{t.paths.eyebrow}</p>
          <h2>{t.paths.title}</h2>
          <p className="lp-section-sub">{t.paths.sub}</p>
          <div className="lp-paths">
            <PathCardView card={t.paths.base} variant="base" />
            <PathCardView card={t.paths.advanced} variant="advanced" />
          </div>
          <p className="lp-note">🔐 {t.paths.note}</p>
        </section>

        <section id="how" className="lp-section">
          <p className="lp-eyebrow">{t.how.eyebrow}</p>
          <h2>{t.how.title}</h2>
          <p className="lp-section-sub">{t.how.sub}</p>
          <ol className="lp-steps">
            {t.how.steps.map((step, i) => (
              <li key={step.title} className="lp-step">
                <span className="lp-step-num" aria-hidden="true">{i + 1}</span>
                <span className="lp-step-icon" aria-hidden="true">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="lp-labs">
            <h3>🧪 {t.how.labsTitle}</h3>
            <p>{t.how.labsText}</p>
            <ul className="lp-chip-row">
              {t.how.labs.map((lab) => (
                <li key={lab} className="lp-chip lp-chip-dark">{lab}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-section">
          <p className="lp-eyebrow">{t.topics.eyebrow}</p>
          <h2>{t.topics.title}</h2>
          <p className="lp-section-sub">{t.topics.sub}</p>
          <ul className="lp-chip-row lp-topics">
            {t.topics.chips.map((chip) => (
              <li key={chip} className="lp-chip">{chip}</li>
            ))}
          </ul>
        </section>

        <section id="faq" className="lp-section lp-faq">
          <p className="lp-eyebrow">{t.faq.eyebrow}</p>
          <h2>{t.faq.title}</h2>
          <div className="lp-faq-list">
            {t.faq.items.map((item) => (
              <details key={item.q} className="lp-faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="lp-final">
          <h2>{t.finalCta.title}</h2>
          <p>{t.finalCta.text}</p>
          <Link href="/login" className="btn primary big">{t.finalCta.cta}</Link>
          <p className="lp-final-small">{t.finalCta.small}</p>
        </section>
      </main>

      <footer className="lp-footer">
        <p className="lp-footer-brand">🎓 AI Teacher</p>
        <p>{t.footer.tagline}</p>
        <nav className="lp-footer-links" aria-label="AI Teacher">
          <a href="#paths">{t.nav.paths}</a>
          <a href="#how">{t.nav.how}</a>
          <a href="#faq">{t.nav.faq}</a>
          <Link href="/privacy">{t.footer.privacy}</Link>
          <Link href="/terms">{t.footer.terms}</Link>
        </nav>
        <p className="lp-footer-note">{t.footer.note}</p>
      </footer>
    </div>
  );
}

function PathCardView({ card, variant }: { card: PathCard; variant: "base" | "advanced" }) {
  return (
    <article className={`lp-path lp-path-${variant}`}>
      <p className="lp-path-badge">{card.badge}</p>
      <h3>{card.title}</h3>
      <p className="lp-path-audience">{card.audience}</p>
      <ul className="lp-path-stats">
        {card.stats.map((stat) => (
          <li key={stat}>{stat}</li>
        ))}
      </ul>
      <ul className="lp-path-features">
        {card.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <Link href="/login" className="btn primary lp-path-cta">{card.cta}</Link>
    </article>
  );
}
