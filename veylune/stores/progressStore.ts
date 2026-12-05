import { create } from "zustand";

/** Dipisah dari playerStore agar update waktu (4x/detik) tidak me-render ulang seluruh UI. */
interface ProgressState {
  current: number;
  duration: number;
  set: (current: number, duration: number) => void;
}
export const useProgress = create<ProgressState>((set) => ({
  current: 0,
  duration: 0,
  set: (current, duration) => set({ current, duration: Number.isFinite(duration) ? duration : 0 }),
}));
