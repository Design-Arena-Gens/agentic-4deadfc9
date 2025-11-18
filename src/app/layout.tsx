import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agentic World Clock",
  description:
    "Manage distributed teams with a live multi-timezone clock, instant calendar integrations, and shareable conversion summaries.",
  openGraph: {
    title: "Agentic World Clock",
    description:
      "Pin critical time zones, generate calendar invites, and share conversions to any workspace.",
    url: "https://agentic-4deadfc9.vercel.app",
    siteName: "Agentic World Clock",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Agentic World Clock",
    description:
      "Effortlessly coordinate across time zones with live conversions and calendar integrations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
