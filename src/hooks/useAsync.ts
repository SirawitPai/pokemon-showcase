import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

const resolved = new Map<string, unknown>();

/**
 * Runs `load` for `key` (or skips it when `key` is null), keeps the result for
 * the rest of the visit, and offers a retry after a failure.
 */
export function useAsync<T>(key: string | null, load: () => Promise<T>) {
  const initial = (): AsyncState<T> =>
    key && resolved.has(key) ? { status: "ready", data: resolved.get(key) as T } : { status: "loading" };
  const [state, setState] = useState<{ key: string | null; value: AsyncState<T> }>(() => ({ key, value: initial() }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    if (resolved.has(key)) {
      setState({ key, value: { status: "ready", data: resolved.get(key) as T } });
      return;
    }
    let cancelled = false;
    setState({ key, value: { status: "loading" } });
    load().then(
      (data) => {
        resolved.set(key, data);
        if (!cancelled) setState({ key, value: { status: "ready", data } });
      },
      (error: unknown) => {
        if (!cancelled)
          setState({
            key,
            value: { status: "error", message: error instanceof Error ? error.message : "The request failed." },
          });
      },
    );
    return () => {
      cancelled = true;
    };
    // `load` is intentionally keyed by `key`, so it is left out of the dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const value: AsyncState<T> = state.key === key ? state.value : initial();
  return { state: value, retry };
}
