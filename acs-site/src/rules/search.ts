import type { Product } from '../data/catalog';

/** The fields a search reads. The browser holds only these (data/client-catalog.ts). */
export type Searchable = Pick<Product, 'id' | 'brand' | 'name' | 'category' | 'thaiTitle' | 'thaiDescription' | 'tag' | 'keywords'>;

/** Lower-cases and removes spaces, hyphens and slashes so "TE 200" finds TE200. */
export function normaliseQuery(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/[\s\-_/]+/g, '');
}

export function searchHaystack(product: Searchable): string {
  return normaliseQuery(
    [product.id, product.brand, product.name, product.thaiTitle, product.thaiDescription, product.tag, product.keywords].join(' '),
  );
}

export function matchesQuery(product: Searchable, query: string): boolean {
  const q = normaliseQuery(query);
  return q === '' || searchHaystack(product).includes(q);
}

export function filterProducts<T extends Searchable>(
  all: readonly T[],
  opts: { query?: string; category?: string },
): T[] {
  return all.filter(
    (p) => (!opts.category || opts.category === 'all' || p.category === opts.category) && matchesQuery(p, opts.query ?? ''),
  );
}
