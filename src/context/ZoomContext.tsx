import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export const MIN_UI_ZOOM = 85;
export const MAX_UI_ZOOM = 150;
export const STEP_UI_ZOOM = 5;
export const DEFAULT_UI_ZOOM = 100;

const STORAGE_KEY = "cinemark_ui_zoom";

interface ZoomContextType {
  zoom: number;
  setZoom: (value: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
}

const ZoomContext = createContext<ZoomContextType | undefined>(undefined);

function clampZoom(value: number): number {
  const rounded = Math.round(value / STEP_UI_ZOOM) * STEP_UI_ZOOM;
  return Math.min(MAX_UI_ZOOM, Math.max(MIN_UI_ZOOM, rounded));
}

function getInitialZoom(): number {
  if (typeof window === "undefined") return DEFAULT_UI_ZOOM;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed)) {
        return clampZoom(parsed);
      }
    }
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_UI_ZOOM;
}

function applyZoomMetadata(zoom: number) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--ui-zoom", String(zoom / 100));

  if (zoom >= 135) {
    root.dataset.uiZoom = "xl";
  } else if (zoom >= 115) {
    root.dataset.uiZoom = "lg";
  } else if (zoom < 100) {
    root.dataset.uiZoom = "sm";
  } else {
    root.dataset.uiZoom = "normal";
  }
}

export function ZoomProvider({ children }: { children: React.ReactNode }) {
  const [zoom, setZoomState] = useState<number>(getInitialZoom);

  useEffect(() => {
    applyZoomMetadata(zoom);
  }, [zoom]);

  const setZoom = useCallback((value: number) => {
    const next = clampZoom(value);
    setZoomState(next);
    applyZoomMetadata(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const zoomIn = useCallback(() => {
    setZoomState((prev) => {
      const next = clampZoom(prev + STEP_UI_ZOOM);
      applyZoomMetadata(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoomState((prev) => {
      const next = clampZoom(prev - STEP_UI_ZOOM);
      applyZoomMetadata(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(DEFAULT_UI_ZOOM);
  }, [setZoom]);

  return (
    <ZoomContext.Provider value={{ zoom, setZoom, zoomIn, zoomOut, resetZoom }}>
      {children}
    </ZoomContext.Provider>
  );
}

export function useZoom() {
  const context = useContext(ZoomContext);
  if (!context) {
    throw new Error("useZoom must be used within a ZoomProvider");
  }
  return context;
}
