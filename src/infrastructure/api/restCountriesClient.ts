import { isExplorableContinent } from '@/domain/constants/continents';
import type { Country, CountryCatalogResult, CountryCurrency } from '@/domain/entities/country';
import type { ProblemDetails } from '@/domain/entities/problemDetails';
import type { CountryCatalogProvider } from '@/domain/ports/countryCatalogProvider';
import { resolveIndonesianCountryName } from '@/domain/services/countryLocalization';
import {
  createHttpProblemDetails,
  createTransportProblemDetails,
  createValidationProblemDetails,
} from '@/infrastructure/api/problemDetailsMapper';
import { buildEducationalFunFact, OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';
import {
  buildSafeFallbackFlagDataUri,
  CachedCatalogEnvelopeSchema,
  CountryApiListSchema,
  isAllowlistedFlagUrl,
  type CountryApiDto,
} from '@/infrastructure/schemas/countryApiSchema';

export const REST_COUNTRIES_ENDPOINT =
  'https://restcountries.com/v3.1/all?fields=cca2,name,capital,region,flags,population,languages,currencies';

const REST_COUNTRIES_INSTANCE = '/v3.1/all';
const CATALOG_CACHE_STORAGE_KEY = 'jelajahdunia:country-catalog:v1';
const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 8_000;
const UNKNOWN_CAPITAL_LABEL = 'Belum memiliki ibu kota resmi';
const UNKNOWN_LANGUAGE_LABEL = 'Bahasa setempat';

export interface RestCountriesClientOptions {
  readonly fetchFn?: typeof fetch;
  readonly storage?: Storage | null;
  readonly cacheTtlMs?: number;
  readonly timeoutMs?: number;
  readonly nowFn?: () => number;
}

function getDefaultBrowserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function extractPrimaryCurrency(dto: CountryApiDto): CountryCurrency {
  if (dto.currencies !== undefined) {
    const firstEntry = Object.entries(dto.currencies)[0];
    if (firstEntry !== undefined) {
      const [code, info] = firstEntry;
      return {
        code,
        name: info.name,
        symbol: info.symbol ?? code,
      };
    }
  }

  return {
    code: '-',
    name: 'Mata uang setempat',
    symbol: '',
  };
}

function extractPrimaryLanguage(dto: CountryApiDto): string {
  if (dto.languages !== undefined) {
    const firstLanguage = Object.values(dto.languages)[0];
    if (firstLanguage !== undefined && firstLanguage.trim().length > 0) {
      return `Bahasa ${firstLanguage.trim()}`;
    }
  }

  return UNKNOWN_LANGUAGE_LABEL;
}

function resolveTrustedFlagUrl(dto: CountryApiDto): string {
  if (isAllowlistedFlagUrl(dto.flags.svg)) {
    return dto.flags.svg;
  }

  if (isAllowlistedFlagUrl(dto.flags.png)) {
    return dto.flags.png;
  }

  return buildSafeFallbackFlagDataUri(dto.cca2);
}

function mapDtoToCountry(dto: CountryApiDto): Country | null {
  if (!isExplorableContinent(dto.region)) {
    return null;
  }

  const nameId = resolveIndonesianCountryName(dto.cca2, dto.name.common);
  const firstCapital = dto.capital?.[0]?.trim();
  const capital =
    firstCapital !== undefined && firstCapital.length > 0 ? firstCapital : UNKNOWN_CAPITAL_LABEL;
  const primaryLanguage = extractPrimaryLanguage(dto);

  return {
    cca2: dto.cca2,
    nameId,
    commonNameEn: dto.name.common,
    capital,
    continent: dto.region,
    flagUrl: resolveTrustedFlagUrl(dto),
    flagAltId: `Bendera negara ${nameId}`,
    population: dto.population,
    primaryLanguage,
    primaryCurrency: extractPrimaryCurrency(dto),
    funFactId: buildEducationalFunFact({
      cca2: dto.cca2,
      nameId,
      capital,
      continent: dto.region,
      primaryLanguage,
    }),
  };
}

interface CachedCatalogRecord {
  readonly countries: readonly Country[];
  readonly fetchedAtIso: string;
  readonly isFresh: boolean;
}

export class RestCountriesClient implements CountryCatalogProvider {
  private readonly fetchFn: typeof fetch;
  private readonly storage: Storage | null;
  private readonly cacheTtlMs: number;
  private readonly timeoutMs: number;
  private readonly nowFn: () => number;

  public constructor(options: RestCountriesClientOptions = {}) {
    this.fetchFn = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
    this.storage = options.storage !== undefined ? options.storage : getDefaultBrowserStorage();
    this.cacheTtlMs = options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  public async loadCountries(signal?: AbortSignal): Promise<CountryCatalogResult> {
    const cached = this.readCache();
    if (cached?.isFresh) {
      return {
        countries: cached.countries,
        source: 'cache',
        fetchedAtIso: cached.fetchedAtIso,
      };
    }

    const fetchOutcome = await this.fetchFromApi(signal);
    if (fetchOutcome.ok) {
      const fetchedAtIso = new Date(this.nowFn()).toISOString();
      this.writeCache(fetchOutcome.countries, fetchedAtIso);
      return {
        countries: fetchOutcome.countries,
        source: 'api',
        fetchedAtIso,
      };
    }

    if (cached !== null) {
      return {
        countries: cached.countries,
        source: 'cache',
        fetchedAtIso: cached.fetchedAtIso,
        problemDetails: fetchOutcome.problemDetails,
      };
    }

    return {
      countries: OFFLINE_COUNTRIES,
      source: 'offline',
      fetchedAtIso: new Date(this.nowFn()).toISOString(),
      problemDetails: fetchOutcome.problemDetails,
    };
  }

  private async fetchFromApi(
    externalSignal?: AbortSignal,
  ): Promise<
    | { readonly ok: true; readonly countries: readonly Country[] }
    | { readonly ok: false; readonly problemDetails: ProblemDetails }
  > {
    const timeoutController = new AbortController();
    const timeoutState = { triggered: false };

    const timeoutId = globalThis.setTimeout(() => {
      timeoutState.triggered = true;
      timeoutController.abort();
    }, this.timeoutMs);

    const handleExternalAbort = (): void => {
      timeoutController.abort();
    };

    if (externalSignal !== undefined) {
      if (externalSignal.aborted) {
        globalThis.clearTimeout(timeoutId);
        throw new DOMException('Aborted', 'AbortError');
      }
      externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
    }

    try {
      const response = await this.fetchFn(REST_COUNTRIES_ENDPOINT, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: timeoutController.signal,
      });

      if (!response.ok) {
        return {
          ok: false,
          problemDetails: createHttpProblemDetails(response.status, REST_COUNTRIES_INSTANCE),
        };
      }

      const payload: unknown = await response.json();
      const parsed = CountryApiListSchema.safeParse(payload);
      if (!parsed.success) {
        return {
          ok: false,
          problemDetails: createValidationProblemDetails(
            'Upstream REST Countries response failed OpenAPI 3.1 Zod schema validation.',
            REST_COUNTRIES_INSTANCE,
          ),
        };
      }

      const countries = parsed.data
        .map(mapDtoToCountry)
        .filter((country): country is Country => country !== null)
        .sort((a, b) => a.nameId.localeCompare(b.nameId, 'id-ID'));

      if (countries.length === 0) {
        return {
          ok: false,
          problemDetails: createValidationProblemDetails(
            'Upstream REST Countries response contained no explorable countries.',
            REST_COUNTRIES_INSTANCE,
          ),
        };
      }

      return { ok: true, countries };
    } catch (error: unknown) {
      if (externalSignal?.aborted) {
        throw error;
      }

      return {
        ok: false,
        problemDetails: createTransportProblemDetails(
          timeoutState.triggered ? 'timeout' : 'network',
          REST_COUNTRIES_INSTANCE,
        ),
      };
    } finally {
      globalThis.clearTimeout(timeoutId);
      if (externalSignal !== undefined) {
        externalSignal.removeEventListener('abort', handleExternalAbort);
      }
    }
  }

  private readCache(): CachedCatalogRecord | null {
    if (this.storage === null) {
      return null;
    }

    try {
      const raw = this.storage.getItem(CATALOG_CACHE_STORAGE_KEY);
      if (raw === null) {
        return null;
      }

      const json: unknown = JSON.parse(raw);
      const parsed = CachedCatalogEnvelopeSchema.safeParse(json);
      if (!parsed.success) {
        this.storage.removeItem(CATALOG_CACHE_STORAGE_KEY);
        return null;
      }

      const fetchedMs = Date.parse(parsed.data.fetchedAtIso);
      const isFresh = Number.isFinite(fetchedMs) && this.nowFn() - fetchedMs <= this.cacheTtlMs;

      return {
        countries: parsed.data.countries,
        fetchedAtIso: parsed.data.fetchedAtIso,
        isFresh,
      };
    } catch {
      return null;
    }
  }

  private writeCache(countries: readonly Country[], fetchedAtIso: string): void {
    if (this.storage === null) {
      return;
    }

    try {
      const envelope = {
        schemaVersion: 1,
        fetchedAtIso,
        countries,
      };
      this.storage.setItem(CATALOG_CACHE_STORAGE_KEY, JSON.stringify(envelope));
    } catch {
      // Quota or private-browsing storage write failures are non-fatal; app continues in memory.
    }
  }
}
