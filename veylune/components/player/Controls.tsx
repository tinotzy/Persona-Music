"use client";
import { Loader2, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { usePlayer } from "@/stores/playerStore";

export function Controls({ size = "lg" }: { size?: "lg" | "sm" }) {
  const status = usePlayer((s) => s.status);
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const toggle = usePlayer((s) => s.toggle);
  const next = usePlayer((s) => s.next);
  const previous = usePlayer((s) => s.previous);
  const toggleShuffle = usePlayer((s) => s.toggleShuffle);
  const cycleRepeat = usePlayer((s) => s.cycleRepeat);
  const big = size === "lg";
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;
  return (
    <div className="flex items-center justify-between">
      <button onClick={toggleShuffle} aria-label="Acak" aria-pressed={shuffle} className={`player-glass-control rounded-full p-3 ${shuffle ? "text-white" : "text-mute"}`}>
        <Shuffle className="h-5 w-5" />{shuffle && <span className="mx-auto mt-1 block h-1 w-1 rounded-full bg-white" />}
      </button>
      <button onClick={previous} aria-label="Sebelumnya" className="player-glass-control rounded-full p-3 active:scale-90"><SkipBack className="h-7 w-7 fill-white" /></button>
      <button onClick={toggle} aria-label={status === "playing" ? "Jeda" : "Putar"}
        className={`player-glass-play flex items-center justify-center rounded-full bg-white text-black active:scale-95 ${big ? "h-16 w-16" : "h-12 w-12"}`}>
        {status === "loading" ? <Loader2 className="h-7 w-7 animate-spin" /> : status === "playing" ? <Pause className="h-7 w-7 fill-black" /> : <Play className="ml-0.5 h-7 w-7 fill-black" />}
      </button>
      <button onClick={next} aria-label="Berikutnya" className="player-glass-control rounded-full p-3 active:scale-90"><SkipForward className="h-7 w-7 fill-white" /></button>
      <button onClick={cycleRepeat} aria-label={`Ulangi: ${repeat === "off" ? "mati" : repeat === "all" ? "semua" : "satu lagu"}`} className={`player-glass-control rounded-full p-3 ${repeat !== "off" ? "text-white" : "text-mute"}`}>
        <RepeatIcon className="h-5 w-5" />{repeat !== "off" && <span className="mx-auto mt-1 block h-1 w-1 rounded-full bg-white" />}
      </button>
    </div>
  );
}
