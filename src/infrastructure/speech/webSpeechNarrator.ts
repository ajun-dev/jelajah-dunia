import type { SpeechNarrator } from '@/domain/ports/speechNarrator';

const TARGET_LOCALE = 'id-ID';
const CHILD_FRIENDLY_SPEECH_RATE = 0.92;
const CHILD_FRIENDLY_SPEECH_PITCH = 1.04;

function selectIndonesianVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = synth.getVoices();
  const exactMatch = voices.find((voice) => voice.lang.toLowerCase() === 'id-id');
  if (exactMatch !== undefined) {
    return exactMatch;
  }

  const languageMatch = voices.find((voice) => voice.lang.toLowerCase().startsWith('id'));
  return languageMatch ?? null;
}

export class WebSpeechNarrator implements SpeechNarrator {
  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  }

  public speak(text: string): void {
    if (!this.isSupported()) {
      return;
    }

    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return;
    }

    const synth = window.speechSynthesis;
    // Cancel active speech first so rapid taps never queue overlapping narration.
    synth.cancel();

    const utterance = new window.SpeechSynthesisUtterance(trimmed);
    utterance.lang = TARGET_LOCALE;
    utterance.rate = CHILD_FRIENDLY_SPEECH_RATE;
    utterance.pitch = CHILD_FRIENDLY_SPEECH_PITCH;

    const preferredVoice = selectIndonesianVoice(synth);
    if (preferredVoice !== null) {
      utterance.voice = preferredVoice;
    }

    synth.speak(utterance);
  }

  public cancel(): void {
    if (!this.isSupported()) {
      return;
    }

    window.speechSynthesis.cancel();
  }
}

export class NoopSpeechNarrator implements SpeechNarrator {
  public isSupported(): boolean {
    return false;
  }

  public speak(): void {
    // Intentional no-op double for environments without Web Speech synthesis.
  }

  public cancel(): void {
    // Intentional no-op double for environments without Web Speech synthesis.
  }
}
