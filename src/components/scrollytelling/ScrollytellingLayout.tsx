"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface ScrollStep {
  id: string;
  content: ReactNode;
}

interface ScrollytellingLayoutProps {
  steps: ScrollStep[];
  activeStepId: string;
  onStepChange: (stepId: string) => void;
  visualization: ReactNode;
  className?: string;
}

export function ScrollytellingLayout({
  steps,
  activeStepId,
  onStepChange,
  visualization,
  className,
}: ScrollytellingLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, id) => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
              onStepChange(id);
            }
          });
        },
        { threshold: 0.5 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [steps, onStepChange]);

  return (
    <div className={cn("relative flex gap-8", className)}>
      {/* Scrolling text */}
      <div className="w-full lg:w-2/5 space-y-[50vh]" ref={containerRef}>
        <div className="h-[30vh]" />
        {steps.map((step) => (
          <div
            key={step.id}
            ref={(el) => {
              if (el) stepRefs.current.set(step.id, el);
            }}
            className={cn(
              "rounded-lg border border-border bg-card p-6 transition-opacity duration-300",
              activeStepId === step.id ? "opacity-100" : "opacity-40"
            )}
          >
            {step.content}
          </div>
        ))}
        <div className="h-[40vh]" />
      </div>

      {/* Sticky visualization */}
      <div className="hidden lg:block lg:w-3/5">
        <div className="sticky top-20 h-[calc(100vh-6rem)]">
          {visualization}
        </div>
      </div>
    </div>
  );
}
