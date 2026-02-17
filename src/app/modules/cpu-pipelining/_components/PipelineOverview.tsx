"use client";

import { useEffect, useCallback } from "react";
import { usePipelineStore } from "../_store/use-pipeline-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { PipelineStages } from "./PipelineStages";
import { TimingDiagram } from "./TimingDiagram";

export function PipelineOverview() {
  const { instructions, steps, showHazards, simulate, setCurrentStep } =
    usePipelineStore();

  useEffect(() => {
    simulate();
  }, [simulate]);

  const currentStep = usePipelineStore((s) => s.currentStep);

  const timer = useAnimationTimer({
    tickIntervalMs: 800,
    totalSteps: steps.length || 1,
    onTick: useCallback((step: number) => setCurrentStep(step), [setCurrentStep]),
  });

  useEffect(() => {
    if (steps.length > 0) timer.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length]);

  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold">CPU Pipelining</h2>
        <p className="mt-2 text-muted-foreground">
          A 5-stage pipeline allows multiple instructions to execute simultaneously by
          overlapping their execution phases: Fetch, Decode, Execute, Memory Access, and Write Back.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Watch how instructions flow through the pipeline and observe data hazards forming
          when one instruction depends on the result of a previous one.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4 sm:p-6">
        <PipelineStages step={steps[currentStep] ?? null} showHazards={showHazards} />
      </div>

      {steps[currentStep] && (
        <p className="text-center text-sm text-muted-foreground">
          {steps[currentStep].description}
        </p>
      )}

      <TimingDiagram
        instructions={instructions}
        steps={steps}
        currentCycle={currentStep}
      />
    </div>
  );
}
