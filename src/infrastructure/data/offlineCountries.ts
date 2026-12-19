import { CONTINENT_LABELS_ID, type ExplorableContinent } from '@/domain/constants/continents';
import type { Country } from '@/domain/entities/country';
import { buildSafeFallbackFlagDataUri } from '@/infrastructure/schemas/countryApiSchema';

interface CuratedCountrySeed {
  readonly cca2: string;
  readonly nameId: string;
  readonly commonNameEn: string;
  readonly capital: string;
  readonly continent: ExplorableContinent;
  readonly population: number;
  readonly primaryLanguage: string;
  readonly currencyCode: string;
  readonly currencyName: string;
  readonly currencySymbol: string;
  readonly funFactId: string;
  readonly flagColors: readonly [string, string, string];
  readonly flagOrientation: 'horizontal' | 'vertical';
}

const CURATED_COUNTRY_SEEDS: readonly CuratedCountrySeed[] = [
  {
    cca2: 'ID',
    nameId: 'Indonesia',
    commonNameEn: 'Indonesia',
    capital: 'Jakarta',
    continent: 'Asia',
    population: 277_534_122,
    primaryLanguage: 'Bahasa Indonesia',
    currencyCode: 'IDR',
    currencyName: 'Rupiah Indonesia',
    currencySymbol: 'Rp',
    funFactId:
      'Indonesia adalah negara kepulauan terbesar di dunia dengan lebih dari 17.000 pulau dan rumah bagi komodo!',
    flagColors: ['#DC2626', '#DC2626', '#FFFFFF'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'JP',
    nameId: 'Jepang',
    commonNameEn: 'Japan',
    capital: 'Tokyo',
    continent: 'Asia',
    population: 123_294_513,
    primaryLanguage: 'Bahasa Jepang',
    currencyCode: 'JPY',
    currencyName: 'Yen Jepang',
    currencySymbol: '¥',
    funFactId:
      'Jepang terkenal dengan bunga sakura yang mekar indah di musim semi dan kereta cepat Shinkansen!',
    flagColors: ['#FFFFFF', '#DC2626', '#FFFFFF'],
    flagOrientation: 'vertical',
  },
  {
    cca2: 'KR',
    nameId: 'Korea Selatan',
    commonNameEn: 'South Korea',
    capital: 'Seoul',
    continent: 'Asia',
    population: 51_784_059,
    primaryLanguage: 'Bahasa Korea',
    currencyCode: 'KRW',
    currencyName: 'Won Korea Selatan',
    currencySymbol: '₩',
    funFactId:
      'Aksara Korea bernama Hangul diciptakan khusus agar mudah dibaca dan dipelajari oleh semua orang!',
    flagColors: ['#FFFFFF', '#1D4ED8', '#DC2626'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'TH',
    nameId: 'Thailand',
    commonNameEn: 'Thailand',
    capital: 'Bangkok',
    continent: 'Asia',
    population: 71_801_279,
    primaryLanguage: 'Bahasa Thai',
    currencyCode: 'THB',
    currencyName: 'Baht Thailand',
    currencySymbol: '฿',
    funFactId:
      'Thailand dijuluki Negeri Gajah Putih dan memiliki pasar terapung yang ramai di atas perahu!',
    flagColors: ['#DC2626', '#1E3A8A', '#DC2626'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'IN',
    nameId: 'India',
    commonNameEn: 'India',
    capital: 'New Delhi',
    continent: 'Asia',
    population: 1_428_627_663,
    primaryLanguage: 'Bahasa Hindi',
    currencyCode: 'INR',
    currencyName: 'Rupee India',
    currencySymbol: '₹',
    funFactId:
      'Permainan catur dan angka nol yang kita pakai saat berhitung pertama kali lahir di India!',
    flagColors: ['#F97316', '#FFFFFF', '#15803D'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'SA',
    nameId: 'Arab Saudi',
    commonNameEn: 'Saudi Arabia',
    capital: 'Riyadh',
    continent: 'Asia',
    population: 36_947_025,
    primaryLanguage: 'Bahasa Arab',
    currencyCode: 'SAR',
    currencyName: 'Riyal Saudi',
    currencySymbol: '﷼',
    funFactId:
      'Arab Saudi memiliki gurun pasir luas bernama Rub al-Khali dan menjadi tujuan utama jutaan peziarah setiap tahun!',
    flagColors: ['#15803D', '#166534', '#15803D'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'FR',
    nameId: 'Prancis',
    commonNameEn: 'France',
    capital: 'Paris',
    continent: 'Europe',
    population: 68_170_228,
    primaryLanguage: 'Bahasa Prancis',
    currencyCode: 'EUR',
    currencyName: 'Euro',
    currencySymbol: '€',
    funFactId:
      'Di Paris berdiri Menara Eiffel dari besi yang tingginya bisa sedikit bertambah saat cuaca sangat panas!',
    flagColors: ['#1D4ED8', '#FFFFFF', '#DC2626'],
    flagOrientation: 'vertical',
  },
  {
    cca2: 'IT',
    nameId: 'Italia',
    commonNameEn: 'Italy',
    capital: 'Roma',
    continent: 'Europe',
    population: 58_870_762,
    primaryLanguage: 'Bahasa Italia',
    currencyCode: 'EUR',
    currencyName: 'Euro',
    currencySymbol: '€',
    funFactId:
      'Jika dilihat di peta dunia, bentuk negara Italia sangat mirip seperti sepatu bot yang tinggi!',
    flagColors: ['#15803D', '#FFFFFF', '#DC2626'],
    flagOrientation: 'vertical',
  },
  {
    cca2: 'GB',
    nameId: 'Inggris Raya',
    commonNameEn: 'United Kingdom',
    capital: 'London',
    continent: 'Europe',
    population: 67_736_802,
    primaryLanguage: 'Bahasa Inggris',
    currencyCode: 'GBP',
    currencyName: 'Pound Sterling',
    currencySymbol: '£',
    funFactId:
      'Di London ada menara jam besar terkenal bernama Big Ben dan bus tingkat berwarna merah cerah!',
    flagColors: ['#1E3A8A', '#DC2626', '#1E3A8A'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'NL',
    nameId: 'Belanda',
    commonNameEn: 'Netherlands',
    capital: 'Amsterdam',
    continent: 'Europe',
    population: 17_879_488,
    primaryLanguage: 'Bahasa Belanda',
    currencyCode: 'EUR',
    currencyName: 'Euro',
    currencySymbol: '€',
    funFactId:
      'Belanda terkenal dengan kincir angin, taman bunga tulip warna-warni, dan jumlah sepeda yang lebih banyak dari penduduknya!',
    flagColors: ['#DC2626', '#FFFFFF', '#1D4ED8'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'EG',
    nameId: 'Mesir',
    commonNameEn: 'Egypt',
    capital: 'Kairo',
    continent: 'Africa',
    population: 112_716_598,
    primaryLanguage: 'Bahasa Arab',
    currencyCode: 'EGP',
    currencyName: 'Pound Mesir',
    currencySymbol: 'E£',
    funFactId:
      'Mesir memiliki Piramida Giza yang sudah berdiri ribuan tahun dan dialiri Sungai Nil yang sangat panjang!',
    flagColors: ['#DC2626', '#FFFFFF', '#1E293B'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'KE',
    nameId: 'Kenya',
    commonNameEn: 'Kenya',
    capital: 'Nairobi',
    continent: 'Africa',
    population: 55_100_586,
    primaryLanguage: 'Bahasa Swahili',
    currencyCode: 'KES',
    currencyName: 'Shilling Kenya',
    currencySymbol: 'KSh',
    funFactId:
      'Kenya memiliki padang sabana luas tempat gajah, jerapah, dan zebra hidup bebas di alam liar!',
    flagColors: ['#1E293B', '#B91C1C', '#15803D'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'MA',
    nameId: 'Maroko',
    commonNameEn: 'Morocco',
    capital: 'Rabat',
    continent: 'Africa',
    population: 37_840_044,
    primaryLanguage: 'Bahasa Arab',
    currencyCode: 'MAD',
    currencyName: 'Dirham Maroko',
    currencySymbol: 'MAD',
    funFactId:
      'Di Maroko ada kota unik bernama Chefchaouen yang hampir semua dinding rumahnya dicat warna biru lembut!',
    flagColors: ['#B91C1C', '#15803D', '#B91C1C'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'ZA',
    nameId: 'Afrika Selatan',
    commonNameEn: 'South Africa',
    capital: 'Pretoria',
    continent: 'Africa',
    population: 60_414_495,
    primaryLanguage: 'Bahasa Zulu & Inggris',
    currencyCode: 'ZAR',
    currencyName: 'Rand Afrika Selatan',
    currencySymbol: 'R',
    funFactId:
      'Afrika Selatan unik karena punya tiga kota ibu kota sekaligus dan pantai yang dihuni penguin Afrika!',
    flagColors: ['#DC2626', '#15803D', '#1D4ED8'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'BR',
    nameId: 'Brasil',
    commonNameEn: 'Brazil',
    capital: 'Brasilia',
    continent: 'Americas',
    population: 216_422_446,
    primaryLanguage: 'Bahasa Portugis',
    currencyCode: 'BRL',
    currencyName: 'Real Brasil',
    currencySymbol: 'R$',
    funFactId:
      'Brasil memiliki Hutan Hujan Amazon yang sangat lebat dan menjadi rumah bagi burung tukan serta kupu-kupu biru!',
    flagColors: ['#15803D', '#F59E0B', '#15803D'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'US',
    nameId: 'Amerika Serikat',
    commonNameEn: 'United States',
    capital: 'Washington, D.C.',
    continent: 'Americas',
    population: 339_996_563,
    primaryLanguage: 'Bahasa Inggris',
    currencyCode: 'USD',
    currencyName: 'Dolar Amerika Serikat',
    currencySymbol: '$',
    funFactId:
      'Amerika Serikat memiliki 50 negara bagian yang dilambangkan oleh 50 bintang putih di benderanya!',
    flagColors: ['#1E3A8A', '#DC2626', '#FFFFFF'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'MX',
    nameId: 'Meksiko',
    commonNameEn: 'Mexico',
    capital: 'Kota Meksiko',
    continent: 'Americas',
    population: 128_455_567,
    primaryLanguage: 'Bahasa Spanyol',
    currencyCode: 'MXN',
    currencyName: 'Peso Meksiko',
    currencySymbol: '$',
    funFactId:
      'Cokelat lezat pertama kali ditemukan dari biji kakao oleh peradaban kuno di wilayah Meksiko!',
    flagColors: ['#15803D', '#FFFFFF', '#DC2626'],
    flagOrientation: 'vertical',
  },
  {
    cca2: 'PE',
    nameId: 'Peru',
    commonNameEn: 'Peru',
    capital: 'Lima',
    continent: 'Americas',
    population: 34_352_719,
    primaryLanguage: 'Bahasa Spanyol',
    currencyCode: 'PEN',
    currencyName: 'Sol Peru',
    currencySymbol: 'S/',
    funFactId:
      'Di puncak pegunungan Andes di Peru berdiri kota batu kuno Machu Picchu dan hewan lucu bernama llama!',
    flagColors: ['#DC2626', '#FFFFFF', '#DC2626'],
    flagOrientation: 'vertical',
  },
  {
    cca2: 'AU',
    nameId: 'Australia',
    commonNameEn: 'Australia',
    capital: 'Canberra',
    continent: 'Oceania',
    population: 26_439_111,
    primaryLanguage: 'Bahasa Inggris',
    currencyCode: 'AUD',
    currencyName: 'Dolar Australia',
    currencySymbol: 'A$',
    funFactId:
      'Australia adalah satu-satunya negara yang sekaligus menjadi sebuah benua, rumah bagi kanguru dan koala!',
    flagColors: ['#1E3A8A', '#DC2626', '#1E3A8A'],
    flagOrientation: 'horizontal',
  },
  {
    cca2: 'NZ',
    nameId: 'Selandia Baru',
    commonNameEn: 'New Zealand',
    capital: 'Wellington',
    continent: 'Oceania',
    population: 5_228_100,
    primaryLanguage: 'Bahasa Inggris & Maori',
    currencyCode: 'NZD',
    currencyName: 'Dolar Selandia Baru',
    currencySymbol: 'NZ$',
    funFactId:
      'Selandia Baru adalah rumah burung kiwi yang unik karena tidak bisa terbang dan aktif mencari makan di malam hari!',
    flagColors: ['#1E3A8A', '#FFFFFF', '#DC2626'],
    flagOrientation: 'horizontal',
  },
];

export const CURATED_FUN_FACTS_BY_CODE: Readonly<Record<string, string>> = Object.fromEntries(
  CURATED_COUNTRY_SEEDS.map((seed) => [seed.cca2, seed.funFactId]),
);

export const OFFLINE_COUNTRIES: readonly Country[] = CURATED_COUNTRY_SEEDS.map((seed) => ({
  cca2: seed.cca2,
  nameId: seed.nameId,
  commonNameEn: seed.commonNameEn,
  capital: seed.capital,
  continent: seed.continent,
  flagUrl: buildSafeFallbackFlagDataUri(seed.cca2, seed.flagColors, seed.flagOrientation),
  flagAltId: `Bendera negara ${seed.nameId}`,
  population: seed.population,
  primaryLanguage: seed.primaryLanguage,
  primaryCurrency: {
    code: seed.currencyCode,
    name: seed.currencyName,
    symbol: seed.currencySymbol,
  },
  funFactId: seed.funFactId,
})).sort((a, b) => a.nameId.localeCompare(b.nameId, 'id-ID'));

export function buildEducationalFunFact(params: {
  readonly cca2: string;
  readonly nameId: string;
  readonly capital: string;
  readonly continent: ExplorableContinent;
  readonly primaryLanguage: string;
}): string {
  const curated = CURATED_FUN_FACTS_BY_CODE[params.cca2];
  if (curated !== undefined) {
    return curated;
  }

  const continentLabel = CONTINENT_LABELS_ID[params.continent];
  return `${params.nameId} berada di benua ${continentLabel} dengan ibu kota ${params.capital}. Penduduk di sana menggunakan ${params.primaryLanguage} dalam keseharian!`;
}
