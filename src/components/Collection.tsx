import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useCountUp } from "../hooks/useCountUp";
import { DESKTOP_QUERY, PANEL_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { applyFilters, EMPTY_FILTERS, hasActiveFilters, type Filters } from "../lib/filter";
import {
  REGIONS,
  romanGen,
  TYPE_COLORS,
  TYPE_NAMES,
  typeLabel,
  type Category,
  type TeamMember,
  type TypeName,
} from "../lib/types";
import { usePokedexIndex } from "../state/IndexProvider";
import { useTeam } from "../state/TeamProvider";
import { PokemonCard, SkeletonCard } from "./PokemonCard";

const PAGE_SIZE = 24;

export function useCollectionState() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const update = useCallback((patch: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setVisible(PAGE_SIZE);
  }, []);
  const clear = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setVisible(PAGE_SIZE);
  }, []);
  const loadMore = useCallback(() => setVisible((v) => v + PAGE_SIZE), []);
  return { filters, update, clear, visible, loadMore };
}

export type CollectionState = ReturnType<typeof useCollectionState>;

const CATEGORY_OPTIONS: { value: Filters["category"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "standard", label: "Standard" },
  { value: "legendary", label: "Legendary" },
  { value: "mythical", label: "Mythical" },
];

const CATEGORY_LABEL: Record<Category, string> = {
  standard: "Standard",
  legendary: "Legendary",
  mythical: "Mythical",
};

const format = (n: number) => n.toLocaleString("en-US");

interface CollectionProps {
  state: CollectionState;
  onOpen: (id: number, origin: HTMLElement) => void;
}

