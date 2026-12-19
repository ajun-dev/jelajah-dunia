import { useId, useMemo, useState, type ReactElement } from 'react';
import type { CatalogLoadStatus } from '@/application/hooks/useCountryCatalog';
import { useDebouncedValue } from '@/application/hooks/useDebouncedValue';
import {
  CONTINENT_LABELS_ID,
  EXPLORABLE_CONTINENTS,
  type ContinentFilter,
} from '@/domain/constants/continents';
import type { CatalogSource, Country } from '@/domain/entities/country';
import type { ProblemDetails } from '@/domain/entities/problemDetails';
import { filterCountries } from '@/domain/services/countryLocalization';
import { CloseIcon, SearchIcon, StampCheckIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Card } from '@/presentation/components/Card';
import { ID_COPY } from '@/presentation/copy/idCopy';
import { CountryDetailDialog } from '@/presentation/features/explorer/CountryDetailDialog';

const CONTINENT_FILTERS: readonly ContinentFilter[] = ['ALL', ...EXPLORABLE_CONTINENTS];
const PAGE_CHUNK_SIZE = 24;
const SEARCH_DEBOUNCE_MS = 180;
const SKELETON_CARD_IDS = ['sk-1', 'sk-2', 'sk-3', 'sk-4', 'sk-5', 'sk-6'] as const;

export interface CountryExplorerViewProps {
  readonly status: CatalogLoadStatus;
  readonly countries: readonly Country[];
  readonly source: CatalogSource;
  readonly problemDetails: ProblemDetails | null;
  readonly visitedCodes: readonly string[];
  readonly narrationSupported: boolean;
  readonly narrationAvailable: boolean;
  readonly onVisitCountry: (countryCode: string) => boolean;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeaking: () => void;
  readonly onReload: () => void;
}

