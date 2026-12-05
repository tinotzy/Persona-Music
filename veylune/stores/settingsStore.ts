import { create } from "zustand";
import { lsGet, lsSet } from "@/lib/storage";
import type { Settings } from "@/types";

const KEY = "veylune:settings";
export const DEFAULT_SETTINGS: Settings = {
  theme: "charcoal",
  audioQuality: "medium",
  reduceMotion: false,
  lowPerformance: false,
  autoplayNext: true,
};

interface SettingsState extends Settings {
  hydrated: boolean;
  hydrate: () => void;
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const useSettings = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    set({ ...DEFAULT_SETTINGS, ...lsGet<Partial<Settings>>(KEY, {}), hydrated: true });
  },
  set: (key, value) => {
    set({ [key]: value } as Partial<SettingsState>);
    const { theme, audioQuality, reduceMotion, lowPerformance, autoplayNext } = get();
    lsSet(KEY, { theme, audioQuality, reduceMotion, lowPerformance, autoplayNext });
  },
  reset: () => { set({ ...DEFAULT_SETTINGS }); lsSet(KEY, DEFAULT_SETTINGS); },
}));
