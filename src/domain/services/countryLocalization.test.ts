import { describe, expect, it } from 'vitest';
import {
  buildCountryNarrationScript,
  filterCountries,
  formatKidFriendlyPopulation,
  resolveIndonesianCountryName,
} from '@/domain/services/countryLocalization';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';

describe('countryLocalization', () => {
  it('resolves Indonesian country names from ISO 3166-1 alpha-2 codes', () => {
    expect(resolveIndonesianCountryName('JP', 'Japan')).toBe('Jepang');
    expect(resolveIndonesianCountryName('NL', 'Netherlands')).toBe('Belanda');
    expect(resolveIndonesianCountryName('DE', 'Germany')).toBe('Jerman');
  });

  it('falls back safely when country code is malformed', () => {
    expect(resolveIndonesianCountryName('INVALID', 'Negara Contoh')).toBe('Negara Contoh');
    expect(resolveIndonesianCountryName('', 'Negara Contoh')).toBe('Negara Contoh');
  });

  it('formats populations into kid-friendly Indonesian phrasing', () => {
    expect(formatKidFriendlyPopulation(277_534_122)).toBe('sekitar 278 juta jiwa');
    expect(formatKidFriendlyPopulation(5_228_100)).toBe('sekitar 5,2 juta jiwa');
    expect(formatKidFriendlyPopulation(450_000)).toBe('sekitar 450 ribu jiwa');
    expect(formatKidFriendlyPopulation(850)).toBe('850 jiwa');
    expect(formatKidFriendlyPopulation(0)).toBe('Data penduduk belum tersedia');
  });

  it('builds a complete Indonesian narration script for a country', () => {
    const indonesia = OFFLINE_COUNTRIES.find((country) => country.cca2 === 'ID');
    expect(indonesia).toBeDefined();
    if (indonesia !== undefined) {
      const script = buildCountryNarrationScript(indonesia);
      expect(script).toContain('Indonesia');
      expect(script).toContain('Jakarta');
      expect(script).toContain('Asia');
    }
  });

  it('filters countries by continent and normalized country or capital query', () => {
    const asianCountries = filterCountries(OFFLINE_COUNTRIES, {
      continent: 'Asia',
      query: '',
    });
    expect(asianCountries.length).toBeGreaterThan(0);
    expect(asianCountries.every((country) => country.continent === 'Asia')).toBe(true);

    const byCapital = filterCountries(OFFLINE_COUNTRIES, {
      continent: 'ALL',
      query: '  tokyo ',
    });
    expect(byCapital.map((country) => country.cca2)).toEqual(['JP']);

    const byIndonesianName = filterCountries(OFFLINE_COUNTRIES, {
      continent: 'Europe',
      query: 'prancis',
    });
    expect(byIndonesianName.map((country) => country.cca2)).toEqual(['FR']);
  });
});
