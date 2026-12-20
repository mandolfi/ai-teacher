import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Teacher — 100 AI concepts, explained properly",
  description:
    "Free interactive path through 100 AI concepts: machine learning, neural networks, Transformers, agents, MCP, RAG, safety and the EU AI Act. In English, Italian and German.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
