'use client';

import React from 'react';
import {
  FileText,
  Image as ImageIcon,
  RotateCcw,
  Clock,
  AlignLeft,
  Hash,
  Layers,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { ExtractedDocument } from '@/types';

interface DocumentPreviewProps {
  document: ExtractedDocument;
  onReset: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document, onReset }) => {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const estimatedReadingTime = Math.max(1, Math.ceil(document.wordCount / 200));

  return (
    <div className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Document identity */}
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-500/10 via-purple-500/15 to-indigo-500/20 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 flex-shrink-0 shadow-sm">
            {document.category === 'pdf' ? (
              <FileText className="w-7 h-7 text-rose-500" />
            ) : (
              <ImageIcon className="w-7 h-7 text-purple-500" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white line-clamp-1 max-w-lg tracking-tight">
                {document.fileName}
              </h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                {document.category === 'pdf' ? 'PDF Doc' : 'Scanned Image OCR'}
              </span>
              {document.source === 'sample' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  <Sparkles className="w-3 h-3" />
                  Preloaded Sample
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span>{formatFileSize(document.fileSize)}</span>
              <span>•</span>
              <span>Uploaded {new Date(document.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </p>
          </div>
        </div>

        {/* Change file action */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Upload another document"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Change File</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-indigo-100/80 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <AlignLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Total Words</div>
            <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200">
              {document.wordCount.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-emerald-100/80 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <Hash className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Characters</div>
            <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200">
              {document.charCount.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-amber-100/80 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Read Time</div>
            <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200">
              ~{estimatedReadingTime} min
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-purple-100/80 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Pages / Format</div>
            <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200">
              {document.pageCount ? `${document.pageCount} Page(s)` : document.category.toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
