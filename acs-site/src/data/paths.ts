/**
 * Where a product or a category lives. Kept apart from the catalogue so the
 * browser bundle can build a link without importing the catalogue's data.
 */
export function productPath(id: string): string {
  return `/products/${id}/`;
}

/**
 * Category pages (decision D-09, Owner, 2026-11-13). They sit outside
 * `/products/` because two catalogue entries are named `labels` and `rfid`,
 * the same as their categories.
 */
export function categoryPath(id: string): string {
  return `/categories/${id}/`;
}
