// What a host with no browser in it would run: three.js as the scene graph and the mirror
// writing the scene stream. Bundled into one script with no imports, it takes two things from
// outside and nothing else: `__emit` (hand a line of text to the host) and `__now` (a clock).
import { ACESFilmicToneMapping } from 'three';
import { SceneMirror } from '../../src/index.ts';
import { SHOWCASE_SIZE, showcaseScene } from '../scenes/showcase.js';

const HEX = '0123456789abcdef';
function hex(bytes) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += 4096) {
    let chunk = '';
    const end = Math.min(bytes.length, i + 4096);
    for (let k = i; k < end; k++) chunk += HEX[bytes[k] >> 4] + HEX[bytes[k] & 15];
    parts.push(chunk);
  }
  return parts.join('');
}

const warnings = [];
const { scene, camera } = showcaseScene();
const mirror = new SceneMirror({
  toneMapping: ACESFilmicToneMapping,
  onWarning: (message) => warnings.push(message),
});
const started = globalThis.__now();
const first = mirror.sync(scene, camera, SHOWCASE_SIZE);
const firstSyncMs = globalThis.__now() - started;
const still = mirror.sync(scene, camera, SHOWCASE_SIZE);
// A building moves: one matrix crosses.
scene.children[4].position.y += 1;
const moved = mirror.sync(scene, camera, SHOWCASE_SIZE);

globalThis.__emit(
  `RESULT ${JSON.stringify({
    streamBytes: first.byteLength,
    stillBytes: still.byteLength,
    movedBytes: moved.byteLength,
    warnings,
    firstSyncMs,
  })}`,
);
globalThis.__emit(`STREAM ${hex(first)}`);
