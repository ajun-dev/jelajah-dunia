export interface SpeechNarrator {
  isSupported(): boolean;
  speak(text: string): void;
  cancel(): void;
}
