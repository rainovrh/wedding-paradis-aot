"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Provides lightweight Framer Motion domAnimation features and respects
 * the user's OS reduced-motion preferences across the application.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
