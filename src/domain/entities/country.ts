import type { ExplorableContinent } from '@/domain/constants/continents';
import type { ProblemDetails } from '@/domain/entities/problemDetails';

export interface CountryCurrency {
  readonly code: string;
  readonly name: string;
  readonly symbol: string;
}

export interface Country {
  readonly cca2: string;
  readonly nameId: string;
  readonly commonNameEn: string;
  readonly capital: string;
  readonly continent: ExplorableContinent;
  readonly flagUrl: string;
  readonly flagAltId: string;
  readonly population: number;
  readonly primaryLanguage: string;
  readonly primaryCurrency: CountryCurrency;
  readonly funFactId: string;
}

export type CatalogSource = 'api' | 'cache' | 'offline';

export interface CountryCatalogResult {
  readonly countries: readonly Country[];
  readonly source: CatalogSource;
  readonly fetchedAtIso: string;
  readonly problemDetails?: ProblemDetails;
}
