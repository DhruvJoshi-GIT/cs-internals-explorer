export type Opcode = "ADD" | "SUB" | "LW" | "SW" | "BEQ" | "NOP";

export interface Instruction {
  raw: string;
  opcode: Opcode;
  rd?: string;
  rs?: string;
  rt?: string;
  immediate?: number;
  label?: string;
}

export type PipelineStage = "IF" | "ID" | "EX" | "MEM" | "WB";
export const STAGES: PipelineStage[] = ["IF", "ID", "EX", "MEM", "WB"];

export const STAGE_COLORS: Record<PipelineStage, string> = {
  IF: "#3B82F6",
  ID: "#A855F7",
  EX: "#FACC15",
  MEM: "#F97316",
  WB: "#22C55E",
};

export interface PipelineSlot {
  instruction: Instruction | null;
  stage: PipelineStage;
  isStall: boolean;
  isForwarding: boolean;
  forwardingFrom?: string;
}

export interface HazardInfo {
  type: "RAW";
  source: number;
  dependent: number;
  register: string;
  resolved: "stall" | "forward";
}

export interface PipelineStep {
  cycle: number;
  slots: PipelineSlot[];
  hazards: HazardInfo[];
  description: string;
  // For timing diagram: which instruction is in which stage at this cycle
  timingRow: (PipelineStage | "stall" | null)[];
}

export interface PipelineState {
  instructions: Instruction[];
  steps: PipelineStep[];
  registerFile: Record<string, number>;
}
