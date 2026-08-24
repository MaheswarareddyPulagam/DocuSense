import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateOfflineSummary } from '../src/lib/nlp-summarizer.ts';
import { analyzeDocument } from '../src/lib/document-analyzer.ts';
import { SAMPLE_DOCUMENTS } from '../src/lib/samples.ts';
import { parsePDFBuffer } from '../src/lib/pdf-parser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTests() {
  console.log('=== 1. Testing PDF Parser ===');
  const samplePdfPath = path.join(__dirname, '..', 'public', 'samples', 'sample-ai-proposal.pdf');
  const buffer = fs.readFileSync(samplePdfPath);
  const pdfResult = await parsePDFBuffer(buffer);
  console.log('PDF Parse Result Pages:', pdfResult.numpages);
  console.log('PDF Text Length:', pdfResult.text.length, 'chars');
  if (pdfResult.text.length > 100) {
    console.log('✓ PDF Extraction PASSED');
  } else {
    throw new Error('PDF extraction failed');
  }

  console.log('\n=== 2. Testing Offline NLP Summarizer & Lengths ===');
  for (const sample of SAMPLE_DOCUMENTS) {
    console.log(`\nTesting Sample: [${sample.title}]`);
    for (const len of ['short', 'medium', 'long']) {
      const summary = generateOfflineSummary(sample.sampleText, len, 'structured', sample.id);
      console.log(`  - Length: ${len.toUpperCase()}`);
      console.log(`    Headline: "${summary.headline}"`);
      console.log(`    Key Points Count: ${summary.keyPoints.length}`);
      console.log(`    Main Ideas Count: ${summary.mainIdeas.length}`);
    }

    const analysis = analyzeDocument(sample.sampleText);
    console.log(`  Readability Score: ${analysis.readabilityScore} (${analysis.readingEaseLabel})`);
    console.log(`  Detected Tone: ${analysis.sentimentTone}`);
    console.log(`  Suggestions Count: ${analysis.suggestions.length}`);
  }

  console.log('\n✓ ALL TESTS COMPLETED SUCCESSFULLY!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
