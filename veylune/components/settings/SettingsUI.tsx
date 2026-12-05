"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function SettingsHeader({ title, back = "/settings" }: { title: string; back?: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-1 bg-black px-2 pb-2 pt-[calc(0.5rem+var(--safe-top))]">
      <Link href={back} aria-label="Kembali" className="rounded-full p-2.5 active:bg-surface"><ArrowLeft className="h-6 w-6" /></Link>
      <h1 className="text-xl font-bold">{title}</h1>
    </header>
  );
}

export function Group({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <section className="mb-5 px-4">
      {title && <h2 className="mb-2 px-1 text-sm font-semibold text-mute">{title}</h2>}
      <div className="divide-y divide-line overflow-hidden rounded-2xl bg-surface">{children}</div>
    </section>
  );
}

export function SettingRow({ title, hint, control }: { title: string; hint?: string; control: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0"><p className="text-[15px] font-medium">{title}</p>{hint && <p className="mt-0.5 text-[13px] text-mute">{hint}</p>}</div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-pill bg-raised p-1 text-sm">
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={`rounded-pill px-3.5 py-1.5 font-medium ${value === o.id ? "bg-white text-black" : "text-soft"}`}>{o.label}</button>
      ))}
    </div>
  );
}

export function ActionButton({ children, onClick, danger, disabled }: { children: ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`rounded-pill px-4 py-2 text-sm font-semibold active:scale-95 disabled:opacity-50 ${danger ? "bg-white text-black" : "bg-raised text-white"}`}>{children}</button>
  );
}
