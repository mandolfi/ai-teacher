import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorker from "../components/ServiceWorker";

export const viewport: Viewport = {
  themeColor: "#0f1226",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-teacher-lyart.vercel.app"),
  title: "AI Teacher — Learn AI with interactive labs",
  description:
    "Free interactive AI lessons in English, Italian and German: a Base path for middle-school students and an Advanced path with 100 concepts and 22 hands-on lab challenges.",
  openGraph: {
    title: "AI Teacher — Learn AI with interactive labs",
    description:
      "Two free paths, step-by-step animations, quizzes and real interactive lab challenges. English, Italian and German.",
    type: "website",
    url: "https://ai-teacher-lyart.vercel.app",
    siteName: "AI Teacher",
  },
  twitter: {
    card: "summary",
    title: "AI Teacher — Learn AI with interactive labs",
    description: "Free AI lessons and interactive lab challenges in EN, IT and DE.",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "AI Teacher",
    statusBarStyle: "black-translucent",
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<ServiceWorker /></body>
    </html>
  );
}
