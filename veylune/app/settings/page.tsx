import Link from "next/link";
import { Cpu, Database, HardDrive, Info, Palette, Play, ChevronRight } from "lucide-react";
import { SettingsHeader } from "@/components/settings/SettingsUI";

export const metadata = { title: "Pengaturan" };

const ITEMS = [
  { id: "appearance", label: "Tampilan & tema", hint: "Tema dan animasi", Icon: Palette },
  { id: "player", label: "Pemutar", hint: "Kualitas audio dan putar otomatis", Icon: Play },
  { id: "performance", label: "Performa", hint: "Mode hemat untuk perangkat ringan", Icon: Cpu },
  { id: "cache", label: "Cache", hint: "Data sementara aplikasi", Icon: Database },
  { id: "storage", label: "Penyimpanan", hint: "Pemakaian ruang dan data pustaka", Icon: HardDrive },
  { id: "about", label: "Tentang Persona-Music", hint: "Versi dan pembuat", Icon: Info },
] as const;

export default function SettingsPage() {
  return (
    <div>
      <SettingsHeader title="Pengaturan" back="/" />
      <ul className="mt-2 divide-y divide-line px-4">
        {ITEMS.map(({ id, label, hint, Icon }) => (
          <li key={id}>
            <Link href={`/settings/${id}`} className="flex items-center gap-4 py-4 active:opacity-60">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface"><Icon className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{label}</span><span className="block text-sm text-mute">{hint}</span></span>
              <ChevronRight className="h-5 w-5 text-mute" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
