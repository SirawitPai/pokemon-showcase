import { Camera, Check, Pencil, Play, RotateCcw, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { SceneId } from "../../lib/types";
import { useAudio } from "../../state/AudioProvider";
import { MAX_TEAM, useTeam } from "../../state/TeamProvider";
import { Artwork } from "../Artwork";
import { TypeBadges } from "../TypeBadge";
import { SCENES, SceneArt } from "./scenes";
import { landingTime, presentationLength, Stage, type StagePhase } from "./Stage";

interface ShowcaseProps {
  onEditTeam: () => void;
}

export function Showcase({ onEditTeam }: ShowcaseProps) {
  const team = useTeam();
  const { sfx } = useAudio();
  const reduceMotion = useReducedMotion() ?? false;
  const [run, setRun] = useState<{ id: number; phase: StagePhase; animated: boolean }>({
    id: 0,
    phase: "idle",
    animated: false,
  });
  const [landed, setLanded] = useState(0);
  const timers = useRef<number[]>([]);
  const count = team.members.length;
  const empty = count === 0;

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const present = () => {
    clearTimers();
    if (reduceMotion) {
      // Reduced motion: show the finished line-up straight away.
      setLanded(count);
      setRun((r) => ({ id: r.id + 1, phase: "done", animated: false }));
      return;
    }
    setLanded(0);
    setRun((r) => ({ id: r.id + 1, phase: "playing", animated: true }));
    for (let i = 0; i < count; i++) {
      timers.current.push(
        window.setTimeout(() => {
          setLanded(i + 1);
          sfx("land");
        }, landingTime(i) * 1000),
      );
    }
    timers.current.push(
      window.setTimeout(() => {
        setRun((r) => ({ ...r, phase: "done" }));
        sfx("chime");
      }, presentationLength(count) * 1000),
    );
  };

  const playing = run.phase === "playing";

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[1440px] px-[5%] pb-16 pt-5 outline-none sm:pt-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-5 flex flex-wrap items-end justify-between gap-3"
      >
        <div className="min-w-0">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            The stage
          </div>
          <h1 className="mt-2.5 break-words text-[26px] font-extrabold leading-[1.2] tracking-[-1px] text-ink-strong sm:text-[34px]">
            {team.displayName}
            <span className="ml-3 inline-block rounded-[6px] bg-[#fbebe6] px-2 py-[3px] align-middle text-[12px] font-semibold tracking-normal tabular-nums text-[#d96f58]">
              {count}/{MAX_TEAM}
            </span>
          </h1>
        </div>
        <span className="hidden text-[12px] text-faint md:block">Pick a background, then press Present Team</span>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_284px] lg:gap-7">
        <div className="min-w-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          >
            <Stage
              scene={team.scene}
              members={team.members}
              runId={run.id}
              phase={run.phase}
              animated={run.animated}
              ambient={!reduceMotion}
            >
              {empty && (
                <div className="absolute inset-0 z-[97] grid place-items-center p-5">
                  <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.25 }}
                    className="flex max-w-sm flex-col items-center gap-3 rounded-[18px] bg-white/95 px-6 py-7 text-center shadow-[0_25px_80px_#15263730]"
                  >
                    <motion.span
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                      className="grid h-12 w-12 place-items-center rounded-full bg-[#fbebe6] text-coral"
                    >
                      <Users size={22} aria-hidden="true" />
                    </motion.span>
                    <h2 className="text-[18px] font-bold text-[#4e6174]">Your stage is empty</h2>
                    <p className="text-[12px] text-[#97a3b0]">Add a Pokémon from the collection and it will stand here.</p>
                    <button type="button" className="btn-primary mt-1" onClick={onEditTeam}>
                      Choose Your First Pokémon
                    </button>
                  </motion.div>
                </div>
              )}
            </Stage>
          </motion.div>

          <p className="sr-only" aria-live="polite">
            {run.phase === "playing"
              ? `Presenting ${team.displayName}.`
              : run.phase === "done"
                ? `${team.displayName} is on stage.`
                : ""}
          </p>

          {!empty && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                className="btn-primary min-w-[160px]"
                onClick={present}
                disabled={playing}
                whileHover={playing ? undefined : { y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={run.phase === "idle" ? "present" : playing ? "playing" : "again"}
                    className="flex items-center gap-2"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                  >
                    {run.phase === "idle" ? (
                      <>
                        <Play size={16} aria-hidden="true" /> Present Team
                      </>
                    ) : playing ? (
                      <>
                        <Camera size={16} aria-hidden="true" /> Presenting…
                      </>
                    ) : (
                      <>
                        <RotateCcw size={16} aria-hidden="true" /> Play Again
                      </>
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
              <motion.button
                type="button"
                className="btn-outline"
                onClick={onEditTeam}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <Pencil size={15} aria-hidden="true" />
                Edit Team
              </motion.button>
            </div>
          )}

          <BackgroundPicker value={team.scene} onChange={team.setScene} />
        </div>

        {!empty && (
          <motion.aside
            aria-labelledby="lineup-title"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="h-fit rounded-[14px] border border-line bg-white px-5 py-[23px] lg:sticky lg:top-[22px]"
          >
            <span className="eyebrow eyebrow-small">Line-up</span>
            <h2 id="lineup-title" className="mt-[5px] text-[18px] font-bold tracking-[-0.5px] text-ink-strong">
              Entrance order
            </h2>
            <p className="mb-4 mt-2 text-[11px] text-faint">Change the order from the team panel in the collection.</p>
            <ol className="flex flex-col gap-[9px]">
              {team.members.map((member, index) => {
                const waiting = playing && index >= landed;
                const justLanded = playing && index === landed - 1;
                return (
                  <motion.li
                    key={member.id}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: waiting ? 0.45 : 1, x: 0, scale: justLanded ? [1, 1.04, 1] : 1 }}
                    transition={{ delay: run.phase === "idle" ? 0.25 + index * 0.05 : 0, duration: 0.3 }}
                    className={`flex items-center gap-2 rounded-[9px] border p-[9px] transition-colors ${
                      justLanded ? "border-[#efb7a9] bg-[#fdf3f0]" : "border-[#e8ecef] bg-[#f9fbfa]"
                    }`}
                  >
                    <span className="w-[14px] text-[9px] font-semibold tabular-nums text-[#c2c9d1]">0{index + 1}</span>
                    <Artwork id={member.id} alt="" className="h-[42px] w-[42px] shrink-0" />
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-[12px] font-bold text-ink">{member.name}</strong>
                      <span className="mt-1 block">
                        <TypeBadges types={member.types} />
                      </span>
                    </span>
                    <AnimatePresence>
                      {(run.phase === "done" || (playing && index < landed)) && (
                        <motion.span
                          initial={{ scale: 0, rotate: -90 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 16 }}
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-white"
                        >
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                          <span className="sr-only">On stage</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ol>
          </motion.aside>
        )}
      </div>
    </main>
  );
}

function BackgroundPicker({ value, onChange }: { value: SceneId; onChange: (scene: SceneId) => void }) {
  const groups = [
    { id: "classic", label: "Classic sets", scenes: SCENES.filter((s) => s.group === "classic") },
    { id: "region", label: "Region journeys", scenes: SCENES.filter((s) => s.group === "region") },
  ];
  return (
    <fieldset className="mt-8">
      <legend className="w-full">
        <span className="eyebrow eyebrow-small">Scenery</span>
        <span className="mt-[5px] block text-[18px] font-bold tracking-[-0.5px] text-ink-strong">Background</span>
      </legend>
      {groups.map((group) => (
        <div key={group.id} className="mt-4">
          <p className="mb-2.5 text-[12px] font-semibold text-[#8895a4]">
            {group.label} <span className="font-normal text-faint">({group.scenes.length})</span>
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {group.scenes.map((scene, index) => {
              const checked = value === scene.id;
              return (
                <motion.label
                  key={scene.id}
                  className="group relative block rounded-[13px] border border-line bg-white p-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#92b3fa]"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ delay: 0.05 + index * 0.05, type: "spring", stiffness: 380, damping: 26 }}
                >
                  <input
                    type="radio"
                    name="scene"
                    value={scene.id}
                    checked={checked}
                    onChange={() => onChange(scene.id)}
                    className="sr-only"
                  />
                  {checked && (
                    <motion.span
                      layoutId="scene-ring"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-px rounded-[13px] border-2 border-coral-bright shadow-[0_8px_20px_#ef806e26]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative block aspect-video overflow-hidden rounded-[8px]">
                    <span className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-110">
                      <SceneArt scene={scene.id} animated={false} />
                    </span>
                    {scene.region && (
                      <span aria-hidden="true" className="absolute left-1.5 top-1.5 rounded-[4px] bg-white/85 px-1.5 py-[2px] text-[9px] font-semibold text-[#6f7c8a]">
                        {scene.region}
                      </span>
                    )}
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-2 px-1 pb-0.5 text-[12px] font-semibold text-ink">
                    {scene.name}
                    <AnimatePresence>
                      {checked && (
                        <motion.span
                          initial={{ scale: 0, rotate: -90 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 18 }}
                          className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-coral-bright text-white"
                        >
                          <Check size={11} strokeWidth={3} aria-hidden="true" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.label>
              );
            })}
          </div>
        </div>
      ))}
    </fieldset>
  );
}
