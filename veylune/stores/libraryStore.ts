import { create } from "zustand";
import { dbClear, dbDelete, dbGetAll, dbPut } from "@/lib/db";
import type { Stamped, PlaylistRecord } from "@/lib/db";
import { uid } from "@/lib/format";
import type { Track } from "@/types";

const HISTORY_LIMIT = 100;
const strip = (t: Track): Track => ({
  id: t.id, title: t.title, artist: t.artist, album: t.album,
  artwork: t.artwork, duration: t.duration, audioUrl: "", source: "saavnx",
});

interface LibraryState {
  ready: boolean;
  error: string | null;
  favorites: Stamped[];
  saved: Stamped[];
  history: Stamped[];
  playlists: PlaylistRecord[];
  tracks: Record<string, Track>;
  load: () => Promise<void>;
  isFavorite: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleFavorite: (t: Track) => Promise<void>;
  toggleSaved: (t: Track) => Promise<void>;
  addHistory: (t: Track) => Promise<void>;
  clearHistory: () => Promise<void>;
  createPlaylist: (name: string) => Promise<PlaylistRecord>;
  renamePlaylist: (id: string, name: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, t: Track) => Promise<void>;
  removeFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  moveInPlaylist: (playlistId: string, from: number, to: number) => Promise<void>;
  playlistTracks: (playlistId: string) => Track[];
  clearAll: () => Promise<void>;
}

const guard = async (fn: () => Promise<unknown>, set: (p: Partial<LibraryState>) => void) => {
  try { await fn(); set({ error: null }); }
  catch { set({ error: "Penyimpanan lokal gagal. Mungkin penyimpanan penuh atau diblokir browser." }); }
};

export const useLibrary = create<LibraryState>((set, get) => ({
  ready: false, error: null, favorites: [], saved: [], history: [], playlists: [], tracks: {},

  load: async () => {
    if (get().ready) return;
    try {
      const [favorites, saved, history, playlists, tracks] = await Promise.all([
        dbGetAll<Stamped>("favorites"), dbGetAll<Stamped>("saved"), dbGetAll<Stamped>("history"),
        dbGetAll<PlaylistRecord>("playlists"), dbGetAll<Track>("tracks"),
      ]);
      const byTime = (a: Stamped, b: Stamped) => b.addedAt - a.addedAt;
      set({
        ready: true, error: null,
        favorites: favorites.sort(byTime), saved: saved.sort(byTime), history: history.sort(byTime),
        playlists: playlists.sort((a, b) => b.updatedAt - a.updatedAt),
        tracks: Object.fromEntries(tracks.map((t) => [t.id, t])),
      });
    } catch {
      set({ ready: true, error: "Penyimpanan lokal tidak tersedia di browser ini." });
    }
  },

  isFavorite: (id) => get().favorites.some((t) => t.id === id),
  isSaved: (id) => get().saved.some((t) => t.id === id),

  toggleFavorite: async (t) => {
    const exists = get().isFavorite(t.id);
    if (exists) {
      set({ favorites: get().favorites.filter((x) => x.id !== t.id) });
      await guard(() => dbDelete("favorites", t.id), set);
    } else {
      const rec: Stamped = { ...strip(t), addedAt: Date.now() };
      set({ favorites: [rec, ...get().favorites] });
      await guard(() => dbPut("favorites", rec), set);
    }
  },

  toggleSaved: async (t) => {
    const exists = get().isSaved(t.id);
    if (exists) {
      set({ saved: get().saved.filter((x) => x.id !== t.id) });
      await guard(() => dbDelete("saved", t.id), set);
    } else {
      const rec: Stamped = { ...strip(t), addedAt: Date.now() };
      set({ saved: [rec, ...get().saved] });
      await guard(() => dbPut("saved", rec), set);
    }
  },

  addHistory: async (t) => {
    const rec: Stamped = { ...strip(t), addedAt: Date.now() };
    const next = [rec, ...get().history.filter((x) => x.id !== t.id)];
    const overflow = next.splice(HISTORY_LIMIT);
    set({ history: next });
    await guard(async () => {
      await dbPut("history", rec);
      await Promise.all(overflow.map((o) => dbDelete("history", o.id)));
    }, set);
  },

  clearHistory: async () => { set({ history: [] }); await guard(() => dbClear("history"), set); },

  createPlaylist: async (name) => {
    const now = Date.now();
    const p: PlaylistRecord = { id: uid(), name: name.trim() || "Playlist baru", trackIds: [], createdAt: now, updatedAt: now };
    set({ playlists: [p, ...get().playlists] });
    await guard(() => dbPut("playlists", p), set);
    return p;
  },

  renamePlaylist: async (id, name) => {
    const p = get().playlists.find((x) => x.id === id);
    if (!p || !name.trim()) return;
    const next = { ...p, name: name.trim(), updatedAt: Date.now() };
    set({ playlists: get().playlists.map((x) => (x.id === id ? next : x)) });
    await guard(() => dbPut("playlists", next), set);
  },

  deletePlaylist: async (id) => {
    set({ playlists: get().playlists.filter((x) => x.id !== id) });
    await guard(() => dbDelete("playlists", id), set);
  },

  addToPlaylist: async (playlistId, t) => {
    const p = get().playlists.find((x) => x.id === playlistId);
    if (!p || p.trackIds.includes(t.id)) return;
    const next = { ...p, trackIds: [...p.trackIds, t.id], updatedAt: Date.now() };
    const meta = strip(t);
    set({
      playlists: get().playlists.map((x) => (x.id === playlistId ? next : x)),
      tracks: { ...get().tracks, [t.id]: meta },
    });
    await guard(async () => { await dbPut("tracks", meta); await dbPut("playlists", next); }, set);
  },

  removeFromPlaylist: async (playlistId, trackId) => {
    const p = get().playlists.find((x) => x.id === playlistId);
    if (!p) return;
    const next = { ...p, trackIds: p.trackIds.filter((i) => i !== trackId), updatedAt: Date.now() };
    set({ playlists: get().playlists.map((x) => (x.id === playlistId ? next : x)) });
    await guard(() => dbPut("playlists", next), set);
  },

  moveInPlaylist: async (playlistId, from, to) => {
    const p = get().playlists.find((x) => x.id === playlistId);
    if (!p || to < 0 || to >= p.trackIds.length || from === to) return;
    const ids = [...p.trackIds];
    const [item] = ids.splice(from, 1);
    ids.splice(to, 0, item);
    const next = { ...p, trackIds: ids, updatedAt: Date.now() };
    set({ playlists: get().playlists.map((x) => (x.id === playlistId ? next : x)) });
    await guard(() => dbPut("playlists", next), set);
  },

  playlistTracks: (playlistId) => {
    const p = get().playlists.find((x) => x.id === playlistId);
    if (!p) return [];
    const map = get().tracks;
    return p.trackIds.map((id) => map[id]).filter(Boolean);
  },

  clearAll: async () => {
    set({ favorites: [], saved: [], history: [], playlists: [], tracks: {} });
    await guard(async () => {
      await Promise.all((["favorites", "saved", "history", "playlists", "tracks"] as const).map((s) => dbClear(s)));
    }, set);
  },
}));
