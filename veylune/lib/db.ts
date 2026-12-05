import type { Track, UserPlaylist } from "@/types";

const DB_NAME = "veylune";
const DB_VERSION = 1;
export type StoreName = "favorites" | "playlists" | "history" | "saved" | "tracks";

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("IndexedDB tidak tersedia"));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of ["favorites", "playlists", "history", "saved", "tracks"] as StoreName[]) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

async function tx<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const dbGetAll = <T>(store: StoreName) => tx<T[]>(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>);
export const dbPut = <T>(store: StoreName, value: T) => tx(store, "readwrite", (s) => s.put(value));
export const dbDelete = (store: StoreName, id: string) => tx(store, "readwrite", (s) => s.delete(id));
export const dbClear = (store: StoreName) => tx(store, "readwrite", (s) => s.clear());
export const dbCount = (store: StoreName) => tx<number>(store, "readonly", (s) => s.count());

export type Stamped = Track & { addedAt: number };
export type PlaylistRecord = UserPlaylist;

/** Estimasi penyimpanan browser. */
export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return null;
  const e = await navigator.storage.estimate();
  return { usage: e.usage ?? 0, quota: e.quota ?? 0 };
}
