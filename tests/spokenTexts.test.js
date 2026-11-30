import test from 'node:test';
import assert from 'node:assert/strict';
import { audioKey } from '../src/utils/audioKey.js';
import { collectSpokenTexts, TEST_PHRASE } from '../src/utils/spokenTexts.js';

test('audioKey quita el markdown y normaliza espacios', () => {
  assert.equal(audioKey('  **Da li**  si? '), 'Da li si?');
  assert.equal(audioKey('čaj'), 'čaj');
});

const doc = {
  vocab: [{ sr: 'hleb', es: 'pan', ex: { sr: 'Kupujem **hleb**.', es: 'Compro pan.' } }],
  exercises: [
    { type: 'choice', text: 'pan', textLang: 'es', options: ['opcionA'], answer: 0 },
    { type: 'choice', text: 'textoSr', options: ['significado'], answer: 0 },
    { type: 'choice', options: ['opcionB'], optionsLang: 'sr', answer: 0 },
    { type: 'listen', sr: 'oido', options: ['opcionC'], answer: 0 },
    { type: 'dialogue', blank: 0, lines: [{ sr: 'linea', es: 'x' }], options: ['opcionD'], answer: 0 },
    { type: 'dialogue', ask: '¿?', lines: [], options: ['respuesta'], answer: 0 },
    { type: 'translate', from: 'sr', text: 'prevod', answers: ['traducción'] },
    { type: 'translate', from: 'es', text: 'frase española', answers: ['recenica'] },
    { type: 'match', pairs: [['levo', 'derecha']] },
    { type: 'fill', text: 'Volim ___.', options: ['kafa', 'kafu'], answer: 'kafu' },
    { type: 'fill', text: 'Pijem ___.', options: ['caj', 'vodu'], answer: 1 },
  ],
};

test('recoge todos los textos que la app puede reproducir', () => {
  const texts = collectSpokenTexts([doc]);
  for (const t of ['hleb', 'Kupujem hleb.', 'opcionA', 'textoSr', 'opcionB', 'oido', 'opcionC', 'linea', 'opcionD', 'prevod', 'levo', 'Volim kafu.', 'Pijem vodu.', TEST_PHRASE]) {
    assert.ok(texts.includes(t), `falta ${t}`);
  }
});

test('no recoge textos en español ni repite', () => {
  const texts = collectSpokenTexts([doc, doc]);
  for (const t of ['pan', 'significado', 'respuesta', 'frase española', 'derecha', 'Compro pan.']) {
    assert.ok(!texts.includes(t), `sobra ${t}`);
  }
  assert.equal(new Set(texts).size, texts.length);
});
