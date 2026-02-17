import type { BPlusTreeNode, TreeLayoutNode } from "./types";

const NODE_KEY_WIDTH = 36;
const NODE_PADDING = 8;
const NODE_HEIGHT = 36;
const LEVEL_GAP = 70;
const SIBLING_GAP = 16;

function getNodeWidth(keyCount: number): number {
  return Math.max(NODE_KEY_WIDTH, keyCount * NODE_KEY_WIDTH + NODE_PADDING * 2);
}

export function computeTreeLayout(
  nodes: Record<string, BPlusTreeNode>,
  rootId: string
): TreeLayoutNode | null {
  if (!nodes[rootId]) return null;

  function buildLayoutTree(
    nodeId: string,
    depth: number
  ): TreeLayoutNode {
    const node = nodes[nodeId];
    const width = getNodeWidth(node.keys.length);

    const layoutChildren = node.isLeaf
      ? []
      : node.children
          .filter((childId) => nodes[childId])
          .map((childId) => buildLayoutTree(childId, depth + 1));

    return {
      id: node.id,
      keys: node.keys,
      isLeaf: node.isLeaf,
      x: 0,
      y: depth * LEVEL_GAP,
      width,
      children: layoutChildren,
      next: node.next,
    };
  }

  const tree = buildLayoutTree(rootId, 0);
  assignXPositions(tree, 0);

  // Center the tree
  const { minX, maxX } = getBounds(tree);
  const offset = -(minX + maxX) / 2;
  shiftX(tree, offset);

  return tree;
}

function getSubtreeWidth(node: TreeLayoutNode): number {
  if (node.children.length === 0) {
    return node.width;
  }

  let totalWidth = 0;
  for (let i = 0; i < node.children.length; i++) {
    totalWidth += getSubtreeWidth(node.children[i]);
    if (i < node.children.length - 1) {
      totalWidth += SIBLING_GAP;
    }
  }
  return Math.max(totalWidth, node.width);
}

function assignXPositions(node: TreeLayoutNode, leftEdge: number): void {
  if (node.children.length === 0) {
    node.x = leftEdge + node.width / 2;
    return;
  }

  const subtreeWidth = getSubtreeWidth(node);
  let childLeft = leftEdge + (subtreeWidth - getTotalChildrenWidth(node)) / 2;

  for (const child of node.children) {
    const childWidth = getSubtreeWidth(child);
    assignXPositions(child, childLeft);
    childLeft += childWidth + SIBLING_GAP;
  }

  // Center parent over children
  const firstChild = node.children[0];
  const lastChild = node.children[node.children.length - 1];
  node.x = (firstChild.x + lastChild.x) / 2;
}

function getTotalChildrenWidth(node: TreeLayoutNode): number {
  let total = 0;
  for (let i = 0; i < node.children.length; i++) {
    total += getSubtreeWidth(node.children[i]);
    if (i < node.children.length - 1) total += SIBLING_GAP;
  }
  return total;
}

function getBounds(node: TreeLayoutNode): { minX: number; maxX: number } {
  let minX = node.x - node.width / 2;
  let maxX = node.x + node.width / 2;

  for (const child of node.children) {
    const childBounds = getBounds(child);
    minX = Math.min(minX, childBounds.minX);
    maxX = Math.max(maxX, childBounds.maxX);
  }

  return { minX, maxX };
}

function shiftX(node: TreeLayoutNode, offset: number): void {
  node.x += offset;
  for (const child of node.children) {
    shiftX(child, offset);
  }
}

export { NODE_HEIGHT, LEVEL_GAP };
