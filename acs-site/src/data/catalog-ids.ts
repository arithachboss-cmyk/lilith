/**
 * The ids of the 14 catalogue entries and the 6 categories, and nothing else.
 *
 * Code that also runs in the browser (the basket, the enquiry rules) needs to
 * know which ids exist, but must not import the catalogue: that would put
 * every detail line, override and note into the published script. The lists
 * are written out here, and `tests/unit/catalog.test.ts` fails if they ever
 * differ from the snapshot.
 */
export const PRODUCT_IDS = [
  '1950g', 'te200', 'zt411', 'tc22', 'm510', 'ds3600', 'rfid', 'labels',
  'wax-ribbons', 'wax-resin-ribbons', 'resin-ribbons', '1960g', 'zd421', 'ds2208',
] as const;

export const CATEGORY_IDS = ['printers', 'scanners', 'labels', 'ribbons', 'rfid', 'mobile'] as const;
