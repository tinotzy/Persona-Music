"use client";
import Link from "next/link";
import { memo } from "react";
import { Artwork } from "@/components/ui/Artwork";
import type { ArtistItem, PlaylistItem, Track } from "@/types";

export const TrackCard = memo(function TrackCard({ track, onPlay }: { track: Track; onPlay: () => void }) {
  return (
    <button onClick={onPlay} className="w-36 shrink-0 text-left active:opacity-70" aria-label={`Putar ${track.title} oleh ${track.artist}`}>
      <Artwork src={track.artwork} alt={track.title} className="aspect-square w-full" />
      <p className="mt-2 truncate text-sm font-semibold">{track.title}</p>
      <p className="truncate text-xs text-mute">{track.artist}</p>
    </button>
  );
});

export const ArtistCard = memo(function ArtistCard({ artist }: { artist: ArtistItem }) {
  return (
    <Link href={`/search?q=${encodeURIComponent(artist.name)}`} className="w-28 shrink-0 text-center active:opacity-70">
      <Artwork src={artist.image} alt={artist.name} rounded="rounded-full" className="aspect-square w-full" />
      <p className="mt-2 truncate text-sm font-semibold">{artist.name}</p>
    </Link>
  );
});

export const PlaylistCard = memo(function PlaylistCard({ playlist }: { playlist: PlaylistItem }) {
  return (
    <Link href={`/search?q=${encodeURIComponent(playlist.name)}`} className="w-36 shrink-0 active:opacity-70">
      <Artwork src={playlist.image} alt={playlist.name} className="aspect-square w-full" />
      <p className="mt-2 line-clamp-2 text-sm font-semibold">{playlist.name}</p>
    </Link>
  );
});
