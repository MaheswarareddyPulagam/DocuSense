import * as pdfjsLib from "pdfjs-dist";

import {
  recognizeCanvas,
  OCRProgress,
} from "./ocr";

export interface PdfOCRResult {
  extractedText: string;
  pageCount: number;
  nativeTextPages: number[];
  ocrPages: number[];
}

interface PageTextResult {
  text: string;
  wordCount: number;
  characterCount: number;
}

/**
 * Configure PDF.js worker.
 */
if (
  typeof window !== "undefined" &&
  pdfjsLib.GlobalWorkerOptions
) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/pdf.worker.min.mjs";
}

/**
 * Extract selectable/native PDF text.
 */
async function extractNativePageText(
  page: any
): Promise<PageTextResult> {
  const content =
    await page.getTextContent();

  const items =
    content.items || [];

  const textParts: string[] = [];

  for (const item of items) {
    if (
      item &&
      typeof item.str === "string"
    ) {
      textParts.push(
        item.str
      );
    }
  }

  const text =
    textParts
      .join(" ")
      .replace(/[ \t]+/g, " ")
      .trim();

  const words =
    text.match(
      /\b[\w'-]+\b/g
    ) || [];

  return {
    text,
    wordCount:
      words.length,
    characterCount:
      text.length,
  };
}

/**
 * Determine whether native PDF extraction is
 * strong enough to use directly.
 *
 * We OCR pages when native extraction is:
 * - empty
 * - extremely short
 * - only a few words
 *
 * We intentionally avoid OCR'ing every page because
 * selectable PDFs are normally more accurate than OCR.
 */
function shouldUseOCR(
  result: PageTextResult
): boolean {
  const text =
    result.text.trim();

  if (!text) {
    return true;
  }

  if (
    result.wordCount < 8
  ) {
    return true;
  }

  if (
    result.characterCount < 40
  ) {
    return true;
  }

  return false;
}

/**
 * Render a PDF page at OCR-friendly resolution.
 */
async function renderPageForOCR(
  page: any
): Promise<HTMLCanvasElement> {
  /*
   * Higher resolution improves recognition of:
   *
   * - small fonts
   * - code
   * - punctuation
   * - numbers
   *
   * but we cap the canvas through the browser's
   * natural rendering limits.
   */
  const OCR_SCALE = 2.5;

  const viewport =
    page.getViewport({
      scale: OCR_SCALE,
    });

  const canvas =
    document.createElement(
      "canvas"
    );

  canvas.width =
    Math.ceil(
      viewport.width
    );

  canvas.height =
    Math.ceil(
      viewport.height
    );

  const context =
    canvas.getContext(
      "2d",
      {
        willReadFrequently: true,
      }
    );

  if (!context) {
    throw new Error(
      "Unable to create PDF OCR canvas."
    );
  }

  context.imageSmoothingEnabled =
    true;

  context.imageSmoothingQuality =
    "high";

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas;
}

/**
 * Add a page boundary so downstream AI analysis
 * understands the original document structure.
 */
function formatPage(
  pageNumber: number,
  text: string
): string {
  const cleaned =
    text.trim();

  if (!cleaned) {
    return "";
  }

  return [
    `--- Page ${pageNumber} ---`,
    cleaned,
  ].join("\n");
}

/**
 * Clean only structural whitespace.
 *
 * Do not perform semantic replacements here.
 */
function cleanExtractedDocument(
  text: string
): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(
      /[ \t]+$/gm,
      ""
    )
    .replace(
      /\n{5,}/g,
      "\n\n\n"
    )
    .trim();
}

/**
 * Page-aware PDF extraction.
 *
 * Strategy:
 *
 * 1. Try native PDF text extraction.
 * 2. Use native text when it is sufficiently complete.
 * 3. OCR only weak/scanned pages.
 * 4. Preserve page boundaries.
 * 5. Pass OCR uncertainty downstream instead of
 *    blindly "correcting" document content.
 */
