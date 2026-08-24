"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface TextEffectProps {
  children: string;
  per?: "char" | "word";
  preset?: "fade" | "slide";
  className?: string;
}

export function TextEffect({
  children,
  per = "char",
  preset = "fade",
  className = "",
}: TextEffectProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const items =
    per === "char" ? Array.from(children) : children.split(" ");

  return (
    <span
      className={`inline-block ${className}`}
      aria-label={children}
    >
      {items.map((item, index) => (
        <motion.span
          key={`${item}-${index}`}
          initial={{
            opacity: 0,
            y: preset === "slide" ? 18 : 0,
            filter: "blur(6px)",
          }}
          animate={
            visible
              ? {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }
              : undefined
          }
          transition={{
            duration: 0.45,
            delay: index * (per === "char" ? 0.018 : 0.05),
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {item}
          {per === "word" && index < items.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}