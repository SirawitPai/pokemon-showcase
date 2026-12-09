import { ArrowUpRight, ChevronLeft, ChevronRight, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { typeLabel, type TeamMember } from "../lib/types";
import { DEFAULT_TEAM_NAME, MAX_TEAM, useTeam } from "../state/TeamProvider";
import { Artwork } from "./Artwork";

export interface TrayProps {
  compact?: boolean;
  onOpenMember: (id: number, origin: HTMLElement) => void;
  onGoToTeam: () => void;
  onPickSlot: () => void;
}

const placeSpring = { type: "spring", stiffness: 520, damping: 22 } as const;
const slideSpring = { type: "spring", stiffness: 480, damping: 38 } as const;

export function TeamTray({ compact = false, onOpenMember, onGoToTeam, onPickSlot }: TrayProps) {
  const team = useTeam();
  const listRef = useRef<HTMLOListElement>(null);
  const count = team.members.length;
  const empties = Array.from({ length: MAX_TEAM - count }, (_, i) => count + i);
  const full = count === MAX_TEAM;

  const remove = (member: TeamMember) => {
    team.remove(member.id);
    requestAnimationFrame(() => listRef.current?.focus({ preventScroll: true }));
  };

  // Reordering moves DOM nodes, which drops focus; put it back on the same arrow.
  const move = (member: TeamMember, dir: -1 | 1) => {
    team.move(member.id, dir);
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (!list) return;
      const pick = (d: string) => list.querySelector<HTMLButtonElement>(`button[aria-label="Move ${member.name} ${d}"]`);
      const same = pick(dir < 0 ? "left" : "right");
      const other = pick(dir < 0 ? "right" : "left");
      (same && !same.disabled ? same : other)?.focus({ preventScroll: true });
    });
  };

  const inputId = compact ? "team-name-mobile" : "team-name";

  return (
    <div>
      {!compact && <p className="mb-5 mt-2.5 text-[11px] text-faint">Gather your partners and set out together.</p>}

      <label htmlFor={inputId} className="mb-[7px] block text-[11px] text-[#8795a3]">
        Team name
      </label>
      <input
        id={inputId}
        value={team.name}
        onChange={(e) => team.rename(e.target.value)}
        onBlur={() => !team.name.trim() && team.rename(DEFAULT_TEAM_NAME)}
        maxLength={40}
        placeholder={DEFAULT_TEAM_NAME}
        className="w-full rounded-[8px] border border-[#dde4eb] bg-white px-2.5 py-2.5 text-[16px] font-semibold text-ink outline-[#9ab5ce] transition-colors focus:border-[#9ab5ce] sm:text-[13px]"
      />

      <ol
        ref={listRef}
        tabIndex={-1}
        aria-label={`Team slots, ${count} of ${MAX_TEAM} filled`}
        className="relative mt-4 flex flex-col gap-[9px]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {team.members.map((member, index) => {
            const recent = team.lastAdded?.id === member.id ? team.lastAdded : null;
            return (
              <motion.li
                key={member.id}
                layout="position"
                data-team-slot={index}
                initial={recent ? { scale: 0.6, opacity: 0, x: -14 } : false}
                animate={{ scale: 1, opacity: 1, x: 0 }}
                exit={{ scale: 0.7, opacity: 0, x: 20, transition: { duration: 0.2 } }}
                transition={{ default: { ...placeSpring, delay: recent?.flew ? 0.5 : 0.05 }, layout: slideSpring }}
                className="flex min-h-[63px] items-center gap-2 rounded-[9px] border border-[#e8ecef] bg-[#f9fbfa] p-[9px] pr-1.5"
              >
                <span className="w-[14px] text-[9px] font-semibold tabular-nums text-[#c2c9d1]">0{index + 1}</span>
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-[6px] text-left"
                  onClick={(e) => onOpenMember(member.id, e.currentTarget)}
                  aria-label={`Show details for ${member.name}`}
                >
                  <motion.span
                    className="block shrink-0"
                    initial={recent ? { rotate: -30, scale: 0.4 } : false}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 12, delay: recent?.flew ? 0.55 : 0.1 }}
                  >
                    <Artwork id={member.id} alt="" className="h-[42px] w-[42px]" />
                  </motion.span>
                  <span className="min-w-0">
                    <strong className="block truncate text-[12px] font-bold text-ink">{member.name}</strong>
                    <span className="block truncate text-[10px] text-[#a0aaa9]">
                      {member.types.map(typeLabel).join(" / ")}
                    </span>
                  </span>
                </button>
                <span className="flex shrink-0 items-center">
                  <button
                    type="button"
                    className="icon-btn h-7 w-6"
                    onClick={() => move(member, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${member.name} left`}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn h-7 w-6"
                    onClick={() => move(member, 1)}
                    disabled={index === count - 1}
                    aria-label={`Move ${member.name} right`}
                  >
                    <ChevronRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn h-7 w-6 hover:text-[#e77d6a]"
                    onClick={() => remove(member)}
                    aria-label={`Remove ${member.name} from team`}
                  >
                    <X size={15} />
                  </button>
                </span>
              </motion.li>
            );
          })}
          {empties.map((slot, i) => (
            <motion.li
              key={`empty-${slot}`}
              layout="position"
              data-team-slot={slot}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.05 } }}
              transition={{ duration: 0.2, layout: slideSpring }}
            >
              <button
                type="button"
                onClick={onPickSlot}
                className="group flex min-h-[63px] w-full items-center gap-3 rounded-[9px] border border-dashed border-[#e0e5eb] bg-[#fcfcfd] p-[9px] text-[11px] text-[#afb7c1] transition-colors hover:border-[#a5b4c1] hover:bg-[#f3f6f7]"
              >
                <span className="w-[14px] text-[9px] font-semibold tabular-nums text-[#c2c9d1]">0{slot + 1}</span>
                <motion.span
                  aria-hidden="true"
                  className="grid h-[31px] w-[31px] place-items-center rounded-full border border-dashed border-[#d9e0e7] text-[19px] text-[#c4ccd4] transition-colors group-hover:border-coral group-hover:text-coral"
                  animate={i === 0 ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={i === 0 ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : undefined}
                >
                  +
                </motion.span>
                <span>Choose a Pokémon</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>

      <div className="mt-[22px]">
        <div className="flex justify-between text-[10px] text-[#a2aab4]">
          <span>Team members</span>
          <strong className="text-[11px] tabular-nums text-[#8895a4]">
            {count} / {MAX_TEAM}
          </strong>
        </div>
        <div className="mt-2.5 h-1 overflow-hidden rounded-[3px] bg-[#f0f2f5]">
          <motion.span
            className={`block h-full rounded-[3px] ${full ? "bg-sage-dot" : "bg-coral-soft"}`}
            initial={false}
            animate={{ width: `${(count / MAX_TEAM) * 100}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 22 }}
          />
        </div>
        <AnimatePresence>
          {full && (
            <motion.p
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 text-[11px] font-semibold text-sage"
            >
              Full team! Ready for the stage.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        onClick={onGoToTeam}
        className="group mt-5 flex w-full items-center justify-between rounded-[8px] bg-[#293c51] px-[15px] py-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#3a5169]"
      >
        Go to My Team
        <ArrowUpRight size={17} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </motion.button>

      {!compact && (
        <>
          <div className="mt-[21px] flex gap-2.5 border-t border-[#edf0f4] pt-[18px] text-[#d7b16e]">
            <span aria-hidden="true" className="twinkle inline-block h-fit">
              ✦
            </span>
            <p className="text-[11px] leading-[1.8] text-[#a0a6ae]">
              <strong className="mb-[3px] block font-medium text-[#8b94a0]">Trainer tip</strong>
              Slot 01 steps on stage first. Mix different types for a balanced team.
            </p>
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-[#b2bac3]">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sage-dot" />
            Team saved automatically in this browser
          </p>
        </>
      )}
    </div>
  );
}

/** Desktop: the squad panel beside the collection, as in the reference. */
export function TeamAside(props: Omit<TrayProps, "compact">) {
  const { members } = useTeam();
  return (
    <motion.aside
      aria-labelledby="tray-title"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3, duration: 0.45, ease: "easeOut" }}
      className="sticky top-[22px] h-fit rounded-[14px] border border-line bg-white px-5 py-[23px]"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="eyebrow eyebrow-small">Your squad</span>
          <h2 id="tray-title" className="mt-[5px] text-[18px] font-bold tracking-[-0.5px] text-ink-strong">
            My Team
            <span className="ml-[9px] text-[15px] text-[#e68a73]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={members.length}
                  className="inline-block tabular-nums"
                  initial={{ y: -10, opacity: 0, scale: 1.4 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                >
                  {members.length}
                </motion.span>
              </AnimatePresence>
              <small className="text-[11px] font-medium text-[#bbc2cb]">/{MAX_TEAM}</small>
            </span>
          </h2>
        </div>
        <Users size={21} aria-hidden="true" className="text-[#b1bdc6]" />
      </div>
      <TeamTray {...props} />
    </motion.aside>
  );
}
