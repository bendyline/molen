import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  paving: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.15 },
};

const wetConcrete = [0.66, 0.67, 0.64];
const trim = [0.88, 0.89, 0.85];
const tread = [0.79, 0.8, 0.76];
const seam = [0.69, 0.72, 0.7];
// Positive X runs seaward. The section's +5.4 m value is local pending datum reconciliation.
const bays = [
  [-65, 5.1],
  [-51, 5.05],
  [31, 5.05],
  [43, 7.95],
  [60.6, 7.95],
  [65, 5.9],
];
const deckY = 5.4;

function widthAt(x) {
  const index = bays.findIndex(([distance]) => distance >= x);
  if (index <= 0) return bays[0][1];
  const [a, u] = bays[index - 1];
  const [b, v] = bays[index];
  return u + ((v - u) * (x - a)) / (b - a);
}

function deck(out, detail) {
  for (let i = 1; i < bays.length; i++) {
    const [a, w0] = bays[i - 1],
      [b, w1] = bays[i];
    quad(
      out,
      'paving',
      [
        [a, deckY, w0],
        [b, deckY, w1],
        [b, deckY, -w1],
        [a, deckY, -w0],
      ],
      [0, 1, 0],
      tread,
    );
    quad(
      out,
      'concrete',
      [
        [a, 4.63, -w0],
        [b, 4.63, -w1],
        [b, 4.63, w1],
        [a, 4.63, w0],
      ],
      [0, -1, 0],
      wetConcrete,
    );
    for (const sign of [-1, 1]) {
      const points = [
        [a, 4.63, sign * w0],
        [b, 4.63, sign * w1],
        [b, deckY, sign * w1],
        [a, deckY, sign * w0],
      ];
      if (sign < 0) points.reverse();
      quad(out, 'concrete', points, normalFor(...points.slice(0, 3)), trim);
    }
  }
  for (const x of [-65, 65]) {
    const w = widthAt(x),
      sign = Math.sign(x);
    const points = [
      [x, 4.63, -w],
      [x, 4.63, w],
      [x, deckY, w],
      [x, deckY, -w],
    ];
    if (sign > 0) points.reverse();
    quad(out, 'concrete', points, [sign, 0, 0], trim);
  }
  if (detail === 2) {
    for (let x = -59; x < 65; x += 6) {
      const w = widthAt(x) - 0.32;
      quad(
        out,
        'paving',
        [
          [x - 0.018, deckY + 0.003, w],
          [x + 0.018, deckY + 0.003, w],
          [x + 0.018, deckY + 0.003, -w],
          [x - 0.018, deckY + 0.003, -w],
        ],
        [0, 1, 0],
        seam,
      );
    }
  }
}

function piers(out, detail) {
  for (let x = -59; x <= 61; x += 6) {
    const w = widthAt(x);
    if (detail)
      box(out, 'concrete', [x - 0.46, 3.58, -w + 0.24], [x + 0.46, 4.7, w - 0.24], wetConcrete);
    const offsets =
      detail === 0 ? [-1, 1] : detail === 1 ? [-1, 0, 1] : [-1, -0.6, -0.2, 0.2, 0.6, 1];
    for (const f of offsets) {
      const z = f * (w * 0.63);
      const radius = detail === 0 ? 0.53 : 0.37;
      box(
        out,
        'concrete',
        [x - radius, 0, z - radius],
        [x + radius, detail ? 3.64 : 4.7, z + radius],
        wetConcrete,
      );
      if (detail === 2)
        box(out, 'concrete', [x - 0.43, 2.55, z - 0.43], [x + 0.43, 3.67, z + 0.43], trim);
    }
  }
  box(out, 'concrete', [-65, 0, -4.88], [-63.66, 4.66, 4.88], wetConcrete);
}

function rails(out, detail) {
  const top = 6.55;
  for (const sign of [-1, 1]) {
    for (let i = 1; i < bays.length; i++) {
      const [a, w0] = bays[i - 1],
        [b, w1] = bays[i];
      const z0 = sign * (w0 - 0.13),
        z1 = sign * (w1 - 0.13);
      tube(out, 'rail', [a, top, z0], [b, top, z1], 0.069, trim, 4);
      if (detail) tube(out, 'rail', [a, 5.66, z0], [b, 5.66, z1], 0.033, trim, 4);
      const step = detail === 0 ? 20 : detail === 1 ? 4.1 : 1.31,
        posts = Math.max(1, Math.ceil((b - a) / step));
      for (let j = 0; j < posts; j++) {
        const t = j / posts,
          x = a + (b - a) * t,
          z = z0 + (z1 - z0) * t;
        box(out, 'rail', [x - 0.041, deckY, z - 0.041], [x + 0.041, top, z + 0.041], trim);
      }
    }
  }
  const end = widthAt(65) - 0.13;
  tube(out, 'rail', [64.93, top, -end], [64.93, top, end], 0.069, trim, 4);
  const count = [3, 5, 11][detail];
  for (let i = 0; i < count; i++) {
    const z = -end + (2 * end * i) / (count - 1);
    box(out, 'rail', [64.9, deckY, z - 0.041], [64.98, top, z + 0.041], trim);
  }
}

function pier(out, detail) {
  deck(out, detail);
  piers(out, detail);
  rails(out, detail);
}

export const buildSkyline = (out) => pier(out, 0);
export const buildDistrict = (out) => pier(out, 1);
export const buildMaster = (out) => pier(out, 2);
