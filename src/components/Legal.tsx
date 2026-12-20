"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LANGS } from "../data/i18n";
import { LEGAL, SITE, readStoredLang, storeLang } from "../data/site-i18n";
import type { Lang } from "../data/types";
import "./landing.css";

/** Public legal pages (privacy / terms), same language handling as the landing. */
export default function Legal({ kind }: { kind: "privacy" | "terms" }) {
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
  const doc = LEGAL[lang][kind];

  return (
    <div className="landing lp-legal-page">
      <header className="lp-header">
        <div className="lp-header-inner">
          <Link href="/" className="lp-brand" aria-label={t.legal.home}>
            <span className="lp-brand-icon" aria-hidden="true">🎓</span> AI Teacher
          </Link>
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
            <Link href="/login" className="btn primary small lp-start">{t.nav.startFree}</Link>
          </div>
        </div>
      </header>

      <main className="lp-legal">
        <Link href="/" className="lp-back">{t.legal.back}</Link>
        <article className="lp-legal-card">
          <h1>{doc.title}</h1>
          <p className="lp-legal-intro">{doc.intro}</p>
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </article>
        <nav className="lp-legal-links" aria-label="AI Teacher">
          <Link href="/">{t.legal.back}</Link>
          <Link href="/privacy">{t.footer.privacy}</Link>
          <Link href="/terms">{t.footer.terms}</Link>
        </nav>
      </main>

      <footer className="lp-footer">
        <p className="lp-footer-brand">🎓 AI Teacher</p>
        <p>{t.footer.tagline}</p>
        <p className="lp-footer-note">{t.footer.note}</p>
      </footer>
    </div>
  );
}
