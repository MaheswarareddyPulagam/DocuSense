"use client";

import { motion } from "motion/react";

interface SpotlightProps {
  className?: string;
  size?: number;
}

export function Spotlight({
  className = "",
  size = 400,
}: SpotlightProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background:
          "radial-gradient(circle, rgba(59,130,246,0.32) 0%, rgba(99,102,241,0.18) 28%, rgba(168,85,247,0.08) 50%, transparent 72%)",
        filter: "blur(20px)",
      }}
      animate={{
        x: [-80, 60, -30, -80],
        y: [-30, 40, -10, -30],
        scale: [1, 1.08, 0.96, 1],
      }}
      transition={{
        duration: 14,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}