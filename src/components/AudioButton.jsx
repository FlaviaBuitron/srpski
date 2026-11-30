import { speak, speakSequence } from '../services/speech.js';
import { useVoices } from '../hooks/useVoices.js';
import { SpeakerIcon, TurtleIcon } from './Icons.jsx';

/** Botón de audio junto a un texto serbio. Si no hay voz serbia, se muestra desactivado con explicación. */
export default function AudioButton({ text, texts, slow = false, size = 'md', label }) {
  const { available, settings } = useVoices();
  const title = available ? (slow ? 'Escuchar despacio' : 'Escuchar') : 'Audio no disponible: tu navegador no tiene una voz en serbio';
  const play = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!available) return;
    if (texts) speakSequence(texts, settings);
    else speak(text, settings, slow ? { rate: 0.55 } : undefined);
  };
  return (
    <button type="button" className={`audio-btn audio-${size} ${available ? '' : 'audio-off'}`} onClick={play} title={title} aria-label={title} disabled={!available}>
      {slow ? <TurtleIcon size={size === 'lg' ? 26 : 18} /> : <SpeakerIcon size={size === 'lg' ? 28 : size === 'sm' ? 16 : 19} />}
      {label && <span>{label}</span>}
    </button>
  );
}
