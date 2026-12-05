import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: { default: "Veylune", template: "%s • Veylune" },
  description: "Veylune — streaming musik minimalis oleh MkdirCup.",
  applicationName: "Veylune",
  manifest: "/manifest.webmanifest",
  authors: [{ name: "MkdirCup" }],
  appleWebApp: { capable: true, title: "Veylune", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-48.png", apple: "/icons/icon-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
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
