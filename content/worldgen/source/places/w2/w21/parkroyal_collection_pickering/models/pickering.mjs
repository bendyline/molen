/** PARKROYAL's E-plan hotel wings, planted sky gardens and striated podium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  plinth: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.22, roughness: 0.39 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.58 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0.06, roughness: 0.8 },
};

const stone = ['b7af9d', 'c3bba9', 'aba592', 'b9b4a1'].map(rgb);
const glass = ['66898a', '5c7e84', '709196', '52727e'].map(rgb);
const foliage = ['60774a', '708556', '536940', '798c59', '667c4b'].map(rgb);
const leafShadow = rgb('4c5f3a');
const grey = rgb('97978a');
const slate = rgb('556667');
const water = rgb('5a8e89');
const shade = rgb('807d6b');

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function slab(out, detail, { x0, x1, low, high, back, front, wave, phase, slot = 'stone', tint }) {
  const n = detail.curve;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = x0 + t * (x1 - x0);
    const z =
      front +
      wave * (0.5 * Math.sin(t * Math.PI * 6 + phase) + 0.35 * Math.sin(t * Math.PI * 2 - 0.8));
    return [x, z];
  });
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    face(
      out,
      slot,
      [
        [a[0], low, a[1]],
        [b[0], low, b[1]],
        [b[0], high, b[1]],
        [a[0], high, a[1]],
      ],
      tint,
    );
    face(
      out,
      slot,
      [
        [a[0], high, back],
        [a[0], high, a[1]],
        [b[0], high, b[1]],
        [b[0], high, back],
      ],
      tint,
    );
    if (detail.curve > 10)
      face(
        out,
        slot,
        [
          [b[0], low, back],
          [b[0], low, b[1]],
          [a[0], low, a[1]],
          [a[0], low, back],
        ],
        tint,
      );
  }
  for (const [side, [x, z]] of [
    [-1, points[0]],
    [1, points.at(-1)],
  ]) {
    const end = [
      [x, low, back],
      [x, low, z],
      [x, high, z],
      [x, high, back],
    ];
    if (side > 0) end.reverse();
    face(out, slot, end, tint);
  }
  box(out, slot, [x0, low, back - 0.2], [x1, high, back + 0.36], tint);
}

function plant(out, x, y, z, r, h, detail, variation) {
  const n = detail.plants > 20 ? 7 : 5;
  const leaf = (y, scale, off) =>
    radialRing(y, r * scale, Math.max(0.4, r * scale * 0.86), n, [x + off, z - off * 0.3]);
  loft(
    out,
    'garden',
    [
      leaf(y, 0.55, 0),
      leaf(y + h * 0.49, 1.14, r * 0.08),
      leaf(y + h * 0.91, 0.61, r * 0.18),
      leaf(y + h, 0.15, 0.1),
    ],
    foliage[variation % foliage.length],
    { cap: false },
  );
  if (h > 4 && detail.plants > 19)
    beam(out, 'metal', [x, y - 0.27, z], [x + r * 0.06, y + h * 0.45, z], 0.31, 0.34, shade);
}

function base(out, detail) {
  loft(
    out,
    'plinth',
    [chamferedRectangle(0, 0, 0, 158, 60.2, 5), chamferedRectangle(0, 0.66, 0, 158, 60.2, 5)],
    grey,
  );
  box(out, 'glass', [-74.75, 0.6, -25.1], [74.4, 11.72, 16.12], glass[0]);
  box(out, 'glass', [-73, 11.2, -24.2], [72.8, 23.03, 16.6], slate);
  const bands = [
    [4.2, 21.0, 3.8],
    [7.0, 22.2, 4.8],
    [9.0, 23.8, 5.2],
    [11.45, 24.9, 5.4],
    [14.03, 26.7, 5.1],
    [16.4, 24.42, 4.3],
    [18.92, 24.7, 5.0],
    [21.25, 24.4, 4.4],
    [23.39, 25.59, 4.5],
  ];
  for (const [i, [y, front, wave]] of bands.entries()) {
    if (detail.curve <= 5 && i % 2) continue;
    slab(out, detail, {
      x0: -75.6,
      x1: 75.6,
      low: y - 0.94,
      high: y,
      back: -27.2,
      front,
      wave,
      phase: i * 0.41,
      tint: stone[i % stone.length],
    });
  }
  for (const x of [-66, -41, -18, 11, 35, 62])
    beam(out, 'stone', [x, 0.45, 22.8], [x + 0.52, 12.8, 22.2], 1.55, 1.62, stone[0]);
  if (detail.curve > 5) {
    box(out, 'roof', [-71.8, 22.64, -14.6], [70.23, 23.55, 21.3], shade);
    box(out, 'garden', [-21.67, 23.55, 16.31], [31.54, 23.73, 22.55], water);
    slab(out, detail, {
      x0: -74.5,
      x1: -26.0,
      low: 23.35,
      high: 24.17,
      back: 6.7,
      front: 21.6,
      wave: 4.6,
      phase: 1.83,
      tint: leafShadow,
      slot: 'garden',
    });
    for (const x of [-70, -51, -35, 37, 54, 68])
      plant(out, x, 23.24, 16.9, 3.55, 6.35, detail, Math.floor(Math.abs(x)));
  }
}

function tower(out, detail, [x, width, depth, top], i) {
  const inner = chamferedRectangle(x, 24.2, -5.75, width, depth, 0.62);
  const upper = inner.map(([x, , z]) => [x, top, z]);
  loft(out, 'glass', [inner, upper], glass[i % glass.length]);
  box(
    out,
    'roof',
    [x - width * 0.494, top - 0.35, -5.75 - depth * 0.49],
    [x + width * 0.494, top + 0.2, -5.75 + depth * 0.49],
    stone[2],
  );
  const ext = x + width * 0.5;
  const zNear = depth * 0.5 - 5.75;
  const zFar = -depth * 0.5 - 5.75;
  const tinted = detail.curve <= 5 ? 3 : detail.curve <= 10 ? 7 : detail.curve + 1;
  for (let col = 1; col <= tinted; col++) {
    const u = x - width * 0.5 + (col * width) / (tinted + 1);
    for (const [z, sign] of [
      [zNear, 1],
      [zFar, -1],
    ]) {
      const p = [
        [u - 0.24, 24.2, z + sign * 0.035],
        [u + 0.19, 24.2, z + sign * 0.035],
        [u + 0.19, top - 0.3, z + sign * 0.035],
        [u - 0.24, top - 0.3, z + sign * 0.035],
      ];
      if (sign < 0) p.reverse();
      face(out, 'metal', p, col % 4 === 0 ? stone[3] : slate);
    }
    if (detail.curve <= 10) continue;
    const z = -depth * 0.5 - 5.75 + (col * depth) / (tinted + 1);
    face(
      out,
      'metal',
      [
        [ext + 0.035, 24.2, z + 0.16],
        [ext + 0.035, 24.2, z],
        [ext + 0.035, top - 0.24, z],
        [ext + 0.035, top - 0.24, z + 0.16],
      ],
      slate,
    );
  }
  const dy = detail.curve <= 5 ? 17.6 : detail.curve <= 10 ? 8.0 : 4.45;
  for (let y = 28.9; y + 0.6 < top; y += dy) {
    box(
      out,
      'metal',
      [x - width / 2, y, zNear - 0.07],
      [x + width / 2, y + 0.12, zNear + 0.065],
      grey,
    );
    if (detail.curve > 10)
      box(
        out,
        'metal',
        [x - width / 2, y, zFar - 0.066],
        [x + width / 2, y + 0.12, zFar + 0.066],
        grey,
      );
  }
}

function gardens(out, detail) {
  for (const [i, y] of [26.4, 46.2, 64.65, 82.12].entries()) {
    slab(out, detail, {
      x0: -76.2 + 0.5 * i,
      x1: 72.7 + i * 0.21,
      low: y - 1.12,
      high: y,
      back: 4.0,
      front: 25.37 - 0.57 * i,
      wave: 5.24,
      phase: i * 0.117,
      tint: stone[i % stone.length],
    });
    slab(out, detail, {
      x0: -69.3,
      x1: 66.7,
      low: y - 0.2,
      high: y + 0.32,
      back: 9.58,
      front: 23.3 - 0.57 * i,
      wave: 4.4,
      phase: i * 0.119,
      tint: leafShadow,
      slot: 'garden',
    });
    if (detail.plants <= 0) continue;
    const points =
      detail.plants < 21
        ? [-59, -24, -11, 13, 24, 56]
        : [-65, -52, -36, -25, -15, -4, 9, 21, 32, 41, 54, 65];
    for (const [j, x] of points.entries()) {
      const r = 2.12 + 1.13 * Math.abs(Math.sin(i + j * 1.52));
      const d = 2.25 + 2.52 * Math.abs(Math.cos(i * 2.1 + j * 0.76));
      const z = 16.5 + 2.76 * Math.sin(i * 0.69 + j * 1.17);
      plant(out, x, y + 0.25, z, r, d, detail, i * 5 + j);
    }
  }
}

function build(out, detail) {
  base(out, detail);
  box(out, 'glass', [-70.2, 24.16, -25.0], [71.01, 86.64, -15.3], glass[2]);
  const towers = [
    [-50.5, 30.0, 37.8, 88.1],
    [0, 31.2, 39.6, 88.8],
    [48.82, 30.6, 37.4, 87.9],
  ];
  towers.forEach((part, i) => {
    tower(out, detail, part, i);
  });
  gardens(out, detail);
}

export const buildSkyline = (out) => build(out, { curve: 5, plants: 0 });
export const buildDistrict = (out) => build(out, { curve: 10, plants: 12 });
export const buildStreet = (out) => build(out, { curve: 18, plants: 22 });
export const buildCloseup = (out) => build(out, { curve: 34, plants: 31 });
