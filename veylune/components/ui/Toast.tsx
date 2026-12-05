"use client";
import { useUi } from "@/stores/uiStore";

export function Toast() {
  const toast = useUi((s) => s.toast);
  if (!toast) return null;
  return (
    <div key={toast.id} role="status" aria-live="polite"
      className="fade-in pointer-events-none fixed inset-x-0 top-[calc(1rem+var(--safe-top))] z-[90] flex justify-center px-6">
      <div className="rounded-pill bg-white px-5 py-2.5 text-sm font-medium text-black shadow-lg">{toast.text}</div>
    </div>
  );
}
