import { useEffect, useState } from 'react';
import { fallbackVoices, onVoicesChanged, pickVoice, serbianVoices, speechSupported } from '../services/speech.js';
import { useProgress } from './useProgress.jsx';

/** Estado del audio: si hay voz serbia, alternativa o ninguna. */
export function useVoices() {
  const { progress } = useProgress();
  const [, setTick] = useState(0);
  useEffect(() => {
    const off = onVoicesChanged(() => setTick((t) => t + 1));
    return () => {
      off();
    };
  }, []);
  const voice = pickVoice(progress.settings);
  return {
    supported: speechSupported(),
    serbian: serbianVoices(),
    fallback: fallbackVoices(),
    voice,
    available: !!voice,
    settings: progress.settings,
  };
}
