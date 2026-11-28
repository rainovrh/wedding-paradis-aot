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
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type ToastTone = "success" | "info" | "warning" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastRecord extends ToastInput {
  id: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_TOAST_DURATION_MS = 3800;

interface ToastProviderProps {
  children: ReactNode;
}

/**
 * Provides lightweight editorial toast notifications positioned safely at the
 * top viewport so they never collide with the bottom-right AudioController FAB.
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const idCounterRef = useRef<number>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, tone = "info", durationMs = DEFAULT_TOAST_DURATION_MS }: ToastInput) => {
      idCounterRef.current += 1;
      const id = `paradis-toast-${idCounterRef.current}`;

      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);

      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);

      timersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:w-96 sm:items-end"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <m.div
              key={toast.id}
              role="status"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-brass/50 bg-obsidian/95 px-4 py-3 text-on-dark shadow-2xl backdrop-blur-md"
            >
              <span className="mt-0.5 shrink-0" aria-hidden="true">
                {toast.tone === "success" ? (
                  <CheckCircle2 className="h-4 w-4 text-brass" strokeWidth={1.75} />
                ) : toast.tone === "warning" || toast.tone === "error" ? (
                  <AlertTriangle className="h-4 w-4 text-crimson" strokeWidth={1.75} />
                ) : (
                  <Info className="h-4 w-4 text-brass" strokeWidth={1.75} />
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-semibold tracking-wide text-on-dark">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[11px] leading-relaxed text-on-dark/80">
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="shrink-0 rounded p-1 text-on-dark/60 transition-colors hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Consumes ToastContext to trigger global floating notifications.
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
