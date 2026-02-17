"use client";

import { useEffect, useCallback, useRef } from "react";
import { useBTreeStore } from "../_store/use-btree-store";
import { useAnimationTimer } from "@/lib/animation/use-animation-timer";
import { BPlusTreeSVG } from "./BPlusTreeSVG";

export function BTreeOverview() {
  const { steps, buildFromKeys, setCurrentStep } = useBTreeStore();
  const builtRef = useRef(false);

  useEffect(() => {
    if (!builtRef.current) {
      builtRef.current = true;
      buildFromKeys([10, 20, 5, 15, 25, 30, 3, 8, 12, 18]);
    }
  }, [buildFromKeys]);

  const currentStep = useBTreeStore((s) => s.currentStep);

  const timer = useAnimationTimer({
    tickIntervalMs: 400,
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
        <h2 className="text-2xl font-bold">B+ Tree Indexing</h2>
        <p className="mt-2 text-muted-foreground">
          B+ trees are the backbone of database indexing. All data lives in leaf nodes,
          which are linked together for efficient range queries. Internal nodes serve purely
          as a search guide.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Watch keys being inserted one by one, causing nodes to split when they overflow.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4 overflow-x-auto">
        <BPlusTreeSVG step={steps[currentStep] ?? null} className="min-h-[300px]" />
      </div>

      {steps[currentStep] && (
        <p className="text-center text-sm text-muted-foreground">
          {steps[currentStep].description}
        </p>
      )}
    </div>
  );
}
