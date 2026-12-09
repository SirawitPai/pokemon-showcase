import { motion } from "motion/react";
import type { ReactNode } from "react";

interface PageHeadingProps {
  eyebrow: string;
  title: ReactNode;
  hint?: string;
  children?: ReactNode;
}

/** The "eyebrow + big title" heading used at the top of each page. */
export function PageHeading({ eyebrow, title, hint, children }: PageHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-6 flex flex-wrap items-end justify-between gap-3"
    >
      <div className="min-w-0">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          {eyebrow}
        </div>
        <h1 className="mt-2.5 break-words text-[26px] font-extrabold leading-[1.2] tracking-[-1px] text-ink-strong sm:text-[34px]">
          {title}
        </h1>
        {children}
      </div>
      {hint && <span className="hidden max-w-[36ch] text-right text-[12px] text-faint md:block">{hint}</span>}
    </motion.div>
  );
}

export function CountPill({ children }: { children: ReactNode }) {
  return (
    <span className="ml-3 inline-block rounded-[6px] bg-[#fbebe6] px-2 py-[3px] align-middle text-[12px] font-semibold tracking-normal tabular-nums text-[#d96f58]">
      {children}
    </span>
  );
}

/** Small sources line under data sections, so readers can check the facts. */
export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="mt-8 border-t border-[#e6e9ee] pt-4 text-[11px] leading-relaxed text-[#a5adb9]">{children}</p>;
}
