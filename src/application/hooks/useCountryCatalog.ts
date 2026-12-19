import { useCallback, useEffect, useState } from 'react';
import { useAppServices } from '@/application/context/AppServicesContext';
import type { CatalogSource, Country } from '@/domain/entities/country';
import type { ProblemDetails } from '@/domain/entities/problemDetails';

export type CatalogLoadStatus = 'loading' | 'ready' | 'error';

export interface CountryCatalogState {
  readonly status: CatalogLoadStatus;
  readonly countries: readonly Country[];
  readonly source: CatalogSource;
  readonly fetchedAtIso: string | null;
  readonly problemDetails: ProblemDetails | null;
  readonly reload: () => void;
}

export function useCountryCatalog(): CountryCatalogState {
  const { catalogProvider } = useAppServices();
  const [status, setStatus] = useState<CatalogLoadStatus>('loading');
  const [countries, setCountries] = useState<readonly Country[]>([]);
  const [source, setSource] = useState<CatalogSource>('offline');
  const [fetchedAtIso, setFetchedAtIso] = useState<string | null>(null);
  const [problemDetails, setProblemDetails] = useState<ProblemDetails | null>(null);
  const [reloadCounter, setReloadCounter] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async (): Promise<void> => {
      setStatus('loading');
      try {
        const result = await catalogProvider.loadCountries(controller.signal);
        if (controller.signal.aborted) {
          return;
        }

        setCountries(result.countries);
        setSource(result.source);
        setFetchedAtIso(result.fetchedAtIso);
        setProblemDetails(result.problemDetails ?? null);
        setStatus('ready');
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return;
        }

        const detail =
          error instanceof Error
            ? error.message
            : 'Unexpected error while loading the country catalog.';

        setProblemDetails({
          type: 'https://jelajahdunia.app/problems/catalog-load-failed',
          title: 'Country Catalog Load Failed',
          status: 0,
          detail,
        });
        setStatus('error');
      }
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [catalogProvider, reloadCounter]);

  const reload = useCallback(() => {
    setReloadCounter((count) => count + 1);
  }, []);

  return {
    status,
    countries,
    source,
    fetchedAtIso,
    problemDetails,
    reload,
  };
}
