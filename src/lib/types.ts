export const TYPE_NAMES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type TypeName = (typeof TYPE_NAMES)[number];

export type Category = "standard" | "legendary" | "mythical";

export interface IndexEntry {
  id: number;
  slug: string;
  name: string;
  types: TypeName[];
  gen: number;
  category: Category;
}

export interface TeamMember {
  id: number;
  name: string;
  types: TypeName[];
}

export type SceneId =
  | "forest"
  | "beach"
  | "cave"
  | "arena"
  | "kanto"
  | "johto"
  | "hoenn"
  | "sinnoh"
  | "unova"
  | "kalos"
  | "alola"
  | "galar"
  | "paldea";

/** Soft type colours, matching the PokéTeam reference palette. */
export const TYPE_COLORS: Record<TypeName, string> = {
  normal: "#a5a49a",
  fire: "#ef9667",
  water: "#75a7dc",
  electric: "#dbbd50",
  grass: "#6caa75",
  ice: "#7fbfc3",
  fighting: "#c47d74",
  poison: "#a879bb",
  ground: "#c8a275",
  flying: "#a0a5d5",
  psychic: "#d88aa7",
  bug: "#9eaf66",
  rock: "#b3a271",
  ghost: "#9284b5",
  dragon: "#8b86c9",
  dark: "#807c8c",
  steel: "#8da5af",
  fairy: "#d4a0bf",
};

/** Type colour darkened enough to read as text on a light tint. */
export function typeInk(type: TypeName) {
  return `color-mix(in srgb, ${TYPE_COLORS[type]} 72%, #273244)`;
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** Navy text on light type colours, cream text on dark ones. */
export function typeTextColor(type: TypeName) {
  return luminance(TYPE_COLORS[type]) > 0.3 ? "#1B2A4E" : "#FFFAF0";
}

export function typeLabel(type: TypeName) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export const REGIONS: Record<number, string> = {
  1: "Kanto",
  2: "Johto",
  3: "Hoenn",
  4: "Sinnoh",
  5: "Unova",
  6: "Kalos",
  7: "Alola",
  8: "Galar",
  9: "Paldea",
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export function romanGen(gen: number) {
  return ROMAN[gen] ?? String(gen);
}
