"use client";

import { useEffect, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import "./login.css";

export type LoginMode = "sign-in" | "sign-up" | "forgot" | "reset";
type Lang = "en" | "it" | "de";
type Busy = "google" | "email" | "resend" | null;

const STORAGE_KEY = "ai-teacher-v1";
const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "it", label: "IT" },
  { code: "de", label: "DE" },
];

const TEXT = {
  en: {
    signInTitle: "Welcome back",
    signInSub: "Sign in to continue your AI path and keep your progress synced.",
    signUpTitle: "Create your free account",
    signUpSub: "Save your progress, pick the Base or Advanced path, and learn from any device.",
    forgotTitle: "Forgot your password?",
    forgotSub: "Enter your email and we will send you a link to choose a new password.",
    resetTitle: "Choose a new password",
    resetSub: "Type a new password for your account, then sign in with it.",
    google: "Continue with Google",
    or: "or with email",
    name: "Name",
    namePlaceholder: "Your name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    newPassword: "New password",
    passwordHint: "At least 8 characters.",
    signIn: "Sign in",
    signUp: "Create account",
    sendReset: "Send reset link",
    resetPassword: "Set new password",
    working: "Please wait…",
    forgotLink: "Forgot your password?",
    noAccount: "New to AI Teacher?",
    createAccount: "Create an account",
    haveAccount: "Already have an account?",
    backToSignIn: "Back to sign in",
    verifyTitle: "Check your email",
    verifyBody:
      "We sent you a verification link. Open it to verify your address, then come back and sign in.",
    verifyNeeded:
      "Your email address is not verified yet. Open the verification link we sent you, then sign in.",
    resend: "Resend verification email",
    resent: "Verification email sent again. Check your inbox (and spam folder).",
    resetSent:
      "If an account exists for that email, a password reset link is on its way. Check your inbox (and spam folder).",
    resetDone: "Password updated. You can now sign in with your new password.",
    resetNoToken:
      "This reset link is missing its token or has expired. Request a new reset link and try again.",
    goToLogin: "Go to sign in",
    minors:
      "Under 16? Please ask a parent or guardian before creating an account.",
    privacy: "Privacy",
    terms: "Terms",
    errCredentials: "Email or password is incorrect. Check them and try again.",
    errExists: "An account with this email already exists. Try signing in instead.",
    errWeakPassword: "That password is too short or too weak. Use at least 8 characters.",
    errInvalidToken: "This link is invalid or has expired. Request a new one and try again.",
    errConfig:
      "Sign-in is not available from this address yet (configuration). Please try again later.",
    errRateLimit: "Too many attempts. Wait a few minutes and try again.",
    errNetwork: "Could not reach the sign-in service. Check your connection and try again.",
    errGeneric: "Something went wrong. Please try again.",
  },
  it: {
    signInTitle: "Bentornato",
    signInSub: "Accedi per continuare il tuo percorso AI e sincronizzare i progressi.",
    signUpTitle: "Crea il tuo account gratuito",
    signUpSub: "Salva i progressi, scegli il percorso Base o Avanzato e impara da qualsiasi dispositivo.",
    forgotTitle: "Password dimenticata?",
    forgotSub: "Inserisci la tua email e ti invieremo un link per scegliere una nuova password.",
    resetTitle: "Scegli una nuova password",
    resetSub: "Scrivi una nuova password per il tuo account, poi accedi con quella.",
    google: "Continua con Google",
    or: "oppure con email",
    name: "Nome",
    namePlaceholder: "Il tuo nome",
    email: "Email",
    emailPlaceholder: "tu@esempio.com",
    password: "Password",
    newPassword: "Nuova password",
    passwordHint: "Almeno 8 caratteri.",
    signIn: "Accedi",
    signUp: "Crea account",
    sendReset: "Invia link di reset",
    resetPassword: "Imposta nuova password",
    working: "Attendi…",
    forgotLink: "Hai dimenticato la password?",
    noAccount: "Nuovo su AI Teacher?",
    createAccount: "Crea un account",
    haveAccount: "Hai già un account?",
    backToSignIn: "Torna all'accesso",
    verifyTitle: "Controlla la tua email",
    verifyBody:
      "Ti abbiamo inviato un link di verifica. Aprilo per verificare l'indirizzo, poi torna qui e accedi.",
    verifyNeeded:
      "La tua email non è ancora verificata. Apri il link di verifica che ti abbiamo inviato, poi accedi.",
    resend: "Reinvia email di verifica",
    resent: "Email di verifica reinviata. Controlla la posta in arrivo (e lo spam).",
    resetSent:
      "Se esiste un account per questa email, un link per reimpostare la password è in arrivo. Controlla la posta in arrivo (e lo spam).",
    resetDone: "Password aggiornata. Ora puoi accedere con la nuova password.",
    resetNoToken:
      "A questo link di reset manca il token oppure è scaduto. Richiedi un nuovo link e riprova.",
    goToLogin: "Vai all'accesso",
    minors:
      "Hai meno di 16 anni? Chiedi a un genitore o tutore prima di creare un account.",
    privacy: "Privacy",
    terms: "Termini",
    errCredentials: "Email o password non corretti. Controllali e riprova.",
    errExists: "Esiste già un account con questa email. Prova invece ad accedere.",
    errWeakPassword: "Password troppo corta o debole. Usa almeno 8 caratteri.",
    errInvalidToken: "Questo link non è valido o è scaduto. Richiedine uno nuovo e riprova.",
    errConfig:
      "L'accesso da questo indirizzo non è ancora disponibile (configurazione). Riprova più tardi.",
    errRateLimit: "Troppi tentativi. Aspetta qualche minuto e riprova.",
    errNetwork: "Impossibile raggiungere il servizio di accesso. Controlla la connessione e riprova.",
    errGeneric: "Qualcosa è andato storto. Riprova.",
  },
  de: {
    signInTitle: "Willkommen zurück",
    signInSub: "Melde dich an, um deinen KI-Lernpfad fortzusetzen und deinen Fortschritt zu synchronisieren.",
    signUpTitle: "Erstelle dein kostenloses Konto",
    signUpSub: "Speichere deinen Fortschritt, wähle den Basis- oder Fortgeschrittenen-Pfad und lerne auf jedem Gerät.",
    forgotTitle: "Passwort vergessen?",
    forgotSub: "Gib deine E-Mail ein und wir senden dir einen Link, um ein neues Passwort zu wählen.",
    resetTitle: "Wähle ein neues Passwort",
    resetSub: "Gib ein neues Passwort für dein Konto ein und melde dich dann damit an.",
    google: "Mit Google fortfahren",
    or: "oder mit E-Mail",
    name: "Name",
    namePlaceholder: "Dein Name",
    email: "E-Mail",
    emailPlaceholder: "du@beispiel.de",
    password: "Passwort",
    newPassword: "Neues Passwort",
    passwordHint: "Mindestens 8 Zeichen.",
    signIn: "Anmelden",
    signUp: "Konto erstellen",
    sendReset: "Reset-Link senden",
    resetPassword: "Neues Passwort festlegen",
    working: "Bitte warten…",
    forgotLink: "Passwort vergessen?",
    noAccount: "Neu bei AI Teacher?",
    createAccount: "Konto erstellen",
    haveAccount: "Du hast schon ein Konto?",
    backToSignIn: "Zurück zur Anmeldung",
    verifyTitle: "Prüfe deine E-Mails",
    verifyBody:
      "Wir haben dir einen Bestätigungslink gesendet. Öffne ihn, um deine Adresse zu bestätigen, und melde dich dann an.",
    verifyNeeded:
      "Deine E-Mail-Adresse ist noch nicht bestätigt. Öffne den Bestätigungslink, den wir dir gesendet haben, und melde dich dann an.",
    resend: "Bestätigungs-E-Mail erneut senden",
    resent: "Bestätigungs-E-Mail erneut gesendet. Prüfe deinen Posteingang (und den Spam-Ordner).",
    resetSent:
      "Falls ein Konto für diese E-Mail existiert, ist ein Link zum Zurücksetzen des Passworts unterwegs. Prüfe deinen Posteingang (und den Spam-Ordner).",
    resetDone: "Passwort aktualisiert. Du kannst dich jetzt mit deinem neuen Passwort anmelden.",
    resetNoToken:
      "Diesem Reset-Link fehlt das Token oder er ist abgelaufen. Fordere einen neuen Link an und versuche es erneut.",
    goToLogin: "Zur Anmeldung",
    minors:
      "Unter 16? Bitte frage ein Elternteil oder einen Erziehungsberechtigten, bevor du ein Konto erstellst.",
    privacy: "Datenschutz",
    terms: "Nutzungsbedingungen",
    errCredentials: "E-Mail oder Passwort ist falsch. Prüfe beides und versuche es erneut.",
    errExists: "Es gibt bereits ein Konto mit dieser E-Mail. Melde dich stattdessen an.",
    errWeakPassword: "Dieses Passwort ist zu kurz oder zu schwach. Verwende mindestens 8 Zeichen.",
    errInvalidToken: "Dieser Link ist ungültig oder abgelaufen. Fordere einen neuen an und versuche es erneut.",
    errConfig:
      "Die Anmeldung von dieser Adresse ist noch nicht verfügbar (Konfiguration). Bitte versuche es später erneut.",
    errRateLimit: "Zu viele Versuche. Warte ein paar Minuten und versuche es erneut.",
    errNetwork: "Der Anmeldedienst ist nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.",
    errGeneric: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
  },
} as const;

