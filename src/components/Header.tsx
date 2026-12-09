import { CircleDot, Compass, Map as MapIcon, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROUTE_HASH, type Route } from "../hooks/useHashRoute";
import { MAX_TEAM, useTeam } from "../state/TeamProvider";
import { BrandMark, Wordmark } from "./Brand";
import { SoundControl } from "./SoundControl";

interface HeaderProps {
  route: Route;
  onNavigate: (route: Route) => void;
}

const LINKS: { route: Route; label: string; icon: LucideIcon }[] = [
  { route: "collection", label: "Collection", icon: Compass },
  { route: "items", label: "Items", icon: ShoppingBag },
  { route: "balls", label: "Poké Balls", icon: CircleDot },
  { route: "regions", label: "Regions", icon: MapIcon },
  { route: "team", label: "My Team", icon: Users },
];

export function Header({ route, onNavigate }: HeaderProps) {
  const { members } = useTeam();

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="border-b border-[#e8ebef] bg-white px-[5%] lg:flex lg:h-[86px] lg:items-center lg:gap-10 xl:gap-[50px]"
    >
      <div className="flex h-[60px] items-center justify-between lg:h-auto">
        <a
          href={ROUTE_HASH.collection}
          aria-label="Pokémon Showcase home"
          className="flex items-center rounded-md text-[17px] sm:text-[22px] xl:text-[25px]"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("collection");
          }}
        >
          <BrandMark size={26} />
          <Wordmark />
        </a>
        <span className="lg:hidden">
          <SoundControl />
        </span>
      </div>

      <nav aria-label="Main" className="-mx-[5vw] overflow-x-auto px-[5vw] [scrollbar-width:none] lg:mx-0 lg:h-full lg:overflow-visible lg:px-0">
        <ul className="flex h-[46px] w-max gap-[18px] sm:gap-[26px] lg:h-full lg:gap-[22px] xl:gap-[30px]">
          {LINKS.map(({ route: target, label, icon: Icon }) => {
            const active = route === target;
            return (
              <li key={target} className="h-full">
                <a
                  href={ROUTE_HASH[target]}
                  aria-current={active ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(target);
                  }}
                  className={`relative flex h-full items-center gap-[7px] whitespace-nowrap px-[3px] text-[12px] font-medium transition-colors sm:text-[13px] ${
                    active ? "text-[#e77962]" : "text-[#9299a5] hover:text-ink"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                  {target === "team" && (
                    <span className="relative inline-grid min-w-[2.2rem] place-items-center overflow-hidden rounded-[5px] bg-[#f2f3f6] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#7b8593]">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={members.length}
                          initial={{ y: -12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: 12, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 520, damping: 26 }}
                        >
                          {members.length}/{MAX_TEAM}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  )}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#ed806a]"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="ml-auto hidden items-center gap-4 lg:flex">
        <SoundControl />
        <div aria-hidden="true" className="hidden items-center gap-[9px] text-[9px] font-semibold tracking-[1px] text-[#929ba7] xl:flex">
        <span className="status-dot" />
        TRAINER SPACE
        <motion.span
          whileHover={{ scale: 1.08, rotate: -6 }}
          className="ml-3 grid h-[39px] w-[39px] place-items-center rounded-full border-4 border-[#f6f7f9] bg-[#e8edf3] text-sm text-[#6b7c93]"
        >
          T
        </motion.span>
        </div>
      </div>
    </motion.header>
  );
}
