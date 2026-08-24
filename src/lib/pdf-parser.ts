/* eslint-disable */

export interface PDFParseResult {
  text: string;
  numpages: number;
  info?: any;
  metadata?: any;
  version?: string;
}

/**
 * Parse a PDF buffer using whichever pdf-parse API
 * is available in the installed version.
 *
 * This parser is primarily used for server-side/native
 * PDF extraction. Scanned PDF OCR is handled separately
 * by pdf-ocr.ts.
 */
export async function parsePDFBuffer(
  buffer: Buffer
): Promise<PDFParseResult> {
  const pdfModule =
    require("pdf-parse");

  /*
   * ---------------------------------------------------------
   * pdf-parse v2+
   * ---------------------------------------------------------
   */
  if (pdfModule.PDFParse) {
    const parser =
      new pdfModule.PDFParse({
        data: buffer,
      });

    try {
      const textResult =
        await parser.getText();

      let infoResult = {};

      try {
        infoResult =
          await parser.getInfo();
      } catch {
        /*
         * Metadata is optional.
         * Failure here should not prevent text extraction.
         */
      }

      return {
        text:
          (
            textResult.text ||
            ""
          ).trim(),

        numpages:
          textResult.total ||
          1,

        info:
          infoResult,
      };
    } finally {
      await parser.destroy();
    }
  }

  /*
   * ---------------------------------------------------------
   * pdf-parse v1
   * ---------------------------------------------------------
   */
  const parseFn =
    typeof pdfModule === "function"
      ? pdfModule
      : pdfModule.default;

  if (
    typeof parseFn === "function"
  ) {
    const data =
      await parseFn(buffer);

    return {
      text:
        (
          data.text ||
          ""
        ).trim(),

      numpages:
        data.numpages ||
        1,

      info:
        data.info,

      metadata:
        data.metadata,

      version:
        data.version,
    };
  }

  throw new Error(
    "Unsupported pdf-parse module format."
  );
}