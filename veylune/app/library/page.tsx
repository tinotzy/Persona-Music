"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Download, Heart, ListMusic, Play, Plus, Settings, Shuffle, Trash2 } from "lucide-react";
import { TrackRow } from "@/components/TrackRow";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, TrackRowSkeleton } from "@/components/ui/Skeleton";
import { useLibrary } from "@/stores/libraryStore";
import { usePlayer } from "@/stores/playerStore";
import { useUi } from "@/stores/uiStore";
import type { Track } from "@/types";

type Tab = "favorites" | "playlists" | "saved" | "history";
const TABS: { id: Tab; label: string; Icon: typeof Heart }[] = [
  { id: "favorites", label: "Favorit", Icon: Heart },
  { id: "playlists", label: "Playlist", Icon: ListMusic },
  { id: "saved", label: "Tersimpan", Icon: Download },
  { id: "history", label: "Riwayat", Icon: Clock },
];

function PlayAll({ tracks }: { tracks: Track[] }) {
  const playQueue = usePlayer((s) => s.playQueue);
  if (!tracks.length) return null;
  return (
    <div className="flex gap-2 px-4 pb-2">
      <button onClick={() => playQueue(tracks, 0, false)} className="flex items-center gap-2 rounded-pill bg-white px-5 py-2.5 text-sm font-semibold text-black active:scale-95"><Play className="h-4 w-4 fill-black" />Putar</button>
      <button onClick={() => playQueue(tracks, 0, true)} className="flex items-center gap-2 rounded-pill bg-raised px-5 py-2.5 text-sm font-semibold active:scale-95"><Shuffle className="h-4 w-4" />Acak</button>
    </div>
  );
}

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>("favorites");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab");
    if (requested === "favorites" || requested === "playlists" || requested === "saved" || requested === "history") setTab(requested);
  }, []);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const ready = useLibrary((s) => s.ready);
  const error = useLibrary((s) => s.error);
  const favorites = useLibrary((s) => s.favorites);
  const saved = useLibrary((s) => s.saved);
  const history = useLibrary((s) => s.history);
  const playlists = useLibrary((s) => s.playlists);
  const playTrack = usePlayer((s) => s.playTrack);
  const showToast = useUi((s) => s.showToast);

  const list = (tracks: Track[], empty: { title: string; hint: string }) =>
    tracks.length === 0 ? <EmptyState {...empty} /> : (
      <>
        <PlayAll tracks={tracks} />
        {tracks.map((t) => <TrackRow key={t.id} track={t} onPlay={() => playTrack(t, tracks)} />)}
      </>
    );

  const create = async () => {
    if (!name.trim()) return;
    const p = await useLibrary.getState().createPlaylist(name);
    setName(""); setNaming(false); showToast(`Playlist "${p.name}" dibuat`);
  };

  return (
    <div className="pt-[calc(1rem+var(--safe-top))]">
      <header className="mb-4 flex items-center justify-between px-4">
        <h1 className="text-3xl font-bold">Pustaka</h1>
        <Link href="/settings" aria-label="Pengaturan" className="rounded-full p-2.5 active:bg-surface"><Settings className="h-6 w-6" /></Link>
      </header>

      {error && <div className="mx-4 mb-3"><ErrorState message={error} /></div>}

      {ready && history.length > 0 && tab !== "history" && (
        <section className="mb-4">
          <h2 className="mb-2 px-4 text-lg font-bold">Baru diputar</h2>
          <div className="flex gap-3 overflow-x-auto px-4">
            {history.slice(0, 10).map((t) => (
              <button key={t.id} onClick={() => playTrack(t, history.slice(0, 10))} className="w-24 shrink-0 text-left active:opacity-70" aria-label={`Putar ${t.title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.artwork ? <img src={t.artwork} alt={t.title} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl object-cover" /> : <div className="aspect-square w-full rounded-xl bg-raised" />}
                <p className="mt-1.5 truncate text-xs font-medium">{t.title}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="sticky top-[var(--safe-top)] z-30 flex gap-2 overflow-x-auto bg-black px-4 pb-3 pt-1" role="tablist">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-pill px-4 py-2 text-sm font-semibold ${tab === id ? "bg-white text-black" : "bg-raised text-soft"}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </div>

      {!ready ? <TrackRowSkeleton count={5} /> : (
        <>
          {tab === "favorites" && list(favorites, { title: "Belum ada favorit", hint: "Ketuk ikon hati di pemutar atau pilih “Tambah ke favorit” dari menu lagu." })}
          {tab === "saved" && list(saved, { title: "Belum ada lagu tersimpan", hint: "Pilih “Simpan lagu” dari menu titik tiga." })}
          {tab === "history" && (
            <>
              {history.length > 0 && (
                <div className="flex justify-end px-4"><button onClick={() => void useLibrary.getState().clearHistory()} className="flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm text-soft active:bg-raised"><Trash2 className="h-4 w-4" />Hapus riwayat</button></div>
              )}
              {list(history, { title: "Riwayat kosong", hint: "Lagu yang Anda putar akan muncul di sini." })}
            </>
          )}
          {tab === "playlists" && (
            <>
              <div className="px-4 pb-2">
                {naming ? (
                  <div className="flex gap-2">
                    <input autoFocus value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="Nama playlist"
                      onKeyDown={(e) => { if (e.key === "Enter") void create(); if (e.key === "Escape") setNaming(false); }}
                      className="min-w-0 flex-1 rounded-xl bg-raised px-4 py-3 text-[15px] outline-none placeholder:text-mute" />
                    <button onClick={() => void create()} disabled={!name.trim()} className="rounded-xl bg-white px-5 text-sm font-semibold text-black disabled:opacity-40">Buat</button>
                  </div>
                ) : (
                  <button onClick={() => setNaming(true)} className="flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left active:bg-raised">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-raised"><Plus className="h-6 w-6" /></span>
                    <span className="font-semibold">Buat playlist</span>
                  </button>
                )}
              </div>
              {playlists.length === 0 && !naming && <EmptyState title="Belum ada playlist" hint="Buat playlist lalu tambahkan lagu dari menu titik tiga." />}
              {playlists.map((p) => (
                <Link key={p.id} href={`/library/playlist/${p.id}`} className="flex items-center gap-3 px-4 py-2 active:bg-surface">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-raised"><ListMusic className="h-6 w-6 text-soft" /></span>
                  <span className="min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="text-sm text-mute">{p.trackIds.length} lagu</span></span>
                </Link>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
