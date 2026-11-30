import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/nunito-sans/latin-400.css';
import '@fontsource/nunito-sans/latin-ext-400.css';
import '@fontsource/nunito-sans/latin-600.css';
import '@fontsource/nunito-sans/latin-ext-600.css';
import '@fontsource/nunito-sans/latin-700.css';
import '@fontsource/nunito-sans/latin-ext-700.css';
import '@fontsource/nunito-sans/latin-800.css';
import '@fontsource/nunito-sans/latin-ext-800.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/exercise.css';
import App from './App.jsx';
import { unlockAudioOnFirstTouch } from './services/audio.js';

unlockAudioOnFirstTouch();
createRoot(document.getElementById('root')).render(<App />);
