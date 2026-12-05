"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Group, SettingRow, Segmented, ActionButton } from "./SettingsUI";
import { Toggle } from "@/components/ui/Toggle";
import { Sheet } from "@/components/ui/Sheet";
import { formatBytes } from "@/lib/format";
import { storageEstimate } from "@/lib/db";
import { useSettings } from "@/stores/settingsStore";
import { useLibrary } from "@/stores/libraryStore";
import { useUi } from "@/stores/uiStore";
import type { AudioQuality, ThemeName } from "@/types";

import { APP_VERSION, type SectionId } from "./meta";

function Appearance() {
  const theme = useSettings((s) => s.theme);
  const reduce = useSettings((s) => s.reduceMotion);
  const set = useSettings((s) => s.set);
  return (
    <>
      <Group title="Tema">
        <SettingRow title="Warna latar" hint="Persona-Music selalu hitam-putih. Pilih kedalaman permukaan kartu."
          control={<Segmented<ThemeName> label="Tema" value={theme} onChange={(v) => set("theme", v)} options={[{ id: "charcoal", label: "Charcoal" }, { id: "black", label: "Hitam pekat" }]} />} />
      </Group>
      <Group title="Gerakan">
        <SettingRow title="Kurangi animasi" hint="Matikan transisi dan animasi."
          control={<Toggle label="Kurangi animasi" checked={reduce} onChange={(v) => set("reduceMotion", v)} />} />
      </Group>
    </>
  );
}

function PlayerSettings() {
  const quality = useSettings((s) => s.audioQuality);
  const autoplay = useSettings((s) => s.autoplayNext);
  const set = useSettings((s) => s.set);
  return (
    <>
      <Group title="Audio">
        <SettingRow title="Kualitas audio" hint="Berlaku untuk lagu yang diputar berikutnya. Kualitas rendah menghemat data."
          control={<Segmented<AudioQuality> label="Kualitas audio" value={quality} onChange={(v) => set("audioQuality", v)} options={[{ id: "low", label: "Rendah" }, { id: "medium", label: "Sedang" }, { id: "high", label: "Tinggi" }]} />} />
      </Group>
      <Group title="Pemutaran">
        <SettingRow title="Putar lagu berikutnya otomatis" hint="Lanjut ke lagu di antrean saat lagu selesai."
          control={<Toggle label="Putar otomatis" checked={autoplay} onChange={(v) => set("autoplayNext", v)} />} />
      </Group>
    </>
  );
}

function Performance() {
  const low = useSettings((s) => s.lowPerformance);
  const set = useSettings((s) => s.set);
  return (
    <Group title="Perangkat">
      <SettingRow title="Mode performa rendah" hint="Menonaktifkan latar buram di pemutar dan semua animasi. Cocok untuk Android dengan RAM kecil."
        control={<Toggle label="Mode performa rendah" checked={low} onChange={(v) => set("lowPerformance", v)} />} />
    </Group>
  );
}

