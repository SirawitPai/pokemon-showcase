export const API_BASE = "https://pokeapi.co/api/v2";

const SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export const artworkUrl = (id: number) => `${SPRITE_BASE}/other/official-artwork/${id}.png`;
export const spriteUrl = (id: number) => `${SPRITE_BASE}/${id}.png`;

export interface NamedRef {
  name: string;
  url: string;
}

/**
 * Every request goes through this cache, so a Pokémon opened twice (or an
 * evolution chain shared by three species) is only downloaded once.
 * Failed requests are dropped from the cache so "Try Again" really retries.
 */
const cache = new Map<string, Promise<unknown>>();

export function getJSON<T>(pathOrUrl: string): Promise<T> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${API_BASE}${pathOrUrl}`;
  let request = cache.get(url);
  if (!request) {
    request = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`PokéAPI answered ${response.status} for ${url}`);
      return response.json();
    });
    request.catch(() => cache.delete(url));
    cache.set(url, request);
  }
  return request as Promise<T>;
}

export function idFromUrl(url: string): number {
  const parts = url.split("/").filter(Boolean);
  return Number(parts[parts.length - 1]);
}
