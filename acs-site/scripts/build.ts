/**
 * Static build. Renders every page to dist/ as plain HTML, so product text is
 * in the server response and never depends on JavaScript.
 */
import { build as esbuild } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSite } from '../src/build/site';
import { vercelConfigText } from '../src/build/host';
import { bundleProblems } from '../src/build/client-bundle';
import { toClientCatalog } from '../src/data/client-catalog';
import { isIndexable, statusConfig } from '../src/config/status';
import { evidenceApprovals, evidenceDrafts, evidenceGaps, evidenceLog, evidenceProblems, evidenceRecords } from '../src/data/evidence';
import { draftBlockers } from '../src/rules/evidence';
import { featureOverrides, productImages, productNotes, products, sourceProducts } from '../src/data/catalog';
import { launchReadiness } from '../src/build/launch';
import { planCounts, planProblems, redirectPlan } from '../src/build/redirects';
import { imageProblems } from '../src/rules/images';
import { noteAllowed, noteProblems } from '../src/rules/notes';
import { overrideProblems } from '../src/rules/overrides';
import { scopeProblems } from '../src/rules/scope';
import versions from '../src/data/page-versions.json';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// The slice build writes beside dist/, never into it (scripts/build-slice.ts).
const slice = typeof (globalThis as { __ACS_SLICE__?: string }).__ACS_SLICE__ === 'string' ? (globalThis as { __ACS_SLICE__?: string }).__ACS_SLICE__! : '';
const dist = join(root, slice ? 'dist-slice' : 'dist');
const asOf = new Date().toISOString().slice(0, 10);

