"use client";

import { ALGORITHM_INFO, type SortAlgorithm } from "../_lib/types";
import { cn } from "@/lib/utils/cn";

interface ComplexityChartProps {
  selected: SortAlgorithm;
  compare?: SortAlgorithm | null;
  className?: string;
}

export function ComplexityChart({ selected, compare, className }: ComplexityChartProps) {
  const algorithms = compare
    ? [ALGORITHM_INFO[selected], ALGORITHM_INFO[compare]]
    : [ALGORITHM_INFO[selected]];

  return (
    <div className={cn("rounded-lg border border-border bg-card p-4", className)}>
      <h3 className="mb-3 text-sm font-semibold">Complexity Analysis</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="pb-2 pr-4">Algorithm</th>
              <th className="pb-2 pr-4">Best</th>
              <th className="pb-2 pr-4">Average</th>
              <th className="pb-2 pr-4">Worst</th>
              <th className="pb-2 pr-4">Space</th>
              <th className="pb-2">Stable</th>
            </tr>
          </thead>
          <tbody>
            {algorithms.map((alg) => (
              <tr key={alg.id} className="border-b border-border/50 last:border-0">
                <td className="py-2 pr-4 font-medium">{alg.name}</td>
                <td className="py-2 pr-4 font-mono text-green-500">{alg.timeBest}</td>
                <td className="py-2 pr-4 font-mono text-yellow-500">{alg.timeAvg}</td>
                <td className="py-2 pr-4 font-mono text-red-500">{alg.timeWorst}</td>
                <td className="py-2 pr-4 font-mono">{alg.space}</td>
                <td className="py-2">{alg.stable ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
