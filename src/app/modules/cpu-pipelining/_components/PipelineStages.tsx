"use client";

import { STAGES, STAGE_COLORS, type PipelineStep } from "../_lib/types";
import { cn } from "@/lib/utils/cn";

interface PipelineStagesProps {
  step: PipelineStep | null;
  showHazards: boolean;
  className?: string;
}

export function PipelineStages({ step, showHazards, className }: PipelineStagesProps) {
  if (!step) {
    return (
      <div className={cn("flex items-center justify-center gap-4 py-8", className)}>
        {STAGES.map((stage) => (
          <div
            key={stage}
            className="flex h-20 w-24 flex-col items-center justify-center rounded-xl border-2 border-border bg-muted"
          >
            <span className="text-sm font-bold text-muted-foreground">{stage}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Pipeline stages */}
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {step.slots.map((slot, i) => {
          const hasHazard = showHazards && slot.isStall;
          const isForwarding = showHazards && slot.isForwarding;
          const stageColor = STAGE_COLORS[slot.stage];

          return (
            <div key={slot.stage} className="flex items-center gap-2 sm:gap-4">
              <div
                className={cn(
                  "relative flex h-20 w-20 sm:w-28 flex-col items-center justify-center rounded-xl border-2 transition-all",
                  hasHazard && "border-red-500 bg-red-500/10",
                  isForwarding && "border-green-500 bg-green-500/10",
                  !hasHazard && !isForwarding && "border-border"
                )}
                style={{
                  backgroundColor:
                    !hasHazard && !isForwarding && slot.instruction
                      ? stageColor + "15"
                      : undefined,
                  borderColor:
                    !hasHazard && !isForwarding && slot.instruction
                      ? stageColor
                      : undefined,
                }}
              >
                <span
                  className="text-xs font-bold"
                  style={{ color: slot.instruction ? stageColor : undefined }}
                >
                  {slot.stage}
                </span>
                {slot.instruction ? (
                  <span className="mt-1 text-[10px] font-mono text-center leading-tight px-1">
                    {slot.isStall ? "STALL" : slot.instruction.raw}
                  </span>
                ) : (
                  <span className="mt-1 text-[10px] text-muted-foreground">—</span>
                )}
                {isForwarding && slot.forwardingFrom && (
                  <span className="absolute -bottom-5 text-[9px] text-green-500 font-mono whitespace-nowrap">
                    {slot.forwardingFrom}
                  </span>
                )}
              </div>
              {/* Arrow between stages */}
              {i < STAGES.length - 1 && (
                <svg width="20" height="12" className="text-muted-foreground shrink-0">
                  <path d="M0 6 L14 6 L10 2 M14 6 L10 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* Hazard indicators */}
      {showHazards && step.hazards.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center">
          {step.hazards.map((h, i) => (
            <span
              key={i}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                h.resolved === "stall"
                  ? "bg-red-500/10 text-red-500"
                  : "bg-green-500/10 text-green-500"
              )}
            >
              {h.type} on ${h.register}: {h.resolved === "stall" ? "Stall inserted" : "Forwarded"}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
