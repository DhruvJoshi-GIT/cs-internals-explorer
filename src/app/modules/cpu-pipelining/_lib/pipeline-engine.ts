import type {
  Instruction,
  PipelineStep,
  PipelineStage,
  HazardInfo,
} from "./types";
import { STAGES } from "./types";
import { getWriteReg, getReadRegs } from "./instruction-parser";

interface PipelineEntry {
  instruction: Instruction;
  index: number;
  currentStage: number; // 0=IF, 1=ID, 2=EX, 3=MEM, 4=WB
  stalled: boolean;
  forwarded: boolean;
  forwardSource?: string;
}

export function simulatePipeline(
  instructions: Instruction[],
  enableForwarding: boolean
): PipelineStep[] {
  if (instructions.length === 0) return [];

  const steps: PipelineStep[] = [];
  const pipeline: (PipelineEntry | null)[] = [null, null, null, null, null];
  // Track timing: for each instruction index, what stage it's in at each cycle
  const timing: Map<number, (PipelineStage | "stall" | null)[]> = new Map();

  let nextInstructionIndex = 0;
  let cycle = 0;
  const maxCycles = instructions.length * 5 + 20;

  while (cycle < maxCycles) {
    const hazards: HazardInfo[] = [];
    let stallDetected = false;

    // Check for RAW hazards
    if (pipeline[1] !== null) {
      // Instruction in ID stage
      const idInst = pipeline[1];
      const readRegs = getReadRegs(idInst.instruction);

      // Check EX stage (pipeline[2])
      if (pipeline[2] !== null) {
        const exInst = pipeline[2];
        const writeReg = getWriteReg(exInst.instruction);
        if (writeReg && readRegs.includes(writeReg)) {
          if (enableForwarding) {
            // Can forward from EX/MEM unless it's a load
            if (exInst.instruction.opcode === "LW") {
              // Load-use hazard: even forwarding needs 1 stall
              stallDetected = true;
              hazards.push({
                type: "RAW",
                source: exInst.index,
                dependent: idInst.index,
                register: writeReg,
                resolved: "stall",
              });
            } else {
              idInst.forwarded = true;
              idInst.forwardSource = `EX→ID ($${writeReg})`;
              hazards.push({
                type: "RAW",
                source: exInst.index,
                dependent: idInst.index,
                register: writeReg,
                resolved: "forward",
              });
            }
          } else {
            stallDetected = true;
            hazards.push({
              type: "RAW",
              source: exInst.index,
              dependent: idInst.index,
              register: writeReg,
              resolved: "stall",
            });
          }
        }
      }

      // Check MEM stage (pipeline[3]) — only matters without forwarding
      if (!enableForwarding && pipeline[3] !== null) {
        const memInst = pipeline[3];
        const writeReg = getWriteReg(memInst.instruction);
        if (writeReg && readRegs.includes(writeReg)) {
          stallDetected = true;
          hazards.push({
            type: "RAW",
            source: memInst.index,
            dependent: idInst.index,
            register: writeReg,
            resolved: "stall",
          });
        }
      }
    }

    // Build description
    let description = `Cycle ${cycle + 1}: `;
    const activeStages: string[] = [];
    for (let s = 0; s < 5; s++) {
      if (pipeline[s]) {
        activeStages.push(`${STAGES[s]}=${pipeline[s]!.instruction.raw}`);
      }
    }
    description += activeStages.length > 0 ? activeStages.join(", ") : "Pipeline empty";

    if (stallDetected) {
      description += " [STALL]";
    }
    if (hazards.some((h) => h.resolved === "forward")) {
      description += " [FORWARD]";
    }

    // Record timing for this cycle
    for (let s = 0; s < 5; s++) {
      if (pipeline[s]) {
        const entry = pipeline[s]!;
        if (!timing.has(entry.index)) {
          timing.set(entry.index, []);
        }
        const t = timing.get(entry.index)!;
        while (t.length < cycle) t.push(null);
        t.push(stallDetected && s <= 1 ? "stall" : STAGES[s]);
      }
    }

    // Build timing row for this step
    const timingRow: (PipelineStage | "stall" | null)[] = instructions.map((_, idx) => {
      const t = timing.get(idx);
      if (!t || t.length <= cycle) return null;
      return t[cycle];
    });

    steps.push({
      cycle: cycle + 1,
      slots: STAGES.map((stage, i) => ({
        instruction: pipeline[i]?.instruction ?? null,
        stage,
        isStall: stallDetected && i <= 1,
        isForwarding: pipeline[i]?.forwarded ?? false,
        forwardingFrom: pipeline[i]?.forwardSource,
      })),
      hazards,
      description,
      timingRow,
    });

    // Advance pipeline
    if (stallDetected) {
      // Stall: freeze IF and ID, advance EX/MEM/WB
      pipeline[4] = pipeline[3];
      pipeline[3] = pipeline[2];
      pipeline[2] = null; // Bubble
    } else {
      // Normal advance: shift everything forward
      pipeline[4] = pipeline[3];
      pipeline[3] = pipeline[2];
      pipeline[2] = pipeline[1];
      pipeline[1] = pipeline[0];
      pipeline[0] = null;

      // Fetch next instruction
      if (nextInstructionIndex < instructions.length) {
        pipeline[0] = {
          instruction: instructions[nextInstructionIndex],
          index: nextInstructionIndex,
          currentStage: 0,
          stalled: false,
          forwarded: false,
        };
        nextInstructionIndex++;
      }
    }

    // Check if pipeline is drained
    if (nextInstructionIndex >= instructions.length && pipeline.every((s) => s === null)) {
      break;
    }

    cycle++;
  }

  return steps;
}
