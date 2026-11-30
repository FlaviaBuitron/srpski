import test from 'node:test';
import assert from 'node:assert/strict';
import { audioUrl, hasRecordedAudio, loadAudioManifest, playFiles, setAudioElementFactory, stopAudio, unlockAudioOnFirstTouch } from '../src/services/audio.js';
import { speak } from '../src/services/speech.js';

function fakeElement(rejectWith) {
  const el = {
    src: '',
    played: [],
    paused: true,
    play() {
      el.paused = false;
      el.played.push({ src: el.src, rate: el.playbackRate });
      return rejectWith ? Promise.reject(Object.assign(new Error(rejectWith), { name: rejectWith })) : Promise.resolve();
    },
    pause() {
      el.paused = true;
    },
  };
  setAudioElementFactory(() => el);
  return el;
}
const tick = () => new Promise((r) => setImmediate(r));
const ok = (data) => async () => ({ ok: true, json: async () => data });

test('sin manifiesto la web sigue funcionando sin audios', async () => {
  await loadAudioManifest(async () => ({ ok: false }));
  assert.equal(hasRecordedAudio(), false);
  assert.equal(audioUrl('hleb'), null);
  assert.equal(speak('hleb'), false);
  await loadAudioManifest(async () => {
    throw new Error('sin red');
  });
  assert.equal(hasRecordedAudio(), false);
});

test('encuentra el archivo aunque el texto lleve markdown', async () => {
  await loadAudioManifest(ok({ voice: 'v', files: { 'Da li si?': 'a.mp3' } }));
  assert.equal(hasRecordedAudio(), true);
  assert.equal(audioUrl('**Da li**  si?'), './audio/a.mp3');
  assert.equal(audioUrl('constructor'), null);
});

test('speak reproduce el archivo con la velocidad pedida', async () => {
  const el = fakeElement();
  await loadAudioManifest(ok({ voice: 'v', files: { hleb: 'h.mp3' } }));
  assert.equal(speak('hleb', { rate: 0.85 }), true);
  speak('hleb', { rate: 0.85 }, { rate: 0.55 });
  assert.deepEqual(el.played, [{ src: './audio/h.mp3', rate: 0.85 }, { src: './audio/h.mp3', rate: 0.55 }]);
});

test('una secuencia encadena audios y una llamada nueva la corta', async () => {
  const el = fakeElement();
  playFiles(['1', '2', '3'], 1);
  el.onended();
  assert.equal(el.src, '2');
  const oldEnded = el.onended;
  playFiles(['x'], 1);
  oldEnded();
  assert.equal(el.src, 'x');
  playFiles(['4', '5'], 1);
  const pending = el.onended;
  stopAudio();
  pending();
  assert.equal(el.src, '4');
  assert.equal(el.paused, true);
});

test('el bloqueo de audio automático se ignora y otros fallos avisan', async () => {
  for (const [name, expected] of [['NotAllowedError', []], ['AbortError', []], ['NotSupportedError', [0]]]) {
    fakeElement(name);
    const errors = [];
    playFiles(['1'], 1, (i) => errors.push(i));
    await tick();
    assert.deepEqual(errors, expected, name);
  }
});

test('el primer toque desbloquea el audio una sola vez', async () => {
  const el = fakeElement();
  const doc = new EventTarget();
  unlockAudioOnFirstTouch(doc);
  doc.dispatchEvent(new Event('click'));
  doc.dispatchEvent(new Event('click'));
  await tick();
  assert.equal(el.played.length, 1);
  assert.match(el.played[0].src, /^data:audio\/wav/);
});
