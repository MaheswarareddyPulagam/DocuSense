"use client";

import React, { useRef, useState } from "react";

import { GlowEffect } from "@/core/glow-effect";
import { Spotlight } from "@/core/spotlight";
import { ScrollProgress } from "@/core/scroll-progress";
import { TextShimmerWave } from "@/core/text-shimmer-wave";
import { ScrambleText } from "@/core/ScrambleText";
import BackgroundEffects from "@/components/BackgroundEffects";

import {
  extractTextFromImage,
  OCRProgress,
} from "@/lib/ocr";

import {
  extractTextFromPdfPageAware,
} from "@/lib/pdf-ocr";

import {
  DocumentAnalysis,
  DocumentFileType,
  DocumentSummary,
  ExtractedDocument,
  ProcessingState,
  SummaryFormat,
  SummaryLength,
} from "@/types";

/* =========================================================
   TYPES
========================================================= */

type FileType =
  | "PDF"
  | "DOCX"
  | "XLSX"
  | "PNG"
  | "JPG"
  | "WEBP";

interface Sample {
  icon: string;
  title: string;
  description: string;
  type: string;
  color: string;
  demoText: string;
}

interface Feature {
  icon: string;
  title: string;
  description: string;
  action: string;
  accent:
    | "cyan"
    | "violet"
    | "yellow"
    | "emerald";
}

/* =========================================================
   FLOATING FILE ORB
========================================================= */

