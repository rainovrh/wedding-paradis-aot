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

export interface SingleLightboxItem {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
}

export type LightboxMode = "gallery" | "single";
export type ZoomLevel = 1 | 2;

interface LightboxContextValue {
  isOpen: boolean;
  mode: LightboxMode;
  activeIndex: number;
  singleItem: SingleLightboxItem | null;
  zoomLevel: ZoomLevel;
  totalGalleryItems: number;
  openGallery: (index: number, triggerElement?: HTMLElement | null) => void;
  openSingleImage: (
    item: SingleLightboxItem,
    triggerElement?: HTMLElement | null
  ) => void;
  closeLightbox: () => void;
  nextItem: () => void;
  prevItem: () => void;
  toggleZoom: () => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

interface LightboxProviderProps {
  children: ReactNode;
}

/**
 * Manages global modal state for both the 8-photo pre-wedding gallery and
 * standalone enlargements (such as QRIS), including focus restoration and
 * body scroll lock while open.
 */
export function LightboxProvider({ children }: LightboxProviderProps) {
  const totalGalleryItems = weddingConfig.gallery.length;
  const triggerRef = useRef<HTMLElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<LightboxMode>("gallery");
  const [activeIndex, setActiveIndex] = useState(0);
  const [singleItem, setSingleItem] = useState<SingleLightboxItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>(1);

  const openGallery = useCallback(
    (index: number, triggerElement?: HTMLElement | null) => {
      if (triggerElement) {
        triggerRef.current = triggerElement;
      }
      const normalizedIndex =
        ((index % totalGalleryItems) + totalGalleryItems) % totalGalleryItems;
      setMode("gallery");
      setSingleItem(null);
      setActiveIndex(normalizedIndex);
      setZoomLevel(1);
      setIsOpen(true);
    },
    [totalGalleryItems]
  );

  const openSingleImage = useCallback(
    (item: SingleLightboxItem, triggerElement?: HTMLElement | null) => {
      if (triggerElement) {
        triggerRef.current = triggerElement;
      }
      setMode("single");
      setSingleItem(item);
      setZoomLevel(1);
      setIsOpen(true);
    },
    []
  );

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
    setZoomLevel(1);
    const origin = triggerRef.current;
    triggerRef.current = null;
    if (origin) {
      window.requestAnimationFrame(() => {
        origin.focus();
      });
    }
  }, []);

  const nextItem = useCallback(() => {
    setZoomLevel(1);
    setActiveIndex((prev) => (prev + 1) % totalGalleryItems);
  }, [totalGalleryItems]);

  const prevItem = useCallback(() => {
    setZoomLevel(1);
    setActiveIndex(
      (prev) => (prev - 1 + totalGalleryItems) % totalGalleryItems
    );
  }, [totalGalleryItems]);

  const toggleZoom = useCallback(() => {
    setZoomLevel((prev) => (prev === 1 ? 2 : 1));
  }, []);

  useEffect(() => {
    const body = document.body;
    if (isOpen) {
      body.setAttribute("data-lightbox-open", "true");
    } else {
      body.removeAttribute("data-lightbox-open");
    }

    return () => {
      body.removeAttribute("data-lightbox-open");
    };
  }, [isOpen]);

  const value = useMemo<LightboxContextValue>(
    () => ({
      isOpen,
      mode,
      activeIndex,
      singleItem,
      zoomLevel,
      totalGalleryItems,
      openGallery,
      openSingleImage,
      closeLightbox,
      nextItem,
      prevItem,
      toggleZoom,
    }),
    [
      isOpen,
      mode,
      activeIndex,
      singleItem,
      zoomLevel,
      totalGalleryItems,
      openGallery,
      openSingleImage,
      closeLightbox,
      nextItem,
      prevItem,
      toggleZoom,
    ]
  );

  return (
    <LightboxContext.Provider value={value}>
      {children}
    </LightboxContext.Provider>
  );
}

/**
 * Consumes LightboxContext inside client components. Throws if used outside LightboxProvider.
 */
export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error("useLightbox must be used within a LightboxProvider");
  }
  return ctx;
}
