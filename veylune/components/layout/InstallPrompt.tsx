"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { lsGet, lsSet } from "@/lib/storage";

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export function InstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  useEffect(() => {
    if (lsGet("veylune:install-dismissed", false)) return;
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (!evt) return null;
  return (
    <div className="fade-in mx-4 mb-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
      <Download className="h-5 w-5 shrink-0 text-soft" />
      <p className="flex-1 text-sm">Pasang Persona-Music di layar utama.</p>
      <button onClick={async () => { await evt.prompt(); setEvt(null); }} className="rounded-pill bg-white px-4 py-1.5 text-sm font-semibold text-black">Pasang</button>
      <button aria-label="Tutup" onClick={() => { lsSet("persona-music:install-dismissed", true); setEvt(null); }} className="p-1 text-mute"><X className="h-4 w-4" /></button>
    </div>
  );
}
