import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { landDots, type MapBounds } from "../../lib/regions";

export interface MapPin {
  id: string;
  label: string;
  sub?: string;
  lat: number;
  lon: number;
  accent: string;
  dashed?: boolean;
}

interface DotMapProps {
  bounds: MapBounds;
  step: number;
  dotSize: number;
  pins: MapPin[];
  selected: string | null;
  onSelect: (id: string, origin: HTMLElement) => void;
  label: string;
}

const dotCache = new Map<string, [number, number][]>();

/** A dotted map in an equirectangular projection, with pins you can tab to. */
export function DotMap({ bounds, step, dotSize, pins, selected, onSelect, label }: DotMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const width = bounds.east - bounds.west;
  const height = bounds.north - bounds.south;
  const dots = useMemo(() => {
    const key = `${bounds.west},${bounds.east},${bounds.south},${bounds.north},${step}`;
    let cached = dotCache.get(key);
    if (!cached) {
      cached = landDots(bounds, step);
      dotCache.set(key, cached);
    }
    return cached;
  }, [bounds, step]);

  const x = (lon: number) => ((lon - bounds.west) / width) * 100;
  const y = (lat: number) => ((bounds.north - lat) / height) * 100;

  return (
    <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
      <motion.svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={label}
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {dots.map(([lon, lat], i) => (
          <circle
            key={i}
            cx={lon - bounds.west}
            cy={bounds.north - lat}
            r={dotSize}
            fill={lat > 66 || lat < -45 ? "#d9e1e4" : "#c9d5d6"}
          />
        ))}
      </motion.svg>

      {pins.map((pin, i) => {
        const active = selected === pin.id || hovered === pin.id;
        return (
          <motion.button
            key={pin.id}
            type="button"
            aria-label={`${pin.label}${pin.sub ? `, ${pin.sub}` : ""}`}
            aria-pressed={selected === pin.id}
            onClick={(e) => onSelect(pin.id, e.currentTarget)}
            onMouseEnter={() => setHovered(pin.id)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(pin.id)}
            onBlur={() => setHovered(null)}
            className="group absolute z-10 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{ left: `${x(pin.lon)}%`, top: `${y(pin.lat)}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.9 + i * 0.07, type: "spring", stiffness: 500, damping: 18 }}
          >
            <span
              aria-hidden="true"
              className="absolute h-3.5 w-3.5 animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full opacity-60"
              style={{ background: pin.accent, animationDelay: `${(i % 5) * 0.35}s` }}
            />
            <motion.span
              aria-hidden="true"
              className={`relative block rounded-full border-2 border-white shadow-[0_2px_6px_#23324a40] ${
                pin.dashed ? "outline-2 outline-offset-1 outline-dashed" : ""
              }`}
              style={{ background: pin.accent, outlineColor: pin.accent }}
              animate={{ width: active ? 16 : 12, height: active ? 16 : 12 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
            />
            <AnimatePresence>
              {active && (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="pointer-events-none absolute bottom-[calc(100%+4px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-[#293f50] px-2.5 py-1.5 text-left text-[11px] font-semibold leading-tight text-white shadow-[0_8px_20px_#1a2d4330]"
                >
                  {pin.label}
                  {pin.sub && <span className="block text-[10px] font-normal text-white/70">{pin.sub}</span>}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}
