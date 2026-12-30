/**
 * Stale-while-revalidate: show what we saw last time at once, then refresh it.
 * Kept in memory only, so a page reload clears it. Keys include the user's id.
 */
const cache = new Map<string, unknown>();

export const readCache = <T>(key: string) => cache.get(key) as T | undefined;
export const writeCache = (key: string, value: unknown) => void cache.set(key, value);
