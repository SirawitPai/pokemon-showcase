import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BallsPage } from "./components/balls/BallsPage";
import { Collection, useCollectionState } from "./components/Collection";
import { DetailPanel } from "./components/DetailPanel";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ItemsPage } from "./components/items/ItemsPage";
import { MobileTeamBar } from "./components/MobileTeamBar";
import { RegionsPage } from "./components/regions/RegionsPage";
import { ReplaceDialog } from "./components/ReplaceDialog";
import { Showcase } from "./components/showcase/Showcase";
import { TeamAside } from "./components/TeamTray";
import { useHashRoute, type Route } from "./hooks/useHashRoute";
import { DESKTOP_QUERY, useMediaQuery } from "./hooks/useMediaQuery";
import { AudioProvider, useAudio } from "./state/AudioProvider";
import { FlyProvider } from "./state/FlyProvider";
import { IndexProvider } from "./state/IndexProvider";
import { TeamProvider } from "./state/TeamProvider";
import { ToastProvider } from "./state/ToastProvider";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <IndexProvider>
        <AudioProvider>
          <ToastProvider>
            <FlyProvider>
              <TeamProvider>
                <Shell />
              </TeamProvider>
            </FlyProvider>
          </ToastProvider>
        </AudioProvider>
      </IndexProvider>
    </MotionConfig>
  );
}

interface OpenDetail {
  id: number;
  origin: HTMLElement | null;
  scrollY: number;
}

const page = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.18, ease: "easeIn" } },
} as const;

function Shell() {
  const [route, navigate] = useHashRoute();
  const audio = useAudio();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const reduceMotion = useReducedMotion();
  const collection = useCollectionState();
  const [detail, setDetail] = useState<OpenDetail | null>(null);
  const pendingScroll = useRef<"top" | "collection" | null>(null);

  const scrollToCollection = useCallback(() => {
    document
      .getElementById("collection")
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [reduceMotion]);

  const focusSearch = useCallback(() => {
    const input = document.querySelector<HTMLInputElement>('#collection input[type="search"]');
    if (!input) return;
    input.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    input.focus({ preventScroll: true });
  }, [reduceMotion]);

  const go = useCallback(
    (next: Route, target: "top" | "collection" = "top") => {
      setDetail(null);
      if (next === route) {
        if (target === "collection") scrollToCollection();
        else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }
      pendingScroll.current = target;
      navigate(next);
    },
    [route, navigate, scrollToCollection, reduceMotion],
  );

  // After switching pages, start at the top or jump straight to the shelves
  // once the outgoing page has finished its exit animation.
  useEffect(() => {
    const target = pendingScroll.current;
    pendingScroll.current = null;
    if (target === "top") window.scrollTo({ top: 0 });
    if (target !== "collection") return;
    const timer = window.setTimeout(
      () => document.getElementById("collection")?.scrollIntoView({ block: "start" }),
      reduceMotion ? 0 : 260,
    );
    return () => window.clearTimeout(timer);
  }, [route, reduceMotion]);

  const openDetail = useCallback((id: number, origin: HTMLElement) => {
    setDetail((current) => current ?? { id, origin, scrollY: window.scrollY });
  }, []);

  const showInPanel = useCallback((id: number) => {
    setDetail((current) => (current ? { ...current, id } : current));
  }, []);

  const detailRef = useRef(detail);
  detailRef.current = detail;

  const closeDetail = useCallback(() => {
    const current = detailRef.current;
    setDetail(null);
    if (!current) return;
    // Put the reader back exactly where they were, on the card they opened.
    requestAnimationFrame(() => {
      window.scrollTo({ top: current.scrollY });
      if (current.origin?.isConnected) current.origin.focus({ preventScroll: true });
    });
  }, []);

  const trayProps = {
    onOpenMember: openDetail,
    onGoToTeam: () => go("team"),
    onPickSlot: focusSearch,
  };

  return (
    <>
      <button
        type="button"
        onClick={() => document.getElementById("main")?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </button>
      <Header route={route} onNavigate={(next) => go(next)} />

      <AnimatePresence mode="wait" initial={false}>
        {route === "collection" ? (
          <motion.div key="collection" {...page}>
            <main id="main" tabIndex={-1} className="mx-auto max-w-[1440px] px-[5%] pt-5 outline-none sm:pt-8">
              <Hero onBrowse={scrollToCollection} />
              <div className="mt-7 grid gap-5 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_284px] xl:gap-7">
                <Collection state={collection} onOpen={openDetail} />
                {desktop && <TeamAside {...trayProps} />}
              </div>
            </main>
          </motion.div>
        ) : route === "items" ? (
          <motion.div key="items" {...page}>
            <ItemsPage onOpenPokemon={openDetail} onOpenBalls={() => go("balls")} />
          </motion.div>
        ) : route === "balls" ? (
          <motion.div key="balls" {...page}>
            <BallsPage />
          </motion.div>
        ) : route === "regions" ? (
          <motion.div key="regions" {...page}>
            <RegionsPage onOpenPokemon={openDetail} onUseScene={() => go("team")} />
          </motion.div>
        ) : (
          <motion.div key="team" {...page}>
            <Showcase onEditTeam={() => go("collection", "collection")} />
          </motion.div>
        )}
      </AnimatePresence>

      <footer
        className={`mx-auto max-w-[1440px] px-[5%] ${route === "collection" && !desktop ? "pb-28" : ""}`}
      >
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e6e9ee] py-6 text-[11px] text-[#a5adb9]">
          <span className="text-[15px] font-bold tracking-[-0.5px] text-[#8593a2]">
            Pokémon Showcase<span className="text-[#e58a75]">.</span>
          </span>
          <span className="hidden sm:inline">Build a team, keep the memories, start the adventure.</span>
          <span className="ml-auto hidden sm:inline">Music: {audio.trackTitle}</span>
          <a
            className="underline-offset-2 hover:text-ink hover:underline"
            href="https://pokeapi.co/docs/v2"
            target="_blank"
            rel="noreferrer"
          >
            Data from PokéAPI ↗
          </a>
          <p className="w-full text-[10px] leading-relaxed">
            A fan-made project. Pokémon and Pokémon character names are trademarks of Nintendo, Creatures Inc. and GAME
            FREAK inc.
          </p>
        </div>
      </footer>

      {route === "collection" && !desktop && <MobileTeamBar {...trayProps} />}
      <DetailPanel id={detail?.id ?? null} onClose={closeDetail} onSelect={showInPanel} />
      <ReplaceDialog />
    </>
  );
}
