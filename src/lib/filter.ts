import { searchKey } from "./names";
import type { Category, IndexEntry, TypeName } from "./types";

export interface Filters {
  query: string;
  types: TypeName[];
  gens: number[];
  category: "all" | Category;
}

export const EMPTY_FILTERS: Filters = { query: "", types: [], gens: [], category: "all" };

/** "25", "#0025", "#25", "No. 25" -> 25 */
export function parseDexQuery(query: string): number | null {
  const match = query.trim().match(/^(?:#|no\.?\s*)?0*(\d{1,5})$/i);
  if (!match) return null;
  const id = Number(match[1]);
  return id > 0 ? id : null;
}

export function hasActiveFilters(filters: Filters) {
  return (
    filters.query.trim() !== "" || filters.types.length > 0 || filters.gens.length > 0 || filters.category !== "all"
  );
}

export function applyFilters(entries: IndexEntry[], filters: Filters): IndexEntry[] {
  const query = filters.query.trim();
  const dexId = parseDexQuery(query);
  const key = searchKey(query);
  const types = new Set(filters.types);
  const gens = new Set(filters.gens);

  return entries.filter((entry) => {
    if (query) {
      if (dexId !== null) {
        if (entry.id !== dexId) return false;
      } else if (!searchKey(entry.name).includes(key) && !searchKey(entry.slug).includes(key)) {
        return false;
      }
    }
    // Several types inside one group widen the result (any of them)...
    if (types.size > 0 && !entry.types.some((t) => types.has(t))) return false;
    if (gens.size > 0 && !gens.has(entry.gen)) return false;
    // ...while different groups narrow it (all groups must match).
    if (filters.category !== "all" && entry.category !== filters.category) return false;
    return true;
  });
}
