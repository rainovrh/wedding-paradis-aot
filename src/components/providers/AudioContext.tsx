"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { weddingConfig } from "@/config/wedding";

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof window.AudioContext;
}

interface WebAudioNodes {
  ctx: globalThis.AudioContext;
  source: MediaElementAudioSourceNode;
  gain: GainNode;
}

interface AudioContextValue {
  isPlaying: boolean;
  isMuted: boolean;
  autoplayBlocked: boolean;
  playWithFadeIn: () => void;
  toggleAudio: () => void;
}

const TARGET_GAIN = 0.45;
const FADE_IN_SECONDS = 1.2;
const FADE_OUT_SECONDS = 0.35;

const ParadisAudioContext = createContext<AudioContextValue | null>(null);

interface AudioProviderProps {
  children: ReactNode;
}

/**
 * Manages the single persistent HTMLAudioElement instance with Web Audio API
 * GainNode fade-in, iOS Safari fallback, visibilitychange auto-pause, and
 * external media (`aot:media-play`) pause coordination.
 */
export function AudioProvider({ children }: AudioProviderProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<WebAudioNodes | null>(null);
  const webAudioFailedRef = useRef<boolean>(false);
  const pauseTimerRef = useRef<number | null>(null);

  const isPlayingRef = useRef<boolean>(false);
  const userMutedRef = useRef<boolean>(false);
  const pausedByVisibilityRef = useRef<boolean>(false);
  const pausedByMediaRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const clearPendingPause = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined") {
      return null;
    }
    if (!audioRef.current) {
      const audio = new Audio();
      audio.src = weddingConfig.audio.src;
      audio.loop = true;
      audio.preload = "none";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const ensureWebAudioNodes = useCallback(
    (audio: HTMLAudioElement): WebAudioNodes | null => {
      if (webAudioFailedRef.current || typeof window === "undefined") {
        return null;
      }
      if (webAudioRef.current) {
        return webAudioRef.current;
      }

      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as WindowWithWebkitAudio).webkitAudioContext;

        if (!AudioCtxCtor) {
          webAudioFailedRef.current = true;
          return null;
        }

        const ctx = new AudioCtxCtor();
        const source = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0, ctx.currentTime);

        source.connect(gain);
        gain.connect(ctx.destination);

        const nodes: WebAudioNodes = { ctx, source, gain };
        webAudioRef.current = nodes;
        return nodes;
      } catch {
        webAudioFailedRef.current = true;
        return null;
      }
    },
    []
  );

  const startPlaybackSync = useCallback(
    (fadeIn: boolean) => {
      clearPendingPause();
      const audio = ensureAudioElement();
      if (!audio) {
        return;
      }

      const nodes = ensureWebAudioNodes(audio);
      if (nodes) {
        try {
          if (nodes.ctx.state === "suspended") {
            void nodes.ctx.resume().catch(() => {
              // Ignore resume failures; direct audio element handles fallback if needed.
            });
          }
          const now = nodes.ctx.currentTime;
          nodes.gain.gain.cancelScheduledValues(now);
          if (fadeIn) {
            nodes.gain.gain.setValueAtTime(0.0, now);
            nodes.gain.gain.linearRampToValueAtTime(
              TARGET_GAIN,
              now + FADE_IN_SECONDS
            );
          } else {
            nodes.gain.gain.setValueAtTime(TARGET_GAIN, now);
          }
        } catch {
          // Proceed with direct audio.play() without mutating audio.volume (read-only on iOS).
        }
      }

      try {
        const playResult = audio.play();
        if (playResult !== undefined) {
          playResult
            .then(() => {
              isPlayingRef.current = true;
              setIsPlaying(true);
              setAutoplayBlocked(false);
            })
            .catch(() => {
              isPlayingRef.current = false;
              setIsPlaying(false);
              setAutoplayBlocked(true);
            });
        } else {
          isPlayingRef.current = true;
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }
      } catch {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setAutoplayBlocked(true);
      }
    },
    [clearPendingPause, ensureAudioElement, ensureWebAudioNodes]
  );

  const pausePlayback = useCallback(
    (smoothFade: boolean) => {
      clearPendingPause();
      const audio = audioRef.current;
      if (!audio) {
        return;
      }

      isPlayingRef.current = false;
      setIsPlaying(false);

      const nodes = webAudioRef.current;
      if (smoothFade && nodes && nodes.ctx.state === "running") {
        try {
          const now = nodes.ctx.currentTime;
          nodes.gain.gain.cancelScheduledValues(now);
          nodes.gain.gain.setValueAtTime(nodes.gain.gain.value, now);
          nodes.gain.gain.linearRampToValueAtTime(0.0, now + FADE_OUT_SECONDS);
          pauseTimerRef.current = window.setTimeout(() => {
            audio.pause();
            pauseTimerRef.current = null;
          }, FADE_OUT_SECONDS * 1000);
          return;
        } catch {
          // Fall back to immediate pause below.
        }
      }

      audio.pause();
    },
    [clearPendingPause]
  );

  /**
   * Synchronously starts audio inside a direct user gesture call stack and ramps
   * volume from 0.0 to 0.45 over 1200ms via Web Audio GainNode when supported.
   */
  const playWithFadeIn = useCallback(() => {
    userMutedRef.current = false;
    pausedByVisibilityRef.current = false;
    pausedByMediaRef.current = false;
    setIsMuted(false);
    startPlaybackSync(true);
  }, [startPlaybackSync]);

  const toggleAudio = useCallback(() => {
    if (isPlayingRef.current) {
      userMutedRef.current = true;
      setIsMuted(true);
      pausePlayback(true);
      return;
    }

    userMutedRef.current = false;
    pausedByVisibilityRef.current = false;
    pausedByMediaRef.current = false;
    setIsMuted(false);
    startPlaybackSync(true);
  }, [pausePlayback, startPlaybackSync]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isPlayingRef.current) {
          pausedByVisibilityRef.current = true;
          pausePlayback(false);
        }
        return;
      }

      if (
        pausedByVisibilityRef.current &&
        !userMutedRef.current &&
        !pausedByMediaRef.current
      ) {
        pausedByVisibilityRef.current = false;
        startPlaybackSync(true);
      }
    };

    const handleExternalMediaPlay = () => {
      if (isPlayingRef.current) {
        pausedByMediaRef.current = true;
        pausePlayback(true);
      }
    };

    const handleExternalMediaPause = () => {
      if (
        pausedByMediaRef.current &&
        !userMutedRef.current &&
        !document.hidden
      ) {
        pausedByMediaRef.current = false;
        startPlaybackSync(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("aot:media-play", handleExternalMediaPlay);
    window.addEventListener("aot:media-pause", handleExternalMediaPause);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("aot:media-play", handleExternalMediaPlay);
      window.removeEventListener("aot:media-pause", handleExternalMediaPause);
    };
  }, [pausePlayback, startPlaybackSync]);

  useEffect(() => {
    return () => {
      clearPendingPause();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if (webAudioRef.current) {
        void webAudioRef.current.ctx.close().catch(() => {
          // Ignore close errors during unmount.
        });
        webAudioRef.current = null;
      }
    };
  }, [clearPendingPause]);

  const value = useMemo<AudioContextValue>(
    () => ({
      isPlaying,
      isMuted,
      autoplayBlocked,
      playWithFadeIn,
      toggleAudio,
    }),
    [isPlaying, isMuted, autoplayBlocked, playWithFadeIn, toggleAudio]
  );

  return (
    <ParadisAudioContext.Provider value={value}>
      {children}
    </ParadisAudioContext.Provider>
  );
}

/**
 * Consumes AudioContext inside client components. Throws if used outside AudioProvider.
 */
export function useAudio(): AudioContextValue {
  const ctx = useContext(ParadisAudioContext);
  if (!ctx) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return ctx;
}
