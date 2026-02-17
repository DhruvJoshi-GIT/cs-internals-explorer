"use client";

import { useCallback, useRef, useState } from "react";
import { useAnimationFrame } from "./use-animation-frame";
import type { PlaybackState } from "@/types/animation";

interface UseAnimationTimerOptions {
  tickIntervalMs: number;
  totalSteps: number;
  onTick: (step: number) => void;
}

export function useAnimationTimer({
  tickIntervalMs,
  totalSteps,
  onTick,
}: UseAnimationTimerOptions) {
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const [currentStep, setCurrentStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const accumulatorRef = useRef(0);
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  const advanceTo = useCallback(
    (step: number) => {
      setCurrentStep(step);
      onTickRef.current(step);
    },
    []
  );

  useAnimationFrame(
    (delta) => {
      accumulatorRef.current += delta * speed;
      if (accumulatorRef.current >= tickIntervalMs) {
        accumulatorRef.current -= tickIntervalMs;
        setCurrentStep((prev) => {
          const next = prev + 1;
          if (next >= totalSteps) {
            setPlaybackState("finished");
            onTickRef.current(totalSteps - 1);
            return totalSteps - 1;
          }
          onTickRef.current(next);
          return next;
        });
      }
    },
    playbackState === "playing"
  );

  const play = useCallback(() => {
    setPlaybackState((prev) => {
      if (prev === "finished") {
        setCurrentStep(0);
        accumulatorRef.current = 0;
        onTickRef.current(0);
      }
      return "playing";
    });
  }, []);

  const pause = useCallback(() => {
    setPlaybackState("paused");
    accumulatorRef.current = 0;
  }, []);

  const step = useCallback(() => {
    setPlaybackState("paused");
    accumulatorRef.current = 0;
    setCurrentStep((prev) => {
      const next = Math.min(prev + 1, totalSteps - 1);
      onTickRef.current(next);
      if (next >= totalSteps - 1) setPlaybackState("finished");
      return next;
    });
  }, [totalSteps]);

  const stepBack = useCallback(() => {
    setPlaybackState("paused");
    accumulatorRef.current = 0;
    setCurrentStep((prev) => {
      const next = Math.max(prev - 1, 0);
      onTickRef.current(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setPlaybackState("idle");
    setCurrentStep(0);
    accumulatorRef.current = 0;
    onTickRef.current(0);
  }, []);

  const goToStep = useCallback(
    (s: number) => {
      const clamped = Math.max(0, Math.min(s, totalSteps - 1));
      setCurrentStep(clamped);
      onTickRef.current(clamped);
      if (clamped >= totalSteps - 1) setPlaybackState("finished");
    },
    [totalSteps]
  );

  return {
    playbackState,
    currentStep,
    totalSteps,
    speed,
    play,
    pause,
    step,
    stepBack,
    reset,
    setSpeed,
    goToStep,
  };
}
