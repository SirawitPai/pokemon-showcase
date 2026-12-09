import { useEffect, useState } from "react";
import { cachedDetail, loadDetail, type PokemonDetail } from "../lib/detail";

type DetailState =
  | { status: "loading"; id: number }
  | { status: "error"; id: number; message: string }
  | { status: "ready"; id: number; data: PokemonDetail };

export function usePokemonDetail(id: number) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<DetailState>(() => {
    const cached = cachedDetail(id);
    return cached ? { status: "ready", id, data: cached } : { status: "loading", id };
  });

  useEffect(() => {
    let cancelled = false;
    const cached = cachedDetail(id);
    if (cached) {
      setState({ status: "ready", id, data: cached });
      return;
    }
    setState({ status: "loading", id });
    loadDetail(id).then(
      (data) => !cancelled && setState({ status: "ready", id, data }),
      (error: unknown) =>
        !cancelled &&
        setState({
          status: "error",
          id,
          message: error instanceof Error ? error.message : "The request failed.",
        }),
    );
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  // Never show the previous Pokémon's data while the next one loads.
  const current: DetailState = state.id === id ? state : { status: "loading", id };
  return { state: current, retry: () => setAttempt((n) => n + 1) };
}
