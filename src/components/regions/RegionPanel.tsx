import { Image as ImageIcon, Search } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { getJSON, type NamedRef } from "../../lib/api";
import { formatSpeciesName, searchKey, titleCase } from "../../lib/names";
import { KIND_LABEL, type Region } from "../../lib/regions";
import { usePokedexIndex } from "../../state/IndexProvider";
import { useTeam } from "../../state/TeamProvider";
import { useToast } from "../../state/ToastProvider";
import { Artwork } from "../Artwork";
import { SceneArt, SCENES } from "../showcase/scenes";
import { SidePanel } from "../SidePanel";

interface RegionPanelProps {
  region: Region | null;
  onClose: () => void;
  onOpenPokemon: (id: number, origin: HTMLElement) => void;
  onUseScene: () => void;
}

export function RegionPanel({ region, onClose, onOpenPokemon, onUseScene }: RegionPanelProps) {
  return (
    <SidePanel open={region !== null} onClose={onClose} labelledBy="region-title">
      {region && <RegionBody key={region.id} region={region} onOpenPokemon={onOpenPokemon} onUseScene={onUseScene} />}
    </SidePanel>
  );
}

interface ApiRegion {
  locations: NamedRef[];
  pokedexes: NamedRef[];
  version_groups: NamedRef[];
}

