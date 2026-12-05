// Jalankan: node scripts/probe-saavnx.mjs [kata kunci]
// Memeriksa path SaavnX yang dikonfigurasi di lib/saavnx/config.ts dan mencetak bentuk respons asli.
const BASE = process.env.SAAVNX_BASE_URL || "https://saavnx.vercel.app/api";
const q = process.argv[2] || "believer";
const paths = ["/search/songs?query=" + q, "/search?query=" + q, "/search/artists?query=" + q, "/search/playlists?query=" + q];
for (const p of paths) {
  try {
    const r = await fetch(BASE + p);
    const t = await r.text();
    console.log(`\n### ${p} -> ${r.status}\n${t.slice(0, 700)}`);
  } catch (e) { console.log(`\n### ${p} -> ERROR ${e.message}`); }
}
