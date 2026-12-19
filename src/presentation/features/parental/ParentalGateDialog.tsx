import { useId, useState, type ChangeEvent, type ReactElement, type SyntheticEvent } from 'react';
import type { ImportProgressOutcome } from '@/application/hooks/useExplorerProgress';
import type { AudioPreferences } from '@/domain/entities/progress';
import {
  createParentalChallenge,
  evaluateParentalChallenge,
  type ParentalChallenge,
} from '@/domain/services/parentalGate';
import { LockIcon } from '@/presentation/assets/UiIcons';
import { Badge } from '@/presentation/components/Badge';
import { Button } from '@/presentation/components/Button';
import { Dialog } from '@/presentation/components/Dialog';
import { ID_COPY } from '@/presentation/copy/idCopy';

export interface ParentalGateDialogProps {
  readonly open: boolean;
  readonly audioPreferences: AudioPreferences;
  readonly onUpdateAudio: (patch: Partial<AudioPreferences>) => void;
  readonly onExportJson: () => string;
  readonly onImportJson: (rawJson: string) => ImportProgressOutcome;
  readonly onResetProgress: () => void;
  readonly onClose: () => void;
  readonly challengeFactory?: () => ParentalChallenge;
}

interface StatusMessage {
  readonly tone: 'success' | 'error';
  readonly text: string;
}

