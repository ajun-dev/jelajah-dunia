import { z } from 'zod';
import { EXPLORER_AVATAR_IDS } from '@/domain/constants/avatars';
import { PROGRESS_SCHEMA_VERSION, type ExplorerProgress } from '@/domain/entities/progress';

const MAX_REASONABLE_STARS = 100_000;
const MAX_REASONABLE_COUNTRIES = 300;
const MAX_REASONABLE_HIGH_SCORE = 100;
const MAX_REASONABLE_QUIZZES = 100_000;

/**
 * Strict schema enforcing ISO/IEC 29100 privacy-by-design: unexpected keys (such as
 * real names, emails, or birthdates) are rejected rather than silently stored.
 */
export const ExplorerProgressSchema = z
  .object({
    schemaVersion: z.literal(PROGRESS_SCHEMA_VERSION, {
      error: 'Versi berkas kemajuan tidak dikenali. Gunakan berkas cadangan dari JelajahDunia.',
    }),
    avatarId: z.enum(EXPLORER_AVATAR_IDS, {
      error: 'Pilihan avatar penjelajah tidak dikenali.',
    }),
    visitedCountryCodes: z
      .array(
        z
          .string()
          .regex(
            /^[A-Z]{2}$/,
            'Kode stempel negara harus terdiri dari 2 huruf besar (misalnya ID).',
          ),
      )
      .max(MAX_REASONABLE_COUNTRIES, 'Jumlah stempel negara melebihi batas wajar.')
      .transform((codes) => Array.from(new Set(codes))),
    totalStars: z
      .number({ error: 'Jumlah bintang harus berupa angka.' })
      .int('Jumlah bintang harus berupa bilangan bulat.')
      .min(0, 'Jumlah bintang tidak boleh kurang dari nol.')
      .max(MAX_REASONABLE_STARS, 'Jumlah bintang melebihi batas wajar.'),
    quizHighScore: z
      .number({ error: 'Skor tertinggi kuis harus berupa angka.' })
      .int('Skor tertinggi kuis harus berupa bilangan bulat.')
      .min(0, 'Skor tertinggi tidak boleh kurang dari nol.')
      .max(MAX_REASONABLE_HIGH_SCORE, 'Skor tertinggi melebihi batas wajar.'),
    quizzesCompleted: z
      .number({ error: 'Jumlah kuis selesai harus berupa angka.' })
      .int('Jumlah kuis selesai harus berupa bilangan bulat.')
      .min(0, 'Jumlah kuis selesai tidak boleh kurang dari nol.')
      .max(MAX_REASONABLE_QUIZZES, 'Jumlah kuis selesai melebihi batas wajar.'),
    audioPreferences: z
      .object({
        soundEffectsEnabled: z.boolean({
          error: 'Pengaturan efek suara harus bernilai aktif atau nonaktif.',
        }),
        readAloudEnabled: z.boolean({
          error: 'Pengaturan bacaan suara harus bernilai aktif atau nonaktif.',
        }),
      })
      .strict(),
  })
  .strict();

export type ValidatedExplorerProgress = z.infer<typeof ExplorerProgressSchema>;

export function parseExplorerProgress(
  input: unknown,
):
  | { readonly ok: true; readonly data: ExplorerProgress }
  | { readonly ok: false; readonly message: string } {
  const result = ExplorerProgressSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: result.data };
  }

  const firstIssue = result.error.issues[0];
  if (firstIssue?.code === 'unrecognized_keys') {
    return {
      ok: false,
      message: 'Berkas kemajuan memuat data tambahan yang tidak diizinkan demi privasi anak.',
    };
  }

  const friendlyMessage =
    firstIssue?.message ??
    'Format berkas kemajuan belum sesuai. Pastikan berkas berasal dari tombol Ekspor di JelajahDunia.';

  return { ok: false, message: friendlyMessage };
}
