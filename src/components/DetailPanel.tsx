import { Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useCountUp } from "../hooks/useCountUp";
import { lockScroll, trapTab } from "../hooks/focus";
import { PANEL_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { usePokemonDetail } from "../hooks/usePokemonDetail";
import type { PokemonDetail } from "../lib/detail";
import { dexNumber, formatSpeciesName } from "../lib/names";
import { TYPE_COLORS, type TypeName } from "../lib/types";
import { usePokedexIndex } from "../state/IndexProvider";
import { useTeam } from "../state/TeamProvider";
import { Artwork } from "./Artwork";
import { EvolutionChain } from "./EvolutionChain";
import { TypeBadges } from "./TypeBadge";

interface PanelProps {
  id: number | null;
  onClose: () => void;
  onSelect: (id: number) => void;
}

export function DetailPanel({ id, onClose, onSelect }: PanelProps) {
  const sidePanel = useMediaQuery(PANEL_QUERY);
  return (
    <AnimatePresence>
      {id !== null && <PanelShell key="panel" id={id} sidePanel={sidePanel} onClose={onClose} onSelect={onSelect} />}
    </AnimatePresence>
  );
}

function PanelShell({ id, sidePanel, onClose, onSelect }: { id: number; sidePanel: boolean } & Omit<PanelProps, "id">) {
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const artRef = useRef<HTMLImageElement>(null);
  const index = usePokedexIndex();
  const team = useTeam();
  const { state, retry } = usePokemonDetail(id);
  const entry = index.byId.get(id);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    return lockScroll();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !team.pending) {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, team.pending]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [id]);

  // Species records are the source of truth for the Legendary/Mythical flags.
  const { correctCategory } = index;
  useEffect(() => {
    if (state.status !== "ready") return;
    const { isMythical, isLegendary } = state.data;
    correctCategory(id, isMythical ? "mythical" : isLegendary ? "legendary" : "standard");
  }, [state, id, correctCategory]);

  const data = state.status === "ready" ? state.data : null;
  const name = data?.name ?? entry?.name ?? formatSpeciesName(String(id));
  const types: TypeName[] = data?.types ?? entry?.types ?? [];
  const color = TYPE_COLORS[types[0] ?? "normal"];
  const onTeam = team.has(id);
  const hidden = sidePanel ? { x: "100%", opacity: 0.6 } : { y: "100%", opacity: 0.6 };

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-[#16263870] backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onKeyDown={(e) => trapTab(e, panelRef.current)}
        className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white shadow-[0_25px_80px_#15263730] md:left-auto md:w-[460px] md:rounded-l-[20px]"
        initial={hidden}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={hidden}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
      >
        <motion.button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close details"
          whileHover={{ rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-[15px] top-[15px] z-20 grid h-9 w-9 place-items-center rounded-full bg-white/75 text-[#7d8996] backdrop-blur-sm hover:text-ink"
        >
          <X size={22} />
        </motion.button>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            {/* Artwork header, tinted by the primary type */}
            <div
              className="relative flex h-[230px] items-center justify-center overflow-hidden sm:h-[250px]"
              style={{ background: `${color}1f` }}
            >
              <span className="absolute left-[25px] top-[25px] z-10 text-[13px] font-medium tabular-nums text-[#8d9caa]">
                {dexNumber(id)}
              </span>
              <span aria-hidden="true" className="orbit-spin absolute h-[200px] w-[200px] rounded-full border border-white/80">
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ background: color }} />
              </span>
              <span aria-hidden="true" className="orbit-spin-rev absolute h-[250px] w-[250px] rounded-full border border-white/60" />
              <span aria-hidden="true" className="twinkle absolute left-[18%] top-[22%] text-[22px] text-white">
                ✦
              </span>
              <span
                aria-hidden="true"
                className="twinkle absolute bottom-[20%] right-[16%] text-[18px] text-white"
                style={{ animationDelay: "1.1s" }}
              >
                ✧
              </span>
              <motion.span
                aria-hidden="true"
                className="absolute bottom-[26px] h-[12px] w-[120px] rounded-[50%] bg-[#23324a]/10 blur-[2px]"
                initial={{ scaleX: 0.3, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.4 }}
              />
              <motion.div
                key={`art-${id}`}
                initial={{ y: -50, opacity: 0, scale: 0.85 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  y: { type: "spring", stiffness: 380, damping: 14, delay: 0.08 },
                  scale: { type: "spring", stiffness: 300, damping: 16, delay: 0.08 },
                  opacity: { duration: 0.15, delay: 0.08 },
                }}
                className="relative"
              >
                <Artwork
                  key={id}
                  ref={artRef}
                  id={id}
                  alt={name}
                  eager
                  artwork={data ? data.artwork : undefined}
                  sprite={data?.sprite}
                  className="h-[190px] w-[190px] drop-shadow-[0_14px_10px_#4b685726] sm:h-[205px] sm:w-[205px]"
                />
              </motion.div>
            </div>

            <div className="p-5 sm:p-6">
              <motion.h2
                id="detail-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="text-[25px] font-bold tracking-[-0.5px] text-ink-strong"
              >
                {name}
              </motion.h2>
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="mt-2 flex flex-wrap items-center gap-2"
              >
                <TypeBadges types={types} size="md" />
                {data?.isLegendary && <Tag>Legendary</Tag>}
                {data?.isMythical && <Tag>Mythical</Tag>}
              </motion.div>

              {state.status === "error" ? (
                <div role="alert" className="mt-6 flex flex-col items-start gap-3 rounded-[12px] border border-[#f3d3cb] bg-[#fdf5f3] p-4">
                  <p className="text-[13px] font-semibold text-[#4e6174]">The details for {name} didn’t load.</p>
                  <p className="text-[12px] text-muted">Check your connection, then try again.</p>
                  <button type="button" className="btn-primary" onClick={retry}>
                    Try Again
                  </button>
                </div>
              ) : data ? (
                <DetailBody data={data} color={color} onSelect={onSelect} />
              ) : (
                <DetailSkeleton />
              )}
            </div>
          </motion.div>
        </div>

        <div className="border-t border-line-soft bg-white px-5 py-3.5 pb-[max(env(safe-area-inset-bottom),0.9rem)] sm:px-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={onTeam ? "remove" : "add"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {onTeam ? (
                <button type="button" className="btn-danger w-full border border-[#f3d3cb]" onClick={() => team.remove(id)}>
                  <Trash2 size={16} aria-hidden="true" />
                  Remove from Team
                </button>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary w-full"
                  onClick={() =>
                    team.requestAdd({ id, name: entry?.name ?? name, types }, sidePanel ? artRef.current : null)
                  }
                  disabled={types.length === 0 && !entry}
                >
                  <Plus size={17} aria-hidden="true" />
                  Add to Team
                </motion.button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <motion.span
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.25 }}
      className="rounded-[4px] bg-[#fbf1dc] px-2.5 py-[5px] text-[12px] font-semibold leading-none text-[#b58a2e]"
    >
      ✦ {children}
    </motion.span>
  );
}

