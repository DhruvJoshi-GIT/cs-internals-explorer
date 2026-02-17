"use client";

import { cn } from "@/lib/utils/cn";
import { ALGORITHM_INFO, type SortAlgorithm } from "../_lib/types";

interface AlgorithmSelectorProps {
  value: SortAlgorithm;
  onChange: (alg: SortAlgorithm) => void;
  className?: string;
}

const algorithms = Object.values(ALGORITHM_INFO);

export function AlgorithmSelector({ value, onChange, className }: AlgorithmSelectorProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {algorithms.map((alg) => (
        <button
          key={alg.id}
          onClick={() => onChange(alg.id)}
          className={cn(
            "rounded-lg border px-3 py-2 text-sm transition-all",
            value === alg.id
              ? "border-primary bg-primary/10 font-medium text-primary"
              : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
          )}
        >
          {alg.name}
        </button>
      ))}
    </div>
  );
}
