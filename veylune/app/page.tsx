"use client";
import Image from "next/image";
import Link from "next/link";
import { Settings } from "lucide-react";
import { greeting } from "@/lib/format";
import { getSuggestions, searchArtists, searchPlaylists, searchSongs } from "@/lib/saavnx/client";
import { AsyncSection, HScroll, Row } from "@/components/Section";
import { ArtistCard, PlaylistCard, TrackCard } from "@/components/Cards";
import { InstallPrompt } from "@/components/layout/InstallPrompt";
import { useLibrary } from "@/stores/libraryStore";
import { usePlayer } from "@/stores/playerStore";
import { useSettings } from "@/stores/settingsStore";
import type { Track } from "@/types";

// Sumber kata kunci untuk bagian beranda. Datanya tetap nyata dari SaavnX; hanya kueri pencariannya yang kami pilih.
const Q = { trending: "trending", recommended: "top hits", artists: "top artists", playlists: "top playlists", mix: "mix" };

export default function HomePage() {
  const quality = useSettings((s) => s.audioQuality);
  const history = useLibrary((s) => s.history);
  const ready = useLibrary((s) => s.ready);
  const playTrack = usePlayer((s) => s.playTrack);
  const seedId = history[0]?.id;
  const recent = history.slice(0, 12);

  const trackRow = (items: Track[]) => (
    <HScroll>{items.map((t) => <TrackCard key={t.id} track={t} onPlay={() => playTrack(t, items)} />)}</HScroll>
  );

  return (
    <div className="pt-[calc(1rem+var(--safe-top))]">
      <header className="mb-5 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Image src="/icons/icon-96.png" alt="Veylune" width={36} height={36} className="rounded-lg" priority />
          <h1 className="text-2xl font-bold">{greeting()}</h1>
        </div>
        <Link href="/settings" aria-label="Pengaturan" className="rounded-full p-2.5 active:bg-surface"><Settings className="h-6 w-6" /></Link>
      </header>

      <InstallPrompt />

      {ready && recent.length > 0 && (
        <Row title="Baru diputar">
          <HScroll>{recent.map((t) => <TrackCard key={t.id} track={t} onPlay={() => playTrack(t, recent)} />)}</HScroll>
        </Row>
      )}

      <AsyncSection<Track> title="Sedang tren" deps={[quality]} load={(s) => searchSongs(Q.trending, 0, quality, s).then((r) => r.items)} render={trackRow} />

      <AsyncSection<Track> title="Rekomendasi lagu" deps={[quality]} load={(s) => searchSongs(Q.recommended, 0, quality, s).then((r) => r.items)} render={trackRow} />

      <AsyncSection title="Artis populer" round deps={[]} load={(s) => searchArtists(Q.artists, s)}
        render={(items) => <HScroll>{items.map((a) => <ArtistCard key={a.id} artist={a} />)}</HScroll>} />

      <AsyncSection title="Playlist pilihan" deps={[]} load={(s) => searchPlaylists(Q.playlists, s)}
        render={(items) => <HScroll>{items.map((p) => <PlaylistCard key={p.id} playlist={p} />)}</HScroll>} />

      <AsyncSection<Track> title="Dibuat untukmu" deps={[quality, seedId]}
        load={(s) => (seedId ? getSuggestions(seedId, quality, s).catch(() => searchSongs(Q.mix, 0, quality, s).then((r) => r.items)) : searchSongs(Q.mix, 0, quality, s).then((r) => r.items))}
        render={trackRow} />

      <p className="px-4 pb-6 pt-2 text-center text-xs text-mute">Copyright © 2026 MkdirCup. All Rights Reserved.</p>
    </div>
  );
}
