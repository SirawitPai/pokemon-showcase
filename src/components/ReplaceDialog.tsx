import { ArrowLeftRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { trapTab } from "../hooks/focus";
import type { TeamMember } from "../lib/types";
import { useTeam } from "../state/TeamProvider";
import { Artwork } from "./Artwork";

export function ReplaceDialog() {
  const team = useTeam();
  return (
    <AnimatePresence>
      {team.pending && (
        <DialogBody
          key={team.pending.member.id}
          incoming={team.pending.member}
          members={team.members}
          onResolve={team.resolvePending}
        />
      )}
    </AnimatePresence>
  );
}

function DialogBody({
  incoming,
  members,
  onResolve,
}: {
  incoming: TeamMember;
  members: TeamMember[];
  onResolve: (outId: number | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);

  useEffect(() => {
    // Capture phase, so Escape closes this dialog and not the details panel beneath it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onResolve(null);
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onResolve]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-[#16263870] backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => onResolve(null)}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="replace-title"
        aria-describedby="replace-desc"
        onKeyDown={(e) => trapTab(e, ref.current)}
        className="relative w-full max-w-[460px] rounded-[20px] bg-white p-6 shadow-[0_25px_80px_#15263730]"
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
      >
        <div className="flex items-center gap-4">
          <motion.span
            initial={{ rotate: -20, scale: 0.6 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 12, delay: 0.1 }}
            className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-[14px] bg-[#fdf3f0]"
          >
            <Artwork id={incoming.id} alt="" className="h-14 w-14" />
          </motion.span>
          <div>
            <span className="eyebrow eyebrow-small">Team is full</span>
            <h2 id="replace-title" className="mt-1 text-[18px] font-bold tracking-[-0.5px] text-ink-strong">
              Choose a member to replace.
            </h2>
            <p id="replace-desc" className="mt-1 text-[12px] text-muted">
              {incoming.name} takes the slot of the member you pick.
            </p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-3 gap-2">
          {members.map((member, index) => (
            <motion.li
              key={member.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + index * 0.04 }}
            >
              <motion.button
                type="button"
                data-autofocus={index === 0 ? "" : undefined}
                onClick={() => onResolve(member.id)}
                aria-label={`Replace ${member.name} with ${incoming.name}`}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex w-full flex-col items-center rounded-[10px] border border-[#e8ecef] bg-[#f9fbfa] px-1 pb-2 pt-1 transition-colors hover:border-[#efb7a9] hover:bg-[#fdf3f0]"
              >
                <span className="absolute left-2 top-1.5 text-[9px] font-semibold tabular-nums text-[#c2c9d1]">0{index + 1}</span>
                <Artwork id={member.id} alt="" className="h-14 w-14" />
                <span className="w-full truncate text-center text-[11px] font-semibold text-ink">{member.name}</span>
                <span className="absolute right-1.5 top-1.5 text-coral opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ArrowLeftRight size={13} aria-hidden="true" />
                </span>
              </motion.button>
            </motion.li>
          ))}
        </ul>

        <button type="button" className="btn-outline mt-5 w-full" onClick={() => onResolve(null)}>
          Cancel
        </button>
      </motion.div>
    </div>
  );
}
