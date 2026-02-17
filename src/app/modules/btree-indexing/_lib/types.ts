export interface BPlusTreeNode {
  id: string;
  keys: number[];
  children: string[];
  isLeaf: boolean;
  next: string | null; // Leaf linked list pointer
}

export type BTreeStepType =
  | "visit"
  | "found"
  | "not-found"
  | "insert"
  | "split"
  | "merge"
  | "delete"
  | "redistribute"
  | "done";

export interface BTreeStep {
  type: BTreeStepType;
  nodes: Record<string, BPlusTreeNode>;
  rootId: string;
  highlightedNodeIds: string[];
  highlightedKeys: number[];
  description: string;
}

export interface TreeLayoutNode {
  id: string;
  keys: number[];
  isLeaf: boolean;
  x: number;
  y: number;
  width: number;
  children: TreeLayoutNode[];
  next: string | null;
}
