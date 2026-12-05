import { ENDPOINTS, PARAMS } from "./config";
import {
  extractLyricsText, normalizeArtists, normalizePlaylists, normalizeTracks,
  parseLyrics, unwrapObject, normalizeTrack,
} from "./normalize";
import type { ArtistItem, AudioQuality, LyricsResult, PlaylistItem, Track } from "@/types";

export class ApiError extends Error {
  constructor(message: string, public kind: "network" | "invalid" | "notfound" | "http") {
    super(message);
  }
}

const PROXY = "/api/saavnx";
const cache = new Map<string, { at: number; value: unknown }>();
const TTL = 60_000;
const inflight = new Map<string, Promise<unknown>>();

async function getJson(path: string, params: Record<string, string | number>, signal?: AbortSignal): Promise<unknown> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const url = `${PROXY}${path}${qs ? `?${qs}` : ""}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const existing = inflight.get(url);
  if (existing && !signal) return existing;

  const run = (async () => {
    let res: Response;
    try {
      res = await fetch(url, { signal });
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      throw new ApiError("Tidak dapat terhubung ke server musik. Periksa koneksi internet.", "network");
    }
    if (res.status === 404) throw new ApiError("Data tidak ditemukan.", "notfound");
    if (!res.ok) throw new ApiError(`Server musik mengembalikan error (${res.status}).`, "http");
    try {
      const json = await res.json();
      cache.set(url, { at: Date.now(), value: json });
      if (cache.size > 100) cache.delete(cache.keys().next().value as string);
      return json;
    } catch {
      throw new ApiError("Respons server musik tidak valid.", "invalid");
    }
  })();
  if (!signal) {
    inflight.set(url, run);
    run.finally(() => inflight.delete(url)).catch(() => undefined);
  }
  return run;
}

async function tryPaths<T>(
  paths: readonly string[],
  params: Record<string, string | number>,
  parse: (json: unknown) => T,
  isEmpty: (v: T) => boolean,
  signal?: AbortSignal,
): Promise<T> {
  let lastErr: unknown;
  let lastValue: T | undefined;
  for (const p of paths) {
    try {
      const value = parse(await getJson(p, params, signal));
      if (!isEmpty(value)) return value;
      lastValue = value;
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      lastErr = e;
    }
  }
  if (lastValue !== undefined) return lastValue;
  throw lastErr instanceof Error ? lastErr : new ApiError("Respons tidak valid.", "invalid");
}

export interface SearchPage<T> { items: T[]; page: number; hasMore: boolean }
const PAGE_SIZE = 20;

export async function searchSongs(query: string, page: number, quality: AudioQuality, signal?: AbortSignal): Promise<SearchPage<Track>> {
  const items = await tryPaths(
    ENDPOINTS.searchSongs,
    { [PARAMS.query]: query, [PARAMS.page]: page, [PARAMS.limit]: PAGE_SIZE },
    (j) => normalizeTracks(j, quality),
    (v) => v.length === 0,
    signal,
  );
  return { items, page, hasMore: items.length >= PAGE_SIZE };
}

export async function searchArtists(query: string, signal?: AbortSignal): Promise<ArtistItem[]> {
  return tryPaths(ENDPOINTS.searchArtists, { [PARAMS.query]: query, [PARAMS.limit]: 12 }, normalizeArtists, (v) => v.length === 0, signal);
}

export async function searchPlaylists(query: string, signal?: AbortSignal): Promise<PlaylistItem[]> {
  return tryPaths(ENDPOINTS.searchPlaylists, { [PARAMS.query]: query, [PARAMS.limit]: 10 }, normalizePlaylists, (v) => v.length === 0, signal);
}

/** Detail lagu: dipakai untuk menyegarkan audioUrl (URL audio bersifat sementara). */
export async function getSong(id: string, quality: AudioQuality, signal?: AbortSignal): Promise<Track> {
  let lastErr: unknown;
  for (const tpl of ENDPOINTS.songById) {
    const path = tpl.replace("{id}", encodeURIComponent(id));
    try {
      const json = await getJsonFresh(path, {}, signal);
      const o = unwrapObject(json);
      const t = o ? normalizeTrack(o, quality) : null;
      if (t) return t;
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      lastErr = e;
    }
  }
  // fallback ke parameter id
  try {
    const t = await tryPaths(ENDPOINTS.songById.map((p) => p.replace("/{id}", "")), { [PARAMS.id]: id },
      (j) => { const o = unwrapObject(j); return o ? normalizeTrack(o, quality) : null; }, (v) => v === null, signal);
    if (t) return t;
  } catch (e) { lastErr = e; }
  throw lastErr instanceof Error ? lastErr : new ApiError("Lagu tidak ditemukan.", "notfound");
}

async function getJsonFresh(path: string, params: Record<string, string | number>, signal?: AbortSignal) {
  // lewati cache agar audioUrl selalu segar
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const res = await fetch(`${PROXY}${path}${qs ? `?${qs}` : ""}${qs ? "&" : "?"}_=${Date.now()}`, { signal }).catch((e) => {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError("Tidak dapat terhubung ke server musik.", "network");
  });
  if (res.status === 404) throw new ApiError("Lagu tidak ditemukan.", "notfound");
  if (!res.ok) throw new ApiError(`Server musik mengembalikan error (${res.status}).`, "http");
  try { return await res.json(); } catch { throw new ApiError("Respons server musik tidak valid.", "invalid"); }
}

export async function getSuggestions(id: string, quality: AudioQuality, signal?: AbortSignal): Promise<Track[]> {
  const paths = ENDPOINTS.songSuggestions.map((p) => p.replace("{id}", encodeURIComponent(id)));
  return tryPaths(paths, { [PARAMS.limit]: 15 }, (j) => normalizeTracks(j, quality), (v) => v.length === 0, signal);
}

export async function getLyrics(track: Track, signal?: AbortSignal): Promise<LyricsResult | null> {
  try {
    const json = await tryPaths(
      ENDPOINTS.lyrics,
      { [PARAMS.id]: track.id },
      (j) => extractLyricsText(j),
      (v) => !v.synced && !v.plain,
      signal,
    );
    const text = json.synced || json.plain;
    if (!text) return null;
    const parsed = parseLyrics(text);
    return parsed.lines.length ? parsed : null;
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    if (e instanceof ApiError && (e.kind === "notfound" || e.kind === "invalid")) return null;
    throw e;
  }
}
