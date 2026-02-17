"use client";

import { ModeTabs } from "@/components/shared/ModeTabs";
import { useBTreeStore } from "./_store/use-btree-store";
import { BTreeOverview } from "./_components/BTreeOverview";
import { BTreeWalkthrough } from "./_components/BTreeWalkthrough";
import { BTreeExperiment } from "./_components/BTreeExperiment";

export default function BTreeIndexingPage() {
  const mode = useBTreeStore((s) => s.mode);
  const setMode = useBTreeStore((s) => s.setMode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">B+ Tree Indexing</h1>
          <p className="text-sm text-muted-foreground">
            Build, search, and modify a B+ tree with animated splits and merges
          </p>
        </div>
        <ModeTabs mode={mode} onModeChange={setMode} />
      </div>

      {mode === "overview" && <BTreeOverview />}
      {mode === "walkthrough" && <BTreeWalkthrough />}
      {mode === "experiment" && <BTreeExperiment />}
    </div>
  );
}
