import { useMemo, type ReactElement } from 'react';
import { EXPLORER_AVATAR_IDS, type AvatarId } from '@/domain/constants/avatars';
import { CONTINENT_LABELS_ID } from '@/domain/constants/continents';
import type { Country } from '@/domain/entities/country';
import type { ExplorerProgress, MilestoneEvaluation } from '@/domain/entities/progress';
import { ExplorerAvatarIcon } from '@/presentation/assets/ExplorerAvatars';
import { MilestoneBadgeIcon } from '@/presentation/assets/MilestoneBadges';
import { StampCheckIcon, StarIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Card } from '@/presentation/components/Card';
import { ProgressBar } from '@/presentation/components/ProgressBar';
import { ID_COPY } from '@/presentation/copy/idCopy';

export interface PassportViewProps {
  readonly progress: ExplorerProgress;
  readonly milestones: readonly MilestoneEvaluation[];
  readonly countries: readonly Country[];
  readonly onSelectAvatar: (avatarId: AvatarId) => void;
  readonly onNavigateToExplorer: () => void;
}

export function PassportView({
  progress,
  milestones,
  countries,
  onSelectAvatar,
  onNavigateToExplorer,
}: PassportViewProps): ReactElement {
  const countriesByCode = useMemo(() => {
    const map = new Map<string, Country>();
    for (const country of countries) {
      map.set(country.cca2, country);
    }
    return map;
  }, [countries]);

  const unlockedStamps = useMemo(
    () =>
      progress.visitedCountryCodes.map((code) => ({
        code,
        country: countriesByCode.get(code) ?? null,
      })),
    [countriesByCode, progress.visitedCountryCodes],
  );

  return (
    <section aria-labelledby="passport-heading" className="space-y-6">
      <div className="space-y-2">
        <h2 id="passport-heading" className="text-2xl font-extrabold text-ink sm:text-3xl">
          {ID_COPY.passport.heading}
        </h2>
        <p className="max-w-2xl text-base text-ink-muted">{ID_COPY.passport.intro}</p>
      </div>

      <Card className="space-y-5">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <ExplorerAvatarIcon avatarId={progress.avatarId} size="lg" />
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-ink">
              {ID_COPY.passport.avatars[progress.avatarId]}
            </h3>
            <p className="text-sm font-semibold text-ink-muted">
              {ID_COPY.passport.avatarPrivacyNote}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-extrabold text-ink">{ID_COPY.passport.avatarSectionHeading}</p>
          <div
            role="group"
            aria-label={ID_COPY.passport.avatarSectionHeading}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6"
          >
            {EXPLORER_AVATAR_IDS.map((avatarId) => {
              const isSelected = progress.avatarId === avatarId;
              const label = ID_COPY.passport.avatars[avatarId];
              return (
                <button
                  key={avatarId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectAvatar(avatarId);
                  }}
                  className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-colors ${
                    isSelected
                      ? 'border-sky-brand bg-sky-soft text-sky-ink'
                      : 'border-line bg-paper text-ink hover:border-sky-brand'
                  }`}
                >
                  <ExplorerAvatarIcon avatarId={avatarId} size="sm" />
                  <span className="text-xs font-extrabold">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            {ID_COPY.passport.stats.stamps}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-leaf-ink">
            {progress.visitedCountryCodes.length}
          </p>
        </Card>

        <Card className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            {ID_COPY.passport.stats.stars}
          </p>
          <p className="mt-2 inline-flex items-center justify-center gap-1.5 text-3xl font-extrabold text-amber-ink">
            <StarIcon className="h-7 w-7 text-amber-brand" />
            <span>{progress.totalStars}</span>
          </p>
        </Card>

        <Card className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            {ID_COPY.passport.stats.highScore}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-sky-ink">{progress.quizHighScore}</p>
        </Card>

        <Card className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            {ID_COPY.passport.stats.quizzesDone}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-ink">{progress.quizzesCompleted}</p>
        </Card>
      </div>

      <section aria-labelledby="milestones-heading" className="space-y-4">
        <h3 id="milestones-heading" className="text-xl font-extrabold text-ink">
          {ID_COPY.passport.milestonesHeading}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {milestones.map((milestone) => {
            const copy = ID_COPY.passport.milestones[milestone.id];
            return (
              <Card key={milestone.id} className="space-y-4">
                <div className="flex items-start gap-4">
                  <MilestoneBadgeIcon badgeId={milestone.id} unlocked={milestone.unlocked} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-lg font-extrabold text-ink">{copy.title}</h4>
                      <Badge tone={milestone.unlocked ? 'leaf' : 'neutral'}>
                        {milestone.unlocked
                          ? ID_COPY.passport.unlockedLabel
                          : ID_COPY.passport.lockedLabel}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-ink-muted">{copy.description}</p>
                  </div>
                </div>

                <ProgressBar
                  value={milestone.currentValue}
                  max={milestone.targetValue}
                  label={`Kemajuan ${copy.title}`}
                />
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="stamps-heading" className="space-y-4">
        <h3 id="stamps-heading" className="text-xl font-extrabold text-ink">
          {ID_COPY.passport.stampsHeading}
        </h3>

        {unlockedStamps.length === 0 ? (
          <Card className="py-10 text-center">
            <h4 className="text-lg font-extrabold text-ink">{ID_COPY.passport.emptyStampsTitle}</h4>
            <p className="mx-auto mt-2 max-w-md text-base text-ink-muted">
              {ID_COPY.passport.emptyStampsDescription}
            </p>
            <div className="mt-6">
              <Button variant="primary" onClick={onNavigateToExplorer}>
                {ID_COPY.passport.goExploreButton}
              </Button>
            </div>
          </Card>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {unlockedStamps.map(({ code, country }) => (
              <li
                key={code}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-leaf-brand bg-surface p-3.5 text-center"
              >
                {country !== null ? (
                  <img
                    src={country.flagUrl}
                    alt={country.flagAltId}
                    loading="lazy"
                    className="h-12 w-20 rounded-lg border border-line object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-20 items-center justify-center rounded-lg border border-line bg-parchment text-base font-extrabold text-ink">
                    {code}
                  </div>
                )}

                <span className="text-sm font-extrabold text-ink">
                  {country !== null ? country.nameId : code}
                </span>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <Badge tone="leaf">
                    <StampCheckIcon className="h-3.5 w-3.5" />
                    <span>{code}</span>
                  </Badge>
                  {country !== null ? (
                    <span className="text-xs font-bold text-ink-muted">
                      {CONTINENT_LABELS_ID[country.continent]}
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
