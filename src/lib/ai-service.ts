import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  DocumentAnalysis,
  DocumentSummary,
  SummaryFormat,
  SummaryLength,
} from "@/types";

import { generateOfflineSummary } from "./nlp-summarizer";
import { analyzeDocument } from "./document-analyzer";

interface SummarizeRequestOptions {
  text: string;
  length: SummaryLength;
  format: SummaryFormat;
  documentId?: string;
}

export async function summarizeDocumentWithAI(
  options: SummarizeRequestOptions
): Promise<{
  summary: DocumentSummary;
  analysis: DocumentAnalysis;
}> {
  const {
    text,
    length,
    format,
    documentId = "doc-1",
  } = options;

  /*
   * =========================================================
   * GEMINI API KEY
   * =========================================================
   *
   * IMPORTANT:
   * This file runs on the Next.js server.
   *
   * The API key is intentionally read ONLY from:
   *
   *     GEMINI_API_KEY
   *
   * Never use NEXT_PUBLIC_GEMINI_API_KEY here because
   * NEXT_PUBLIC_* variables are exposed to the browser.
   */

  const activeKey = process.env.GEMINI_API_KEY?.trim();

  /*
   * If the environment variable is missing, use the local
   * NLP engine instead of crashing the application.
   */
  if (!activeKey) {
    console.warn(
      "[AI Service] GEMINI_API_KEY is missing. Using offline NLP engine."
    );

    return createOfflineResult(
      text,
      length,
      format,
      documentId
    );
  }

  try {
    console.log("[AI Service] Starting Gemini document analysis...");

    const genAI = new GoogleGenerativeAI(activeKey);

    /*
     * Use a currently supported Gemini Flash model.
     *
     * If your Google AI project exposes a different model,
     * this is the only value you need to change.
     */
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    /*
     * =========================================================
     * SUMMARY LENGTH
     * =========================================================
     */

    let lengthInstruction =
      "Provide a concise high-level overview in 3-4 bullet points, around 80-120 words.";

    if (length === "medium") {
      lengthInstruction =
        "Provide a balanced structured summary covering context, key arguments, important findings, and conclusions, around 200-300 words.";
    }

    if (length === "long") {
      lengthInstruction =
        "Provide an in-depth comprehensive summary covering background, methodology, important findings, data points, decisions, implications, and conclusions, around 450-600 words.";
    }

    /*
     * =========================================================
     * GEMINI PROMPT
     * =========================================================
     */

    const prompt = `
You are DocuSense, an expert document intelligence and
analysis assistant.

Analyze the document provided below.

Return ONLY valid JSON.
Do not return markdown code fences.
Do not return explanations outside the JSON object.

The JSON MUST follow this exact structure:

{
  "headline": "A short impactful 5-10 word title summarizing the core document theme",

  "executiveSummary": "A concise 2-3 sentence executive summary of the document",

  "keyPoints": [
    "Important takeaway 1",
    "Important takeaway 2",
    "Important takeaway 3"
  ],

  "mainIdeas": [
    {
      "title": "Section or topic title",
      "description": "Detailed explanation of this topic"
    }
  ],

  "detailedSummary": "A coherent markdown-formatted narrative synthesis of the entire document.",

  "analysis": {
    "readabilityScore": 75,
    "readingEaseLabel": "Standard",
    "estimatedReadingTimeMinutes": 3,
    "sentimentTone": "Professional / Analytical",

    "strengths": [
      "Strength 1",
      "Strength 2"
    ],

    "weaknesses": [
      "Area for improvement 1",
      "Area for improvement 2"
    ],

    "suggestions": [
      {
        "id": "sug-1",
        "category": "Clarity & Readability",
        "severity": "medium",
        "title": "Short suggestion title",
        "description": "Why this needs improvement",
        "actionableTip": "Practical improvement recommendation"
      }
    ]
  }
}

GUIDELINES:

1. Target length:
${length.toUpperCase()}

${lengthInstruction}

2. Focus on:
- factual information
- important dates
- numbers
- decisions
- findings
- risks
- conclusions
- important entities
- actionable information

3. Do NOT hallucinate information.

4. Do NOT invent facts that are not present in the document.

5. Preserve important numbers and dates accurately.

6. Identify the major topics and sections of the document.

7. The detailedSummary may use markdown headings and bullet points.

8. keyPoints should contain the most important takeaways.

9. mainIdeas should contain the major themes or sections.

10. The analysis should be based on the actual document.

11. Return ONLY the JSON object.

--- DOCUMENT TEXT START ---

${text.slice(0, 30000)}

--- DOCUMENT TEXT END ---
`;

    /*
     * =========================================================
     * GEMINI REQUEST
     * =========================================================
     */

    const result = await model.generateContent(prompt);

    const responseText = result.response.text();

    if (!responseText || responseText.trim().length === 0) {
      throw new Error("Gemini returned an empty response.");
    }

    /*
     * =========================================================
     * CLEAN GEMINI RESPONSE
     * =========================================================
     */

    const cleanedJson = responseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    /*
     * Sometimes an AI response can contain extra text around
     * the JSON. Try to isolate the JSON object safely.
     */

    const jsonStart = cleanedJson.indexOf("{");
    const jsonEnd = cleanedJson.lastIndexOf("}");

    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error(
        "Gemini response did not contain valid JSON."
      );
    }

    const jsonText = cleanedJson.slice(
      jsonStart,
      jsonEnd + 1
    );

    const parsed = JSON.parse(jsonText);

    /*
     * =========================================================
     * SUMMARY
     * =========================================================
     */

    const summary: DocumentSummary = {
      id: `sum-${Date.now()}`,
      documentId,
      length,
      format,

      headline:
        typeof parsed.headline === "string" &&
        parsed.headline.trim()
          ? parsed.headline
          : "Document Executive Summary",

      executiveSummary:
        typeof parsed.executiveSummary === "string"
          ? parsed.executiveSummary
          : "",

      keyPoints: Array.isArray(parsed.keyPoints)
        ? parsed.keyPoints.filter(
            (item: unknown): item is string =>
              typeof item === "string"
          )
        : [],

      mainIdeas: Array.isArray(parsed.mainIdeas)
        ? parsed.mainIdeas
            .filter(
              (item: unknown) =>
                typeof item === "object" &&
                item !== null
            )
            .map((item: any) => ({
              title:
                typeof item.title === "string"
                  ? item.title
                  : "Key Topic",

              description:
                typeof item.description === "string"
                  ? item.description
                  : "",
            }))
        : [],

      detailedSummary:
        typeof parsed.detailedSummary === "string"
          ? parsed.detailedSummary
          : "",

      /*
       * Internal value only.
       * This does NOT expose the API key or model to the UI.
       */
      generatedBy: "gemini-ai",

      generatedAt: new Date().toISOString(),
    };

    /*
     * =========================================================
     * DOCUMENT ANALYSIS
     * =========================================================
     *
     * We still use our local analyzer for reliable baseline
     * readability metrics and use Gemini's analysis when it
     * provides valid values.
     */

    const baseAnalysis = analyzeDocument(text);

    const analysis: DocumentAnalysis = {
      readabilityScore:
        typeof parsed.analysis?.readabilityScore === "number"
          ? parsed.analysis.readabilityScore
          : baseAnalysis.readabilityScore,

      readingEaseLabel:
        typeof parsed.analysis?.readingEaseLabel === "string"
          ? parsed.analysis.readingEaseLabel
          : baseAnalysis.readingEaseLabel,

      estimatedReadingTimeMinutes:
        typeof parsed.analysis
          ?.estimatedReadingTimeMinutes === "number"
          ? parsed.analysis.estimatedReadingTimeMinutes
          : baseAnalysis.estimatedReadingTimeMinutes,

      sentimentTone:
        typeof parsed.analysis?.sentimentTone === "string"
          ? parsed.analysis.sentimentTone
          : baseAnalysis.sentimentTone,

      suggestions:
        Array.isArray(parsed.analysis?.suggestions) &&
        parsed.analysis.suggestions.length > 0
          ? parsed.analysis.suggestions
          : baseAnalysis.suggestions,

      strengths:
        Array.isArray(parsed.analysis?.strengths) &&
        parsed.analysis.strengths.length > 0
          ? parsed.analysis.strengths
          : baseAnalysis.strengths,

      weaknesses:
        Array.isArray(parsed.analysis?.weaknesses) &&
        parsed.analysis.weaknesses.length > 0
          ? parsed.analysis.weaknesses
          : baseAnalysis.weaknesses,
    };

    console.log(
      "[AI Service] Gemini document analysis completed successfully."
    );

    return {
      summary,
      analysis,
    };
  } catch (error: unknown) {
    /*
     * =========================================================
     * FALLBACK
     * =========================================================
     *
     * If Gemini fails, the application still works using the
     * local NLP engine.
     */

    const message =
      error instanceof Error
        ? error.message
        : "Unknown Gemini API error";

    console.warn(
      "[AI Service] Gemini failed. Falling back to offline NLP:",
      message
    );

    return createOfflineResult(
      text,
      length,
      format,
      documentId
    );
  }
}

/*
 * =========================================================
 * OFFLINE FALLBACK
 * =========================================================
 */

function createOfflineResult(
  text: string,
  length: SummaryLength,
  format: SummaryFormat,
  documentId: string
): {
  summary: DocumentSummary;
  analysis: DocumentAnalysis;
} {
  const fallbackSummary = generateOfflineSummary(
    text,
    length,
    format,
    documentId
  );

  const fallbackAnalysis = analyzeDocument(text);

  return {
    summary: fallbackSummary,
    analysis: fallbackAnalysis,
  };
}