import { cleanExtractedText, extractTextFromImage } from './ocr';

export interface PDFExtractionProgress {
  status: string;
  progress: number; // 0 to 1
  currentPage?: number;
  totalPages?: number;
}

export interface PDFExtractionResult {
  pageCount: number;
  extractedText: string;
  nativeTextPages: number[];
  ocrPages: number[];
  wordCount: number;
  characterCount: number;
}

/**
 * Checks whether extracted native text on a single page is meaningful
 * and contains sufficient content, or if it represents an empty/scanned page.
 */
function isTextMeaningful(text: string): boolean {
  if (!text) return false;
  const clean = text.trim();
  if (clean.length < 25) return false;

  // Check for presence of real words (2 or more letters/digits)
  const words = clean.match(/[a-zA-Z0-9]{2,}/g) || [];
  return words.length >= 6;
}

/**
 * Page-aware Hybrid PDF Text Extractor.
 * Inspects each page individually:
 * - Attempts native text extraction.
 * - If page has insufficient text, runs OCR on that specific page.
 * - Combines all pages in sequential order with "--- Page X ---" headers.
 * - Preserves partial successes even if an individual page encounters an OCR error.
 */
export async function extractTextFromPdfPageAware(
  file: File,
  onProgress?: (progress: PDFExtractionProgress) => void
): Promise<PDFExtractionResult> {
  if (typeof window === 'undefined') {
    throw new Error('extractTextFromPdfPageAware must run in the browser.');
  }

  // Dynamically import PDF.js in the browser
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

  // Configure worker safely from local public folder
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  }

  onProgress?.({
    status: 'Reading PDF document structure...',
    progress: 0.05,
  });

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
  });

  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;

  if (totalPages === 0) {
    throw new Error('The uploaded PDF document contains 0 pages.');
  }

  const nativeTextPages: number[] = [];
  const ocrPages: number[] = [];
  const pageResults: { pageNum: number; text: string; isOcr: boolean; error?: string }[] = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const baseProgress = (pageNum - 1) / totalPages;

    onProgress?.({
      status: `Inspecting page ${pageNum} of ${totalPages}...`,
      progress: baseProgress,
      currentPage: pageNum,
      totalPages,
    });

    const page = await pdfDoc.getPage(pageNum);

    // 1. Attempt native text extraction
    let nativePageText = '';
    try {
      const textContent = await page.getTextContent();
      let lastY: number | null = null;
      let lineBuffer = '';

      for (const item of textContent.items as any[]) {
        if (typeof item.str === 'string') {
          const currentY = item.transform ? item.transform[5] : null;

          if (lastY !== null && currentY !== null && Math.abs(currentY - lastY) > 4) {
            nativePageText += (nativePageText ? '\n' : '') + lineBuffer.trim();
            lineBuffer = item.str;
          } else {
            if (lineBuffer && !lineBuffer.endsWith(' ') && !item.str.startsWith(' ')) {
              lineBuffer += ' ';
            }
            lineBuffer += item.str;
          }
          lastY = currentY;
        }
      }

      if (lineBuffer.trim()) {
        nativePageText += (nativePageText ? '\n' : '') + lineBuffer.trim();
      }

      nativePageText = cleanExtractedText(nativePageText);
    } catch (e) {
      console.warn(`[PDF Extractor] Native extraction failed on page ${pageNum}, will attempt OCR:`, e);
      nativePageText = '';
    }

    // 2. Check if native text is meaningful
    if (isTextMeaningful(nativePageText)) {
      nativeTextPages.push(pageNum);
      pageResults.push({
        pageNum,
        text: nativePageText,
        isOcr: false,
      });

      onProgress?.({
        status: `Extracted native text from page ${pageNum}/${totalPages}`,
        progress: pageNum / totalPages,
        currentPage: pageNum,
        totalPages,
      });
      continue;
    }

    // 3. Page has no/insufficient native text -> Fall back to OCR on this page
    ocrPages.push(pageNum);

    onProgress?.({
      status: `Rendering page ${pageNum}/${totalPages} for OCR...`,
      progress: baseProgress + (0.3 / totalPages),
      currentPage: pageNum,
      totalPages,
    });

    try {
      // Render at scale 2.0 for sharp OCR text recognition
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error(`Failed to create 2D canvas context for page ${pageNum}.`);
      }

      await page.render({
        canvasContext: ctx,
        viewport,
      }).promise;

      // Convert canvas to PNG blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/png');
      });

      // Free canvas memory
      canvas.width = 0;
      canvas.height = 0;

      if (!blob) {
        throw new Error(`Failed to rasterize page ${pageNum} for OCR.`);
      }

      // Run Tesseract OCR on this rendered page image
      const { text: ocrText } = await extractTextFromImage(blob, (p) => {
        const pagePortion = (p.progress || 0) / totalPages;
        const totalProgress = Math.min(0.99, baseProgress + pagePortion);

        onProgress?.({
          status: `OCR on page ${pageNum}/${totalPages} (${Math.round((p.progress || 0) * 100)}%)`,
          progress: totalProgress,
          currentPage: pageNum,
          totalPages,
        });
      });

      const cleanedOcr = cleanExtractedText(ocrText);
      pageResults.push({
        pageNum,
        text: cleanedOcr || `[No legible text found on page ${pageNum}]`,
        isOcr: true,
      });
    } catch (pageErr: any) {
      console.warn(`[PDF OCR] Error during OCR on page ${pageNum}:`, pageErr);
      pageResults.push({
        pageNum,
        text: `[OCR extraction failed on page ${pageNum}: ${pageErr?.message || 'Unreadable page'}]`,
        isOcr: true,
        error: pageErr?.message,
      });
    }
  }

  // 4. Combine all pages in sequence with headers
  const formattedSections: string[] = [];
  for (const item of pageResults) {
    if (item.text && item.text.trim()) {
      const header = totalPages > 1 ? `--- Page ${item.pageNum} ---` : '';
      formattedSections.push(header ? `${header}\n${item.text.trim()}` : item.text.trim());
    }
  }

  const combinedText = formattedSections.join('\n\n').trim();

  if (!combinedText) {
    throw new Error('No legible text could be extracted from any page in this PDF document.');
  }

  const words = combinedText.match(/\b[a-zA-Z0-9'-]+\b/g) || [];

  onProgress?.({
    status: `Extracted ${totalPages} page(s) (${nativeTextPages.length} native, ${ocrPages.length} OCR)`,
    progress: 1.0,
    currentPage: totalPages,
    totalPages,
  });

  return {
    pageCount: totalPages,
    extractedText: combinedText,
    nativeTextPages,
    ocrPages,
    wordCount: words.length,
    characterCount: combinedText.length,
  };
}

/**
 * Backwards compatible alias for full scanned PDF OCR
 */
export async function extractTextFromScannedPdf(
  file: File,
  onProgress?: (progress: PDFExtractionProgress) => void
): Promise<{ text: string; pageCount: number }> {
  const result = await extractTextFromPdfPageAware(file, onProgress);
  return {
    text: result.extractedText,
    pageCount: result.pageCount,
  };
}
