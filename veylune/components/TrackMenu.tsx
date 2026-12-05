"use client";
import { Heart, ListEnd, ListPlus, ListStart, Download } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Artwork } from "@/components/ui/Artwork";
import { useLibrary } from "@/stores/libraryStore";
import { usePlayer } from "@/stores/playerStore";
import { useUi } from "@/stores/uiStore";
import type { Track } from "@/types";

function Item({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-4 px-5 py-3.5 text-left text-[15px] active:bg-raised">
      <span className="text-soft">{icon}</span>{label}
    </button>
  );
}

/** Menu tambahan lagu + pemilih playlist. Dirender sekali di AppShell. */
export function TrackMenu() {
  const track = useUi((s) => s.menuTrack);
  const picker = useUi((s) => s.pickerTrack);
  const { closeMenu, openPicker, closePicker, showToast } = useUi.getState();
  const fav = useLibrary((s) => (track ? s.favorites.some((t) => t.id === track.id) : false));
  const saved = useLibrary((s) => (track ? s.saved.some((t) => t.id === track.id) : false));
  const playlists = useLibrary((s) => s.playlists);

  const run = (fn: (t: Track) => void, msg: string) => { if (track) { fn(track); showToast(msg); } closeMenu(); };

  return (
    <>
      <Sheet open={!!track} onClose={closeMenu}>
        {track && (
          <>
            <div className="flex items-center gap-3 px-5 py-4">
              <Artwork src={track.artwork} alt={track.title} className="h-12 w-12" />
              <div className="min-w-0"><p className="truncate font-semibold">{track.title}</p><p className="truncate text-sm text-mute">{track.artist}</p></div>
            </div>
            <Item icon={<ListStart className="h-5 w-5" />} label="Putar berikutnya" onClick={() => run((t) => usePlayer.getState().playNext(t), "Diputar berikutnya")} />
            <Item icon={<ListEnd className="h-5 w-5" />} label="Tambah ke antrean" onClick={() => run((t) => usePlayer.getState().addToQueue(t), "Ditambahkan ke antrean")} />
            <Item icon={<Heart className={`h-5 w-5 ${fav ? "fill-white" : ""}`} />} label={fav ? "Hapus dari favorit" : "Tambah ke favorit"}
              onClick={() => run((t) => void useLibrary.getState().toggleFavorite(t), fav ? "Dihapus dari favorit" : "Ditambahkan ke favorit")} />
            <Item icon={<Download className="h-5 w-5" />} label={saved ? "Hapus dari lagu tersimpan" : "Simpan lagu"}
              onClick={() => run((t) => void useLibrary.getState().toggleSaved(t), saved ? "Dihapus dari tersimpan" : "Lagu disimpan")} />
            <Item icon={<ListPlus className="h-5 w-5" />} label="Tambah ke playlist" onClick={() => openPicker(track)} />
          </>
        )}
      </Sheet>
      <Sheet open={!!picker} onClose={closePicker} title="Tambah ke playlist">
        {picker && (
          <>
            <NewPlaylistInline track={picker} />
            {playlists.length === 0 && <p className="px-5 py-3 text-sm text-mute">Belum ada playlist. Buat yang pertama di atas.</p>}
            {playlists.map((p) => (
              <button key={p.id} className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-raised"
                onClick={() => {
                  if (p.trackIds.includes(picker.id)) showToast("Lagu sudah ada di playlist");
                  else { void useLibrary.getState().addToPlaylist(p.id, picker); showToast(`Ditambahkan ke ${p.name}`); }
                  closePicker();
                }}>
                <span className="truncate">{p.name}</span><span className="text-sm text-mute">{p.trackIds.length} lagu</span>
              </button>
            ))}
          </>
        )}
      </Sheet>
    </>
  );
}

import { useState } from "react";
function NewPlaylistInline({ track }: { track: Track }) {
  const [name, setName] = useState("");
  const { closePicker, showToast } = useUi.getState();
  const submit = async () => {
    const p = await useLibrary.getState().createPlaylist(name);
    await useLibrary.getState().addToPlaylist(p.id, track);
    showToast(`Playlist "${p.name}" dibuat`);
    closePicker();
  };
  return (
    <div className="flex gap-2 px-5 py-3">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama playlist baru" maxLength={50}
        onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) void submit(); }}
        className="min-w-0 flex-1 rounded-xl bg-raised px-4 py-3 text-[15px] outline-none placeholder:text-mute" />
      <button disabled={!name.trim()} onClick={() => void submit()} className="rounded-xl bg-white px-4 text-sm font-semibold text-black disabled:opacity-40">Buat</button>
    </div>
  );
}
