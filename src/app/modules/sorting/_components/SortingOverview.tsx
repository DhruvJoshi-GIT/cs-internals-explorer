"use client";

import { useEffect, useCallback } from "react";
import { useSortingStore } from "../_store/use-sorting-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { ArrayBarsCanvas } from "./ArrayBarsCanvas";
import { ALGORITHM_INFO } from "../_lib/types";

export function SortingOverview() {
  const { algorithm, steps, computeSteps, setCurrentStep } = useSortingStore();

  useEffect(() => {
    computeSteps();
  }, [computeSteps]);

  const timer = useAnimationTimer({
    tickIntervalMs: 100,
    totalSteps: steps.length || 1,
    onTick: useCallback((step: number) => setCurrentStep(step), [setCurrentStep]),
  });

  const currentStep = useSortingStore((s) => s.currentStep);

  // Auto-play on mount
  useEffect(() => {
    if (steps.length > 0) {
      timer.play();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length]);

  const info = ALGORITHM_INFO[algorithm];

  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold">{info.name}</h2>
        <p className="mt-2 text-muted-foreground">{info.description}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Average time complexity: <span className="font-mono font-medium text-foreground">{info.timeAvg}</span>
          {" · "}
          Space: <span className="font-mono font-medium text-foreground">{info.space}</span>
        </p>
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <ArrayBarsCanvas step={steps[currentStep] ?? null} height={400} />
      </div>

      {steps[currentStep] && (
        <p className="text-center text-sm text-muted-foreground">
          {steps[currentStep].description}
        </p>
      )}
    </div>
  );
}
