'use client';

import React from 'react';
import { UploadCloud, FileSearch, Sparkles, CheckCircle2 } from 'lucide-react';
import { ProcessingState } from '@/types';

interface StepIndicatorProps {
  hasDocument: boolean;
  processingState: ProcessingState;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ hasDocument, processingState }) => {
  const isExtracting = processingState.status === 'extracting';
  const isSummarizing = processingState.status === 'summarizing';
  const isCompleted = processingState.status === 'completed' || (hasDocument && !isExtracting && !isSummarizing);

  const steps = [
    {
      id: 1,
      name: 'Upload',
      icon: UploadCloud,
      status: hasDocument ? 'completed' : 'current',
    },
    {
      id: 2,
      name: 'Text & OCR',
      icon: FileSearch,
      status: isExtracting ? 'current' : hasDocument ? 'completed' : 'upcoming',
    },
    {
      id: 3,
      name: 'AI Summary',
      icon: Sparkles,
      status: isSummarizing ? 'current' : isCompleted ? 'completed' : 'upcoming',
    },
    {
      id: 4,
      name: 'Insights & Export',
      icon: CheckCircle2,
      status: isCompleted ? 'completed' : 'upcoming',
    },
  ];

  return (
    <div className="w-full py-2">
      <div className="max-w-2xl mx-auto flex items-center justify-between relative">
        {/* Connecting line */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200 dark:bg-slate-800 -z-0" />
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500 -z-0"
          style={{
            width: isCompleted
              ? 'calc(100% - 3rem)'
              : isSummarizing
              ? '66%'
              : isExtracting
              ? '33%'
              : '0%',
          }}
        />

        {steps.map((step) => {
          const Icon = step.icon;
          const isDone = step.status === 'completed';
          const isCurrent = step.status === 'current';

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isDone
                    ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-500/20'
                    : isCurrent
                    ? 'bg-white dark:bg-slate-900 border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 shadow-lg shadow-indigo-500/30 scale-110'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                }`}
              >
                <Icon className={`w-4 h-4 ${isCurrent ? 'animate-bounce-subtle' : ''}`} />
              </div>
              <span
                className={`text-[10px] font-semibold mt-1.5 transition-colors ${
                  isCurrent
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : isDone
                    ? 'text-slate-800 dark:text-slate-200'
                    : 'text-slate-400 dark:text-slate-600'
                }`}
              >
                {step.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
