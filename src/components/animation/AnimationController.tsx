"use client";

import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import type { PlaybackState } from "@/types/animation";
import { cn } from "@/lib/utils/cn";

interface AnimationControllerProps {
  playbackState: PlaybackState;
  currentStep: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onStepBack: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onGoToStep?: (step: number) => void;
  className?: string;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4];

export function AnimationController({
  playbackState,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onStep,
  onStepBack,
  onReset,
  onSpeedChange,
  onGoToStep,
  className,
}: AnimationControllerProps) {
  const isPlaying = playbackState === "playing";
  const isFinished = playbackState === "finished";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3",
        className
      )}
    >
      {/* Transport controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          title="Reset"
          aria-label="Reset"
        >
          ⏮
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onStepBack}
          disabled={currentStep <= 0}
          title="Step back"
          aria-label="Step back"
        >
          ⏪
        </Button>
        <Button
          variant={isPlaying ? "secondary" : "primary"}
          size="sm"
          onClick={isPlaying ? onPause : onPlay}
          title={isPlaying ? "Pause" : isFinished ? "Replay" : "Play"}
          aria-label={isPlaying ? "Pause" : isFinished ? "Replay" : "Play"}
        >
          {isPlaying ? "⏸" : "▶"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onStep}
          disabled={currentStep >= totalSteps - 1}
          title="Step forward"
          aria-label="Step forward"
        >
          ⏩
        </Button>
      </div>

      {/* Progress */}
      <div className="flex flex-1 items-center gap-3 min-w-[200px]">
        <input
          type="range"
          min={0}
          max={Math.max(totalSteps - 1, 0)}
          value={currentStep}
          onChange={(e) => onGoToStep?.(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-primary"
          aria-label="Step progress"
        />
        <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
          {currentStep + 1}/{totalSteps}
        </span>
      </div>

      {/* Speed */}
      <div className="flex items-center gap-1">
        {SPEED_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={cn(
              "rounded px-1.5 py-0.5 text-xs font-mono transition-colors",
              speed === s
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent"
            )}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
