import { DocumentAnalysis, ImprovementSuggestion } from '@/types';
import { splitIntoSentences } from './nlp-summarizer';

function countSyllablesInWord(word: string): number {
  word = word.toLowerCase().trim();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]|ed|es|e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export function analyzeDocument(text: string): DocumentAnalysis {
  const sentences = splitIntoSentences(text);
  const words = text.match(/\b[a-zA-Z0-9'-]+\b/g) || [];
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);

  if (wordCount === 0) {
    return {
      readabilityScore: 0,
      readingEaseLabel: 'N/A',
      estimatedReadingTimeMinutes: 0,
      sentimentTone: 'Neutral',
      suggestions: [],
      strengths: ['No content detected.'],
      weaknesses: ['Document is empty.'],
    };
  }

  // 1. Calculate Syllables
  let totalSyllables = 0;
  let complexWordsCount = 0;
  for (const w of words) {
    const syl = countSyllablesInWord(w);
    totalSyllables += syl;
    if (syl >= 3) complexWordsCount++;
  }

  // 2. Flesch Reading Ease Formula: 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = totalSyllables / wordCount;
  let fleschScore = Math.round(206.835 - (1.015 * wordsPerSentence) - (84.6 * syllablesPerWord));
  fleschScore = Math.max(0, Math.min(100, fleschScore));

  let readingEaseLabel = 'Standard (Plain English)';
  if (fleschScore >= 80) readingEaseLabel = 'Very Easy (General Audience)';
  else if (fleschScore >= 60) readingEaseLabel = 'Standard (Plain English)';
  else if (fleschScore >= 45) readingEaseLabel = 'Moderate / Professional';
  else if (fleschScore >= 30) readingEaseLabel = 'Fairly Difficult (College Level)';
  else readingEaseLabel = 'Complex / Technical Academic';

  // 3. Estimated Reading Time (200 wpm)
  const estimatedReadingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // 4. Tone Detection
  let tone = 'Professional / Informational';
  const lowerText = text.toLowerCase();
  const technicalTerms = (lowerText.match(/\b(algorithm|framework|protocol|parameters|api|architecture|methodology|database|infrastructure|coefficient|variance)\b/g) || []).length;
  const formalTerms = (lowerText.match(/\b(therefore|furthermore|pursuant|consequently|accordance|herein|notwithstanding|whereas)\b/g) || []).length;
  const conversationalTerms = (lowerText.match(/\b(i think|you know|awesome|great|hey|let's|actually|pretty much|cool)\b/g) || []).length;

  if (technicalTerms > 4) {
    tone = 'Technical / Engineering';
  } else if (formalTerms > 3) {
    tone = 'Formal & Legalistic';
  } else if (conversationalTerms > 3) {
    tone = 'Conversational / Casual';
  } else {
    tone = 'Executive / Business';
  }

  // 5. Generate Actionable Improvement Suggestions
  const suggestions: ImprovementSuggestion[] = [];
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  // Check 1: Sentence Length
  const longSentences = sentences.filter(s => s.split(/\s+/).length > 30);
  if (longSentences.length > 0) {
    suggestions.push({
      id: 'sug-1',
      category: 'Clarity & Readability',
      severity: longSentences.length > 3 ? 'high' : 'medium',
      title: `${longSentences.length} Long or Run-on Sentence(s) Detected`,
      description: 'Sentences exceeding 30 words increase cognitive strain for readers and reduce comprehension.',
      actionableTip: 'Break complex compound clauses into 2-3 shorter, punchier declarative statements.',
    });
    weaknesses.push(`${longSentences.length} sentences exceed 30 words in length.`);
  } else {
    strengths.push('Concise sentence structures maintain good reading rhythm.');
  }

  // Check 2: Complex Vocabulary / Jargon Density
  const complexWordRatio = (complexWordsCount / wordCount) * 100;
  if (complexWordRatio > 25) {
    suggestions.push({
      id: 'sug-2',
      category: 'Tone & Style',
      severity: 'medium',
      title: 'High Jargon & Multi-Syllable Word Density',
      description: `${complexWordRatio.toFixed(1)}% of words contain 3 or more syllables, which may limit general accessibility.`,
      actionableTip: 'Replace bureaucratic or overly academic phrasing with direct, active verbs where appropriate.',
    });
    weaknesses.push('High density of specialized vocabulary may require prior domain knowledge.');
  } else {
    strengths.push('Accessible vocabulary suitable for a broad stakeholder audience.');
  }

  // Check 3: Passive Voice & Clarity
  const passiveMatches = text.match(/\b(is|are|was|were|been|being)\s+([a-z]{3,}(?:ed|en|t))\b/gi) || [];
  if (passiveMatches.length > 4) {
    suggestions.push({
      id: 'sug-3',
      category: 'Tone & Style',
      severity: 'low',
      title: 'Frequent Passive Voice Usage',
      description: `Identified ${passiveMatches.length} passive constructions (e.g., "${passiveMatches.slice(0, 2).join('", "')}").`,
      actionableTip: 'Rephrase to active voice (e.g., "The team implemented X" instead of "X was implemented by the team") to drive accountability.',
    });
  } else {
    strengths.push('Strong active voice throughout the document.');
  }

  // Check 4: Structure & Actionability
  const hasActionItems = /\b(action items?|next steps?|todos?|timeline|deadlines?|deliverables?)\b/i.test(text);
  if (!hasActionItems && wordCount > 200) {
    suggestions.push({
      id: 'sug-4',
      category: 'Completeness',
      severity: 'medium',
      title: 'Missing Clear Next Steps or Action Items',
      description: 'The document outlines information but lacks an explicit next steps, ownership, or deliverables section.',
      actionableTip: 'Add a bulleted "Next Steps & Action Items" table with target dates and responsible owners.',
    });
    weaknesses.push('Lacks concrete deliverables or timeline for follow-through.');
  } else if (hasActionItems) {
    strengths.push('Clearly defines action items or operational next steps.');
  }

  // Check 5: Formatting & Visual Hierarchy
  const bulletCount = (text.match(/^[•\-\*\d\.]+\s+/gm) || []).length;
  if (bulletCount === 0 && wordCount > 250) {
    suggestions.push({
      id: 'sug-5',
      category: 'Structure & Flow',
      severity: 'low',
      title: 'Heavy Wall-of-Text Blocks',
      description: 'The document relies heavily on unbroken paragraphs without bulleted lists or subheadings.',
      actionableTip: 'Convert dense lists and enumerations into bulleted highlight cards or numbered stages.',
    });
  } else {
    strengths.push('Effective use of structural formatting and itemization.');
  }

  return {
    readabilityScore: fleschScore,
    readingEaseLabel,
    estimatedReadingTimeMinutes,
    sentimentTone: tone,
    suggestions,
    strengths: strengths.length > 0 ? strengths : ['Structured content present.'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['Minor stylistic enhancements possible.'],
  };
}
