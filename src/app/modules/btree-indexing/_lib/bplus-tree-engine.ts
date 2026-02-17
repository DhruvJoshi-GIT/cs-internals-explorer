import type { BPlusTreeNode, BTreeStep } from "./types";

let nodeIdCounter = 0;
function newNodeId(): string {
  return `node-${nodeIdCounter++}`;
}

export function resetNodeIdCounter() {
  nodeIdCounter = 0;
}

function cloneNodes(
  nodes: Record<string, BPlusTreeNode>
): Record<string, BPlusTreeNode> {
  const result: Record<string, BPlusTreeNode> = {};
  for (const [id, node] of Object.entries(nodes)) {
    result[id] = {
      ...node,
      keys: [...node.keys],
      children: [...node.children],
    };
  }
  return result;
}

function makeStep(
  type: BTreeStep["type"],
  nodes: Record<string, BPlusTreeNode>,
  rootId: string,
  highlightedNodeIds: string[],
  highlightedKeys: number[],
  description: string
): BTreeStep {
  return {
    type,
    nodes: cloneNodes(nodes),
    rootId,
    highlightedNodeIds,
    highlightedKeys,
    description,
  };
}

export class BPlusTree {
  order: number;
  nodes: Record<string, BPlusTreeNode>;
  rootId: string;

  constructor(order: number = 4) {
    resetNodeIdCounter();
    this.order = order;
    const rootId = newNodeId();
    this.nodes = {
      [rootId]: {
        id: rootId,
        keys: [],
        children: [],
        isLeaf: true,
        next: null,
      },
    };
    this.rootId = rootId;
  }

  private get maxKeys(): number {
    return this.order - 1;
  }

  *search(key: number): Generator<BTreeStep> {
    let currentId = this.rootId;

    while (currentId) {
      const node = this.nodes[currentId];
      yield makeStep(
        "visit",
        this.nodes,
        this.rootId,
        [currentId],
        [key],
        `Visiting node [${node.keys.join(", ")}] looking for ${key}`
      );

      if (node.isLeaf) {
        if (node.keys.includes(key)) {
          yield makeStep(
            "found",
            this.nodes,
            this.rootId,
            [currentId],
            [key],
            `Found key ${key} in leaf node!`
          );
        } else {
          yield makeStep(
            "not-found",
            this.nodes,
            this.rootId,
            [currentId],
            [key],
            `Key ${key} not found in tree`
          );
        }
        return;
      }

      // Find child to follow
      let childIdx = node.keys.length;
      for (let i = 0; i < node.keys.length; i++) {
        if (key < node.keys[i]) {
          childIdx = i;
          break;
        }
      }
      currentId = node.children[childIdx];
    }
  }

