"use client";

import { useEffect, useCallback, useState } from "react";
import { useSortingStore } from "../_store/use-sorting-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { AnimationController } from "@/components/animation/AnimationController";
import { ArrayBarsCanvas } from "./ArrayBarsCanvas";
import { AlgorithmSelector } from "./AlgorithmSelector";
import { ComplexityChart } from "./ComplexityChart";
import { OperationCounter } from "./OperationCounter";
import { ALGORITHM_INFO, type SortAlgorithm } from "../_lib/types";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";

export function SortingExperiment() {
  const {
    algorithm,
    compareAlgorithm,
    steps,
    compareSteps,
    arraySize,
    setAlgorithm,
    setCompareAlgorithm,
    setArraySize,
    generateNewArray,
    computeSteps,
    setCurrentStep,
    setCompareCurrentStep,
    inputArray,
    setInputArray,
  } = useSortingStore();

  const [customInput, setCustomInput] = useState("");

  // Initialize steps on mount
  useEffect(() => {
    computeSteps();
  }, [computeSteps]);

  const timer = useAnimationTimer({
    tickIntervalMs: 200,
    totalSteps: steps.length || 1,
    onTick: useCallback(
      (step: number) => {
        setCurrentStep(step);
        // Sync compare proportionally
        if (compareSteps.length > 0) {
          const ratio = step / Math.max(steps.length - 1, 1);
          const cStep = Math.min(
            Math.floor(ratio * (compareSteps.length - 1)),
            compareSteps.length - 1
          );
          setCompareCurrentStep(cStep);
        }
      },
      [steps.length, compareSteps.length, setCurrentStep, setCompareCurrentStep]
    ),
  });

  const currentStep = useSortingStore((s) => s.currentStep);
  const compareCurrentStep = useSortingStore((s) => s.compareCurrentStep);

  const handleParseCustomInput = () => {
    const parsed = customInput
      .split(/[,\s]+/)
      .map(Number)
      .filter((n) => !isNaN(n) && n > 0 && n <= 999);
    if (parsed.length >= 2) {
      setInputArray(parsed);
      timer.reset();
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Algorithm
            </label>
            <AlgorithmSelector
              value={algorithm}
              onChange={(alg) => {
                setAlgorithm(alg);
                timer.reset();
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Compare with
            </label>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => {
                  setCompareAlgorithm(null);
                  timer.reset();
                }}
                className={`rounded px-2 py-1 text-xs ${
                  !compareAlgorithm
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                None
              </button>
              {(Object.keys(ALGORITHM_INFO) as SortAlgorithm[])
                .filter((a) => a !== algorithm)
                .map((alg) => (
                  <button
                    key={alg}
                    onClick={() => {
                      setCompareAlgorithm(alg);
                      timer.reset();
                    }}
                    className={`rounded px-2 py-1 text-xs ${
                      compareAlgorithm === alg
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {ALGORITHM_INFO[alg].name}
                  </button>
                ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <Slider
            label="Array size"
            value={arraySize}
            min={5}
            max={200}
            step={5}
            displayValue={String(arraySize)}
            onChange={(size) => {
              setArraySize(size);
              timer.reset();
            }}
            className="w-60"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              generateNewArray();
              timer.reset();
            }}
          >
            Shuffle
          </Button>
          <div className="flex items-end gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Custom array
              </label>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="e.g. 5, 3, 8, 1, 9"
                className="h-8 rounded-md border border-border bg-background px-2 text-sm font-mono"
              />
            </div>
            <Button variant="secondary" size="sm" onClick={handleParseCustomInput}>
              Apply
            </Button>
          </div>
        </div>
      </div>

      {/* Visualization */}
      <div className={compareAlgorithm ? "grid gap-4 lg:grid-cols-2" : ""}>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{ALGORITHM_INFO[algorithm].name}</h3>
            <OperationCounter step={steps[currentStep] ?? null} />
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-2">
            <ArrayBarsCanvas
              step={steps[currentStep] ?? null}
              height={compareAlgorithm ? 250 : 350}
            />
          </div>
          {steps[currentStep] && (
            <p className="text-xs text-muted-foreground">
              {steps[currentStep].description}
            </p>
          )}
        </div>

        {compareAlgorithm && compareSteps.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {ALGORITHM_INFO[compareAlgorithm].name}
              </h3>
              <OperationCounter step={compareSteps[compareCurrentStep] ?? null} />
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-2">
              <ArrayBarsCanvas
                step={compareSteps[compareCurrentStep] ?? null}
                height={250}
              />
            </div>
            {compareSteps[compareCurrentStep] && (
              <p className="text-xs text-muted-foreground">
                {compareSteps[compareCurrentStep].description}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Animation controller */}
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

      {/* Complexity */}
      <ComplexityChart selected={algorithm} compare={compareAlgorithm} />
    </div>
  );
}
