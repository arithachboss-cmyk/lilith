import { isIndexable, statusConfig, type StatusConfig } from '../config/status';
import { REDIRECTS } from './redirects';

/**
 * What the production host has to be told, stated once.
 *
 * The Owner chose Vercel on 30 Nov 2026. `vercel.json` is written from this
 * file, and the preview server sends the same headers, so the tests run under
 * the policy the host will apply. Nothing here deploys anything.
 */

/**
 * The pages load one stylesheet and one script from their own origin, no
 * inline script or style, no font and no frame. The policy allows exactly
 * that. Structured data sits in a `<script type="application/ld+json">`,
 * which is data and is not run, so it needs no allowance.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** Sent with every response. A build that is not live also tells crawlers so in a header. */
export function securityHeaders(config: StatusConfig = statusConfig): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Security-Policy': CONTENT_SECURITY_POLICY,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  };
  // The pages already say noindex and robots.txt closes the site; the header
  // covers files that cannot carry a meta tag.
  if (!isIndexable(config)) headers['X-Robots-Tag'] = 'noindex, nofollow';
  return headers;
}

export interface VercelRedirect {
  source: string;
  destination: string;
  statusCode: 301;
}

export interface VercelConfig {
  $schema: string;
  framework: null;
  installCommand: string;
  buildCommand: string;
  outputDirectory: string;
  trailingSlash: true;
  redirects: VercelRedirect[];
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
}

/**
 * The whole of `vercel.json`. A moved address is listed with and without its
 * trailing slash so it reaches its new home in one hop, however it was typed.
 */
export function vercelConfig(
  config: StatusConfig = statusConfig,
  redirects: Readonly<Record<string, string>> = REDIRECTS,
): VercelConfig {
  const moved = Object.entries(redirects)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([from, to]): VercelRedirect[] => [
      { source: from.replace(/\/$/, ''), destination: to, statusCode: 301 },
      { source: from, destination: to, statusCode: 301 },
    ]);
  return {
    $schema: 'https://openapi.vercel.sh/vercel.json',
    framework: null,
    installCommand: 'npm ci',
    buildCommand: 'npm run build',
    outputDirectory: 'dist',
    trailingSlash: true,
    redirects: moved,
    headers: [
      { source: '/(.*)', headers: Object.entries(securityHeaders(config)).map(([key, value]) => ({ key, value })) },
    ],
  };
}

/** The exact text of `vercel.json`, so the committed file can be compared byte for byte. */
export function vercelConfigText(config: StatusConfig = statusConfig): string {
  return `${JSON.stringify(vercelConfig(config), null, 2)}\n`;
}
