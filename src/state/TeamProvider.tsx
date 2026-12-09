import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { TYPE_NAMES, type SceneId, type TeamMember, type TypeName } from "../lib/types";
import { useFlyToTeam } from "./FlyProvider";
import { useAudio } from "./AudioProvider";
import { useToast } from "./ToastProvider";

export const MAX_TEAM = 6;
export const DEFAULT_TEAM_NAME = "My Dream Team";
export const SCENE_IDS: SceneId[] = [
  "forest",
  "beach",
  "cave",
  "arena",
  "kanto",
  "johto",
  "hoenn",
  "sinnoh",
  "unova",
  "kalos",
  "alola",
  "galar",
  "paldea",
];

interface TeamData {
  name: string;
  members: TeamMember[];
  scene: SceneId;
}

type Action =
  | { type: "add"; member: TeamMember }
  | { type: "remove"; id: number }
  | { type: "move"; id: number; dir: -1 | 1 }
  | { type: "replace"; outId: number; member: TeamMember }
  | { type: "rename"; name: string }
  | { type: "scene"; scene: SceneId };

function reducer(state: TeamData, action: Action): TeamData {
  switch (action.type) {
    case "add":
      if (state.members.length >= MAX_TEAM || state.members.some((m) => m.id === action.member.id)) return state;
      return { ...state, members: [...state.members, action.member] };
    case "remove":
      return { ...state, members: state.members.filter((m) => m.id !== action.id) };
    case "move": {
      const from = state.members.findIndex((m) => m.id === action.id);
      const to = from + action.dir;
      if (from === -1 || to < 0 || to >= state.members.length) return state;
      const members = state.members.slice();
      [members[from], members[to]] = [members[to], members[from]];
      return { ...state, members };
    }
    case "replace": {
      if (state.members.some((m) => m.id === action.member.id)) return state;
      return {
        ...state,
        members: state.members.map((m) => (m.id === action.outId ? action.member : m)),
      };
    }
    case "rename":
      return { ...state, name: action.name.slice(0, 40) };
    case "scene":
      return { ...state, scene: action.scene };
  }
}

const STORAGE_KEY = "pokemon-showcase:team:v1";
const VALID_TYPES = new Set<string>(TYPE_NAMES);

function loadTeam(): TeamData {
  const fallback: TeamData = { name: DEFAULT_TEAM_NAME, members: [], scene: "forest" };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TeamData>;
    const seen = new Set<number>();
    const members = (Array.isArray(parsed.members) ? parsed.members : [])
      .filter((m): m is TeamMember => {
        if (!m || typeof m.id !== "number" || typeof m.name !== "string" || !Array.isArray(m.types)) return false;
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      })
      .map((m) => ({ ...m, types: m.types.filter((t): t is TypeName => VALID_TYPES.has(t)) }))
      .slice(0, MAX_TEAM);
    return {
      name: typeof parsed.name === "string" ? parsed.name : DEFAULT_TEAM_NAME,
      members,
      scene: SCENE_IDS.includes(parsed.scene as SceneId) ? (parsed.scene as SceneId) : "forest",
    };
  } catch {
    return fallback;
  }
}

interface Pending {
  member: TeamMember;
  returnFocus: HTMLElement | null;
}

interface TeamContextValue extends TeamData {
  displayName: string;
  has: (id: number) => boolean;
  /** Adds the Pokémon, or asks which member to replace when all six slots are taken. */
  requestAdd: (member: TeamMember, artwork?: HTMLImageElement | null) => void;
  remove: (id: number) => void;
  move: (id: number, dir: -1 | 1) => void;
  rename: (name: string) => void;
  setScene: (scene: SceneId) => void;
  pending: Pending | null;
  resolvePending: (outId: number | null) => void;
  /** The Pokémon added most recently, so its slot can play a short "placed" animation. */
  lastAdded: { id: number; flew: boolean } | null;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: ReactNode }) {
  const [team, dispatch] = useReducer(reducer, undefined, loadTeam);
  const [pending, setPending] = useState<Pending | null>(null);
  const [lastAdded, setLastAdded] = useState<{ id: number; flew: boolean } | null>(null);
  const fly = useFlyToTeam();
  const notify = useToast();
  const { sfx } = useAudio();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(team));
    } catch {
      // Private mode or full storage: the team still works for this visit.
    }
  }, [team]);

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(() => setLastAdded(null), 1400);
    return () => window.clearTimeout(timer);
  }, [lastAdded]);

  const requestAdd = useCallback(
    (member: TeamMember, artwork?: HTMLImageElement | null) => {
      if (team.members.some((m) => m.id === member.id)) return;
      if (team.members.length >= MAX_TEAM) {
        setPending({
          member,
          returnFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
        });
        return;
      }
      const flew = Boolean(artwork);
      if (artwork) fly(artwork, team.members.length);
      setLastAdded({ id: member.id, flew });
      dispatch({ type: "add", member });
      notify(`${member.name} joined your team`);
      sfx("pop");
    },
    [team.members, fly, notify, sfx],
  );

  const resolvePending = useCallback(
    (outId: number | null) => {
      if (pending && outId !== null) {
        const leaving = team.members.find((m) => m.id === outId);
        dispatch({ type: "replace", outId, member: pending.member });
        setLastAdded({ id: pending.member.id, flew: false });
        notify(`${pending.member.name} took ${leaving?.name ?? "a member"}’s place`);
        sfx("pop");
      }
      const focusTarget = pending?.returnFocus;
      setPending(null);
      if (focusTarget) requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
    },
    [pending, team.members, notify, sfx],
  );

  const remove = useCallback(
    (id: number) => {
      const leaving = team.members.find((m) => m.id === id);
      if (!leaving) return;
      dispatch({ type: "remove", id });
      notify(`${leaving.name} left your team`);
      sfx("drop");
    },
    [team.members, notify, sfx],
  );

  const value = useMemo<TeamContextValue>(
    () => ({
      ...team,
      displayName: team.name.trim() || DEFAULT_TEAM_NAME,
      has: (id) => team.members.some((m) => m.id === id),
      requestAdd,
      remove,
      move: (id, dir) => dispatch({ type: "move", id, dir }),
      rename: (name) => dispatch({ type: "rename", name }),
      setScene: (scene) => dispatch({ type: "scene", scene }),
      pending,
      resolvePending,
      lastAdded,
    }),
    [team, requestAdd, remove, pending, resolvePending, lastAdded],
  );

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const value = useContext(TeamContext);
  if (!value) throw new Error("useTeam must be used inside TeamProvider");
  return value;
}
