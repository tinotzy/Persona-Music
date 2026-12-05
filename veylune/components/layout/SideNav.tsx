"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Clock3, Heart, Home, Library, ListMusic, Search, Settings } from "lucide-react";

const LINKS = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/search", label: "Cari musik", Icon: Search },
  { href: "/library", label: "Pustaka Anda", Icon: Library },
  { href: "/library?tab=playlists", label: "Playlist", Icon: ListMusic },
  { href: "/library?tab=favorites", label: "Favorit", Icon: Heart },
  { href: "/library?tab=history", label: "Baru diputar", Icon: Clock3 },
];
export function SideNav() {
  const path = usePathname();
  const [libraryTab, setLibraryTab] = useState<string | null>(null);
  useEffect(() => { setLibraryTab(new URLSearchParams(window.location.search).get("tab")); }, [path]);
  return <aside className="side-nav">
    <Link href="/" className="brand-lockup"><Image src="/icons/logo.png" width={44} height={44} alt="Persona-Music" priority /><span>PERSONA<span className="brand-blue">·MUSIC</span></span></Link>
    <p className="nav-caption">TEMUKAN MUSIK</p>
    <nav aria-label="Navigasi utama">{LINKS.map(({href,label,Icon}) => {
      const tab = href.includes("?") ? href.split("=")[1] : null;
      const active = tab ? path === "/library" && libraryTab === tab : href === "/" ? path === "/" : href === "/search" ? path === "/search" : href === "/library" && path === "/library" && !libraryTab;
      return <Link key={href} href={href} onClick={() => setLibraryTab(tab)} aria-current={active ? "page" : undefined} className={`side-link ${active ? "active" : ""}`}><Icon size={19}/>{label}</Link>
    })}</nav>
    <div className="side-bottom"><div className="side-rule"/><Link href="/settings" className={`side-link ${path.startsWith("/settings") ? "active" : ""}`}><Settings size={19}/>Pengaturan</Link><p className="side-credit">Dikembangkan oleh<br/><strong>TinoXD &amp; MkdirCup</strong></p></div>
  </aside>;
}
