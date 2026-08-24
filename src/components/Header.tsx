"use client";

import React from "react";

export default function Header() {
  return (
    <header className="relative z-40 border-b border-white/[0.08] bg-[#020617]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-6 sm:px-8">

        {/* =========================================================
            LOGO
        ========================================================= */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 shadow-[0_0_25px_rgba(124,58,237,0.5)]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M12 3v18" />
              <path d="M3 12h18" />
              <path d="M5 5l14 14" />
              <path d="M19 5L5 19" />
            </svg>

            {/* Online indicator */}
            <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#020617] bg-emerald-400" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold tracking-tight text-white">
                DocuSense
              </span>

              <span className="rounded-md border border-violet-500/40 bg-violet-500/10 px-1.5 py-0.5 text-[8px] font-bold text-violet-300">
                AI
              </span>
            </div>

            <p className="text-[9px] text-slate-500">
              Document Intelligence Workspace
            </p>
          </div>
        </div>

        {/* =========================================================
            NAVIGATION
        ========================================================= */}
        <nav className="hidden items-center gap-7 lg:flex">
          {[
            ["Upload", true],
            ["Extract", false],
            ["AI Summary", false],
            ["Insights & Export", false],
          ].map(([label, active]) => (
            <button
              key={label as string}
              type="button"
              className={`relative flex items-center gap-2 px-1 py-6 text-[13px] font-medium transition ${
                active
                  ? "text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active ? "bg-cyan-400" : "bg-slate-600"
                }`}
              />

              {label as string}

              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-violet-500 shadow-[0_0_12px_rgba(59,130,246,0.8)]" />
              )}
            </button>
          ))}
        </nav>

        {/* =========================================================
            RIGHT SIDE
        ========================================================= */}
        <div className="flex items-center gap-2">

          {/* AI WORKSPACE */}
          <div className="hidden h-10 items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] px-3 sm:flex">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/10">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-cyan-300"
              >
                <path d="M12 3v18" />
                <path d="M3 12h18" />
                <path d="M5 5l14 14" />
                <path d="M19 5L5 19" />
              </svg>
            </span>

            <div className="leading-none">
              <div className="text-[9px] font-medium uppercase tracking-wider text-slate-500">
                Workspace
              </div>

              <div className="mt-1 text-[11px] font-semibold text-white">
                AI Ready
              </div>
            </div>
          </div>

          {/* HISTORY */}
          <div className="hidden h-10 items-center rounded-xl border border-violet-500/30 bg-violet-500/[0.07] px-4 sm:flex">
            <span className="text-[11px] font-semibold text-white">
              History
            </span>

            <span className="ml-2 rounded-full bg-violet-600 px-1.5 py-0.5 text-[8px] font-bold text-white">
              12
            </span>
          </div>

          {/* APPEARANCE */}
          <button
            type="button"
            aria-label="Toggle appearance"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M4.93 4.93l1.41 1.41" />
              <path d="M17.66 17.66l1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="M4.93 19.07l1.41-1.41" />
              <path d="M17.66 6.34l1.41-1.41" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}