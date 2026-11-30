import { describe, expect, it } from 'vitest';
import { bundleProblems, CLIENT_MODULES, INTERNAL_MARKERS } from '../../src/build/client-bundle';
import { CATEGORY_IDS, PRODUCT_IDS } from '../../src/data/catalog-ids';
import { categories, products, sourceProducts } from '../../src/data/catalog';
import { CLIENT_FIELDS, toClientCatalog } from '../../src/data/client-catalog';

const clean = { modules: [...CLIENT_MODULES], text: 'const a=1;', forbidden: [], intended: '' };

describe('what the browser is given of the catalogue', () => {
  const client = toClientCatalog(products);

  it('is one entry per product with exactly the eight listed fields', () => {
    expect(client).toHaveLength(products.length);
    for (const entry of client) expect(Object.keys(entry).sort()).toEqual([...CLIENT_FIELDS].sort());
  });

  it('carries no detail line, link, evidence mark or override', () => {
    const text = JSON.stringify(client);
    for (const product of sourceProducts) {
      for (const line of product.features) {
        // A short line may sit inside a product's own public description; any other is a leak.
        const publicText = client.flatMap((p) => Object.values(p)).join('\n');
        if (!publicText.includes(line)) expect(text).not.toContain(line);
      }
      if (product.acsUrl) expect(text).not.toContain(product.acsUrl);
      expect(text).not.toContain(product.url);
    }
    for (const field of ['features', 'acsUrl', 'url', 'evidence', 'referenceLabel', 'image', 'kind']) {
      expect(text).not.toContain(`"${field}"`);
    }
  });

  it('does not carry the millimetre figure decision D-12 removed', () => {
    expect(JSON.stringify(client)).not.toContain('38.1');
  });
});

describe('the id lists shared with the browser', () => {
  it('name exactly the products in the snapshot, in order', () => {
    expect([...PRODUCT_IDS]).toEqual(sourceProducts.map((p) => p.id));
  });

  it('name exactly the categories in the snapshot, in order', () => {
    expect([...CATEGORY_IDS]).toEqual(categories.map((c) => c.id));
  });
});

describe('the rule for the browser bundle', () => {
  it('accepts a bundle made of the listed modules', () => {
    expect(bundleProblems(clean)).toEqual([]);
  });

  it('ignores the build-time constants esbuild lists as inputs', () => {
    expect(bundleProblems({ ...clean, modules: [...CLIENT_MODULES, '<define:__ACS_CATALOG__>'] })).toEqual([]);
  });

  it.each([
    'src/data/catalog.ts',
    'src/data/catalog.source.json',
    'src/data/catalog.overrides.json',
    'src/data/product-notes.json',
    'src/data/evidence.ts',
    'src/data/evidence-approvals.json',
    'src/server/enquiry-handler.ts',
    'src/build/redirects.ts',
  ])('refuses a bundle that includes %s', (module) => {
    expect(bundleProblems({ ...clean, modules: [...CLIENT_MODULES, module] })).toHaveLength(1);
  });

  it('lists no data file, server file or build file as a client module', () => {
    for (const module of CLIENT_MODULES) {
      expect(module).not.toMatch(/\.json$/);
      expect(module).not.toMatch(/^src\/(server|build|render)\//);
      expect(module).not.toMatch(/catalog\.ts$|evidence|notes|overrides/);
    }
  });

  it.each([...INTERNAL_MARKERS])('refuses a bundle containing the internal field name %s', (marker) => {
    expect(bundleProblems({ ...clean, text: `const x={${marker}:"y"};` })).toHaveLength(1);
  });

  it('refuses a bundle containing a name, a reason or a detail line', () => {
    const forbidden = ['Arithach Chartariyapong, CEO, Asian Coding Systems', 'รองรับฉลากกว้างสูงสุด 1.5 นิ้ว (38.1 มม.)'];
    for (const phrase of forbidden) {
      expect(bundleProblems({ ...clean, text: `x="${phrase}"`, forbidden })).toHaveLength(1);
    }
  });

  it('does not count a phrase that is part of the text the bundle is meant to carry', () => {
    const intended = 'เครื่องอ่านบาร์โค้ด 1D/2D สำหรับเคาน์เตอร์';
    expect(bundleProblems({ ...clean, text: `x="${intended}"`, forbidden: ['อ่านบาร์โค้ด 1D/2D'], intended })).toEqual([]);
  });

  it('still counts that phrase when the bundle carries it somewhere else too', () => {
    // Present in the bundle, absent from the intended text: a leak.
    expect(bundleProblems({ ...clean, text: 'x="อ่านบาร์โค้ด 1D/2D"', forbidden: ['อ่านบาร์โค้ด 1D/2D'], intended: 'อย่างอื่น' })).toHaveLength(1);
  });
});
