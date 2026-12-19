import { describe, expect, it } from 'vitest';
import { createParentalChallenge, evaluateParentalChallenge } from '@/domain/services/parentalGate';

describe('parentalGate', () => {
  it('generates deterministic multiplication challenges within safe factor bounds', () => {
    const challenge = createParentalChallenge(() => 0.5);
    expect(challenge.leftFactor).toBeGreaterThanOrEqual(4);
    expect(challenge.leftFactor).toBeLessThanOrEqual(9);
    expect(challenge.rightFactor).toBeGreaterThanOrEqual(3);
    expect(challenge.rightFactor).toBeLessThanOrEqual(9);
    expect(challenge.expectedAnswer).toBe(challenge.leftFactor * challenge.rightFactor);
  });

  it('evaluates numeric answers strictly while trimming whitespace', () => {
    const challenge = { leftFactor: 7, rightFactor: 4, expectedAnswer: 28 };

    expect(evaluateParentalChallenge(challenge, '28')).toBe(true);
    expect(evaluateParentalChallenge(challenge, '  28  ')).toBe(true);
    expect(evaluateParentalChallenge(challenge, '27')).toBe(false);
    expect(evaluateParentalChallenge(challenge, '28abc')).toBe(false);
    expect(evaluateParentalChallenge(challenge, '-28')).toBe(false);
    expect(evaluateParentalChallenge(challenge, '')).toBe(false);
  });
});
