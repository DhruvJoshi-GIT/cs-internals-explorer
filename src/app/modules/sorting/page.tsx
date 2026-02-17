"use client";

import { ModeTabs } from "@/components/shared/ModeTabs";
import { useSortingStore } from "./_store/use-sorting-store";
import { SortingOverview } from "./_components/SortingOverview";
import { SortingWalkthrough } from "./_components/SortingWalkthrough";
import { SortingExperiment } from "./_components/SortingExperiment";

export default function SortingPage() {
  const mode = useSortingStore((s) => s.mode);
  const setMode = useSortingStore((s) => s.setMode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Sorting Algorithms</h1>
          <p className="text-sm text-muted-foreground">
            Visualize and compare how different sorting algorithms work
          </p>
        </div>
        <ModeTabs mode={mode} onModeChange={setMode} />
      </div>

      {mode === "overview" && <SortingOverview />}
      {mode === "walkthrough" && <SortingWalkthrough />}
      {mode === "experiment" && <SortingExperiment />}
    </div>
  );
}
