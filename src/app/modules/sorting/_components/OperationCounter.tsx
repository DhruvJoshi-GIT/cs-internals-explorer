"use client";

import type { SortStep } from "../_lib/types";
import { cn } from "@/lib/utils/cn";

interface OperationCounterProps {
  step: SortStep | null;
  label?: string;
  className?: string;
}

export function OperationCounter({ step, label, className }: OperationCounterProps) {
  return (
    <div className={cn("flex items-center gap-4 text-sm", className)}>
      {label && <span className="font-medium">{label}</span>}
      <div className="flex items-center gap-1">
        <span className="text-muted-foreground">Comparisons:</span>
        <span className="font-mono font-medium text-yellow-500">
          {step?.comparisons ?? 0}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-muted-foreground">Writes:</span>
        <span className="font-mono font-medium text-red-500">
          {step?.swaps ?? 0}
        </span>
      </div>
    </div>
  );
}
