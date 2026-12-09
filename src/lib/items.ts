import { getJSON, idFromUrl, type NamedRef } from "./api";
import { formatSpeciesName, titleCase } from "./names";

const ITEM_SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items";
export const itemSpriteUrl = (slug: string) => `${ITEM_SPRITE_BASE}/${slug}.png`;

/**
 * PokéAPI sorts items into 54 categories. These groups put them in the order a
 * player thinks about them; any category not listed lands in "More".
 */
export interface ItemGroup {
  id: string;
  label: string;
  blurb: string;
  categories: string[];
}

export const ITEM_GROUPS: ItemGroup[] = [
  {
    id: "held",
    label: "Held items",
    blurb: "Give one to a Pokémon. It works on its own during battle.",
    categories: ["held-items", "choice", "type-enhancement", "plates", "species-specific", "bad-held-items", "jewels", "memories"],
  },
  {
    id: "medicine",
    label: "Medicine",
    blurb: "Restore HP and PP, cure status problems and revive fainted Pokémon.",
    categories: ["healing", "status-cures", "revival", "pp-recovery"],
  },
  {
    id: "berries",
    label: "Berries",
    blurb: "Natural snacks. Many work automatically when the holder needs them.",
    categories: ["medicine", "in-a-pinch", "picky-healing", "type-protection", "effort-drop", "baking-only", "other"],
  },
  {
    id: "battle",
    label: "Battle items",
    blurb: "One-use boosts you use from the Bag during a battle.",
    categories: ["stat-boosts", "flutes", "miracle-shooter"],
  },
  {
    id: "evolution",
    label: "Evolution",
    blurb: "Stones and special objects that make certain Pokémon evolve.",
    categories: ["evolution"],
  },
  {
    id: "training",
    label: "Training",
    blurb: "Vitamins, mints, candies and other ways to shape a Pokémon’s growth.",
    categories: ["vitamins", "effort-training", "training", "nature-mints", "species-candies", "tera-shard"],
  },
  {
    id: "forms",
    label: "Mega, Z & Dynamax",
    blurb: "Mega Stones, Z-Crystals and Dynamax items from Generations VI to VIII.",
    categories: ["mega-stones", "z-crystals", "dynamax-crystals"],
  },
  {
    id: "balls",
    label: "Poké Balls",
    blurb: "Every ball PokéAPI lists. The Poké Ball guide explains which one to use.",
    categories: ["standard-balls", "special-balls", "apricorn-balls"],
  },
  {
    id: "key",
    label: "Key items",
    blurb: "Story items, tools and passes you never lose.",
    categories: ["gameplay", "plot-advancement", "event-items", "data-cards"],
  },
  {
    id: "more",
    label: "Treasures & more",
    blurb: "Valuables to sell, fossils, picnic food, mail and other odds and ends.",
    categories: [
      "collectibles",
      "loot",
      "dex-completion",
      "spelunking",
      "mulch",
      "apricorn-box",
      "catching-bonus",
      "all-mail",
      "scarves",
      "curry-ingredients",
      "sandwich-ingredients",
      "picnic",
      "tm-materials",
    ],
  },
  {
    id: "machines",
    label: "TMs & HMs",
    blurb: "Machines that teach moves. Each one names the move it holds.",
    categories: ["all-machines"],
  },
];

export const ATTRIBUTE_LABELS: Record<string, string> = {
  countable: "Stackable",
  consumable: "Used up",
  "usable-overworld": "Use in field",
  "usable-in-battle": "Use in battle",
  holdable: "Holdable",
  "holdable-passive": "Works when held",
  "holdable-active": "Activates when held",
  underground: "Underground",
};

export interface ItemRef {
  id: number;
  slug: string;
}

export interface ItemDetail {
  id: number;
  slug: string;
  name: string;
  cost: number;
  category: string;
  effect: string;
  shortEffect: string;
  flavor: { text: string; version: string } | null;
  attributes: string[];
  sprite: string | null;
  flingPower: number | null;
  flingEffect: string | null;
  heldBy: { id: number; name: string; rarity: number }[];
}

