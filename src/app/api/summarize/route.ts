import { NextRequest, NextResponse } from "next/server";
import { summarizeDocumentWithAI } from "@/lib/ai-service";
import { SummaryFormat, SummaryLength } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      text,
      length = "medium",
      format = "structured",
      documentId = "doc-1",
    } = body;

    // Validate document text
    if (
      !text ||
      typeof text !== "string" ||
      text.trim().length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Document text is required for summarization.",
        },
        { status: 400 }
      );
    }

    // Validate summary length
    const validLengths: SummaryLength[] = [
      "short",
      "medium",
      "long",
    ];

    // Validate summary format
    const validFormats: SummaryFormat[] = [
      "bullets",
      "structured",
      "executive",
    ];

    const chosenLength: SummaryLength = validLengths.includes(length)
      ? length
      : "medium";

    const chosenFormat: SummaryFormat = validFormats.includes(format)
      ? format
      : "structured";

    // Gemini API key is now handled completely by the backend.
    // summarizeDocumentWithAI should read GEMINI_API_KEY
    // from process.env inside lib/ai-service.ts.
    const { summary, analysis } =
      await summarizeDocumentWithAI({
        text: text.trim(),
        length: chosenLength,
        format: chosenFormat,
        documentId,
      });

    return NextResponse.json({
      success: true,
      summary,
      analysis,
    });
  } catch (error: unknown) {
    console.error("[API summarize] Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "An error occurred during summarization.";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}