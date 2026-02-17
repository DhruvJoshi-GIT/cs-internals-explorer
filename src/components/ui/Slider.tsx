"use client";

import { cn } from "@/lib/utils/cn";

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  displayValue?: string;
  className?: string;
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  displayValue,
  className,
}: SliderProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {label && (
        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
          {label}
        </span>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-primary"
      />
      {displayValue && (
        <span className="min-w-[3ch] text-right text-xs font-mono text-muted-foreground">
          {displayValue}
        </span>
      )}
    </div>
  );
}
