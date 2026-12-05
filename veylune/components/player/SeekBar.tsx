"use client";
import { useState } from "react";
import { formatTime } from "@/lib/format";
import { usePlayer } from "@/stores/playerStore";
import { useProgress } from "@/stores/progressStore";

export function SeekBar() {
  const current = useProgress((s) => s.current);
  const duration = useProgress((s) => s.duration);
  const seek = usePlayer((s) => s.seek);
  const [drag, setDrag] = useState<number | null>(null);
  const value = drag ?? current;
  const pct = duration > 0 ? Math.min(100, (value / duration) * 100) : 0;
  return (
    <div className="w-full">
      <input
        type="range" className="seek" min={0} max={duration || 0} step={0.1} value={Math.min(value, duration || 0)}
        disabled={!duration} aria-label="Posisi pemutaran" style={{ ["--p" as string]: `${pct}%` }}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }}
        onKeyUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }}
        onTouchEnd={() => { if (drag !== null) { seek(drag); setDrag(null); } }}
      />
      <div className="-mt-1 flex justify-between text-xs tabular-nums text-mute">
        <span>{formatTime(value)}</span><span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
