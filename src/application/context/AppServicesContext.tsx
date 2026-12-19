import { createContext, useContext, useMemo, type ReactElement, type ReactNode } from 'react';
import type { SoundPlayer } from '@/domain/ports/audioFeedback';
import type { CountryCatalogProvider } from '@/domain/ports/countryCatalogProvider';
import type { ProgressRepository } from '@/domain/ports/progressRepository';
import type { SpeechNarrator } from '@/domain/ports/speechNarrator';
import { RestCountriesClient } from '@/infrastructure/api/restCountriesClient';
import { WebAudioSoundPlayer } from '@/infrastructure/audio/webAudioSoundPlayer';
import { WebSpeechNarrator } from '@/infrastructure/speech/webSpeechNarrator';
import { LocalStorageProgressRepository } from '@/infrastructure/storage/localStorageProgressRepository';

export interface AppServices {
  readonly catalogProvider: CountryCatalogProvider;
  readonly progressRepository: ProgressRepository;
  readonly speechNarrator: SpeechNarrator;
  readonly soundPlayer: SoundPlayer;
}

export function createBrowserAppServices(): AppServices {
  return {
    catalogProvider: new RestCountriesClient(),
    progressRepository: new LocalStorageProgressRepository(),
    speechNarrator: new WebSpeechNarrator(),
    soundPlayer: new WebAudioSoundPlayer(),
  };
}

const AppServicesContext = createContext<AppServices | null>(null);

export interface AppServicesProviderProps {
  readonly services?: AppServices;
  readonly children: ReactNode;
}

export function AppServicesProvider({
  services,
  children,
}: AppServicesProviderProps): ReactElement {
  const resolvedServices = useMemo(() => services ?? createBrowserAppServices(), [services]);

  return (
    <AppServicesContext.Provider value={resolvedServices}>{children}</AppServicesContext.Provider>
  );
}

export function useAppServices(): AppServices {
  const services = useContext(AppServicesContext);
  if (services === null) {
    throw new Error('useAppServices must be called within an AppServicesProvider.');
  }
  return services;
}
