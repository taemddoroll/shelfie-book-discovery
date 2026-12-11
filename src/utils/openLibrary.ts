import {OPEN_LIBRARY_COVERS_URL} from '../services/apiConfig';

/** "/works/OL45804W" -> "OL45804W"; already-bare ids pass through unchanged. */
export function workKeyToId(key: string): string {
  const parts = key.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

export function coverImageUrl(coverId: number | undefined, size: 'S' | 'M' | 'L' = 'M'): string | null {
  if (!coverId) {
    return null;
  }
  return `${OPEN_LIBRARY_COVERS_URL}/b/id/${coverId}-${size}.jpg`;
}

/**
 * Merges a freshly-fetched page into an existing list without duplicating
 * entries — required by the infinite-scroll twist, and also what guards
 * against Open Library occasionally repeating an item across page
 * boundaries.
 */
export function mergeUniqueById<T extends {id: string}>(existing: T[], incoming: T[]): T[] {
  const seen = new Set(existing.map(item => item.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}
