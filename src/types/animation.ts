export type PlaybackState = "idle" | "playing" | "paused" | "finished";

export interface AnimationState {
  playbackState: PlaybackState;
  currentStep: number;
  totalSteps: number;
  speed: number;
}

export interface AnimationControls {
  play: () => void;
  pause: () => void;
  step: () => void;
  stepBack: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  goToStep: (step: number) => void;
}

export type ModuleMode = "overview" | "walkthrough" | "experiment";