export function ParentalGateDialog({
  open,
  audioPreferences,
  onUpdateAudio,
  onExportJson,
  onImportJson,
  onResetProgress,
  onClose,
  challengeFactory = createParentalChallenge,
}: ParentalGateDialogProps): ReactElement | null {
  const answerInputId = useId();
  const importInputId = useId();

  const [challenge, setChallenge] = useState<ParentalChallenge>(() => challengeFactory());
  const [answerInput, setAnswerInput] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<StatusMessage | null>(null);

  const handleClose = (): void => {
    setIsUnlocked(false);
    setAnswerInput('');
    setGateError(null);
    setConfirmingReset(false);
    setStatusMessage(null);
    setChallenge(challengeFactory());
    onClose();
  };

  const handleGateSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (evaluateParentalChallenge(challenge, answerInput)) {
      setIsUnlocked(true);
      setGateError(null);
      setAnswerInput('');
      return;
    }

    setGateError(ID_COPY.parental.gateWrongFeedback);
  };

  const handleNewChallenge = (): void => {
    setChallenge(challengeFactory());
    setAnswerInput('');
    setGateError(null);
  };

  const handleExport = (): void => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jelajahdunia-kemajuan.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setStatusMessage({
      tone: 'success',
      text: ID_COPY.parental.exportSuccess,
    });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (file === undefined) {
      return;
    }

    try {
      const content = await file.text();
      const outcome = onImportJson(content);
      setStatusMessage({
        tone: outcome.ok ? 'success' : 'error',
        text: outcome.message,
      });
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Berkas gagal dibaca. Silakan coba pilih berkas JSON kembali.',
      });
    } finally {
      event.target.value = '';
    }
  };

  const handleConfirmReset = (): void => {
    onResetProgress();
    setConfirmingReset(false);
    setStatusMessage({
      tone: 'success',
      text: ID_COPY.parental.resetSuccess,
    });
  };

  return (
    <Dialog
      open={open}
      title={ID_COPY.parental.dialogTitle}
      closeLabel={ID_COPY.parental.closeLabel}
      onClose={handleClose}
    >
      {!isUnlocked ? (
        <form onSubmit={handleGateSubmit} className="space-y-5" noValidate>
          <div className="flex items-start gap-3 rounded-2xl border-2 border-sky-brand bg-sky-soft p-4 text-sky-ink">
            <LockIcon className="mt-0.5 h-6 w-6 shrink-0" />
            <div className="space-y-1">
              <h3 className="text-base font-extrabold">{ID_COPY.parental.gateHeading}</h3>
              <p className="text-sm font-medium">{ID_COPY.parental.gateDescription}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xl font-extrabold text-ink">
              {ID_COPY.parental.gateQuestion(challenge.leftFactor, challenge.rightFactor)}
            </p>
            <label htmlFor={answerInputId} className="block text-sm font-bold text-ink-muted">
              {ID_COPY.parental.gateInputLabel}
            </label>
            <input
              id={answerInputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={answerInput}
              onChange={(event) => {
                setAnswerInput(event.target.value);
              }}
              className="min-h-12 w-full rounded-2xl border-2 border-line-strong bg-surface px-4 py-2 text-lg font-extrabold text-ink focus:border-sky-brand"
            />
          </div>

          <div aria-live="polite">
            {gateError !== null ? (
              <p
                role="alert"
                className="rounded-2xl border-2 border-coral-brand bg-coral-soft px-4 py-2.5 text-sm font-bold text-coral-ink"
              >
                {gateError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="primary">
              {ID_COPY.parental.gateSubmitButton}
            </Button>
            <Button variant="secondary" onClick={handleNewChallenge}>
              {ID_COPY.parental.gateNewQuestionButton}
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <Badge tone="leaf">{ID_COPY.parental.privacyBadge}</Badge>

          <section aria-labelledby="parent-audio-heading" className="space-y-3">
            <h3 id="parent-audio-heading" className="text-lg font-extrabold text-ink">
              {ID_COPY.parental.audioHeading}
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-line bg-surface p-4">
                <div>
                  <p className="text-base font-extrabold text-ink">
                    {ID_COPY.parental.soundEffectsLabel}
                  </p>
                  <p className="text-sm font-medium text-ink-muted">
                    {ID_COPY.parental.soundEffectsHint}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioPreferences.soundEffectsEnabled}
                  aria-label={ID_COPY.parental.soundEffectsLabel}
                  onClick={() => {
                    onUpdateAudio({ soundEffectsEnabled: !audioPreferences.soundEffectsEnabled });
                  }}
                  className={`inline-flex min-h-12 min-w-20 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-sm font-extrabold transition-colors ${
                    audioPreferences.soundEffectsEnabled
                      ? 'border-leaf-brand-dark bg-leaf-brand text-white'
                      : 'border-line-strong bg-parchment text-ink'
                  }`}
                >
                  {audioPreferences.soundEffectsEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-line bg-surface p-4">
                <div>
                  <p className="text-base font-extrabold text-ink">
                    {ID_COPY.parental.readAloudLabel}
                  </p>
                  <p className="text-sm font-medium text-ink-muted">
                    {ID_COPY.parental.readAloudHint}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioPreferences.readAloudEnabled}
                  aria-label={ID_COPY.parental.readAloudLabel}
                  onClick={() => {
                    onUpdateAudio({ readAloudEnabled: !audioPreferences.readAloudEnabled });
                  }}
                  className={`inline-flex min-h-12 min-w-20 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-sm font-extrabold transition-colors ${
                    audioPreferences.readAloudEnabled
                      ? 'border-leaf-brand-dark bg-leaf-brand text-white'
                      : 'border-line-strong bg-parchment text-ink'
                  }`}
                >
                  {audioPreferences.readAloudEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            </div>
          </section>

          <section aria-labelledby="parent-data-heading" className="space-y-3">
            <h3 id="parent-data-heading" className="text-lg font-extrabold text-ink">
              {ID_COPY.parental.dataHeading}
            </h3>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="primary" onClick={handleExport}>
                {ID_COPY.parental.exportButton}
              </Button>

              <label
                htmlFor={importInputId}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-line-strong bg-surface px-5 py-2.5 text-base font-bold text-ink hover:bg-parchment"
              >
                <span>{ID_COPY.parental.importLabel}</span>
                <input
                  id={importInputId}
                  type="file"
                  accept=".json,application/json"
                  onChange={(event) => {
                    void handleImportFile(event);
                  }}
                  className="sr-only"
                />
              </label>
            </div>
          </section>

          <div aria-live="polite">
            {statusMessage !== null ? (
              <p
                role="status"
                className={`rounded-2xl border-2 px-4 py-3 text-sm font-bold ${
                  statusMessage.tone === 'success'
                    ? 'border-leaf-brand bg-leaf-soft text-leaf-ink'
                    : 'border-coral-brand bg-coral-soft text-coral-ink'
                }`}
              >
                {statusMessage.text}
              </p>
            ) : null}
          </div>

          <section
            aria-labelledby="parent-reset-heading"
            className="space-y-3 rounded-2xl border-2 border-coral-brand bg-coral-soft p-4"
          >
            <h3 id="parent-reset-heading" className="text-base font-extrabold text-coral-ink">
              {ID_COPY.parental.resetHeading}
            </h3>
            <p className="text-sm font-medium text-ink">{ID_COPY.parental.resetDescription}</p>

            {!confirmingReset ? (
              <Button
                variant="danger"
                onClick={() => {
                  setConfirmingReset(true);
                }}
              >
                {ID_COPY.parental.resetButton}
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-extrabold text-coral-ink">
                  {ID_COPY.parental.resetConfirmPrompt}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="danger" onClick={handleConfirmReset}>
                    {ID_COPY.parental.resetConfirmYes}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setConfirmingReset(false);
                    }}
                  >
                    {ID_COPY.parental.resetConfirmCancel}
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </Dialog>
  );
}
