import { CONTINENT_LABELS_ID, type ContinentFilter } from '@/domain/constants/continents';
import type { Country } from '@/domain/entities/country';

const LOCALE_ID = 'id-ID';
const ONE_MILLION = 1_000_000;
const ONE_THOUSAND = 1_000;
const ISO_ALPHA_2_PATTERN = /^[A-Z]{2}$/;

const regionDisplayNames: Intl.DisplayNames | null = (() => {
  try {
    return new Intl.DisplayNames([LOCALE_ID], { type: 'region' });
  } catch {
    return null;
  }
})();

const integerFormatter = new Intl.NumberFormat(LOCALE_ID, {
  maximumFractionDigits: 0,
});

const oneDecimalFormatter = new Intl.NumberFormat(LOCALE_ID, {
  maximumFractionDigits: 1,
});

export function resolveIndonesianCountryName(cca2: string, fallbackCommonName: string): string {
  const normalizedCode = cca2.trim().toUpperCase();
  if (!ISO_ALPHA_2_PATTERN.test(normalizedCode) || regionDisplayNames === null) {
    return fallbackCommonName;
  }

  try {
    const localized = regionDisplayNames.of(normalizedCode);
    if (localized !== undefined && localized.length > 0 && localized !== normalizedCode) {
      return localized;
    }
  } catch {
    return fallbackCommonName;
  }

  return fallbackCommonName;
}

export function formatKidFriendlyPopulation(population: number): string {
  if (!Number.isFinite(population) || population <= 0) {
    return 'Data penduduk belum tersedia';
  }

  if (population >= ONE_MILLION) {
    const millions = population / ONE_MILLION;
    const formatted =
      millions >= 10
        ? integerFormatter.format(Math.round(millions))
        : oneDecimalFormatter.format(millions);
    return `sekitar ${formatted} juta jiwa`;
  }

  if (population >= ONE_THOUSAND) {
    const thousands = Math.round(population / ONE_THOUSAND);
    return `sekitar ${integerFormatter.format(thousands)} ribu jiwa`;
  }

  return `${integerFormatter.format(Math.round(population))} jiwa`;
}

export function buildCountryNarrationScript(country: Country): string {
  const continentLabel = CONTINENT_LABELS_ID[country.continent];
  const populationText = formatKidFriendlyPopulation(country.population);
  return `${country.nameId}. Ibu kotanya adalah ${country.capital}. Negara ini berada di benua ${continentLabel}, dengan jumlah penduduk ${populationText}. ${country.funFactId}`;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export interface CountryFilterCriteria {
  readonly continent: ContinentFilter;
  readonly query: string;
}

export function filterCountries(
  countries: readonly Country[],
  criteria: CountryFilterCriteria,
): readonly Country[] {
  const normalizedQuery = normalizeSearchText(criteria.query);

  return countries.filter((country) => {
    const matchesContinent =
      criteria.continent === 'ALL' || country.continent === criteria.continent;
    if (!matchesContinent) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const haystack = [country.nameId, country.commonNameEn, country.capital]
      .map(normalizeSearchText)
      .join(' ');
    return haystack.includes(normalizedQuery);
  });
}
