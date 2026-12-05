"use client";
import { useEffect, type ReactNode } from "react";

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Tutup" className="fade-in absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="sheet-in relative max-h-[85dvh] w-full overflow-y-auto rounded-t-3xl border-t border-line bg-surface pb-[calc(1rem+var(--safe-bottom))]">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line" aria-hidden />
        {title && <h2 className="px-5 pb-1 pt-4 text-base font-semibold">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
