import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildIndex, loadCachedIndex, saveCachedIndex } from "../lib/pokedex";
import type { Category, IndexEntry } from "../lib/types";

interface IndexContextValue {
  status: "loading" | "ready" | "error";
  entries: IndexEntry[];
  byId: Map<number, IndexEntry>;
  progress: { done: number; total: number };
  retry: () => void;
  correctCategory: (id: number, category: Category) => void;
}

const IndexContext = createContext<IndexContextValue | null>(null);

export function IndexProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<IndexEntry[]>(() => loadCachedIndex() ?? []);
  const [status, setStatus] = useState<IndexContextValue["status"]>(() => (entries.length ? "ready" : "loading"));
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status !== "loading") return;
    let cancelled = false;
    buildIndex((done, total) => !cancelled && setProgress({ done, total })).then(
      (built) => {
        if (cancelled) return;
        setEntries(built);
        saveCachedIndex(built);
        setStatus("ready");
      },
      () => !cancelled && setStatus("error"),
    );
    return () => {
      cancelled = true;
    };
  }, [status, attempt]);

  const retry = useCallback(() => {
    setProgress({ done: 0, total: 0 });
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  const correctCategory = useCallback((id: number, category: Category) => {
    setEntries((current) => {
      const index = current.findIndex((e) => e.id === id);
      if (index === -1 || current[index].category === category) return current;
      const next = current.slice();
      next[index] = { ...current[index], category };
      saveCachedIndex(next);
      return next;
    });
  }, []);

  const value = useMemo<IndexContextValue>(
    () => ({
      status,
      entries,
      byId: new Map(entries.map((e) => [e.id, e])),
      progress,
      retry,
      correctCategory,
    }),
    [status, entries, progress, retry, correctCategory],
  );

  return <IndexContext.Provider value={value}>{children}</IndexContext.Provider>;
}

export function usePokedexIndex() {
  const value = useContext(IndexContext);
  if (!value) throw new Error("usePokedexIndex must be used inside IndexProvider");
  return value;
}
