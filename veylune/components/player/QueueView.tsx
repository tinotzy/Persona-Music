"use client";
import { ArrowDown, ArrowUp, ListMusic, Trash2, X } from "lucide-react";
import { Artwork } from "@/components/ui/Artwork";
import { EmptyState } from "@/components/ui/States";
import { usePlayer } from "@/stores/playerStore";

export function QueueView() {
  const queue = usePlayer((s) => s.queue);
  const index = usePlayer((s) => s.index);
  const status = usePlayer((s) => s.status);
  const jumpTo = usePlayer((s) => s.jumpTo);
  const move = usePlayer((s) => s.moveInQueue);
  const remove = usePlayer((s) => s.removeFromQueue);
  const clear = usePlayer((s) => s.clearQueue);

  if (!queue.length) return <EmptyState icon={<ListMusic className="h-9 w-9" />} title="Antrean kosong" hint="Tambahkan lagu dari menu titik tiga pada daftar lagu." />;
  const now = queue[index];
  const upcoming = queue.map((t, i) => ({ t, i })).filter(({ i }) => i !== index);

  return (
    <div className="px-4 pb-8">
      <p className="mb-2 mt-1 text-sm font-semibold text-mute">Sedang diputar</p>
      {now && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-raised p-2.5">
          <Artwork src={now.artwork} alt={now.title} className="h-12 w-12" />
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{now.title}</p><p className="truncate text-sm text-mute">{now.artist}</p></div>
          <span className="pr-2 text-xs text-mute">{status === "playing" ? "Memutar" : "Jeda"}</span>
        </div>
      )}
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-mute">Selanjutnya ({upcoming.length})</p>
        {queue.length > 1 && (
          <button onClick={clear} className="flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm text-soft active:bg-raised"><Trash2 className="h-4 w-4" />Bersihkan</button>
        )}
      </div>
      {upcoming.length === 0 && <p className="py-6 text-center text-sm text-mute">Tidak ada lagu berikutnya.</p>}
      <ul>
        {upcoming.map(({ t, i }) => (
          <li key={`${t.id}-${i}`} className="flex items-center gap-1">
            <button onClick={() => jumpTo(i)} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left" aria-label={`Putar ${t.title}`}>
              <Artwork src={t.artwork} alt={t.title} className="h-11 w-11" rounded="rounded-lg" />
              <div className="min-w-0"><p className="truncate text-[15px]">{t.title}</p><p className="truncate text-xs text-mute">{t.artist}</p></div>
            </button>
            <button disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Naikkan" className="rounded-full p-2 text-soft disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            <button disabled={i === queue.length - 1} onClick={() => move(i, i + 1)} aria-label="Turunkan" className="rounded-full p-2 text-soft disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            <button onClick={() => remove(i)} aria-label={`Hapus ${t.title} dari antrean`} className="rounded-full p-2 text-soft"><X className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
