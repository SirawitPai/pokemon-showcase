import { ChevronDown, Info, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import {
  ATTRIBUTE_LABELS,
  categoryLabel,
  ITEM_GROUPS,
  itemDisplayName,
  loadAllItemRefs,
  loadGroupRefs,
  loadItem,
  type ItemRef,
} from "../../lib/items";
import { searchKey } from "../../lib/names";
import { CountPill, PageHeading, SourceNote } from "../PageHeading";
import { ItemPanel } from "./ItemPanel";
import { ItemSprite } from "./ItemSprite";

const PAGE = 24;

interface ItemsPageProps {
  onOpenPokemon: (id: number, origin: HTMLElement) => void;
  onOpenBalls: () => void;
}

export function ItemsPage({ onOpenPokemon, onOpenBalls }: ItemsPageProps) {
  const [groupId, setGroupId] = useState(ITEM_GROUPS[0].id);
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [open, setOpen] = useState<{ id: number; origin: HTMLElement } | null>(null);
  const group = ITEM_GROUPS.find((g) => g.id === groupId) ?? ITEM_GROUPS[0];
  const searching = query.trim().length > 0;

  const groupRefs = useAsync(`items:group:${group.id}`, () => loadGroupRefs(group));
  const allRefs = useAsync(searching ? "items:all" : null, loadAllItemRefs);
  const source = searching ? allRefs : groupRefs;

  const list = useMemo(() => {
    if (source.state.status !== "ready") return [];
    if (!searching) return source.state.data;
    const key = searchKey(query);
    return source.state.data.filter((ref) => searchKey(ref.slug).includes(key));
  }, [source.state, searching, query]);
  const shown = list.slice(0, visible);

  const chooseGroup = (id: string) => {
    setGroupId(id);
    setQuery("");
    setVisible(PAGE);
  };

  const openRef = useRef(open);
  openRef.current = open;
  const openItem = useCallback((id: number, origin: HTMLElement) => setOpen({ id, origin }), []);
  const closeItem = useCallback(() => {
    const current = openRef.current;
    setOpen(null);
    if (current?.origin.isConnected) requestAnimationFrame(() => current.origin.focus({ preventScroll: true }));
  }, []);

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[1440px] px-[5%] pb-16 pt-5 outline-none sm:pt-8">
      <PageHeading
        eyebrow="Bag & accessories"
        title={
          <>
            Item guide
            {source.state.status === "ready" && <CountPill>{list.length.toLocaleString("en-US")}</CountPill>}
          </>
        }
        hint="Every item in PokéAPI: what it does, who can hold it and where it came from."
      />

      <label className="flex items-center gap-2.5 rounded-[9px] border border-[#e5e8ee] bg-white px-3 py-[11px] text-[#a0a8b4] transition-colors focus-within:border-[#e3a28f] sm:px-[13px]">
        <span className="sr-only">Search all items</span>
        <Search size={19} aria-hidden="true" className="shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE);
          }}
          placeholder="Search items, like Leftovers"
          autoComplete="off"
          spellCheck={false}
          className="w-full min-w-0 bg-transparent text-[16px] text-[#39485b] outline-none placeholder:text-[#a0a8b4] sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
        />
        <AnimatePresence>
          {query && (
            <motion.button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="icon-btn h-6 w-6 shrink-0"
            >
              <X size={15} />
            </motion.button>
          )}
        </AnimatePresence>
      </label>

      {/* Group tabs */}
      <div className="-mx-[5vw] mt-4 overflow-x-auto px-[5vw] pb-1 [scrollbar-width:none]">
        <div role="group" aria-label="Item groups" className="flex w-max gap-[7px]">
          {ITEM_GROUPS.map((g) => {
            const selected = !searching && g.id === group.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={selected}
                onClick={() => chooseGroup(g.id)}
                className={`relative whitespace-nowrap rounded-[6px] border px-3 py-[7px] text-[12px] font-medium transition-colors ${
                  selected ? "border-transparent text-white" : "border-line bg-white text-[#87919e] hover:text-[#5b6776]"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="item-tab"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[6px] bg-navy-deep"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={searching ? "search" : group.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="mb-5 mt-4 flex flex-wrap items-center gap-3 rounded-[12px] border border-[#e7ebed] bg-mist px-4 py-3 text-[12px] text-[#6f7c8a]"
        >
          <Info size={16} aria-hidden="true" className="shrink-0 text-[#87a59a]" />
          <span className="min-w-0 flex-1">
            {searching ? (
              <>
                Searching all items for <strong className="text-ink">“{query.trim()}”</strong>
              </>
            ) : (
              group.blurb
            )}
          </span>
          {!searching && group.id === "balls" && (
            <button type="button" onClick={onOpenBalls} className="font-semibold text-coral underline-offset-2 hover:underline">
              Open the Poké Ball guide
            </button>
          )}
        </motion.div>
      </AnimatePresence>

      {source.state.status === "error" ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center text-[13px] text-[#97a3b0]">
          <h2 className="text-[18px] font-bold text-[#4e6174]">The item list didn’t load</h2>
          <p>PokéAPI couldn’t be reached. Check your connection, then try again.</p>
          <button type="button" className="btn-primary" onClick={source.retry}>
            Try Again
          </button>
        </div>
      ) : source.state.status === "loading" ? (
        <ul aria-busy="true" className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="skeleton h-[150px] rounded-[13px]" style={{ animationDelay: `${i * 0.08}s` }} />
          ))}
        </ul>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-[13px] text-[#97a3b0]">
          <motion.span
            animate={{ rotate: [0, -12, 10, -6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}
            className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#b3bdc8] shadow-[0_6px_18px_#23324a0d]"
          >
            <Search size={26} aria-hidden="true" />
          </motion.span>
          <h2 className="text-[18px] font-bold text-[#4e6174]">No items found</h2>
          <p>Nothing matches “{query.trim()}”. Check the spelling or browse a group.</p>
          <button type="button" className="btn-primary" onClick={() => setQuery("")}>
            Clear Search
          </button>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((ref, i) => (
              <ItemCard key={ref.id} itemRef={ref} index={i} onOpen={openItem} />
            ))}
          </ul>
          <div className="my-6 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#96a0ae]">
            <span>
              {shown.length.toLocaleString("en-US")} of {list.length.toLocaleString("en-US")} shown
            </span>
            {list.length > shown.length && (
              <motion.button
                type="button"
                className="btn-outline"
                onClick={() => setVisible((v) => v + PAGE)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                Load More
                <ChevronDown size={16} aria-hidden="true" />
              </motion.button>
            )}
          </div>
        </>
      )}

      <SourceNote>
        Item names, effects, prices and in-game descriptions come live from{" "}
        <a className="underline underline-offset-2" href="https://pokeapi.co/docs/v2#items-section" target="_blank" rel="noreferrer">
          PokéAPI
        </a>
        . Some items from the newest games don’t have English effect text there yet; those show the in-game description instead.
      </SourceNote>

      <ItemPanel
        id={open?.id ?? null}
        onClose={closeItem}
        onOpenPokemon={(id, origin) => {
          setOpen(null);
          onOpenPokemon(id, origin);
        }}
      />
    </main>
  );
}

const ItemCard = memo(function ItemCard({
  itemRef,
  index,
  onOpen,
}: {
  itemRef: ItemRef;
  index: number;
  onOpen: (id: number, origin: HTMLElement) => void;
}) {
  const { state } = useAsync(`item:${itemRef.id}`, () => loadItem(itemRef.id));
  const item = state.status === "ready" ? state.data : null;
  const name = item?.name ?? itemDisplayName(itemRef.slug);
  const text = item ? item.shortEffect || item.flavor?.text || "No description in PokéAPI yet." : null;

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index % PAGE) * 0.025, type: "spring", stiffness: 380, damping: 30 }}
    >
      <motion.button
        type="button"
        onClick={(e) => onOpen(itemRef.id, e.currentTarget)}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        className="group flex h-full w-full flex-col rounded-[13px] border border-line bg-white p-3 text-left transition-shadow hover:shadow-[0_9px_20px_#27324412]"
      >
        <span className="flex items-center gap-3">
          <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#f3f6f5]">
            <span
              aria-hidden="true"
              className="absolute h-10 w-10 rounded-full border-[7px] border-white/70 transition-transform duration-500 group-hover:scale-125"
            />
            <span className="relative transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
              <ItemSprite slug={itemRef.slug} src={item?.sprite} className="h-10 w-10" />
            </span>
          </span>
          <span className="min-w-0">
            <strong className="block truncate text-[13px] font-bold text-ink">{name}</strong>
            <span className="block truncate text-[10px] uppercase tracking-[1px] text-[#a0a7b0]">
              {item ? categoryLabel(item.category) : "…"}
            </span>
          </span>
        </span>
        {text === null ? (
          <span className="mt-3 block space-y-1.5" aria-hidden="true">
            <span className="skeleton block h-2.5 w-full rounded" />
            <span className="skeleton block h-2.5 w-4/5 rounded" />
          </span>
        ) : (
          <span className="mt-3 line-clamp-3 text-[12px] leading-[1.6] text-[#6f7c8a]">{text}</span>
        )}
        <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
          {item?.attributes
            .filter((a) => a in ATTRIBUTE_LABELS && a !== "countable" && a !== "underground")
            .slice(0, 2)
            .map((a) => (
              <span key={a} className="rounded-[4px] bg-[#eef3f0] px-1.5 py-[3px] text-[10px] font-semibold text-sage">
                {ATTRIBUTE_LABELS[a]}
              </span>
            ))}
          {item && (
            <span className="ml-auto text-[11px] font-semibold tabular-nums text-[#8895a4]">
              {item.cost > 0 ? `₽${item.cost.toLocaleString("en-US")}` : "Not sold"}
            </span>
          )}
        </span>
      </motion.button>
    </motion.li>
  );
});
