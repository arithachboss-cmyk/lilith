import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY, securityHeaders, vercelConfig, vercelConfigText } from '../../src/build/host';
import { REDIRECTS } from '../../src/build/redirects';
import { shippedConfig, type StatusConfig } from '../../src/config/status';

const live: StatusConfig = { ...shippedConfig, system: 'live' };

describe('the headers the host sends', () => {
  it('tell crawlers to stay out while the system is not live', () => {
    expect(securityHeaders(shippedConfig)['X-Robots-Tag']).toBe('noindex, nofollow');
  });

  it('stop saying so once the system is live', () => {
    expect(securityHeaders(live)).not.toHaveProperty('X-Robots-Tag');
  });

  it('allow scripts and styles from the site itself and nowhere else', () => {
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain("script-src 'self'");
    expect(CONTENT_SECURITY_POLICY).toContain("style-src 'self'");
    for (const loose of ["'unsafe-inline'", "'unsafe-eval'", '*', 'http:', 'https:']) {
      expect(CONTENT_SECURITY_POLICY).not.toContain(loose);
    }
  });

  it('forbid framing and sniffing', () => {
    const headers = securityHeaders(shippedConfig);
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
  });
});

describe('vercel.json', () => {
  const config = vercelConfig(shippedConfig);

  it('builds with the project command into dist/ and names no framework', () => {
    expect(config.framework).toBeNull();
    expect(config.installCommand).toBe('npm ci');
    expect(config.buildCommand).toBe('npm run build');
    expect(config.outputDirectory).toBe('dist');
  });

  it('gives every page its trailing slash', () => {
    expect(config.trailingSlash).toBe(true);
  });

  it('carries every active redirect, with and without the slash, as a 301 in one hop', () => {
    expect(config.redirects).toHaveLength(Object.keys(REDIRECTS).length * 2);
    for (const [from, to] of Object.entries(REDIRECTS)) {
      for (const source of [from, from.replace(/\/$/, '')]) {
        expect(config.redirects).toContainEqual({ source, destination: to, statusCode: 301 });
      }
    }
    // No destination is itself a source: nothing chains.
    const sources = new Set(config.redirects.map((r) => r.source));
    for (const r of config.redirects) expect(sources.has(r.destination)).toBe(false);
  });

  it('carries no redirect that is only proposed', () => {
    const none = vercelConfig(shippedConfig, {});
    expect(none.redirects).toEqual([]);
  });

  it('sends the security headers on every path', () => {
    expect(config.headers).toHaveLength(1);
    expect(config.headers[0]?.source).toBe('/(.*)');
    const sent = Object.fromEntries((config.headers[0]?.headers ?? []).map((h) => [h.key, h.value]));
    expect(sent).toEqual(securityHeaders(shippedConfig));
  });

  it('holds no secret, endpoint or environment value', () => {
    expect(vercelConfigText(shippedConfig)).not.toMatch(/token|secret|password|\/api\/|\benv\b/i);
  });

  it('is the file committed at the project root, byte for byte', () => {
    const committed = readFileSync(join(__dirname, '..', '..', 'vercel.json'), 'utf8');
    expect(committed).toBe(vercelConfigText(shippedConfig));
  });
});
