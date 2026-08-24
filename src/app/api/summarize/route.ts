import { NextRequest, NextResponse } from "next/server";
import { summarizeDocumentWithAI } from "@/lib/ai-service";
import {
  SummaryFormat,
  SummaryLength,
} from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 30_000;
const MAX_DOCUMENT_ID_LENGTH = 100;

const validLengths: SummaryLength[] = [
  "short",
  "medium",
  "long",
];

const validFormats: SummaryFormat[] = [
  "bullets",
  "structured",
  "executive",
];

export async function POST(request: NextRequest) {
  try {
    /*
     * ---------------------------------------------------------
     * REQUEST SIZE PROTECTION
     * ---------------------------------------------------------
     */

    const contentLength = request.headers.get("content-length");

    if (
      contentLength &&
      Number(contentLength) > 1_000_000
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Request is too large.",
        },
        { status: 413 }
      );
    }

    /*
     * ---------------------------------------------------------
     * PARSE REQUEST
     * ---------------------------------------------------------
     */

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const text =
      typeof data.text === "string"
        ? data.text.trim()
        : "";

    const length =
      typeof data.length === "string"
        ? data.length
        : "medium";

    const format =
      typeof data.format === "string"
        ? data.format
        : "structured";

    const documentId =
      typeof data.documentId === "string"
        ? data.documentId.trim()
        : "doc-1";

    /*
     * ---------------------------------------------------------
     * TEXT VALIDATION
     * ---------------------------------------------------------
     */

    if (!text) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Document text is required for summarization.",
        },
        { status: 400 }
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Document text exceeds the maximum supported length.",
        },
        { status: 413 }
      );
    }

    /*
     * ---------------------------------------------------------
     * DOCUMENT ID VALIDATION
     * ---------------------------------------------------------
     */

    if (
      documentId.length === 0 ||
      documentId.length > MAX_DOCUMENT_ID_LENGTH
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid document ID.",
        },
        { status: 400 }
      );
    }

    /*
     * Prevent unexpected control characters.
     */
    if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(documentId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid document ID.",
        },
        { status: 400 }
      );
    }

    /*
     * ---------------------------------------------------------
     * SUMMARY OPTIONS
     * ---------------------------------------------------------
     */

    const chosenLength: SummaryLength =
      validLengths.includes(
        length as SummaryLength
      )
        ? (length as SummaryLength)
        : "medium";

    const chosenFormat: SummaryFormat =
      validFormats.includes(
        format as SummaryFormat
      )
        ? (format as SummaryFormat)
        : "structured";

    /*
     * ---------------------------------------------------------
     * GEMINI / OFFLINE SUMMARY
     * ---------------------------------------------------------
     */

    const { summary, analysis } =
      await summarizeDocumentWithAI({
        text,
        length: chosenLength,
        format: chosenFormat,
        documentId,
      });

    /*
     * ---------------------------------------------------------
     * RESPONSE
     * ---------------------------------------------------------
     */

    return NextResponse.json({
      success: true,
      summary,
      analysis,
    });
  } catch (error: unknown) {
    /*
     * Never expose internal Gemini/API errors
     * directly to the browser.
     */

    console.error(
      "[API summarize] Internal error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to generate the summary. Please try again.",
      },
      { status: 500 }
    );
  }
}