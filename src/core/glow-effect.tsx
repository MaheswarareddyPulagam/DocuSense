"use client";

import { motion } from "motion/react";

interface GlowEffectProps {
  colors?: string[];
  mode?: "static" | "rotate";
  blur?: "low" | "medium" | "high";
  className?: string;
}

export function GlowEffect({
  colors = ["#0894FF", "#C959DD", "#FF2E54", "#FF9004"],
  mode = "static",
  blur = "medium",
  className = "",
}: GlowEffectProps) {
  const blurValue = {
    low: "8px",
    medium: "16px",
    high: "28px",
  }[blur];

  const gradient = `conic-gradient(
    from 0deg,
    ${colors.join(", ")}
  )`;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-[2px] -z-10 rounded-[inherit] ${className}`}
      style={{
        background: gradient,
        filter: `blur(${blurValue})`,
        opacity: 0.75,
      }}
      animate={
        mode === "rotate"
          ? {
              rotate: [0, 360],
            }
          : undefined
      }
      transition={
        mode === "rotate"
          ? {
              duration: 8,
              repeat: Infinity,
              ease: "linear",
            }
          : undefined
      }
    />
  );
}