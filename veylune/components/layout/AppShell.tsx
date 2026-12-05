"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { WifiOff } from "lucide-react";
import { BottomNav, NAV_HEIGHT } from "./BottomNav";
import { SideNav } from "./SideNav";
import { MiniPlayer } from "@/components/player/MiniPlayer";
import { TrackMenu } from "@/components/TrackMenu";
import { Toast } from "@/components/ui/Toast";
import { AmbientBubbles } from "@/components/ui/AmbientBubbles";
import { useOnline } from "@/hooks/useOnline";
import { initPlayer, usePlayer } from "@/stores/playerStore";
import { useLibrary } from "@/stores/libraryStore";
import { useSettings } from "@/stores/settingsStore";

const NowPlaying = dynamic(() => import("@/components/player/NowPlaying"), { ssr: false });

const MINI_H = 64;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const online = useOnline();
  const hasTrack = usePlayer((s) => s.queue.length > 0);
  const reduce = useSettings((s) => s.reduceMotion);
  const lowPerf = useSettings((s) => s.lowPerformance);
  const theme = useSettings((s) => s.theme);
  const inSettings = path.startsWith("/settings");

  useEffect(() => {
    useSettings.getState().hydrate();
    initPlayer();
    void useLibrary.getState().load();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduce || lowPerf);
  }, [reduce, lowPerf]);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-black", theme === "black");
  }, [theme]);

  // Tanpa ruang kosong: di Pengaturan nav & mini player hilang dan padding = 0.
  const showMini = hasTrack && !inSettings;
  const navSpace = inSettings ? 0 : NAV_HEIGHT;
  const padBottom = inSettings ? "var(--safe-bottom)" : `calc(${navSpace + (showMini ? MINI_H + 8 : 0)}px + var(--safe-bottom))`;
  const miniBottom = `calc(${NAV_HEIGHT + 8}px + var(--safe-bottom))`;

  return (
    <>
      {!online && (
        <div role="status" className="sticky top-0 z-[55] flex items-center justify-center gap-2 bg-raised py-1.5 pt-[calc(0.375rem+var(--safe-top))] text-xs text-soft">
          <WifiOff className="h-3.5 w-3.5" /> Anda sedang offline
        </div>
      )}
      <AmbientBubbles />
      <SideNav />
      <main className="shell-main" style={{ paddingBottom: padBottom }}>{children}</main>
      {showMini && <MiniPlayer bottom={miniBottom} />}
      {!inSettings && <BottomNav />}
      <NowPlaying />
      <TrackMenu />
      <Toast />
    </>
  );
}
