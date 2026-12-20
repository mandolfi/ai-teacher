import type { Metadata } from "next";
import "./globals.css";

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
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