function CacheSection() {
  const [size, setSize] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useUi((s) => s.showToast);
  const measure = useCallback(async () => {
    try {
      if (!("caches" in window)) { setSize(0); return; }
      let total = 0;
      for (const name of await caches.keys()) {
        const c = await caches.open(name);
        for (const req of await c.keys()) {
          const res = await c.match(req);
          const len = Number(res?.headers.get("content-length") ?? 0);
          total += len || (res ? (await res.clone().blob()).size : 0);
        }
      }
      setSize(total);
    } catch { setSize(null); }
  }, []);
  useEffect(() => { void measure(); }, [measure]);
  const clear = async () => {
    setBusy(true);
    try {
      if ("caches" in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
      toast("Cache dibersihkan");
    } catch { toast("Gagal membersihkan cache"); }
    setBusy(false); void measure();
  };
  return (
    <Group title="Cache aplikasi">
      <SettingRow title="Ukuran cache" hint="Tampilan aplikasi, sampul, dan hasil API. URL audio tidak pernah disimpan."
        control={<span className="text-sm tabular-nums text-soft">{size === null ? "—" : formatBytes(size)}</span>} />
      <SettingRow title="Bersihkan cache" hint="Pustaka, playlist, dan pengaturan tidak terhapus." control={<ActionButton onClick={() => void clear()} disabled={busy}>Bersihkan</ActionButton>} />
    </Group>
  );
}

function StorageSection() {
  const [est, setEst] = useState<{ usage: number; quota: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const lib = useLibrary();
  const reset = useSettings((s) => s.reset);
  const toast = useUi((s) => s.showToast);
  useEffect(() => { void storageEstimate().then(setEst); }, [lib.favorites.length, lib.history.length, lib.playlists.length]);
  const pct = est && est.quota > 0 ? Math.min(100, (est.usage / est.quota) * 100) : 0;
  return (
    <>
      <Group title="Pemakaian">
        <div className="px-4 py-4">
          {est ? (
            <>
              <div className="mb-2 flex justify-between text-sm"><span>{formatBytes(est.usage)} terpakai</span><span className="text-mute">dari {formatBytes(est.quota)}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-white" style={{ width: `${Math.max(pct, 1)}%` }} /></div>
            </>
          ) : <p className="text-sm text-mute">Informasi penyimpanan tidak didukung browser ini.</p>}
        </div>
      </Group>
      <Group title="Data pustaka di perangkat">
        <SettingRow title="Favorit" control={<span className="tabular-nums text-soft">{lib.favorites.length}</span>} />
        <SettingRow title="Lagu tersimpan" control={<span className="tabular-nums text-soft">{lib.saved.length}</span>} />
        <SettingRow title="Playlist" control={<span className="tabular-nums text-soft">{lib.playlists.length}</span>} />
        <SettingRow title="Riwayat pemutaran" control={<span className="tabular-nums text-soft">{lib.history.length}</span>} />
      </Group>
      <Group>
        <SettingRow title="Hapus semua data" hint="Menghapus favorit, playlist, tersimpan, riwayat, dan mengatur ulang pengaturan." control={<ActionButton danger onClick={() => setConfirm(true)}>Hapus</ActionButton>} />
      </Group>
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Hapus semua data?">
        <p className="px-5 pb-3 text-sm text-mute">Tindakan ini tidak dapat dibatalkan.</p>
        <div className="flex gap-2 px-5">
          <button onClick={() => setConfirm(false)} className="flex-1 rounded-xl bg-raised py-3 font-semibold">Batal</button>
          <button onClick={async () => { await lib.clearAll(); reset(); setConfirm(false); toast("Semua data dihapus"); }} className="flex-1 rounded-xl bg-white py-3 font-semibold text-black">Hapus semua</button>
        </div>
      </Sheet>
    </>
  );
}

function About() {
  return (
    <>
      <div className="flex flex-col items-center px-6 pb-6 pt-4 text-center">
        <Image src="/icons/icon-192.png" alt="Logo Persona-Music" width={96} height={96} className="rounded-3xl" priority />
        <h2 className="mt-4 text-2xl font-bold">Persona-Music</h2>
        <p className="text-sm text-mute">Musik untuk suasana dan ceritamu</p>
      </div>
      <Group>
        <SettingRow title="Versi" control={<span className="text-soft">{APP_VERSION}</span>} />
        <SettingRow title="Dikembangkan oleh" control={<span className="text-soft">TinoXD &amp; MkdirCup</span>} />
        <SettingRow title="Sumber musik" control={<span className="text-soft">SaavnX</span>} />
      </Group>
      <p className="px-6 text-center text-xs leading-relaxed text-mute">
        Pemutaran di latar belakang dan kontrol layar kunci bergantung pada dukungan browser dan sistem operasi perangkat Anda.
      </p>
      <p className="px-6 pt-4 text-center text-xs text-mute">Dibuat dengan cermat oleh TinoXD &amp; MkdirCup.</p>
    </>
  );
}

export function SectionBody({ id }: { id: SectionId }) {
  switch (id) {
    case "appearance": return <Appearance />;
    case "player": return <PlayerSettings />;
    case "performance": return <Performance />;
    case "cache": return <CacheSection />;
    case "storage": return <StorageSection />;
    case "about": return <About />;
  }
}
