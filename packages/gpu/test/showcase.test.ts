// A small town block, built in three.js and drawn by the GPU engine: the picture to look at when
// judging the engine by eye. It is kept as `.artifacts/gpu/showcase.png`.
import { ACESFilmicToneMapping } from 'three';
import { expect, test } from 'vitest';
import { SceneMirror } from '../src/index.js';
import { shoot, shotTool } from './engine.js';
import { SHOWCASE_SIZE, showcaseScene } from './scenes/showcase.js';

test.skipIf(!shotTool)('draws a town block built in three.js', () => {
  const { scene, camera } = showcaseScene();
  const mirror = new SceneMirror({ toneMapping: ACESFilmicToneMapping, exposure: 1 });
  const first = mirror.sync(scene, camera, SHOWCASE_SIZE);
  const shot = shoot([first], 'showcase', true);
  expect(shot.stats.commits).toBe(1);
  expect(shot.stats.draws).toBeGreaterThan(50);
  // The sky fills the top of the picture, and what is drawn below it is not sky.
  const top = shot.at(0.5, 0.02);
  const middle = shot.at(0.5, 0.75);
  expect(top.slice(0, 3)).toEqual([159, 196, 223]);
  expect(
    Math.abs((middle[0] as number) - 159) + Math.abs((middle[2] as number) - 223),
  ).toBeGreaterThan(30);
  // Nothing moved: the next frame is a commit and nothing else.
  expect(mirror.sync(scene, camera, SHOWCASE_SIZE).byteLength).toBe(16);
});