export async function extractTextFromPdfPageAware(
  file: File,
  onProgress?: (
    progress: OCRProgress
  ) => void
): Promise<PdfOCRResult> {
  if (
    typeof window === "undefined"
  ) {
    throw new Error(
      "PDF OCR must run in the browser."
    );
  }

  onProgress?.({
    status: "Loading PDF...",
    progress: 0,
  });

  const arrayBuffer =
    await file.arrayBuffer();

  const pdf =
    await pdfjsLib
      .getDocument({
        data: arrayBuffer,
      })
      .promise;

  const pageCount =
    pdf.numPages;

  const nativeTextPages: number[] =
    [];

  const ocrPages: number[] =
    [];

  const pageTexts: string[] =
    [];

  /*
   * Process pages sequentially.
   *
   * Tesseract is CPU/memory intensive, so running
   * many OCR workers simultaneously is unnecessary.
   */
  for (
    let pageNumber = 1;
    pageNumber <= pageCount;
    pageNumber++
  ) {
    const page =
      await pdf.getPage(
        pageNumber
      );

    const baseProgress =
      (pageNumber - 1) /
      pageCount;

    onProgress?.({
      status:
        `Inspecting page ${pageNumber} of ${pageCount}...`,
      progress:
        baseProgress,
      currentPage:
        pageNumber,
      totalPages:
        pageCount,
    });

    const native =
      await extractNativePageText(
        page
      );

    /*
     * =====================================================
     * NATIVE PDF TEXT
     * =====================================================
     */
    if (
      !shouldUseOCR(native)
    ) {
      nativeTextPages.push(
        pageNumber
      );

      pageTexts.push(
        formatPage(
          pageNumber,
          native.text
        )
      );

      onProgress?.({
        status:
          `Extracted text from page ${pageNumber}.`,
        progress:
          pageNumber /
          pageCount,
        currentPage:
          pageNumber,
        totalPages:
          pageCount,
      });

      continue;
    }

    /*
     * =====================================================
     * OCR PAGE
     * =====================================================
     */
    ocrPages.push(
      pageNumber
    );

    onProgress?.({
      status:
        `Rendering scanned page ${pageNumber} for OCR...`,
      progress:
        baseProgress +
        0.1 / pageCount,
      currentPage:
        pageNumber,
      totalPages:
        pageCount,
    });

    const canvas =
      await renderPageForOCR(
        page
      );

    onProgress?.({
      status:
        `Recognizing scanned page ${pageNumber}...`,
      progress:
        baseProgress +
        0.4 / pageCount,
      currentPage:
        pageNumber,
      totalPages:
        pageCount,
    });

    const ocr =
      await recognizeCanvas(
        canvas,
        (progress) => {
          const localProgress =
            progress.progress ||
            0;

          onProgress?.({
            status:
              `OCR page ${pageNumber}...`,
            progress:
              baseProgress +
              (
                0.4 +
                localProgress *
                  0.55
              ) /
                pageCount,
            currentPage:
              pageNumber,
            totalPages:
              pageCount,
          });
        }
      );

    const ocrText =
      ocr.text.trim();

    /*
     * If OCR produces nothing but native extraction
     * contains something, preserve the native text.
     */
    const finalPageText =
      ocrText.length > 0
        ? ocrText
        : native.text;

    pageTexts.push(
      formatPage(
        pageNumber,
        finalPageText
      )
    );

    onProgress?.({
      status:
        `Completed page ${pageNumber}.`,
      progress:
        pageNumber /
        pageCount,
      currentPage:
        pageNumber,
      totalPages:
        pageCount,
    });
  }

  const extractedText =
    cleanExtractedDocument(
      pageTexts
        .filter(Boolean)
        .join("\n\n")
    );

  onProgress?.({
    status:
      "PDF extraction complete",
    progress: 1,
    currentPage:
      pageCount,
    totalPages:
      pageCount,
  });

  return {
    extractedText,
    pageCount,
    nativeTextPages,
    ocrPages,
  };
}