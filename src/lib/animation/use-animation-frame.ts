"use client";

import { useEffect, useRef } from "react";

export function useAnimationFrame(
  callback: (delta: number) => void,
  isActive: boolean
) {
  const callbackRef = useRef(callback);
  const frameRef = useRef<number>(0);
  const previousTimeRef = useRef<number>(0);

  callbackRef.current = callback;

  useEffect(() => {
    if (!isActive) return;

    const animate = (time: number) => {
      if (previousTimeRef.current) {
        const delta = time - previousTimeRef.current;
        callbackRef.current(delta);
      }
      previousTimeRef.current = time;
      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameRef.current);
      previousTimeRef.current = 0;
    };
  }, [isActive]);
}
