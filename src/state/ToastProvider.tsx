import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Notify = (message: string) => void;
const ToastContext = createContext<Notify>(() => {});

const DURATION = 2800;

/** Small navy toast at the bottom of the screen, as in the reference design. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const counter = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const notify = useCallback<Notify>((message) => {
    counter.current += 1;
    setToast({ id: counter.current, message });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), DURATION);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[96px] z-[80] flex justify-center px-4 lg:bottom-[25px]"
      >
        <AnimatePresence mode="popLayout">
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 26, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 520, damping: 32 }}
              className="relative flex max-w-[95vw] items-center gap-3 overflow-hidden rounded-[12px] bg-[#293f50] px-[23px] py-[15px] text-[13px] text-white shadow-[0_8px_30px_#1a2d4330]"
            >
              <motion.span
                initial={{ scale: 0, rotate: -60 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 600, damping: 18, delay: 0.08 }}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#a4d1b8]/20 text-[#a4d1b8]"
              >
                <Check size={16} strokeWidth={3} />
              </motion.span>
              {toast.message}
              <motion.span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[3px] bg-[#a4d1b8]/70"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: DURATION / 1000, ease: "linear" }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
