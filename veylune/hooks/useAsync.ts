import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncState<T> { data: T | null; loading: boolean; error: string | null; reload: () => void }

/** Pemuat data dengan abort otomatis, error state, dan reload. */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: string | null }>({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current(ctrl.signal)
      .then((data) => { if (!ctrl.signal.aborted) setState({ data, loading: false, error: null }); })
      .catch((e: Error) => {
        if (ctrl.signal.aborted || e.name === "AbortError") return;
        setState({ data: null, loading: false, error: e.message || "Terjadi kesalahan." });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
