import { getJSON, idFromUrl, type NamedRef } from "./api";
import { titleCase } from "./names";
import { TYPE_NAMES, type TypeName } from "./types";

export const STAT_LABELS = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Special Attack",
  "special-defense": "Special Defense",
  speed: "Speed",
} as const;

export type StatKey = keyof typeof STAT_LABELS;
const STAT_ORDER = Object.keys(STAT_LABELS) as StatKey[];

export interface EvoNode {
  id: number;
  slug: string;
  condition: string | null;
  children: EvoNode[];
}

export interface PokemonDetail {
  id: number;
  name: string;
  genus: string;
  types: TypeName[];
  heightM: number;
  weightKg: number;
  abilities: { name: string; hidden: boolean }[];
  stats: { key: StatKey; label: string; value: number }[];
  artwork: string | null;
  sprite: string | null;
  isLegendary: boolean;
  isMythical: boolean;
  evolution: EvoNode | null;
}

interface ApiPokemon {
  id: number;
  height: number;
  weight: number;
  types: { slot: number; type: NamedRef }[];
  abilities: { ability: NamedRef; is_hidden: boolean; slot: number }[];
  stats: { base_stat: number; stat: NamedRef }[];
  sprites: {
    front_default: string | null;
    other?: { "official-artwork"?: { front_default: string | null } };
  };
}

interface ApiSpecies {
  names: { name: string; language: NamedRef }[];
  genera: { genus: string; language: NamedRef }[];
  is_legendary: boolean;
  is_mythical: boolean;
  evolution_chain: { url: string } | null;
}

interface ApiEvoDetail {
  min_level?: number | null;
  item?: NamedRef | null;
  held_item?: NamedRef | null;
  trigger?: NamedRef | null;
  min_happiness?: number | null;
  min_affection?: number | null;
  time_of_day?: string;
  known_move?: NamedRef | null;
  location?: NamedRef | null;
}

interface ApiChainLink {
  species: NamedRef;
  evolution_details: ApiEvoDetail[];
  evolves_to: ApiChainLink[];
}

function formatCondition(detail: ApiEvoDetail | undefined): string | null {
  if (!detail) return null;
  const time = detail.time_of_day ? `, ${detail.time_of_day}` : "";
  if (detail.min_level) return `Lv. ${detail.min_level}${time}`;
  if (detail.item) return titleCase(detail.item.name);
  if (detail.trigger?.name === "trade") return "Trade";
  if (detail.min_happiness) return `Friendship${time}`;
  if (detail.min_affection) return "Affection";
  if (detail.known_move) return `Knows ${titleCase(detail.known_move.name)}`;
  if (detail.location) return "Special place";
  if (detail.trigger) return titleCase(detail.trigger.name);
  return null;
}

function parseChain(link: ApiChainLink): EvoNode {
  return {
    id: idFromUrl(link.species.url),
    slug: link.species.name,
    condition: formatCondition(link.evolution_details[0]),
    children: link.evolves_to.map(parseChain),
  };
}

const details = new Map<number, PokemonDetail>();

export function cachedDetail(id: number) {
  return details.get(id) ?? null;
}

export async function loadDetail(id: number): Promise<PokemonDetail> {
  const cached = details.get(id);
  if (cached) return cached;

  const [pokemon, species] = await Promise.all([
    getJSON<ApiPokemon>(`/pokemon/${id}`),
    getJSON<ApiSpecies>(`/pokemon-species/${id}`),
  ]);
  const chain = species.evolution_chain
    ? await getJSON<{ chain: ApiChainLink }>(species.evolution_chain.url)
    : null;

  const english = <T extends { language: NamedRef }>(items: T[]) => items.find((i) => i.language.name === "en");
  const validTypes = new Set<string>(TYPE_NAMES);

  const detail: PokemonDetail = {
    id,
    name: english(species.names)?.name ?? titleCase(String(id)),
    genus: english(species.genera)?.genus ?? "",
    types: [...pokemon.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name)
      .filter((t): t is TypeName => validTypes.has(t)),
    heightM: pokemon.height / 10,
    weightKg: pokemon.weight / 10,
    abilities: [...pokemon.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map((a) => ({ name: titleCase(a.ability.name), hidden: a.is_hidden })),
    stats: STAT_ORDER.map((key) => ({
      key,
      label: STAT_LABELS[key],
      value: pokemon.stats.find((s) => s.stat.name === key)?.base_stat ?? 0,
    })),
    artwork: pokemon.sprites.other?.["official-artwork"]?.front_default ?? null,
    sprite: pokemon.sprites.front_default,
    isLegendary: species.is_legendary,
    isMythical: species.is_mythical,
    evolution: chain ? parseChain(chain.chain) : null,
  };
  details.set(id, detail);
  return detail;
}