const overrideIssues = overrideProblems(featureOverrides);
if (overrideIssues.length) throw new Error(`catalogue overrides are wrong: ${overrideIssues.join('; ')}`);
const noteIssues = noteProblems(productNotes);
if (noteIssues.length) throw new Error(`product notes are wrong: ${noteIssues.join('; ')}`);
const imageDir = join(root, 'src/assets/products');
const imageFiles = existsSync(imageDir) ? readdirSync(imageDir) : [];
const imageIssues = imageProblems(productImages, products.map((p) => p.id), imageFiles);
if (imageIssues.length) throw new Error(`product images are wrong: ${imageIssues.join('; ')}`);
if (evidenceProblems.length) throw new Error(`evidence approvals are wrong: ${evidenceProblems.join('; ')}`);
const site = renderSite(statusConfig, evidenceRecords, asOf, versions);

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets'), { recursive: true });
for (const [file, content] of site.files) {
  const target = join(dist, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

cpSync(join(root, 'src/styles/site.css'), join(dist, 'assets/site.css'));
// Only the pictures the manifest names are shipped; a stray file in the folder is not.
for (const image of productImages) {
  mkdirSync(join(dist, 'assets/products'), { recursive: true });
  cpSync(join(imageDir, image.file), join(dist, 'assets/products', image.file));
}
// A catalogue line may not speak of price, stock, delivery, warranty or rank.
const scopeIssues = scopeProblems(products.flatMap((p) => p.features.map((text) => ({ where: p.id, text }))));
if (scopeIssues.length) throw new Error(`a catalogue line is out of scope: ${scopeIssues.join('; ')}`);
const planIssues = planProblems(redirectPlan, site.pages.map((p) => p.route));
if (planIssues.length) throw new Error(`redirect plan is wrong: ${planIssues.join('; ')}`);
const bundled = await esbuild({
  entryPoints: [join(root, 'src/client/main.ts')],
  absWorkingDir: root,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  metafile: true,
  // Thai text stays readable in the file, so the check below can see it.
  charset: 'utf8',
  // The browser gets eight fields per product as a constant. It imports no data file.
  define: { __ACS_SLICE__: JSON.stringify(slice), __ACS_CATALOG__: JSON.stringify(toClientCatalog(products)) },
  outfile: join(dist, 'assets/app.js'),
  logLevel: 'warning',
});
// app.js is published, and no page check reads it. Refuse a bundle that carries a
// module it should not, an internal field name, or any text that is not for publication.
const bundleIssues = bundleProblems({
  modules: Object.keys(bundled.metafile.inputs),
  text: readFileSync(join(dist, 'assets/app.js'), 'utf8'),
  intended: toClientCatalog(products).flatMap((p) => Object.values(p)).join('\n'),
  forbidden: [
    ...sourceProducts.flatMap((p) => [...p.features, p.acsUrl ?? '', p.url, p.referenceLabel]),
    ...products.flatMap((p) => p.features),
    ...productNotes.flatMap((n) => [n.text, n.statedBy, n.basis]),
    ...featureOverrides.flatMap((o) => [o.from, o.to, o.reason, o.decidedBy]),
    ...evidenceApprovals.flatMap((a) => [a.approvedBy, a.statement ?? '']),
    ...evidenceDrafts.flatMap((d) => [d.quote, d.sourceUrl]),
  ],
});
if (bundleIssues.length) throw new Error(`the browser bundle is not fit to publish: ${bundleIssues.join('; ')}`);

// The build says exactly which figures it held back, and which pages it opened to crawlers.
const report = {
  builtOn: asOf,
  slice: slice || null,
  enquiryEnvironment: statusConfig.enquiryEnvironment ?? null,
  system: statusConfig.system,
  indexable: isIndexable(),
  routes: site.pages.map((p) => p.route),
  indexableRoutes: site.pages.filter((p) => p.indexable).map((p) => p.route),
  activeEvidenceRecords: evidenceRecords.filter((r) => r.status === 'active').length,
  omittedFigures: site.omittedFigures,
  shownFigures: site.shownFigures,
  // Drafts wait for a named person other than their author. `blockedBy` is empty when only that is missing.
  evidenceDrafts: evidenceRecords.filter((r) => r.status === 'draft').map((r) => ({ id: r.id, productId: r.subject.productId, feature: r.subject.feature, source: r.sourceUrl, blockedBy: draftBlockers(r).map((c) => c.name) })),
  figuresWithNoDraft: evidenceGaps,
  // Lines shown differently from the catalogue snapshot, each by a recorded Owner decision.
  catalogueOverrides: featureOverrides,
  // Owner statements about a product. `shown` is false while a figure in the note lacks approved evidence.
  productNotes: productNotes.map((n) => ({ ...n, shown: products.some((p) => p.id === n.productId) && noteAllowed(n, evidenceRecords, asOf) })),
  evidenceDecisions: evidenceLog.entries().map((e) => ({ at: e.at, recordId: e.recordId, action: e.action, actor: e.actor })),
  // Addresses that moved. Whichever host serves dist/ has to answer each with a 301.
  redirects: site.redirects,
  // Where each launch condition stands, and the plan for the old site's dead addresses.
  launch: launchReadiness(statusConfig),
  // Counts only: the rows are old addresses, kept in src/data/redirect-plan.json and not shipped.
  redirectPlan: { counts: planCounts(redirectPlan) },
};
// The report is about the build, not part of the site: it names evidence, approvers
// and plans. It is written beside the test evidence and never into the published folder.
mkdirSync(join(root, 'test-results'), { recursive: true });
writeFileSync(join(root, 'test-results', slice ? 'build-report.slice.json' : 'build-report.json'), JSON.stringify(report, null, 2) + '\n');
// The host's instructions are written beside the source, not into dist/: Vercel reads
// vercel.json from the project root. The slice is a test build and has none.
if (!slice) writeFileSync(join(root, 'vercel.json'), vercelConfigText());

console.log(
  `built ${site.pages.length} pages · system=${statusConfig.system} · indexable=${report.indexableRoutes.length} · figures shown=${site.shownFigures.length} · held back=${site.omittedFigures.length}`,
);
