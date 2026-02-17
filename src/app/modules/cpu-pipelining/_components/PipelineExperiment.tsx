"use client";

import { useEffect, useCallback } from "react";
import { usePipelineStore } from "../_store/use-pipeline-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { AnimationController } from "@/components/animation/AnimationController";
import { PipelineStages } from "./PipelineStages";
import { TimingDiagram } from "./TimingDiagram";
import { EXAMPLE_PROGRAMS } from "../_lib/instruction-parser";
import { Button } from "@/components/ui/Button";

export function PipelineExperiment() {
  const {
    source,
    instructions,
    steps,
    enableForwarding,
    showHazards,
    setSource,
    setEnableForwarding,
    setShowHazards,
    loadExample,
    simulate,
    setCurrentStep,
  } = usePipelineStore();

  useEffect(() => {
    simulate();
  }, [simulate]);

  const currentStep = usePipelineStore((s) => s.currentStep);

  const timer = useAnimationTimer({
    tickIntervalMs: 600,
    totalSteps: steps.length || 1,
    onTick: useCallback((step: number) => setCurrentStep(step), [setCurrentStep]),
  });

  return (
    <div className="space-y-6">
      {/* Controls row */}
      <div className="flex flex-wrap items-start gap-4">
        {/* Assembly editor */}
        <div className="flex-1 min-w-[250px]">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Assembly Program (MIPS-like)
          </label>
          <textarea
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              timer.reset();
            }}
            rows={5}
            className="w-full rounded-lg border border-border bg-muted p-3 font-mono text-sm focus:border-primary focus:outline-none"
            placeholder="ADD $t1, $t2, $t3"
            spellCheck={false}
          />
        </div>

        {/* Example programs + toggles */}
        <div className="space-y-3 min-w-[200px]">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Example Programs
            </label>
            <div className="flex flex-col gap-1">
              {Object.keys(EXAMPLE_PROGRAMS).map((name) => (
                <button
                  key={name}
                  onClick={() => {
                    loadExample(name);
                    timer.reset();
                  }}
                  className="rounded px-2 py-1 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={enableForwarding}
                onChange={(e) => {
                  setEnableForwarding(e.target.checked);
                  timer.reset();
                }}
                className="accent-primary"
              />
              <span className="font-medium">Enable Forwarding</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={showHazards}
                onChange={(e) => setShowHazards(e.target.checked)}
                className="accent-primary"
              />
              <span className="font-medium">Show Hazards</span>
            </label>
          </div>
        </div>
      </div>

      {/* Pipeline visualization */}
      <div className="rounded-lg border border-border bg-muted/30 p-4 sm:p-6">
        <h3 className="mb-4 text-sm font-semibold text-center">
          Pipeline State — Cycle {(steps[currentStep]?.cycle) ?? 0}
        </h3>
        <PipelineStages
          step={steps[currentStep] ?? null}
          showHazards={showHazards}
        />
      </div>

      {/* Description */}
      {steps[currentStep] && (
        <p className="text-sm text-muted-foreground text-center">
          {steps[currentStep].description}
        </p>
      )}

      {/* Animation controls */}
      <AnimationController
        playbackState={timer.playbackState}
        currentStep={timer.currentStep}
        totalSteps={steps.length || 1}
        speed={timer.speed}
        onPlay={timer.play}
        onPause={timer.pause}
        onStep={timer.step}
        onStepBack={timer.stepBack}
        onReset={timer.reset}
        onSpeedChange={timer.setSpeed}
        onGoToStep={timer.goToStep}
      />

      {/* Timing diagram */}
      <TimingDiagram
        instructions={instructions}
        steps={steps}
        currentCycle={currentStep}
      />

      {/* Info */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-2 text-sm font-semibold">Pipeline Statistics</h3>
        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <span className="text-muted-foreground">Instructions:</span>
            <span className="ml-2 font-mono font-medium">{instructions.length}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Total Cycles:</span>
            <span className="ml-2 font-mono font-medium">{steps.length}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Stall Cycles:</span>
            <span className="ml-2 font-mono font-medium text-red-500">
              {steps.filter((s) => s.hazards.some((h) => h.resolved === "stall")).length}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">CPI:</span>
            <span className="ml-2 font-mono font-medium">
              {instructions.length > 0
                ? (steps.length / instructions.length).toFixed(2)
                : "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
