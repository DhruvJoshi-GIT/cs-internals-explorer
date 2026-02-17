"use client";

import { useMemo } from "react";
import type { BTreeStep, TreeLayoutNode } from "../_lib/types";
import { computeTreeLayout, NODE_HEIGHT } from "../_lib/tree-layout";
import { ANIMATION_COLORS } from "@/lib/constants/colors";
import { cn } from "@/lib/utils/cn";

interface BPlusTreeSVGProps {
  step: BTreeStep | null;
  className?: string;
}

function getNodeColor(
  nodeId: string,
  step: BTreeStep
): string {
  if (!step.highlightedNodeIds.includes(nodeId)) return ANIMATION_COLORS.idle;

  switch (step.type) {
    case "visit":
      return ANIMATION_COLORS.highlighted;
    case "found":
      return ANIMATION_COLORS.sorted;
    case "not-found":
      return ANIMATION_COLORS.swapping;
    case "insert":
      return ANIMATION_COLORS.sorted;
    case "split":
      return ANIMATION_COLORS.splitting;
    case "delete":
      return ANIMATION_COLORS.swapping;
    default:
      return ANIMATION_COLORS.idle;
  }
}

function TreeNode({
  node,
  step,
  highlightedKeys,
}: {
  node: TreeLayoutNode;
  step: BTreeStep;
  highlightedKeys: Set<number>;
}) {
  const color = getNodeColor(node.id, step);
  const isHighlighted = step.highlightedNodeIds.includes(node.id);
  const keyWidth = 32;
  const padding = 6;
  const totalWidth = Math.max(
    keyWidth,
    node.keys.length * keyWidth + padding * 2
  );

  return (
    <g>
      {/* Node rectangle */}
      <rect
        x={node.x - totalWidth / 2}
        y={node.y}
        width={totalWidth}
        height={NODE_HEIGHT}
        rx={6}
        fill={isHighlighted ? color + "20" : "#f8fafc"}
        stroke={isHighlighted ? color : "#cbd5e1"}
        strokeWidth={isHighlighted ? 2 : 1}
        className="transition-all duration-300"
      />

      {/* Keys */}
      {node.keys.map((key, i) => {
        const keyX =
          node.x - totalWidth / 2 + padding + i * keyWidth + keyWidth / 2;
        const isKeyHighlighted = highlightedKeys.has(key);

        return (
          <g key={i}>
            {/* Key divider */}
            {i > 0 && (
              <line
                x1={node.x - totalWidth / 2 + padding + i * keyWidth}
                y1={node.y + 4}
                x2={node.x - totalWidth / 2 + padding + i * keyWidth}
                y2={node.y + NODE_HEIGHT - 4}
                stroke="#e2e8f0"
                strokeWidth={1}
              />
            )}
            <text
              x={keyX}
              y={node.y + NODE_HEIGHT / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={12}
              fontFamily="'JetBrains Mono', monospace"
              fontWeight={isKeyHighlighted ? 700 : 500}
              fill={isKeyHighlighted ? color : "#334155"}
            >
              {key}
            </text>
          </g>
        );
      })}

      {/* Empty node placeholder */}
      {node.keys.length === 0 && (
        <text
          x={node.x}
          y={node.y + NODE_HEIGHT / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={11}
          fill="#94a3b8"
        >
          empty
        </text>
      )}

      {/* Leaf indicator */}
      {node.isLeaf && (
        <text
          x={node.x}
          y={node.y + NODE_HEIGHT + 12}
          textAnchor="middle"
          fontSize={8}
          fill="#94a3b8"
        >
          leaf
        </text>
      )}
    </g>
  );
}

function TreeEdges({ node }: { node: TreeLayoutNode }) {
  return (
    <g>
      {node.children.map((child) => (
        <g key={child.id}>
          <line
            x1={node.x}
            y1={node.y + NODE_HEIGHT}
            x2={child.x}
            y2={child.y}
            stroke="#94a3b8"
            strokeWidth={1.5}
            className="transition-all duration-300"
          />
          {/* Arrow head */}
          <circle
            cx={child.x}
            cy={child.y}
            r={2}
            fill="#94a3b8"
          />
          <TreeEdges node={child} />
        </g>
      ))}
    </g>
  );
}

function LeafLinks({ node, allLeaves }: { node: TreeLayoutNode; allLeaves: TreeLayoutNode[] }) {
  // Draw linked list arrows between consecutive leaves
  return (
    <g>
      {allLeaves.map((leaf, i) => {
        if (i >= allLeaves.length - 1 || !leaf.next) return null;
        const nextLeaf = allLeaves[i + 1];
        if (!nextLeaf) return null;

        const startX = leaf.x + leaf.width / 2 + 4;
        const endX = nextLeaf.x - nextLeaf.width / 2 - 4;
        const y = leaf.y + NODE_HEIGHT + 22;

        return (
          <g key={`link-${i}`}>
            <path
              d={`M${startX} ${y} L${endX - 6} ${y}`}
              fill="none"
              stroke="#60a5fa"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <polygon
              points={`${endX - 6},${y - 3} ${endX},${y} ${endX - 6},${y + 3}`}
              fill="#60a5fa"
            />
          </g>
        );
      })}
    </g>
  );
}

function collectLeaves(node: TreeLayoutNode): TreeLayoutNode[] {
  if (node.isLeaf) return [node];
  const leaves: TreeLayoutNode[] = [];
  for (const child of node.children) {
    leaves.push(...collectLeaves(child));
  }
  return leaves;
}

export function BPlusTreeSVG({ step, className }: BPlusTreeSVGProps) {
  const layoutRoot = useMemo(() => {
    if (!step) return null;
    return computeTreeLayout(step.nodes, step.rootId);
  }, [step]);

  if (!step || !layoutRoot) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border border-border bg-muted/30 p-8 text-sm text-muted-foreground",
          className
        )}
      >
        Insert keys to build the tree
      </div>
    );
  }

  const highlightedKeys = new Set(step.highlightedKeys);
  const leaves = collectLeaves(layoutRoot);

  // Calculate SVG bounds
  function getBounds(node: TreeLayoutNode): { minX: number; maxX: number; maxY: number } {
    let minX = node.x - node.width / 2;
    let maxX = node.x + node.width / 2;
    let maxY = node.y + NODE_HEIGHT;

    for (const child of node.children) {
      const cb = getBounds(child);
      minX = Math.min(minX, cb.minX);
      maxX = Math.max(maxX, cb.maxX);
      maxY = Math.max(maxY, cb.maxY);
    }

    return { minX, maxX, maxY };
  }

  const bounds = getBounds(layoutRoot);
  const padding = 40;
  const viewBox = `${bounds.minX - padding} ${-padding} ${bounds.maxX - bounds.minX + padding * 2} ${bounds.maxY + padding * 2 + 30}`;

  return (
    <svg viewBox={viewBox} className={cn("w-full", className)} style={{ minHeight: 200 }}>
      <TreeEdges node={layoutRoot} />
      <LeafLinks node={layoutRoot} allLeaves={leaves} />
      {renderNodes(layoutRoot, step, highlightedKeys)}
    </svg>
  );
}

function renderNodes(
  node: TreeLayoutNode,
  step: BTreeStep,
  highlightedKeys: Set<number>
): React.ReactNode {
  return (
    <g>
      <TreeNode node={node} step={step} highlightedKeys={highlightedKeys} />
      {node.children.map((child) => (
        <g key={child.id}>{renderNodes(child, step, highlightedKeys)}</g>
      ))}
    </g>
  );
}
