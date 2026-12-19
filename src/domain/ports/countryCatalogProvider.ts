import type { CountryCatalogResult } from '@/domain/entities/country';

export interface CountryCatalogProvider {
  loadCountries(signal?: AbortSignal): Promise<CountryCatalogResult>;
}
