export const EXPLORABLE_CONTINENTS = ['Asia', 'Europe', 'Africa', 'Americas', 'Oceania'] as const;

export type ExplorableContinent = (typeof EXPLORABLE_CONTINENTS)[number];

export type ContinentFilter = 'ALL' | ExplorableContinent;

export const CONTINENT_LABELS_ID: Readonly<Record<ContinentFilter, string>> = {
  ALL: 'Semua Benua',
  Asia: 'Asia',
  Europe: 'Eropa',
  Africa: 'Afrika',
  Americas: 'Amerika',
  Oceania: 'Oseania',
};

export function isExplorableContinent(region: string): region is ExplorableContinent {
  return (EXPLORABLE_CONTINENTS as readonly string[]).includes(region);
}
