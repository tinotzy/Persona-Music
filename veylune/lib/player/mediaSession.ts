import type { Track } from "@/types";

export interface MediaHandlers {
  play: () => void; pause: () => void; next: () => void; previous: () => void;
  seekTo: (t: number) => void; seekBy: (d: number) => void;
}

const supported = () => typeof navigator !== "undefined" && "mediaSession" in navigator;

export function setMetadata(track: Track) {
  if (!supported()) return;
  const art = track.artwork
    ? [96, 128, 192, 256, 384, 512].map((s) => ({ src: track.artwork, sizes: `${s}x${s}`, type: "image/jpeg" }))
    : [{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }];
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title, artist: track.artist, album: track.album || "Persona-Music", artwork: art,
  });
}

export function setPlaybackState(state: "playing" | "paused" | "none") {
  if (supported()) navigator.mediaSession.playbackState = state;
}

export function setPosition(position: number, duration: number) {
  if (!supported() || !navigator.mediaSession.setPositionState) return;
  if (!Number.isFinite(duration) || duration <= 0) return;
  try {
    navigator.mediaSession.setPositionState({ duration, position: Math.min(position, duration), playbackRate: 1 });
  } catch { /* abaikan nilai tidak valid */ }
}

export function registerHandlers(h: MediaHandlers) {
  if (!supported()) return;
  const set = (a: MediaSessionAction, fn: MediaSessionActionHandler | null) => {
    try { navigator.mediaSession.setActionHandler(a, fn); } catch { /* aksi tidak didukung */ }
  };
  set("play", h.play); set("pause", h.pause);
  set("nexttrack", h.next); set("previoustrack", h.previous);
  set("seekto", (d) => { if (typeof d.seekTime === "number") h.seekTo(d.seekTime); });
  set("seekforward", (d) => h.seekBy(d.seekOffset ?? 10));
  set("seekbackward", (d) => h.seekBy(-(d.seekOffset ?? 10)));
}
