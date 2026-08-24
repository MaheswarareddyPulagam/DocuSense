'use client';

import React, { useState } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Info,
  TrendingUp,
  Award,
  Sparkles,
  Copy,
  Check,
  Zap,
  Gauge,
  BookOpen,
} from 'lucide-react';
import { DocumentAnalysis } from '@/types';

interface ImprovementSuggestionsProps {
  analysis: DocumentAnalysis;
}

export const ImprovementSuggestions: React.FC<ImprovementSuggestionsProps> = ({ analysis }) => {
  const [copiedTipId, setCopiedTipId] = useState<string | null>(null);

  const handleCopyTip = (id: string, tip: string) => {
    navigator.clipboard.writeText(tip);
    setCopiedTipId(id);
    setTimeout(() => setCopiedTipId(null), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return { stroke: '#10b981', text: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/40' };
    if (score >= 50) return { stroke: '#6366f1', text: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/40' };
    if (score >= 35) return { stroke: '#f59e0b', text: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/40' };
    return { stroke: '#f43f5e', text: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/40' };
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            Medium Priority
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Best Practice
          </span>
        );
    }
  };

  const scoreTheme = getScoreColor(analysis.readabilityScore);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (analysis.readabilityScore / 100) * circumference;

  return (
    <div className="w-full space-y-5 animate-fadeIn">
      {/* Top Metrics Row with Circular Gauge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Readability Radial Gauge Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 flex items-center gap-5 shadow-sm">
          {/* Radial SVG Gauge */}
          <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke={scoreTheme.stroke}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
                {analysis.readabilityScore}
              </span>
              <span className="text-[9px] uppercase font-bold text-slate-400">/ 100</span>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <Gauge className="w-3 h-3" />
              <span>Readability Index</span>
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
              {analysis.readingEaseLabel}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Flesch-Kincaid formula
            </p>
          </div>
        </div>

        {/* Detected Tone Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 shadow-sm flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Detected Tone
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
              {analysis.sentimentTone}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Lexical pattern analysis
            </p>
          </div>
        </div>

        {/* Estimated Reading Time Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/80 text-emerald-600 dark:text-emerald-400 shadow-sm flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Estimated Reading Time
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
              ~{analysis.estimatedReadingTimeMinutes} Minute(s)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Based on standard 200 WPM pace
            </p>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Split Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Document Strengths
            </h3>
          </div>
          <ul className="space-y-2.5">
            {analysis.strengths.map((str, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0 shadow-sm shadow-emerald-500/50" />
                <span className="leading-relaxed">{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas for Improvement */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3.5">
            <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Key Areas for Refinement
            </h3>
          </div>
          <ul className="space-y-2.5">
            {analysis.weaknesses.map((weak, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 flex-shrink-0 shadow-sm shadow-amber-500/50" />
                <span className="leading-relaxed">{weak}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actionable Recommendations List */}
      {analysis.suggestions && analysis.suggestions.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Actionable Writing & Structural Suggestions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Targeted recommendations to maximize clarity and audience impact
                </p>
              </div>
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800">
              {analysis.suggestions.length} Recommendations
            </span>
          </div>

          <div className="space-y-3.5 pt-2">
            {analysis.suggestions.map((sug) => (
              <div
                key={sug.id}
                className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-100/80 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      {sug.category}
                    </span>
                    {getSeverityBadge(sug.severity)}
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {sug.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {sug.description}
                  </p>
                </div>

                {/* Actionable Tip Card */}
                {sug.actionableTip && (
                  <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-50/90 to-purple-50/70 dark:from-indigo-950/60 dark:to-purple-950/40 border border-indigo-200/80 dark:border-indigo-800/80 flex items-start justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5 text-indigo-950 dark:text-indigo-200">
                      <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold text-indigo-700 dark:text-indigo-300">Action Tip: </strong>
                        <span className="leading-relaxed">{sug.actionableTip}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopyTip(sug.id, sug.actionableTip)}
                      className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 transition-all flex-shrink-0 shadow-sm"
                      title="Copy suggestion"
                    >
                      {copiedTipId === sug.id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
