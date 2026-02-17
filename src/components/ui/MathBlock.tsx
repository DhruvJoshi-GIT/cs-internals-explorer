"use client";

import { useEffect, useRef } from "react";
import katex from "katex";
import { cn } from "@/lib/utils/cn";

interface MathBlockProps {
  math: string;
  display?: boolean;
  className?: string;
}

export function MathBlock({ math, display = false, className }: MathBlockProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) {
      katex.render(math, ref.current, {
        displayMode: display,
        throwOnError: false,
      });
    }
  }, [math, display]);

  return (
    <span
      ref={ref}
      className={cn(display && "block my-4 text-center", className)}
    />
  );
}
