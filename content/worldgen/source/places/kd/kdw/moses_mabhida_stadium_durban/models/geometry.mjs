import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.93, metallic: 0 },
  rim: { graph: 'metal_perforated_square', slot: 'wall', roughness: 0.74, metallic: 0.23 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.18 },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'matte field and seat rows',
    slot: 'foundation',
    roughness: 0.96,
    metallic: 0,
  },
};

const concrete = [0.68, 0.66, 0.6];
const steel = [0.82, 0.85, 0.82];
const shade = [0.57, 0.61, 0.59];
const white = [0.91, 0.91, 0.86];
const gray = [0.57, 0.62, 0.61];
const steelRib = [0.69, 0.72, 0.71];
const green = [0.3, 0.43, 0.29];
const seats = [
  [0.37, 0.47, 0.49],
  [0.48, 0.56, 0.53],
  [0.57, 0.6, 0.56],
];

function panel(out, slot, points, direction, tint) {
  const n = normalFor(...points.slice(0, 3));
  const order =
    n.reduce((sum, v, i) => sum + v * direction[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

const up = [0, 1, 0];
const ellipse = (rx, rz, y, a) => [rx * Math.cos(a), y, rz * Math.sin(a)];
const innerRoof = (a) => {
  const along = Math.cos(a);
  return [
    120.3 * along,
    39.6 + 4.0 * Math.sin(a) * Math.sin(a),
    71.1 * Math.sin(a) * (1 - 0.19 * Math.abs(along)),
  ];
};

function bowl(out, detail) {
  const sides = [24, 48, 72][detail];
  const angle = (i) => (2 * Math.PI * i) / sides;
  const tiers = [
    [156.8, 130.7, 0, 'base', concrete],
    [156.8, 130.7, 2.9, 'base', concrete],
    [152.5, 128.5, 10.1, 'rim', shade],
    [157.8, 135.4, 19.2, 'rim', steelRib],
    [160.2, 139.4, 33.9, 'rim', steel],
    [158.8, 138.2, 35.74, 'steel', white],
  ];
  for (let i = 0; i < sides; i++) {
    const a = angle(i),
      b = angle(i + 1),
      mid = (a + b) / 2;
    const outward = [Math.cos(mid), 0, Math.sin(mid)];
    for (let j = 1; j < tiers.length; j++) {
      const [r0, d0, y0] = tiers[j - 1];
      const [r1, d1, y1, kind, tint] = tiers[j];
      panel(
        out,
        kind,
        [
          ellipse(r0, d0, y0, a),
          ellipse(r0, d0, y0, b),
          ellipse(r1, d1, y1, b),
          ellipse(r1, d1, y1, a),
        ],
        outward,
        tint,
      );
    }
    const outerA = ellipse(158.8, 138.2, 35.74, a);
    const outerB = ellipse(158.8, 138.2, 35.74, b);
    const innerA = innerRoof(a),
      innerB = innerRoof(b);
    const bend = (p, q) => p.map((v, j) => (j === 1 ? (v + q[j]) / 2 - 0.84 : (v + q[j]) / 2));
    const middleA = bend(outerA, innerA),
      middleB = bend(outerB, innerB);
    panel(out, 'roof', [outerA, outerB, middleB, middleA], up, i % 3 === 0 ? steel : white);
    panel(out, 'roof', [middleA, middleB, innerB, innerA], up, white);
    if (detail) {
      panel(out, 'roof', [outerA, outerB, middleB, middleA], [0, -1, 0], steelRib);
      panel(out, 'roof', [middleA, middleB, innerB, innerA], [0, -1, 0], steel);
    }
    const count = detail > 1 ? 6 : detail ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const lower = j / count,
        upper = (j + 1) / count;
      const point = (t, phi) => ellipse(83.0 + t * 48.9, 58.4 + t * 61.2, 1.2 + t * 29.5, phi);
      panel(
        out,
        'lawn',
        [point(lower, a), point(lower, b), point(upper, b), point(upper, a)],
        up,
        seats[(j + Math.floor(i / 4)) % seats.length],
      );
    }
    if (detail && i % (detail > 1 ? 2 : 3) === 0) {
      tube(
        out,
        'steel',
        ellipse(153.3, 128.6, 10.1, a),
        ellipse(160.3, 139.6, 33.8, a),
        0.39,
        steelRib,
        4,
      );
    }
  }
  box(out, 'lawn', [-70.1, 0, -44.8], [70.1, 1.26, 44.8], green);
  if (detail) box(out, 'lawn', [-0.052, 1.26, -34], [0.052, 1.274, 34], white);
}

function archHeight(x) {
  return 102 * Math.pow(Math.max(0, 1 - (x / 170) * (x / 170)), 0.8);
}

function forkDepth(x) {
  return 53.8 * Math.pow(Math.max(0, (-x - 89.8) / 80.2), 1.43);
}

function member(out, from, to, count, branch) {
  const section = (x, sign) => {
    const z = branch * forkDepth(x);
    const y = archHeight(x);
    const half = branch ? 2.15 : 2.6;
    const ring = [
      [x, Math.max(1.12, y - 2.69), z - half],
      [x, y + 3, z - half],
      [x, y + 3, z + half],
      [x, Math.max(1.12, y - 2.69), z + half],
    ];
    return ring[sign];
  };
  const directions = [[0, 0, -1], up, [0, 0, 1], [0, -1, 0]];
  for (let i = 0; i < count; i++) {
    const a = from + ((to - from) * i) / count;
    const b = from + ((to - from) * (i + 1)) / count;
    for (const [j, direction] of directions.entries()) {
      const k = (j + 1) % directions.length;
      panel(
        out,
        'steel',
        [section(a, j), section(b, j), section(b, k), section(a, k)],
        direction,
        j === 0 || j === 3 ? steel : white,
      );
    }
  }
}

function bridgeArch(out, detail) {
  const counts = [12, 22, 44];
  member(out, -89.8, 0, Math.round(counts[detail] * 0.43), 0);
  member(out, 0, 170, counts[detail], 0);
  for (const sign of [-1, 1]) {
    member(out, -170, -89.8, Math.round(counts[detail] * 0.47), sign);
    const z = sign * 53.8;
    box(out, 'base', [-174.2, 0, z - 4.76], [-164.6, 2.55, z + 4.76], concrete);
  }
  box(out, 'base', [164.8, 0, -4.67], [174.2, 2.56, 4.67], concrete);
  if (!detail) return;
  const count = detail > 1 ? 36 : 20;
  for (let i = 0; i < count; i++) {
    const phi = ((i + 0.5) * 2 * Math.PI) / count;
    const point = innerRoof(phi);
    const [x, y, z] = point;
    const branch = Math.sign(z) * forkDepth(x);
    tube(
      out,
      'steel',
      [x, archHeight(x) - 2.07, branch],
      [x, y + 0.04, z],
      detail > 1 ? 0.075 : 0.108,
      steel,
      4,
    );
  }
}

function shape(out, detail) {
  bowl(out, detail);
  bridgeArch(out, detail);
  for (let i = 0; i < 4; i++) {
    const x = -158.5 + i * 2.2;
    const y = i * 0.62;
    box(out, 'base', [x - 2.1, y, -28.3 + i * 1.17], [-141.7, y + 0.62, 28.3 - i * 1.17], concrete);
  }
}

export const buildSkyline = outward((out) => shape(out, 0), { ground: ['lawn'] });
export const buildDistrict = outward((out) => shape(out, 1), { ground: ['lawn'] });
export const buildMaster = outward((out) => shape(out, 2), { ground: ['lawn'] });
