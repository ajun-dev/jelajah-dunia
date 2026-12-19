import type { AvatarId } from '@/domain/constants/avatars';
import type { MilestoneBadgeId } from '@/domain/constants/milestones';
import type { QuizMode } from '@/domain/constants/quiz';
import type { CatalogSource } from '@/domain/entities/country';

export const ID_COPY = {
  brand: {
    title: 'JelajahDunia',
    subtitle: 'Atlas Interaktif & Paspor Penjelajah',
    skipToContent: 'Lewati ke konten utama',
    logoAlt: 'Logo bola dunia JelajahDunia',
  },
  navigation: {
    ariaLabel: 'Navigasi utama JelajahDunia',
    explorer: 'Jelajah Negara',
    quiz: 'Kuis Penjelajah',
    passport: 'Paspor & Stiker',
    parental: 'Sudut Orang Tua',
  },
  catalogStatus: {
    badges: {
      api: 'Data Langsung',
      cache: 'Data Tersimpan',
      offline: 'Mode Offline (20 Negara)',
    } as Readonly<Record<CatalogSource, string>>,
    offlineNotice:
      'Kamu sedang memakai buku peta offline berisi 20 negara pilihan. Semua fitur tetap bisa dimainkan tanpa internet!',
    cachedStaleNotice:
      'Koneksi sedang beristirahat, jadi kita memakai data peta yang sudah tersimpan di perangkat ini.',
    loadingTitle: 'Sedang membuka buku peta dunia...',
    loadingHint: 'Tunggu sebentar ya, bendera negara-negara sedang disiapkan.',
    errorTitle: 'Peta belum bisa dibuka saat ini',
    errorDescription: 'Tenang saja, kita bisa mencoba memuat ulang peta sekarang juga.',
    retryButton: 'Coba Lagi',
  },
  explorer: {
    heading: 'Jelajah Negara di Dunia',
    intro: 'Pilih benua atau cari nama negara dan ibu kotanya untuk mengumpulkan stempel paspor.',
    searchLabel: 'Cari nama negara atau ibu kota',
    searchPlaceholder: 'Contoh: Indonesia, Tokyo, Paris...',
    clearSearch: 'Hapus pencarian',
    continentGroupLabel: 'Saring berdasarkan benua',
    visitedBadge: 'Sudah Dikunjungi',
    unvisitedLabel: 'Ketuk untuk menjelajah',
    emptyTitle: 'Negara yang dicari belum ketemu',
    emptyDescription:
      'Coba periksa kembali ejaannya atau pilih "Semua Benua" untuk melihat semua negara.',
    resetFiltersButton: 'Tampilkan Semua Negara',
    showingCount: (shown: number, total: number): string =>
      `Menampilkan ${String(shown)} dari ${String(total)} negara`,
    loadMoreButton: (remaining: number): string =>
      `Tampilkan Lebih Banyak (${String(remaining)} negara lagi)`,
    detail: {
      closeLabel: 'Tutup detail negara',
      capitalLabel: 'Ibu Kota',
      continentLabel: 'Benua',
      populationLabel: 'Jumlah Penduduk',
      languageLabel: 'Bahasa Utama',
      currencyLabel: 'Mata Uang',
      funFactHeading: 'Tahukah Kamu?',
      stampCollectedBanner: 'Hore! Stempel negara ini sudah masuk ke Paspor Penjelajahmu.',
      newStampBanner: 'Selamat! Kamu baru saja mendapatkan stempel baru di Paspor Penjelajah!',
      readAloudButton: 'Bacakan Suara',
      stopReadingButton: 'Hentikan Suara',
      readAloudDisabledHint: 'Bacaan suara sedang dimatikan di Sudut Orang Tua.',
    },
  },
  quiz: {
    heading: 'Kuis Penjelajah',
    intro: 'Ayo uji pengetahuanmu! Pilih permainan yang kamu suka dan kumpulkan bintang.',
    modeGroupLabel: 'Pilih jenis kuis',
    modes: {
      flag: {
        title: 'Tebak Bendera',
        description: 'Lihat benderanya, lalu tebak nama negaranya!',
      },
      capital: {
        title: 'Tebak Ibu Kota',
        description: 'Lihat nama negaranya, lalu tebak ibu kotanya!',
      },
    } as Readonly<Record<QuizMode, { readonly title: string; readonly description: string }>>,
    lengthGroupLabel: 'Pilih jumlah soal',
    lengthOptionLabel: (count: number): string => `${String(count)} Soal`,
    startButton: 'Mulai Kuis',
    questionCounter: (current: number, total: number): string =>
      `Soal ${String(current)} dari ${String(total)}`,
    streakLabel: (streak: number): string => `Beruntun: ${String(streak)}`,
    scoreLabel: (score: number): string => `Benar: ${String(score)}`,
    flagPrompt: 'Bendera negara manakah ini?',
    capitalPrompt: (countryName: string): string => `Apa nama ibu kota negara ${countryName}?`,
    keyboardHint: 'Tips: kamu juga bisa menekan tombol angka 1–4 atau panah di keyboard.',
    correctFeedback: (answer: string): string => `Hebat! Benar sekali, jawabannya ${answer}!`,
    encourageFeedback: (answer: string): string =>
      `Hampir tepat! Jawabannya adalah ${answer}. Ayo lanjut ke soal berikutnya!`,
    nextQuestionButton: 'Soal Berikutnya',
    seeSummaryButton: 'Lihat Hasil Kuis',
    backToSetupButton: 'Ganti Mode Kuis',
    summaryHeading: 'Kuis Selesai! Kamu Hebat!',
    summaryScoreLine: (correct: number, total: number): string =>
      `Kamu menjawab benar ${String(correct)} dari ${String(total)} soal.`,
    summaryStarsLine: (stars: number): string =>
      `Kamu mendapatkan ${String(stars)} bintang baru untuk Paspor Penjelajah!`,
    summaryStreakLine: (bestStreak: number): string =>
      `Jawaban benar beruntun terbaik: ${String(bestStreak)} kali.`,
    playAgainButton: 'Main Lagi',
    notEnoughCountries: 'Belum cukup negara untuk memulai kuis ini.',
  },
  passport: {
    heading: 'Paspor Penjelajah & Buku Stiker',
    intro: 'Setiap negara yang kamu kunjungi akan meninggalkan stempel di paspormu.',
    avatarSectionHeading: 'Pilih Karakter Penjelajahmu',
    avatarPrivacyNote: 'Tanpa nama asli dan tanpa foto pribadi — cukup pilih gambar kesukaanmu!',
    avatars: {
      compass: 'Kompas Petualang',
      owl: 'Burung Hantu Pintar',
      rocket: 'Roket Ceria',
      turtle: 'Penyu Penjelajah',
      star: 'Bintang Cerah',
      leaf: 'Daun Rimba',
    } as Readonly<Record<AvatarId, string>>,
    stats: {
      stamps: 'Stempel Negara',
      stars: 'Total Bintang',
      highScore: 'Skor Kuis Tertinggi',
      quizzesDone: 'Kuis Selesai',
    },
    milestonesHeading: 'Lencana Prestasi',
    milestones: {
      beginner_explorer: {
        title: 'Penjelajah Pemula',
        description: 'Kunjungi 3 negara berbeda di atlas.',
      },
      asia_friend: {
        title: 'Sahabat Asia',
        description: 'Kumpulkan 5 stempel negara dari benua Asia.',
      },
      flag_master: {
        title: 'Ahli Bendera',
        description: 'Raih skor tertinggi minimal 5 jawaban benar di kuis.',
      },
      world_captain: {
        title: 'Kapten Dunia',
        description: 'Kumpulkan 10 stempel dan kunjungi semua 5 benua.',
      },
    } as Readonly<
      Record<MilestoneBadgeId, { readonly title: string; readonly description: string }>
    >,
    unlockedLabel: 'Terbuka',
    lockedLabel: 'Belum Terbuka',
    stampsHeading: 'Koleksi Stempel Negara',
    emptyStampsTitle: 'Paspormu masih kosong',
    emptyStampsDescription:
      'Buka halaman Jelajah Negara lalu ketuk salah satu negara untuk mendapatkan stempel pertamamu!',
    goExploreButton: 'Mulai Jelajah Negara',
  },
  parental: {
    dialogTitle: 'Sudut Orang Tua',
    closeLabel: 'Tutup Sudut Orang Tua',
    gateHeading: 'Verifikasi Orang Tua',
    gateDescription:
      'Jawab soal perkalian singkat berikut untuk membuka pengaturan suara serta cadangan data kemajuan anak.',
    gateQuestion: (left: number, right: number): string =>
      `Berapakah hasil dari ${String(left)} × ${String(right)}?`,
    gateInputLabel: 'Jawaban perkalian',
    gateSubmitButton: 'Buka Pengaturan',
    gateNewQuestionButton: 'Ganti Soal',
    gateWrongFeedback: 'Jawaban belum tepat. Silakan coba lagi atau ganti soal baru.',
    privacyBadge: 'Aman untuk Anak — Tanpa Akun, Tanpa Pelacak, Tanpa Data Pribadi',
    audioHeading: 'Pengaturan Suara & Bacaan',
    soundEffectsLabel: 'Efek suara kuis dan stempel',
    soundEffectsHint: 'Nada lembut saat menjawab kuis atau membuka stempel baru.',
    readAloudLabel: 'Tombol "Bacakan Suara" di halaman negara',
    readAloudHint: 'Membacakan fakta negara memakai suara Bahasa Indonesia perangkat.',
    dataHeading: 'Cadangan & Pemulihan Kemajuan',
    exportButton: 'Unduh Cadangan (JSON)',
    exportSuccess: 'Berkas cadangan kemajuan berhasil diunduh.',
    importLabel: 'Muat Berkas Cadangan (.json)',
    resetHeading: 'Mulai Ulang Semua Kemajuan',
    resetDescription:
      'Menghapus semua stempel, bintang, dan skor kuis di perangkat ini secara permanen.',
    resetButton: 'Hapus Semua Kemajuan',
    resetConfirmPrompt: 'Apakah Anda yakin ingin menghapus semua stempel dan bintang?',
    resetConfirmYes: 'Ya, Hapus Semuanya',
    resetConfirmCancel: 'Batal',
    resetSuccess: 'Semua kemajuan berhasil diatur ulang dari awal.',
  },
  errorBoundary: {
    title: 'Ups! Peta sedang beristirahat sebentar',
    description:
      'Terjadi kendala kecil di halaman ini. Kemajuan belajarmu tetap aman. Klik tombol di bawah untuk memuat ulang.',
    reloadButton: 'Muat Ulang JelajahDunia',
  },
} as const;
