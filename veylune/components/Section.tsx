"use client";
import type { ReactNode } from "react";
import { useAsync } from "@/hooks/useAsync";
import { CardRowSkeleton } from "@/components/ui/Skeleton";
import { RefreshCw } from "lucide-react";

export function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="mb-3 px-4 text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function HScroll({ children }: { children: ReactNode }) {
  return <div className="flex gap-3 overflow-x-auto px-4 pb-1">{children}</div>;
}

/** Bagian beranda berbasis data API: skeleton, error + retry; disembunyikan bila kosong. */
export function AsyncSection<T>({ title, load, deps, round, render }: {
  title: string;
  load: (signal: AbortSignal) => Promise<T[]>;
  deps: unknown[];
  round?: boolean;
  render: (items: T[]) => ReactNode;
}) {
  const state = useAsync<T[]>(load, deps);
  if (state.loading) return <Row title={title}><CardRowSkeleton round={round} /></Row>;
  if (state.error) {
    return (
      <Row title={title}>
        <div className="mx-4 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-sm" role="alert">
          <span className="text-mute">{state.error}</span>
          <button onClick={state.reload} className="flex shrink-0 items-center gap-1.5 rounded-pill bg-white px-4 py-1.5 font-semibold text-black">
            <RefreshCw className="h-3.5 w-3.5" />Coba lagi
          </button>
        </div>
      </Row>
    );
  }
  if (!state.data || state.data.length === 0) return null;
  return <Row title={title}>{render(state.data)}</Row>;
}
