/**
 * Mesin pemutar: SATU instance HTMLAudioElement global di level modul.
 * Tidak bergantung pada siklus hidup React sehingga tidak terputus saat
 * navigasi halaman atau re-render.
 */
export type EngineEvents = {
  onTime: (current: number, duration: number) => void;
  onPlaying: () => void;
  onPause: () => void;
  onWaiting: () => void;
  onReady: () => void;
  onEnded: () => void;
  onError: (message: string, code: number | null) => void;
};

let audio: HTMLAudioElement | null = null;
let events: EngineEvents | null = null;
let lastTimeEmit = 0;

export function getAudio(): HTMLAudioElement {
  if (typeof window === "undefined") throw new Error("Audio hanya tersedia di browser");
  if (audio) return audio;
  const a = new Audio();
  a.preload = "auto";
  a.crossOrigin = "anonymous";
  a.setAttribute("playsinline", "true");
  a.addEventListener("timeupdate", () => {
    const now = performance.now();
    if (now - lastTimeEmit < 250) return;
    lastTimeEmit = now;
    events?.onTime(a.currentTime, a.duration);
  });
  a.addEventListener("durationchange", () => events?.onTime(a.currentTime, a.duration));
  a.addEventListener("playing", () => events?.onPlaying());
  a.addEventListener("pause", () => events?.onPause());
  a.addEventListener("waiting", () => events?.onWaiting());
  a.addEventListener("canplay", () => events?.onReady());
  a.addEventListener("ended", () => events?.onEnded());
  a.addEventListener("error", () => {
    const code = a.error?.code ?? null;
    const map: Record<number, string> = {
      1: "Pemutaran dibatalkan.",
      2: "Gangguan jaringan saat memuat audio.",
      3: "Audio tidak dapat didekode.",
      4: "URL audio tidak dapat diputar atau sudah kedaluwarsa.",
    };
    events?.onError(code ? map[code] ?? "Audio mengalami error." : "Audio mengalami error.", code);
  });
  audio = a;
  return a;
}

export function bindEngine(e: EngineEvents) { events = e; getAudio(); }

export function load(url: string) {
  const a = getAudio();
  a.src = url;
  a.load();
}
export async function play(): Promise<void> {
  try { await getAudio().play(); }
  catch (err) {
    if ((err as DOMException).name === "AbortError") return;
    if ((err as DOMException).name === "NotAllowedError") {
      events?.onError("Browser memblokir pemutaran otomatis. Ketuk tombol putar.", null);
      return;
    }
    events?.onError("Gagal memutar audio.", null);
  }
}
export const pause = () => getAudio().pause();
export const seek = (t: number) => { const a = getAudio(); if (Number.isFinite(t)) a.currentTime = Math.max(0, t); };
export const setVolume = (v: number) => { getAudio().volume = Math.min(1, Math.max(0, v)); };
export const currentTime = () => getAudio().currentTime;
export const isPaused = () => getAudio().paused;
export function stop() {
  const a = getAudio();
  a.pause();
  a.removeAttribute("src");
  a.load();
}
