import { NextRequest, NextResponse } from 'next/server';
import { parsePDFBuffer } from '@/lib/pdf-parser';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided in request.' },
        { status: 400 }
      );
    }

    // Validate size (max 25MB)
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds maximum limit of 25MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const pdfData = await parsePDFBuffer(buffer);

    // If no meaningful selectable text is found, identify as scanned PDF
    if (!pdfData.text || pdfData.text.trim().length < 5) {
      return NextResponse.json(
        {
          error: 'Scanned PDF detected. OCR is required.',
          isScanned: true,
          numpages: pdfData.numpages || 1,
        },
        { status: 422 }
      );
    }

    const words = pdfData.text.match(/\b[a-zA-Z0-9'-]+\b/g) || [];

    return NextResponse.json({
      success: true,
      text: pdfData.text,
      numpages: pdfData.numpages,
      wordCount: words.length,
      charCount: pdfData.text.length,
      fileName: file.name,
      fileSize: file.size,
    });
  } catch (error: any) {
    console.error('[API extract-pdf] Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to extract text from PDF file.' },
      { status: 500 }
    );
  }
}
