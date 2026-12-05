"use client";

import { useCallback } from "react";
import { useStore } from "./store";
import { STORE_KEYS } from "./store-keys";

export type Palette = "colorful" | "classic";
export type InterfaceLanguage = "en" | "bn";

export interface Settings {
  language: InterfaceLanguage;
  palette: Palette;
}

export const DEFAULT_SETTINGS: Settings = { language: "en", palette: "colorful" };

export function applyPalette(palette: Palette): void {
  document.documentElement.dataset.palette = palette;
}

/** The teacher's interface settings, saved in this browser. */
export function useSettings() {
  const [stored, setStored] = useStore<Partial<Settings>>(STORE_KEYS.settings, {});
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };

  const update = useCallback(
    (patch: Partial<Settings>) => {
      setStored((prev) => ({ ...prev, ...patch }));
      if (patch.palette) applyPalette(patch.palette);
    },
    [setStored],
  );

  return { settings, update };
}

/**
 * Inline script for <head>: applies a saved palette before the first paint,
 * so a teacher who picked "classic" never sees the colorful page flash.
 */
export const PALETTE_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${STORE_KEYS.settings}")||"{}");if(s&&(s.palette==="classic"||s.palette==="colorful"))document.documentElement.dataset.palette=s.palette}catch(e){}`;
