import { createWorker } from 'tesseract.js';

export interface OCRProgress {
  status: string;
  progress: number; // 0 to 1
}

/**
 * Robust text cleaner that normalizes whitespace, fixes line wraps,
 * removes excessive blank lines, and preserves dates, numbers, and punctuation.
 */
export function cleanExtractedText(rawText: string): string {
  if (!rawText) return '';

  // 1. Normalize carriage returns and non-breaking spaces
  let text = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');

  // 2. Fix broken hyphenated words at line breaks (e.g. "comprehen-\nsive" -> "comprehensive")
  text = text.replace(/([a-zA-Z]{2,})-\n\s*([a-zA-Z]{2,})/g, '$1$2');

  // 3. Normalize horizontal whitespace per line (tabs, multiple spaces) without merging lines
  const lines = text.split('\n').map((line) => {
    // Collapse multiple horizontal spaces into one, trim ends
    return line.replace(/[ \t]+/g, ' ').trim();
  });

  // 4. Rebuild text while removing excessive blank lines (> 2 newlines -> 2 newlines)
  const cleanedLines: string[] = [];
  let consecutiveEmpty = 0;

  for (const line of lines) {
    if (line.length === 0) {
      consecutiveEmpty++;
      if (consecutiveEmpty <= 1) {
        cleanedLines.push('');
      }
    } else {
      consecutiveEmpty = 0;
      cleanedLines.push(line);
    }
  }

  return cleanedLines.join('\n').trim();
}

/**
 * Preprocesses an image in the browser:
 * - Upscales low-resolution images for optimal OCR recognition (min 1500px on long edge)
 * - Converts to grayscale
 * - Applies contrast enhancement to sharpen text against noisy/faint backgrounds
 */
export async function preprocessImageForOcr(
  imageSource: string | File | Blob
): Promise<Blob | File | string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return imageSource;
  }

  try {
    let imgBitmap: ImageBitmap;

    if (typeof imageSource !== 'string') {
      imgBitmap = await createImageBitmap(imageSource);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imageSource;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      imgBitmap = await createImageBitmap(img);
    }

    const origWidth = imgBitmap.width;
    const origHeight = imgBitmap.height;

    // Target minimum dimension on longest edge for crisp OCR character recognition
    const targetLongEdge = 2000;
    const currentLongEdge = Math.max(origWidth, origHeight);
    let scale = 1.0;

    if (currentLongEdge < targetLongEdge) {
      scale = Math.min(2.5, targetLongEdge / currentLongEdge);
    } else if (currentLongEdge > 3200) {
      scale = 3200 / currentLongEdge; // Avoid excessively massive canvases that cause memory pressure
    }

    const width = Math.round(origWidth * scale);
    const height = Math.round(origHeight * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      return imageSource;
    }

    // High quality scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imgBitmap, 0, 0, width, height);

    // Pixel-level Grayscale & Contrast Enhancement
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const len = data.length;

    // First pass: find min and max luminance for auto-levels contrast stretching
    let minL = 255;
    let maxL = 0;

    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Rec. 601 Luminance
      const l = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      if (l < minL) minL = l;
      if (l > maxL) maxL = l;
    }

    const range = maxL - minL || 1;

    // Second pass: apply contrast stretch and mild binarization curve
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const l = 0.299 * r + 0.587 * g + 0.114 * b;

      // Linear stretch
      let norm = ((l - minL) / range) * 255;

      // High-contrast S-curve to darken dark ink and lighten light background
      if (norm < 128) {
        norm = Math.max(0, norm * 0.85);
      } else {
        norm = Math.min(255, norm * 1.12);
      }

      data[i] = norm;
      data[i + 1] = norm;
      data[i + 2] = norm;
    }

    ctx.putImageData(imageData, 0, 0);

    const processedBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png');
    });

    // Free memory
    canvas.width = 0;
    canvas.height = 0;
    imgBitmap.close();

    return processedBlob || imageSource;
  } catch (err) {
    console.warn('[OCR Preprocessing] Failed to preprocess image, falling back to original source:', err);
    return imageSource;
  }
}

/**
 * Main OCR Extraction function using Tesseract.js with preprocessing and text cleaning.
 */
export async function extractTextFromImage(
  imageSource: string | File | Blob,
  onProgress?: (progress: OCRProgress) => void
): Promise<{ text: string; confidence: number }> {
  // Preprocess image for maximum OCR accuracy
  const preprocessed = await preprocessImageForOcr(imageSource);

  // Initialize Tesseract worker
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (onProgress && m.status && typeof m.progress === 'number') {
        onProgress({
          status: m.status === 'recognizing text' ? 'Recognizing text...' : m.status,
          progress: m.progress,
        });
      }
    },
  });

  try {
    const ret = await worker.recognize(preprocessed);
    await worker.terminate();

    const cleaned = cleanExtractedText(ret.data.text);
    return {
      text: cleaned,
      confidence: ret.data.confidence,
    };
  } catch (error) {
    await worker.terminate();
    throw error;
  }
}
