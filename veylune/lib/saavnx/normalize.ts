import type { ArtistItem, AudioQuality, LyricLine, LyricsResult, PlaylistItem, Track } from "@/types";

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");

export function decodeHtml(s: string): string {
  return s
    .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

/** Ambil array hasil dari berbagai bentuk pembungkus respons. */
export function unwrapList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isObj(payload)) return [];
  const candidates = [payload.data, payload.results, payload.songs, payload.items];
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
    if (isObj(c)) {
      const inner = unwrapList(c);
      if (inner.length) return inner;
    }
  }
  return [];
}

export function unwrapObject(payload: unknown): Json | null {
  if (Array.isArray(payload)) return isObj(payload[0]) ? payload[0] : null;
  if (!isObj(payload)) return null;
  if (isObj(payload.data)) return payload.data;
  if (Array.isArray(payload.data)) return isObj(payload.data[0]) ? payload.data[0] : null;
  return payload;
}

const QUALITY_RANK: Record<AudioQuality, string[]> = {
  low: ["48kbps", "96kbps", "160kbps", "320kbps"],
  medium: ["160kbps", "96kbps", "320kbps", "48kbps"],
  high: ["320kbps", "160kbps", "96kbps", "48kbps"],
};

function pickUrl(v: unknown, prefer: string[] = ["500x500", "150x150"]): string {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) {
    const items = v.filter(isObj);
    for (const q of prefer) {
      const hit = items.find((i) => str(i.quality) === q);
      const u = hit && (str(hit.url) || str(hit.link));
      if (u) return u;
    }
    const last = items[items.length - 1];
    return last ? str(last.url) || str(last.link) : "";
  }
  return "";
}

function artistName(raw: Json): string {
  const artists = raw.artists;
  if (isObj(artists) && Array.isArray(artists.primary)) {
    const names = artists.primary.filter(isObj).map((a) => str(a.name)).filter(Boolean);
    if (names.length) return names.join(", ");
  }
  const direct = str(raw.primaryArtists) || str(raw.artist) || str(raw.singers) || str(raw.subtitle);
  return direct;
}

export function normalizeTrack(raw: unknown, quality: AudioQuality = "medium"): Track | null {
  if (!isObj(raw)) return null;
  const id = str(raw.id);
  const title = decodeHtml(str(raw.name) || str(raw.title) || str(raw.song));
  if (!id || !title) return null;
  const album = isObj(raw.album) ? str(raw.album.name) : str(raw.album);
  const dur = Number(raw.duration);
  const audioUrl = pickUrl(raw.downloadUrl ?? raw.download_url ?? raw.media_url ?? raw.url, QUALITY_RANK[quality]);
  return {
    id,
    title,
    artist: decodeHtml(artistName(raw)) || "Artis tidak diketahui",
    album: decodeHtml(album),
    artwork: pickUrl(raw.image ?? raw.artwork),
    duration: Number.isFinite(dur) ? dur : 0,
    audioUrl,
    source: "saavnx",
  };
}

export function normalizeTracks(payload: unknown, quality: AudioQuality = "medium"): Track[] {
  return unwrapList(payload).map((r) => normalizeTrack(r, quality)).filter((t): t is Track => t !== null);
}

export function normalizeArtists(payload: unknown): ArtistItem[] {
  return unwrapList(payload)
    .filter(isObj)
    .map((a) => ({ id: str(a.id), name: decodeHtml(str(a.name) || str(a.title)), image: pickUrl(a.image) }))
    .filter((a) => a.id && a.name);
}

export function normalizePlaylists(payload: unknown): PlaylistItem[] {
  return unwrapList(payload)
    .filter(isObj)
    .map((p) => ({
      id: str(p.id),
      name: decodeHtml(str(p.name) || str(p.title)),
      image: pickUrl(p.image),
      songCount: Number(p.songCount) || undefined,
    }))
    .filter((p) => p.id && p.name);
}

const LRC = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

export function parseLyrics(text: string): LyricsResult {
  const clean = text.replace(/<br\s*\/?>/gi, "\n");
  const lines: LyricLine[] = [];
  for (const row of clean.split(/\r?\n/)) {
    const times = [...row.matchAll(LRC)];
    const body = row.replace(LRC, "").trim();
    if (times.length) {
      for (const m of times) {
        const frac = m[3] ? Number(m[3].padEnd(3, "0").slice(0, 3)) / 1000 : 0;
        lines.push({ time: Number(m[1]) * 60 + Number(m[2]) + frac, text: body });
      }
    } else if (body) {
      lines.push({ time: null, text: body });
    }
  }
  const synced = lines.some((l) => l.time !== null);
  if (synced) {
    return { synced: true, lines: lines.filter((l) => l.time !== null).sort((a, b) => (a.time as number) - (b.time as number)) };
  }
  return { synced: false, lines };
}

export function extractLyricsText(payload: unknown): { synced: string; plain: string } {
  const o = unwrapObject(payload);
  if (!o) return { synced: "", plain: "" };
  const synced = str(o.syncedLyrics) || str(o.lrc) || str(o.synced);
  const plain = str(o.lyrics) || str(o.plainLyrics) || str(o.snippet) || str(o.plain);
  return { synced, plain };
}