function FileOrb({
  type,
  className,
  color,
}: {
  type: FileType;
  className: string;
  color: string;
}) {
  return (
    <div
      className={`absolute ${className} animate-[float_6s_ease-in-out_infinite]`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br ${color} shadow-[0_0_30px_rgba(60,100,255,0.18)] backdrop-blur-sm transition-transform duration-300 hover:scale-110`}
      >
        <div className="text-center">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="mx-auto text-white/90"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M8 13h8M8 17h6" />
          </svg>

          <span className="mt-1 block text-[7px] font-bold tracking-[0.2em] text-white/70">
            {type}
          </span>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   HEADER
========================================================= */

function Header() {
  return (
    <header className="relative z-40 border-b border-white/[0.08] bg-[#020617]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-6 sm:px-8">

        {/* LOGO */}

        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 shadow-[0_0_25px_rgba(124,58,237,0.5)]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.8"
            >
              <path d="M12 3v18M3 12h18" />
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>

            <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#020617] bg-emerald-400" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold tracking-tight text-white">
                DocuSense
              </span>

              <span className="rounded-md border border-violet-500/40 bg-violet-500/10 px-1.5 py-0.5 text-[8px] font-bold text-violet-300">
                AI
              </span>
            </div>

            <p className="text-[9px] text-slate-500">
              Document Intelligence Workspace
            </p>
          </div>
        </div>

        {/* NAVIGATION */}

        <nav className="hidden items-center gap-7 lg:flex">
          {[
            ["Upload", true],
            ["Extract", false],
            ["AI Summary", false],
            ["Insights & Export", false],
          ].map(([label, active]) => (
            <button
              key={label as string}
              type="button"
              className={`relative flex items-center gap-2 px-1 py-6 text-[13px] font-medium transition ${
                active
                  ? "text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active
                    ? "bg-cyan-400"
                    : "bg-slate-600"
                }`}
              />

              {label as string}

              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-violet-500 shadow-[0_0_12px_rgba(59,130,246,0.8)]" />
              )}
            </button>
          ))}
        </nav>

        {/* RIGHT SIDE */}

        <div className="flex items-center gap-2">

          {/* AI READY */}

          <div className="hidden items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] px-4 py-2 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>

            <div>
              <p className="text-[7px] uppercase tracking-[0.18em] text-slate-500">
                System
              </p>

              <p className="text-[11px] font-semibold text-cyan-300">
                AI Ready
              </p>
            </div>
          </div>

          {/* HISTORY */}

          <div className="hidden rounded-xl border border-violet-500/30 bg-violet-500/[0.07] px-4 py-2 sm:block">
            <span className="text-[11px] font-semibold text-white">
              History
            </span>

            <span className="ml-2 rounded-full bg-violet-600 px-1.5 py-0.5 text-[8px] font-bold text-white">
              12
            </span>
          </div>

          {/* APPEARANCE */}

          <button
            type="button"
            aria-label="Toggle appearance"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-slate-300 transition hover:bg-white/[0.06]"
          >
            ☼
          </button>
        </div>
      </div>
    </header>
  );
}

/* =========================================================
   HERO
========================================================= */

function Hero() {
  return (
    <section className="relative z-20 px-6 pt-10 text-center md:pt-14">

      {/* BADGE */}

      <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-violet-500/50 bg-violet-500/[0.08] px-5 py-2 text-[11px] font-semibold text-violet-200 shadow-[0_0_25px_rgba(139,92,246,0.18)] backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />

        <span className="text-violet-300">
          ✣
        </span>

        <span>
          Document Intelligence Workspace
        </span>

        <span className="text-violet-400">
          +
        </span>
      </div>

      {/* MAIN HEADING */}

      <div className="mx-auto mt-7 max-w-[1050px]">
        <h1 className="text-[44px] font-black leading-[0.96] tracking-[-0.055em] text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.08)] sm:text-[58px] md:text-[68px] lg:text-[78px]">

          <span className="block">
            <ScrambleText
              text="Turn documents into"
              duration={1500}
              delay={90}
            />
          </span>

          <span className="mt-1 block bg-gradient-to-r from-[#4ea1ff] via-[#8b7cf6] to-[#ec6cf5] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(139,124,246,0.18)]">
            <ScrambleText
              text="decisions, not just summaries."
              duration={1300}
              delay={700}
            />
          </span>

        </h1>
      </div>

      {/* DESCRIPTION */}

      <p className="mx-auto mt-7 max-w-[700px] text-[14px] leading-6 text-slate-300/85 sm:text-[15px]">
        Upload a PDF or scanned image. DocuSense extracts the content
        <br className="hidden sm:block" />
        and transforms it into clear, actionable insights.
      </p>

      {/* TRUST INDICATORS */}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-6 text-[10px] font-medium text-slate-400">

        <span className="flex items-center gap-2">
          <span className="text-emerald-400">♢</span>
          Private processing
        </span>

        <span className="flex items-center gap-2">
          <span className="text-yellow-400">ϟ</span>
          Fast AI synthesis
        </span>

        <span className="flex items-center gap-2">
          <span className="text-fuchsia-400">⌁</span>
          OCR supported
        </span>

      </div>
    </section>
  );
}

/* =========================================================
   SAMPLE DOCUMENTS
========================================================= */

const samples: Sample[] = [
  {
    icon: "▣",
    title: "Enterprise AI Agent Systems Architecture",
    description:
      "A deep-dive technical proposal on scaling autonomous multi-agent workflows.",
    type: "PDF DOCUMENT",
    color: "from-blue-500 to-cyan-500",

    demoText: `
Enterprise AI Agent Systems Architecture

Executive Summary

This proposal presents an architecture for building scalable autonomous AI agent systems. The platform uses multiple specialized agents coordinated through an orchestration layer.

Key Components

1. Agent Orchestration
A central orchestration service coordinates specialized agents, manages task execution, and handles failures.

2. Memory Layer
The system maintains short-term and long-term memory using vector databases and structured storage.

3. Tool Integration
Agents can interact with APIs, databases, search systems, and internal enterprise services.

4. Security
Authentication, authorization, audit logging, and isolated execution environments are required for enterprise deployment.

5. Scalability
The architecture should support horizontal scaling, asynchronous task execution, caching, and workload monitoring.

Key Risks

The major risks include hallucination, excessive API costs, agent coordination failures, and insufficient monitoring.

Recommendation

Adopt a modular multi-agent architecture with strong observability, controlled tool access, human approval for high-risk operations, and continuous evaluation.
`,
  },

  {
    icon: "▥",
    title: "Q3 Global SaaS Financial & Operations Brief",
    description:
      "Quarterly financial report detailing ARR growth, customer acquisition costs, and margin expansion.",
    type: "PDF DOCUMENT",
    color: "from-emerald-500 to-cyan-500",

    demoText: `
Q3 Global SaaS Financial & Operations Brief

Executive Summary

The company delivered strong Q3 performance driven by recurring revenue growth, improved customer retention, and disciplined operating expenses.

Financial Highlights

Annual Recurring Revenue increased by 18% year over year.

Customer acquisition cost decreased by 11% due to improved marketing efficiency.

Gross margin increased from 71% to 74%.

Customer retention improved from 89% to 92%.

Operating expenses remained below the quarterly budget.

Operational Highlights

The sales organization improved conversion rates through better lead qualification.

Product adoption increased following the release of new workflow automation features.

Customer support response time improved by 23%.

Key Concerns

The company remains exposed to increasing competition in the enterprise SaaS market.

International expansion may increase operational complexity and short-term costs.

Recommendation

Continue investing in customer retention and product-led growth while maintaining strict control over acquisition costs and operating expenses.
`,
  },

  {
    icon: "▧",
    title: "Scanned Medical Equipment Inspection Report",
    description:
      "Scanned maintenance log and certification sheet testing OCR extraction accuracy.",
    type: "OCR IMAGE",
    color: "from-violet-500 to-fuchsia-500",

    demoText: `
Medical Equipment Inspection Report

Equipment: Patient Monitoring System
Inspection Date: 18 August 2026
Inspection Type: Preventive Maintenance

Inspection Results

Power supply: Passed
Display: Passed
Alarm system: Passed
Sensor calibration: Passed
Battery backup: Requires replacement
Network connectivity: Passed

Observed Issues

The battery backup showed reduced capacity during testing.

The equipment casing showed minor physical wear.

No critical operational failures were detected.

Recommended Actions

Replace the battery backup within 30 days.

Perform another calibration check during the next scheduled maintenance.

Continue regular preventive maintenance according to the manufacturer's guidelines.

Overall Status

Equipment is operational. Battery replacement is recommended before the next extended-use cycle.
`,
  },
];

function SampleDocuments({
  onTrySample,
  isProcessing,
}: {
  onTrySample: (sample: Sample) => void;
  isProcessing: boolean;
}) {
  return (
    <section className="relative z-30 mx-auto mt-7 max-w-[1050px] px-6">

      <div className="mb-3 flex items-end justify-between">

        <div>
          <h3 className="flex items-center gap-2 text-[13px] font-bold text-white">
            <span className="text-violet-400">
              ✣
            </span>

            Explore with a sample
          </h3>

          <p className="mt-1 text-[10px] text-slate-500">
            Try DocuSense without uploading your own document.
          </p>
        </div>

        <span className="hidden text-[10px] font-medium text-yellow-400 sm:block">
          ⚡ 1-CLICK DEMO
        </span>

      </div>

      <div className="grid gap-3 md:grid-cols-3">

        {samples.map((sample) => (
          <div
            key={sample.title}
            className={`group relative rounded-xl border border-blue-500/15 bg-[#061027]/80 p-4 backdrop-blur-md transition-all duration-300 ${
              isProcessing
                ? "pointer-events-none opacity-60"
                : "hover:-translate-y-1 hover:border-violet-500/35 hover:bg-[#08132f]"
            }`}
          >

            <div className="flex items-start justify-between">

              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${sample.color} text-white shadow-[0_0_18px_rgba(59,130,246,0.15)]`}
              >
                {sample.icon}
              </div>

              <span className="rounded-full border border-blue-400/20 bg-blue-400/[0.05] px-2 py-1 text-[7px] font-bold text-blue-300">
                SAMPLE
              </span>

            </div>

            <h4 className="mt-3 text-[11px] font-bold text-white">
              {sample.title}
            </h4>

            <p className="mt-2 min-h-[32px] text-[9px] leading-4 text-slate-500">
              {sample.description}
            </p>

            <div className="mt-4 flex items-center justify-between">

              <span className="text-[8px] font-medium text-slate-500">
                {sample.type}
              </span>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onTrySample(sample)}
                className="text-[9px] font-bold text-cyan-400 transition hover:text-cyan-300 disabled:cursor-not-allowed"
              >
                {isProcessing
                  ? "Processing..."
                  : "Try it →"}
              </button>

            </div>

          </div>
        ))}

      </div>
    </section>
  );
}

