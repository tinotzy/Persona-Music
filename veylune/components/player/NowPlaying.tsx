"use client";
import { useEffect } from "react";
import { ChevronDown, FileText, Heart, ListMusic, Volume2, VolumeX } from "lucide-react";
import { Artwork } from "@/components/ui/Artwork";
import { Controls } from "./Controls";
import { SeekBar } from "./SeekBar";
import { QueueView } from "./QueueView";
import { LyricsView } from "./LyricsView";
import { currentTrack, usePlayer } from "@/stores/playerStore";
import { useLibrary } from "@/stores/libraryStore";
import { useSettings } from "@/stores/settingsStore";
import { useUi } from "@/stores/uiStore";

export default function NowPlaying() {
  const open = useUi((s) => s.nowPlayingOpen);
  const view = useUi((s) => s.view);
  const close = useUi((s) => s.closeNowPlaying);
  const setView = useUi((s) => s.setView);
  const track = usePlayer((s) => currentTrack(s));
  const status = usePlayer((s) => s.status);
  const error = usePlayer((s) => s.error);
  const volume = usePlayer((s) => s.volume);
  const setVolume = usePlayer((s) => s.setVolume);
  const retry = usePlayer((s) => s.retry);
  const fav = useLibrary((s) => (track ? s.favorites.some((t) => t.id === track.id) : false));
  const lowPerf = useSettings((s) => s.lowPerformance);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, close]);

  if (!open || !track) return null;

  return (
    <div className={`player-sheet sheet-in fixed inset-0 z-[60] flex flex-col bg-black ${status === "playing" ? "is-playing" : ""}`} role="dialog" aria-modal="true" aria-label="Sedang diputar">
      {/* Latar dinamis dari artwork — hitam-putih, tanpa blur saat mode performa rendah */}
      {track.artwork && !lowPerf && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={track.artwork} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-3xl grayscale" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-black/60 to-black" />
      <div className="player-sheet-bubbles" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </div>

      <header className="player-sheet-header relative flex items-center justify-between px-3 pb-2 pt-[calc(0.5rem+var(--safe-top))]">
        <button onClick={close} aria-label="Tutup pemutar" className="player-glass-control rounded-full p-2.5 active:bg-white/10"><ChevronDown className="h-7 w-7" /></button>
        <div className="player-glass flex rounded-pill p-1 text-sm" role="tablist">
          {(["player", "lyrics", "queue"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={`rounded-pill px-4 py-1.5 font-medium ${view === v ? "player-glass-active bg-white text-black" : "text-soft"}`}>
              {v === "player" ? "Lagu" : v === "lyrics" ? "Lirik" : "Antrean"}
            </button>
          ))}
        </div>
        <div className="w-11" />
      </header>

      {view === "player" && (
        <div className="now-playing-controls relative flex min-h-0 flex-1 flex-col justify-between px-7 pb-[calc(1.5rem+var(--safe-bottom))] pt-2">
          <div className="player-artwork-wrap flex flex-1 items-center justify-center py-2">
            <Artwork src={track.artwork} alt={track.title} priority rounded="rounded-3xl" className="aspect-square w-full max-w-[min(100%,52dvh)]" />
          </div>
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-2xl font-bold">{track.title}</h1>
                <p className="truncate text-base text-soft">{track.artist}</p>
              </div>
              <button onClick={() => void useLibrary.getState().toggleFavorite(track)} aria-label={fav ? "Hapus dari favorit" : "Tambah ke favorit"} aria-pressed={fav} className="player-glass-control rounded-full p-2.5 active:scale-90">
                <Heart className={`h-7 w-7 ${fav ? "fill-white" : ""}`} />
              </button>
            </div>
            {status === "error" && (
              <div role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-raised px-4 py-3 text-sm">
                <span className="text-soft">{error}</span>
                <button onClick={retry} className="shrink-0 rounded-pill bg-white px-4 py-1.5 font-semibold text-black">Coba lagi</button>
              </div>
            )}
            <SeekBar />
            <div className="mt-1"><Controls /></div>
            <div className="mt-4 flex items-center gap-3">
              <button onClick={() => setVolume(volume > 0 ? 0 : 1)} aria-label={volume > 0 ? "Bisukan" : "Aktifkan suara"} className="player-glass-control text-soft">
                {volume > 0 ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
              <input type="range" className="seek" min={0} max={1} step={0.01} value={volume} aria-label="Volume"
                style={{ ["--p" as string]: `${volume * 100}%` }} onChange={(e) => setVolume(Number(e.target.value))} />
              <button onClick={() => setView("lyrics")} aria-label="Lirik" className="player-glass-control text-soft"><FileText className="h-5 w-5" /></button>
              <button onClick={() => setView("queue")} aria-label="Antrean" className="player-glass-control text-soft"><ListMusic className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      )}

      {view !== "player" && (
        <>
          <div className="relative min-h-0 flex-1 overflow-y-auto">{view === "lyrics" ? <LyricsView /> : <QueueView />}</div>
          <div className="relative border-t border-line bg-black/80 px-6 pb-[calc(0.75rem+var(--safe-bottom))] pt-2">
            <SeekBar />
            <Controls size="sm" />
          </div>
        </>
      )}
    </div>
  );
}