interface ApiCategory {
  items: NamedRef[];
}
interface ApiItem {
  id: number;
  name: string;
  cost: number;
  fling_power: number | null;
  fling_effect: NamedRef | null;
  attributes: NamedRef[];
  category: NamedRef;
  effect_entries: { effect: string; short_effect: string; language: NamedRef }[];
  effect_chance?: number | null;
  flavor_text_entries: { text: string; language: NamedRef; version_group: NamedRef }[];
  names: { name: string; language: NamedRef }[];
  sprites: { default: string | null };
  held_by_pokemon: { pokemon: NamedRef; version_details: { rarity: number; version: NamedRef }[] }[];
}

const toRef = (r: NamedRef): ItemRef => ({ id: idFromUrl(r.url), slug: r.name });

/** All item slugs of a group, without downloading each item. */
export async function loadGroupRefs(group: ItemGroup): Promise<ItemRef[]> {
  const lists = await Promise.all(
    group.categories.map((slug) =>
      getJSON<ApiCategory>(`/item-category/${slug}`).then(
        (c) => c.items,
        () => [] as NamedRef[], // a missing category should not hide the rest
      ),
    ),
  );
  const seen = new Set<number>();
  const refs: ItemRef[] = [];
  for (const ref of lists.flat().map(toRef)) {
    if (seen.has(ref.id)) continue;
    seen.add(ref.id);
    refs.push(ref);
  }
  return refs.sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Every item name, for searching across all categories at once. */
export async function loadAllItemRefs(): Promise<ItemRef[]> {
  const list = await getJSON<{ results: NamedRef[] }>("/item?limit=3000");
  return list.results.map(toRef);
}

function clean(text: string) {
  return text.replace(/\f|­\n|\r|\n/g, " ").replace(/\s+/g, " ").trim();
}

const details = new Map<string, ItemDetail>();

/** Loads one item by PokéAPI id or slug. */
export async function loadItem(idOrSlug: number | string): Promise<ItemDetail> {
  const key = String(idOrSlug);
  const cached = details.get(key);
  if (cached) return cached;
  const item = await getJSON<ApiItem>(`/item/${idOrSlug}`);
  const english = item.effect_entries.find((e) => e.language.name === "en");
  const chance = (s: string) => s.replace(/\$effect_chance%?/g, `${item.effect_chance ?? ""}%`);
  const flavors = item.flavor_text_entries.filter((f) => f.language.name === "en");
  const flavor = flavors[flavors.length - 1];

  const heldBy = new Map<number, { id: number; name: string; rarity: number }>();
  for (const held of item.held_by_pokemon) {
    const pid = idFromUrl(held.pokemon.url);
    if (pid >= 10000) continue; // alternate forms have no species page of their own
    const rarity = Math.max(...held.version_details.map((v) => v.rarity), 0);
    const prev = heldBy.get(pid);
    if (!prev || prev.rarity < rarity) heldBy.set(pid, { id: pid, name: formatSpeciesName(held.pokemon.name), rarity });
  }

  const detail: ItemDetail = {
    id: item.id,
    slug: item.name,
    name: item.names.find((n) => n.language.name === "en")?.name ?? titleCase(item.name),
    cost: item.cost,
    category: item.category.name,
    effect: english ? clean(chance(english.effect)) : "",
    shortEffect: english ? clean(chance(english.short_effect)) : "",
    flavor: flavor ? { text: clean(flavor.text), version: titleCase(flavor.version_group.name) } : null,
    attributes: item.attributes.map((a) => a.name),
    sprite: item.sprites.default,
    flingPower: item.fling_power,
    flingEffect: item.fling_effect ? titleCase(item.fling_effect.name) : null,
    heldBy: [...heldBy.values()].sort((a, b) => b.rarity - a.rarity),
  };
  details.set(key, detail);
  return detail;
}

export function itemDisplayName(slug: string) {
  return titleCase(slug).replace(/\bTm\b/, "TM").replace(/\bHm\b/, "HM").replace(/\bPp\b/, "PP");
}

export function categoryLabel(slug: string) {
  return titleCase(slug).replace(/\bPp\b/, "PP");
}
