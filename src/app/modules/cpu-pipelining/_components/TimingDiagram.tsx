"use client";

import { STAGE_COLORS, type PipelineStep, type PipelineStage, type Instruction } from "../_lib/types";
import { cn } from "@/lib/utils/cn";

interface TimingDiagramProps {
  instructions: Instruction[];
  steps: PipelineStep[];
  currentCycle: number;
  className?: string;
}

export function TimingDiagram({
  instructions,
  steps,
  currentCycle,
  className,
}: TimingDiagramProps) {
  if (instructions.length === 0 || steps.length === 0) {
    return (
      <div className={cn("rounded-lg border border-border bg-card p-4 text-center text-sm text-muted-foreground", className)}>
        Load a program to see the timing diagram
      </div>
    );
  }

  const totalCycles = steps.length;

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border bg-card", className)}>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-border">
            <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-medium text-muted-foreground min-w-[140px]">
              Instruction
            </th>
            {Array.from({ length: totalCycles }, (_, i) => (
              <th
                key={i}
                className={cn(
                  "px-2 py-2 text-center font-mono font-medium min-w-[40px]",
                  i === currentCycle
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground"
                )}
              >
                {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {instructions.map((inst, instIdx) => (
            <tr key={instIdx} className="border-b border-border/50">
              <td className="sticky left-0 z-10 bg-card px-3 py-1.5 font-mono text-xs whitespace-nowrap">
                {inst.raw}
              </td>
              {Array.from({ length: totalCycles }, (_, cycleIdx) => {
                const step = steps[cycleIdx];
                const cell = step?.timingRow[instIdx] ?? null;
                const isCurrent = cycleIdx === currentCycle;

                if (!cell) {
                  return (
                    <td
                      key={cycleIdx}
                      className={cn(
                        "px-2 py-1.5 text-center",
                        isCurrent && "bg-primary/5"
                      )}
                    />
                  );
                }

                if (cell === "stall") {
                  return (
                    <td
                      key={cycleIdx}
                      className={cn(
                        "px-2 py-1.5 text-center",
                        isCurrent && "bg-primary/5"
                      )}
                    >
                      <span className="inline-block rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-500">
                        S
                      </span>
                    </td>
                  );
                }

                const stageColor = STAGE_COLORS[cell as PipelineStage];
                return (
                  <td
                    key={cycleIdx}
                    className={cn(
                      "px-2 py-1.5 text-center",
                      isCurrent && "bg-primary/5"
                    )}
                  >
                    <span
                      className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: stageColor + "20",
                        color: stageColor,
                      }}
                    >
                      {cell}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