function RegionBody({ region, onOpenPokemon, onUseScene }: Omit<RegionPanelProps, "region" | "onClose"> & { region: Region }) {
  const { byId } = usePokedexIndex();
  const team = useTeam();
  const notify = useToast();
  const live = useAsync(region.api ? `region:${region.api}` : null, () => getJSON<ApiRegion>(`/region/${region.api}`));
  const sceneName = SCENES.find((s) => s.id === region.scene)?.name;

  return (
    <>
      <div className="relative h-[210px] overflow-hidden" style={{ background: `${region.accent}22` }}>
        {region.scene ? (
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.15, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <SceneArt scene={region.scene} animated />
          </motion.div>
        ) : (
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
            <span className="orbit-spin absolute h-40 w-40 rounded-full border border-white" />
            <span className="orbit-spin-rev absolute h-56 w-56 rounded-full border border-white/70" />
            <span className="twinkle text-[34px] text-white">✦</span>
          </span>
        )}
        <span className="absolute left-5 top-5 rounded-[5px] bg-white/90 px-2 py-[3px] text-[10px] font-semibold text-[#6f7c8a]">
          {KIND_LABEL[region.kind]}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[11px] font-semibold uppercase tracking-[1.5px]"
          style={{ color: region.accent }}
        >
          {region.generation}
        </motion.span>
        <motion.h2
          id="region-title"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-1 text-[26px] font-bold tracking-[-0.6px] text-ink-strong"
        >
          {region.name}
        </motion.h2>
        <p className="mt-2 text-[13px] leading-[1.7] text-[#6f7c8a]">{region.blurb}</p>

        <dl className="mb-6 mt-5 grid grid-cols-2 gap-x-3 gap-y-4 border-b border-line-soft pb-5">
          <div className="col-span-2">
            <dt className="text-[11px] text-[#95a0ad]">Based on</dt>
            <dd className="mt-1 text-[13px] font-semibold text-[#4b5e70]">{region.basedOn}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[11px] text-[#95a0ad]">Professor</dt>
            <dd className="mt-1 text-[13px] font-semibold text-[#4b5e70]">{region.professor}</dd>
          </div>
        </dl>

        <h3 className="mb-3 text-[13px] font-semibold text-ink">Games</h3>
        <ol className="relative mb-6 ml-2 border-l-2 border-[#e8ecef] pl-5">
          {region.games.map((g, i) => (
            <motion.li
              key={g.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="relative pb-3 last:pb-0"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white"
                style={{ background: region.accent }}
              />
              <span className="text-[13px] font-semibold text-[#4b5e70]">{g.title}</span>
              <span className="ml-2 text-[11px] tabular-nums text-[#95a0ad]">{g.year}</span>
            </motion.li>
          ))}
        </ol>

        {(region.starters.length > 0 || region.starterNames) && (
          <>
            <h3 className="mb-3 text-[13px] font-semibold text-ink">{region.kind === "side" ? "Partner Pokémon" : "Starter Pokémon"}</h3>
            {region.starters.length > 0 ? (
              <ul className="mb-6 grid grid-cols-3 gap-2">
                {region.starters.map((id, i) => {
                  const name = byId.get(id)?.name ?? region.starterNames?.[i] ?? formatSpeciesName(String(id));
                  return (
                    <motion.li
                      key={id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 + i * 0.1, type: "spring", stiffness: 400, damping: 14 }}
                    >
                      <button
                        type="button"
                        onClick={(e) => onOpenPokemon(id, e.currentTarget)}
                        className="flex w-full flex-col items-center rounded-[10px] border border-line bg-white p-2 transition-colors hover:border-[#c8d0da]"
                        aria-label={`Show details for ${name}`}
                      >
                        <Artwork id={id} alt="" className="h-16 w-16" />
                        <span className="w-full truncate text-center text-[11px] font-semibold text-ink">{name}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            ) : (
              <p className="mb-6 text-[13px] text-[#6f7c8a]">
                {region.starterNames?.join(", ")} <span className="text-[#95a0ad]">(revealed, not in PokéAPI yet)</span>
              </p>
            )}
          </>
        )}

        {region.scene && (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (!region.scene) return;
              team.setScene(region.scene);
              notify(`${sceneName ?? region.name} is now your stage background`);
              onUseScene();
            }}
            className="btn-outline mb-7 w-full"
          >
            <ImageIcon size={16} aria-hidden="true" />
            Use “{sceneName}” on my stage
          </motion.button>
        )}

        {region.api && (
          <section aria-labelledby="locations-title">
            {live.state.status === "loading" ? (
              <div aria-hidden="true" className="space-y-2">
                <div className="skeleton h-4 w-32 rounded" />
                <div className="skeleton h-16 rounded-[10px]" />
              </div>
            ) : live.state.status === "error" ? (
              <div role="alert" className="flex flex-col items-start gap-2 text-[12px] text-muted">
                <span id="locations-title">Location data didn’t load.</span>
                <button type="button" className="btn-primary" onClick={live.retry}>
                  Try Again
                </button>
              </div>
            ) : (
              <Locations data={live.state.data} accent={region.accent} />
            )}
          </section>
        )}
      </div>
    </>
  );
}

function Locations({ data, accent }: { data: ApiRegion; accent: string }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(40);
  const names = useMemo(() => data.locations.map((l) => titleCase(l.name)).sort((a, b) => a.localeCompare(b)), [data]);
  const filtered = query ? names.filter((n) => searchKey(n).includes(searchKey(query))) : names;

  return (
    <>
      <div className="mb-4 grid grid-cols-3 gap-2">
        {[
          { label: "Locations", value: data.locations.length },
          { label: "Pokédexes", value: data.pokedexes.length },
          { label: "Game versions", value: data.version_groups.length },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="rounded-[10px] bg-[#f6f9f7] px-3 py-2.5"
          >
            <strong className="block text-[20px] font-extrabold tabular-nums leading-none" style={{ color: accent }}>
              {s.value}
            </strong>
            <span className="mt-1 block text-[10px] text-[#95a0ad]">{s.label}</span>
          </motion.div>
        ))}
      </div>
      <h3 id="locations-title" className="mb-2 text-[13px] font-semibold text-ink">
        Every location
      </h3>
      <label className="mb-3 flex items-center gap-2 rounded-[8px] border border-[#e5e8ee] bg-white px-2.5 py-2 text-[#a0a8b4] focus-within:border-[#e3a28f]">
        <Search size={15} aria-hidden="true" />
        <span className="sr-only">Search locations</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a town, route or cave"
          className="w-full bg-transparent text-[16px] text-[#39485b] outline-none placeholder:text-[#a0a8b4] sm:text-[12px]"
        />
      </label>
      <ul className="flex flex-wrap gap-1.5">
        {filtered.slice(0, limit).map((name, i) => (
          <motion.li
            key={name}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(i, 30) * 0.012 }}
            className="rounded-[5px] border border-line bg-white px-2 py-1 text-[11px] text-[#6f7c8a]"
          >
            {name}
          </motion.li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="text-[12px] text-[#96a0ae]">No location matches “{query}”.</p>}
      {filtered.length > limit && (
        <button type="button" className="btn-outline mt-3 w-full" onClick={() => setLimit((l) => l + 80)}>
          Show {Math.min(80, filtered.length - limit)} more of {filtered.length - limit}
        </button>
      )}
    </>
  );
}
