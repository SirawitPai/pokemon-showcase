import { motion } from "motion/react";

/** The coral ball mark from the reference design. It rolls in on load and spins on hover. */
export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className="relative mr-2.5 inline-block shrink-0 overflow-hidden rounded-full bg-coral-bright"
      style={{ width: size, height: size }}
      initial={{ x: -26, rotate: -220, opacity: 0 }}
      animate={{ x: 0, rotate: -20, opacity: 1 }}
      whileHover={{ rotate: 340, transition: { duration: 0.7, ease: "easeInOut" } }}
      transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.1 }}
    >
      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white" />
      <span
        className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-coral-bright"
        style={{ width: size * 0.38, height: size * 0.38 }}
      />
    </motion.span>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`tracking-[-1px] text-ink-strong ${className}`}>
      <span className="font-extrabold">Pokémon</span> <span className="font-medium">Showcase</span>
      <span className="text-coral-bright">.</span>
    </span>
  );
}
