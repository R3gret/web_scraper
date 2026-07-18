import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NuExtract UI — Structured Web Scraper",
  description:
    "Interactive UI for NuExtract-powered structured data extraction from URLs and raw text. Define a JSON schema and extract exactly what you need.",
  keywords: ["NuExtract", "web scraper", "structured extraction", "NLP", "JSON"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-[#080b12] text-slate-200">
        {children}
      </body>
    </html>
  );
}
