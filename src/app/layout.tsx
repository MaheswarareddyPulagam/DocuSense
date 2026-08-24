import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DocuSense - Document Summary Assistant",
  description: "AI-powered document summarizer with PDF parsing, OCR text extraction, custom summary lengths, and actionable improvement suggestions.",
  keywords: ["document summarizer", "pdf parser", "ocr", "tesseract", "ai summary", "gemini"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
