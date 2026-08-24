# DocuSense — Document Summary Assistant

An intelligent full-stack document processing and summarization platform. It ingests PDF documents and scanned images (via Optical Character Recognition), parses text structures, generates customizable multi-tier summaries (Short, Medium, Long), extracts key takeaways, and delivers actionable content improvement suggestions with readability metrics.

---
##Deployment Link
https://docusense-liard.vercel.app/
## 200-Word Approach Write-Up (Technical Assessment Deliverable)

> **Approach Overview:**
> To build a resilient and production-grade Document Summary Assistant, I implemented a hybrid client-server architecture using **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**. 
> 
> Text extraction employs a dual strategy: native PDF parsing occurs server-side via `pdf-parse` for speed and structural fidelity, while image documents utilize **Tesseract.js OCR** inside Web Workers for client-side processing with live progress feedback.
> 
> For summarization and improvement suggestions, the application features a **Dual-Engine Model**: an LLM engine integrated with **Google Gemini 1.5 Flash** for deep contextual abstraction, coupled with an **offline heuristic NLP engine** (utilizing Term Frequency-Inverse Sentence Frequency, sentence position weighting, and Flesch-Kincaid readability indexing). This ensures 100% operational reliability and instant evaluation out-of-the-box even without third-party API credentials.
> 
> The UI prioritizes usability with drag-and-drop uploads, 1-click sample document loaders, multi-length summary switching (Short/Medium/Long), live keyword search in raw extractions, and multi-format exports (PDF via `jspdf`, Markdown, and Plain Text).

---

## Key Features & Requirements Checklist

| Requirement | Implementation Detail | Status |
| :--- | :--- | :---: |
| **1. Document Upload** | Drag-and-drop & native file picker for PDFs and Images (PNG, JPG, WEBP, BMP, TIFF) with format & size validation up to 25MB. | Done |
| **2. PDF Text Extraction** | High-fidelity server-side extraction preserving headings, paragraphs, and multi-page structural metadata. | Done |
| **3. Image OCR** | Tesseract.js Web Worker OCR engine with real-time percentage progress bar and confidence scoring. | Done |
| **4. Smart Summaries** | Multi-tier length selection: **Short** (TL;DR bullets), **Medium** (balanced sections), and **Long** (comprehensive synthesis). | Done |
| **5. Key Points & Ideas** | Highlighted essential takeaways with numbered callout badges and sectional breakdown cards. | Done |
| **6. Improvement Suggestions** | Flesch-Kincaid readability scoring (0-100), detected tone analysis, and categorized actionable writing tips. | Done |
| **7. 1-Click Sample Testing** | Preloaded sample documents (AI Research Proposal, Financial Brief, Scanned Maintenance Log) for instant review. | Done |
| **8. Multi-Format Export** | Export summaries directly to formatted PDF reports, Markdown (`.md`), Plain Text (`.txt`), or clipboard. | Done |
| **9. Modern UI/UX** | Responsive Tailwind CSS design, Dark/Light mode toggle, and localStorage document history. | Done |
| **10. Dual AI / Offline Fallback** | Runs with Google Gemini API or zero-config local extractive NLP engine. | Done |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js 14 Web Client                    │
│   (Upload Zone, Sample Picker, Document Viewer, Tabs UI)   │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
       [PDF File Upload]               [Image File Upload]
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│   Server API: /extract-pdf   │ │   Client OCR Web Worker    │
│    (pdf-parse & metadata)    │ │   (Tesseract.js Engine)    │
└──────────────┬───────────────┘ └─────────────┬──────────────┘
               │                               │
               └───────────────┬───────────────┘
                               ▼
               ┌───────────────────────────────┐
               │    Unified Extracted Text     │
               └───────────────┬───────────────┘
                               ▼
               ┌───────────────────────────────┐
               │   API Route: /api/summarize   │
               └───────┬───────────────┬───────┘
                       │               │
       [Gemini API Key Provided]   [No Key / Offline Mode]
                       │               │
                       ▼               ▼
           ┌─────────────────┐   ┌───────────────────────┐
           │ Gemini 1.5 Flash│   │ Offline NLP & Flesch  │
           │  Model Engine   │   │  Readability Engine   │
           └────────┬────────┘   └───────────┬───────────┘
                    │                        │
                    └────────────┬───────────┘
                                 ▼
         ┌───────────────────────────────────────────────┐
         │  Executive TL;DR • Key Points • Action Tips   │
         │     Export: PDF (jsPDF) | Markdown | Copy     │
         └───────────────────────────────────────────────┘
```

---

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Actions & Node API Routes)
- **Language**: TypeScript (Strict Typing)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with Dark Mode & Glassmorphism
- **PDF Extraction**: `pdf-parse`
- **OCR Engine**: [Tesseract.js](https://tesseract.projectnaptha.com/) (Web Worker)
- **AI & NLP**: Google Generative AI SDK (`@google/generative-ai`) + Custom Extractive NLP Ranker
- **PDF Export**: [jsPDF](https://parall.ax/products/jspdf)
- **Icons**: Lucide React

---

## Getting Started Locally

### Prerequisites
- Node.js 18.x or higher
- npm, pnpm, or yarn

### Installation & Run

1. Navigate to the project directory:
   ```bash
   cd document-summary-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Set up Google Gemini API Key:
   Create a `.env.local` file:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *Note: You can also enter the API key directly in the web UI via the "API Key" button, or skip it entirely to use the built-in offline NLP engine.*

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open https://docusense-liard.vercel.app/ in your browser.

---

## Build for Production & Deployment

To verify the production build:
```bash
npm run build
npm start
```

### 1-Click Deployment to Vercel
This project is configured out-of-the-box for Vercel:
1. Push the repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. (Optional) Add `GEMINI_API_KEY` under Environment Variables.
4. Click **Deploy**.

---

## Evaluation Tips for Interviewers
1. **Instant Testing**: Click on any of the 3 sample cards under the upload zone to test PDF parsing, OCR image processing, and financial report summarization in 1 click.
2. **Length Switcher**: Toggle between **Short**, **Medium**, and **Long** to observe the adaptive summary output.
3. **Actionable Suggestions**: Check the **Improvement Suggestions** tab for Flesch-Kincaid readability scoring, detected tone, and copyable rewrite suggestions.
4. **Export Options**: Test the **Export PDF** or **Markdown** buttons in the summary viewer.