type Strings = Record<keyof (typeof TEXT)["en"], string>;

interface AuthOutcome {
  data: Record<string, unknown> | null;
  error: unknown;
}

/**
 * The Neon/Better Auth client either resolves to { data, error } or throws an
 * AuthHttpError (see @neon/auth NEXT-JS.md, "Handling Errors"). Normalize both.
 */
async function callAuth(fn: () => Promise<unknown>): Promise<AuthOutcome> {
  try {
    const result = (await fn()) as
      | { data?: unknown; error?: unknown }
      | null
      | undefined;
    if (result && typeof result === "object" && ("data" in result || "error" in result)) {
      return {
        data: (result.data as Record<string, unknown> | null) ?? null,
        error: result.error ?? null,
      };
    }
    return { data: (result as Record<string, unknown> | null) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}

function errorInfo(error: unknown): { code: string; message: string; status: number } {
  const e = (error ?? {}) as Record<string, unknown>;
  const inner = (e.error ?? {}) as Record<string, unknown>;
  return {
    code: String(e.code ?? inner.code ?? "").toUpperCase(),
    message: String(e.message ?? inner.message ?? "").toLowerCase(),
    status: Number(e.status ?? inner.status ?? 0) || 0,
  };
}

function isEmailNotVerified(error: unknown): boolean {
  const { code, message } = errorInfo(error);
  return code.includes("EMAIL_NOT_VERIFIED") || message.includes("not verified") || message.includes("verify your email");
}

/** Map any upstream auth error to a short, translated, non-technical message. */
function friendlyError(error: unknown, t: Strings): string {
  const { code, message, status } = errorInfo(error);
  const hay = `${code} ${message}`;
  if (isEmailNotVerified(error)) return t.verifyNeeded;
  if (
    hay.includes("INVALID_EMAIL_OR_PASSWORD") ||
    hay.includes("INVALID_CREDENTIAL") ||
    hay.includes("invalid email or password") ||
    hay.includes("invalid credentials") ||
    hay.includes("user not found") ||
    hay.includes("invalid password")
  ) return t.errCredentials;
  if (
    hay.includes("USER_ALREADY_EXISTS") ||
    hay.includes("already exists") ||
    hay.includes("already registered")
  ) return t.errExists;
  if (
    hay.includes("PASSWORD_TOO_SHORT") ||
    hay.includes("PASSWORD_TOO_LONG") ||
    hay.includes("password is too") ||
    hay.includes("weak password")
  ) return t.errWeakPassword;
  if (
    hay.includes("INVALID_TOKEN") ||
    hay.includes("TOKEN_EXPIRED") ||
    hay.includes("invalid token") ||
    hay.includes("expired")
  ) return t.errInvalidToken;
  if (
    status === 403 ||
    hay.includes("ORIGIN") ||
    hay.includes("trusted") ||
    hay.includes("forbidden") ||
    hay.includes("not configured") ||
    hay.includes("provider not found") ||
    hay.includes("social provider")
  ) return t.errConfig;
  if (status === 429 || hay.includes("too many") || hay.includes("rate limit")) {
    return t.errRateLimit;
  }
  if (
    hay.includes("fetch") ||
    hay.includes("network") ||
    hay.includes("failed to") ||
    status >= 500
  ) return t.errNetwork;
  return t.errGeneric;
}

function hasSessionUser(data: Record<string, unknown> | null): boolean {
  if (!data) return false;
  if (data.user) return true;
  const session = data.session as Record<string, unknown> | undefined;
  return Boolean(session?.user);
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-4.8C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.9l6.2 4.8C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
  );
}

export default function LoginForm({
  initialMode = "sign-in",
}: {
  initialMode?: LoginMode;
}) {
  const [mode, setMode] = useState<LoginMode>(initialMode);
  const [lang, setLang] = useState<Lang>("en");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [showVerify, setShowVerify] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [urlError, setUrlError] = useState(false);

  const t: Strings = TEXT[lang];

  // Language from the saved app state (same key App.tsx uses), token for reset.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { lang?: unknown };
        if (parsed.lang === "en" || parsed.lang === "it" || parsed.lang === "de") {
          setLang(parsed.lang);
          document.documentElement.lang = parsed.lang;
        }
      }
    } catch { /* ignore */ }
    try {
      const params = new URLSearchParams(window.location.search);
      setResetToken(params.get("token"));
      if (params.get("error")) setUrlError(true);
    } catch { /* ignore */ }
  }, []);

  function chooseLang(next: Lang) {
    setLang(next);
    document.documentElement.lang = next;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, lang: next }));
    } catch { /* ignore */ }
  }

  function switchMode(next: LoginMode) {
    setMode(next);
    setError(null);
    setStatus(null);
    setShowVerify(false);
    setResetDone(false);
    setUrlError(false);
    setPassword("");
  }

  async function goToAppIfSignedIn(): Promise<boolean> {
    const { data } = await callAuth(() => authClient.getSession());
    if (hasSessionUser(data)) {
      window.location.assign("/app");
      return true;
    }
    return false;
  }

  async function onGoogle() {
    setBusy("google");
    setError(null);
    setStatus(null);
    const { data, error: err } = await callAuth(() =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/app`,
      }),
    );
    if (err) {
      setError(friendlyError(err, t));
      setBusy(null);
      return;
    }
    // The SDK normally redirects to Google itself; follow the URL if it didn't.
    const url = typeof data?.url === "string" ? data.url : null;
    if (url) {
      window.location.assign(url);
      return;
    }
    setBusy(null);
  }

  async function onResendVerification() {
    if (!email.trim()) return;
    setBusy("resend");
    setError(null);
    const { error: err } = await callAuth(() =>
      authClient.sendVerificationEmail({
        email: email.trim(),
        callbackURL: `${window.location.origin}/app`,
      }),
    );
    setBusy(null);
    if (err) setError(friendlyError(err, t));
    else setStatus(t.resent);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus(null);
    setShowVerify(false);
    setBusy("email");
    const cleanEmail = email.trim();

    try {
      if (mode === "sign-in") {
        const { error: err } = await callAuth(() =>
          authClient.signIn.email({ email: cleanEmail, password }),
        );
        if (err) {
          if (isEmailNotVerified(err)) setShowVerify(true);
          setError(friendlyError(err, t));
          return;
        }
        if (!(await goToAppIfSignedIn())) {
          setShowVerify(true);
          setError(t.verifyNeeded);
        }
        return;
      }

      if (mode === "sign-up") {
        const { error: err } = await callAuth(() =>
          authClient.signUp.email({
            name: name.trim(),
            email: cleanEmail,
            password,
            callbackURL: `${window.location.origin}/app`,
          }),
        );
        if (err) {
          if (isEmailNotVerified(err)) {
            setShowVerify(true);
            setStatus(`${t.verifyTitle}. ${t.verifyBody}`);
          } else {
            setError(friendlyError(err, t));
          }
          return;
        }
        // Signed in immediately (no email verification required) -> into the app.
        if (await goToAppIfSignedIn()) return;
        // Otherwise the account exists but needs email verification first.
        setShowVerify(true);
        setStatus(`${t.verifyTitle}. ${t.verifyBody}`);
        return;
      }

      if (mode === "forgot") {
        const { error: err } = await callAuth(() =>
          authClient.requestPasswordReset({
            email: cleanEmail,
            redirectTo: `${window.location.origin}/reset-password`,
          }),
        );
        // Never reveal whether the account exists; only surface real
        // configuration / rate-limit / network problems.
        if (err) {
          const { code, message, status: httpStatus } = errorInfo(err);
          const hay = `${code} ${message}`;
          const looksLikeUnknownUser =
            hay.includes("not found") || hay.includes("does not exist");
          if (!looksLikeUnknownUser && (httpStatus === 403 || httpStatus === 429 || httpStatus >= 500 || hay.includes("origin") || hay.includes("fetch"))) {
            setError(friendlyError(err, t));
            return;
          }
        }
        setStatus(t.resetSent);
        return;
      }

      // mode === "reset"
      if (!resetToken) {
        setError(t.resetNoToken);
        return;
      }
      const { error: err } = await callAuth(() =>
        authClient.resetPassword({ newPassword: password, token: resetToken }),
      );
      if (err) {
        setError(friendlyError(err, t));
        return;
      }
      setResetDone(true);
      setStatus(t.resetDone);
      setPassword("");
    } finally {
      setBusy(null);
    }
  }

  const title =
    mode === "sign-in" ? t.signInTitle
    : mode === "sign-up" ? t.signUpTitle
    : mode === "forgot" ? t.forgotTitle
    : t.resetTitle;
  const subtitle =
    mode === "sign-in" ? t.signInSub
    : mode === "sign-up" ? t.signUpSub
    : mode === "forgot" ? t.forgotSub
    : t.resetSub;
  const submitLabel =
    busy === "email" ? t.working
    : mode === "sign-in" ? t.signIn
    : mode === "sign-up" ? t.signUp
    : mode === "forgot" ? t.sendReset
    : t.resetPassword;
  const showGoogle = mode === "sign-in" || mode === "sign-up";
  const showEmail = mode !== "reset";
  const showPassword = mode !== "forgot";

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-head">
          <a className="login-brand" href="/">AI Teacher</a>
          <div className="login-lang-switch" role="group" aria-label="Language">
            {LANGS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                className={lang === code ? "active" : ""}
                aria-pressed={lang === code}
                onClick={() => chooseLang(code)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <h1>{title}</h1>
        <p className="login-sub">{subtitle}</p>

        {(error || urlError) && (
          <p className="feedback bad login-status" role="alert">
            {error ?? t.errInvalidToken}
          </p>
        )}
        {status && (
          <p className="feedback ok login-status" role="status">{status}</p>
        )}
        {showVerify && email.trim() && (
          <p className="login-status">
            <button
              type="button"
              className="btn small login-resend"
              onClick={onResendVerification}
              disabled={busy !== null}
            >
              {busy === "resend" ? t.working : t.resend}
            </button>
          </p>
        )}
        {mode === "reset" && !resetToken && !resetDone && (
          <p className="feedback bad login-status" role="alert">{t.resetNoToken}</p>
        )}

        {showGoogle && (
          <>
            <button
              type="button"
              className="login-google"
              onClick={onGoogle}
              disabled={busy !== null}
            >
              <GoogleIcon />
              {busy === "google" ? t.working : t.google}
            </button>
            <div className="login-divider" aria-hidden="true">{t.or}</div>
          </>
        )}

        {!resetDone && (
          <form className="login-form" onSubmit={onSubmit} noValidate={false}>
            {mode === "sign-up" && (
              <div className="login-field">
                <label htmlFor="login-name">{t.name}</label>
                <input
                  id="login-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={100}
                />
              </div>
            )}
            {showEmail && (
              <div className="login-field">
                <label htmlFor="login-email">{t.email}</label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={254}
                />
              </div>
            )}
            {showPassword && (
              <div className="login-field">
                <label htmlFor="login-password">
                  {mode === "reset" ? t.newPassword : t.password}
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === "sign-in" ? undefined : 8}
                  maxLength={128}
                  aria-describedby={mode === "sign-in" ? undefined : "login-password-hint"}
                />
                {mode !== "sign-in" && (
                  <p className="login-hint" id="login-password-hint">{t.passwordHint}</p>
                )}
              </div>
            )}
            <button
              type="submit"
              className="btn primary big login-submit"
              disabled={busy !== null || (mode === "reset" && !resetToken)}
            >
              {submitLabel}
            </button>
          </form>
        )}

        <div className="login-links">
          {resetDone && <a href="/login">{t.goToLogin}</a>}
          {mode === "sign-in" && (
            <>
              <button type="button" className="btn ghost" onClick={() => switchMode("forgot")}>
                {t.forgotLink}
              </button>
              <p>
                {t.noAccount}{" "}
                <button type="button" className="btn ghost" onClick={() => switchMode("sign-up")}>
                  {t.createAccount}
                </button>
              </p>
            </>
          )}
          {mode === "sign-up" && (
            <p>
              {t.haveAccount}{" "}
              <button type="button" className="btn ghost" onClick={() => switchMode("sign-in")}>
                {t.signIn}
              </button>
            </p>
          )}
          {(mode === "forgot" || mode === "reset") && !resetDone && (
            <p>
              <a href="/login">{t.backToSignIn}</a>
            </p>
          )}
        </div>

        <footer className="login-footer">
          <p>{t.minors}</p>
          <p>
            <a href="/privacy">{t.privacy}</a>
            {" · "}
            <a href="/terms">{t.terms}</a>
          </p>
        </footer>
      </div>
    </main>
  );
}
