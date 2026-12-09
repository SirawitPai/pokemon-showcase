import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { lockScroll, trapTab } from "../hooks/focus";
import { PANEL_QUERY, useMediaQuery } from "../hooks/useMediaQuery";

interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Shared panel for items and regions: slides in from the right, full screen on phones. */
export function SidePanel({ open, ...rest }: SidePanelProps) {
  const side = useMediaQuery(PANEL_QUERY);
  return <AnimatePresence>{open && <Shell key="side-panel" side={side} {...rest} />}</AnimatePresence>;
}

function Shell({ side, onClose, labelledBy, children, footer }: Omit<SidePanelProps, "open"> & { side: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hidden = side ? { x: "100%", opacity: 0.6 } : { y: "100%", opacity: 0.6 };

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    return lockScroll();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-[#16263870] backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onKeyDown={(e) => trapTab(e, ref.current)}
        className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white shadow-[0_25px_80px_#15263730] md:left-auto md:w-[460px] md:rounded-l-[20px]"
        initial={hidden}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={hidden}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
      >
        <motion.button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          whileHover={{ rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-[15px] top-[15px] z-20 grid h-9 w-9 place-items-center rounded-full bg-white/75 text-[#7d8996] backdrop-blur-sm hover:text-ink"
        >
          <X size={22} />
        </motion.button>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && (
          <div className="border-t border-line-soft bg-white px-5 py-3.5 pb-[max(env(safe-area-inset-bottom),0.9rem)] sm:px-6">
            {footer}
          </div>
        )}
      </motion.div>
    </>
  );
}
