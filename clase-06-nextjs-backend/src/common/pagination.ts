export interface Page<T> {
  items: T[];
  /** Send it as `cursor` to get the next page; `null` on the last one. */
  nextCursor: string | null;
}

/** Takes up to `limit + 1` documents: the extra one means there is another page. */
export function paginate<T extends { id?: string }>(
  found: T[],
  limit: number,
): Page<T> {
  const items = found.slice(0, limit);
  const hasMore = found.length > limit;
  return { items, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
}
