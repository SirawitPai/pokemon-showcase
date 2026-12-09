import { getJSON, idFromUrl, type NamedRef } from "./api";
import { formatSpeciesName } from "./names";
import { TYPE_NAMES, type Category, type IndexEntry, type TypeName } from "./types";

/*
 * The lightweight index is built from 1 + (generations) + 18 list requests
 * instead of one request per species. /generation gives every species with
 * its generation, /type gives every default form with its type slots.
 *
 * The Legendary and Mythical flags only live on /pokemon-species/{id}, so the
 * index starts from the lists below (taken from PokéAPI's is_legendary and
 * is_mythical flags) and the app corrects an entry whenever a species record
 * it downloads for the detail panel disagrees.
 */
const LEGENDARY = new Set([
  144, 145, 146, 150, 243, 244, 245, 249, 250, 377, 378, 379, 380, 381, 382, 383, 384, 480, 481, 482, 483,
  484, 485, 486, 487, 488, 638, 639, 640, 641, 642, 643, 644, 645, 646, 716, 717, 718, 772, 773, 785, 786,
  787, 788, 789, 790, 791, 792, 800, 888, 889, 890, 891, 892, 894, 895, 896, 897, 898, 905, 1001, 1002, 1003,
  1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024,
]);

const MYTHICAL = new Set([
  151, 251, 385, 386, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721, 801, 802, 807, 808, 809,
  893, 1025,
]);

export function defaultCategory(id: number): Category {
  if (MYTHICAL.has(id)) return "mythical";
  if (LEGENDARY.has(id)) return "legendary";
  return "standard";
}

interface GenerationList {
  results: NamedRef[];
}
interface GenerationData {
  id: number;
  pokemon_species: NamedRef[];
}
interface TypeData {
  pokemon: { slot: number; pokemon: NamedRef }[];
}

export async function buildIndex(onProgress?: (done: number, total: number) => void): Promise<IndexEntry[]> {
  const list = await getJSON<GenerationList>("/generation?limit=100");
  const total = 1 + list.results.length + TYPE_NAMES.length;
  let done = 1;
  onProgress?.(done, total);
  const tick = () => onProgress?.(++done, total);

  const [generations, types] = await Promise.all([
    Promise.all(
      list.results.map((ref) =>
        getJSON<GenerationData>(ref.url).then((data) => {
          tick();
          return data;
        }),
      ),
    ),
    Promise.all(
      TYPE_NAMES.map((type) =>
        getJSON<TypeData>(`/type/${type}`).then((data) => {
          tick();
          return [type, data] as const;
        }),
      ),
    ),
  ]);

  const slots = new Map<number, { slot: number; type: TypeName }[]>();
  for (const [type, data] of types) {
    for (const entry of data.pokemon) {
      const id = idFromUrl(entry.pokemon.url);
      if (id >= 10000) continue; // alternate forms (megas, regional forms...) share a species
      const list = slots.get(id) ?? [];
      list.push({ slot: entry.slot, type });
      slots.set(id, list);
    }
  }

  const entries: IndexEntry[] = [];
  for (const generation of generations) {
    for (const species of generation.pokemon_species) {
      const id = idFromUrl(species.url);
      const typeSlots = (slots.get(id) ?? []).sort((a, b) => a.slot - b.slot);
      entries.push({
        id,
        slug: species.name,
        name: formatSpeciesName(species.name),
        gen: generation.id,
        types: typeSlots.map((s) => s.type),
        category: defaultCategory(id),
      });
    }
  }
  return entries.sort((a, b) => a.id - b.id);
}

const INDEX_KEY = "pokemon-showcase:index:v1";
const INDEX_MAX_AGE = 1000 * 60 * 60 * 24 * 14;

export function loadCachedIndex(): IndexEntry[] | null {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: number; entries?: IndexEntry[] };
    if (!parsed.savedAt || Date.now() - parsed.savedAt > INDEX_MAX_AGE) return null;
    if (!Array.isArray(parsed.entries) || parsed.entries.length === 0) return null;
    return parsed.entries;
  } catch {
    return null;
  }
}

export function saveCachedIndex(entries: IndexEntry[]) {
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify({ savedAt: Date.now(), entries }));
  } catch {
    // Storage full or blocked: the index simply gets rebuilt next visit.
  }
}
