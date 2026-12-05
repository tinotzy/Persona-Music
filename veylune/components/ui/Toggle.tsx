"use client";
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-white" : "bg-line"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${checked ? "left-6 bg-black" : "left-1 bg-mute"}`} />
    </button>
  );
}
