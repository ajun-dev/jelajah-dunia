import { useEffect, type ReactElement } from 'react';
import { CONTINENT_LABELS_ID } from '@/domain/constants/continents';
import type { Country } from '@/domain/entities/country';
import {
  buildCountryNarrationScript,
  formatKidFriendlyPopulation,
} from '@/domain/services/countryLocalization';
import { SpeakerIcon, StampCheckIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Dialog } from '@/presentation/components/Dialog';
import { ID_COPY } from '@/presentation/copy/idCopy';

export interface CountryDetailDialogProps {
  readonly country: Country | null;
  readonly isNewStamp: boolean;
  readonly narrationSupported: boolean;
  readonly narrationAvailable: boolean;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeaking: () => void;
  readonly onClose: () => void;
}

export function CountryDetailDialog({
  country,
  isNewStamp,
  narrationSupported,
  narrationAvailable,
  onSpeak,
  onStopSpeaking,
  onClose,
}: CountryDetailDialogProps): ReactElement | null {
  useEffect(() => {
    if (country === null) {
      onStopSpeaking();
    }
  }, [country, onStopSpeaking]);

  if (country === null) {
    return null;
  }

  const handleClose = (): void => {
    onStopSpeaking();
    onClose();
  };

  const handleSpeak = (): void => {
    onSpeak(buildCountryNarrationScript(country));
  };

  const currencyDisplay =
    country.primaryCurrency.symbol.length > 0
      ? `${country.primaryCurrency.name} (${country.primaryCurrency.symbol})`
      : country.primaryCurrency.name;

  return (
    <Dialog
      open
      title={country.nameId}
      closeLabel={ID_COPY.explorer.detail.closeLabel}
      onClose={handleClose}
    >
      <div className="space-y-5">
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-2xl border-2 border-leaf-brand bg-leaf-soft px-4 py-3 text-sm font-bold text-leaf-ink"
        >
          <StampCheckIcon className="h-6 w-6 shrink-0" />
          <span>
            {isNewStamp
              ? ID_COPY.explorer.detail.newStampBanner
              : ID_COPY.explorer.detail.stampCollectedBanner}
          </span>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="overflow-hidden rounded-2xl border-2 border-line bg-parchment sm:w-52 sm:shrink-0">
            <img
              src={country.flagUrl}
              alt={country.flagAltId}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="sky">{CONTINENT_LABELS_ID[country.continent]}</Badge>
              <Badge tone="amber">{country.cca2}</Badge>
            </div>
            <p className="text-sm font-semibold text-ink-muted">{country.commonNameEn}</p>

            {narrationSupported ? (
              <div className="pt-2">
                <Button variant="primary" disabled={!narrationAvailable} onClick={handleSpeak}>
                  <SpeakerIcon />
                  <span>{ID_COPY.explorer.detail.readAloudButton}</span>
                </Button>
                {!narrationAvailable ? (
                  <p className="mt-1.5 text-xs font-medium text-ink-muted">
                    {ID_COPY.explorer.detail.readAloudDisabledHint}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <dt className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              {ID_COPY.explorer.detail.capitalLabel}
            </dt>
            <dd className="mt-1 text-base font-extrabold text-ink">{country.capital}</dd>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <dt className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              {ID_COPY.explorer.detail.populationLabel}
            </dt>
            <dd className="mt-1 text-base font-extrabold text-ink">
              {formatKidFriendlyPopulation(country.population)}
            </dd>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <dt className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              {ID_COPY.explorer.detail.languageLabel}
            </dt>
            <dd className="mt-1 text-base font-extrabold text-ink">{country.primaryLanguage}</dd>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <dt className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              {ID_COPY.explorer.detail.currencyLabel}
            </dt>
            <dd className="mt-1 text-base font-extrabold text-ink">{currencyDisplay}</dd>
          </div>
        </dl>

        <section
          aria-labelledby="fun-fact-heading"
          className="rounded-2xl border-2 border-amber-brand-dark bg-amber-soft p-4"
        >
          <h3 id="fun-fact-heading" className="text-base font-extrabold text-amber-ink">
            {ID_COPY.explorer.detail.funFactHeading}
          </h3>
          <p className="mt-1.5 text-base leading-relaxed text-ink">{country.funFactId}</p>
        </section>
      </div>
    </Dialog>
  );
}
