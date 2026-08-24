import { NextRequest, NextResponse } from "next/server";
import { parsePDFBuffer } from "@/lib/pdf-parser";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(
  request: NextRequest
) {
  try {
    /*
     * ---------------------------------------------------------
     * CONTENT-LENGTH PROTECTION
     * ---------------------------------------------------------
     */

    const contentLength =
      request.headers.get("content-length");

    if (
      contentLength &&
      Number(contentLength) >
        MAX_FILE_SIZE + 1_000_000
    ) {
      return NextResponse.json(
        {
          error:
            "Request exceeds the maximum file size.",
        },
        { status: 413 }
      );
    }

    /*
     * ---------------------------------------------------------
     * FORM DATA
     * ---------------------------------------------------------
     */

    const formData =
      await request.formData();

    const file =
      formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error:
            "No valid PDF file was provided.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * FILE SIZE
     * ---------------------------------------------------------
     */

    if (file.size <= 0) {
      return NextResponse.json(
        {
          error: "The uploaded file is empty.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error:
            "File size exceeds the maximum limit of 25MB.",
        },
        { status: 413 }
      );
    }

    /*
     * ---------------------------------------------------------
     * FILE TYPE
     * ---------------------------------------------------------
     *
     * Browser MIME types can occasionally be incorrect,
     * so we also verify the PDF signature below.
     */

    if (
      file.type &&
      file.type !== "application/pdf"
    ) {
      return NextResponse.json(
        {
          error:
            "Only PDF files are supported.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * PDF SIGNATURE VALIDATION
     * ---------------------------------------------------------
     */

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer =
      Buffer.from(arrayBuffer);

    const header =
      buffer
        .subarray(0, 5)
        .toString("ascii");

    if (header !== "%PDF-") {
      return NextResponse.json(
        {
          error:
            "The uploaded file is not a valid PDF.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * PARSE PDF
     * ---------------------------------------------------------
     */

    const pdfData =
      await parsePDFBuffer(buffer);

    const extractedText =
      typeof pdfData.text === "string"
        ? pdfData.text.trim()
        : "";

    /*
     * ---------------------------------------------------------
     * SCANNED PDF DETECTION
     * ---------------------------------------------------------
     */

    if (extractedText.length < 5) {
      return NextResponse.json(
        {
          error:
            "Scanned PDF detected. OCR is required.",
          isScanned: true,
          numpages:
            pdfData.numpages || 1,
        },
        { status: 422 }
      );
    }

    /*
     * ---------------------------------------------------------
     * WORD / CHARACTER COUNT
     * ---------------------------------------------------------
     */

    const words =
      extractedText.match(
        /\b[\w'-]+\b/g
      ) || [];

    return NextResponse.json({
      success: true,

      text: extractedText,

      numpages:
        pdfData.numpages || 1,

      wordCount:
        words.length,

      charCount:
        extractedText.length,

      fileName:
        file.name,

      fileSize:
        file.size,
    });
  } catch (error: unknown) {
    /*
     * Keep internal parser details out of
     * the public response.
     */

    console.error(
      "[API extract-pdf] Internal error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to extract text from the PDF.",
      },
      { status: 500 }
    );
  }
}