function DetailBody({ data, color, onSelect }: { data: PokemonDetail; color: string; onSelect: (id: number) => void }) {
  const total = data.stats.reduce((sum, s) => sum + s.value, 0);
  const shownTotal = useCountUp(total, 900, 150, 0);
  return (
    <>
      {data.genus && <p className="mt-3 text-[13px] text-muted">{data.genus}</p>}

      <motion.dl
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="mb-[17px] flex justify-between gap-2.5 border-b border-line-soft py-5"
      >
        <Measure label="Height" value={`${data.heightM.toFixed(1)} m`} />
        <Measure label="Weight" value={`${data.weightKg.toFixed(1)} kg`} />
        <div className="min-w-0 flex-[1.4]">
          <dt className="text-[11px] text-[#95a0ad]">Abilities</dt>
          <dd className="mt-1.5 text-[13px] font-semibold text-[#4b5e70]">
            {data.abilities.map((ability, i) => (
              <span key={ability.name}>
                {i > 0 && ", "}
                {ability.name}
                {ability.hidden && <span className="font-normal text-[#95a0ad]"> (hidden)</span>}
              </span>
            ))}
          </dd>
        </div>
      </motion.dl>

      <section aria-labelledby="stats-title">
        <h3 id="stats-title" className="text-[13px] font-semibold text-ink">
          Base stats
        </h3>
        <dl className="mb-6 mt-[15px] space-y-[9px]">
          {data.stats.map((stat, i) => (
            <StatRow key={stat.key} label={stat.label} value={stat.value} color={color} order={i} />
          ))}
          <div className="flex items-center gap-2.5 border-t border-line-soft pt-2.5 text-[11px]">
            <dt className="w-[108px] font-semibold text-[#6f7c8a]">Total</dt>
            <dd className="font-bold tabular-nums text-[#526275]">{shownTotal}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="evo-title">
        <h3 id="evo-title" className="mb-3 text-[13px] font-semibold text-ink">
          Evolution
        </h3>
        {data.evolution ? (
          <EvolutionChain root={data.evolution} currentId={data.id} onSelect={onSelect} />
        ) : (
          <p className="text-[12px] text-muted">No evolution data.</p>
        )}
      </section>
    </>
  );
}

function Measure({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1">
      <dt className="text-[11px] text-[#95a0ad]">{label}</dt>
      <dd className="mt-1.5 text-[13px] font-semibold tabular-nums text-[#4b5e70]">{value}</dd>
    </div>
  );
}

const STAT_SCALE = 200;

function StatRow({ label, value, color, order }: { label: string; value: number; color: string; order: number }) {
  const delay = 0.15 + order * 0.07;
  const shown = useCountUp(value, 700, delay * 1000, 0);
  return (
    <div className="flex items-center gap-2.5 text-[11px] text-[#8997a4]">
      <dt className="w-[108px] shrink-0">{label}</dt>
      <dd className="w-[26px] shrink-0 font-semibold tabular-nums text-[#526275]">{shown}</dd>
      <dd aria-hidden="true" className="h-[6px] flex-1 overflow-hidden rounded-[5px] bg-[#f1f3f6]">
        <motion.i
          className="block h-full rounded-[5px]"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (value / STAT_SCALE) * 100)}%` }}
          transition={{ delay, type: "spring", stiffness: 90, damping: 18 }}
        />
      </dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div aria-hidden="true" className="mt-4">
      <div className="skeleton h-4 w-32 rounded" />
      <div className="mt-5 flex gap-3">
        <div className="skeleton h-12 flex-1 rounded-[8px]" />
        <div className="skeleton h-12 flex-1 rounded-[8px]" />
        <div className="skeleton h-12 flex-[1.4] rounded-[8px]" />
      </div>
      <div className="skeleton mt-6 h-4 w-24 rounded" />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="skeleton mt-3 h-[6px] rounded-full" style={{ width: `${90 - i * 6}%` }} />
      ))}
    </div>
  );
}
