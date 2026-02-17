"use client";

import { useEffect, useCallback, useState, useRef } from "react";
import { useBTreeStore } from "../_store/use-btree-store";
import { BPlusTreeSVG } from "./BPlusTreeSVG";
import { ScrollytellingLayout } from "@/components/scrollytelling/ScrollytellingLayout";

const WALKTHROUGH_STEPS = [
  {
    id: "intro",
    stepRange: [0, 0.1] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">What is a B+ Tree?</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          A B+ tree is a self-balancing tree data structure that maintains sorted data
          and allows searches, insertions, and deletions in logarithmic time. It&apos;s
          the most widely used index structure in databases.
        </p>
      </div>
    ),
  },
  {
    id: "structure",
    stepRange: [0.1, 0.3] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Tree Structure</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Unlike a regular B-tree, in a B+ tree <strong className="text-foreground">all data
          lives in the leaf nodes</strong>. Internal nodes only store keys that guide searches.
          This means leaf nodes can be linked together for efficient sequential access.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The dashed blue arrows show the leaf-level linked list.
        </p>
      </div>
    ),
  },
  {
    id: "insert",
    stepRange: [0.3, 0.6] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Insertion</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          To insert a key, we traverse from the root to the correct leaf. If the leaf
          has room, the key is added in sorted order. If the leaf is full, it
          <strong className="text-orange-500"> splits</strong> into two nodes, and the
          middle key is promoted to the parent.
        </p>
      </div>
    ),
  },
  {
    id: "splitting",
    stepRange: [0.6, 0.8] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Node Splitting</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Splits can cascade upward — if the parent also overflows, it splits too.
          If the root splits, a new root is created, increasing the tree&apos;s height by one.
          This keeps the tree balanced: all leaves are always at the same depth.
        </p>
      </div>
    ),
  },
  {
    id: "why",
    stepRange: [0.8, 1] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Why B+ Trees?</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Databases love B+ trees because they minimize disk I/O. A high branching factor
          means very few levels — a tree of order 100 can index millions of rows with only
          3-4 levels. Each level is one disk page read.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Try the <strong className="text-foreground">Experiment Mode</strong> to insert, search,
          and delete keys yourself!
        </p>
      </div>
    ),
  },
];

export function BTreeWalkthrough() {
  const { steps, buildFromKeys, setCurrentStep } = useBTreeStore();
  const [activeStepId, setActiveStepId] = useState("intro");
  const builtRef = useRef(false);

  useEffect(() => {
    if (!builtRef.current) {
      builtRef.current = true;
      buildFromKeys([10, 20, 5, 15, 25, 30, 3, 8, 12, 18]);
    }
  }, [buildFromKeys]);

  const currentStep = useBTreeStore((s) => s.currentStep);

  const handleStepChange = useCallback(
    (stepId: string) => {
      setActiveStepId(stepId);
      const wsStep = WALKTHROUGH_STEPS.find((s) => s.id === stepId);
      if (wsStep && steps.length > 0) {
        const targetStep = Math.floor(
          wsStep.stepRange[0] * (steps.length - 1)
        );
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
          <div className="rounded-lg border border-border bg-muted/30 p-2 overflow-x-auto flex-1 min-h-0">
            <BPlusTreeSVG step={steps[currentStep] ?? null} className="min-h-[300px]" />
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
