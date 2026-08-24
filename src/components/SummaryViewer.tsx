'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Download,
  Copy,
  Check,
  FileText,
  FileCode,
  Layers,
  ChevronDown,
  ChevronUp,
  Cpu,
  BookmarkCheck,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DocumentAnalysis, DocumentSummary, ExtractedDocument } from '@/types';
import { downloadTextFile, exportSummaryAsPDF, formatSummaryAsMarkdown } from '@/lib/export-utils';

interface SummaryViewerProps {
  document: ExtractedDocument;
  summary: DocumentSummary;
  analysis?: DocumentAnalysis;
}

export const SummaryViewer: React.FC<SummaryViewerProps> = ({
  document,
  summary,
  analysis,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedPointIndex, setCopiedPointIndex] = useState<number | null>(null);
  const [showFullDetailed, setShowFullDetailed] = useState(true);

  // Audio Speech Synthesis State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSupported(true);
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Handle Speech Audio Playback
  const handleToggleAudio = () => {
    if (!speechSupported) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = `${summary.headline}. Executive Summary: ${summary.executiveSummary}. Key Takeaways: ${summary.keyPoints.join('. ')}.`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = speechRate;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch (e) {
      // ignore
    }
  };

  const handleCopyMarkdown = () => {
    const md = formatSummaryAsMarkdown(document, summary, analysis);
    navigator.clipboard.writeText(md);
    setCopiedAll(true);
    triggerConfetti();
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopySinglePoint = (point: string, idx: number) => {
    navigator.clipboard.writeText(point);
    setCopiedPointIndex(idx);
    setTimeout(() => setCopiedPointIndex(null), 1500);
  };

  const handleDownloadMarkdown = () => {
    const md = formatSummaryAsMarkdown(document, summary, analysis);
    const safeName = document.fileName.replace(/\.[^/.]+$/, '');
    downloadTextFile(md, `${safeName}_Summary.md`, 'text/markdown');
    triggerConfetti();
  };

  const handleDownloadPDF = () => {
    exportSummaryAsPDF(document, summary, analysis);
    triggerConfetti();
  };

  return (
    <div className="w-full space-y-5 animate-fadeIn">
      {/* Top Banner with Headline & Actions */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/25 overflow-hidden border border-indigo-800/40">
        {/* Ambient background light spheres */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            {/* Tag Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-indigo-200 backdrop-blur-md border border-white/15 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                {summary.length.toUpperCase()} Summary
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-slate-200 border border-white/10 backdrop-blur-md">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                {summary.generatedBy === 'gemini-ai' ? 'Gemini 1.5 Flash' : 'Smart NLP Engine'}
              </span>

              {/* Audio Listen Button */}
              {speechSupported && (
                <button
                  onClick={handleToggleAudio}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border transition-all ${
                    isPlayingAudio
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 animate-pulse'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20 border-white/10'
                  }`}
                  title={isPlayingAudio ? 'Pause Speech' : 'Listen to Summary'}
                >
                  {isPlayingAudio ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Stop Listening</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-indigo-300" />
                      <span>Listen Aloud</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Headline */}
            <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {summary.headline}
            </h2>
          </div>

          {/* Export Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md border border-white/15 transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Copy formatted summary"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copied All!' : 'Copy Summary'}</span>
            </button>

            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md border border-white/15 transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Download as Markdown file"
            >
              <FileCode className="w-3.5 h-3.5 text-indigo-300" />
              <span>Markdown</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Export Formatted PDF Report"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Executive TL;DR Box */}
      {summary.executiveSummary && (
        <div className="bg-gradient-to-br from-indigo-50/90 via-purple-50/40 to-white dark:from-indigo-950/40 dark:via-purple-950/20 dark:to-slate-900/60 border border-indigo-200/80 dark:border-indigo-800/80 rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-2 mb-2.5 text-indigo-700 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider">
            <BookmarkCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Executive TL;DR</span>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
            {summary.executiveSummary}
          </p>
        </div>
      )}

      {/* Key Takeaways & Highlights */}
      {summary.keyPoints && summary.keyPoints.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Key Points & Essential Takeaways</span>
            </h3>
            <span className="text-xs text-slate-400 font-semibold">
              {summary.keyPoints.length} key points
            </span>
          </div>

          <div className="space-y-3">
            {summary.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="group relative flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30 transition-all duration-200"
              >
                {/* Number Badge */}
                <div className="flex-shrink-0 w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white text-xs font-bold flex items-center justify-center shadow-md shadow-indigo-500/20 mt-0.5">
                  {idx + 1}
                </div>

                {/* Point Text */}
                <p className="flex-1 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
                  {point}
                </p>

                {/* Copy Single Point Button */}
                <button
                  onClick={() => handleCopySinglePoint(point, idx)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-700 transition-all"
                  title="Copy this takeaway"
                >
                  {copiedPointIndex === idx ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sectional Breakdown (Main Ideas) */}
      {summary.mainIdeas && summary.mainIdeas.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <span>Sectional Breakdown & Thematic Analysis</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {summary.mainIdeas.map((idea, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {idea.title}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {idea.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Narrative Section (Collapsible) */}
      {summary.detailedSummary && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <button
            onClick={() => setShowFullDetailed(!showFullDetailed)}
            className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Full Synthesis Narrative
                </span>
                <p className="text-[11px] text-slate-400">Comprehensive structured breakdown</p>
              </div>
            </div>
            {showFullDetailed ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showFullDetailed && (
            <div className="p-6 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-3 whitespace-pre-wrap">
              {summary.detailedSummary}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
