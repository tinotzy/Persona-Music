/**
 * Konfigurasi SaavnX. SATU-SATUNYA tempat path endpoint didefinisikan.
 * Path di bawah mengikuti pola API JioSaavn yang umum dan BELUM diverifikasi
 * terhadap saavnx.vercel.app (API tidak dapat diakses saat proyek dibuat).
 * Kalau path berbeda, ubah di sini saja. Daftar path dicoba berurutan.
 */
export const SAAVNX_BASE = process.env.SAAVNX_BASE_URL || "https://saavnx.vercel.app/api";

export const ENDPOINTS = {
  searchSongs: ["/search/songs", "/search"],
  searchArtists: ["/search/artists"],
  searchPlaylists: ["/search/playlists"],
  songById: ["/songs/{id}", "/song/{id}"],
  songSuggestions: ["/songs/{id}/suggestions"],
  lyrics: ["/lyrics"],
} as const;

export const PARAMS = {
  query: "query",
  page: "page",
  limit: "limit",
  id: "id",
} as const;