export function CountryExplorerView({
  status,
  countries,
  source,
  problemDetails,
  visitedCodes,
  narrationSupported,
  narrationAvailable,
  onVisitCountry,
  onSpeak,
  onStopSpeaking,
  onReload,
}: CountryExplorerViewProps): ReactElement {
  const searchInputId = useId();
  const [selectedContinent, setSelectedContinent] = useState<ContinentFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_CHUNK_SIZE);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [isSelectedNewStamp, setIsSelectedNewStamp] = useState(false);

  const debouncedQuery = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const visitedSet = useMemo(() => new Set(visitedCodes), [visitedCodes]);

  const filteredCountries = useMemo(
    () =>
      filterCountries(countries, {
        continent: selectedContinent,
        query: debouncedQuery,
      }),
    [countries, selectedContinent, debouncedQuery],
  );

  const visibleCountries = useMemo(
    () => filteredCountries.slice(0, visibleLimit),
    [filteredCountries, visibleLimit],
  );

  const remainingCount = Math.max(0, filteredCountries.length - visibleCountries.length);

  const handleContinentChange = (continent: ContinentFilter): void => {
    setSelectedContinent(continent);
    setVisibleLimit(PAGE_CHUNK_SIZE);
  };

  const handleSearchChange = (value: string): void => {
    setSearchInput(value);
    setVisibleLimit(PAGE_CHUNK_SIZE);
  };

  const handleResetFilters = (): void => {
    setSelectedContinent('ALL');
    setSearchInput('');
    setVisibleLimit(PAGE_CHUNK_SIZE);
  };

  const handleSelectCountry = (country: Country): void => {
    const isNew = onVisitCountry(country.cca2);
    setIsSelectedNewStamp(isNew);
    setSelectedCountry(country);
  };

  if (status === 'loading') {
    return (
      <section aria-busy="true" aria-labelledby="explorer-loading-heading" className="space-y-6">
        <div role="status" aria-live="polite" className="space-y-1">
          <h2 id="explorer-loading-heading" className="text-2xl font-extrabold text-ink">
            {ID_COPY.catalogStatus.loadingTitle}
          </h2>
          <p className="text-base text-ink-muted">{ID_COPY.catalogStatus.loadingHint}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKELETON_CARD_IDS.map((id) => (
            <div
              key={id}
              className="h-60 rounded-3xl border-2 border-line bg-parchment p-4"
              aria-hidden="true"
            >
              <div className="h-32 w-full rounded-2xl bg-line" />
              <div className="mt-4 h-5 w-2/3 rounded-lg bg-line" />
              <div className="mt-2 h-4 w-1/2 rounded-lg bg-line" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <Card as="section" className="py-10 text-center">
        <h2 className="text-2xl font-extrabold text-ink">{ID_COPY.catalogStatus.errorTitle}</h2>
        <p className="mx-auto mt-2 max-w-lg text-base text-ink-muted">
          {ID_COPY.catalogStatus.errorDescription}
        </p>
        <div className="mt-6">
          <Button variant="primary" onClick={onReload}>
            {ID_COPY.catalogStatus.retryButton}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <section aria-labelledby="explorer-heading" className="space-y-6">
      <div className="space-y-2">
        <h2 id="explorer-heading" className="text-2xl font-extrabold text-ink sm:text-3xl">
          {ID_COPY.explorer.heading}
        </h2>
        <p className="max-w-2xl text-base text-ink-muted">{ID_COPY.explorer.intro}</p>
      </div>

      {source === 'offline' ? (
        <div
          role="status"
          className="rounded-2xl border-2 border-amber-brand-dark bg-amber-soft px-4 py-3 text-sm font-bold text-amber-ink"
        >
          {ID_COPY.catalogStatus.offlineNotice}
        </div>
      ) : null}

      {source === 'cache' && problemDetails !== null ? (
        <div
          role="status"
          className="rounded-2xl border-2 border-sky-brand bg-sky-soft px-4 py-3 text-sm font-bold text-sky-ink"
        >
          {ID_COPY.catalogStatus.cachedStaleNotice}
        </div>
      ) : null}

      <Card className="space-y-4">
        <div>
          <label htmlFor={searchInputId} className="block text-sm font-bold text-ink">
            {ID_COPY.explorer.searchLabel}
          </label>
          <div className="relative mt-2 flex items-center">
            <span className="pointer-events-none absolute left-4 text-ink-muted">
              <SearchIcon />
            </span>
            <input
              id={searchInputId}
              type="search"
              value={searchInput}
              onChange={(event) => {
                handleSearchChange(event.target.value);
              }}
              placeholder={ID_COPY.explorer.searchPlaceholder}
              className="min-h-12 w-full rounded-2xl border-2 border-line-strong bg-paper py-2.5 pl-12 pr-14 text-base font-semibold text-ink placeholder:text-ink-muted focus:border-sky-brand"
            />
            {searchInput.length > 0 ? (
              <button
                type="button"
                aria-label={ID_COPY.explorer.clearSearch}
                onClick={() => {
                  handleSearchChange('');
                }}
                className="absolute right-1 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-parchment hover:text-ink"
              >
                <CloseIcon />
              </button>
            ) : null}
          </div>
        </div>

        <div
          role="group"
          aria-label={ID_COPY.explorer.continentGroupLabel}
          className="flex flex-wrap gap-2.5"
        >
          {CONTINENT_FILTERS.map((continent) => {
            const isSelected = selectedContinent === continent;
            return (
              <Button
                key={continent}
                variant={isSelected ? 'primary' : 'secondary'}
                aria-pressed={isSelected}
                onClick={() => {
                  handleContinentChange(continent);
                }}
              >
                {CONTINENT_LABELS_ID[continent]}
              </Button>
            );
          })}
        </div>
      </Card>

      {filteredCountries.length === 0 ? (
        <Card as="section" className="py-10 text-center">
          <h3 className="text-xl font-extrabold text-ink">{ID_COPY.explorer.emptyTitle}</h3>
          <p className="mx-auto mt-2 max-w-md text-base text-ink-muted">
            {ID_COPY.explorer.emptyDescription}
          </p>
          <div className="mt-6">
            <Button variant="primary" onClick={handleResetFilters}>
              {ID_COPY.explorer.resetFiltersButton}
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          <p className="text-sm font-bold text-ink-muted">
            {ID_COPY.explorer.showingCount(visibleCountries.length, filteredCountries.length)}
          </p>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCountries.map((country) => {
              const isVisited = visitedSet.has(country.cca2);
              return (
                <li key={country.cca2}>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectCountry(country);
                    }}
                    className="group flex h-full w-full min-h-12 cursor-pointer flex-col overflow-hidden rounded-3xl border-2 border-line bg-surface text-left shadow-sm transition-colors hover:border-sky-brand focus-visible:border-sky-brand"
                  >
                    <div className="relative w-full overflow-hidden border-b-2 border-line bg-parchment">
                      <img
                        src={country.flagUrl}
                        alt={country.flagAltId}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div>
                        <h3 className="text-lg font-extrabold text-ink group-hover:text-sky-brand">
                          {country.nameId}
                        </h3>
                        <p className="mt-0.5 text-sm font-semibold text-ink-muted">
                          {country.capital}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge tone="sky">{CONTINENT_LABELS_ID[country.continent]}</Badge>
                        {isVisited ? (
                          <Badge tone="leaf">
                            <StampCheckIcon className="h-4 w-4" />
                            <span>{ID_COPY.explorer.visitedBadge}</span>
                          </Badge>
                        ) : (
                          <span className="text-xs font-bold text-ink-muted">
                            {ID_COPY.explorer.unvisitedLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {remainingCount > 0 ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setVisibleLimit((current) => current + PAGE_CHUNK_SIZE);
                }}
              >
                {ID_COPY.explorer.loadMoreButton(remainingCount)}
              </Button>
            </div>
          ) : null}
        </div>
      )}

      <CountryDetailDialog
        country={selectedCountry}
        isNewStamp={isSelectedNewStamp}
        narrationSupported={narrationSupported}
        narrationAvailable={narrationAvailable}
        onSpeak={onSpeak}
        onStopSpeaking={onStopSpeaking}
        onClose={() => {
          setSelectedCountry(null);
        }}
      />
    </section>
  );
}
