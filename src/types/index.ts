export type SummaryLength = 'short' | 'medium' | 'long';
export type SummaryFormat = 'bullets' | 'structured' | 'executive';
export type DocumentFileType = 'pdf' | 'image' | 'text';

export interface ExtractedDocument {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  category: DocumentFileType;
  previewUrl?: string;
  extractedText: string;
  pageCount?: number;
  nativeTextPages?: number[];
  ocrPages?: number[];
  wordCount: number;
  charCount: number;
  uploadedAt: string;
  source: 'upload' | 'sample';
}

export interface MainIdea {
  title: string;
  description: string;
}

export interface DocumentSummary {
  id: string;
  documentId: string;
  length: SummaryLength;
  format: SummaryFormat;
  headline: string;
  executiveSummary: string;
  keyPoints: string[];
  mainIdeas: MainIdea[];
  detailedSummary: string;
  generatedBy: 'gemini-ai' | 'offline-nlp';
  generatedAt: string;
}

export interface ImprovementSuggestion {
  id: string;
  category: 'Clarity & Readability' | 'Structure & Flow' | 'Tone & Style' | 'Completeness';
  severity: 'high' | 'medium' | 'low' | 'positive';
  title: string;
  description: string;
  actionableTip: string;
}

export interface DocumentAnalysis {
  readabilityScore: number; // 0-100 (Flesch-Kincaid Reading Ease approx)
  readingEaseLabel: string; // e.g. "Standard (Plain English)", "Technical / Advanced"
  estimatedReadingTimeMinutes: number;
  sentimentTone: string; // "Formal / Professional", "Technical", "Academic", "Conversational"
  suggestions: ImprovementSuggestion[];
  strengths: string[];
  weaknesses: string[];
}

export interface ProcessingState {
  status: 'idle' | 'uploading' | 'extracting' | 'summarizing' | 'completed' | 'error';
  progress: number; // 0 to 100
  message: string;
  error?: string;
}

export interface SampleDocumentItem {
  id: string;
  title: string;
  description: string;
  type: DocumentFileType;
  fileName: string;
  filePath: string;
  badge: string;
  iconName: 'file-text' | 'image' | 'file-spreadsheet' | 'scroll';
}
