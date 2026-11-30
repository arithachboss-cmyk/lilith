// Checks a running copy of the site at a real address: the preview server, or a
// deployment on the production host once the Owner has approved one.
//
//   node tests/host/check.mjs http://127.0.0.1:4173
//   node tests/host/check.mjs https://<deployment>.vercel.app
//
// It only reads. It sends GET requests, posts nothing and changes nothing.
// What it cannot tell you: whether the host is fast, or how it behaves under load.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!/^https?:\/\/[^/]+$/.test(base)) {
  console.error('usage: node tests/host/check.mjs <origin, e.g. https://example.vercel.app>');
  process.exit(2);
}

const report = JSON.parse(readFileSync(join(root, 'test-results', 'build-report.json'), 'utf8'));
const hostConfig = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
const expectedHeaders = hostConfig.headers.flatMap((rule) => rule.headers);
const ROUTES = report.routes;

const checks = [];
const check = (id, name, pass, detail = '') => {
  checks.push({ id, name, pass: Boolean(pass), detail: String(detail) });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}  ${name}${pass || !detail ? '' : `  — ${detail}`}`);
};
const get = (path) => fetch(base + path, { redirect: 'manual' });
const moved = (status) => status === 301 || status === 308;
const target = (r) => {
  const location = r.headers.get('location') ?? '';
  return location.startsWith(base) ? location.slice(base.length) : location;
};

let stopped = '';
try {
  const home = await get('/');
  if (home.status === 401 || home.status === 403) {
    // A host can put its own sign-in in front of a preview. Nothing below would mean anything.
    stopped = `the host answered ${home.status} for /: it is asking for a sign-in before showing the site`;
    check('H00', 'the site can be read without signing in to the host', false, stopped);
  } else {
    /* ---------- every page answers at its one address ---------- */
    const bad = [];
    for (const route of ROUTES) {
      const r = await get(route);
      const type = r.headers.get('content-type') ?? '';
      if (r.status !== 200 || !type.startsWith('text/html')) bad.push(`${route} → ${r.status} ${type}`);
    }
    check('H01', `all ${ROUTES.length} pages answer 200 as HTML`, bad.length === 0, bad.join(' | '));

    const noSlash = [];
    const secondAddress = [];
    for (const route of ROUTES.filter((r) => r !== '/')) {
      const bare = await get(route.replace(/\/$/, ''));
      if (!(moved(bare.status) && target(bare) === route)) noSlash.push(`${route.replace(/\/$/, '')} → ${bare.status} ${target(bare)}`);
      for (const form of [`${route}index.html`, `${route.replace(/\/$/, '')}.html`]) {
        const r = await get(form);
        if (r.status === 200) secondAddress.push(`${form} → 200`);
      }
    }
    check('H02', 'a page asked for without its slash is sent to the address with it, in one hop', noSlash.length === 0, noSlash.slice(0, 6).join(' | '));
    check('H03', 'no page answers 200 at a second address (index.html or .html)', secondAddress.length === 0, secondAddress.slice(0, 6).join(' | '));

    const missing = await get('/products/does-not-exist/');
    const missingBody = await missing.text();
    check('H04', 'an unknown address answers 404 with the site\'s own page', missing.status === 404 && missingBody.includes('data-system-status'), `status ${missing.status}`);

    /* ---------- moved addresses ---------- */
    const wrongMoves = [];
    for (const { source, destination, statusCode } of hostConfig.redirects) {
      const r = await get(source);
      if (!(r.status === statusCode && target(r) === destination)) wrongMoves.push(`${source} → ${r.status} ${target(r)}`);
    }
    check('H05', `the ${hostConfig.redirects.length} listed redirects answer ${hostConfig.redirects[0]?.statusCode ?? 301} to their target in one hop`, wrongMoves.length === 0, wrongMoves.join(' | '));

    /* ---------- headers ---------- */
    const wrongHeaders = [];
    for (const path of ['/', '/products/1950g/', '/assets/site.css', '/assets/app.js', '/robots.txt', '/no-such-page/']) {
      const r = await get(path);
      for (const { key, value } of expectedHeaders) {
        if (r.headers.get(key) !== value) wrongHeaders.push(`${path} ${key}=${r.headers.get(key)}`);
      }
    }
    check('H06', `the ${expectedHeaders.length} headers in vercel.json are on pages, assets and the 404`, wrongHeaders.length === 0, wrongHeaders.slice(0, 6).join(' | '));

    /* ---------- closed to crawlers until live ---------- */
    const robots = await (await get('/robots.txt')).text();
    const sitemap = await get('/sitemap.xml');
    const homeHtml = await (await get('/')).text();
    if (report.indexable) {
      check('H07', 'a live build is open to crawlers and serves its sitemap', !/Disallow: \/\s*$/m.test(robots) && sitemap.status === 200, `sitemap ${sitemap.status}`);
    } else {
      const closed = /Disallow: \/\s*$/m.test(robots) && sitemap.status === 404 && /<meta name="robots" content="noindex,nofollow">/.test(homeHtml);
      check('H07', 'a build that is not live is closed to crawlers: robots.txt, no sitemap, noindex on the page', closed, `sitemap ${sitemap.status}`);
    }
    check('H08', `the page says the system is "${report.system}"`, homeHtml.includes(`data-system-status="${report.system}"`));

    /* ---------- nothing internal is served ---------- */
    const served = [];
    for (const path of ['/build-report.json', '/vercel.json', '/package.json', '/package-lock.json', '/README.md', '/QA.md', '/src/data/evidence.ts', '/src/data/evidence-approvals.json', '/test-results/summary.json', '/scripts/build.ts', '/.git/HEAD', '/.env', '/assets/app.js.map']) {
      const r = await get(path);
      if (r.status === 200) served.push(path);
    }
    check('H09', 'no source, report, configuration or secret file is served', served.length === 0, served.join(' | '));

    // The shipped build names no enquiry endpoint, and this increment deploys none.
    const api = await get('/api/enquiries');
    check('H10', 'there is no enquiry endpoint on this build', api.status === 404, `status ${api.status}`);
  }
} catch (error) {
  check('H00', 'the host check ran to the end', false, error?.stack ?? String(error));
}

const failed = checks.filter((c) => !c.pass);
mkdirSync(join(root, 'test-results'), { recursive: true });
writeFileSync(join(root, 'test-results', 'host-check.json'), JSON.stringify({
  ranAt: new Date().toISOString(),
  base,
  kind: /127\.0\.0\.1|localhost/.test(base) ? 'local preview server — says nothing about the production host' : 'deployed address',
  stopped,
  passed: checks.length - failed.length,
  failed: failed.length,
  checks,
}, null, 2) + '\n');
console.log(`\n${checks.length - failed.length}/${checks.length} host checks passed against ${base}`);
process.exit(failed.length ? 1 : 0);
