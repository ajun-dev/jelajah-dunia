import { useCallback, useEffect } from 'react';
import { useAppServices } from '@/application/context/AppServicesContext';

export interface NarrationController {
  readonly isSupported: boolean;
  readonly isAvailable: boolean;
  readonly speak: (text: string) => void;
  readonly stop: () => void;
}

export function useNarration(readAloudEnabled: boolean): NarrationController {
  const { speechNarrator } = useAppServices();
  const isSupported = speechNarrator.isSupported();
  const isAvailable = isSupported && readAloudEnabled;

  // Cancel any active speech synthesis cleanly on unmount or when read-aloud is disabled.
  useEffect(() => {
    if (!readAloudEnabled) {
      speechNarrator.cancel();
    }

    return () => {
      speechNarrator.cancel();
    };
  }, [readAloudEnabled, speechNarrator]);

  const speak = useCallback(
    (text: string): void => {
      if (!isAvailable) {
        return;
      }
      speechNarrator.speak(text);
    },
    [isAvailable, speechNarrator],
  );

  const stop = useCallback((): void => {
    speechNarrator.cancel();
  }, [speechNarrator]);

  return {
    isSupported,
    isAvailable,
    speak,
    stop,
  };
}
