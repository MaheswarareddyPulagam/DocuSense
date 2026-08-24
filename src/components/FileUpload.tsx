'use client';

import React, { useRef, useState } from 'react';

import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  AlertCircle,
  Zap,
  Lock,
  Sparkles,
} from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  disabled = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndHandleFile = (file: File) => {
    setErrorMessage(null);

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage(
        'File size exceeds 25MB. Please choose a smaller document.'
      );
      return;
    }

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    const isImage =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|bmp|tiff)$/i.test(file.name);

    if (!isPdf && !isImage) {
      setErrorMessage(
        'Unsupported format. Please upload a PDF, PNG, JPG, WEBP, BMP or TIFF file.'
      );
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const file = e.dataTransfer.files?.[0];

    if (file) {
      validateAndHandleFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleFileInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (file) {
      validateAndHandleFile(file);
    }

    e.target.value = '';
  };

  return (
    <div className="w-full">

      {/* PREMIUM UPLOAD FRAME */}
      <div className="gradient-border-wrapper">

        <div
          data-dragging={isDragOver}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() =>
            !disabled && fileInputRef.current?.click()
          }
          className={`upload-zone dot-grid group relative cursor-pointer rounded-[23px] border bg-white/95 px-6 py-10 text-center dark:bg-slate-950/95 sm:px-10 sm:py-12 ${
            isDragOver
              ? 'scale-[1.01] border-indigo-400 shadow-2xl shadow-indigo-500/20'
              : 'border-slate-200/80 dark:border-slate-800'
          } ${
            disabled
              ? 'pointer-events-none cursor-not-allowed opacity-60'
              : ''
          }`}
        >

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/png,image/jpeg,image/jpg,image/webp,image/bmp,image/tiff"
            onChange={handleFileInputChange}
            disabled={disabled}
            className="hidden"
          />

          {/* BACKGROUND GLOW */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/[0.04] via-purple-500/[0.04] to-violet-500/[0.05] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">

            {/* ICON */}
            <div className="relative mb-6">

              <div className="animate-float flex h-20 w-20 items-center justify-center rounded-[22px] border border-indigo-200 bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-100 text-indigo-600 shadow-xl shadow-indigo-500/10 dark:border-indigo-800 dark:from-indigo-950 dark:via-purple-950 dark:to-violet-950 dark:text-indigo-400">
                <UploadCloud className="h-9 w-9" />
              </div>

              {/* FILE BADGES */}
              <div className="absolute -bottom-2 -right-5 flex gap-1.5">
                <span className="rounded-lg bg-rose-500 p-1.5 text-white shadow-lg shadow-rose-500/25">
                  <FileText className="h-3.5 w-3.5" />
                </span>

                <span className="rounded-lg bg-purple-600 p-1.5 text-white shadow-lg shadow-purple-600/25">
                  <ImageIcon className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>

            {/* LABEL */}
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles className="h-3 w-3" />
              AI Document Analysis
            </div>

            {/* TITLE */}
            <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {isDragOver
                ? 'Drop your document here'
                : 'Turn a document into insights'}
            </h3>

            {/* DESCRIPTION */}
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Drag & drop your file here, or{' '}
              <span className="font-bold text-indigo-600 underline underline-offset-4 dark:text-indigo-400">
                browse from your device
              </span>
            </p>

            {/* FORMATS */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">

              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[10px] font-bold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                <FileText className="h-3 w-3" />
                PDF
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-[10px] font-bold text-purple-700 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-300">
                <ImageIcon className="h-3 w-3" />
                Images + OCR
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <Zap className="h-3 w-3 text-amber-500" />
                Max 25MB
              </span>
            </div>

            {/* TRUST */}
            <div className="mt-6 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <Lock className="h-3 w-3" />
              Your document stays in your session
            </div>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {errorMessage && (
        <div className="animate-fadeIn mt-3 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};