export function Collection({ state, onOpen }: CollectionProps) {
  const index = usePokedexIndex();
  const team = useTeam();
  const wide = useMediaQuery(PANEL_QUERY);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const { filters, update, clear, visible, loadMore } = state;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const results = useMemo(() => applyFilters(index.entries, filters), [index.entries, filters]);
  const shown = results.slice(0, visible);
  const active = hasActiveFilters(filters);
  const activeCount = filters.types.length + filters.gens.length + (filters.category !== "all" ? 1 : 0);
  const gens = useMemo(() => [...new Set(index.entries.map((e) => e.gen))].sort((a, b) => a - b), [index.entries]);
  const counted = useCountUp(results.length, 500, 0, 0);
  const panelVisible = wide || filtersOpen;

  const onAdd = useCallback(
    (member: TeamMember, artwork: HTMLImageElement | null) => team.requestAdd(member, artwork),
    [team],
  );

  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  return (
    <section id="collection" aria-labelledby="collection-title" className="min-w-0 scroll-mt-6">
      <motion.div
        className="mb-[18px] flex items-center justify-between sm:mb-[22px]"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <div className="eyebrow eyebrow-small">The Pokédex</div>
          <h2 id="collection-title" className="mt-[5px] text-[18px] font-bold tracking-[-0.5px] text-ink-strong sm:text-[20px]">
            Collection
            <span className="ml-2 inline-block rounded-[6px] bg-[#e9edf1] px-[7px] py-[3px] align-middle text-[11px] font-medium tracking-normal tabular-nums text-[#85909d]">
              {index.status === "ready" ? format(counted) : "…"}
            </span>
          </h2>
        </div>
        <span className="hidden text-[11px] text-faint lg:block">Every adventure starts with a choice</span>
      </motion.div>

      {/* Search + filters */}
      <div className="flex gap-2 sm:gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[9px] border border-[#e5e8ee] bg-white px-3 py-[11px] text-[#a0a8b4] transition-colors focus-within:border-[#e3a28f] sm:px-[13px]">
          <span className="sr-only">Search Pokémon by name or Pokédex number</span>
          <Search size={19} aria-hidden="true" className="shrink-0" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
            placeholder={wide ? "Search by name or number, like Pikachu or #0025" : "Name or #0025"}
            autoComplete="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent text-[16px] text-[#39485b] outline-none placeholder:text-[#a0a8b4] sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
          />
          <AnimatePresence>
            {filters.query && (
              <motion.button
                type="button"
                aria-label="Clear search"
                onClick={() => update({ query: "" })}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="icon-btn h-6 w-6 shrink-0"
              >
                <X size={15} />
              </motion.button>
            )}
          </AnimatePresence>
          <kbd aria-hidden="true" className="hidden font-sans text-[14px] text-[#b5bdc8] md:block">
            ⌕
          </kbd>
        </label>
        {!wide && (
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="filter-panel"
            onClick={() => setFiltersOpen((o) => !o)}
            className="flex shrink-0 items-center gap-2 rounded-[9px] border border-[#e5e8ee] bg-white px-3 text-[13px] text-[#6f7a88]"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filters
            {activeCount > 0 && (
              <motion.span
                key={activeCount}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white"
              >
                {activeCount}
              </motion.span>
            )}
            <motion.span animate={{ rotate: filtersOpen ? 180 : 0 }} className="grid">
              <ChevronDown size={15} aria-hidden="true" />
            </motion.span>
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {panelVisible && (
          <motion.div
            id="filter-panel"
            key="filters"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-3 pb-1 pt-[14px]">
              <FilterRow label="Type">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={filters.types.length === 0}
                  onClick={() => update({ types: [] })}
                >
                  All types
                </button>
                {TYPE_NAMES.map((type) => (
                  <Chip
                    key={type}
                    pressed={filters.types.includes(type)}
                    onClick={() => update({ types: toggle<TypeName>(filters.types, type) })}
                  >
                    <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: TYPE_COLORS[type] }} />
                    {typeLabel(type)}
                  </Chip>
                ))}
              </FilterRow>
              <FilterRow label="Generation">
                {(gens.length ? gens : [1, 2, 3, 4, 5, 6, 7, 8, 9]).map((gen) => (
                  <Chip
                    key={gen}
                    pressed={filters.gens.includes(gen)}
                    label={`Generation ${romanGen(gen)}${REGIONS[gen] ? `, ${REGIONS[gen]}` : ""}`}
                    onClick={() => update({ gens: toggle(filters.gens, gen) })}
                  >
                    <span className="font-bold">{romanGen(gen)}</span>
                    {REGIONS[gen] ?? `Gen ${gen}`}
                  </Chip>
                ))}
              </FilterRow>
              <FilterRow label="Category" radio>
                <div role="radiogroup" aria-label="Category" className="relative flex flex-wrap gap-[7px]">
                  {CATEGORY_OPTIONS.map((option) => {
                    const checked = filters.category === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`relative rounded-[6px] border px-3 py-[6px] text-[12px] font-medium transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[#92b3fa] ${
                          checked ? "border-transparent text-white" : "border-line bg-white text-[#87919e] hover:text-[#5b6776]"
                        }`}
                      >
                        {checked && (
                          <motion.span
                            layoutId="category-chosen"
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[6px] bg-navy-deep"
                            transition={{ type: "spring", stiffness: 500, damping: 36 }}
                          />
                        )}
                        <input
                          type="radio"
                          name="category"
                          value={option.value}
                          checked={checked}
                          onChange={() => update({ category: option.value })}
                          className="sr-only"
                        />
                        <span className="relative">{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </FilterRow>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result count + active filters */}
      {index.status === "ready" && (
        <div className="mb-5 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-[12px] text-[#96a0ae]" aria-live="polite">
            Showing <strong className="font-semibold tabular-nums text-ink">{format(shown.length)}</strong> of{" "}
            <strong className="font-semibold tabular-nums text-ink">{format(results.length)}</strong> Pokémon
          </p>
          <ul className="flex flex-wrap gap-1.5" aria-label="Active search and filters">
            <AnimatePresence initial={false}>
              {activeChips(filters, update).map((chip) => (
                <motion.li
                  key={chip.key}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <button
                    type="button"
                    onClick={chip.remove}
                    aria-label={`Remove ${chip.label}`}
                    className="flex items-center gap-1 rounded-full bg-[#fbebe6] py-[3px] pl-2.5 pr-1.5 text-[11px] font-semibold text-[#c9654f] hover:bg-[#f7dcd4]"
                  >
                    {chip.label}
                    <X size={12} strokeWidth={2.6} aria-hidden="true" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <button
            type="button"
            onClick={clear}
            disabled={!active}
            className="ml-auto flex items-center gap-1.5 rounded-[6px] border border-[#e2e7ee] bg-white px-3 py-[6px] text-[12px] font-medium text-[#6f7a88] transition-colors hover:border-[#a5b4c1] disabled:opacity-40"
          >
            <X size={13} aria-hidden="true" />
            Clear Filters
          </button>
        </div>
      )}

      {/* Grid */}
      {index.status === "error" ? (
        <IndexError onRetry={index.retry} />
      ) : index.status === "loading" ? (
        <>
          <p className="mb-4 mt-5 flex items-center gap-2 text-[12px] text-[#96a0ae]" role="status">
            <span className="status-dot" />
            Loading the Pokédex
            {index.progress.total > 0 && ` (${index.progress.done} of ${index.progress.total} lists)`}…
          </p>
          <ul aria-busy="true" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: desktop ? 8 : 4 }, (_, i) => (
              <SkeletonCard key={i} index={i} />
            ))}
          </ul>
        </>
      ) : results.length === 0 ? (
        <EmptyShelf filters={filters} onClear={clear} />
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((entry, i) => (
                <PokemonCard
                  key={entry.id}
                  index={i}
                  entry={entry}
                  onTeam={team.has(entry.id)}
                  onOpen={onOpen}
                  onAdd={onAdd}
                  onRemove={team.remove}
                />
              ))}
            </AnimatePresence>
          </ul>
          <div className="my-6 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#96a0ae]">
            <span>
              {format(shown.length)} of {format(results.length)} shown
            </span>
            {results.length > shown.length && (
              <motion.button
                type="button"
                className="btn-outline"
                onClick={loadMore}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                Load More
                <ChevronDown size={16} aria-hidden="true" />
                <span className="font-normal text-[#96a0ae]">({format(results.length - shown.length)} left)</span>
              </motion.button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function FilterRow({ label, children, radio }: { label: string; children: ReactNode; radio?: boolean }) {
  const id = `filter-${label.toLowerCase()}`;
  return (
    <div
      role={radio ? undefined : "group"}
      aria-labelledby={radio ? undefined : id}
      className="grid gap-2 sm:grid-cols-[84px_minmax(0,1fr)] sm:items-start"
    >
      <span id={id} className="eyebrow eyebrow-small pt-2">
        {label}
      </span>
      <div className="flex flex-wrap gap-[7px]">{children}</div>
    </div>
  );
}

function Chip({
  pressed,
  onClick,
  label,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  label?: string;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      className="chip"
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      animate={pressed ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.button>
  );
}

function activeChips(filters: Filters, update: (patch: Partial<Filters>) => void) {
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (filters.query.trim()) chips.push({ key: "q", label: `“${filters.query.trim()}”`, remove: () => update({ query: "" }) });
  for (const type of filters.types)
    chips.push({ key: type, label: typeLabel(type), remove: () => update({ types: filters.types.filter((t) => t !== type) }) });
  for (const gen of filters.gens)
    chips.push({
      key: `g${gen}`,
      label: `Generation ${romanGen(gen)}`,
      remove: () => update({ gens: filters.gens.filter((g) => g !== gen) }),
    });
  if (filters.category !== "all")
    chips.push({ key: "c", label: CATEGORY_LABEL[filters.category], remove: () => update({ category: "all" }) });
  return chips;
}

function describe(filters: Filters) {
  const parts: string[] = [];
  if (filters.query.trim()) parts.push(`“${filters.query.trim()}”`);
  if (filters.types.length) parts.push(filters.types.map(typeLabel).join(" or "));
  if (filters.gens.length) parts.push(`Generation ${filters.gens.map(romanGen).join(" or ")}`);
  if (filters.category !== "all") parts.push(CATEGORY_LABEL[filters.category]);
  return parts.join(", ");
}

function EmptyShelf({ filters, onClear }: { filters: Filters; onClear: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-[14px] px-5 py-[70px] text-center text-[13px] text-[#97a3b0]"
    >
      <motion.span
        animate={{ rotate: [0, -12, 10, -6, 0], y: [0, -4, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}
        className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#b3bdc8] shadow-[0_6px_18px_#23324a0d]"
      >
        <Search size={26} aria-hidden="true" />
      </motion.span>
      <h3 className="text-[18px] font-bold text-[#4e6174]">No Pokémon found</h3>
      <p className="max-w-[46ch]">No Pokémon match {describe(filters)}. Try a different name, or remove a filter.</p>
      <button type="button" className="btn-primary" onClick={onClear}>
        Clear Filters
      </button>
    </motion.div>
  );
}

function IndexError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-[14px] px-5 py-[70px] text-center text-[13px] text-[#97a3b0]">
      <h3 className="text-[18px] font-bold text-[#4e6174]">The Pokédex didn’t load</h3>
      <p className="max-w-[46ch]">PokéAPI couldn’t be reached. Check your internet connection, then try again.</p>
      <button type="button" className="btn-primary" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}
