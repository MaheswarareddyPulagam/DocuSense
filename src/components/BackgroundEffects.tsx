"use client";

import React from "react";

export default function BackgroundEffects() {
  const particles = Array.from({ length: 110 }, (_, i) => ({
    id: i,
    left: `${(i * 37.17) % 100}%`,
    top: `${(i * 61.31) % 100}%`,
    size: i % 11 === 0 ? 3 : i % 4 === 0 ? 2 : 1,
    delay: `${(i % 15) * 0.3}s`,
    opacity: i % 5 === 0 ? 0.85 : i % 3 === 0 ? 0.6 : 0.4,
  }));

  const waveOffsets = [-42, -30, -18, -6, 6, 18, 30, 42];

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010613]">

      {/* =====================================================
          BASE ATMOSPHERE
      ===================================================== */}

      <div
        className="
          absolute inset-0
          bg-[radial-gradient(circle_at_50%_38%,rgba(45,65,160,0.38),transparent_45%),radial-gradient(circle_at_5%_50%,rgba(0,150,255,0.18),transparent_34%),radial-gradient(circle_at_95%_48%,rgba(180,45,255,0.20),transparent_36%),linear-gradient(180deg,#020617_0%,#02091d_48%,#01040d_100%)]
        "
      />

      {/* =====================================================
          LARGE CENTRAL AI GLOW
      ===================================================== */}

      <div
        className="
          absolute
          left-1/2
          top-[24%]
          h-[650px]
          w-[1100px]
          -translate-x-1/2
          rounded-full
          bg-blue-600/[0.07]
          blur-[140px]
          animate-[pulse_8s_ease-in-out_infinite]
        "
      />

      {/* =====================================================
          LEFT ENERGY FIELD
      ===================================================== */}

      <div
        className="
          absolute
          -left-[300px]
          top-[28%]
          h-[650px]
          w-[800px]
          rounded-full
          bg-cyan-500/[0.13]
          blur-[140px]
          animate-[pulse_7s_ease-in-out_infinite]
        "
      />

      {/* =====================================================
          RIGHT ENERGY FIELD
      ===================================================== */}

      <div
        className="
          absolute
          -right-[300px]
          top-[27%]
          h-[680px]
          w-[850px]
          rounded-full
          bg-fuchsia-600/[0.14]
          blur-[150px]
          animate-[pulse_9s_ease-in-out_infinite]
        "
      />

      {/* =====================================================
          PARTICLES
      ===================================================== */}

      <div className="absolute inset-0">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="
              absolute
              rounded-full
              bg-white
              shadow-[0_0_10px_rgba(100,190,255,0.95)]
              animate-pulse
            "
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              animationDelay: particle.delay,
              animationDuration: `${2 + (particle.id % 6)}s`,
            }}
          />
        ))}
      </div>

      {/* =====================================================
          MAIN DYNAMIC WAVE FIELD
      ===================================================== */}

      <div
        className="
          absolute
          left-[-12%]
          right-[-12%]
          top-[12%]
          h-[600px]
          opacity-100
          animate-[waveDrift_18s_ease-in-out_infinite]
        "
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1600 600"
          preserveAspectRatio="none"
        >
          <defs>

            {/* MAIN BLUE → PURPLE → PINK */}

            <linearGradient
              id="waveBlue"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#008cff"
                stopOpacity="0"
              />

              <stop
                offset="12%"
                stopColor="#00c6ff"
                stopOpacity="0.75"
              />

              <stop
                offset="32%"
                stopColor="#168cff"
                stopOpacity="1"
              />

              <stop
                offset="52%"
                stopColor="#536dff"
                stopOpacity="1"
              />

              <stop
                offset="72%"
                stopColor="#9c4dff"
                stopOpacity="1"
              />

              <stop
                offset="88%"
                stopColor="#ff3bd4"
                stopOpacity="0.75"
              />

              <stop
                offset="100%"
                stopColor="#ff35d4"
                stopOpacity="0"
              />
            </linearGradient>

            {/* PURPLE WAVE */}

            <linearGradient
              id="wavePurple"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#0077ff"
                stopOpacity="0"
              />

              <stop
                offset="25%"
                stopColor="#327cff"
                stopOpacity="0.8"
              />

              <stop
                offset="50%"
                stopColor="#765cff"
                stopOpacity="1"
              />

              <stop
                offset="75%"
                stopColor="#c23dff"
                stopOpacity="1"
              />

              <stop
                offset="100%"
                stopColor="#ff35d4"
                stopOpacity="0"
              />
            </linearGradient>

            {/* STRONG WAVE GLOW */}

            <filter
              id="strongWaveGlow"
              x="-30%"
              y="-100%"
              width="160%"
              height="300%"
            >
              <feGaussianBlur
                stdDeviation="8"
                result="blur"
              />

              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* SOFT WAVE GLOW */}

            <filter
              id="softWaveGlow"
              x="-30%"
              y="-100%"
              width="160%"
              height="300%"
            >
              <feGaussianBlur
                stdDeviation="16"
                result="blur"
              />

              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

          </defs>

          {/* =================================================
              SOFT BACK GLOW WAVES
          ================================================= */}

          {waveOffsets.slice(0, 5).map((offset, index) => {
            const path = `
              M -120 ${330 + offset}
              C 100 ${380 + offset},
                170 ${80 + offset},
                410 ${150 + offset}
              C 650 ${220 + offset},
                580 ${440 + offset},
                830 ${400 + offset}
              C 1060 ${365 + offset},
                1030 ${100 + offset},
                1250 ${165 + offset}
              C 1450 ${220 + offset},
                1500 ${390 + offset},
                1720 ${320 + offset}
            `;

            return (
              <path
                key={`soft-${index}`}
                d={path}
                fill="none"
                stroke={
                  index % 2 === 0
                    ? "url(#waveBlue)"
                    : "url(#wavePurple)"
                }
                strokeWidth={6}
                opacity={0.10}
                filter="url(#softWaveGlow)"
              />
            );
          })}

          {/* =================================================
              MAIN WAVES
          ================================================= */}

          {waveOffsets.map((offset, index) => {
            const path =
              index % 2 === 0
                ? `
                  M -120 ${330 + offset}
                  C 100 ${390 + offset},
                    170 ${80 + offset},
                    410 ${150 + offset}
                  C 650 ${220 + offset},
                    580 ${450 + offset},
                    830 ${400 + offset}
                  C 1060 ${365 + offset},
                    1030 ${100 + offset},
                    1250 ${165 + offset}
                  C 1450 ${220 + offset},
                    1500 ${390 + offset},
                    1720 ${320 + offset}
                `
                : `
                  M -120 ${345 + offset}
                  C 100 ${410 + offset},
                    190 ${110 + offset},
                    420 ${170 + offset}
                  C 640 ${225 + offset},
                    610 ${430 + offset},
                    840 ${385 + offset}
                  C 1060 ${350 + offset},
                    1045 ${125 + offset},
                    1260 ${180 + offset}
                  C 1450 ${230 + offset},
                    1510 ${410 + offset},
                    1720 ${335 + offset}
                `;

            const isHero = index === 3 || index === 4;

            return (
              <path
                key={`main-${index}`}
                d={path}
                fill="none"
                stroke={
                  index < 4
                    ? "url(#waveBlue)"
                    : "url(#wavePurple)"
                }
                strokeWidth={isHero ? 3.4 : 1.7}
                opacity={
                  isHero
                    ? 0.9
                    : 0.42 + (index % 3) * 0.12
                }
                filter={
                  isHero
                    ? "url(#strongWaveGlow)"
                    : undefined
                }
              />
            );
          })}

          {/* =================================================
              HERO ENERGY TRAILS
          ================================================= */}

          <path
            d="
              M -100 350
              C 140 430,
                180 70,
                430 155
              C 650 225,
                600 455,
                840 395
              C 1080 335,
                1040 110,
                1270 170
              C 1480 230,
                1510 410,
                1720 325
            "
            fill="none"
            stroke="url(#waveBlue)"
            strokeWidth="5"
            opacity="0.55"
            filter="url(#strongWaveGlow)"
          />

          <path
            d="
              M -100 370
              C 140 450,
                200 90,
                440 170
              C 650 235,
                620 440,
                850 385
              C 1080 330,
                1050 120,
                1280 185
              C 1480 240,
                1520 430,
                1720 345
            "
            fill="none"
            stroke="url(#wavePurple)"
            strokeWidth="4"
            opacity="0.48"
            filter="url(#strongWaveGlow)"
          />

        </svg>
      </div>

      {/* =====================================================
          SECONDARY MOVING WAVES
      ===================================================== */}

      <div
        className="
          absolute
          left-[-10%]
          right-[-10%]
          top-[20%]
          h-[500px]
          opacity-70
          animate-[waveDriftReverse_24s_ease-in-out_infinite]
        "
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1600 500"
          preserveAspectRatio="none"
        >
          <defs>

            <linearGradient
              id="secondaryWave"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#00b7ff"
                stopOpacity="0"
              />

              <stop
                offset="25%"
                stopColor="#16baff"
                stopOpacity="0.9"
              />

              <stop
                offset="50%"
                stopColor="#6366f1"
                stopOpacity="1"
              />

              <stop
                offset="75%"
                stopColor="#d946ef"
                stopOpacity="0.9"
              />

              <stop
                offset="100%"
                stopColor="#ec4899"
                stopOpacity="0"
              />
            </linearGradient>

            <filter id="secondaryGlow">
              <feGaussianBlur
                stdDeviation="4"
                result="blur"
              />

              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

          </defs>

          {Array.from({ length: 8 }).map((_, i) => (
            <path
              key={i}
              d={`
                M -100 ${270 + i * 10}
                C 140 ${320 + i * 8},
                  210 ${90 + i * 10},
                  430 ${145 + i * 10}
                C 650 ${200 + i * 8},
                  620 ${350 + i * 9},
                  840 ${325 + i * 8}
                C 1060 ${300 + i * 7},
                  1060 ${130 + i * 9},
                  1270 ${170 + i * 8}
                C 1460 ${205 + i * 8},
                  1510 ${330 + i * 8},
                  1720 ${290 + i * 8}
              `}
              fill="none"
              stroke="url(#secondaryWave)"
              strokeWidth={i === 3 || i === 4 ? 2 : 1}
              opacity={0.25 + i * 0.055}
              filter={
                i === 3 || i === 4
                  ? "url(#secondaryGlow)"
                  : undefined
              }
            />
          ))}
        </svg>
      </div>

      {/* =====================================================
          GLOW NODES
      ===================================================== */}

      <div
        className="
          absolute left-[13%] top-[27%]
          h-3 w-3 rounded-full
          bg-cyan-300
          shadow-[0_0_25px_8px_rgba(34,211,238,0.55)]
          animate-pulse
        "
      />

      <div
        className="
          absolute left-[19%] top-[39%]
          h-2 w-2 rounded-full
          bg-blue-300
          shadow-[0_0_20px_7px_rgba(59,130,246,0.55)]
          animate-pulse
        "
      />

      <div
        className="
          absolute left-[28%] top-[23%]
          h-3 w-3 rounded-full
          bg-purple-300
          shadow-[0_0_25px_8px_rgba(168,85,247,0.55)]
          animate-pulse
        "
      />

      <div
        className="
          absolute right-[18%] top-[28%]
          h-3 w-3 rounded-full
          bg-fuchsia-300
          shadow-[0_0_25px_8px_rgba(217,70,239,0.6)]
          animate-pulse
        "
      />

      <div
        className="
          absolute right-[26%] top-[41%]
          h-2 w-2 rounded-full
          bg-purple-300
          shadow-[0_0_20px_7px_rgba(168,85,247,0.55)]
          animate-pulse
        "
      />

      <div
        className="
          absolute right-[11%] top-[24%]
          h-3 w-3 rounded-full
          bg-cyan-300
          shadow-[0_0_25px_8px_rgba(34,211,238,0.5)]
          animate-pulse
        "
      />

      {/* =====================================================
          HEXAGONAL AI NODES
      ===================================================== */}

      <div
        className="
          absolute left-[18%] top-[22%]
          h-10 w-10
          rotate-30
          border border-blue-400/30
          shadow-[0_0_25px_rgba(59,130,246,0.15)]
          [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)]
          animate-[pulse_5s_ease-in-out_infinite]
        "
      />

      <div
        className="
          absolute right-[20%] top-[20%]
          h-12 w-12
          border border-purple-400/30
          shadow-[0_0_30px_rgba(168,85,247,0.15)]
          [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)]
          animate-[pulse_6s_ease-in-out_infinite]
        "
      />

      <div
        className="
          absolute right-[31%] top-[33%]
          h-8 w-8
          border border-cyan-400/30
          shadow-[0_0_20px_rgba(34,211,238,0.15)]
          [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)]
          animate-[pulse_4s_ease-in-out_infinite]
        "
      />

      {/* =====================================================
          VIGNETTE
      ===================================================== */}

      <div
        className="
          absolute inset-0
          bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.30)_100%)]
        "
      />

      {/* =====================================================
          BOTTOM FADE
      ===================================================== */}

      <div
        className="
          absolute
          inset-x-0
          bottom-0
          h-[300px]
          bg-gradient-to-t
          from-[#01040d]
          via-[#01040d]/45
          to-transparent
        "
      />

      {/* =====================================================
          ANIMATION KEYFRAMES
      ===================================================== */}

      <style jsx>{`
        @keyframes waveDrift {
          0% {
            transform: translate3d(-2%, 0, 0) scaleX(1);
          }

          50% {
            transform: translate3d(2%, -10px, 0) scaleX(1.035);
          }

          100% {
            transform: translate3d(-2%, 0, 0) scaleX(1);
          }
        }

        @keyframes waveDriftReverse {
          0% {
            transform: translate3d(2%, 0, 0) scaleX(1.02);
          }

          50% {
            transform: translate3d(-2%, 12px, 0) scaleX(0.98);
          }

          100% {
            transform: translate3d(2%, 0, 0) scaleX(1.02);
          }
        }
      `}</style>
    </div>
  );
}