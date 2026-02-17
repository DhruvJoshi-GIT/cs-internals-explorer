"use client";

import { ModeTabs } from "@/components/shared/ModeTabs";
import { usePipelineStore } from "./_store/use-pipeline-store";
import { PipelineOverview } from "./_components/PipelineOverview";
import { PipelineWalkthrough } from "./_components/PipelineWalkthrough";
import { PipelineExperiment } from "./_components/PipelineExperiment";

export default function CpuPipeliningPage() {
  const mode = usePipelineStore((s) => s.mode);
  const setMode = usePipelineStore((s) => s.setMode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">CPU Pipelining</h1>
          <p className="text-sm text-muted-foreground">
            Step through a 5-stage MIPS pipeline with hazard detection and forwarding
          </p>
        </div>
        <ModeTabs mode={mode} onModeChange={setMode} />
      </div>

      {mode === "overview" && <PipelineOverview />}
      {mode === "walkthrough" && <PipelineWalkthrough />}
      {mode === "experiment" && <PipelineExperiment />}
    </div>
  );
}
