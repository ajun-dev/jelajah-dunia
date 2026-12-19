export type SoundCue = 'correct' | 'encourage' | 'stamp' | 'celebrate';

export interface SoundPlayer {
  isSupported(): boolean;
  playTone(cue: SoundCue): void;
}
