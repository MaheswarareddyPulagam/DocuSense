'use client';

import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  Search,
  Download,
  FileText,
  Sparkles,
  Type,
  X,
  AlignLeft,
} from 'lucide-react';
import { downloadTextFile } from '@/lib/export-utils';

interface TextExtractorProps {
  text: string;
  fileName: string;
  isExtracting?: boolean;
  ocrProgress?: { status: string; progress: number };
}

export const TextExtractor: React.FC<TextExtractorProps> = ({
  text,
  fileName,
  isExtracting = false,
  ocrProgress,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('sm');
  const [showLineNumbers, setShowLineNumbers] = useState(true);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadTextFile(text, `${fileName.replace(/\.[^/.]+$/, '')}_extracted.txt`);
  };

  // Lines calculation
  const lines = useMemo(() => {
    return text.split('\n');
  }, [text]);

  // Match counter
  const matchCount = useMemo(() => {
    if (!searchTerm.trim()) return 0;
    try {
      const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matches = text.match(new RegExp(escaped, 'gi'));
      return matches ? matches.length : 0;
    } catch {
      return 0;
    }
  }, [text, searchTerm]);

  // Highlight search term inside text
  const renderHighlightedLine = (line: string) => {
    if (!searchTerm.trim()) return line;

    try {
      const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      const parts = line.split(regex);

      return parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-amber-300 dark:bg-amber-500/80 text-slate-900 dark:text-white px-0.5 rounded font-bold"
          >
            {part}
          </mark>
        ) : (
          part
        )
      );
    } catch {
      return line;
    }
  };

  const fontSizeClass =
    fontSize === 'sm' ? 'text-xs leading-relaxed' : fontSize === 'base' ? 'text-sm leading-relaxed' : 'text-base leading-relaxed';

  return (
    <div className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm animate-fadeIn">
      {/* Top Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 bg-slate-50/60 dark:bg-slate-900/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <AlignLeft className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Raw Extracted Document Text
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lines.length} lines • {text.split(/\s+/).filter(Boolean).length} words
            </p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Search match badge */}
          {searchTerm && (
            <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              {matchCount} match{matchCount === 1 ? '' : 'es'}
            </span>
          )}

          {/* Font size toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
            <button
              onClick={() => setFontSize('sm')}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                fontSize === 'sm' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Small text size"
            >
              A-
            </button>
            <button
              onClick={() => setFontSize('base')}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                fontSize === 'base' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Normal text size"
            >
              A
            </button>
            <button
              onClick={() => setFontSize('lg')}
              className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                fontSize === 'lg' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Large text size"
            >
              A+
            </button>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
            title="Copy Extracted Text"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
            title="Download text file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* Progress if currently extracting OCR */}
      {isExtracting && ocrProgress && (
        <div className="p-4 bg-indigo-50/80 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-indigo-900">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1.5">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              OCR Engine: {ocrProgress.status}
            </span>
            <span>{Math.round(ocrProgress.progress * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-indigo-100 dark:bg-indigo-900/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.round(ocrProgress.progress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Content Viewer with Line Numbers */}
      <div className={`p-4 sm:p-6 max-h-[440px] overflow-y-auto font-mono ${fontSizeClass} text-slate-800 dark:text-slate-200 selection:bg-indigo-500 selection:text-white`}>
        {lines.map((line, idx) => (
          <div key={idx} className="flex items-start hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 rounded py-0.5">
            {showLineNumbers && (
              <span className="w-10 pr-3 text-right text-slate-300 dark:text-slate-600 select-none flex-shrink-0 text-[11px]">
                {idx + 1}
              </span>
            )}
            <span className="flex-1 whitespace-pre-wrap">{renderHighlightedLine(line)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
