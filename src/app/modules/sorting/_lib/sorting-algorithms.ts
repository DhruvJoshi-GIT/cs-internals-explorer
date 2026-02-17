import type { SortStep, SortAlgorithm } from "./types";

function makeStep(
  type: SortStep["type"],
  array: number[],
  indices: number[],
  description: string,
  comparisons: number,
  swaps: number
): SortStep {
  return {
    type,
    array: [...array],
    indices,
    description,
    comparisons,
    swaps,
  };
}

export function* bubbleSort(input: number[]): Generator<SortStep> {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  yield makeStep("compare", arr, [], "Starting Bubble Sort", comparisons, swaps);

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      yield makeStep(
        "compare",
        arr,
        [j, j + 1],
        `Comparing ${arr[j]} and ${arr[j + 1]}`,
        comparisons,
        swaps
      );

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
        yield makeStep(
          "swap",
          arr,
          [j, j + 1],
          `Swapping ${arr[j + 1]} and ${arr[j]}`,
          comparisons,
          swaps
        );
      }
    }
    yield makeStep(
      "sorted",
      arr,
      [n - 1 - i],
      `Element ${arr[n - 1 - i]} is in its final position`,
      comparisons,
      swaps
    );
    if (!swapped) break;
  }

  yield makeStep("done", arr, [], "Bubble Sort complete!", comparisons, swaps);
}

export function* mergeSort(input: number[]): Generator<SortStep> {
  const arr = [...input];
  let comparisons = 0;
  let swaps = 0;

  yield makeStep("compare", arr, [], "Starting Merge Sort", comparisons, swaps);

  function* mergeSortHelper(
    start: number,
    end: number
  ): Generator<SortStep> {
    if (end - start <= 1) return;

    const mid = Math.floor((start + end) / 2);

    yield* mergeSortHelper(start, mid);
    yield* mergeSortHelper(mid, end);

    // Merge
    const left = arr.slice(start, mid);
    const right = arr.slice(mid, end);
    let i = 0,
      j = 0,
      k = start;

    while (i < left.length && j < right.length) {
      comparisons++;
      yield makeStep(
        "compare",
        arr,
        [start + i, mid + j],
        `Comparing ${left[i]} and ${right[j]}`,
        comparisons,
        swaps
      );

      if (left[i] <= right[j]) {
        arr[k] = left[i];
        i++;
      } else {
        arr[k] = right[j];
        j++;
      }
      swaps++;
      yield makeStep(
        "merge-write",
        arr,
        [k],
        `Writing ${arr[k]} to position ${k}`,
        comparisons,
        swaps
      );
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i];
      swaps++;
      yield makeStep(
        "merge-write",
        arr,
        [k],
        `Writing ${arr[k]} to position ${k}`,
        comparisons,
        swaps
      );
      i++;
      k++;
    }

    while (j < right.length) {
      arr[k] = right[j];
      swaps++;
      yield makeStep(
        "merge-write",
        arr,
        [k],
        `Writing ${arr[k]} to position ${k}`,
        comparisons,
        swaps
      );
      j++;
      k++;
    }
  }

  yield* mergeSortHelper(0, arr.length);
  yield makeStep("done", arr, [], "Merge Sort complete!", comparisons, swaps);
}

