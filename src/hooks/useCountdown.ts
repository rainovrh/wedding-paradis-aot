"use client";

import { useEffect, useState } from "react";
import type { EventPhase } from "@/types/wedding";

export interface CountdownState {
  isMounted: boolean;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  phase: EventPhase;
}

const INITIAL_SSR_STATE: CountdownState = {
  isMounted: false,
  days: "--",
  hours: "--",
  minutes: "--",
  seconds: "--",
  phase: "UPCOMING",
};

function computeCountdownSnapshot(
  targetIso: string,
  endIso: string
): CountdownState {
  const targetMs = Date.parse(targetIso);
  const endMs = Date.parse(endIso);
  const nowMs = Date.now();

  if (Number.isNaN(targetMs) || Number.isNaN(endMs)) {
    return {
      isMounted: true,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      phase: "UPCOMING",
    };
  }

  if (nowMs >= endMs) {
    return {
      isMounted: true,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      phase: "CONCLUDED",
    };
  }

  if (nowMs >= targetMs) {
    return {
      isMounted: true,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      phase: "LIVE_TODAY",
    };
  }

  const remainingMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isMounted: true,
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    phase: "UPCOMING",
  };
}

/**
 * Hydration-safe & cacheComponents-compatible countdown hook anchored to
 * explicit ISO-8601 WIB timestamps. Defers `Date.now()` strictly to client timers.
 */
export function useCountdown(
  targetIso: string,
  endIso: string,
  overridePhase?: EventPhase | null
): CountdownState {
  const [snapshot, setSnapshot] = useState<CountdownState>(INITIAL_SSR_STATE);

  useEffect(() => {
    const update = () => {
      setSnapshot(computeCountdownSnapshot(targetIso, endIso));
    };

    const initialTimer = window.setTimeout(update, 0);
    const intervalId = window.setInterval(update, 1000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [targetIso, endIso]);

  const effectivePhase = overridePhase ?? snapshot.phase;

  if (effectivePhase === "LIVE_TODAY" || effectivePhase === "CONCLUDED") {
    return {
      isMounted: snapshot.isMounted,
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      phase: effectivePhase,
    };
  }

  return {
    ...snapshot,
    phase: effectivePhase,
  };
}
