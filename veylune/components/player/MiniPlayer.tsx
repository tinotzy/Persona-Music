"use client";
import { useRef } from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { Artwork } from "@/components/ui/Artwork";
import { currentTrack, usePlayer } from "@/stores/playerStore";
import { useProgress } from "@/stores/progressStore";
import { useUi } from "@/stores/uiStore";

function MiniProgress() {
  const pct = useProgress((s) => (s.duration > 0 ? (s.current / s.duration) * 100 : 0));
  return <div className="absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full bg-line"><div className="h-full bg-white" style={{ width: `${pct}%` }} /></div>;
}

/** Terhubung ke player global; tidak membuat instance audio sendiri. */
export function MiniPlayer({ bottom }: { bottom: string }) {
  const track = usePlayer((s) => currentTrack(s));
  const status = usePlayer((s) => s.status);
  const error = usePlayer((s) => s.error);
  const toggle = usePlayer((s) => s.toggle);
  const next = usePlayer((s) => s.next);
  const previous = usePlayer((s) => s.previous);
  const open = useUi((s) => s.openNowPlaying);
  const start = useRef<{ x: number; y: number } | null>(null);
  if (!track) return null;

  const onEnd = (x: number, y: number) => {
    const s = start.current; start.current = null;
    if (!s) return;
    const dx = x - s.x, dy = y - s.y;
    if (dy < -40 && Math.abs(dy) > Math.abs(dx)) open();
    else if (dx < -60) next();
    else if (dx > 60) previous();
  };

  return (
    <div className="player-dock fixed inset-x-0 z-40 px-2" style={{ bottom: "calc(var(--safe-bottom) + 10px)" }}>
      <div
        className="relative flex items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3"
        onTouchStart={(e) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY)}
      >
        <button onClick={() => open()} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Buka pemutar layar penuh">
          <Artwork src={track.artwork} alt={track.title} className="h-11 w-11" rounded="rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{track.title}</p>
            <p className="truncate text-xs text-mute">{status === "error" ? (error ?? "Gagal memutar") : track.artist}</p>
          </div>
        </button>
        <button onClick={toggle} aria-label={status === "playing" ? "Jeda" : status === "error" ? "Coba putar lagi" : "Putar"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black active:scale-95">
          {status === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : status === "playing" ? <Pause className="h-5 w-5 fill-black" /> : <Play className="ml-0.5 h-5 w-5 fill-black" />}
        </button>
        <MiniProgress />
      </div>
    </div>
  );
}