  *insert(key: number): Generator<BTreeStep> {
    yield makeStep(
      "visit",
      this.nodes,
      this.rootId,
      [],
      [key],
      `Inserting key ${key}`
    );

    // Find the leaf node
    const path: string[] = [];
    let currentId = this.rootId;

    while (currentId) {
      const node = this.nodes[currentId];
      path.push(currentId);

      yield makeStep(
        "visit",
        this.nodes,
        this.rootId,
        [currentId],
        [key],
        `Traversing node [${node.keys.join(", ")}]`
      );

      if (node.isLeaf) break;

      let childIdx = node.keys.length;
      for (let i = 0; i < node.keys.length; i++) {
        if (key < node.keys[i]) {
          childIdx = i;
          break;
        }
      }
      currentId = node.children[childIdx];
    }

    // Insert into leaf
    const leaf = this.nodes[currentId];
    const insertIdx = leaf.keys.findIndex((k) => k > key);
    if (insertIdx === -1) {
      leaf.keys.push(key);
    } else {
      leaf.keys.splice(insertIdx, 0, key);
    }

    yield makeStep(
      "insert",
      this.nodes,
      this.rootId,
      [currentId],
      [key],
      `Inserted ${key} into leaf [${leaf.keys.join(", ")}]`
    );

    // Split if necessary — propagate up
    let nodeToSplit = currentId;
    let pathIdx = path.length - 1;

    while (this.nodes[nodeToSplit].keys.length > this.maxKeys) {
      const node = this.nodes[nodeToSplit];
      const midIdx = Math.floor(node.keys.length / 2);

      const newNodeId = newNodeId_();
      const newNode: BPlusTreeNode = {
        id: newNodeId,
        keys: node.keys.splice(midIdx + (node.isLeaf ? 0 : 1)),
        children: node.isLeaf ? [] : node.children.splice(midIdx + 1),
        isLeaf: node.isLeaf,
        next: node.isLeaf ? node.next : null,
      };

      if (node.isLeaf) {
        node.next = newNodeId;
      }

      this.nodes[newNodeId] = newNode;

      const promoteKey = node.isLeaf
        ? newNode.keys[0]
        : node.keys.pop()!;

      yield makeStep(
        "split",
        this.nodes,
        this.rootId,
        [nodeToSplit, newNodeId],
        [promoteKey],
        `Splitting node. Promoting key ${promoteKey}`
      );

      // Insert into parent
      if (pathIdx <= 0) {
        // Create new root
        const newRootId = newNodeId_();
        this.nodes[newRootId] = {
          id: newRootId,
          keys: [promoteKey],
          children: [nodeToSplit, newNodeId],
          isLeaf: false,
          next: null,
        };
        this.rootId = newRootId;

        yield makeStep(
          "split",
          this.nodes,
          this.rootId,
          [newRootId],
          [promoteKey],
          `Created new root with key ${promoteKey}`
        );
        break;
      }

      const parentId = path[pathIdx - 1];
      const parent = this.nodes[parentId];

      const insertPos = parent.keys.findIndex((k) => k > promoteKey);
      if (insertPos === -1) {
        parent.keys.push(promoteKey);
        parent.children.push(newNodeId);
      } else {
        parent.keys.splice(insertPos, 0, promoteKey);
        parent.children.splice(insertPos + 1, 0, newNodeId);
      }

      nodeToSplit = parentId;
      pathIdx--;
    }

    yield makeStep(
      "done",
      this.nodes,
      this.rootId,
      [],
      [key],
      `Insert of ${key} complete`
    );
  }

  *deleteKey(key: number): Generator<BTreeStep> {
    yield makeStep(
      "visit",
      this.nodes,
      this.rootId,
      [],
      [key],
      `Deleting key ${key}`
    );

    // Find the leaf
    const path: string[] = [];
    let currentId = this.rootId;

    while (currentId) {
      const node = this.nodes[currentId];
      path.push(currentId);

      yield makeStep(
        "visit",
        this.nodes,
        this.rootId,
        [currentId],
        [key],
        `Searching for key ${key} in node [${node.keys.join(", ")}]`
      );

      if (node.isLeaf) break;

      let childIdx = node.keys.length;
      for (let i = 0; i < node.keys.length; i++) {
        if (key < node.keys[i]) {
          childIdx = i;
          break;
        }
      }
      currentId = node.children[childIdx];
    }

    const leaf = this.nodes[currentId];
    const keyIdx = leaf.keys.indexOf(key);

    if (keyIdx === -1) {
      yield makeStep(
        "not-found",
        this.nodes,
        this.rootId,
        [currentId],
        [key],
        `Key ${key} not found — nothing to delete`
      );
      return;
    }

    leaf.keys.splice(keyIdx, 1);

    yield makeStep(
      "delete",
      this.nodes,
      this.rootId,
      [currentId],
      [key],
      `Deleted ${key} from leaf [${leaf.keys.join(", ")}]`
    );

    yield makeStep(
      "done",
      this.nodes,
      this.rootId,
      [],
      [key],
      `Delete of ${key} complete`
    );
  }
}

// Separate function to avoid shadowing the imported newNodeId
function newNodeId_(): string {
  return newNodeId();
}

export function generateSearchSteps(
  tree: BPlusTree,
  key: number
): BTreeStep[] {
  return [...tree.search(key)];
}

export function generateInsertSteps(
  tree: BPlusTree,
  key: number
): BTreeStep[] {
  return [...tree.insert(key)];
}

export function generateDeleteSteps(
  tree: BPlusTree,
  key: number
): BTreeStep[] {
  return [...tree.deleteKey(key)];
}
