'use client';

import React from 'react';

import {
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  ArrowUpRight,
  Zap,
} from 'lucide-react';

import { SAMPLE_DOCUMENTS } from '@/lib/samples';

interface SamplePickerProps {
  onSelectSample: (sampleId: string) => void;
  disabled?: boolean;
}

export const SamplePicker: React.FC<SamplePickerProps> = ({
  onSelectSample,
  disabled = false,
}) => {
  const getStyle = (id: string) => {
    switch (id) {
      case 'sample-financial':
        return {
          icon: <FileSpreadsheet className="h-5 w-5" />,
          color: 'text-emerald-500',
          bg: 'bg-emerald-500/10',
          border: 'hover:border-emerald-400/70',
          badge:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300',
        };

      case 'sample-scanned':
        return {
          icon: <ImageIcon className="h-5 w-5" />,
          color: 'text-purple-500',
          bg: 'bg-purple-500/10',
          border: 'hover:border-purple-400/70',
          badge:
            'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-300',
        };

      default:
        return {
          icon: <FileText className="h-5 w-5" />,
          color: 'text-indigo-500',
          bg: 'bg-indigo-500/10',
          border: 'hover:border-indigo-400/70',
          badge:
            'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300',
        };
    }
  };

  return (
    <section className="w-full">

      {/* SECTION HEADER */}
      <div className="mb-4 flex items-center justify-between">

        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-500/10 p-1.5 text-indigo-500">
              <Zap className="h-3.5 w-3.5" />
            </div>

            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              Explore with a sample
            </h3>
          </div>

          <p className="mt-1 pl-8 text-[11px] text-slate-400">
            Try DocuSense without uploading your own document.
          </p>
        </div>

        <span className="hidden text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:block">
          1-click demo
        </span>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SAMPLE_DOCUMENTS.map((sample) => {
          const style = getStyle(sample.id);

          return (
            <button
              key={sample.id}
              disabled={disabled}
              onClick={() => onSelectSample(sample.id)}
              className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/75 p-4 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/70 ${style.border} disabled:cursor-not-allowed disabled:opacity-50`}
            >

              {/* TOP */}
              <div className="mb-4 flex items-start justify-between">

                <div
                  className={`rounded-xl border border-slate-200/50 p-2.5 ${style.bg} ${style.color} transition-transform duration-300 group-hover:scale-110 dark:border-slate-800`}
                >
                  {style.icon}
                </div>

                <span
                  className={`rounded-full border px-2 py-1 text-[8px] font-extrabold uppercase tracking-wider ${style.badge}`}
                >
                  Sample
                </span>
              </div>

              {/* TITLE */}
              <h4 className="line-clamp-2 text-sm font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                {sample.title}
              </h4>

              {/* DESCRIPTION */}
              <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {sample.description}
              </p>

              {/* FOOTER */}
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">

                <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                  {sample.type === 'pdf'
                    ? 'PDF Document'
                    : 'OCR Image'}
                </span>

                <span className="flex items-center gap-1 text-[10px] font-extrabold text-indigo-500 transition-transform group-hover:translate-x-1">
                  Try it
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>

              {/* HOVER GLOW */}
              <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </button>
          );
        })}
      </div>
    </section>
  );
};