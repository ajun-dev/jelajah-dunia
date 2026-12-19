import { describe, expect, it } from 'vitest';
import { createDefaultProgress } from '@/domain/services/passportService';
import {
  AllowlistedFlagUrlSchema,
  buildSafeFallbackFlagDataUri,
  isAllowlistedFlagUrl,
  isSafeFlagDataUri,
} from '@/infrastructure/schemas/countryApiSchema';
import { parseExplorerProgress } from '@/infrastructure/schemas/progressSchema';

describe('security & boundary schemas', () => {
  it('allows only HTTPS URLs on allowlisted flag CDNs without credentials', () => {
    expect(isAllowlistedFlagUrl('https://flagcdn.com/id.svg')).toBe(true);
    expect(isAllowlistedFlagUrl('https://upload.wikimedia.org/wikipedia/commons/flag.svg')).toBe(
      true,
    );

    expect(isAllowlistedFlagUrl('http://flagcdn.com/id.svg')).toBe(false);
    expect(isAllowlistedFlagUrl('https://evil.example/id.svg')).toBe(false);
    expect(isAllowlistedFlagUrl('https://user:pass@flagcdn.com/id.svg')).toBe(false);
    expect(isAllowlistedFlagUrl('javascript:alert(1)')).toBe(false);
    expect(isAllowlistedFlagUrl('not-a-url')).toBe(false);

    const invalidResult = AllowlistedFlagUrlSchema.safeParse('https://evil.example/flag.png');
    expect(invalidResult.success).toBe(false);
  });

  it('generates safe offline SVG data URIs and rejects script payloads', () => {
    const uri = buildSafeFallbackFlagDataUri('ID');
    expect(isSafeFlagDataUri(uri)).toBe(true);
    expect(isSafeFlagDataUri('data:image/svg+xml;charset=utf-8,<svg onload="alert(1)"/>')).toBe(
      false,
    );
  });

  it('validates clean explorer progress and deduplicates country codes', () => {
    const validInput = {
      ...createDefaultProgress(),
      visitedCountryCodes: ['ID', 'JP', 'ID'],
      totalStars: 6,
    };

    const result = parseExplorerProgress(validInput);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.visitedCountryCodes).toEqual(['ID', 'JP']);
      expect(result.data.totalStars).toBe(6);
    }
  });

  it('rejects unexpected PII fields in explorer progress with friendly Bahasa Indonesia errors', () => {
    const withPii = {
      ...createDefaultProgress(),
      childName: 'Budi',
      email: 'parent@example.com',
    };

    const result = parseExplorerProgress(withPii);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message.length).toBeGreaterThan(0);
    }
  });

  it('rejects negative star counts and invalid country codes with Bahasa Indonesia messages', () => {
    const invalidStars = {
      ...createDefaultProgress(),
      totalStars: -5,
    };
    const starsResult = parseExplorerProgress(invalidStars);
    expect(starsResult.ok).toBe(false);
    if (!starsResult.ok) {
      expect(starsResult.message).toContain('nol');
    }

    const invalidCode = {
      ...createDefaultProgress(),
      visitedCountryCodes: ['ind'],
    };
    const codeResult = parseExplorerProgress(invalidCode);
    expect(codeResult.ok).toBe(false);
    if (!codeResult.ok) {
      expect(codeResult.message).toContain('2 huruf');
    }
  });
});
