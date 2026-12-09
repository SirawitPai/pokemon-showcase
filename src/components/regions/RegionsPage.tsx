import { ArrowUpRight, MapPin as MapPinIcon } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { JAPAN_BOUNDS, KIND_LABEL, REGIONS_DATA, WORLD_BOUNDS, type Region } from "../../lib/regions";
import { Artwork } from "../Artwork";
import { PageHeading, SourceNote } from "../PageHeading";
import { SceneArt } from "../showcase/scenes";
import { DotMap, type MapPin } from "./DotMap";
import { RegionPanel } from "./RegionPanel";

interface RegionsPageProps {
  onOpenPokemon: (id: number, origin: HTMLElement) => void;
  onUseScene: () => void;
}

const toPin = (r: Region): MapPin => ({
  id: r.id,
  label: r.name,
  sub: r.basedOn.split(",")[0],
  lat: r.pin.lat,
  lon: r.pin.lon,
  accent: r.accent,
  dashed: r.kind === "upcoming",
});

export function RegionsPage({ onOpenPokemon, onUseScene }: RegionsPageProps) {
  const [open, setOpen] = useState<{ id: string; origin: HTMLElement } | null>(null);
  const [flashJapan, setFlashJapan] = useState(0);
  const japanRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const japanRegions = REGIONS_DATA.filter((r) => r.inJapan);
  const worldPins: MapPin[] = [
    ...REGIONS_DATA.filter((r) => !r.inJapan).map(toPin),
    {
      id: "japan",
      label: `Japan: ${japanRegions.length} regions`,
      sub: japanRegions.map((r) => r.name).join(", "),
      lat: 37,
      lon: 138.5,
      accent: "#ef806e",
    },
  ];

  const select = useCallback((id: string, origin: HTMLElement) => {
    if (id === "japan") {
      japanRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlashJapan((n) => n + 1);
      return;
    }
    setOpen({ id, origin });
  }, []);

  const close = useCallback(() => {
    const current = openRef.current;
    setOpen(null);
    if (current?.origin.isConnected) requestAnimationFrame(() => current.origin.focus({ preventScroll: true }));
  }, []);

  const region = REGIONS_DATA.find((r) => r.id === open?.id) ?? null;

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[1440px] px-[5%] pb-16 pt-5 outline-none sm:pt-8">
      <PageHeading
        eyebrow="World atlas"
        title="Regions & maps"
        hint="Each region is modelled on a real place. Tap a pin or a card to see its games, starters and every location."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <motion.section
          aria-labelledby="world-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[18px] border border-[#e7ebed] bg-mist p-4 sm:p-6"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="world-title" className="flex items-center gap-2 text-[14px] font-bold text-ink-strong">
              <MapPinIcon size={16} aria-hidden="true" className="text-coral" /> Real-world inspirations
            </h2>
            <span className="text-[11px] text-faint">{REGIONS_DATA.length} places</span>
          </div>
          <DotMap
            bounds={WORLD_BOUNDS}
            step={2.5}
            dotSize={0.75}
            pins={worldPins}
            selected={open?.id ?? null}
            onSelect={select}
            label="World map with a pin for each Pokémon region's real-world inspiration"
          />
        </motion.section>

        <motion.section
          ref={japanRef}
          aria-labelledby="japan-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="relative rounded-[18px] border border-[#e7ebed] bg-mist p-4 sm:p-6"
        >
          <motion.span
            key={flashJapan}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] border-2 border-coral-bright"
            initial={{ opacity: flashJapan ? 1 : 0 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.4 }}
          />
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="japan-title" className="flex items-center gap-2 text-[14px] font-bold text-ink-strong">
              <MapPinIcon size={16} aria-hidden="true" className="text-coral" /> Close-up: Japan
            </h2>
            <span className="text-[11px] text-faint">{japanRegions.length} regions</span>
          </div>
          <div className="mx-auto max-w-[300px]">
            <DotMap
              bounds={JAPAN_BOUNDS}
              step={0.42}
              dotSize={0.13}
              pins={japanRegions.map(toPin)}
              selected={open?.id ?? null}
              onSelect={select}
              label="Map of Japan with pins for Kanto, Johto, Hoenn, Sinnoh, Hisui and Kitakami"
            />
          </div>
        </motion.section>
      </div>

      <section aria-labelledby="region-list" className="mt-10">
        <div className="mb-4">
          <span className="eyebrow eyebrow-small">Every region</span>
          <h2 id="region-list" className="mt-[5px] text-[20px] font-bold tracking-[-0.5px] text-ink-strong">
            From Kanto to Gen X
          </h2>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {REGIONS_DATA.map((r, i) => (
            <RegionCard key={r.id} region={r} index={i} onOpen={(origin) => setOpen({ id: r.id, origin })} />
          ))}
        </ul>
      </section>

      <SourceNote>
        Real-world inspirations, games and professors are compiled from{" "}
        <a
          className="underline underline-offset-2"
          href="https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_world_in_relation_to_the_real_world"
          target="_blank"
          rel="noreferrer"
        >
          Bulbapedia
        </a>{" "}
        and official announcements; location lists load live from{" "}
        <a className="underline underline-offset-2" href="https://pokeapi.co/docs/v2#regions" target="_blank" rel="noreferrer">
          PokéAPI
        </a>
        . The map is a simplified sketch to show where each place is, not an official game map. Pokémon Winds &amp; Waves
        details are early and may change.
      </SourceNote>

      <RegionPanel region={region} onClose={close} onOpenPokemon={onOpenPokemon} onUseScene={onUseScene} />
    </main>
  );
}

