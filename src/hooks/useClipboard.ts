"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseClipboardReturn {
  copy: (text: string, key?: string) => Promise<boolean>;
  copiedKey: string | null;
  error: string | null;
  reset: () => void;
}

const RESET_DELAY_MS = 2000;

/**
 * Copies text via Clipboard API with an automatic textarea + execCommand('copy')
 * fallback for restricted mobile WebViews or non-HTTPS previews.
 */
export function useClipboard(): UseClipboardReturn {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setCopiedKey(null);
    setError(null);
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const scheduleReset = useCallback(
    (key: string) => {
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
        timerRef.current = null;
      }, RESET_DELAY_MS);
    },
    [clearTimer]
  );

  const copyWithExecCommandFallback = (text: string): boolean => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  };

  const copy = useCallback(
    async (text: string, key = "default"): Promise<boolean> => {
      if (typeof window === "undefined") {
        return false;
      }

      let success = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(text);
          success = true;
        } catch {
          success = copyWithExecCommandFallback(text);
        }
      } else {
        success = copyWithExecCommandFallback(text);
      }

      if (success) {
        setError(null);
        setCopiedKey(key);
        scheduleReset(key);
        return true;
      }

      setCopiedKey(null);
      setError("Salin otomatis diblokir browser. Tekan & tahan teks untuk menyalin manual.");
      return false;
    },
    [scheduleReset]
  );

  return { copy, copiedKey, error, reset };
}
