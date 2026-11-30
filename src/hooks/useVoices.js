import { useEffect, useState } from 'react';
import { hasRecordedAudio } from '../services/audio.js';
import { fallbackVoices, onVoicesChanged, pickVoice, serbianVoices, speechSupported } from '../services/speech.js';
import { useProgress } from './useProgress.jsx';

/** Estado del audio: grabado, voz serbia del navegador, alternativa o ninguno. */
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
    recorded: hasRecordedAudio(),
    available: hasRecordedAudio() || !!voice,
    settings: progress.settings,
  };
}
