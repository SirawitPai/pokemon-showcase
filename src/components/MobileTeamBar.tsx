import { ChevronUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { MAX_TEAM, useTeam } from "../state/TeamProvider";
import { Artwork } from "./Artwork";
import { TeamTray, type TrayProps } from "./TeamTray";

/** Phones: a white bar pinned to the bottom that expands into the full squad panel. */
export function MobileTeamBar({ onOpenMember, onGoToTeam, onPickSlot }: Omit<TrayProps, "compact">) {
  const team = useTeam();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-[#16263870] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.div
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
        initial={{ y: 90 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.5 }}
      >
        <div className="mx-auto max-w-xl overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_8px_30px_#1a2d4330]">
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id="team-sheet"
                key="sheet"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 40 }}
                className="overflow-hidden"
              >
                <div className="max-h-[64dvh] overflow-y-auto border-b border-line-soft px-4 pb-4 pt-5">
                  <span className="eyebrow eyebrow-small">Your squad</span>
                  <TeamTray
                    compact
                    onOpenMember={onOpenMember}
                    onGoToTeam={() => {
                      setOpen(false);
                      onGoToTeam();
                    }}
                    onPickSlot={() => {
                      setOpen(false);
                      onPickSlot();
                    }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="team-sheet"
            onClick={() => setOpen((o) => !o)}
            className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
          >
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: MAX_TEAM }, (_, i) => {
                const member = team.members[i];
                const recent = member && team.lastAdded?.id === member.id ? team.lastAdded : null;
                return (
                  <span
                    key={i}
                    data-bar-slot={i}
                    className={`grid h-[30px] w-[30px] place-items-center rounded-[7px] ${
                      member ? "border border-[#e8ecef] bg-[#f9fbfa]" : "border border-dashed border-[#e0e5eb] text-[13px] text-[#c4ccd4]"
                    }`}
                  >
                    {member ? (
                      <motion.span
                        key={member.id}
                        className="block h-6 w-6"
                        initial={recent ? { scale: 0, rotate: -40 } : false}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 480, damping: 14, delay: recent?.flew ? 0.5 : 0 }}
                      >
                        <Artwork id={member.id} alt="" className="h-6 w-6" />
                      </motion.span>
                    ) : (
                      "+"
                    )}
                  </span>
                );
              })}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[13px] font-bold text-ink-strong">My Team</span>
              <span className="text-[11px] font-semibold tabular-nums text-[#e68a73]">
                {team.members.length}/{MAX_TEAM}
              </span>
              <span className="sr-only">{open ? ", collapse" : ", expand"}</span>
            </span>
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
              className="grid h-8 w-8 place-items-center rounded-full bg-[#f2f3f6] text-[#7b8593]"
            >
              <ChevronUp size={18} />
            </motion.span>
          </button>
        </div>
      </motion.div>
    </>
  );
}
