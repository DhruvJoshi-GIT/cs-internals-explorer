import { create } from "zustand";
import type { SortAlgorithm, SortStep } from "../_lib/types";
import type { ModuleMode } from "@/types/animation";
import { generateSortSteps } from "../_lib/sorting-algorithms";

function generateRandomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 100) + 1);
}

interface SortingState {
  mode: ModuleMode;
  algorithm: SortAlgorithm;
  compareAlgorithm: SortAlgorithm | null;
  inputArray: number[];
  arraySize: number;
  steps: SortStep[];
  compareSteps: SortStep[];
  currentStep: number;
  compareCurrentStep: number;

  setMode: (mode: ModuleMode) => void;
  setAlgorithm: (alg: SortAlgorithm) => void;
  setCompareAlgorithm: (alg: SortAlgorithm | null) => void;
  setArraySize: (size: number) => void;
  setInputArray: (arr: number[]) => void;
  generateNewArray: () => void;
  computeSteps: () => void;
  setCurrentStep: (step: number) => void;
  setCompareCurrentStep: (step: number) => void;
}

export const useSortingStore = create<SortingState>((set, get) => ({
  mode: "experiment",
  algorithm: "bubble",
  compareAlgorithm: null,
  inputArray: generateRandomArray(30),
  arraySize: 30,
  steps: [],
  compareSteps: [],
  currentStep: 0,
  compareCurrentStep: 0,

  setMode: (mode) => set({ mode }),

  setAlgorithm: (algorithm) => {
    set({ algorithm });
    get().computeSteps();
  },

  setCompareAlgorithm: (compareAlgorithm) => {
    set({ compareAlgorithm });
    if (compareAlgorithm) {
      const compareSteps = generateSortSteps(compareAlgorithm, get().inputArray);
      set({ compareSteps, compareCurrentStep: 0 });
    } else {
      set({ compareSteps: [], compareCurrentStep: 0 });
    }
  },

  setArraySize: (arraySize) => {
    const inputArray = generateRandomArray(arraySize);
    set({ arraySize, inputArray });
    get().computeSteps();
  },

  setInputArray: (inputArray) => {
    set({ inputArray, arraySize: inputArray.length });
    get().computeSteps();
  },

  generateNewArray: () => {
    const inputArray = generateRandomArray(get().arraySize);
    set({ inputArray });
    get().computeSteps();
  },

  computeSteps: () => {
    const { algorithm, compareAlgorithm, inputArray } = get();
    const steps = generateSortSteps(algorithm, inputArray);
    const compareSteps = compareAlgorithm
      ? generateSortSteps(compareAlgorithm, inputArray)
      : [];
    set({ steps, compareSteps, currentStep: 0, compareCurrentStep: 0 });
  },

  setCurrentStep: (currentStep) => set({ currentStep }),
  setCompareCurrentStep: (compareCurrentStep) => set({ compareCurrentStep }),
}));
