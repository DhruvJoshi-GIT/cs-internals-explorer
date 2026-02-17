export interface ModuleInfo {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  path: string;
  icon: string;
  color: string;
  domain: string;
}

export const MODULES: ModuleInfo[] = [
  {
    id: "sorting",
    title: "Sorting Algorithms",
    subtitle: "Domain 4: Algorithms & Data Structures",
    description:
      "Watch bubble, merge, quick, heap, and radix sort race side-by-side. Control speed, inject your own arrays, and see exactly why O(n log n) beats O(n²).",
    path: "/modules/sorting",
    icon: "↕",
    color: "#3B82F6",
    domain: "Algorithms",
  },
  {
    id: "cpu-pipelining",
    title: "CPU Pipelining",
    subtitle: "Domain 2: CPU Architecture",
    description:
      "Step through a 5-stage MIPS pipeline clock by clock. See data hazards form, watch forwarding paths activate, and understand why stalls cost cycles.",
    path: "/modules/cpu-pipelining",
    icon: "⚙",
    color: "#A855F7",
    domain: "Architecture",
  },
  {
    id: "btree-indexing",
    title: "B+ Tree Indexing",
    subtitle: "Domain 5: Database Internals",
    description:
      "Insert, delete, and search a B+ tree with animated node splits and merges. See why databases choose B+ trees for disk-friendly ordered access.",
    path: "/modules/btree-indexing",
    icon: "🌳",
    color: "#22C55E",
    domain: "Databases",
  },
];
