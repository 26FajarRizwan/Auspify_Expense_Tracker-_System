import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinLedge — Track it. Understand it. Own it.",
  description:
    "FinLedge is a modern expense tracker that helps you record, categorize, and analyze your daily spending with real-time charts and monthly reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
