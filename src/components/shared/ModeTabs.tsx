"use client";

import { cn } from "@/lib/utils/cn";
import type { ModuleMode } from "@/types/animation";

interface ModeTabsProps {
  mode: ModuleMode;
  onModeChange: (mode: ModuleMode) => void;
}

const MODES: { value: ModuleMode; label: string; description: string }[] = [
  { value: "overview", label: "Overview", description: "Auto-playing demo" },
  { value: "walkthrough", label: "Walkthrough", description: "Step-by-step guide" },
  { value: "experiment", label: "Experiment", description: "Full controls" },
];

export function ModeTabs({ mode, onModeChange }: ModeTabsProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-border bg-muted p-1">
      {MODES.map((m) => (
        <button
          key={m.value}
          onClick={() => onModeChange(m.value)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium transition-all",
            mode === m.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          title={m.description}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
