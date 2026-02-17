"use client";

import { useEffect, useRef, useCallback } from "react";
import { ANIMATION_COLORS } from "@/lib/constants/colors";
import type { SortStep } from "../_lib/types";

interface ArrayBarsCanvasProps {
  step: SortStep | null;
  width?: number;
  height?: number;
  className?: string;
}

export function ArrayBarsCanvas({
  step,
  width = 800,
  height = 400,
  className,
}: ArrayBarsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ width, height });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !step) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = sizeRef.current.width;
    const h = sizeRef.current.height;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);

    const arr = step.array;
    const n = arr.length;
    if (n === 0) return;

    const maxVal = Math.max(...arr, 1);
    const gap = Math.max(1, Math.min(2, Math.floor(w / n / 10)));
    const barWidth = Math.max(1, (w - gap * (n + 1)) / n);
    const padding = 20;
    const drawHeight = h - padding * 2;

    const indices = new Set(step.indices);

    for (let i = 0; i < n; i++) {
      const barHeight = (arr[i] / maxVal) * drawHeight;
      const x = gap + i * (barWidth + gap);
      const y = h - padding - barHeight;

      let color: string;
      if (step.type === "done") {
        color = ANIMATION_COLORS.sorted;
      } else if (step.type === "pivot" && indices.has(i)) {
        color = ANIMATION_COLORS.pivot;
      } else if (step.type === "swap" && indices.has(i)) {
        color = ANIMATION_COLORS.swapping;
      } else if (step.type === "sorted" && indices.has(i)) {
        color = ANIMATION_COLORS.sorted;
      } else if (
        (step.type === "compare" || step.type === "merge-write" || step.type === "bucket-place") &&
        indices.has(i)
      ) {
        color = ANIMATION_COLORS.comparing;
      } else {
        color = ANIMATION_COLORS.highlighted;
      }

      ctx.fillStyle = color;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Value labels for small arrays
      if (n <= 40 && barWidth > 14) {
        ctx.fillStyle = "#64748b";
        ctx.font = `${Math.min(11, barWidth * 0.6)}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(String(arr[i]), x + barWidth / 2, h - 4);
      }
    }
  }, [step]);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        sizeRef.current = { width: w, height: Math.max(h, 200) };
        draw();
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div ref={containerRef} className={className} style={{ width: "100%", height: height }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
