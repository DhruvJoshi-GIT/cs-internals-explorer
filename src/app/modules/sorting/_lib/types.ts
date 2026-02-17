export type SortStepType =
  | "compare"
  | "swap"
  | "set"
  | "pivot"
  | "sorted"
  | "merge-write"
  | "bucket-place"
  | "done";

export interface SortStep {
  type: SortStepType;
  array: number[];
  indices: number[];
  description: string;
  comparisons: number;
  swaps: number;
}

export type SortAlgorithm = "bubble" | "merge" | "quick" | "heap" | "radix";

export interface AlgorithmInfo {
  id: SortAlgorithm;
  name: string;
  timeAvg: string;
  timeBest: string;
  timeWorst: string;
  space: string;
  stable: boolean;
  description: string;
}

export const ALGORITHM_INFO: Record<SortAlgorithm, AlgorithmInfo> = {
  bubble: {
    id: "bubble",
    name: "Bubble Sort",
    timeAvg: "O(n²)",
    timeBest: "O(n)",
    timeWorst: "O(n²)",
    space: "O(1)",
    stable: true,
    description:
      "Repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.",
  },
  merge: {
    id: "merge",
    name: "Merge Sort",
    timeAvg: "O(n log n)",
    timeBest: "O(n log n)",
    timeWorst: "O(n log n)",
    space: "O(n)",
    stable: true,
    description:
      "Divides the array into halves, recursively sorts them, then merges the sorted halves back together.",
  },
  quick: {
    id: "quick",
    name: "Quick Sort",
    timeAvg: "O(n log n)",
    timeBest: "O(n log n)",
    timeWorst: "O(n²)",
    space: "O(log n)",
    stable: false,
    description:
      "Selects a pivot, partitions the array around it, and recursively sorts the partitions.",
  },
  heap: {
    id: "heap",
    name: "Heap Sort",
    timeAvg: "O(n log n)",
    timeBest: "O(n log n)",
    timeWorst: "O(n log n)",
    space: "O(1)",
    stable: false,
    description:
      "Builds a max-heap from the array, then repeatedly extracts the maximum element to build the sorted result.",
  },
  radix: {
    id: "radix",
    name: "Radix Sort",
    timeAvg: "O(nk)",
    timeBest: "O(nk)",
    timeWorst: "O(nk)",
    space: "O(n + k)",
    stable: true,
    description:
      "Sorts integers by processing individual digits, from least significant to most significant, using counting sort as a subroutine.",
  },
};
