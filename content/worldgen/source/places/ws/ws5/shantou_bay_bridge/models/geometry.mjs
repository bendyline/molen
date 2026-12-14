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
const pale = rgb('e2e3dc');
const stone = rgb('b1b5b3');
const girder = rgb('a0adb0');
const dark = rgb('51565c');
const wire = rgb('919c9e');
const lines = rgb('d9d9ce');
const sign = rgb('b34736');
const tau = Math.PI * 2;
export const endStation = 479.56;
const pierStations = [380, 404.5, 429.5, 454.5];
const yokeCrest = 97.28;
const cableSag = 51.28;
const deckRows = [
  [0, 49.25],
  [105.76, 49.17],
  [226, 49.02],
  [380, 46.65],
  [404.5, 46.03],
  [429.5, 45.37],
  [454.5, 44.87],
  [479.56, 44.53],
];

export function deckY(z) {
  const station = Math.abs(z);
  for (let i = 1; i < deckRows.length; i++) {
    const [a, y] = deckRows[i - 1];
    const [b, v] = deckRows[i];
    if (station <= b) return y + ((v - y) * (station - a)) / (b - a);
  }
  return deckRows.at(-1)[1];
}

function mainDeck(out, detail) {
  const z = detail
    ? [
        -endStation,
        -454.5,
        -429.5,
        -404.5,
        -380,
        -226,
        -105.76,
        0,
        105.76,
        226,
        380,
        404.5,
        429.5,
        454.5,
        endStation,
      ]
    : [-endStation, -380, -226, 0, 226, 380, endStation];
  const path = z.map((v) => [0, deckY(v) - 1.62, v]);
  beamPath(out, 'concrete', path, 26.25, 3.02, girder);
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
    for (const z of pierStations) {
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
    const b = s * endStation;
    const z0 = b - 2.3;
    const z1 = b + 2.3;
    box(out, 'concrete', [-13.1, s < 0 ? 29 : 18.5, z0], [13.1, deckY(b) - 3.12, z1], stone);
  }
}

function portal(out, z) {
  box(out, 'concrete', [-17.4, -0.72, z - 4.65], [17.4, 3.25, z + 4.65], stone);
  for (const side of [-1, 1]) {
    const x = side * 13.68;
    const ring = (y) =>
      Array.from({ length: 8 }, (_, i) => {
        const theta = (-tau * i) / 8;
        const u = Math.cos(theta);
        return [x + (side * u > 0 ? 2.75 * u : 2.28 * u), y, z + Math.sin(theta) * 3];
      });
    loft(out, 'concrete', [ring(2.25), ring(98.0)], pale);
  }
  for (const [y, depth] of [
    [42.5, 5.4],
    [66, 4.32],
    [90.8, 4.9],
  ]) {
    const center = (n) => chamferedRectangle(0, n, z, 30.85, 4.2, 0.4);
    loft(out, 'concrete', [center(y - depth / 2), center(y + depth / 2)], pale);
  }
}

function towerMarks(out, z) {
  for (const side of [-1, 1]) {
    const faceZ = z + side * 2.14;
    for (let i = 0; i < 6; i++) {
      const center = (i - 2.5) * 2.45;
      box(
        out,
        'metal',
        [center - 0.68, 90.75, faceZ - 0.06],
        [center + 0.68, 91.88, faceZ + 0.06],
        sign,
      );
    }
  }
}

function suspension(out, detail) {
  const mainY = (z) => cableSag + (yokeCrest - cableSag) * Math.pow(z / 226, 2);
  const sideY = (z) => {
    const station = Math.abs(z);
    if (station <= 380) return 47.9 + (yokeCrest - 47.9) * Math.pow((380 - station) / 154, 1.22);
    return 31.35 + (47.9 - 31.35) * Math.pow((endStation - station) / (endStation - 380), 1.51);
  };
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
        samples(n / 2, side * 226, side * endStation, sideY, x),
        radius,
        wire,
        detail >= 2 ? 6 : 4,
      );
    const step = [90, 18, 12, 6][detail];
    for (let z = -210; z <= 210; z += step) {
      if (!detail && Math.abs(z) < 15) continue;
      beam(out, 'metal', [x, deckY(z), z], [x, mainY(z), z], detail ? 0.14 : 0.27, 0.15, wire);
    }
    if (detail)
      for (const side of [-1, 1])
        for (let d = 12; d < 152; d += [0, 24, 12, 6][detail]) {
          const z = side * (226 + d);
          beam(out, 'metal', [x, deckY(z), z], [x, sideY(z), z], 0.14, 0.15, wire);
        }
  }
}

// The construction section is drawn along Z. Earth road profiles run along local +X.
function buildBridge(mesh, detail) {
  const orient = ([x, y, z]) => [z, y, -x];
  const out = {
    addQuad(surface, ref, points, normal, uv, color) {
      mesh.addQuad(surface, ref, points.map(orient), orient(normal), uv, color);
    },
    addTriangle(surface, ref, points, normal, uv, color) {
      mesh.addTriangle(surface, ref, points.map(orient), orient(normal), uv, color);
    },
    addConvexPolygon(surface, ref, points, normal, uv, color) {
      mesh.addConvexPolygon(surface, ref, points.map(orient), orient(normal), uv, color);
    },
  };
  mainDeck(out, detail);
  portal(out, -226);
  portal(out, 226);
  if (detail >= 2) {
    towerMarks(out, -226);
    towerMarks(out, 226);
  }
  suspension(out, detail);
}
export const buildSkyline = (out) => buildBridge(out, 0);
export const buildDistrict = (out) => buildBridge(out, 1);
export const buildStreet = (out) => buildBridge(out, 2);
export const buildCloseup = (out) => buildBridge(out, 3);
