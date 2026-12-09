import { ArrowDown, Layers, Users, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { dexNumber } from "../lib/names";
import { Artwork } from "./Artwork";

const TRIO = [
  { id: 1, name: "Bulbasaur", pedestal: "h-[20px] sm:h-[52px]", tint: "#6caa75", tilt: 4 },
  { id: 25, name: "Pikachu", pedestal: "h-[42px] sm:h-[104px]", tint: "#dbbd50", tilt: -8 },
  { id: 4, name: "Charmander", pedestal: "h-[31px] sm:h-[78px]", tint: "#ef9667", tilt: 6 },
] as const;

const HEADLINE = [
  { text: "Build your dream", coral: false },
  { text: "Pokémon team", coral: true },
];

export function Hero({ onBrowse }: { onBrowse: () => void }) {
  const artRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Soft parallax: layers drift a few pixels toward the pointer.
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const art = artRef.current;
    if (reduceMotion || e.pointerType !== "mouse" || !art) return;
    const box = e.currentTarget.getBoundingClientRect();
    art.style.setProperty("--px", ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
    art.style.setProperty("--py", ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
  };
  const onPointerLeave = () => {
    artRef.current?.style.setProperty("--px", "0");
    artRef.current?.style.setProperty("--py", "0");
  };

  let word = 0;
  return (
    <motion.section
      aria-labelledby="hero-title"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative flex min-h-[258px] overflow-hidden rounded-[18px] border border-[#e7ebed] bg-mist px-5 py-6 sm:min-h-[300px] sm:px-7 sm:py-9 lg:px-10"
    >
      <div className="relative z-10 max-w-[64%] sm:max-w-[56%] lg:max-w-[52%]">
        <motion.div
          className="eyebrow text-[8px] tracking-[1.3px] sm:text-[10px] sm:tracking-[2px]"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <span className="eyebrow-dot" />
          Your next adventure starts here
        </motion.div>

        <h1
          id="hero-title"
          className="mb-2.5 mt-3 text-[26px] font-extrabold leading-[1.25] tracking-[-1px] text-ink-strong sm:mt-3.5 sm:text-[32px] lg:text-[38px]"
        >
          {HEADLINE.map((line, li) => (
            <span key={line.text} className={`relative block ${line.coral ? "w-fit text-coral" : ""}`}>
              {li > 0 && <span className="sr-only"> </span>}
              {line.text.split(" ").map((w, wi, all) => {
                const i = word++;
                return [
                  <motion.span
                    key={w}
                    className="inline-block"
                    initial={{ opacity: 0, y: 18, rotate: 4 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ delay: 0.25 + i * 0.07, type: "spring", stiffness: 380, damping: 24 }}
                  >
                    {w}
                  </motion.span>,
                  wi < all.length - 1 ? " " : null,
                ];
              })}
              {line.coral && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-[9px] w-full text-coral/45"
                >
                  <motion.path
                    d="M3 8 C 60 2, 140 2, 217 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.75, duration: 0.6, ease: "easeInOut" }}
                  />
                </svg>
              )}
            </span>
          ))}
        </h1>

        <motion.p
          className="max-w-[230px] text-[12px] leading-[1.8] text-muted sm:max-w-[34ch] sm:text-[13px] sm:leading-[1.9]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
        >
          Discover your favorite Pokémon, explore their abilities, and build a team that’s all yours.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.4 }}
          className="mt-4 sm:mt-6"
        >
          <motion.button
            type="button"
            onClick={onBrowse}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="btn-primary group px-4 py-2.5 text-[12px] sm:px-5 sm:py-3 sm:text-[13px]"
          >
            Browse Pokémon
            <ArrowDown size={16} aria-hidden="true" className="transition-transform group-hover:translate-y-0.5" />
          </motion.button>
        </motion.div>

        <motion.div
          className="mt-6 hidden items-center gap-[17px] text-[10px] text-[#84908f] sm:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <span className="flex items-center gap-[7px]">
            <Layers size={15} aria-hidden="true" /> Every generation
          </span>
          <i aria-hidden="true" className="h-[11px] w-px bg-[#d7dfe0]" />
          <span className="flex items-center gap-[7px]">
            <Users size={15} aria-hidden="true" /> 6 per team
          </span>
          <i aria-hidden="true" className="hidden h-[11px] w-px bg-[#d7dfe0] lg:block" />
          <span className="hidden items-center gap-[7px] lg:flex">
            <span className="status-dot" /> Powered by PokéAPI
          </span>
        </motion.div>
      </div>

      {/* Display: orbit rings, sparkles and three Pokémon on pedestals */}
      <div
        ref={artRef}
        role="group"
        aria-label="Bulbasaur, Pikachu and Charmander on display"
        className="absolute inset-y-0 right-0 w-[48%] max-w-[470px] sm:w-[46%] lg:right-[3%]"
      >
        <Layer depth={14}>
          <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative grid place-items-center"
            >
              <span className="orbit-spin absolute h-[150px] w-[150px] rounded-full border border-[#dce3df] sm:h-[250px] sm:w-[250px]">
                <span className="absolute -top-[4px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-coral/60" />
              </span>
              <span className="orbit-spin-rev absolute h-[200px] w-[200px] rounded-full border border-[#dce3df] sm:h-[330px] sm:w-[330px]">
                <span className="absolute bottom-[14%] left-[6%] h-[7px] w-[7px] rounded-full bg-sage-dot/70" />
              </span>
            </motion.div>
          </div>
        </Layer>

        <Layer depth={26}>
          <span aria-hidden="true" className="twinkle absolute left-[8%] top-[12%] hidden text-[28px] text-[#c5d3ca] sm:block">
            ✦
          </span>
          <span
            aria-hidden="true"
            className="twinkle absolute right-[5%] top-[52%] hidden text-[24px] text-[#c5d3ca] sm:block"
            style={{ animationDelay: "1.3s" }}
          >
            ✧
          </span>
          <span
            aria-hidden="true"
            className="wiggle absolute right-[2%] top-[34px] hidden text-[9px] font-bold tracking-[2px] text-[#98a9a4] lg:block"
          >
            I CHOOSE YOU!
          </span>
        </Layer>

        <Layer depth={8}>
          <div className="absolute inset-x-[3%] bottom-0 flex items-end justify-center gap-[4%]">
            {TRIO.map((p, index) => (
              <Plinth key={p.id} id={p.id} pedestal={p.pedestal} tint={p.tint} tilt={p.tilt} order={index} />
            ))}
          </div>
        </Layer>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.25, type: "spring", stiffness: 300, damping: 20 }}
          className="absolute left-[2%] top-[30%] hidden lg:block"
        >
          <span className="float-y flex items-center gap-2 rounded-[10px] bg-white/90 px-[13px] py-2 text-[11px] font-semibold text-ink shadow-[0_4px_15px_#23324a0d]">
            <Zap size={14} className="text-[#ccaa4f]" /> Pikachu <span className="text-[10px] text-[#a6adb7]">{dexNumber(25)}</span>
          </span>
        </motion.div>
      </div>
    </motion.section>
  );
}

