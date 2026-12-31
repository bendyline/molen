import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Raycaster, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';

const source = resolve('../../content/worldgen/source/places/gc/gcp/wembley_stadium');
const runtime = resolve('../../content/worldgen/assets/places/gc/gcp/wembley_stadium');
const levels = ['skyline', 'district', 'street', 'closeup'];
const digest = (b) => `sha256:${createHash('sha256').update(b).digest('hex')}`;

async function model(path) {
  const b = await readFile(path);
  const g = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    '',
  );
  g.scene.updateMatrixWorld(true);
  const points = [];
  g.scene.traverse((object) => {
    if (!object.isMesh) return;
    const positions = object.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++)
      points.push(new Vector3().fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld));
  });
  return {
    points,
    hit: (x, z, y = 200) =>
      new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0), 0, 260).intersectObject(
        g.scene,
        true,
      )[0]?.point.y ?? null,
  };
}

it('keeps the open pitch, three tiers and the arch leaning north in the source and all four levels', async () => {
  for (const level of ['source', ...levels]) {
    const { points, hit } = await model(
      level === 'source' ? `${source}/models/source.glb` : `${runtime}/model.${level}.glb`,
    );
    for (const [x, z] of [
      [0, 0],
      [20, 20],
      [-20, -20],
    ]) {
      expect(hit(x, z), `${level} open roof over the pitch`).toBeGreaterThanOrEqual(0);
      expect(hit(x, z), `${level} open roof over the pitch`).toBeLessThan(0.8);
    }
    for (const [z, eye, low, high] of [
      [50, 20, 1, 13],
      [75, 28, 12, 27],
      [100, 47, 26, 46.5],
    ]) {
      const y = hit(0, z, eye);
      expect(y, `${level} tier at ${z}`).toBeGreaterThan(low);
      expect(y, `${level} tier at ${z}`).toBeLessThan(high);
    }
    // The crown stands 133 m up and north (-Z) of the feet: 22 degrees, away from the pitch.
    const crown = points.filter((p) => Math.abs(p.x) < 20 && p.y > 122);
    expect(crown.length, `${level} arch crown`).toBeGreaterThan(0);
    const top = Math.max(...crown.map((p) => p.y));
    expect(top, `${level} arch height`).toBeGreaterThan(130);
    expect(top, `${level} arch height`).toBeLessThan(135);
    expect(
      crown.every((p) => p.z < -92 && p.z > -110),
      `${level} arch leans north`,
    ).toBe(true);
    for (const side of [-1, 1]) {
      const foot = points.filter(
        (p) => p.x * side > 148 && p.x * side < 162 && p.z > -56 && p.z < -44,
      );
      expect(Math.min(...foot.map((p) => p.y)), `${level} arch foot on the ground`).toBeLessThan(
        0.5,
      );
    }
  }
}, 120000);

it('keeps the browser levels within their budgets, without pictures of their own', async () => {
  const asset = JSON.parse(await readFile(`${runtime}/asset.json`));
  expect(asset.runtimeLods.levels).toHaveLength(4);
  for (const [i, l] of asset.runtimeLods.levels.entries()) {
    expect(l.triangles).toBeLessThanOrEqual([1000, 4000, 16000, 64000][i]);
    expect(l.drawCalls).toBeLessThanOrEqual(8);
    const b = await readFile(`${runtime}/${l.file}`);
    expect(digest(b)).toBe(l.hash);
    const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
    expect(g.images ?? []).toHaveLength(0);
  }
}, 120000);
