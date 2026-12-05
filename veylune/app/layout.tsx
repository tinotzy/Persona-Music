import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: { default: "Persona-Music", template: "%s • Persona-Music" },
  description: "Persona-Music — temukan, simpan, dan dengarkan musik favoritmu. Dibuat oleh TinoXD & MkdirCup.",
  applicationName: "Persona-Music",
  manifest: "/manifest.webmanifest",
  authors: [{ name: "TinoXD & MkdirCup" }],
  appleWebApp: { capable: true, title: "Persona-Music", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-48.png", apple: "/icons/icon-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#08111f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="bg-black">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
