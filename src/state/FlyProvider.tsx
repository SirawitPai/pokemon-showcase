import { motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Launch = (image: HTMLImageElement | null, slotIndex: number) => void;

interface Flight {
  key: number;
  src: string;
  from: DOMRect;
  to: DOMRect;
}

const FlyContext = createContext<Launch>(() => {});

/** The visible team slot for this index: the desktop tray or the mobile bar. */
function findSlot(index: number) {
  const candidates = document.querySelectorAll<HTMLElement>(
    `[data-team-slot="${index}"], [data-bar-slot="${index}"]`,
  );
  for (const element of candidates) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return element;
  }
  return null;
}

/**
 * When a Pokémon is added from a card, a copy of its artwork arcs from the
 * card into the slot it will occupy, so the team visibly "takes" it.
 */
export function FlyProvider({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [flights, setFlights] = useState<Flight[]>([]);
  const counter = useRef(0);

  const launch = useCallback<Launch>(
    (image, slotIndex) => {
      if (reduceMotion || !image) return;
      const target = findSlot(slotIndex);
      if (!target) return;
      const from = image.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (!from.width || !to.width) return;
      counter.current += 1;
      const flight = { key: counter.current, src: image.currentSrc || image.src, from, to };
      setFlights((current) => [...current, flight]);
    },
    [reduceMotion],
  );

  return (
    <FlyContext.Provider value={launch}>
      {children}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
        {flights.map((flight) => (
          <FlyingArt
            key={flight.key}
            flight={flight}
            onDone={() => setFlights((current) => current.filter((f) => f.key !== flight.key))}
          />
        ))}
      </div>
    </FlyContext.Provider>
  );
}

function FlyingArt({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const { from, to } = flight;
  const size = Math.min(from.width, from.height);
  const startX = from.left + (from.width - size) / 2;
  const startY = from.top + (from.height - size) / 2;
  const endSize = Math.min(to.width, to.height) * 0.78;
  const endX = to.left + (to.width - endSize) / 2;
  const endY = to.top + (to.height - endSize) / 2;
  const peakY = Math.min(startY, endY) - 90;

  return (
    <motion.img
      src={flight.src}
      alt=""
      className="absolute left-0 top-0 object-contain drop-shadow-[0_6px_0_rgba(27,42,78,0.18)]"
      style={{ width: size, height: size, transformOrigin: "0 0" }}
      initial={{ x: startX, y: startY, scale: 1, rotate: 0 }}
      animate={{
        x: [startX, startX + (endX - startX) * 0.45, endX],
        y: [startY, peakY, endY],
        scale: [1, 0.7, endSize / size],
        rotate: [0, -8, 0],
      }}
      transition={{ duration: 0.62, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"] }}
      onAnimationComplete={onDone}
    />
  );
}

export function useFlyToTeam() {
  return useContext(FlyContext);
}
