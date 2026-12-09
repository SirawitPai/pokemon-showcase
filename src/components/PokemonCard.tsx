import { ArrowUpRight, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { memo, useRef } from "react";
import { dexNumber } from "../lib/names";
import type { IndexEntry, TeamMember } from "../lib/types";
import { Artwork } from "./Artwork";
import { TypeBadges, typeTint } from "./TypeBadge";

interface CardProps {
  entry: IndexEntry;
  index: number;
  onTeam: boolean;
  onOpen: (id: number, origin: HTMLElement) => void;
  onAdd: (member: TeamMember, artwork: HTMLImageElement | null) => void;
  onRemove: (id: number) => void;
}

export const PokemonCard = memo(function PokemonCard({ entry, index, onTeam, onOpen, onAdd, onRemove }: CardProps) {
  const artRef = useRef<HTMLImageElement>(null);
  const open = (e: { currentTarget: HTMLElement }) => onOpen(entry.id, e.currentTarget);

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
      transition={{
        default: { delay: (index % 24) * 0.03, type: "spring", stiffness: 360, damping: 28 },
        layout: { type: "spring", stiffness: 420, damping: 38 },
      }}
    >
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        className="group h-full rounded-[13px] border border-line bg-white p-2 transition-shadow duration-200 hover:shadow-[0_9px_20px_#27324412]"
      >
        <div
          className="relative h-[148px] overflow-hidden rounded-[8px] sm:h-[154px] 2xl:h-[185px]"
          style={{ ...typeTint(entry.types), background: "color-mix(in srgb, var(--tint) 9%, #fafbfc)" }}
        >
          <span
            className="absolute left-[11px] top-[11px] z-10 text-[10px] font-medium tracking-[1px] tabular-nums"
            style={{ color: "color-mix(in srgb, var(--tint) 65%, #8a929e)" }}
          >
            {dexNumber(entry.id)}
          </span>
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-[40%] rounded-full border-[16px] border-white/45 transition-transform duration-500 ease-out group-hover:scale-[1.18]"
          />
          <button
            type="button"
            className="relative grid h-full w-full place-items-center pb-3"
            onClick={open}
            aria-label={`${entry.name}, ${dexNumber(entry.id)}. Show details`}
          >
            <motion.span
              className="block"
              initial={false}
              animate={onTeam ? { y: [0, -16, 0, -4, 0], rotate: [0, -6, 4, 0, 0] } : { y: 0, rotate: 0 }}
              transition={{ duration: 0.6, times: [0, 0.3, 0.6, 0.8, 1] }}
            >
              <Artwork
                ref={artRef}
                id={entry.id}
                alt=""
                className="h-[116px] w-[116px] drop-shadow-[0_8px_4px_#4b68571a] transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-[1.07] sm:h-[123px] sm:w-[123px] 2xl:h-[150px] 2xl:w-[150px]"
              />
            </motion.span>
          </button>

          <span className="absolute bottom-[9px] right-[9px] z-10">
            <AnimatePresence>
              {onTeam && (
                <motion.span
                  key="burst"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[7px] border-2 border-sage"
                  initial={{ scale: 1, opacity: 0.8 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              )}
            </AnimatePresence>
            <motion.button
              type="button"
              aria-pressed={onTeam}
              whileTap={{ scale: 0.9 }}
              onClick={() => (onTeam ? onRemove(entry.id) : onAdd({ id: entry.id, name: entry.name, types: entry.types }, artRef.current))}
              className={`relative flex h-[28px] items-center overflow-hidden rounded-[7px] border px-2 text-[11px] font-semibold transition-colors duration-200 ${
                onTeam
                  ? "border-sage bg-sage text-white hover:bg-[#5f8c75]"
                  : "border-white bg-white/90 text-[#6b7886] hover:border-sage hover:bg-sage hover:text-white"
              }`}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={onTeam ? "on" : "off"}
                  className="flex items-center gap-1 whitespace-nowrap"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {onTeam ? (
                    "On Team ✓"
                  ) : (
                    <>
                      <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                      Add to Team
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </span>
        </div>

        <div className="px-1 pb-[5px] pt-[11px]">
          <button
            type="button"
            onClick={open}
            className="flex w-full items-center justify-between gap-2 text-left text-[13px] font-bold text-ink"
          >
            <span className="truncate">{entry.name}</span>
            <ArrowUpRight
              size={15}
              aria-hidden="true"
              className="shrink-0 text-[#b2bac5] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral"
            />
          </button>
          <div className="mt-2">
            <TypeBadges types={entry.types} />
          </div>
        </div>
      </motion.article>
    </motion.li>
  );
});

export function SkeletonCard({ index }: { index: number }) {
  return (
    <li aria-hidden="true">
      <div className="skeleton h-[222px] rounded-[13px] sm:h-[230px]" style={{ animationDelay: `${index * 0.08}s` }} />
    </li>
  );
}
