"use client";
import { memo } from "react";
import { MoreVertical, Play } from "lucide-react";
import { Artwork } from "@/components/ui/Artwork";
import { formatTime } from "@/lib/format";
import { useUi } from "@/stores/uiStore";
import { usePlayer } from "@/stores/playerStore";
import type { Track } from "@/types";

interface Props { track: Track; onPlay: () => void; trailing?: React.ReactNode; hideMenu?: boolean }

function TrackRowBase({ track, onPlay, trailing, hideMenu }: Props) {
  const active = usePlayer((s) => s.queue[s.index]?.id === track.id);
  const playing = usePlayer((s) => s.queue[s.index]?.id === track.id && s.status === "playing");
  const openMenu = useUi((s) => s.openMenu);
  return (
    <div className="flex items-center gap-1 pr-2">
      <button onClick={onPlay} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2 text-left active:bg-surface" aria-label={`Putar ${track.title} oleh ${track.artist}`}>
        <div className="relative">
          <Artwork src={track.artwork} alt={track.title} className="h-12 w-12" />
          {active && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              {playing ? <Bars /> : <Play className="h-4 w-4 fill-white" aria-hidden />}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[15px] font-medium ${active ? "text-white" : "text-white"}`}>{track.title}</p>
          <p className="truncate text-[13px] text-mute">
            {track.artist}{track.album ? ` • ${track.album}` : ""}
          </p>
        </div>
        {track.duration > 0 && <span className="shrink-0 text-xs tabular-nums text-mute">{formatTime(track.duration)}</span>}
      </button>
      {trailing}
      {!hideMenu && (
        <button onClick={() => openMenu(track)} className="rounded-full p-2.5 text-soft active:bg-raised" aria-label={`Menu untuk ${track.title}`}>
          <MoreVertical className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
function Bars() {
  return (
    <div className="flex h-4 items-end gap-0.5" aria-label="Sedang diputar">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-[3px] animate-pulse rounded-sm bg-white" style={{ height: `${50 + i * 25}%`, animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}
export const TrackRow = memo(TrackRowBase);
