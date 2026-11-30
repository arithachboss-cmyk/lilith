import type { Product } from './catalog';

/**
 * The part of the catalogue the browser is given: what the search box matches
 * on and what the basket prints. Nothing else leaves the build.
 *
 * The browser bundle used to import the whole catalogue, which carried the
 * detail lines (shown or not), the overrides, the notes and who stated them.
 * A reviewer found them in the published file on 30 Nov 2026. The bundle now
 * receives this list as a constant and imports no data file at all;
 * `src/build/client-bundle.ts` refuses a bundle that does.
 */
export const CLIENT_FIELDS = ['id', 'brand', 'name', 'category', 'thaiTitle', 'thaiDescription', 'tag', 'keywords'] as const;

export type ClientProduct = Pick<Product, (typeof CLIENT_FIELDS)[number]>;

export function toClientCatalog(list: readonly Product[]): ClientProduct[] {
  return list.map((product) => {
    const out: Record<string, unknown> = {};
    for (const field of CLIENT_FIELDS) out[field] = product[field];
    return out as ClientProduct;
  });
}
