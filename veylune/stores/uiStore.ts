import { create } from "zustand";
import type { Track } from "@/types";

export type NowPlayingView = "player" | "queue" | "lyrics";

interface UiState {
  nowPlayingOpen: boolean;
  view: NowPlayingView;
  menuTrack: Track | null;
  pickerTrack: Track | null;
  toast: { id: number; text: string } | null;
  openNowPlaying: (view?: NowPlayingView) => void;
  closeNowPlaying: () => void;
  setView: (v: NowPlayingView) => void;
  openMenu: (t: Track) => void;
  closeMenu: () => void;
  openPicker: (t: Track) => void;
  closePicker: () => void;
  showToast: (text: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<UiState>((set) => ({
  nowPlayingOpen: false, view: "player", menuTrack: null, pickerTrack: null, toast: null,
  openNowPlaying: (view = "player") => set({ nowPlayingOpen: true, view }),
  closeNowPlaying: () => set({ nowPlayingOpen: false }),
  setView: (view) => set({ view }),
  openMenu: (menuTrack) => set({ menuTrack }),
  closeMenu: () => set({ menuTrack: null }),
  openPicker: (pickerTrack) => set({ pickerTrack, menuTrack: null }),
  closePicker: () => set({ pickerTrack: null }),
  showToast: (text) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), text } });
    toastTimer = setTimeout(() => set({ toast: null }), 2200);
  },
}));
