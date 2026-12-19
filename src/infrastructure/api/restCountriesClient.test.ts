import { describe, expect, it, vi } from 'vitest';
import {
  REST_COUNTRIES_ENDPOINT,
  RestCountriesClient,
} from '@/infrastructure/api/restCountriesClient';
import { OFFLINE_COUNTRIES } from '@/infrastructure/data/offlineCountries';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => {
      store.clear();
    },
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

const SAMPLE_API_PAYLOAD = [
  {
    cca2: 'ID',
    name: { common: 'Indonesia', official: 'Republic of Indonesia' },
    capital: ['Jakarta'],
    region: 'Asia',
    flags: {
      png: 'https://flagcdn.com/w320/id.png',
      svg: 'https://flagcdn.com/id.svg',
      alt: 'Flag of Indonesia',
    },
    population: 273_523_621,
    languages: { ind: 'Indonesian' },
    currencies: { IDR: { name: 'Indonesian rupiah', symbol: 'Rp' } },
  },
  {
    cca2: 'JP',
    name: { common: 'Japan', official: 'Japan' },
    capital: ['Tokyo'],
    region: 'Asia',
    flags: {
      png: 'https://evil.example/jp.png',
      svg: 'http://insecure.example/jp.svg',
    },
    population: 125_836_021,
    languages: { jpn: 'Japanese' },
    currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
  },
];

describe('RestCountriesClient', () => {
  it('fetches, validates, sanitizes untrusted flag URLs, and caches countries', async () => {
    const storage = createMemoryStorage();
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_API_PAYLOAD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const client = new RestCountriesClient({
      fetchFn: fetchMock,
      storage,
      nowFn: () => 1_700_000_000_000,
    });

    const firstResult = await client.loadCountries();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      REST_COUNTRIES_ENDPOINT,
      expect.objectContaining({
        method: 'GET',
        headers: { Accept: 'application/json' },
      }),
    );
    expect(firstResult.source).toBe('api');
    expect(firstResult.countries).toHaveLength(2);

    const japan = firstResult.countries.find((country) => country.cca2 === 'JP');
    expect(japan?.nameId).toBe('Jepang');
    expect(japan?.flagUrl.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);

    // Second call within TTL serves directly from validated cache without network call
    const cachedResult = await client.loadCountries();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cachedResult.source).toBe('cache');
    expect(cachedResult.countries).toHaveLength(2);
  });

  it('normalizes HTTP 503 into RFC 9457 Problem Details and activates the 20-country offline dataset', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('Service Unavailable', { status: 503 }));

    const client = new RestCountriesClient({
      fetchFn: fetchMock,
      storage: null,
    });

    const result = await client.loadCountries();
    expect(result.source).toBe('offline');
    expect(result.countries).toHaveLength(OFFLINE_COUNTRIES.length);
    expect(result.countries).toHaveLength(20);
    expect(result.problemDetails).toEqual({
      type: 'https://jelajahdunia.app/problems/service-unavailable',
      title: 'Upstream Country Service Unavailable',
      status: 503,
      detail: 'The REST Countries API is temporarily unavailable (HTTP 503).',
      instance: '/v3.1/all',
    });
  });

  it('normalizes HTTP 429 and network failures into RFC 9457 Problem Details', async () => {
    const rateLimitedClient = new RestCountriesClient({
      fetchFn: vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 429 })),
      storage: null,
    });
    const rateLimited = await rateLimitedClient.loadCountries();
    expect(rateLimited.problemDetails?.status).toBe(429);
    expect(rateLimited.source).toBe('offline');

    const networkErrorClient = new RestCountriesClient({
      fetchFn: vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch')),
      storage: null,
    });
    const networkFailure = await networkErrorClient.loadCountries();
    expect(networkFailure.problemDetails?.status).toBe(0);
    expect(networkFailure.source).toBe('offline');
  });

  it('normalizes schema-invalid upstream JSON and falls back cleanly', async () => {
    const invalidPayloadClient = new RestCountriesClient({
      fetchFn: vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(JSON.stringify([{ invalid: true }]), { status: 200 })),
      storage: null,
    });

    const result = await invalidPayloadClient.loadCountries();
    expect(result.source).toBe('offline');
    expect(result.problemDetails?.status).toBe(502);
  });
});
