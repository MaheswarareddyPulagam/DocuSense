import { createWorker, type Worker } from "tesseract.js";

export interface OCRProgress {
  status: string;
  progress: number;
  currentPage?: number;
  totalPages?: number;
}

export interface OCRResult {
  text: string;
  confidence?: number;
}

let workerPromise: Promise<Worker> | null = null;

/**
 * Reuse one Tesseract worker.
 *
 * Creating a worker for every page is expensive and can cause
 * significant browser memory usage.
 */
async function getWorker(
  onProgress?: (progress: OCRProgress) => void
): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker("eng", 1, {
        logger: (message) => {
          if (message.status === "recognizing text") {
            onProgress?.({
              status: "Recognizing text...",
              progress: message.progress,
            });
          }
        },
      });

      await worker.setParameters({
        preserve_interword_spaces: "1",
        user_defined_dpi: "300",

        /*
         * PSM 6 works well for normal document blocks and
         * code-heavy pages where text is arranged in a block.
         */
        tessedit_pageseg_mode: "6",
      });

      return worker;
    })();
  }

  return workerPromise;
}

/**
 * Load an image File into an HTMLImageElement.
 */
async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error("Unable to load image for OCR.")
      );
    };

    image.src = url;
  });
}

/**
 * Preprocess an image before OCR.
 *
 * Goals:
 * - enlarge small scans
 * - convert to grayscale
 * - improve contrast
 * - reduce light background noise
 * - preserve thin characters
 *
 * We deliberately avoid aggressive thresholding because it
 * can destroy punctuation, decimal points, code symbols,
 * and thin characters.
 */
function preprocessImage(
  source: HTMLImageElement | HTMLCanvasElement
): HTMLCanvasElement {
  const sourceWidth = source.width;
  const sourceHeight = source.height;

  const MAX_DIMENSION = 5000;

  let scale = 2;

  const maxSourceDimension = Math.max(
    sourceWidth,
    sourceHeight
  );

  if (maxSourceDimension * scale > MAX_DIMENSION) {
    scale = MAX_DIMENSION / maxSourceDimension;
  }

  const width = Math.max(
    1,
    Math.round(sourceWidth * scale)
  );

  const height = Math.max(
    1,
    Math.round(sourceHeight * scale)
  );

  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!ctx) {
    throw new Error(
      "Unable to create OCR processing canvas."
    );
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(
    source,
    0,
    0,
    width,
    height
  );

  const imageData = ctx.getImageData(
    0,
    0,
    width,
    height
  );

  const data = imageData.data;

  /*
   * Grayscale + moderate contrast enhancement.
   */
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let gray =
      0.299 * r +
      0.587 * g +
      0.114 * b;

    gray =
      (gray - 128) * 1.25 +
      128;

    gray = Math.max(
      0,
      Math.min(255, gray)
    );

    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }

  ctx.putImageData(
    imageData,
    0,
    0
  );

  /*
   * Mild sharpening.
   *
   * This improves character edges without using
   * aggressive binary thresholding.
   */
  const processed = ctx.getImageData(
    0,
    0,
    width,
    height
  );

  const src = processed.data;
  const output = new Uint8ClampedArray(src);

  const index = (
    x: number,
    y: number
  ) =>
    (y * width + x) * 4;

  for (
    let y = 1;
    y < height - 1;
    y++
  ) {
    for (
      let x = 1;
      x < width - 1;
      x++
    ) {
      const center = index(x, y);

      const top = index(
        x,
        y - 1
      );

      const bottom = index(
        x,
        y + 1
      );

      const left = index(
        x - 1,
        y
      );

      const right = index(
        x + 1,
        y
      );

      const value =
        src[center] * 5 -
        src[top] -
        src[bottom] -
        src[left] -
        src[right];

      const sharpened = Math.max(
        0,
        Math.min(
          255,
          value
        )
      );

      output[center] = sharpened;
      output[center + 1] = sharpened;
      output[center + 2] = sharpened;
    }
  }

  processed.data.set(output);

  ctx.putImageData(
    processed,
    0,
    0
  );

  return canvas;
}

/**
 * Clean structural OCR artifacts.
 *
 * IMPORTANT:
 *
 * We intentionally do NOT replace words such as:
 *
 *   "Cornmand" -> "Command"
 *   "ft9t" -> "$gt"
 *
 * because those replacements can corrupt legitimate
 * document content.
 *
 * Semantic correction is handled later by Gemini,
 * where surrounding context is available.
 */
function cleanOCRText(
  text: string
): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")

    // Normalize unusual non-breaking spaces.
    .replace(/\u00a0/g, " ")

    // Remove null/control characters while preserving newlines.
    .replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
      ""
    )

    // Avoid extreme horizontal whitespace.
    .replace(/[ \t]{4,}/g, "   ")

    // Avoid excessive blank lines.
    .replace(/\n{5,}/g, "\n\n\n")

    // Remove trailing whitespace.
    .replace(/[ \t]+$/gm, "")

    .trim();
}

/**
 * Basic OCR quality estimation.
 *
 * This does NOT determine whether text is correct.
 * It only helps the rest of the pipeline understand
 * whether the OCR result is likely noisy.
 */
function calculateOCRQuality(
  text: string,
  confidence?: number
): number {
  if (!text.trim()) {
    return 0;
  }

  const words =
    text.match(
      /\b[\w'-]+\b/g
    ) || [];

  const suspiciousTokens =
    text.match(
      /[^\x20-\x7E\n\t]/g
    ) || [];

  const wordScore = Math.min(
    100,
    words.length > 30
      ? 100
      : words.length * 3
  );

  const confidenceScore =
    typeof confidence === "number"
      ? confidence
      : 60;

  const suspiciousPenalty = Math.min(
    25,
    suspiciousTokens.length * 0.5
  );

  return Math.max(
    0,
    Math.round(
      confidenceScore * 0.7 +
      wordScore * 0.3 -
      suspiciousPenalty
    )
  );
}

/**
 * Run Tesseract against a processed canvas.
 */
export async function recognizeCanvas(
  canvas: HTMLCanvasElement,
  onProgress?: (
    progress: OCRProgress
  ) => void
): Promise<OCRResult> {
  const worker =
    await getWorker(onProgress);

  const result =
    await worker.recognize(canvas);

  const text =
    cleanOCRText(
      result.data.text || ""
    );

  const confidence =
    result.data.confidence;

  return {
    text,
    confidence,
  };
}

/**
 * OCR for normal image uploads.
 */
export async function extractTextFromImage(
  file: File,
  onProgress?: (
    progress: OCRProgress
  ) => void
): Promise<OCRResult> {
  if (
    typeof window === "undefined"
  ) {
    throw new Error(
      "Image OCR must run in the browser."
    );
  }

  onProgress?.({
    status: "Loading image...",
    progress: 0.05,
  });

  const image =
    await loadImage(file);

  onProgress?.({
    status: "Preprocessing image...",
    progress: 0.15,
  });

  const canvas =
    preprocessImage(image);

  onProgress?.({
    status: "Running OCR...",
    progress: 0.25,
  });

  const result =
    await recognizeCanvas(
      canvas,
      (progress) => {
        onProgress?.({
          status:
            progress.status,
          progress:
            0.25 +
            progress.progress * 0.7,
        });
      }
    );

  const quality =
    calculateOCRQuality(
      result.text,
      result.confidence
    );

  onProgress?.({
    status:
      quality < 50
        ? "OCR completed with low confidence."
        : "OCR complete",
    progress: 1,
  });

  return result;
}