"use client";
import { useEffect, useRef } from "react";
import { FileText } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { getLyrics } from "@/lib/saavnx/client";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePlayer, currentTrack } from "@/stores/playerStore";
import { useProgress } from "@/stores/progressStore";
import { useSettings } from "@/stores/settingsStore";
import type { LyricsResult } from "@/types";

function activeIndex(lyrics: LyricsResult, t: number): number {
  let lo = 0, hi = lyrics.lines.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((lyrics.lines[mid].time ?? 0) <= t + 0.15) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

function SyncedLines({ lyrics }: { lyrics: LyricsResult }) {
  const active = useProgress((s) => activeIndex(lyrics, s.current));
  const seek = usePlayer((s) => s.seek);
  const reduce = useSettings((s) => s.reduceMotion);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    refs.current[active]?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);
  return (
    <div className="space-y-5 px-6 py-[35vh]">
      {lyrics.lines.map((l, i) => (
        <button key={i} ref={(el) => { refs.current[i] = el; }} onClick={() => seek(l.time ?? 0)}
          className={`block w-full text-left text-2xl font-bold leading-snug transition-colors ${i === active ? "text-white" : i < active ? "text-[#555]" : "text-[#6b6b6b]"}`}>
          {l.text || "♪"}
        </button>
      ))}
    </div>
  );
}

export function LyricsView() {
  const track = usePlayer((s) => currentTrack(s));
  const state = useAsync<LyricsResult | null>((signal) => (track ? getLyrics(track, signal) : Promise.resolve(null)), [track?.id]);

  if (!track) return <EmptyState title="Belum ada lagu" hint="Putar lagu untuk melihat liriknya." />;
  if (state.loading) {
    return (
      <div className="space-y-4 px-6 py-8" role="status" aria-label="Memuat lirik">
        {[80, 60, 90, 50, 70].map((w, i) => <Skeleton key={i} className="h-6" />)}
      </div>
    );
  }
  if (state.error) return <ErrorState message="Lirik tidak dapat dimuat." onRetry={state.reload} />;
  if (!state.data) return <EmptyState icon={<FileText className="h-9 w-9" />} title="Lirik tidak ditemukan" hint="Lagu ini belum memiliki lirik di sumber musik." />;
  if (state.data.synced) return <SyncedLines lyrics={state.data} />;
  return (
    <div className="space-y-3 px-6 py-6 text-xl font-semibold leading-relaxed">
      {state.data.lines.map((l, i) => <p key={i}>{l.text}</p>)}
    </div>
  );
}
