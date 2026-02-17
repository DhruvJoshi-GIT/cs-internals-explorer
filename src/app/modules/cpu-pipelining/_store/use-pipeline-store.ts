import { create } from "zustand";
import type { Instruction, PipelineStep } from "../_lib/types";
import type { ModuleMode } from "@/types/animation";
import { parseProgram, EXAMPLE_PROGRAMS } from "../_lib/instruction-parser";
import { simulatePipeline } from "../_lib/pipeline-engine";

interface PipelineState {
  mode: ModuleMode;
  source: string;
  instructions: Instruction[];
  steps: PipelineStep[];
  currentStep: number;
  enableForwarding: boolean;
  showHazards: boolean;

  setMode: (mode: ModuleMode) => void;
  setSource: (source: string) => void;
  setEnableForwarding: (enable: boolean) => void;
  setShowHazards: (show: boolean) => void;
  loadExample: (name: string) => void;
  simulate: () => void;
  setCurrentStep: (step: number) => void;
}

const DEFAULT_SOURCE = EXAMPLE_PROGRAMS["RAW Hazard"];

export const usePipelineStore = create<PipelineState>((set, get) => ({
  mode: "experiment",
  source: DEFAULT_SOURCE,
  instructions: parseProgram(DEFAULT_SOURCE),
  steps: [],
  currentStep: 0,
  enableForwarding: false,
  showHazards: true,

  setMode: (mode) => set({ mode }),

  setSource: (source) => {
    const instructions = parseProgram(source);
    set({ source, instructions });
    get().simulate();
  },

  setEnableForwarding: (enableForwarding) => {
    set({ enableForwarding });
    get().simulate();
  },

  setShowHazards: (showHazards) => set({ showHazards }),

  loadExample: (name) => {
    const source = EXAMPLE_PROGRAMS[name];
    if (source) {
      get().setSource(source);
    }
  },

  simulate: () => {
    const { instructions, enableForwarding } = get();
    const steps = simulatePipeline(instructions, enableForwarding);
    set({ steps, currentStep: 0 });
  },

  setCurrentStep: (currentStep) => set({ currentStep }),
}));
