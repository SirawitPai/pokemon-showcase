import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { WIDE_STAGE_QUERY, useMediaQuery } from "../../hooks/useMediaQuery";
import { TYPE_COLORS, type SceneId, type TeamMember } from "../../lib/types";
import { Artwork } from "../Artwork";
import { SceneArt } from "./scenes";

interface Spot {
  x: number; // centre, % of stage width
  b: number; // feet, % of stage height from the bottom
  w: number; // sprite width, % of stage width
  z: number;
}

/*
 * Positions on the shared ground plane. Up to three members stand in one
 * row; four to six use a front row and a raised, smaller back row (further
 * away on the ground), offset so every Pokémon stays visible.
 * Members fill the front row left to right first, then the back row.
 */
const WIDE: Record<number, Spot[]> = {
  1: [{ x: 50, b: 9, w: 30, z: 2 }],
  2: [
    { x: 37, b: 9, w: 25, z: 2 },
    { x: 63, b: 9, w: 25, z: 2 },
  ],
  3: [
    { x: 27, b: 10, w: 22, z: 2 },
    { x: 50, b: 6, w: 24, z: 3 },
    { x: 73, b: 10, w: 22, z: 2 },
  ],
  4: [
    { x: 31, b: 5, w: 22, z: 3 },
    { x: 69, b: 5, w: 22, z: 3 },
    { x: 42, b: 38, w: 16, z: 1 },
    { x: 58, b: 38, w: 16, z: 1 },
  ],
  5: [
    { x: 25, b: 5, w: 20, z: 3 },
    { x: 50, b: 4, w: 20, z: 3 },
    { x: 75, b: 5, w: 20, z: 3 },
    { x: 39, b: 39, w: 15, z: 1 },
    { x: 61, b: 39, w: 15, z: 1 },
  ],
  6: [
    { x: 24, b: 5, w: 20, z: 3 },
    { x: 50, b: 4, w: 20, z: 3 },
    { x: 76, b: 5, w: 20, z: 3 },
    { x: 33, b: 40, w: 14.5, z: 1 },
    { x: 50, b: 41, w: 14.5, z: 1 },
    { x: 67, b: 40, w: 14.5, z: 1 },
  ],
};

const TALL: Record<number, Spot[]> = {
  1: [{ x: 50, b: 10, w: 56, z: 2 }],
  2: [
    { x: 29, b: 10, w: 44, z: 2 },
    { x: 71, b: 10, w: 44, z: 2 },
  ],
  3: [
    { x: 20, b: 12, w: 36, z: 2 },
    { x: 50, b: 7, w: 38, z: 3 },
    { x: 80, b: 12, w: 36, z: 2 },
  ],
  4: [
    { x: 28, b: 5, w: 40, z: 3 },
    { x: 72, b: 5, w: 40, z: 3 },
    { x: 38, b: 34, w: 30, z: 1 },
    { x: 62, b: 34, w: 30, z: 1 },
  ],
  5: [
    { x: 18, b: 5, w: 33, z: 3 },
    { x: 50, b: 3, w: 33, z: 3 },
    { x: 82, b: 5, w: 33, z: 3 },
    { x: 34, b: 32, w: 28, z: 1 },
    { x: 66, b: 32, w: 28, z: 1 },
  ],
  6: [
    { x: 18, b: 5, w: 33, z: 3 },
    { x: 50, b: 3, w: 33, z: 3 },
    { x: 82, b: 5, w: 33, z: 3 },
    { x: 24, b: 32, w: 27, z: 1 },
    { x: 50, b: 33, w: 27, z: 1 },
    { x: 76, b: 32, w: 27, z: 1 },
  ],
};

/* Entrance timeline, in seconds. */
const START = 0.35;
const STEP = 0.8;
const DROP_DELAY = 0.14;
const FALL = 0.64;
const LAND = DROP_DELAY + FALL * 0.55;

export function presentationLength(count: number) {
  return START + Math.max(0, count - 1) * STEP + DROP_DELAY + FALL + 0.45;
}

/** Seconds from "Present Team" until member `index` touches the ground. */
export function landingTime(index: number) {
  return START + index * STEP + LAND;
}

export type StagePhase = "idle" | "playing" | "done";

interface StageProps {
  scene: SceneId;
  members: TeamMember[];
  runId: number;
  phase: StagePhase;
  animated: boolean;
  ambient: boolean;
  children?: ReactNode;
}

