"use client";

import { useEffect, useCallback, useState } from "react";
import { useSortingStore } from "../_store/use-sorting-store";
import { ArrayBarsCanvas } from "./ArrayBarsCanvas";
import { ScrollytellingLayout } from "@/components/scrollytelling/ScrollytellingLayout";
import { ALGORITHM_INFO } from "../_lib/types";

const WALKTHROUGH_STEPS = [
  {
    id: "intro",
    stepRange: [0, 0] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">What is Sorting?</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Sorting is the process of arranging elements in a specific order — typically ascending or descending.
          It&apos;s one of the most fundamental operations in computer science, underlying everything from database
          queries to binary search.
        </p>
      </div>
    ),
  },
  {
    id: "comparison",
    stepRange: [0, 0.2] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Comparing Elements</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Most sorting algorithms work by <strong className="text-foreground">comparing pairs of elements</strong> and
          deciding their relative order. The yellow highlighted bars show elements
          currently being compared.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The number of comparisons is a key metric for analyzing sort efficiency.
        </p>
      </div>
    ),
  },
  {
    id: "swapping",
    stepRange: [0.2, 0.5] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Swapping Elements</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          When elements are out of order, the algorithm <strong className="text-foreground">swaps</strong> them.
          Red bars indicate elements being swapped. Each swap moves the array
          closer to its sorted state.
        </p>
      </div>
    ),
  },
  {
    id: "progress",
    stepRange: [0.5, 0.8] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Making Progress</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          As the algorithm runs, green bars mark elements that have reached their
          <strong className="text-foreground"> final sorted position</strong>. Different algorithms
          guarantee different elements are sorted at each stage.
        </p>
      </div>
    ),
  },
  {
    id: "complete",
    stepRange: [0.8, 1] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Sorted!</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The array is now fully sorted. Try switching to <strong className="text-foreground">Experiment Mode</strong> to
          compare different algorithms, change array sizes, and see how the number
          of operations scales.
        </p>
      </div>
    ),
  },
];

export function SortingWalkthrough() {
  const { algorithm, steps, computeSteps, setCurrentStep } = useSortingStore();
  const [activeStepId, setActiveStepId] = useState("intro");

  useEffect(() => {
    computeSteps();
  }, [computeSteps]);

  const currentStep = useSortingStore((s) => s.currentStep);

  const handleStepChange = useCallback(
    (stepId: string) => {
      setActiveStepId(stepId);
      const wsStep = WALKTHROUGH_STEPS.find((s) => s.id === stepId);
      if (wsStep && steps.length > 0) {
        const targetStep = Math.floor(wsStep.stepRange[0] * (steps.length - 1));
        setCurrentStep(targetStep);
      }
    },
    [steps.length, setCurrentStep]
  );

  return (
    <ScrollytellingLayout
      steps={WALKTHROUGH_STEPS}
      activeStepId={activeStepId}
      onStepChange={handleStepChange}
      visualization={
        <div className="flex h-full flex-col justify-center p-4">
          <h3 className="mb-2 text-sm font-semibold text-center">
            {ALGORITHM_INFO[algorithm].name}
          </h3>
          <div className="rounded-lg border border-border bg-muted/30 p-2 flex-1 min-h-0">
            <ArrayBarsCanvas step={steps[currentStep] ?? null} height={400} />
          </div>
          {steps[currentStep] && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {steps[currentStep].description}
            </p>
          )}
        </div>
      }
    />
  );
}
