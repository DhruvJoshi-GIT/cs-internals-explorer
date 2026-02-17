"use client";

import { useCallback } from "react";
import { useBTreeStore } from "../_store/use-btree-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { AnimationController } from "@/components/animation/AnimationController";
import { BPlusTreeSVG } from "./BPlusTreeSVG";
import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/utils/cn";

const PRESET_SEQUENCES = [
  { name: "Sequential", keys: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { name: "Random", keys: [5, 15, 25, 10, 20, 30, 3, 8, 12, 18] },
  { name: "Reversed", keys: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
];

export function BTreeExperiment() {
  const {
    order,
    steps,
    operationType,
    inputValue,
    history,
    setOrder,
    setOperationType,
    setInputValue,
    executeOperation,
    buildFromKeys,
    setCurrentStep,
    resetTree,
  } = useBTreeStore();

  const currentStep = useBTreeStore((s) => s.currentStep);

  const timer = useAnimationTimer({
    tickIntervalMs: 500,
    totalSteps: steps.length || 1,
    onTick: useCallback((step: number) => setCurrentStep(step), [setCurrentStep]),
  });

  const handleExecute = () => {
    executeOperation();
    timer.reset();
    if (steps.length > 0) {
      // Give time for state update then auto-play
      setTimeout(() => timer.play(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleExecute();
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-end gap-4">
        <Slider
          label="Order (max children)"
          value={order}
          min={3}
          max={7}
          step={1}
          displayValue={String(order)}
          onChange={(o) => {
            setOrder(o);
            timer.reset();
          }}
          className="w-60"
        />

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Operation
          </label>
          <div className="flex gap-1">
            {(["insert", "search", "delete"] as const).map((op) => (
              <button
                key={op}
                onClick={() => setOperationType(op)}
                className={cn(
                  "rounded px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  operationType === op
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {op}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Key
            </label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter a number"
              className="h-8 w-28 rounded-md border border-border bg-background px-2 text-sm font-mono"
            />
          </div>
          <Button size="sm" onClick={handleExecute}>
            Go
          </Button>
        </div>

        <Button variant="secondary" size="sm" onClick={() => { resetTree(); timer.reset(); }}>
          Reset
        </Button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground self-center">Presets:</span>
        {PRESET_SEQUENCES.map((preset) => (
          <Button
            key={preset.name}
            variant="ghost"
            size="sm"
            onClick={() => {
              buildFromKeys(preset.keys);
              timer.reset();
            }}
          >
            {preset.name} [{preset.keys.slice(0, 4).join(", ")}...]
          </Button>
        ))}
      </div>

      {/* Tree visualization */}
      <div className="rounded-lg border border-border bg-muted/30 p-4 overflow-x-auto">
        <BPlusTreeSVG step={steps[currentStep] ?? null} className="min-h-[300px]" />
      </div>

      {/* Step description */}
      {steps[currentStep] && (
        <p className="text-sm text-muted-foreground text-center">
          {steps[currentStep].description}
        </p>
      )}

      {/* Animation controls */}
      {steps.length > 1 && (
        <AnimationController
          playbackState={timer.playbackState}
          currentStep={timer.currentStep}
          totalSteps={steps.length}
          speed={timer.speed}
          onPlay={timer.play}
          onPause={timer.pause}
          onStep={timer.step}
          onStepBack={timer.stepBack}
          onReset={timer.reset}
          onSpeedChange={timer.setSpeed}
          onGoToStep={timer.goToStep}
        />
      )}

      {/* History & info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-semibold">Inserted Keys</h3>
          <div className="flex flex-wrap gap-1">
            {history.length === 0 ? (
              <span className="text-xs text-muted-foreground">No keys inserted yet</span>
            ) : (
              history.map((key, i) => (
                <span
                  key={i}
                  className="rounded bg-primary/10 px-2 py-0.5 text-xs font-mono text-primary"
                >
                  {key}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-semibold">B+ Tree Properties</h3>
          <dl className="space-y-1 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Order (m)</dt>
              <dd className="font-mono font-medium">{order}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Max keys per node</dt>
              <dd className="font-mono font-medium">{order - 1}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Min keys (non-root)</dt>
              <dd className="font-mono font-medium">{Math.ceil(order / 2) - 1}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total keys</dt>
              <dd className="font-mono font-medium">{history.length}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