export function* quickSort(input: number[]): Generator<SortStep> {
  const arr = [...input];
  let comparisons = 0;
  let swaps = 0;

  yield makeStep("compare", arr, [], "Starting Quick Sort", comparisons, swaps);

  function* quickSortHelper(
    low: number,
    high: number
  ): Generator<SortStep> {
    if (low >= high) return;

    // Pivot is last element
    const pivotVal = arr[high];
    yield makeStep(
      "pivot",
      arr,
      [high],
      `Pivot selected: ${pivotVal}`,
      comparisons,
      swaps
    );

    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      yield makeStep(
        "compare",
        arr,
        [j, high],
        `Comparing ${arr[j]} with pivot ${pivotVal}`,
        comparisons,
        swaps
      );

      if (arr[j] < pivotVal) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          yield makeStep(
            "swap",
            arr,
            [i, j],
            `Swapping ${arr[j]} and ${arr[i]}`,
            comparisons,
            swaps
          );
        }
      }
    }

    // Place pivot in correct position
    i++;
    if (i !== high) {
      [arr[i], arr[high]] = [arr[high], arr[i]];
      swaps++;
      yield makeStep(
        "swap",
        arr,
        [i, high],
        `Placing pivot ${pivotVal} at position ${i}`,
        comparisons,
        swaps
      );
    }

    yield makeStep(
      "sorted",
      arr,
      [i],
      `${pivotVal} is in its final position`,
      comparisons,
      swaps
    );

    yield* quickSortHelper(low, i - 1);
    yield* quickSortHelper(i + 1, high);
  }

  yield* quickSortHelper(0, arr.length - 1);
  yield makeStep("done", arr, [], "Quick Sort complete!", comparisons, swaps);
}

export function* heapSort(input: number[]): Generator<SortStep> {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  yield makeStep("compare", arr, [], "Starting Heap Sort — building max heap", comparisons, swaps);

  function* heapify(
    size: number,
    root: number
  ): Generator<SortStep> {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < size) {
      comparisons++;
      yield makeStep(
        "compare",
        arr,
        [left, largest],
        `Comparing ${arr[left]} and ${arr[largest]}`,
        comparisons,
        swaps
      );
      if (arr[left] > arr[largest]) largest = left;
    }

    if (right < size) {
      comparisons++;
      yield makeStep(
        "compare",
        arr,
        [right, largest],
        `Comparing ${arr[right]} and ${arr[largest]}`,
        comparisons,
        swaps
      );
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      yield makeStep(
        "swap",
        arr,
        [root, largest],
        `Swapping ${arr[largest]} and ${arr[root]}`,
        comparisons,
        swaps
      );
      yield* heapify(size, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(n, i);
  }

  // Extract elements from heap
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    swaps++;
    yield makeStep(
      "swap",
      arr,
      [0, i],
      `Moving max ${arr[i]} to position ${i}`,
      comparisons,
      swaps
    );
    yield makeStep(
      "sorted",
      arr,
      [i],
      `${arr[i]} is in its final position`,
      comparisons,
      swaps
    );
    yield* heapify(i, 0);
  }

  yield makeStep("done", arr, [], "Heap Sort complete!", comparisons, swaps);
}

export function* radixSort(input: number[]): Generator<SortStep> {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  yield makeStep("compare", arr, [], "Starting Radix Sort (LSD)", comparisons, swaps);

  const max = Math.max(...arr);
  let exp = 1;

  while (Math.floor(max / exp) > 0) {
    const output = new Array(n);
    const count = new Array(10).fill(0);

    yield makeStep(
      "compare",
      arr,
      [],
      `Processing digit at position ${Math.log10(exp) + 1} (÷${exp})`,
      comparisons,
      swaps
    );

    // Count occurrences
    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      count[digit]++;
      yield makeStep(
        "bucket-place",
        arr,
        [i],
        `${arr[i]} has digit ${digit} → bucket ${digit}`,
        comparisons,
        swaps
      );
    }

    // Cumulative count
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    // Build output
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(arr[i] / exp) % 10;
      output[count[digit] - 1] = arr[i];
      count[digit]--;
    }

    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
      swaps++;
    }

    yield makeStep(
      "merge-write",
      arr,
      [],
      `Array after sorting digit position ${Math.log10(exp) + 1}`,
      comparisons,
      swaps
    );

    exp *= 10;
  }

  yield makeStep("done", arr, [], "Radix Sort complete!", comparisons, swaps);
}

const ALGORITHMS: Record<SortAlgorithm, (input: number[]) => Generator<SortStep>> = {
  bubble: bubbleSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
  radix: radixSort,
};

export function generateSortSteps(
  algorithm: SortAlgorithm,
  input: number[]
): SortStep[] {
  const generator = ALGORITHMS[algorithm](input);
  const steps: SortStep[] = [];
  for (const step of generator) {
    steps.push(step);
  }
  return steps;
}