export function Stage({ scene, members, runId, phase, animated, ambient, children }: StageProps) {
  const wide = useMediaQuery(WIDE_STAGE_QUERY);
  const spots = (wide ? WIDE : TALL)[members.length] ?? [];

  return (
    <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-[18px] border border-[#e7ebed] bg-mist sm:aspect-video">
      {/* Scenery crossfades underneath; the team layer above never moves. */}
      <AnimatePresence initial={false}>
        <motion.div
          key={scene}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.7, ease: "easeOut" } }}
          exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.35, ease: "easeIn" } }}
        >
          <SceneArt scene={scene} animated={ambient} />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0" data-testid="stage-team">
        {members.map((member, index) => {
          const spot = spots[index];
          if (!spot) return null;
          return (
            <StageMember
              key={`${runId}-${member.id}`}
              member={member}
              order={index}
              spot={spot}
              play={animated && phase !== "idle"}
            />
          );
        })}
      </div>

      {phase === "playing" && animated && <Viewfinder />}
      {phase === "done" && animated && (
        <>
          <motion.div
            key={`flash-${runId}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[95] bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.6, times: [0, 0.15, 1] }}
          />
          <Confetti key={`confetti-${runId}`} />
        </>
      )}
      {children}
    </div>
  );
}

function StageMember({ member, order, spot, play }: { member: TeamMember; order: number; spot: Spot; play: boolean }) {
  const delay = START + order * STEP;
  const color = TYPE_COLORS[member.types[0] ?? "normal"];

  return (
    <div
      className="absolute"
      data-order={order}
      data-name={member.name}
      style={{
        left: `${spot.x}%`,
        bottom: `${spot.b}%`,
        width: `${spot.w}%`,
        zIndex: spot.z * 10 + order,
        transform: "translateX(-50%)",
      }}
    >
      <div className="relative aspect-square">
        {/* Ground shadow: appears first and grows as the Pokémon falls. */}
        <motion.div
          aria-hidden="true"
          className="absolute bottom-[1%] left-1/2 h-[11%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[#0b1024]/40 blur-[3px]"
          initial={play ? { opacity: 0, scale: 0.15 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay, duration: DROP_DELAY + FALL * 0.55, ease: "easeIn" }}
        />
        {play && (
          <>
            {/* Brief glow in the primary type colour on landing */}
            <motion.div
              aria-hidden="true"
              className="absolute -inset-[12%] rounded-full"
              style={{ background: `radial-gradient(circle at 50% 62%, ${color} 0%, transparent 62%)` }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 0.95, 0], scale: [0.5, 1.08, 1.25] }}
              transition={{ delay: delay + LAND - 0.04, duration: 0.95, times: [0, 0.25, 1] }}
            />
            <motion.div
              aria-hidden="true"
              className="absolute bottom-[1%] left-1/2 h-[13%] w-[70%] -translate-x-1/2 rounded-[50%] border-[3px]"
              style={{ borderColor: color }}
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: [0, 1, 0], scale: [0.3, 1, 1.5] }}
              transition={{ delay: delay + LAND, duration: 0.6, times: [0, 0.2, 1], ease: "easeOut" }}
            />
            {[-1, 1].map((side) => (
              <motion.span
                key={side}
                aria-hidden="true"
                className="absolute bottom-[3%] h-[8%] w-[8%] rounded-full bg-[#fff6e6]"
                style={{ left: side < 0 ? "24%" : "68%" }}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0.85, 0], x: side * 26, y: -12, scale: [0.4, 1, 1.3] }}
                transition={{ delay: delay + LAND, duration: 0.55, ease: "easeOut" }}
              />
            ))}
          </>
        )}
        <motion.div
          className="relative h-full w-full origin-bottom"
          initial={play ? { y: "-170%", opacity: 0 } : false}
          animate={
            play
              ? {
                  y: ["-170%", "0%", "-9%", "0%"],
                  opacity: [0, 1, 1, 1],
                  scaleY: [1.12, 0.86, 1.04, 1],
                  scaleX: [0.92, 1.12, 0.98, 1],
                }
              : { y: "0%", opacity: 1, scaleX: 1, scaleY: 1 }
          }
          transition={
            play
              ? {
                  delay: delay + DROP_DELAY,
                  duration: FALL,
                  times: [0, 0.55, 0.78, 1],
                  ease: ["easeIn", "easeOut", "easeIn"],
                }
              : { duration: 0 }
          }
        >
          <Artwork id={member.id} alt={member.name} eager className="h-full w-full drop-shadow-[0_2px_0_rgba(0,0,0,0.12)]" />
        </motion.div>
      </div>
    </div>
  );
}

function Viewfinder() {
  const corner = "absolute h-7 w-7 border-white/90 sm:h-10 sm:w-10";
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-3 z-[90] sm:inset-5"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <span className={`${corner} left-0 top-0 rounded-tl-[6px] border-l-[3px] border-t-[3px]`} />
      <span className={`${corner} right-0 top-0 rounded-tr-[6px] border-r-[3px] border-t-[3px]`} />
      <span className={`${corner} bottom-0 left-0 rounded-bl-[6px] border-b-[3px] border-l-[3px]`} />
      <span className={`${corner} bottom-0 right-0 rounded-br-[6px] border-b-[3px] border-r-[3px]`} />
      <span className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-white/70" />
        <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-white/70" />
      </span>
    </motion.div>
  );
}

const CONFETTI_COLORS = ["#ef806e", "#7db799", "#dbbd50", "#75a7dc", "#d88aa7", "#ffffff"];

/** One burst of paper confetti from the top of the stage after the photo flash. */
function Confetti() {
  const pieces = Array.from({ length: 34 }, (_, i) => {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    const r2 = (Math.sin(i * 78.233) * 12345.678) % 1;
    return {
      left: 8 + ((i * 37) % 84),
      drift: (r - 0.5) * 140,
      fall: 260 + Math.abs(r2) * 240,
      spin: (r - 0.5) * 720,
      delay: (i % 7) * 0.04,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      round: i % 3 === 0,
    };
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[96] overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className={`absolute top-[-14px] block ${p.round ? "h-[8px] w-[8px] rounded-full" : "h-[11px] w-[6px] rounded-[2px]"}`}
          style={{ left: `${p.left}%`, background: p.color }}
          initial={{ y: 0, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: [0, p.fall * 0.55, p.fall], x: [0, p.drift * 0.6, p.drift], rotate: p.spin, opacity: [1, 1, 0] }}
          transition={{ duration: 1.8, delay: 0.15 + p.delay, ease: "easeOut", times: [0, 0.5, 1] }}
        />
      ))}
    </div>
  );
}
