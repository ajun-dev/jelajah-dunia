import type { ProblemDetails } from '@/domain/entities/problemDetails';

const PROBLEM_TYPE_BASE = 'https://jelajahdunia.app/problems';

export function createHttpProblemDetails(status: number, instance: string): ProblemDetails {
  switch (status) {
    case 400:
      return {
        type: `${PROBLEM_TYPE_BASE}/bad-request`,
        title: 'Invalid Country Catalog Request',
        status: 400,
        detail: 'The REST Countries API rejected the requested query parameters (HTTP 400).',
        instance,
      };
    case 404:
      return {
        type: `${PROBLEM_TYPE_BASE}/not-found`,
        title: 'Country Catalog Endpoint Not Found',
        status: 404,
        detail: 'The REST Countries API endpoint could not be found (HTTP 404).',
        instance,
      };
    case 429:
      return {
        type: `${PROBLEM_TYPE_BASE}/rate-limited`,
        title: 'Upstream Rate Limit Exceeded',
        status: 429,
        detail: 'The REST Countries API rate limit was reached (HTTP 429).',
        instance,
      };
    case 503:
      return {
        type: `${PROBLEM_TYPE_BASE}/service-unavailable`,
        title: 'Upstream Country Service Unavailable',
        status: 503,
        detail: 'The REST Countries API is temporarily unavailable (HTTP 503).',
        instance,
      };
    default:
      return {
        type: `${PROBLEM_TYPE_BASE}/upstream-http-error`,
        title: 'Unexpected Upstream HTTP Error',
        status,
        detail: `The REST Countries API returned an unexpected status code (HTTP ${String(status)}).`,
        instance,
      };
  }
}

export function createValidationProblemDetails(detail: string, instance: string): ProblemDetails {
  return {
    type: `${PROBLEM_TYPE_BASE}/invalid-upstream-payload`,
    title: 'Invalid Country Payload Received',
    status: 502,
    detail,
    instance,
  };
}

export function createTransportProblemDetails(
  reason: 'timeout' | 'network',
  instance: string,
): ProblemDetails {
  if (reason === 'timeout') {
    return {
      type: `${PROBLEM_TYPE_BASE}/request-timeout`,
      title: 'Country Catalog Request Timed Out',
      status: 504,
      detail: 'The REST Countries API did not respond within the allowed timeout window.',
      instance,
    };
  }

  return {
    type: `${PROBLEM_TYPE_BASE}/network-unreachable`,
    title: 'Country Catalog Network Error',
    status: 0,
    detail: 'Unable to reach the REST Countries API due to a network or offline condition.',
    instance,
  };
}
