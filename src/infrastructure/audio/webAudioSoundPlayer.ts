import type { SoundCue, SoundPlayer } from '@/domain/ports/audioFeedback';

interface ToneStep {
  readonly frequencyHz: number;
  readonly durationSec: number;
  readonly offsetSec: number;
}

const CUE_MELODIES: Readonly<Record<SoundCue, readonly ToneStep[]>> = {
  correct: [
    { frequencyHz: 523.25, durationSec: 0.14, offsetSec: 0 },
    { frequencyHz: 659.25, durationSec: 0.22, offsetSec: 0.11 },
  ],
  encourage: [
    { frequencyHz: 392.0, durationSec: 0.16, offsetSec: 0 },
    { frequencyHz: 440.0, durationSec: 0.18, offsetSec: 0.13 },
  ],
  stamp: [
    { frequencyHz: 440.0, durationSec: 0.1, offsetSec: 0 },
    { frequencyHz: 587.33, durationSec: 0.16, offsetSec: 0.08 },
  ],
  celebrate: [
    { frequencyHz: 523.25, durationSec: 0.13, offsetSec: 0 },
    { frequencyHz: 659.25, durationSec: 0.13, offsetSec: 0.11 },
    { frequencyHz: 783.99, durationSec: 0.26, offsetSec: 0.22 },
  ],
};

const GENTLE_GAIN = 0.11;

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

function resolveAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (typeof window.AudioContext === 'function') {
    return window.AudioContext;
  }

  const webkitCtor = (window as WindowWithWebkitAudio).webkitAudioContext;
  return typeof webkitCtor === 'function' ? webkitCtor : null;
}

export class WebAudioSoundPlayer implements SoundPlayer {
  private context: AudioContext | null = null;

  public isSupported(): boolean {
    return resolveAudioContextConstructor() !== null;
  }

  public playTone(cue: SoundCue): void {
    const AudioContextCtor = resolveAudioContextConstructor();
    if (AudioContextCtor === null) {
      return;
    }

    try {
      // Lazily construct AudioContext inside a user gesture to satisfy browser autoplay rules.
      this.context ??= new AudioContextCtor();
      if (this.context.state === 'suspended') {
        void this.context.resume();
      }

      const startTime = this.context.currentTime;
      for (const step of CUE_MELODIES[cue]) {
        this.scheduleNote(this.context, startTime + step.offsetSec, step);
      }
    } catch {
      // Graceful silence if audio hardware or autoplay policy blocks playback.
    }
  }

  private scheduleNote(context: AudioContext, when: number, step: ToneStep): void {
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(step.frequencyHz, when);

    gainNode.gain.setValueAtTime(0.0001, when);
    gainNode.gain.exponentialRampToValueAtTime(GENTLE_GAIN, when + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, when + step.durationSec);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.start(when);
    oscillator.stop(when + step.durationSec + 0.02);
  }
}

export class NoopSoundPlayer implements SoundPlayer {
  public isSupported(): boolean {
    return false;
  }

  public playTone(): void {
    // Intentional no-op double for silent tests or unsupported environments.
  }
}