/* =========================================================
   UPLOAD CARD
========================================================= */

function UploadCard() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [dragging, setDragging] =
    useState(false);

  const [fileName, setFileName] =
    useState("");

  const [processingState, setProcessingState] =
    useState<ProcessingState>({
      status: "idle",
      progress: 0,
      message: "",
    });

  const [ocrProgress, setOcrProgress] =
    useState<OCRProgress | undefined>(
      undefined
    );

  const [activeDocument, setActiveDocument] =
    useState<ExtractedDocument | null>(
      null
    );

  const [activeSummary, setActiveSummary] =
    useState<DocumentSummary | null>(
      null
    );

  const [activeAnalysis, setActiveAnalysis] =
    useState<DocumentAnalysis | null>(
      null
    );

  const [selectedLength, setSelectedLength] =
    useState<SummaryLength>("medium");

  const [selectedFormat] =
    useState<SummaryFormat>("structured");

  const [showResults, setShowResults] =
    useState(false);

  /* =========================================================
     AI SUMMARIZATION
  ========================================================= */

  const runSummarization = async (
    text: string,
    doc: ExtractedDocument,
    length: SummaryLength = selectedLength
  ) => {
    setProcessingState({
      status: "summarizing",
      progress: 75,
      message:
        "Generating smart summary and insights...",
    });

    try {
      const response = await fetch(
        "/api/summarize",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            text,
            length,
            format: selectedFormat,
            documentId: doc.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to analyze the document."
        );
      }

      setActiveSummary(
        data.summary
      );

      setActiveAnalysis(
        data.analysis
      );

      setProcessingState({
        status: "completed",
        progress: 100,
        message:
          "Analysis complete!",
      });

      setShowResults(true);

    } catch (error: any) {
      console.error(
        "Summarization error:",
        error
      );

      setProcessingState({
        status: "error",
        progress: 100,
        message:
          "Analysis failed",
        error:
          error?.message ||
          "Unable to analyze the document.",
      });
    }
  };

  /* =========================================================
     CHANGE SUMMARY LENGTH
  ========================================================= */

  const handleLengthChange = async (
    length: SummaryLength
  ) => {
    setSelectedLength(length);

    if (
      activeDocument &&
      processingState.status ===
        "completed"
    ) {
      await runSummarization(
        activeDocument.extractedText,
        activeDocument,
        length
      );
    }
  };

  /* =========================================================
     SAMPLE DEMO
  ========================================================= */

  const handleSampleSelect = async (
    sample: Sample
  ) => {
    setFileName(sample.title);

    setShowResults(false);
    setActiveSummary(null);
    setActiveAnalysis(null);

    setProcessingState({
      status: "extracting",
      progress: 50,
      message:
        "Loading sample document...",
    });

    try {
      const words =
        sample.demoText.match(
          /\b[a-zA-Z0-9'-]+\b/g
        ) || [];

      const newDoc: ExtractedDocument = {
        id: `sample-${Date.now()}`,
        fileName:
          `${sample.title}.pdf`,
        fileSize: new Blob([
          sample.demoText,
        ]).size,
        fileType:
          "application/pdf",
        category: "pdf",
        extractedText:
          sample.demoText,
        pageCount: 1,
        wordCount:
          words.length,
        charCount:
          sample.demoText.length,
        uploadedAt:
          new Date().toISOString(),
        source: "sample",
      };

      setActiveDocument(
        newDoc
      );

      await runSummarization(
        sample.demoText,
        newDoc
      );

    } catch (error: any) {
      console.error(
        "Sample processing error:",
        error
      );

      setProcessingState({
        status: "error",
        progress: 100,
        message:
          "Sample analysis failed",
        error:
          error?.message ||
          "Unable to analyze the sample document.",
      });
    }
  };

  /* =========================================================
     FILE PROCESSING
  ========================================================= */

  const handleFileSelect = async (
    file: File
  ) => {
    if (!file) return;

    const maxSize =
      25 * 1024 * 1024;

    if (file.size > maxSize) {
      alert(
        "File size must be less than 25MB."
      );
      return;
    }

    const isPdf =
      file.type ===
        "application/pdf" ||
      file.name
        .toLowerCase()
        .endsWith(".pdf");

    const category: DocumentFileType =
      isPdf ? "pdf" : "image";

    setFileName(file.name);

    setShowResults(false);
    setActiveSummary(null);
    setActiveAnalysis(null);

    setProcessingState({
      status: "extracting",
      progress: 20,
      message: isPdf
        ? "Parsing PDF document structure..."
        : "Initializing OCR...",
    });

    try {
      let extractedText = "";

      let pageCount = 1;

      let nativeTextPages:
        | number[]
        | undefined;

      let ocrPages:
        | number[]
        | undefined;

      /* =====================================================
         PDF
      ===================================================== */

      if (isPdf) {
        const result =
          await extractTextFromPdfPageAware(
            file,
            (p) => {
              setOcrProgress({
                status:
                  p.status,
                progress:
                  p.progress,
              });

              setProcessingState({
                status:
                  "extracting",
                progress:
                  Math.min(
                    70,
                    Math.round(
                      15 +
                        p.progress *
                          55
                    )
                  ),
                message:
                  p.status,
              });
            }
          );

        extractedText =
          result.extractedText;

        pageCount =
          result.pageCount;

        nativeTextPages =
          result.nativeTextPages;

        ocrPages =
          result.ocrPages;
      }

      /* =====================================================
         IMAGE OCR
      ===================================================== */

      else {
        const result =
          await extractTextFromImage(
            file,
            (p) => {
              setOcrProgress(p);

              setProcessingState({
                status:
                  "extracting",
                progress:
                  Math.min(
                    65,
                    Math.round(
                      20 +
                        p.progress *
                          45
                    )
                  ),
                message:
                  `Recognizing image text (${Math.round(
                    p.progress *
                      100
                  )}%)...`,
              });
            }
          );

        extractedText =
          result.text;
      }

      /* =====================================================
         VALIDATE EXTRACTION
      ===================================================== */

      if (
        !extractedText ||
        extractedText.trim()
          .length === 0
      ) {
        throw new Error(
          "No readable text was found in this document. Please check the document quality."
        );
      }

      const words =
        extractedText.match(
          /\b[a-zA-Z0-9'-]+\b/g
        ) || [];

      /* =====================================================
         CREATE DOCUMENT
      ===================================================== */

      const newDoc: ExtractedDocument = {
        id: `doc-${Date.now()}`,
        fileName:
          file.name,
        fileSize:
          file.size,
        fileType:
          file.type,
        category,
        extractedText,
        pageCount,
        nativeTextPages,
        ocrPages,
        wordCount:
          words.length,
        charCount:
          extractedText.length,
        uploadedAt:
          new Date().toISOString(),
        source: "upload",
      };

      setActiveDocument(
        newDoc
      );

      /* =====================================================
         SEND TO BACKEND
      ===================================================== */

      await runSummarization(
        extractedText,
        newDoc
      );

    } catch (error: any) {
      console.error(
        "Extraction error:",
        error
      );

      setProcessingState({
        status: "error",
        progress: 100,
        message:
          "Extraction failed",
        error:
          error?.message ||
          "Could not extract text from the uploaded file.",
      });
    }
  };

  /* =========================================================
     CLICK / DROP
  ========================================================= */

  const selectFile = (
    file?: File
  ) => {
    if (!file) return;

    void handleFileSelect(
      file
    );
  };

  const isProcessing =
    processingState.status ===
      "extracting" ||
    processingState.status ===
      "summarizing";

  /* =========================================================
     SUMMARY DATA
  ========================================================= */

  const summaryData: any =
    activeSummary &&
    typeof activeSummary ===
      "object"
      ? activeSummary
      : null;

  const analysisData: any =
    activeAnalysis &&
    typeof activeAnalysis ===
      "object"
      ? activeAnalysis
      : null;

  return (
    <>
      {/* =====================================================
          UPLOAD
      ===================================================== */}

      <section className="relative z-30 mx-auto mt-6 w-full max-w-[780px] px-4 sm:mt-8">

        <div className="relative">

          <GlowEffect
            colors={[
              "#0894FF",
              "#C959DD",
              "#FF2E54",
              "#FF9004",
            ]}
            mode="static"
            blur="medium"
          />

          <div
            className={`relative rounded-[24px] p-[1px] transition-all duration-300 ${
              dragging
                ? "bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300 shadow-[0_0_80px_rgba(139,92,246,0.45)]"
                : "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400"
            }`}
          >

            <div className="rounded-[23px] bg-[#070d24]/95 p-2 backdrop-blur-xl">

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() =>
                  setDragging(false)
                }
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);

                  selectFile(
                    e.dataTransfer.files?.[0]
                  );
                }}
                onClick={() => {
                  if (!isProcessing) {
                    inputRef.current?.click();
                  }
                }}
                className={`group relative min-h-[270px] cursor-pointer overflow-hidden rounded-[18px] border px-5 py-10 text-center transition-all sm:min-h-[285px] ${
                  dragging
                    ? "border-cyan-400/50 bg-cyan-400/[0.025]"
                    : "border-white/[0.09] bg-[radial-gradient(circle_at_50%_0%,rgba(50,65,130,0.13),transparent_50%),#020716] hover:border-violet-500/30"
                }`}
              >

                <Spotlight
                  className="from-blue-800 via-blue-600 to-violet-500 blur-2xl"
                  size={180}
                />

                <div className="pointer-events-none absolute inset-0 opacity-40">
                  <svg className="h-full w-full">
                    <defs>
                      <pattern
                        id="upload-grid"
                        width="20"
                        height="20"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M20 0H0V20"
                          fill="none"
                          stroke="white"
                          strokeOpacity="0.035"
                        />
                      </pattern>
                    </defs>

                    <rect
                      width="100%"
                      height="100%"
                      fill="url(#upload-grid)"
                    />
                  </svg>
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx"
                  className="hidden"
                  disabled={isProcessing}
                  onChange={(e) => {
                    selectFile(
                      e.target.files?.[0]
                    );

                    e.currentTarget.value =
                      "";
                  }}
                />

                {/* ICON */}

                <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-600 to-blue-600 shadow-[0_0_35px_rgba(124,58,237,0.45)] transition-transform duration-300 group-hover:scale-105">

                  {isProcessing ? (
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <svg
                      width="30"
                      height="30"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="1.7"
                    >
                      <path d="M12 16V4" />
                      <path d="m7 9 5-5 5 5" />
                      <path d="M5 20h14" />
                    </svg>
                  )}

                </div>

                {/* STATUS */}

                <div className="relative z-10 mx-auto mt-6 inline-flex rounded-full border border-violet-500/40 bg-violet-500/[0.07] px-3 py-1 text-[8px] font-bold uppercase tracking-wide text-violet-300">

                  {isProcessing
                    ? processingState.message
                    : processingState.status ===
                        "completed"
                      ? "✓ AI Analysis Complete"
                      : "✣ AI Document Analysis"}

                </div>

                {/* TITLE */}

                <h2 className="relative z-10 mt-3 text-[19px] font-bold text-white">

                  {isProcessing
                    ? processingState.message
                    : fileName ||
                      "Turn a document into insights"}

                </h2>

                {/* PROGRESS */}

                {isProcessing && (
                  <div className="relative z-10 mx-auto mt-4 max-w-[420px]">

                    <div className="flex items-center justify-between text-[9px] text-slate-400">

                      <span>
                        Processing document
                      </span>

                      <span className="font-bold text-cyan-300">
                        {
                          processingState.progress
                        }%
                      </span>

                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">

                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 transition-all duration-500"
                        style={{
                          width: `${processingState.progress}%`,
                        }}
                      />

                    </div>

                    {ocrProgress && (
                      <p className="mt-2 text-[8px] text-slate-500">
                        {
                          ocrProgress.status
                        }
                      </p>
                    )}

                  </div>
                )}

                {/* DESCRIPTION */}

                {!isProcessing && (
                  <p className="relative z-10 mt-2 text-[12px] text-slate-400">

                    {fileName
                      ? processingState.status ===
                        "completed"
                        ? "Analysis complete — click to choose another document"
                        : "Click to choose another document"
                      : "Drag & drop your file here, or "}

                    {!fileName && (
                      <span className="font-semibold text-blue-400 underline decoration-blue-400/40 underline-offset-2">
                        browse from your device
                      </span>
                    )}

                  </p>
                )}

                {/* FORMAT BADGES */}

                {!isProcessing && (
                  <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2">

                    <span className="rounded-full border border-rose-500/40 bg-rose-500/[0.08] px-3 py-1.5 text-[9px] font-semibold text-rose-300">
                      ▣ PDF
                    </span>

                    <span className="rounded-full border border-violet-500/40 bg-violet-500/[0.08] px-3 py-1.5 text-[9px] font-semibold text-violet-300">
                      ▧ Images + OCR
                    </span>

                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/[0.07] px-3 py-1.5 text-[9px] font-semibold text-emerald-300">
                      ⚡ Max 25MB
                    </span>

                  </div>
                )}

                <div className="relative z-10 mt-5 text-[9px] text-slate-600">

                  <TextShimmerWave
                    className="font-mono text-[9px]"
                    duration={2}
                  >
                    {isProcessing
                      ? "Securely processing your document..."
                      : "Your document stays in your session"}
                  </TextShimmerWave>

                </div>

              </div>

              {/* SUMMARY LENGTH */}

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">

                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Summary Length
                </span>

                <div className="flex items-center gap-1.5">

                  {(
                    [
                      "short",
                      "medium",
                      "long",
                    ] as SummaryLength[]
                  ).map(
                    (length) => (
                      <button
                        key={length}
                        type="button"
                        disabled={isProcessing}
                        onClick={(e) => {
                          e.stopPropagation();

                          void handleLengthChange(
                            length
                          );
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-[9px] font-semibold capitalize transition ${
                          selectedLength ===
                          length
                            ? "border-violet-500/50 bg-violet-500/15 text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.12)]"
                            : "border-white/10 bg-white/[0.025] text-slate-500 hover:border-violet-500/30 hover:text-slate-300"
                        }`}
                      >
                        {length}
                      </button>
                    )
                  )}

                </div>
              </div>

              {/* BOTTOM META */}

              <div className="flex items-center justify-between px-4 py-3 text-[9px] text-slate-500">

                <span className="flex items-center gap-2">

                  <span
                    className={`h-2 w-2 rounded-full ${
                      isProcessing
                        ? "animate-pulse bg-cyan-400"
                        : "bg-emerald-400"
                    }`}
                  />

                  {isProcessing
                    ? "Processing securely..."
                    : "Your document stays in your session"}

                </span>

                <span className="hidden sm:block">
                  PDF&nbsp;&nbsp;•&nbsp;&nbsp;
                  PNG&nbsp;&nbsp;•&nbsp;&nbsp;
                  JPG&nbsp;&nbsp;•&nbsp;&nbsp;
                  WEBP&nbsp;&nbsp;•&nbsp;&nbsp;
                  25MB max
                </span>

              </div>

            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          RESULTS
      ===================================================== */}

      {showResults &&
        activeDocument &&
        activeSummary && (
          <section className="relative z-30 mx-auto mt-10 w-full max-w-[1100px] px-6 pb-10">

            <div className="rounded-2xl border border-violet-500/20 bg-[#050b1d]/90 p-6 backdrop-blur-xl">

              {/* HEADER */}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-violet-400">
                    Document Intelligence
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-white">
                    Your document, understood.
                  </h2>
                </div>

                <span className="w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[9px] font-bold text-emerald-300">
                  ● Analysis complete
                </span>

              </div>

              {/* SUMMARY LENGTH */}

              <div className="mt-5 flex flex-wrap items-center gap-2">

                <span className="mr-1 text-[9px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                  Summary
                </span>

                {(
                  [
                    "short",
                    "medium",
                    "long",
                  ] as SummaryLength[]
                ).map(
                  (length) => (
                    <button
                      key={length}
                      type="button"
                      disabled={isProcessing}
                      onClick={() => {
                        void handleLengthChange(
                          length
                        );
                      }}
                      className={`rounded-full border px-3 py-1 text-[9px] font-semibold capitalize transition ${
                        selectedLength ===
                        length
                          ? "border-violet-500/50 bg-violet-500/15 text-violet-200"
                          : "border-white/10 bg-white/[0.025] text-slate-500 hover:border-violet-500/30 hover:text-slate-300"
                      }`}
                    >
                      {length}
                    </button>
                  )
                )}

              </div>

              {/* SUMMARY + DOCUMENT */}

              <div className="mt-6 grid gap-4 md:grid-cols-3">

                {/* SMART SUMMARY */}

                <div className="md:col-span-2 rounded-xl border border-white/10 bg-white/[0.025] p-5">

                  <h3 className="text-sm font-bold text-white">
                    Smart Summary
                  </h3>

                  {summaryData ? (
                    <div className="mt-5 space-y-6">

                      {/* HEADLINE */}

                      {summaryData.headline && (
                        <div>
                          <h4 className="text-[15px] font-bold text-white">
                            {
                              summaryData.headline
                            }
                          </h4>
                        </div>
                      )}

                      {/* EXECUTIVE SUMMARY */}

                      {summaryData.executiveSummary && (
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-violet-400">
                            Executive Summary
                          </p>

                          <p className="mt-2 text-[12px] leading-6 text-slate-300">
                            {
                              summaryData.executiveSummary
                            }
                          </p>
                        </div>
                      )}

                      {/* KEY POINTS */}

                      {Array.isArray(
                        summaryData.keyPoints
                      ) &&
                        summaryData
                          .keyPoints
                          .length >
                          0 && (
                          <div>
                            <div className="flex items-center justify-between">
                              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-400">
                                Key Points
                              </p>

                              <span className="text-[8px] text-slate-600">
                                {
                                  summaryData
                                    .keyPoints
                                    .length
                                }{" "}
                                points
                              </span>
                            </div>

                            <div className="mt-3 space-y-2">

                              {summaryData.keyPoints.map(
                                (
                                  point: string,
                                  index: number
                                ) => (
                                  <div
                                    key={
                                      index
                                    }
                                    className="flex gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3"
                                  >
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[8px] font-bold text-violet-300">
                                      {index +
                                        1}
                                    </span>

                                    <p className="text-[10px] leading-5 text-slate-300">
                                      {
                                        point
                                      }
                                    </p>
                                  </div>
                                )
                              )}

                            </div>
                          </div>
                        )}

                      {/* MAIN IDEAS */}

                      {Array.isArray(
                        summaryData.mainIdeas
                      ) &&
                        summaryData
                          .mainIdeas
                          .length >
                          0 && (
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-fuchsia-400">
                              Thematic Analysis
                            </p>

                            <div className="mt-3 grid gap-3 sm:grid-cols-2">

                              {summaryData.mainIdeas.map(
                                (
                                  idea: any,
                                  index: number
                                ) => (
                                  <div
                                    key={
                                      index
                                    }
                                    className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-4"
                                  >
                                    <h4 className="text-[10px] font-bold text-white">
                                      {
                                        idea.title
                                      }
                                    </h4>

                                    <p className="mt-2 text-[9px] leading-4 text-slate-500">
                                      {
                                        idea.description
                                      }
                                    </p>
                                  </div>
                                )
                              )}

                            </div>
                          </div>
                        )}

                      {/* DETAILED SUMMARY */}

                      {summaryData.detailedSummary && (
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-400">
                            Detailed Summary
                          </p>

                          <div className="mt-3 whitespace-pre-wrap text-[11px] leading-6 text-slate-300">
                            {
                              summaryData.detailedSummary
                            }
                          </div>
                        </div>
                      )}

                      {/* FALLBACK */}

                      {!summaryData.headline &&
                        !summaryData.executiveSummary &&
                        !summaryData.keyPoints &&
                        !summaryData.mainIdeas &&
                        !summaryData.detailedSummary && (
                          <p className="whitespace-pre-wrap text-[11px] leading-6 text-slate-300">
                            {JSON.stringify(
                              activeSummary,
                              null,
                              2
                            )}
                          </p>
                        )}

                    </div>
                  ) : (
                    <p className="mt-4 text-[11px] text-slate-500">
                      No summary available.
                    </p>
                  )}

                </div>

                {/* DOCUMENT */}

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5">

                  <h3 className="text-sm font-bold text-white">
                    Document
                  </h3>

                  <p className="mt-3 break-all text-[11px] text-slate-300">
                    {
                      activeDocument.fileName
                    }
                  </p>

                  <div className="mt-4 space-y-2 text-[10px] text-slate-500">

                    <p>
                      Pages:{" "}
                      <span className="text-slate-300">
                        {
                          activeDocument.pageCount
                        }
                      </span>
                    </p>

                    <p>
                      Words:{" "}
                      <span className="text-slate-300">
                        {
                          activeDocument.wordCount
                        }
                      </span>
                    </p>

                    <p>
                      Characters:{" "}
                      <span className="text-slate-300">
                        {
                          activeDocument.charCount
                        }
                      </span>
                    </p>

                  </div>

                  <div className="mt-5 rounded-lg border border-violet-500/15 bg-violet-500/[0.04] p-3">

                    <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-violet-400">
                      Summary Length
                    </p>

                    <p className="mt-1 text-[11px] font-semibold capitalize text-white">
                      {
                        selectedLength
                      }
                    </p>

                  </div>

                </div>

              </div>

              {/* =================================================
                  ACTIONABLE INSIGHTS
              ================================================= */}

              {analysisData && (
                <div className="mt-4 rounded-xl border border-cyan-500/15 bg-cyan-500/[0.025] p-5">

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-400">
                        Quality Radar
                      </p>

                      <h3 className="mt-1 text-sm font-bold text-white">
                        Actionable Insights
                      </h3>
                    </div>

                    {typeof analysisData.readabilityScore ===
                      "number" && (
                      <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] px-4 py-2 text-center">

                        <p className="text-[7px] uppercase tracking-[0.15em] text-slate-500">
                          Readability
                        </p>

                        <p className="text-xl font-black text-cyan-300">
                          {
                            analysisData.readabilityScore
                          }
                        </p>

                        <p className="text-[8px] text-slate-500">
                          {
                            analysisData.readingEaseLabel
                          }
                        </p>

                      </div>
                    )}

                  </div>

                  {/* METRICS */}

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">

                    {typeof analysisData.estimatedReadingTimeMinutes ===
                      "number" && (
                      <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">

                        <p className="text-[8px] uppercase tracking-[0.12em] text-slate-600">
                          Reading Time
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                          {
                            analysisData.estimatedReadingTimeMinutes
                          }{" "}
                          min
                        </p>

                      </div>
                    )}

                    {analysisData.sentimentTone && (
                      <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">

                        <p className="text-[8px] uppercase tracking-[0.12em] text-slate-600">
                          Tone
                        </p>

                        <p className="mt-1 text-[11px] font-semibold text-white">
                          {
                            analysisData.sentimentTone
                          }
                        </p>

                      </div>
                    )}

                    {Array.isArray(
                      analysisData.strengths
                    ) && (
                      <div className="rounded-lg border border-emerald-500/15 bg-emerald-500/[0.03] p-3">

                        <p className="text-[8px] uppercase tracking-[0.12em] text-emerald-400">
                          Strengths
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                          {
                            analysisData
                              .strengths
                              .length
                          }
                        </p>

                      </div>
                    )}

                  </div>

                  {/* RECOMMENDATIONS */}

                  {Array.isArray(
                    analysisData.suggestions
                  ) &&
                    analysisData
                      .suggestions
                      .length >
                      0 && (
                      <div className="mt-5">

                        <div className="flex items-center justify-between">

                          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-yellow-400">
                            Recommendations
                          </p>

                          <span className="text-[8px] text-slate-600">
                            {
                              analysisData
                                .suggestions
                                .length
                            }{" "}
                            recommendations
                          </span>

                        </div>

                        <div className="mt-3 grid gap-3 md:grid-cols-2">

                          {analysisData.suggestions.map(
                            (
                              suggestion: any,
                              index: number
                            ) => (
                              <div
                                key={
                                  suggestion.id ||
                                  index
                                }
                                className="rounded-lg border border-yellow-500/15 bg-yellow-500/[0.025] p-4"
                              >

                                <div className="flex items-start justify-between gap-3">

                                  <div className="flex gap-3">

                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-500/10 text-[9px] font-bold text-yellow-300">
                                      {index +
                                        1}
                                    </span>

                                    <div>
                                      <h4 className="text-[10px] font-bold text-white">
                                        {
                                          suggestion.title
                                        }
                                      </h4>

                                      <p className="mt-1 text-[8px] font-semibold uppercase tracking-wide text-slate-600">
                                        {
                                          suggestion.category
                                        }
                                      </p>
                                    </div>

                                  </div>

                                  {suggestion.severity && (
                                    <span className="rounded-full border border-yellow-500/20 bg-yellow-500/[0.05] px-2 py-1 text-[7px] font-bold capitalize text-yellow-300">
                                      {
                                        suggestion.severity
                                      }
                                    </span>
                                  )}

                                </div>

                                <p className="mt-3 text-[9px] leading-5 text-slate-400">
                                  {
                                    suggestion.description
                                  }
                                </p>

                                {suggestion.actionableTip && (
                                  <div className="mt-3 rounded-md border border-white/[0.06] bg-black/10 p-3">

                                    <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-cyan-400">
                                      Action
                                    </p>

                                    <p className="mt-1 text-[9px] leading-4 text-slate-400">
                                      {
                                        suggestion.actionableTip
                                      }
                                    </p>

                                  </div>
                                )}

                              </div>
                            )
                          )}

                        </div>

                      </div>
                    )}

                  {/* STRENGTHS */}

                  {Array.isArray(
                    analysisData.strengths
                  ) &&
                    analysisData
                      .strengths
                      .length >
                      0 && (
                      <div className="mt-5">

                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                          Strengths
                        </p>

                        <div className="mt-3 grid gap-2">

                          {analysisData.strengths.map(
                            (
                              strength: string,
                              index: number
                            ) => (
                              <div
                                key={
                                  index
                                }
                                className="flex gap-3 rounded-lg border border-emerald-500/10 bg-emerald-500/[0.02] p-3"
                              >
                                <span className="text-emerald-400">
                                  ✓
                                </span>

                                <p className="text-[9px] leading-4 text-slate-400">
                                  {
                                    strength
                                  }
                                </p>
                              </div>
                            )
                          )}

                        </div>

                      </div>
                    )}

                  {/* WEAKNESSES */}

                  {Array.isArray(
                    analysisData.weaknesses
                  ) &&
                    analysisData
                      .weaknesses
                      .length >
                      0 && (
                      <div className="mt-5">

                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-rose-400">
                          Areas to Improve
                        </p>

                        <div className="mt-3 grid gap-2">

                          {analysisData.weaknesses.map(
                            (
                              weakness: string,
                              index: number
                            ) => (
                              <div
                                key={
                                  index
                                }
                                className="flex gap-3 rounded-lg border border-rose-500/10 bg-rose-500/[0.02] p-3"
                              >
                                <span className="text-rose-400">
                                  !
                                </span>

                                <p className="text-[9px] leading-4 text-slate-400">
                                  {
                                    weakness
                                  }
                                </p>
                              </div>
                            )
                          )}

                        </div>

                      </div>
                    )}

                </div>
              )}

            </div>
          </section>
        )}

      {/* =====================================================
          SAMPLE DOCUMENTS
      ===================================================== */}

      <SampleDocuments
        onTrySample={
          handleSampleSelect
        }
        isProcessing={
          isProcessing
        }
      />
    </>
  );
}

/* =========================================================
   FEATURES
========================================================= */

const features: Feature[] = [
  {
    icon: "◎",
    title: "Dual Extraction Engine",
    description:
      "Native PDF parsing plus Tesseract OCR for scanned images.",
    action: "PDF + OCR",
    accent: "cyan",
  },

  {
    icon: "✣",
    title: "AI Intelligence",
    description:
      "Transforms extracted content into structured summaries and insights.",
    action: "AI SYNTHESIS",
    accent: "violet",
  },

  {
    icon: "♧",
    title: "Actionable Insights",
    description:
      "Detects risks, gaps and improvement opportunities.",
    action: "QUALITY RADAR",
    accent: "yellow",
  },

  {
    icon: "↓",
    title: "Export & Share",
    description:
      "Takeaways, summaries and insights in the format you need.",
    action: "EXPORT NOW",
    accent: "cyan",
  },

  {
    icon: "◷",
    title: "History & Workspace",
    description:
      "Keep past analyses together and continue wherever you left off.",
    action: "VIEW HISTORY",
    accent: "violet",
  },

  {
    icon: "◇",
    title: "Secure & Private",
    description:
      "Privacy-first processing keeps documents within your session.",
    action: "LEARN MORE",
    accent: "emerald",
  },
];

function FeatureCards() {
  const accentClasses = {
    cyan: {
      box: "border-cyan-500/25 bg-cyan-500/[0.08] text-cyan-300",
      text: "text-cyan-400",
    },

    violet: {
      box: "border-violet-500/25 bg-violet-500/[0.08] text-violet-300",
      text: "text-violet-400",
    },

    yellow: {
      box: "border-yellow-500/25 bg-yellow-500/[0.08] text-yellow-300",
      text: "text-yellow-400",
    },

    emerald: {
      box: "border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-300",
      text: "text-emerald-400",
    },
  };

  return (
    <section className="relative z-30 mx-auto mt-6 max-w-[1250px] px-6 pb-5">

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">

        {features.map(
          (feature) => {
            const accent =
              accentClasses[
                feature.accent
              ];

            return (
              <div
                key={
                  feature.title
                }
                className="group min-h-[130px] rounded-xl border border-white/[0.07] bg-[#050d20]/90 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/25 hover:bg-[#07112a]"
              >

                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm ${accent.box}`}
                >
                  {
                    feature.icon
                  }
                </div>

                <h4 className="mt-3 text-[10px] font-bold text-white">
                  {
                    feature.title
                  }
                </h4>

                <p className="mt-2 text-[8px] leading-4 text-slate-500">
                  {
                    feature.description
                  }
                </p>

                <button
                  type="button"
                  className={`mt-3 text-[8px] font-bold ${accent.text}`}
                >
                  {
                    feature.action
                  }{" "}
                  →
                </button>

              </div>
            );
          }
        )}

      </div>
    </section>
  );
}

