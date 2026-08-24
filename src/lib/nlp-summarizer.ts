import { DocumentSummary, MainIdea, SummaryFormat, SummaryLength } from '@/types';

// Common English stop words
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can\'t',
  'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down',
  'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t',
  'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself',
  'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it',
  'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not',
  'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such',
  'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s',
  'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were',
  'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s',
  'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re',
  'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
]);

// Cue words that indicate summary significance
const CUE_WORDS = [
  'conclude', 'conclusion', 'summary', 'summarize', 'important', 'significant', 'result', 'findings',
  'propose', 'demonstrate', 'show', 'essential', 'crucial', 'key', 'primary', 'objective', 'goal',
  'method', 'analysis', 'impact', 'increase', 'decrease', 'future', 'recommend', 'decision'
];

interface ScoredSentence {
  text: string;
  originalIndex: number;
  score: number;
  wordCount: number;
}

export function splitIntoSentences(text: string): string[] {
  if (!text) return [];
  // Normalize whitespace
  const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  // Match sentence terminators, taking care of numbers/acronyms
  const matches = clean.match(/[^.!?\n]+[.!?]+(?:\s+|\n+|$)|[^.!?\n]+$/g);
  if (!matches) return [text.trim()];

  return matches
    .map(s => s.trim())
    .filter(s => s.length > 15 && s.split(/\s+/).length >= 3);
}

export function tokenizeWords(text: string): string[] {
  return (text.toLowerCase().match(/\b[a-z]{2,}\b/g) || [])
    .filter(w => !STOP_WORDS.has(w));
}

export function generateOfflineSummary(
  text: string,
  length: SummaryLength = 'medium',
  format: SummaryFormat = 'structured',
  documentId: string = 'doc-1'
): DocumentSummary {
  const sentences = splitIntoSentences(text);
  const totalSentences = sentences.length;

  if (totalSentences === 0) {
    return {
      id: `sum-${Date.now()}`,
      documentId,
      length,
      format,
      headline: 'Empty or Minimal Content',
      executiveSummary: 'The document does not contain sufficient text for summarization.',
      keyPoints: ['No readable text found.'],
      mainIdeas: [],
      detailedSummary: 'Please upload a document with readable text or higher resolution scan.',
      generatedBy: 'offline-nlp',
      generatedAt: new Date().toISOString(),
    };
  }

  // 1. Calculate word frequencies (Term Frequency)
  const wordFreq: Record<string, number> = {};
  let totalWords = 0;

  for (const sentence of sentences) {
    const words = tokenizeWords(sentence);
    for (const w of words) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
      totalWords++;
    }
  }

  // Max frequency for normalization
  const maxFreq = Math.max(...Object.values(wordFreq), 1);

  // 2. Score sentences
  const scoredSentences: ScoredSentence[] = sentences.map((sent, index) => {
    const words = tokenizeWords(sent);
    let score = 0;

    // Word frequency score
    for (const w of words) {
      score += (wordFreq[w] || 0) / maxFreq;
    }

    // Length normalization (favor informative sentences of 12-35 words)
    const len = words.length;
    if (len > 0) {
      score = score / Math.sqrt(len);
      if (len >= 10 && len <= 35) {
        score *= 1.25;
      }
    }

    // Position score (first few sentences and last sentence of documents/paragraphs carry high weight)
    if (index === 0) score *= 1.6;
    else if (index === 1 || index === 2) score *= 1.3;
    else if (index === totalSentences - 1) score *= 1.4;

    // Cue words bonus
    const lower = sent.toLowerCase();
    for (const cue of CUE_WORDS) {
      if (lower.includes(cue)) {
        score *= 1.2;
        break;
      }
    }

    // Numerical / statistical data bonus
    if (/\b\d+(\.\d+)?%|\$\d+|\b\d{4}\b/.test(sent)) {
      score *= 1.15;
    }

    return {
      text: sent,
      originalIndex: index,
      score,
      wordCount: len,
    };
  });

  // 3. Determine how many sentences to pick based on requested length
  let sentenceCount = 3;
  if (length === 'short') {
    sentenceCount = Math.min(Math.max(2, Math.round(totalSentences * 0.15)), 4);
  } else if (length === 'medium') {
    sentenceCount = Math.min(Math.max(4, Math.round(totalSentences * 0.3)), 8);
  } else {
    sentenceCount = Math.min(Math.max(7, Math.round(totalSentences * 0.5)), 15);
  }

  // Pick top scoring sentences
  const topSentences = [...scoredSentences]
    .sort((a, b) => b.score - a.score)
    .slice(0, sentenceCount);

  // Re-order by chronological document appearance for natural reading flow
  topSentences.sort((a, b) => a.originalIndex - b.originalIndex);

  // 4. Extract Top Keywords / Topics
  const sortedKeywords = Object.entries(wordFreq)
    .filter(([word]) => word.length > 3)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));

  // 5. Generate Headline
  const primaryTopic = sortedKeywords[0] || 'Document Overview';
  const secondaryTopic = sortedKeywords[1] ? `& ${sortedKeywords[1]}` : 'Summary';
  const headline = `${primaryTopic} ${secondaryTopic} - Executive Brief`;

  // 6. Generate Key Points
  const keyPointsCount = length === 'short' ? 3 : length === 'medium' ? 5 : 7;
  const keyPoints = [...scoredSentences]
    .sort((a, b) => b.score - a.score)
    .slice(0, keyPointsCount)
    .map(s => s.text.replace(/^[•\-\*\d\.\s]+/, '').trim());

  // 7. Group into Main Ideas with Titles
  const mainIdeas: MainIdea[] = [];
  const chunkFactor = Math.max(1, Math.floor(topSentences.length / 3));

  for (let i = 0; i < topSentences.length; i += chunkFactor) {
    const chunk = topSentences.slice(i, i + chunkFactor);
    if (chunk.length === 0) continue;

    const chunkWords = tokenizeWords(chunk.map(c => c.text).join(' '));
    const chunkWordFreq: Record<string, number> = {};
    for (const w of chunkWords) chunkWordFreq[w] = (chunkWordFreq[w] || 0) + 1;
    const topWord = Object.entries(chunkWordFreq).sort(([, a], [, b]) => b - a)[0]?.[0] || 'Key Topic';

    let sectionTitle = `Focus Area: ${topWord.charAt(0).toUpperCase() + topWord.slice(1)}`;
    if (i === 0) sectionTitle = '1. Background & Primary Objectives';
    else if (i + chunkFactor >= topSentences.length) sectionTitle = '3. Outcomes & Key Implications';
    else sectionTitle = `2. Core Insights & Developments (${topWord.toUpperCase()})`;

    mainIdeas.push({
      title: sectionTitle,
      description: chunk.map(c => c.text).join(' '),
    });
  }

  // 8. Executive summary & detailed text
  const executiveSummary = topSentences.slice(0, 2).map(s => s.text).join(' ');
  const detailedSummary = topSentences.map(s => s.text).join('\n\n');

  return {
    id: `sum-${Date.now()}`,
    documentId,
    length,
    format,
    headline,
    executiveSummary,
    keyPoints,
    mainIdeas,
    detailedSummary,
    generatedBy: 'offline-nlp',
    generatedAt: new Date().toISOString(),
  };
}
