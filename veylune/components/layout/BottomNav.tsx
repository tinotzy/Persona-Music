"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, Search } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/search", label: "Cari", Icon: Search },
  { href: "/library", label: "Pustaka", Icon: Library },
] as const;

export const NAV_HEIGHT = 56;

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-line bg-black pb-[var(--safe-bottom)]">
      <ul className="mx-auto flex max-w-2xl" style={{ height: NAV_HEIGHT }}>
        {ITEMS.map(({ href, label, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${active ? "text-white" : "text-mute"}`}>
                <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 1.8} />{label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