function RegionCard({ region, index, onOpen }: { region: Region; index: number; onOpen: (origin: HTMLElement) => void }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: (index % 3) * 0.07, type: "spring", stiffness: 360, damping: 28 }}
    >
      <motion.button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        whileHover={{ y: -5 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        className="group flex h-full w-full flex-col overflow-hidden rounded-[14px] border border-line bg-white text-left transition-shadow hover:shadow-[0_12px_26px_#27324414]"
      >
        <span className="relative block aspect-[16/7] overflow-hidden" style={{ background: `${region.accent}22` }}>
          {region.scene ? (
            <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-110">
              <SceneArt scene={region.scene} animated={false} />
            </span>
          ) : (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <span className="orbit-spin absolute h-28 w-28 rounded-full border border-white" />
              <span className="twinkle text-[30px] text-white">✦</span>
            </span>
          )}
          <span className="absolute left-3 top-3 rounded-[5px] bg-white/90 px-2 py-[3px] text-[10px] font-semibold text-[#6f7c8a] backdrop-blur-sm">
            {KIND_LABEL[region.kind]}
          </span>
          <span className="absolute bottom-0 right-3 flex translate-y-[38%]">
            {region.starters.map((id, i) => (
              <span
                key={id}
                className="-ml-2 grid h-12 w-12 place-items-center rounded-full border-[3px] border-white bg-[#f3f6f5] transition-transform duration-300 group-hover:-translate-y-1.5"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <Artwork id={id} alt="" className="h-10 w-10" />
              </span>
            ))}
          </span>
        </span>
        <span className="flex flex-1 flex-col px-4 pb-4 pt-3">
          <span className="text-[10px] font-semibold uppercase tracking-[1.5px]" style={{ color: region.accent }}>
            {region.generation}
          </span>
          <span className="mt-1 flex items-center justify-between gap-2">
            <strong className="text-[17px] font-bold tracking-[-0.4px] text-ink-strong">{region.name}</strong>
            <ArrowUpRight
              size={17}
              aria-hidden="true"
              className="shrink-0 text-[#b2bac5] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral"
            />
          </span>
          <span className="mt-1 text-[12px] text-[#6f7c8a]">Based on {region.basedOn}</span>
          <span className="mt-2 line-clamp-2 text-[12px] leading-[1.6] text-[#96a0ae]">{region.blurb}</span>
          <span className="mt-auto pt-3 text-[11px] font-semibold text-[#8895a4]">
            {region.games.length} {region.games.length === 1 ? "game" : "games"}, first in {region.games[0].year}
          </span>
        </span>
      </motion.button>
    </motion.li>
  );
}
