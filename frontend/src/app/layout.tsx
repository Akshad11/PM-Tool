import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090d16",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "PulsePM | Enterprise Multi-Tenant Agile & Project Management",
    template: "%s | PulsePM",
  },
  description:
    "Enterprise-grade agile project management platform with multi-tenant workspace isolation, sprint boards, backlog planning, RBAC permission matrices, and audit logging.",
  keywords: [
    "project management",
    "agile",
    "scrum",
    "sprints",
    "kanban board",
    "backlog tracking",
    "multi-tenant",
    "enterprise SaaS",
  ],
  authors: [{ name: "PulsePM Core Team" }],
  creator: "PulsePM",
  publisher: "PulsePM",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://pulsepm.internal",
    siteName: "PulsePM Enterprise Platform",
    title: "PulsePM | Enterprise Multi-Tenant Project Management",
    description:
      "Enterprise agile project management platform with multi-tenant isolation, sprint boards, and backlog planning.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PulsePM | Enterprise Multi-Tenant Project Management",
    description:
      "Enterprise agile project management platform with multi-tenant isolation, sprint boards, and backlog planning.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-[#090d16] text-zinc-900 dark:text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200 transition-colors">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
