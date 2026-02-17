"use client";

import { useEffect, useCallback, useState } from "react";
import { usePipelineStore } from "../_store/use-pipeline-store";
import { PipelineStages } from "./PipelineStages";
import { TimingDiagram } from "./TimingDiagram";
import { ScrollytellingLayout } from "@/components/scrollytelling/ScrollytellingLayout";

const WALKTHROUGH_STEPS = [
  {
    id: "intro",
    stepRange: [0, 0] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">What is Pipelining?</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Pipelining is a technique where multiple instructions are overlapped in execution.
          Like an assembly line in a factory, each stage of the pipeline works on a different
          instruction simultaneously, increasing throughput.
        </p>
      </div>
    ),
  },
  {
    id: "stages",
    stepRange: [0, 0.2] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">The 5 Stages</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li><strong className="text-blue-500">IF</strong> — Instruction Fetch: Read instruction from memory</li>
          <li><strong className="text-purple-500">ID</strong> — Instruction Decode: Decode opcode and read registers</li>
          <li><strong className="text-yellow-500">EX</strong> — Execute: Perform ALU operation</li>
          <li><strong className="text-orange-500">MEM</strong> — Memory Access: Read/write data memory</li>
          <li><strong className="text-green-500">WB</strong> — Write Back: Write result to register file</li>
        </ul>
      </div>
    ),
  },
  {
    id: "hazards",
    stepRange: [0.2, 0.6] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Data Hazards</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          A <strong className="text-foreground">Read After Write (RAW)</strong> hazard occurs when an instruction
          needs data that hasn&apos;t been written back yet by a previous instruction.
          The pipeline must <strong className="text-red-500">stall</strong> (insert bubbles)
          until the data is available.
        </p>
      </div>
    ),
  },
  {
    id: "forwarding",
    stepRange: [0.6, 0.8] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Forwarding (Bypassing)</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          <strong className="text-green-500">Forwarding</strong> is an optimization that routes
          the result from a later pipeline stage directly to an earlier one, avoiding stalls.
          The EX stage can forward its result to the next instruction&apos;s ID stage.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          However, <strong className="text-foreground">load-use hazards</strong> (reading data loaded by
          the previous LW instruction) still require one stall cycle even with forwarding.
        </p>
      </div>
    ),
  },
  {
    id: "timing",
    stepRange: [0.8, 1] as [number, number],
    content: (
      <div>
        <h3 className="text-lg font-semibold mb-2">Timing Diagram</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The timing diagram below shows which pipeline stage each instruction occupies at each
          clock cycle. In an ideal pipeline with no hazards, a new instruction completes every
          cycle after the pipeline is filled — giving a CPI (Cycles Per Instruction) approaching 1.
        </p>
      </div>
    ),
  },
];

export function PipelineWalkthrough() {
  const { instructions, steps, showHazards, simulate, setCurrentStep } =
    usePipelineStore();
  const [activeStepId, setActiveStepId] = useState("intro");

  useEffect(() => {
    simulate();
  }, [simulate]);

  const currentStep = usePipelineStore((s) => s.currentStep);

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
        <div className="flex h-full flex-col justify-center gap-4 p-4">
          <PipelineStages step={steps[currentStep] ?? null} showHazards={showHazards} />
          <TimingDiagram
            instructions={instructions}
            steps={steps}
            currentCycle={currentStep}
          />
        </div>
      }
    />
  );
}