/* =========================================================
   WORKFLOW
========================================================= */

function Workflow() {
  return (
    <section className="relative z-30 mx-auto flex max-w-[800px] items-center justify-center gap-2 px-6 pb-8 pt-1">

      <span className="mr-1 hidden text-[10px] font-medium text-slate-400 sm:block">
        Your workflow
      </span>

      {[
        "Upload",
        "Extract",
        "Understand",
        "Act",
      ].map(
        (step, index) => (
          <React.Fragment
            key={step}
          >

            <div
              className={`rounded-lg border px-4 py-2 text-[9px] font-semibold ${
                index === 0
                  ? "border-violet-500/40 bg-violet-500/[0.09] text-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.12)]"
                  : "border-cyan-500/20 bg-cyan-500/[0.04] text-slate-300"
              }`}
            >
              {step}
            </div>

            {index < 3 && (
              <span className="text-[10px] text-slate-600">
                ›
              </span>
            )}

          </React.Fragment>
        )
      )}

    </section>
  );
}

/* =========================================================
   FOOTER
========================================================= */

function Footer() {
  return (
    <footer className="relative z-30 border-t border-white/[0.07] bg-[#01040d]/90">

      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-8 py-5">

        <div className="flex items-center gap-3">

          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 text-xs text-white">
            ✣
          </div>

          <span className="text-[10px] font-bold text-white">
            DocuSense
          </span>

          <span className="text-[10px] text-slate-600">
            •
          </span>

          <span className="text-[10px] text-slate-500">
            Document Intelligence Workspace
          </span>

        </div>

        <div className="hidden items-center gap-5 text-[9px] text-slate-500 md:flex">

          <span>
            Next.js
          </span>

          <span>•</span>

          <span>
            Tesseract OCR
          </span>

          <span>•</span>

          <span>
            PDF Parser
          </span>

          <span>•</span>

          <span>
            Gemini AI
          </span>

        </div>

      </div>
    </footer>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function Home() {
  const pageRef =
    useRef<HTMLDivElement>(null);

  return (
    <main
      ref={pageRef}
      className="relative min-h-screen overflow-x-hidden bg-[#010613] text-white"
    >

      {/* BACKGROUND */}

      <BackgroundEffects />

      {/* SCROLL PROGRESS */}

      <div className="pointer-events-none fixed left-0 right-0 top-0 z-[100]">

        <ScrollProgress
          className="h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"
          springOptions={{
            stiffness: 280,
            damping: 18,
            mass: 0.3,
          }}
        />

      </div>

      {/* FLOATING FILE FORMATS */}

      <div className="pointer-events-none fixed inset-0 z-[10] hidden xl:block">

        <FileOrb
          type="PDF"
          className="left-[8%] top-[24%]"
          color="from-violet-600/80 to-purple-800/80"
        />

        <FileOrb
          type="DOCX"
          className="left-[14%] top-[37%]"
          color="from-blue-600/70 to-cyan-800/70"
        />

        <FileOrb
          type="XLSX"
          className="left-[13%] top-[51%]"
          color="from-emerald-500/70 to-cyan-800/70"
        />

        <FileOrb
          type="PNG"
          className="right-[9%] top-[24%]"
          color="from-blue-600/80 to-indigo-800/80"
        />

        <FileOrb
          type="JPG"
          className="right-[13%] top-[43%]"
          color="from-fuchsia-600/70 to-purple-800/70"
        />

        <FileOrb
          type="WEBP"
          className="right-[9%] top-[57%]"
          color="from-blue-500/70 to-cyan-800/70"
        />

      </div>

      {/* CONTENT */}

      <div className="relative z-20">

        <Header />

        <Hero />

        <UploadCard />

        <FeatureCards />

        <Workflow />

        <Footer />

      </div>

    </main>
  );
}