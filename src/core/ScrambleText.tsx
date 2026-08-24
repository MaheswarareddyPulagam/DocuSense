"use client";

import React, { useEffect, useState } from "react";

interface ScrambleTextProps {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function ScrambleText({
  text,
  className = "",
  duration = 650,
  delay = 0,
}: ScrambleTextProps) {
  // IMPORTANT:
  // Show the real text immediately.
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let timeout: ReturnType<typeof setTimeout>;

    const startAnimation = () => {
      const start = Date.now();

      interval = setInterval(() => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);

        const resolvedCount = Math.floor(text.length * progress);

        let result = "";

        for (let i = 0; i < text.length; i++) {
          if (text[i] === " ") {
            result += " ";
          } else if (i < resolvedCount) {
            result += text[i];
          } else {
            result += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }

        setDisplayText(result);

        if (progress >= 1) {
          clearInterval(interval);
          setDisplayText(text);
        }
      }, 50);
    };

    if (delay > 0) {
      timeout = setTimeout(startAnimation, delay);
    } else {
      startAnimation();
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [text, duration, delay]);

  return <span className={className}>{displayText}</span>;
}