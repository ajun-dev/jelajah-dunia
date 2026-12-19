import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import type { AppServices } from '@/application/context/AppServicesContext';
import type { SoundCue } from '@/domain/ports/audioFeedback';
import { createDefaultProgress } from '@/domain/services/passportService';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';
import { InMemoryProgressRepository } from '@/infrastructure/storage/inMemoryProgressRepository';

function createDeterministicRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

function createTestServices(overrides?: {
  readonly source?: 'api' | 'offline';
  readonly speechSupported?: boolean;
}): {
  readonly services: AppServices;
  readonly spokenTexts: string[];
  readonly playedCues: SoundCue[];
  readonly progressRepository: InMemoryProgressRepository;
} {
  const spokenTexts: string[] = [];
  const playedCues: SoundCue[] = [];
  const progressRepository = new InMemoryProgressRepository();
  const source = overrides?.source ?? 'api';
  const speechSupported = overrides?.speechSupported ?? true;

  const services: AppServices = {
    catalogProvider: {
      loadCountries: vi.fn().mockResolvedValue({
        countries: OFFLINE_COUNTRIES,
        source,
        fetchedAtIso: '2026-12-19T12:00:00.000Z',
      }),
    },
    progressRepository,
    speechNarrator: {
      isSupported: () => speechSupported,
      speak: (text: string) => {
        spokenTexts.push(text);
      },
      cancel: vi.fn(),
    },
    soundPlayer: {
      isSupported: () => true,
      playTone: (cue: SoundCue) => {
        playedCues.push(cue);
      },
    },
  };

  return { services, spokenTexts, playedCues, progressRepository };
}

describe('JelajahDunia end-to-end integration flows', () => {
  it('explores countries, collects passport stamp, reads aloud in id-ID, and displays stamp in Passport', async () => {
    const user = userEvent.setup();
    const { services, spokenTexts, playedCues } = createTestServices({ source: 'offline' });

    render(<App services={services} />);

    // Offline notice is rendered cleanly
    expect(
      await screen.findByText(/buku peta offline berisi 20 negara pilihan/i),
    ).toBeInTheDocument();

    // Filter by continent Asia
    await user.click(screen.getByRole('button', { name: 'Asia' }));
    expect(screen.getByRole('button', { name: /Indonesia/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Prancis/i })).not.toBeInTheDocument();

    // Open Indonesia country detail dialog
    await user.click(screen.getByRole('button', { name: /Indonesia/i }));
    const dialog = screen.getByRole('dialog', { name: 'Indonesia' });
    expect(within(dialog).getByText('Jakarta')).toBeInTheDocument();
    expect(within(dialog).getByText(/stempel baru di Paspor Penjelajah/i)).toBeInTheDocument();
    expect(playedCues).toContain('stamp');

    // Trigger Web Speech narration
    await user.click(within(dialog).getByRole('button', { name: /Bacakan Suara/i }));
    expect(spokenTexts).toHaveLength(1);
    expect(spokenTexts[0]).toContain('Indonesia');
    expect(spokenTexts[0]).toContain('Jakarta');

    // Close dialog and inspect Passport view
    await user.click(within(dialog).getByRole('button', { name: /Tutup detail negara/i }));
    await user.click(screen.getByRole('button', { name: /Paspor & Stiker/i }));

    expect(screen.getByRole('heading', { name: /Paspor Penjelajah/i })).toBeInTheDocument();
    expect(screen.getByText('Indonesia')).toBeInTheDocument();
    expect(screen.getByText('ID')).toBeInTheDocument();

    // Select a different anonymous avatar
    await user.click(screen.getByRole('button', { name: /Burung Hantu Pintar/i }));
    expect(screen.getByRole('button', { name: /Burung Hantu Pintar/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('completes a 5-question Flag Quiz using keyboard number keys and awards stars to Passport', async () => {
    const user = userEvent.setup();
    const { services, progressRepository } = createTestServices();

    render(<App services={services} quizRandom={createDeterministicRandom(21)} />);

    await screen.findByRole('button', { name: /Indonesia/i });
    await user.click(screen.getByRole('button', { name: /Kuis Penjelajah/i }));
    await user.click(screen.getByRole('button', { name: /Mulai Kuis/i }));

    for (let step = 1; step <= 5; step += 1) {
      expect(screen.getByText(`Soal ${String(step)} dari 5`)).toBeInTheDocument();
      // Answer using keyboard shortcut '1'
      await user.keyboard('1');

      const nextButtonLabel = step === 5 ? /Lihat Hasil Kuis/i : /Soal Berikutnya/i;
      await user.click(screen.getByRole('button', { name: nextButtonLabel }));
    }

    expect(screen.getByRole('heading', { name: /Kuis Selesai/i })).toBeInTheDocument();

    const saved = progressRepository.load();
    expect(saved.quizzesCompleted).toBe(1);
    expect(saved.totalStars).toBeGreaterThanOrEqual(1);
  });

  it('protects Sudut Orang Tua behind arithmetic Parental Gate and supports audio toggle, validated import, and safe reset', async () => {
    const user = userEvent.setup();
    const { services, progressRepository } = createTestServices();
    progressRepository.save({
      ...createDefaultProgress(),
      visitedCountryCodes: ['ID', 'JP'],
      totalStars: 5,
    });

    render(
      <App
        services={services}
        parentalChallengeFactory={() => ({
          leftFactor: 7,
          rightFactor: 4,
          expectedAnswer: 28,
        })}
      />,
    );

    await screen.findByRole('button', { name: /Indonesia/i });
    await user.click(screen.getByRole('button', { name: /Sudut Orang Tua/i }));

    const dialog = screen.getByRole('dialog', { name: /Sudut Orang Tua/i });
    expect(within(dialog).getByText(/7 × 4/)).toBeInTheDocument();

    // Wrong answer keeps settings locked
    const answerField = within(dialog).getByLabelText(/Jawaban perkalian/i);
    await user.type(answerField, '25');
    await user.click(within(dialog).getByRole('button', { name: /Buka Pengaturan/i }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent(/belum tepat/i);

    // Correct answer unlocks parental controls
    await user.clear(answerField);
    await user.type(answerField, '28');
    await user.click(within(dialog).getByRole('button', { name: /Buka Pengaturan/i }));

    const soundSwitch = within(dialog).getByRole('switch', {
      name: /Efek suara kuis dan stempel/i,
    });
    expect(soundSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(soundSwitch);
    expect(progressRepository.load().audioPreferences.soundEffectsEnabled).toBe(false);

    // Reject JSON import containing disallowed PII field
    const importInput = within(dialog).getByLabelText(/Muat Berkas Cadangan/i);
    const invalidFile = new File(
      [JSON.stringify({ ...createDefaultProgress(), childName: 'Tidak Boleh' })],
      'pii.json',
      { type: 'application/json' },
    );
    await user.upload(importInput, invalidFile);
    expect(within(dialog).getByRole('status')).toHaveTextContent(/privasi anak/i);

    // Safe two-step reset clears progress
    await user.click(within(dialog).getByRole('button', { name: /Hapus Semua Kemajuan/i }));
    await user.click(within(dialog).getByRole('button', { name: /Ya, Hapus Semuanya/i }));
    expect(progressRepository.load().visitedCountryCodes).toEqual([]);
    expect(progressRepository.load().totalStars).toBe(0);
  });
});
