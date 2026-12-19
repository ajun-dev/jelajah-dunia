import { useState, type ReactElement } from 'react';
import { AppServicesProvider, type AppServices } from '@/application/context/AppServicesContext';
import { useCountryCatalog } from '@/application/hooks/useCountryCatalog';
import { useExplorerProgress } from '@/application/hooks/useExplorerProgress';
import { useNarration } from '@/application/hooks/useNarration';
import type { ParentalChallenge } from '@/domain/services/parentalGate';
import { ExplorerAvatarIcon } from '@/presentation/assets/ExplorerAvatars';
import { LockIcon, StampCheckIcon, StarIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { ErrorBoundary } from '@/presentation/components/ErrorBoundary';
import { ID_COPY } from '@/presentation/copy/idCopy';
import { CountryExplorerView } from '@/presentation/features/explorer/CountryExplorerView';
import { ParentalGateDialog } from '@/presentation/features/parental/ParentalGateDialog';
import { PassportView } from '@/presentation/features/passport/PassportView';
import { QuizView } from '@/presentation/features/quiz/QuizView';

type ActiveTab = 'explorer' | 'quiz' | 'passport';

export interface AppProps {
  readonly services?: AppServices;
  readonly quizRandom?: () => number;
  readonly parentalChallengeFactory?: () => ParentalChallenge;
}

interface JelajahDuniaShellProps {
  readonly quizRandom?: () => number;
  readonly parentalChallengeFactory?: () => ParentalChallenge;
}

function JelajahDuniaShell({
  quizRandom,
  parentalChallengeFactory,
}: JelajahDuniaShellProps): ReactElement {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explorer');
  const [parentalDialogOpen, setParentalDialogOpen] = useState(false);

  const catalog = useCountryCatalog();
  const explorer = useExplorerProgress(catalog.countries);
  const narration = useNarration(explorer.progress.audioPreferences.readAloudEnabled);

  const catalogBadgeTone = catalog.source === 'offline' ? 'amber' : 'leaf';

  const quizProps =
    quizRandom !== undefined
      ? {
          countries: catalog.countries,
          soundEffectsEnabled: explorer.progress.audioPreferences.soundEffectsEnabled,
          onQuizCompleted: explorer.completeQuiz,
          random: quizRandom,
        }
      : {
          countries: catalog.countries,
          soundEffectsEnabled: explorer.progress.audioPreferences.soundEffectsEnabled,
          onQuizCompleted: explorer.completeQuiz,
        };

  const parentalProps =
    parentalChallengeFactory !== undefined
      ? {
          open: parentalDialogOpen,
          audioPreferences: explorer.progress.audioPreferences,
          onUpdateAudio: explorer.updateAudio,
          onExportJson: explorer.exportProgressJson,
          onImportJson: explorer.importProgressJson,
          onResetProgress: explorer.resetProgress,
          onClose: () => {
            setParentalDialogOpen(false);
          },
          challengeFactory: parentalChallengeFactory,
        }
      : {
          open: parentalDialogOpen,
          audioPreferences: explorer.progress.audioPreferences,
          onUpdateAudio: explorer.updateAudio,
          onExportJson: explorer.exportProgressJson,
          onImportJson: explorer.importProgressJson,
          onResetProgress: explorer.resetProgress,
          onClose: () => {
            setParentalDialogOpen(false);
          },
        };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-sky-brand focus:px-4 focus:py-3 focus:font-bold focus:text-white"
      >
        {ID_COPY.brand.skipToContent}
      </a>

      <header className="border-b-2 border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.svg"
              alt={ID_COPY.brand.logoAlt}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0"
            />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {ID_COPY.brand.title}
              </h1>
              <p className="text-sm font-semibold text-ink-muted">{ID_COPY.brand.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {catalog.status === 'ready' ? (
              <Badge tone={catalogBadgeTone}>{ID_COPY.catalogStatus.badges[catalog.source]}</Badge>
            ) : null}

            <div className="flex items-center gap-2 rounded-full border-2 border-line bg-paper px-3 py-1.5">
              <ExplorerAvatarIcon avatarId={explorer.progress.avatarId} size="sm" />
              <span className="inline-flex items-center gap-1 text-sm font-extrabold text-leaf-ink">
                <StampCheckIcon className="h-4 w-4" />
                <span>{explorer.progress.visitedCountryCodes.length}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-ink">
                <StarIcon className="h-4 w-4 text-amber-brand" />
                <span>{explorer.progress.totalStars}</span>
              </span>
            </div>

            <Button
              variant="secondary"
              onClick={() => {
                setParentalDialogOpen(true);
              }}
            >
              <LockIcon className="h-4 w-4" />
              <span>{ID_COPY.navigation.parental}</span>
            </Button>
          </div>
        </div>

        <nav
          aria-label={ID_COPY.navigation.ariaLabel}
          className="border-t border-line bg-parchment"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2.5 px-4 py-3 sm:px-6">
            <Button
              variant={activeTab === 'explorer' ? 'primary' : 'secondary'}
              aria-current={activeTab === 'explorer' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('explorer');
              }}
            >
              {ID_COPY.navigation.explorer}
            </Button>
            <Button
              variant={activeTab === 'quiz' ? 'primary' : 'secondary'}
              aria-current={activeTab === 'quiz' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('quiz');
              }}
            >
              {ID_COPY.navigation.quiz}
            </Button>
            <Button
              variant={activeTab === 'passport' ? 'primary' : 'secondary'}
              aria-current={activeTab === 'passport' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('passport');
              }}
            >
              {ID_COPY.navigation.passport}
            </Button>
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'explorer' ? (
          <CountryExplorerView
            status={catalog.status}
            countries={catalog.countries}
            source={catalog.source}
            problemDetails={catalog.problemDetails}
            visitedCodes={explorer.progress.visitedCountryCodes}
            narrationSupported={narration.isSupported}
            narrationAvailable={narration.isAvailable}
            onVisitCountry={explorer.visitCountry}
            onSpeak={narration.speak}
            onStopSpeaking={narration.stop}
            onReload={catalog.reload}
          />
        ) : null}

        {activeTab === 'quiz' ? <QuizView {...quizProps} /> : null}

        {activeTab === 'passport' ? (
          <PassportView
            progress={explorer.progress}
            milestones={explorer.milestones}
            countries={catalog.countries}
            onSelectAvatar={explorer.changeAvatar}
            onNavigateToExplorer={() => {
              setActiveTab('explorer');
            }}
          />
        ) : null}
      </main>

      <footer className="border-t-2 border-line bg-surface py-5 text-center text-sm font-semibold text-ink-muted">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          JelajahDunia v1.0.0 — Belajar geografi dengan aman, tanpa iklan dan tanpa data pribadi.
        </div>
      </footer>

      <ParentalGateDialog {...parentalProps} />
    </div>
  );
}

export function App({ services, quizRandom, parentalChallengeFactory }: AppProps): ReactElement {
  const providerProps = services !== undefined ? { services } : {};
  const shellProps: JelajahDuniaShellProps = {
    ...(quizRandom !== undefined ? { quizRandom } : {}),
    ...(parentalChallengeFactory !== undefined ? { parentalChallengeFactory } : {}),
  };

  return (
    <ErrorBoundary>
      <AppServicesProvider {...providerProps}>
        <JelajahDuniaShell {...shellProps} />
      </AppServicesProvider>
    </ErrorBoundary>
  );
}
