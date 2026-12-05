"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, ListMusic, Pencil, Play, Shuffle, Trash2, X } from "lucide-react";
import { TrackRow } from "@/components/TrackRow";
import { EmptyState } from "@/components/ui/States";
import { TrackRowSkeleton } from "@/components/ui/Skeleton";
import { Sheet } from "@/components/ui/Sheet";
import { useLibrary } from "@/stores/libraryStore";
import { usePlayer } from "@/stores/playerStore";
import { useUi } from "@/stores/uiStore";

export default function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ready = useLibrary((s) => s.ready);
  const playlist = useLibrary((s) => s.playlists.find((p) => p.id === id));
  const trackMap = useLibrary((s) => s.tracks);
  const playQueue = usePlayer((s) => s.playQueue);
  const playTrack = usePlayer((s) => s.playTrack);
  const showToast = useUi((s) => s.showToast);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  if (!ready) return <div className="pt-[calc(1rem+var(--safe-top))]"><TrackRowSkeleton /></div>;
  if (!playlist) {
    return (
      <div className="pt-[calc(4rem+var(--safe-top))]">
        <EmptyState title="Playlist tidak ditemukan" hint="Playlist ini mungkin sudah dihapus."
          action={<button onClick={() => router.replace("/library")} className="rounded-pill bg-white px-6 py-2.5 text-sm font-semibold text-black">Kembali ke Pustaka</button>} />
      </div>
    );
  }

  const tracks = playlist.trackIds.map((t) => trackMap[t]).filter(Boolean);
  const lib = useLibrary.getState();

  return (
    <div className="pt-[calc(0.5rem+var(--safe-top))]">
      <header className="flex items-center gap-1 px-2">
        <button onClick={() => router.back()} aria-label="Kembali" className="rounded-full p-2.5 active:bg-surface"><ArrowLeft className="h-6 w-6" /></button>
        <div className="flex-1" />
        <button onClick={() => { setName(playlist.name); setRenaming(true); }} aria-label="Ubah nama playlist" className="rounded-full p-2.5 active:bg-surface"><Pencil className="h-5 w-5" /></button>
        <button onClick={() => setConfirmDel(true)} aria-label="Hapus playlist" className="rounded-full p-2.5 active:bg-surface"><Trash2 className="h-5 w-5" /></button>
      </header>
      <div className="px-4 pb-4 pt-2">
        <h1 className="break-words text-3xl font-bold">{playlist.name}</h1>
        <p className="mt-1 text-sm text-mute">{tracks.length} lagu</p>
        {tracks.length > 0 && (
          <div className="mt-4 flex gap-2">
            <button onClick={() => playQueue(tracks, 0, false)} className="flex items-center gap-2 rounded-pill bg-white px-6 py-3 text-sm font-semibold text-black active:scale-95"><Play className="h-4 w-4 fill-black" />Putar</button>
            <button onClick={() => playQueue(tracks, 0, true)} className="flex items-center gap-2 rounded-pill bg-raised px-6 py-3 text-sm font-semibold active:scale-95"><Shuffle className="h-4 w-4" />Acak</button>
          </div>
        )}
      </div>

      {tracks.length === 0 ? (
        <EmptyState icon={<ListMusic className="h-9 w-9" />} title="Playlist kosong" hint="Tambahkan lagu lewat menu titik tiga › Tambah ke playlist." />
      ) : tracks.map((t, i) => (
        <TrackRow key={t.id} track={t} onPlay={() => playTrack(t, tracks)} hideMenu
          trailing={
            <div className="flex items-center">
              <button disabled={i === 0} onClick={() => void lib.moveInPlaylist(playlist.id, i, i - 1)} aria-label="Naikkan" className="rounded-full p-2 text-soft disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button disabled={i === tracks.length - 1} onClick={() => void lib.moveInPlaylist(playlist.id, i, i + 1)} aria-label="Turunkan" className="rounded-full p-2 text-soft disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              <button onClick={() => { void lib.removeFromPlaylist(playlist.id, t.id); showToast("Lagu dihapus dari playlist"); }} aria-label={`Hapus ${t.title}`} className="rounded-full p-2 text-soft"><X className="h-4 w-4" /></button>
            </div>
          } />
      ))}

      <Sheet open={renaming} onClose={() => setRenaming(false)} title="Ubah nama playlist">
        <div className="flex gap-2 px-5 py-3">
          <input autoFocus value={name} maxLength={50} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) { void lib.renamePlaylist(playlist.id, name); setRenaming(false); } }}
            className="min-w-0 flex-1 rounded-xl bg-raised px-4 py-3 text-[15px] outline-none" />
          <button disabled={!name.trim()} onClick={() => { void lib.renamePlaylist(playlist.id, name); setRenaming(false); }} className="rounded-xl bg-white px-5 text-sm font-semibold text-black disabled:opacity-40">Simpan</button>
        </div>
      </Sheet>
      <Sheet open={confirmDel} onClose={() => setConfirmDel(false)} title="Hapus playlist?">
        <p className="px-5 pb-3 text-sm text-mute">“{playlist.name}” akan dihapus dari perangkat ini. Lagu tidak ikut terhapus dari favorit.</p>
        <div className="flex gap-2 px-5">
          <button onClick={() => setConfirmDel(false)} className="flex-1 rounded-xl bg-raised py-3 font-semibold">Batal</button>
          <button onClick={() => { void lib.deletePlaylist(playlist.id); showToast("Playlist dihapus"); router.replace("/library"); }} className="flex-1 rounded-xl bg-white py-3 font-semibold text-black">Hapus</button>
        </div>
      </Sheet>
    </div>
  );
}
