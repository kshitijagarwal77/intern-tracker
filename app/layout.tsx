import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InternTrack — Internship Prep & Pipeline Dashboard",
  description:
    "Next.js + TypeScript + Recharts workspace for DSA tracking, live Codeforces rating sync, application Kanban, and interview notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
