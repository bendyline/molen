/** Original geometry of the Shantou Bay portal suspension span and short marine approaches. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.36 },
  road: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Dark motorway pavement',
    roughness: 0.95,
  },
};
const pale = rgb('cfcec2');
const stone = rgb('a6a497');
const dark = rgb('686b63');
const wire = rgb('888e85');
const lines = rgb('d4ccb5');
const tau = Math.PI * 2;
const deckY = (z) => 44.3 + 1.3 * (1 - Math.pow(z / 480, 2));

function mainDeck(out, detail) {
  const z = detail
    ? [-480, -455, -430, -405, -380, -226, 0, 226, 380, 405, 430, 455, 480]
    : [-480, -380, -226, 0, 226, 380, 480];
  const path = z.map((v) => [0, deckY(v) - 1.62, v]);
  beamPath(out, 'concrete', path, 26.25, 3.02, stone);
  beamPath(
    out,
    'road',
    z.map((v) => [0, deckY(v) + 0.02, v]),
    24.2,
    0.27,
    dark,
  );
  for (const x of detail ? [-12.77, 12.77] : []) {
    beamPath(
      out,
      'metal',
      z.map((v) => [x, deckY(v) + 0.78, v]),
      0.29,
      0.46,
      detail ? pale : stone,
    );
    if (detail) {
      const n = [0, 30, 55, 76][detail];
      for (let i = 0; i < n; i++) {
        const v = -477 + (954 * i) / (n - 1);
        beam(out, 'metal', [x, deckY(v), v], [x, deckY(v) + 0.83, v], 0.1, 0.1, wire);
      }
    }
  }
  if (detail >= 2) {
    for (const x of [-7.65, -3.85, 0, 3.85, 7.65])
      beamPath(
        out,
        'road',
        z.map((v) => [x, deckY(v) + 0.16, v]),
        x === 0 ? 0.15 : 0.08,
        0.025,
        lines,
      );
  }
  for (const s of [-1, 1]) {
    for (const x of [-12.6, 12.6]) {
      const v = s * 380;
      box(out, 'concrete', [x - 1.58, deckY(v) - 3.1, v - 2.1], [x + 1.58, 57.23, v + 2.1], stone);
    }
    for (const z of [380, 405, 430, 455, 480]) {
      const v = s * z;
      for (const x of [-7.0, 7.0])
        box(
          out,
          'concrete',
          [x - 1.62, -0.62, v - 1.54],
          [x + 1.62, deckY(v) - 2.0, v + 1.54],
          stone,
        );
      if (detail)
        box(
          out,
          'concrete',
          [-11.3, deckY(v) - 4.31, v - 1.71],
          [11.3, deckY(v) - 2.01, v + 1.71],
          pale,
        );
    }
  }
}

function portal(out, z) {
  for (const side of [-1, 1]) {
    const x = side * 13.68;
    const ring = (y) =>
      Array.from({ length: 8 }, (_, i) => {
        const theta = (-tau * i) / 8;
        const u = Math.cos(theta);
        return [x + (side * u > 0 ? 2.75 * u : 2.28 * u), y, z + Math.sin(theta) * 3];
      });
    loft(out, 'concrete', [ring(-0.81), ring(95.1)], pale);
    box(out, 'concrete', [x - 3.53, -0.65, z - 3.98], [x + 3.53, 3.22, z + 3.98], stone);
  }
  for (const [y, depth] of [
    [28.2, 3.55],
    [70.79, 4.69],
  ]) {
    const center = (n) => chamferedRectangle(0, n, z, 30.85, 4.2, 0.4);
    loft(out, 'concrete', [center(y - depth / 2), center(y + depth / 2)], pale);
  }
}

function suspension(out, detail) {
  const mainY = (z) => 49.63 + 45.2 * Math.pow(z / 226, 2);
  const sideY = (z) => 57.1 + 37.73 * (1 - Math.pow((Math.abs(z) - 226) / 154, 0.77));
  const n = [4, 18, 28, 40][detail];
  const samples = (count, a, b, profile, x) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const z = a + ((b - a) * i) / count;
      return [x, profile(z), z];
    });
  for (const x of [-12.6, 12.6]) {
    const radius = [0.46, 0.34, 0.3, 0.285][detail];
    tubePath(out, 'metal', samples(n, -226, 226, mainY, x), radius, wire, detail >= 2 ? 6 : 4);
    for (const side of [-1, 1])
      tubePath(
        out,
        'metal',
        samples(n / 2, side * 226, side * 380, sideY, x),
        radius,
        wire,
        detail >= 2 ? 6 : 4,
      );
    const step = [70, 22, 18, 14][detail];
    for (let z = -210; z <= 210; z += step) {
      if (!detail && Math.abs(z) < 15) continue;
      beam(out, 'metal', [x, deckY(z), z], [x, mainY(z), z], detail ? 0.14 : 0.27, 0.15, wire);
    }
    if (detail)
      for (const side of [-1, 1])
        for (let d = 22; d < 154; d += detail === 3 ? 14 : 24) {
          const z = side * (226 + d);
          beam(out, 'metal', [x, deckY(z), z], [x, sideY(z), z], 0.14, 0.15, wire);
        }
  }
}

function buildBridge(out, detail) {
  mainDeck(out, detail);
  portal(out, -226);
  portal(out, 226);
  suspension(out, detail);
}
export const buildSkyline = (out) => buildBridge(out, 0);
export const buildDistrict = (out) => buildBridge(out, 1);
export const buildStreet = (out) => buildBridge(out, 2);
export const buildCloseup = (out) => buildBridge(out, 3);
