export const ANIMATION_COLORS = {
  comparing: "#FACC15",
  swapping: "#EF4444",
  sorted: "#22C55E",
  highlighted: "#3B82F6",
  pivot: "#A855F7",
  splitting: "#F97316",
  idle: "#E2E8F0",
} as const;

export type AnimationColorKey = keyof typeof ANIMATION_COLORS;
