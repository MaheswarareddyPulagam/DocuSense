"use client";

import { motion } from "motion/react";
import { ReactNode } from "react";

interface TextShimmerWaveProps {
  children: ReactNode;
  className?: string;
  duration?: number;
}

export function TextShimmerWave({
  children,
  className = "",
  duration = 1.5,
}: TextShimmerWaveProps) {
  return (
    <motion.span
      className={`inline-block bg-gradient-to-r from-slate-500 via-white to-slate-500 bg-[length:200%_100%] bg-clip-text text-transparent ${className}`}
      animate={{
        backgroundPosition: ["200% 0%", "-200% 0%"],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      {children}
    </motion.span>
  );
}