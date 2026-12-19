import { z } from 'zod';
import { EXPLORABLE_CONTINENTS } from '@/domain/constants/continents';

const ALLOWED_FLAG_HOSTS: ReadonlySet<string> = new Set(['flagcdn.com', 'upload.wikimedia.org']);

const SAFE_SVG_DATA_URI_PREFIX = 'data:image/svg+xml;charset=utf-8,';
const SAFE_HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

/**
 * Enforces OWASP URL origin allowlisting: flag images must load over HTTPS from
 * trusted flag CDNs with zero embedded credentials.
 */
export function isAllowlistedFlagUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }

    if (parsed.username !== '' || parsed.password !== '') {
      return false;
    }

    return ALLOWED_FLAG_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafeFlagDataUri(rawUrl: string): boolean {
  return (
    rawUrl.startsWith(SAFE_SVG_DATA_URI_PREFIX) &&
    !rawUrl.toLowerCase().includes('<script') &&
    !rawUrl.toLowerCase().includes('onload')
  );
}

export function isTrustedFlagSrc(rawUrl: string): boolean {
  return isAllowlistedFlagUrl(rawUrl) || isSafeFlagDataUri(rawUrl);
}

function sanitizeColor(color: string, fallback: string): string {
  return SAFE_HEX_COLOR_PATTERN.test(color) ? color : fallback;
}

/**
 * Generates an inline SVG data URI allowed by CSP (`img-src 'self' data:`) for
 * offline mode and safe fallback when an upstream flag URL fails allowlist checks.
 */
export function buildSafeFallbackFlagDataUri(
  cca2: string,
  colors: readonly [string, string, string] = ['#0369A1', '#F59E0B', '#15803D'],
  orientation: 'horizontal' | 'vertical' = 'horizontal',
): string {
  const safeCode = cca2
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2);
  const c1 = sanitizeColor(colors[0], '#0369A1');
  const c2 = sanitizeColor(colors[1], '#F59E0B');
  const c3 = sanitizeColor(colors[2], '#15803D');

  const bands =
    orientation === 'vertical'
      ? `<rect width="54" height="100" x="0" y="0" fill="${c1}"/><rect width="52" height="100" x="54" y="0" fill="${c2}"/><rect width="54" height="100" x="106" y="0" fill="${c3}"/>`
      : `<rect width="160" height="34" x="0" y="0" fill="${c1}"/><rect width="160" height="32" x="0" y="34" fill="${c2}"/><rect width="160" height="34" x="0" y="66" fill="${c3}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100">${bands}<rect x="54" y="33" width="52" height="34" rx="8" fill="#1E293B" fill-opacity="0.72"/><text x="80" y="56" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">${safeCode}</text></svg>`;
  return `${SAFE_SVG_DATA_URI_PREFIX}${encodeURIComponent(svg)}`;
}

export const AllowlistedFlagUrlSchema = z.string().refine(isAllowlistedFlagUrl, {
  error: 'Alamat gambar bendera harus menggunakan HTTPS dari sumber resmi yang aman.',
});

export const CountryApiDtoSchema = z.object({
  cca2: z
    .string()
    .regex(/^[A-Z]{2}$/, 'Kode negara harus terdiri dari 2 huruf kapital sesuai standar ISO.'),
  name: z.object({
    common: z.string().min(1, 'Nama negara tidak boleh kosong.'),
    official: z.string().optional(),
  }),
  capital: z.array(z.string()).optional(),
  region: z.enum(['Asia', 'Europe', 'Africa', 'Americas', 'Oceania', 'Antarctic']),
  flags: z.object({
    png: z.string(),
    svg: z.string(),
    alt: z.string().optional(),
  }),
  population: z.number().int().nonnegative(),
  languages: z.record(z.string(), z.string()).optional(),
  currencies: z
    .record(
      z.string(),
      z.object({
        name: z.string().min(1),
        symbol: z.string().optional(),
      }),
    )
    .optional(),
});

export type CountryApiDto = z.infer<typeof CountryApiDtoSchema>;

export const CountryApiListSchema = z
  .array(CountryApiDtoSchema)
  .min(1, 'Daftar negara dari server tidak boleh kosong.');

export const CachedCountrySchema = z
  .object({
    cca2: z.string().regex(/^[A-Z]{2}$/),
    nameId: z.string().min(1),
    commonNameEn: z.string().min(1),
    capital: z.string().min(1),
    continent: z.enum(EXPLORABLE_CONTINENTS),
    flagUrl: z.string().refine(isTrustedFlagSrc, {
      error: 'Alamat gambar bendera tersimpan tidak valid.',
    }),
    flagAltId: z.string().min(1),
    population: z.number().int().nonnegative(),
    primaryLanguage: z.string().min(1),
    primaryCurrency: z
      .object({
        code: z.string().min(1),
        name: z.string().min(1),
        symbol: z.string(),
      })
      .strict(),
    funFactId: z.string().min(1),
  })
  .strict();

export const CachedCatalogEnvelopeSchema = z
  .object({
    schemaVersion: z.literal(1),
    fetchedAtIso: z.string().min(1),
    countries: z.array(CachedCountrySchema).min(1),
  })
  .strict();

export type CachedCatalogEnvelope = z.infer<typeof CachedCatalogEnvelopeSchema>;
