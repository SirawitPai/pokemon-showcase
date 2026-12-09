import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import type { EvoNode } from "../lib/detail";
import { formatSpeciesName } from "../lib/names";
import { usePokedexIndex } from "../state/IndexProvider";
import { Artwork } from "./Artwork";

interface ChainProps {
  root: EvoNode;
  currentId: number;
  onSelect: (id: number) => void;
}

/**
 * Renders any evolution tree: straight lines (Bulbasaur), a fork at the end
 * (Poliwhirl, Gloom), forks in the middle (Wurmple) and wide fans (Eevee).
 */
export function EvolutionChain({ root, currentId, onSelect }: ChainProps) {
  if (root.children.length === 0) {
    return <p className="text-[12px] text-muted">This Pokémon doesn’t evolve.</p>;
  }
  const counter = { n: 0 };
  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <Branch node={root} currentId={currentId} onSelect={onSelect} counter={counter} />
    </div>
  );
}

type BranchProps = { node: EvoNode; counter: { n: number } } & Omit<ChainProps, "root">;

function Branch({ node, currentId, onSelect, counter }: BranchProps) {
  const fan = node.children.length > 2 && node.children.every((c) => c.children.length === 0);
  const order = counter.n++;
  return (
    <div className="flex items-center gap-1.5">
      <Stage node={node} current={node.id === currentId} onSelect={onSelect} order={order} />
      {node.children.length > 0 && (
        <div className={fan ? "grid grid-cols-2 gap-x-1.5 gap-y-2" : "flex flex-col gap-2"}>
          {node.children.map((child) => (
            <div key={child.id} className="flex items-center gap-1.5">
              <Arrow condition={child.condition} compact={fan} order={counter.n} />
              <Branch node={child} currentId={currentId} onSelect={onSelect} counter={counter} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Arrow({ condition, compact, order }: { condition: string | null; compact: boolean; order: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.25 + order * 0.06 }}
      className={`flex shrink-0 flex-col items-center text-[#b2bac5] ${compact ? "w-9" : "w-12"}`}
    >
      <ArrowRight size={compact ? 16 : 18} aria-hidden="true" />
      {condition && (
        <span className="mt-0.5 line-clamp-2 text-center text-[9px] font-medium leading-tight text-[#95a0ad]">
          {condition}
        </span>
      )}
    </motion.span>
  );
}

function Stage({
  node,
  current,
  onSelect,
  order,
}: {
  node: EvoNode;
  current: boolean;
  onSelect: (id: number) => void;
  order: number;
}) {
  const { byId } = usePokedexIndex();
  const name = byId.get(node.id)?.name ?? formatSpeciesName(node.slug);
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(node.id)}
      aria-current={current ? "true" : undefined}
      aria-label={current ? `${name}, shown now` : `Show ${name}`}
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.95 }}
      transition={{ delay: 0.2 + order * 0.06, type: "spring", stiffness: 420, damping: 26 }}
      className={`flex w-[72px] shrink-0 flex-col items-center rounded-[10px] border px-1 pb-1.5 pt-1 transition-colors sm:w-[78px] ${
        current ? "border-[#efb7a9] bg-[#fdf3f0]" : "border-line bg-white hover:border-[#c8d0da]"
      }`}
    >
      <Artwork id={node.id} alt="" className="h-14 w-14" />
      <span className="w-full truncate text-center text-[10px] font-semibold text-ink">{name}</span>
    </motion.button>
  );
}
