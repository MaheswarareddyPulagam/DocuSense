'use client';

import React from 'react';
import { Sliders, Zap, AlignJustify, ListFilter, Sparkles, RefreshCw, LucideIcon } from 'lucide-react';
import { SummaryFormat, SummaryLength } from '@/types';

interface SummaryOptionsProps {
  selectedLength: SummaryLength;
  onChangeLength: (length: SummaryLength) => void;
  selectedFormat: SummaryFormat;
  onChangeFormat: (format: SummaryFormat) => void;
  onGenerateSummary: () => void;
  isLoading: boolean;
}

export const SummaryOptions: React.FC<SummaryOptionsProps> = ({
  selectedLength,
  onChangeLength,
  selectedFormat,
  onChangeFormat,
  onGenerateSummary,
  isLoading,
}) => {
  const lengthOptions: { id: SummaryLength; title: string; desc: string; words: string; icon: LucideIcon }[] = [
    {
      id: 'short',
      title: 'Short TL;DR',
      desc: '3-4 punchy key bullets',
      words: '~100 words',
      icon: Zap,
    },
    {
      id: 'medium',
      title: 'Medium Overview',
      desc: 'Balanced context & takeaways',
      words: '~250 words',
      icon: ListFilter,
    },
    {
      id: 'long',
      title: 'Long & Detailed',
      desc: 'Deep comprehensive synthesis',
      words: '~500 words',
      icon: AlignJustify,
    },
  ];

  return (
    <div className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Summary Depth & Configuration
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select length profile for dynamic AI synthesis
            </p>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={onGenerateSummary}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing Document...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Re-Synthesize Summary</span>
            </>
          )}
        </button>
      </div>

      {/* Length selector grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
        {lengthOptions.map((opt) => {
          const Icon = opt.icon;
          const isSelected = selectedLength === opt.id;

          return (
            <button
              key={opt.id}
              onClick={() => onChangeLength(opt.id)}
              disabled={isLoading}
              className={`group relative flex items-start gap-3.5 p-4 rounded-2xl border text-left transition-all duration-200 ${
                isSelected
                  ? 'border-indigo-600 dark:border-indigo-500 bg-gradient-to-br from-indigo-50/90 to-purple-50/50 dark:from-indigo-950/60 dark:to-purple-950/30 text-indigo-950 dark:text-indigo-100 shadow-md shadow-indigo-500/10 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/60'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl transition-colors ${
                  isSelected
                    ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
                    : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">{opt.title}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-indigo-200/70 dark:bg-indigo-900/80 text-indigo-800 dark:text-indigo-200'
                        : 'bg-slate-200/70 dark:bg-slate-700/70 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {opt.words}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {opt.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
