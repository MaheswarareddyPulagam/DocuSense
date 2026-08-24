"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Children,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";

interface TextLoopProps {
  children: ReactNode;
  className?: string;
  interval?: number;
}

export function TextLoop({
  children,
  className = "",
  interval = 2600,
}: TextLoopProps) {
  const items = useMemo(
    () => Children.toArray(children),
    [children]
  );

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, interval);

    return () => clearInterval(timer);
  }, [items.length, interval]);

  if (items.length === 0) return null;

  return (
    <span
      className={`relative inline-flex min-h-[24px] items-center overflow-hidden ${className}`}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{
            opacity: 0,
            y: 10,
            filter: "blur(5px)",
          }}
          animate={{
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
          }}
          exit={{
            opacity: 0,
            y: -10,
            filter: "blur(5px)",
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
        >
          {items[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}