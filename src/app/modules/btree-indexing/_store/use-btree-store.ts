import { create } from "zustand";
import type { BTreeStep } from "../_lib/types";
import type { ModuleMode } from "@/types/animation";
import {
  BPlusTree,
  generateInsertSteps,
  generateSearchSteps,
  generateDeleteSteps,
} from "../_lib/bplus-tree-engine";

type OperationType = "insert" | "search" | "delete";

interface BTreeState {
  mode: ModuleMode;
  order: number;
  tree: BPlusTree;
  steps: BTreeStep[];
  currentStep: number;
  operationType: OperationType;
  inputValue: string;
  history: number[];

  setMode: (mode: ModuleMode) => void;
  setOrder: (order: number) => void;
  setOperationType: (op: OperationType) => void;
  setInputValue: (value: string) => void;
  executeOperation: () => void;
  buildFromKeys: (keys: number[]) => void;
  setCurrentStep: (step: number) => void;
  resetTree: () => void;
}

function buildTree(order: number, keys: number[]): { tree: BPlusTree; steps: BTreeStep[] } {
  const tree = new BPlusTree(order);
  let allSteps: BTreeStep[] = [];
  for (const key of keys) {
    const insertSteps = generateInsertSteps(tree, key);
    allSteps = allSteps.concat(insertSteps);
  }
  return { tree, steps: allSteps };
}

export const useBTreeStore = create<BTreeState>((set, get) => ({
  mode: "experiment",
  order: 4,
  tree: new BPlusTree(4),
  steps: [],
  currentStep: 0,
  operationType: "insert",
  inputValue: "",
  history: [],

  setMode: (mode) => set({ mode }),

  setOrder: (order) => {
    const { history } = get();
    const { tree, steps } = buildTree(order, history);
    set({ order, tree, steps, currentStep: Math.max(0, steps.length - 1) });
  },

  setOperationType: (operationType) => set({ operationType }),
  setInputValue: (inputValue) => set({ inputValue }),

  executeOperation: () => {
    const { tree, operationType, inputValue, history } = get();
    const key = parseInt(inputValue, 10);
    if (isNaN(key)) return;

    let steps: BTreeStep[];
    let newHistory = [...history];

    switch (operationType) {
      case "insert":
        steps = generateInsertSteps(tree, key);
        newHistory.push(key);
        break;
      case "search":
        steps = generateSearchSteps(tree, key);
        break;
      case "delete":
        steps = generateDeleteSteps(tree, key);
        newHistory = newHistory.filter((k) => k !== key);
        break;
      default:
        return;
    }

    set({
      steps,
      currentStep: 0,
      inputValue: "",
      history: newHistory,
    });
  },

  buildFromKeys: (keys) => {
    const { order } = get();
    const { tree, steps } = buildTree(order, keys);
    set({
      tree,
      steps,
      currentStep: Math.max(0, steps.length - 1),
      history: [...keys],
    });
  },

  setCurrentStep: (currentStep) => set({ currentStep }),

  resetTree: () => {
    const { order } = get();
    set({
      tree: new BPlusTree(order),
      steps: [],
      currentStep: 0,
      history: [],
      inputValue: "",
    });
  },
}));
