"use client";

import {
  MotionValue,
  useScroll,
  useSpring,
} from "motion/react";
import { RefObject } from "react";
import { motion } from "motion/react";

interface ScrollProgressProps {
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  springOptions?: {
    stiffness?: number;
    damping?: number;
    mass?: number;
  };
}

export function ScrollProgress({
  containerRef,
  className = "",
  springOptions = {
    stiffness: 280,
    damping: 18,
    mass: 0.3,
  },
}: ScrollProgressProps) {
  const { scrollYProgress } = useScroll({
    container: containerRef,
  });

  const scaleX: MotionValue<number> = useSpring(
    scrollYProgress,
    springOptions
  );

  return (
    <motion.div
      className={`origin-left ${className}`}
      style={{
        scaleX,
      }}
    />
  );
}