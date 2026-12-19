import { PARENTAL_GATE_LIMITS } from '@/domain/constants/parentalGate';

export interface ParentalChallenge {
  readonly leftFactor: number;
  readonly rightFactor: number;
  readonly expectedAnswer: number;
}

function randomIntInclusive(min: number, max: number, random: () => number): number {
  const span = max - min + 1;
  return min + Math.floor(random() * span);
}

export function createParentalChallenge(random: () => number = Math.random): ParentalChallenge {
  const leftFactor = randomIntInclusive(
    PARENTAL_GATE_LIMITS.MIN_LEFT_FACTOR,
    PARENTAL_GATE_LIMITS.MAX_LEFT_FACTOR,
    random,
  );
  const rightFactor = randomIntInclusive(
    PARENTAL_GATE_LIMITS.MIN_RIGHT_FACTOR,
    PARENTAL_GATE_LIMITS.MAX_RIGHT_FACTOR,
    random,
  );

  return {
    leftFactor,
    rightFactor,
    expectedAnswer: leftFactor * rightFactor,
  };
}

export function evaluateParentalChallenge(
  challenge: ParentalChallenge,
  rawAnswer: string,
): boolean {
  const trimmed = rawAnswer.trim();
  if (!/^\d+$/.test(trimmed)) {
    return false;
  }

  return Number.parseInt(trimmed, 10) === challenge.expectedAnswer;
}
