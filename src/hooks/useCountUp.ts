import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Counts from the previously shown number to `target` with an ease-out curve. */
export function useCountUp(target: number, duration = 650, delay = 0, from?: number) {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(() => (reduceMotion ? target : (from ?? target)));
  const shown = useRef(value);

  useEffect(() => {
    if (reduceMotion || shown.current === target) {
      shown.current = target;
      setValue(target);
      return;
    }
    const start = shown.current;
    let frame = 0;
    let begin = 0;
    const timeout = window.setTimeout(() => {
      const step = (now: number) => {
        if (!begin) begin = now;
        const t = Math.min(1, (now - begin) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = Math.round(start + (target - start) * eased);
        shown.current = next;
        setValue(next);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, delay);
    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [target, duration, delay, reduceMotion]);

  return value;
}
