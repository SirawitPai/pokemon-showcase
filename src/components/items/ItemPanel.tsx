import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useAsync } from "../../hooks/useAsync";
import { ATTRIBUTE_LABELS, categoryLabel, loadItem, type ItemDetail } from "../../lib/items";
import { Artwork } from "../Artwork";
import { SidePanel } from "../SidePanel";
import { ItemSprite } from "./ItemSprite";

interface ItemPanelProps {
  id: number | null;
  onClose: () => void;
  onOpenPokemon: (id: number, origin: HTMLElement) => void;
}

const ATTRIBUTE_HELP: Record<string, string> = {
  countable: "You can carry many of these in one Bag slot.",
  consumable: "It is used up after one use.",
  "usable-overworld": "Can be used from the Bag while exploring.",
  "usable-in-battle": "Can be used from the Bag during a battle.",
  holdable: "A Pokémon can hold it.",
  "holdable-passive": "Works automatically while a Pokémon holds it.",
  "holdable-active": "Activates on its own when the holder needs it.",
  underground: "Found while digging underground.",
};

export function ItemPanel({ id, onClose, onOpenPokemon }: ItemPanelProps) {
  return (
    <SidePanel open={id !== null} onClose={onClose} labelledBy="item-title">
      {id !== null && <ItemBody key={id} id={id} onOpenPokemon={onOpenPokemon} />}
    </SidePanel>
  );
}

function ItemBody({ id, onOpenPokemon }: { id: number; onOpenPokemon: ItemPanelProps["onOpenPokemon"] }) {
  const { state, retry } = useAsync(`item:${id}`, () => loadItem(id));

  if (state.status === "error") {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 p-6 pt-16">
        <h2 id="item-title" className="text-[18px] font-bold text-[#4e6174]">
          This item didn’t load
        </h2>
        <p className="text-[12px] text-muted">Check your connection, then try again.</p>
        <button type="button" className="btn-primary" onClick={retry}>
          Try Again
        </button>
      </div>
    );
  }
  if (state.status === "loading") {
    return (
      <div aria-hidden="true">
        <div className="skeleton h-[200px]" />
        <div className="space-y-3 p-6">
          <div className="skeleton h-6 w-40 rounded" />
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-4/5 rounded" />
        </div>
        <h2 id="item-title" className="sr-only">
          Loading item
        </h2>
      </div>
    );
  }
  return <ItemDetails item={state.data} onOpenPokemon={onOpenPokemon} />;
}

function ItemDetails({ item, onOpenPokemon }: { item: ItemDetail; onOpenPokemon: ItemPanelProps["onOpenPokemon"] }) {
  const effect = item.effect || item.shortEffect;
  return (
    <>
      <div className="relative flex h-[200px] items-center justify-center overflow-hidden bg-[#eef3f0]">
        <span aria-hidden="true" className="orbit-spin absolute h-[150px] w-[150px] rounded-full border border-white">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-sage-dot" />
        </span>
        <span aria-hidden="true" className="orbit-spin-rev absolute h-[200px] w-[200px] rounded-full border border-white/70" />
        <span aria-hidden="true" className="twinkle absolute left-[22%] top-[24%] text-[20px] text-white">
          ✦
        </span>
        <motion.span
          initial={{ y: -40, opacity: 0, rotate: -20, scale: 0.6 }}
          animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 13 }}
          className="relative"
        >
          <ItemSprite slug={item.slug} src={item.sprite} className="h-[96px] w-[96px] drop-shadow-[0_10px_8px_#4b685726]" />
        </motion.span>
        <span className="absolute left-[25px] top-[25px] text-[11px] font-semibold uppercase tracking-[1.5px] text-[#8d9caa]">
          {categoryLabel(item.category)}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <motion.h2
          id="item-title"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[25px] font-bold tracking-[-0.5px] text-ink-strong"
        >
          {item.name}
        </motion.h2>

        <motion.dl
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="mb-5 mt-4 flex justify-between gap-2.5 border-b border-line-soft pb-5"
        >
          <Fact label="Price" value={item.cost > 0 ? `₽${item.cost.toLocaleString("en-US")}` : "Not sold"} />
          <Fact label="Fling power" value={item.flingPower ? String(item.flingPower) : "—"} />
          <Fact label="Fling effect" value={item.flingEffect ?? "None"} />
        </motion.dl>

        <Section title="What it does" delay={0.2}>
          <p className="text-[13px] leading-[1.8] text-[#4b5e70]">{effect || "PokéAPI has no effect text for this item yet."}</p>
        </Section>

        {item.flavor && (
          <Section title="In-game description" delay={0.26}>
            <blockquote className="rounded-[10px] border-l-[3px] border-[#87a59a] bg-[#f6f9f7] px-4 py-3 text-[13px] leading-[1.7] text-[#4b5e70]">
              {item.flavor.text}
              <footer className="mt-1.5 text-[11px] text-[#95a0ad]">{item.flavor.version}</footer>
            </blockquote>
          </Section>
        )}

        {item.attributes.length > 0 && (
          <Section title="How you can use it" delay={0.32}>
            <ul className="space-y-2">
              {item.attributes.map((a, i) => (
                <motion.li
                  key={a}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.34 + i * 0.05 }}
                  className="flex items-start gap-2.5 text-[12px] text-[#6f7c8a]"
                >
                  <span className="mt-px shrink-0 rounded-[4px] bg-[#eef3f0] px-1.5 py-[3px] text-[10px] font-semibold text-sage">
                    {ATTRIBUTE_LABELS[a] ?? a}
                  </span>
                  {ATTRIBUTE_HELP[a]}
                </motion.li>
              ))}
            </ul>
          </Section>
        )}

        {item.heldBy.length > 0 && (
          <Section title="Held by wild Pokémon" delay={0.38}>
            <ul className="grid grid-cols-3 gap-2">
              {item.heldBy.slice(0, 12).map((p, i) => (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.04 }}
                >
                  <button
                    type="button"
                    onClick={(e) => onOpenPokemon(p.id, e.currentTarget)}
                    className="flex w-full flex-col items-center rounded-[10px] border border-line bg-white p-1.5 transition-colors hover:border-[#c8d0da]"
                    aria-label={`${p.name}, holds it ${p.rarity}% of the time. Show details`}
                  >
                    <Artwork id={p.id} alt="" className="h-12 w-12" />
                    <span className="w-full truncate text-center text-[10px] font-semibold text-ink">{p.name}</span>
                    <span className="text-[10px] text-[#95a0ad]">{p.rarity}%</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1">
      <dt className="text-[11px] text-[#95a0ad]">{label}</dt>
      <dd className="mt-1.5 truncate text-[13px] font-semibold tabular-nums text-[#4b5e70]">{value}</dd>
    </div>
  );
}

function Section({ title, delay, children }: { title: string; delay: number; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="mb-6"
    >
      <h3 className="mb-2.5 text-[13px] font-semibold text-ink">{title}</h3>
      {children}
    </motion.section>
  );
}
