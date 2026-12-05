"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search as SearchIcon, X } from "lucide-react";
import { TrackRow } from "@/components/TrackRow";
import { TrackRowSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { ArtistCard } from "@/components/Cards";
import { HScroll } from "@/components/Section";
import { useDebounce } from "@/hooks/useDebounce";
import { useOnline } from "@/hooks/useOnline";
import { searchArtists, searchSongs } from "@/lib/saavnx/client";
import { usePlayer } from "@/stores/playerStore";
import { useSettings } from "@/stores/settingsStore";
import type { ArtistItem, Track } from "@/types";

function SearchInner() {
  const params = useSearchParams();
  const router = useRouter();
  const online = useOnline();
  const quality = useSettings((s) => s.audioQuality);
  const playTrack = usePlayer((s) => s.playTrack);
  const [input, setInput] = useState(params.get("q") ?? "");
  const query = useDebounce(input.trim(), 450);
  const [items, setItems] = useState<Track[]>([]);
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  const run = useCallback(async (q: string, p: number) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    if (p === 0) { setLoading(true); setError(null); } else setMore(true);
    try {
      const res = await searchSongs(q, p, quality, c.signal);
      if (c.signal.aborted) return;
      setItems((prev) => (p === 0 ? res.items : [...prev, ...res.items.filter((n) => !prev.some((o) => o.id === n.id))]));
      setPage(p); setHasMore(res.hasMore); setSearched(true);
      if (p === 0) searchArtists(q, c.signal).then((a) => { if (!c.signal.aborted) setArtists(a); }).catch(() => { if (!c.signal.aborted) setArtists([]); });
    } catch (e) {
      if (c.signal.aborted || (e as Error).name === "AbortError") return;
      if (p === 0) { setItems([]); setArtists([]); }
      setError((e as Error).message || "Pencarian gagal.");
    } finally {
      if (!c.signal.aborted) { setLoading(false); setMore(false); }
    }
  }, [quality]);

  useEffect(() => {
    if (query.length < 2) { ctrl.current?.abort(); setItems([]); setArtists([]); setSearched(false); setError(null); setLoading(false); return; }
    void run(query, 0);
    router.replace(`/search?q=${encodeURIComponent(query)}`, { scroll: false });
    return () => ctrl.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, run]);

  return (
    <div className="search-page">
      <div className="search-toolbar">
        <div className="search-field">
          <span className="search-bubbles" aria-hidden="true">
            <i className="search-bubble bubble-one" />
            <i className="search-bubble bubble-two" />
            <i className="search-bubble bubble-three" />
            <i className="search-bubble bubble-four" />
          </span>
          <SearchIcon className="h-5 w-5 shrink-0 text-mute" aria-hidden />
          <input
            value={input} onChange={(e) => setInput(e.target.value)} type="search" inputMode="search" enterKeyHint="search"
            placeholder="Cari lagu atau artis" aria-label="Cari lagu atau artis" autoFocus={!params.get("q")}
            className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-mute [&::-webkit-search-cancel-button]:hidden"
          />
          {input && <button onClick={() => setInput("")} aria-label="Hapus pencarian" className="p-1 text-mute"><X className="h-5 w-5" /></button>}
        </div>
      </div>

      <div className="search-results">
      {query.length < 2 && !loading && (
        <EmptyState icon={<SearchIcon className="h-9 w-9" />} title="Cari musik" hint="Ketik judul lagu atau nama artis. Minimal 2 huruf." />
      )}
      {loading && <TrackRowSkeleton />}
      {!loading && error && <ErrorState message={error} offline={!online} onRetry={() => void run(query, 0)} />}
      {!loading && !error && searched && items.length === 0 && (
        <EmptyState title={`Tidak ada hasil untuk “${query}”`} hint="Periksa ejaan atau coba kata kunci lain." />
      )}
      {!loading && !error && items.length > 0 && (
        <>
          {artists.length > 0 && <div className="mb-4"><h2 className="mb-3 px-4 text-lg font-bold">Artis</h2><HScroll>{artists.map((a) => <ArtistCard key={a.id} artist={a} />)}</HScroll></div>}
          <h2 className="mb-1 px-4 text-lg font-bold">Lagu</h2>
          {items.map((t) => <TrackRow key={t.id} track={t} onPlay={() => playTrack(t, items)} />)}
          {hasMore && (
            <div className="flex justify-center py-5">
              <button onClick={() => void run(query, page + 1)} disabled={more} className="flex items-center gap-2 rounded-pill bg-raised px-6 py-3 text-sm font-semibold active:scale-95 disabled:opacity-60">
                {more && <Loader2 className="h-4 w-4 animate-spin" />}Muat lebih banyak
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return <Suspense fallback={<TrackRowSkeleton />}><SearchInner /></Suspense>;
}