function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <div
      className="absolute inset-0 transition-transform duration-300 ease-out"
      style={{ transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)` }}
    >
      {children}
    </div>
  );
}

function Plinth({
  id,
  pedestal,
  tint,
  tilt,
  order,
}: {
  id: number;
  pedestal: string;
  tint: string;
  tilt: number;
  order: number;
}) {
  const delay = 0.45 + order * 0.16;
  return (
    <div className="relative flex w-[30%] max-w-[150px] flex-col items-center">
      <div className="float-y relative z-10 -mb-[6%] w-[112%]" style={{ animationDelay: `${order * 0.6}s` }}>
        <motion.div
          initial={{ y: -90, opacity: 0, rotate: 0 }}
          animate={{ y: 0, opacity: 1, rotate: tilt }}
          transition={{
            y: { type: "spring", stiffness: 360, damping: 14, delay },
            rotate: { type: "spring", stiffness: 200, damping: 12, delay: delay + 0.1 },
            opacity: { duration: 0.15, delay },
          }}
        >
          <Artwork id={id} alt="" eager className="aspect-square w-full drop-shadow-[0_14px_10px_#7d857026]" />
        </motion.div>
      </div>
      <motion.div
        className={`relative w-full ${pedestal}`}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 1 }}
        style={{ transformOrigin: "bottom" }}
        transition={{ delay: 0.25 + order * 0.1, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <span className="absolute inset-0 rounded-t-[4px] border-x border-[#e1e7e9] bg-gradient-to-r from-[#eef2f3] via-white to-[#e9eef0]" />
        <span
          className="absolute inset-x-0 top-0 aspect-[5/1] -translate-y-1/2 rounded-[50%] border border-[#e1e7e9]"
          style={{ background: `color-mix(in srgb, ${tint} 14%, #ffffff)` }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute left-[20%] top-0 h-[7px] w-[60%] -translate-y-1/2 rounded-[50%] bg-[#23324a]/15 blur-[2px] sm:h-[10px]"
          initial={{ scaleX: 0.2, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: delay + 0.1, duration: 0.45 }}
        />
      </motion.div>
    </div>
  );
}
