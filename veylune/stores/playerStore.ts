import { create } from "zustand";
import * as engine from "@/lib/player/engine";
import * as session from "@/lib/player/mediaSession";
import { getSong } from "@/lib/saavnx/client";
import { lsGet, lsSet } from "@/lib/storage";
import { useLibrary } from "./libraryStore";
import { useProgress } from "./progressStore";
import { useSettings } from "./settingsStore";
import type { RepeatMode, Track } from "@/types";

export type PlayStatus = "idle" | "loading" | "playing" | "paused" | "error";

interface PlayerState {
  queue: Track[];
  index: number;
  status: PlayStatus;
  error: string | null;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  needsLoad: boolean;
  playTrack: (track: Track, queue?: Track[]) => void;
  playQueue: (tracks: Track[], startIndex?: number, shuffle?: boolean) => void;
  jumpTo: (index: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (t: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (t: Track) => void;
  playNext: (t: Track) => void;
  removeFromQueue: (i: number) => void;
  moveInQueue: (from: number, to: number) => void;
  clearQueue: () => void;
  retry: () => void;
}

const PREF = "veylune:player";
const QUEUE = "veylune:queue";
let retriedFor: string | null = null;
let loadToken = 0;
let historyLoggedFor: string | null = null;

export const currentTrack = (s: Pick<PlayerState, "queue" | "index">): Track | null => s.queue[s.index] ?? null;

function persistQueue(queue: Track[], index: number) {
  lsSet(QUEUE, { index, queue: queue.slice(0, 100).map((t) => ({ ...t, audioUrl: "" })) });
}
function persistPrefs(s: PlayerState) {
  lsSet(PREF, { volume: s.volume, shuffle: s.shuffle, repeat: s.repeat });
}

export const usePlayer = create<PlayerState>((set, get) => {
  /** Muat lagu ke engine. Menyegarkan audioUrl lewat detail lagu bila kosong/kedaluwarsa. */
  async function loadAndPlay(track: Track, forceRefresh = false) {
    const token = ++loadToken;
    set({ status: "loading", error: null, needsLoad: false });
    useProgress.getState().set(0, track.duration);
    session.setMetadata(track);
    let url = track.audioUrl;
    if (!url || forceRefresh) {
      try {
        const fresh = await getSong(track.id, useSettings.getState().audioQuality);
        if (token !== loadToken) return;
        url = fresh.audioUrl;
        const q = [...get().queue];
        const i = q.findIndex((t) => t.id === track.id);
        if (i >= 0) { q[i] = { ...q[i], audioUrl: fresh.audioUrl, artwork: q[i].artwork || fresh.artwork, duration: q[i].duration || fresh.duration }; set({ queue: q }); }
      } catch (e) {
        if (token !== loadToken) return;
        set({ status: "error", error: (e as Error).message || "Gagal mengambil data lagu." });
        return;
      }
    }
    if (!url) { set({ status: "error", error: "Lagu ini tidak memiliki URL audio." }); return; }
    engine.load(url);
    await engine.play();
  }

  function startIndex(i: number) {
    const { queue } = get();
    if (i < 0 || i >= queue.length) return;
    retriedFor = null;
    historyLoggedFor = null;
    set({ index: i });
    persistQueue(queue, i);
    void loadAndPlay(queue[i]);
  }

  function randomOther(len: number, cur: number) {
    if (len <= 1) return cur;
    let n = cur;
    while (n === cur) n = Math.floor(Math.random() * len);
    return n;
  }

  return {
    queue: [], index: 0, status: "idle", error: null,
    volume: 1, shuffle: false, repeat: "off", needsLoad: false,

    playTrack: (track, queue) => {
      const list = queue && queue.length ? queue : [track];
      const i = Math.max(0, list.findIndex((t) => t.id === track.id));
      set({ queue: list });
      startIndex(i);
    },

    playQueue: (tracks, start = 0, shuffle) => {
      if (!tracks.length) return;
      if (shuffle !== undefined) { set({ shuffle }); persistPrefs(get()); }
      set({ queue: tracks });
      startIndex(get().shuffle && shuffle ? Math.floor(Math.random() * tracks.length) : start);
    },

    jumpTo: (i) => startIndex(i),

    toggle: () => {
      const s = get();
      const t = currentTrack(s);
      if (!t) return;
      if (s.status === "error" || s.needsLoad) { void loadAndPlay(t, s.status === "error"); return; }
      if (engine.isPaused()) void engine.play(); else engine.pause();
    },

    next: () => {
      const { queue, index, shuffle, repeat } = get();
      if (!queue.length) return;
      if (shuffle) return startIndex(randomOther(queue.length, index));
      if (index + 1 < queue.length) return startIndex(index + 1);
      if (repeat === "all") return startIndex(0);
      engine.pause();
      engine.seek(0);
    },

    previous: () => {
      const { queue, index, shuffle } = get();
      if (!queue.length) return;
      if (engine.currentTime() > 3) { engine.seek(0); return; }
      if (shuffle) return startIndex(randomOther(queue.length, index));
      if (index > 0) return startIndex(index - 1);
      engine.seek(0);
    },

    seek: (t) => {
      engine.seek(t);
      const { duration } = useProgress.getState();
      useProgress.getState().set(t, duration);
      session.setPosition(t, duration);
    },

    setVolume: (v) => { engine.setVolume(v); set({ volume: v }); persistPrefs(get()); },
    toggleShuffle: () => { set({ shuffle: !get().shuffle }); persistPrefs(get()); },
    cycleRepeat: () => {
      const order: RepeatMode[] = ["off", "all", "one"];
      set({ repeat: order[(order.indexOf(get().repeat) + 1) % 3] });
      persistPrefs(get());
    },

    addToQueue: (t) => {
      const { queue } = get();
      if (!queue.length) { get().playTrack(t, [t]); return; }
      if (queue.some((x) => x.id === t.id)) return;
      const q = [...queue, t];
      set({ queue: q }); persistQueue(q, get().index);
    },

    playNext: (t) => {
      const { queue, index } = get();
      if (!queue.length) { get().playTrack(t, [t]); return; }
      const curTrack = queue[index];
      if (curTrack.id === t.id) return;
      const q = queue.filter((x) => x.id !== t.id);
      const cur = q.indexOf(curTrack);
      q.splice(cur + 1, 0, t);
      set({ queue: q, index: cur }); persistQueue(q, cur);
    },

    removeFromQueue: (i) => {
      const { queue, index } = get();
      if (i < 0 || i >= queue.length) return;
      const q = queue.filter((_, n) => n !== i);
      if (!q.length) { engine.stop(); set({ queue: [], index: 0, status: "idle" }); persistQueue([], 0); return; }
      if (i < index) { set({ queue: q, index: index - 1 }); persistQueue(q, index - 1); return; }
      if (i === index) { set({ queue: q }); startIndex(Math.min(index, q.length - 1)); return; }
      set({ queue: q }); persistQueue(q, index);
    },

    moveInQueue: (from, to) => {
      const { queue, index } = get();
      if (to < 0 || to >= queue.length || from === to) return;
      const q = [...queue];
      const [item] = q.splice(from, 1);
      q.splice(to, 0, item);
      let idx = index;
      if (from === index) idx = to;
      else if (from < index && to >= index) idx = index - 1;
      else if (from > index && to <= index) idx = index + 1;
      set({ queue: q, index: idx }); persistQueue(q, idx);
    },

    clearQueue: () => {
      const t = currentTrack(get());
      const q = t ? [t] : [];
      set({ queue: q, index: 0 }); persistQueue(q, 0);
    },

    retry: () => { const t = currentTrack(get()); if (t) { retriedFor = null; void loadAndPlay(t, true); } },
  };
});

let initialized = false;

/** Dipanggil sekali dari PlayerProvider di sisi klien. */
export function initPlayer() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const set = usePlayer.setState;
  const get = usePlayer.getState;

  const prefs = lsGet<{ volume: number; shuffle: boolean; repeat: RepeatMode }>(PREF, { volume: 1, shuffle: false, repeat: "off" });
  const saved = lsGet<{ index: number; queue: Track[] }>(QUEUE, { index: 0, queue: [] });
  set({
    volume: prefs.volume, shuffle: prefs.shuffle, repeat: prefs.repeat,
    queue: saved.queue, index: Math.min(saved.index, Math.max(0, saved.queue.length - 1)),
    status: saved.queue.length ? "paused" : "idle", needsLoad: saved.queue.length > 0,
  });

  engine.bindEngine({
    onTime: (cur, dur) => {
      useProgress.getState().set(cur, dur);
      session.setPosition(cur, dur);
    },
    onPlaying: () => {
      set({ status: "playing", error: null, needsLoad: false });
      session.setPlaybackState("playing");
      const t = currentTrack(get());
      if (t && historyLoggedFor !== t.id) { historyLoggedFor = t.id; void useLibrary.getState().addHistory(t); }
    },
    onPause: () => {
      if (get().status === "loading" || get().status === "error") return;
      if (get().status === "idle") return;
      set({ status: "paused" });
      session.setPlaybackState("paused");
    },
    onWaiting: () => { if (get().status === "playing") set({ status: "loading" }); },
    onReady: () => { if (get().status === "loading" && !engine.isPaused()) set({ status: "playing" }); },
    onEnded: () => {
      const { repeat } = get();
      if (repeat === "one") { engine.seek(0); void engine.play(); return; }
      if (!useSettings.getState().autoplayNext) { set({ status: "paused" }); return; }
      get().next();
    },
    onError: (message, code) => {
      const t = currentTrack(get());
      // URL audio bersifat sementara: coba sekali menyegarkan lewat detail lagu.
      if (t && retriedFor !== t.id && (code === 4 || code === 2 || code === null)) {
        retriedFor = t.id;
        usePlayer.setState({ status: "loading" });
        get().retry();
        retriedFor = t.id;
        return;
      }
      set({ status: "error", error: message });
      session.setPlaybackState("paused");
    },
  });
  engine.setVolume(prefs.volume);

  session.registerHandlers({
    play: () => { if (engine.isPaused()) get().toggle(); },
    pause: () => engine.pause(),
    next: () => get().next(),
    previous: () => get().previous(),
    seekTo: (t) => get().seek(t),
    seekBy: (d) => get().seek(Math.max(0, engine.currentTime() + d)),
  });

  const t = currentTrack(get());
  if (t) session.setMetadata(t);

  // Metadata Media Session mengikuti lagu aktif.
  usePlayer.subscribe((s, prev) => {
    const cur = currentTrack(s);
    const before = currentTrack(prev);
    if (cur && (!before || cur.id !== before.id)) session.setMetadata(cur);
  });
}
