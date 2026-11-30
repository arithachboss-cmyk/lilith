/**
 * What may be inside the file the browser downloads.
 *
 * `app.js` is published like any page, but no page check reads it: the claim
 * scanner and the figure gate look at HTML. So the bundle has its own rule,
 * applied by the build and again by an end-to-end check on the served file.
 */

/** The only source files the browser bundle may be made from. No data file is among them. */
export const CLIENT_MODULES: readonly string[] = [
  'src/client/main.ts',
  'src/config/site.ts',
  'src/config/status.ts',
  'src/data/basket.ts',
  'src/data/catalog-ids.ts',
  'src/data/enquiry-backend.ts',
  'src/data/http-backend.ts',
  'src/data/paths.ts',
  'src/data/store.ts',
  'src/rules/enquiry.ts',
  'src/rules/search.ts',
];

/** Field names that exist only in internal records. */
export const INTERNAL_MARKERS: readonly string[] = [
  'statedBy', 'statedOn', 'decidedBy', 'decidedOn', 'approvedBy', 'approvedOn',
  '_rule', '_source', '_fetched', '_note', 'acsUrl', 'referenceLabel', 'sourceUrl',
];

export interface BundleInputs {
  /** Paths of the modules bundled, relative to the project root. */
  modules: readonly string[];
  /** The text of the bundle. */
  text: string;
  /** Text that must never be in it: detail lines, names of people, reasons, notes. */
  forbidden: readonly string[];
  /**
   * The text the bundle is meant to carry (the cut-down catalogue). A forbidden
   * phrase that is only a part of this is not a leak: a short detail line can
   * be a substring of a product's own public description.
   */
  intended: string;
}

export function bundleProblems({ modules, text, forbidden, intended }: BundleInputs): string[] {
  const problems: string[] = [];
  const allowed = new Set(CLIENT_MODULES);
  for (const module of modules) {
    // esbuild lists each build-time constant as an input of its own.
    if (module.startsWith('<define:')) continue;
    if (!allowed.has(module)) problems.push(`${module} is bundled for the browser but is not on the list of client modules`);
  }
  for (const marker of INTERNAL_MARKERS) {
    if (text.includes(marker)) problems.push(`the bundle contains the internal field name "${marker}"`);
  }
  for (const phrase of forbidden) {
    if (phrase.trim().length >= 4 && text.includes(phrase) && !intended.includes(phrase)) problems.push(`the bundle contains internal text: "${phrase.slice(0, 60)}"`);
  }
  return problems;
}
