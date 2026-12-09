import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { engine, type Sfx } from "../audio/engine";
import type { Track } from "../audio/songs";

const PREFS_KEY = "pokemon-showcase:sound:v1";
/** Drop your own (licensed) music here and it plays instead of the built-in tracks. */
export const OWN_MUSIC_URL = "/music/theme.mp3";

interface AudioContextValue {
  /** The visitor wants music (remembered between visits). */
  enabled: boolean;
  /** Music is actually playing right now. */
  playing: boolean;
  /** The browser has allowed sound (after the first click or key press). */
  unlocked: boolean;
  volume: number;
  trackTitle: string;
  toggle: () => void;
  setVolume: (volume: number) => void;
  sfx: (name: Sfx) => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

function loadPrefs(): { enabled: boolean; volume: number } {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as { enabled?: unknown; volume?: unknown };
    return {
      enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
      volume: typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : 0.3,
    };
  } catch {
    return { enabled: true, volume: 0.3 };
  }
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [playing, setPlaying] = useState(false);
  const [unlocked, setUnlocked] = useState(engine.unlocked);
  const [track, setTrack] = useState<Track>(engine.track);
  const [ownFile, setOwnFile] = useState(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Not critical.
    }
    engine.setVolume(prefs.volume);
  }, [prefs]);

  // The playlist moves on by itself; keep the title in step.
  useEffect(() => engine.onTrackChange(setTrack), []);

  // Use the visitor's own music file if they added one to public/music.
  useEffect(() => {
    let cancelled = false;
    fetch(OWN_MUSIC_URL, { method: "HEAD" })
      .then((res) => {
        if (cancelled || !res.ok || !(res.headers.get("content-type") ?? "").startsWith("audio/")) return;
        engine.useFile(OWN_MUSIC_URL);
        setOwnFile(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Browsers block sound until the visitor interacts, so start on the first click or key.
  useEffect(() => {
    if (unlocked) return;
    const onGesture = (e: Event) => {
      // The sound button handles its own click.
      if (e.target instanceof Element && e.target.closest("[data-sound-control]")) return;
      engine.unlock();
      setUnlocked(true);
      if (prefsRef.current.enabled && !engine.playing) {
        engine.play();
        setPlaying(true);
      }
    };
    window.addEventListener("pointerdown", onGesture, { capture: true });
    window.addEventListener("keydown", onGesture, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", onGesture, { capture: true });
      window.removeEventListener("keydown", onGesture, { capture: true });
    };
  }, [unlocked]);

  // Be polite: go quiet while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => (document.hidden ? engine.suspend() : engine.resume());
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const toggle = useCallback(() => {
    engine.unlock();
    setUnlocked(true);
    if (engine.playing) {
      engine.stop();
      setPlaying(false);
      setPrefs((p) => ({ ...p, enabled: false }));
    } else {
      engine.play();
      setPlaying(true);
      setPrefs((p) => ({ ...p, enabled: true }));
    }
  }, []);

  const setVolume = useCallback((volume: number) => setPrefs((p) => ({ ...p, volume })), []);

  const sfx = useCallback((name: Sfx) => {
    if (prefsRef.current.enabled) engine.sfx(name);
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      enabled: prefs.enabled,
      playing,
      unlocked,
      volume: prefs.volume,
      trackTitle: ownFile ? "Your music file" : track.title,
      toggle,
      setVolume,
      sfx,
    }),
    [prefs, playing, unlocked, ownFile, track, toggle, setVolume, sfx],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio() {
  const value = useContext(AudioCtx);
  if (!value) throw new Error("useAudio must be used inside AudioProvider");
  return value;
}
