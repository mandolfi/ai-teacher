import Link from "next/link";

const TEXT = {
  en: {
    title: "This page wandered off",
    body: "The page you are looking for does not exist — maybe the link is old, or the address has a typo.",
    home: "Back to the home page",
    app: "Open AI Teacher",
  },
  it: {
    title: "Questa pagina si è persa",
    body: "La pagina che cerchi non esiste: forse il link è vecchio o l'indirizzo contiene un errore.",
    home: "Torna alla pagina iniziale",
    app: "Apri AI Teacher",
  },
  de: {
    title: "Diese Seite hat sich verlaufen",
    body: "Die gesuchte Seite existiert nicht — vielleicht ist der Link alt oder die Adresse enthält einen Tippfehler.",
    home: "Zurück zur Startseite",
    app: "AI Teacher öffnen",
  },
} as const;

export default function NotFound() {
  return (
    <main className="app">
      <section className="step-view" style={{ marginTop: 48, textAlign: "center" }}>
        <p style={{ fontSize: "3rem", margin: "0 0 8px" }} aria-hidden="true">🧭</p>
        <p className="lesson-meta">404</p>
        {(Object.keys(TEXT) as (keyof typeof TEXT)[]).map((lang) => (
          <div key={lang} lang={lang} style={{ marginBottom: 18 }}>
            <h1 style={{ fontSize: "1.5rem", margin: "0 0 6px" }}>{TEXT[lang].title}</h1>
            <p style={{ margin: 0, lineHeight: 1.6 }}>{TEXT[lang].body}</p>
          </div>
        ))}
        <p style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn primary" href="/">{TEXT.en.home}</Link>
          <Link className="btn" href="/app">{TEXT.en.app}</Link>
        </p>
      </section>
    </main>
  );
}
