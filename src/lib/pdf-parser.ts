/* eslint-disable */

export interface PDFParseResult {
  text: string;
  numpages: number;
  info?: any;
  metadata?: any;
  version?: string;
}

export async function parsePDFBuffer(buffer: Buffer): Promise<PDFParseResult> {
  const pdfModule = require('pdf-parse');

  // Handle pdf-parse v2+ class interface
  if (pdfModule.PDFParse) {
    const parser = new pdfModule.PDFParse({ data: buffer });
    try {
      const textResult = await parser.getText();
      let infoResult = {};
      try {
        infoResult = await parser.getInfo();
      } catch (e) {
        // ignore info extraction error
      }
      return {
        text: (textResult.text || '').trim(),
        numpages: textResult.total || 1,
        info: infoResult,
      };
    } finally {
      await parser.destroy();
    }
  }

  // Handle pdf-parse v1 function interface
  const parseFn = typeof pdfModule === 'function' ? pdfModule : pdfModule.default;
  if (typeof parseFn === 'function') {
    const data = await parseFn(buffer);
    return {
      text: (data.text || '').trim(),
      numpages: data.numpages || 1,
      info: data.info,
      metadata: data.metadata,
      version: data.version,
    };
  }

  throw new Error('Unsupported pdf-parse module format.');
}
