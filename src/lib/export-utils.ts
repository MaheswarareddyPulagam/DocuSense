import { jsPDF } from 'jspdf';
import { DocumentAnalysis, DocumentSummary, ExtractedDocument } from '@/types';

export function formatSummaryAsMarkdown(
  doc: ExtractedDocument,
  summary: DocumentSummary,
  analysis?: DocumentAnalysis
): string {
  const dateStr = new Date(summary.generatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  let md = `# ${summary.headline}\n\n`;
  md += `**Document:** ${doc.fileName} (${doc.wordCount} words, ${doc.pageCount || 1} page(s))\n`;
  md += `**Generated:** ${dateStr} via ${summary.generatedBy === 'gemini-ai' ? 'Gemini AI' : 'Smart NLP Engine'}\n`;
  md += `**Length Setting:** ${summary.length.toUpperCase()}\n\n`;
  md += `---\n\n`;

  md += `## Executive Summary\n\n`;
  md += `${summary.executiveSummary}\n\n`;

  md += `## Key Takeaways & Main Points\n\n`;
  summary.keyPoints.forEach((point, i) => {
    md += `- ${point}\n`;
  });
  md += `\n`;

  if (summary.mainIdeas && summary.mainIdeas.length > 0) {
    md += `## Structured Sectional Breakdown\n\n`;
    summary.mainIdeas.forEach((item) => {
      md += `### ${item.title}\n`;
      md += `${item.description}\n\n`;
    });
  }

  if (analysis) {
    md += `## Document Improvement & Quality Analysis\n\n`;
    md += `- **Readability Score:** ${analysis.readabilityScore}/100 (${analysis.readingEaseLabel})\n`;
    md += `- **Estimated Reading Time:** ~${analysis.estimatedReadingTimeMinutes} min\n`;
    md += `- **Detected Tone:** ${analysis.sentimentTone}\n\n`;

    if (analysis.suggestions.length > 0) {
      md += `### Recommendations for Improvement\n\n`;
      analysis.suggestions.forEach((sug) => {
        md += `#### [${sug.category}] ${sug.title}\n`;
        md += `*Observation:* ${sug.description}\n\n`;
        md += `*Actionable Tip:* ${sug.actionableTip}\n\n`;
      });
    }
  }

  return md;
}

export function downloadTextFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSummaryAsPDF(
  doc: ExtractedDocument,
  summary: DocumentSummary,
  analysis?: DocumentAnalysis
) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 50;

  // Title Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.setTextColor(30, 41, 59); // Slate-800
  const titleLines = pdf.splitTextToSize(summary.headline, contentWidth);
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 22 + 10;

  // Subtitle / Meta
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(100, 116, 139); // Slate-500
  pdf.text(
    `Document: ${doc.fileName} | Words: ${doc.wordCount} | Length: ${summary.length.toUpperCase()} | Engine: ${
      summary.generatedBy === 'gemini-ai' ? 'Gemini AI' : 'Smart NLP'
    }`,
    margin,
    y
  );
  y += 20;

  // Divider line
  pdf.setDrawColor(226, 232, 240);
  pdf.setLineWidth(1);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Executive Summary Section
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(79, 70, 229); // Indigo-600
  pdf.text('Executive Summary', margin, y);
  y += 18;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(51, 65, 85);
  const execLines = pdf.splitTextToSize(summary.executiveSummary, contentWidth);
  pdf.text(execLines, margin, y);
  y += execLines.length * 14 + 16;

  // Key Points Section
  if (summary.keyPoints && summary.keyPoints.length > 0) {
    if (y > 720) {
      pdf.addPage();
      y = 50;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(79, 70, 229);
    pdf.text('Key Takeaways & Highlights', margin, y);
    y += 18;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(51, 65, 85);

    summary.keyPoints.forEach((point) => {
      const bulletText = `•  ${point}`;
      const bulletLines = pdf.splitTextToSize(bulletText, contentWidth - 10);
      if (y + bulletLines.length * 14 > 780) {
        pdf.addPage();
        y = 50;
      }
      pdf.text(bulletLines, margin + 5, y);
      y += bulletLines.length * 14 + 6;
    });
    y += 12;
  }

  // Main Ideas Section
  if (summary.mainIdeas && summary.mainIdeas.length > 0) {
    if (y > 700) {
      pdf.addPage();
      y = 50;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(79, 70, 229);
    pdf.text('Sectional Analysis', margin, y);
    y += 18;

    summary.mainIdeas.forEach((sec) => {
      if (y > 730) {
        pdf.addPage();
        y = 50;
      }

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10.5);
      pdf.setTextColor(30, 41, 59);
      pdf.text(sec.title, margin, y);
      y += 14;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.5);
      pdf.setTextColor(71, 85, 105);
      const descLines = pdf.splitTextToSize(sec.description, contentWidth);
      pdf.text(descLines, margin, y);
      y += descLines.length * 13 + 12;
    });
  }

  // Footer on each page
  const pageCount = (pdf.internal as any).getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(8);
    pdf.setTextColor(148, 163, 184);
    pdf.text(
      `Generated by Document Summary Assistant - Page ${i} of ${pageCount}`,
      pageWidth / 2,
      820,
      { align: 'center' }
    );
  }

  // Save
  const safeName = doc.fileName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '_');
  pdf.save(`${safeName}_Summary.pdf`);
}
