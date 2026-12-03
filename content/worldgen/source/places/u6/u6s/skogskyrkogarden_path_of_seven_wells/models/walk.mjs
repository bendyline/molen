import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import route from '../route-controls.json' with { type: 'json' };

export const surfaces = {
  trail: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.97 },
  verge: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Grass verge', roughness: 0.99 },
  crown: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Pine and birch foliage',
    roughness: 0.98,
  },
};

const shade = {
  trail: rgb('b1a092'),
  damp: rgb('958c80'),
  grass: rgb('747a51'),
  soft: rgb('8c8d61'),
  pine: rgb('353c2d'),
  pineLight: rgb('566244'),
  birch: rgb('71804f'),
  birchLight: rgb('9a9c60'),
  bark: rgb('625041'),
  barkTop: rgb('876b54'),
  silver: rgb('bfc0ac'),
  dark: rgb('4c493d'),
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (x, z) =>
  0.5 + 0.23 * Math.sin(0.37 * x + 0.77 * z) + 0.22 * Math.sin(0.89 * x - 1.31 * z);
const pt = (p, y) => [p[0], p[1] + y, p[2]];

const hardCrossings = route.junctions.filter(
  (row) => row.class === 'minor_road' || row.class === 'major_road',
);
const isRoadBreak = (s) => hardCrossings.some((row) => Math.abs(row.station - s) < 5.99);
const roadEdges = hardCrossings.flatMap(({ station }) => [station - 6, station + 6]);

function walk(out, quality) {
  const stride = [4, 2, 1, 1][quality];
  const lines = route.sections.filter(
    ({ s }, i) =>
      i === 0 ||
      i === route.sections.length - 1 ||
      i % stride === 0 ||
      roadEdges.some((edge) => Math.abs(edge - s) < 0.001),
  );
  const ribbons =
    quality < 2
      ? [
          [0, 2, 'verge'],
          [2, 6, 'trail'],
          [6, 8, 'verge'],
        ]
      : [
          [0, 1, 'verge'],
          [1, 2, 'verge'],
          [2, 3, 'trail'],
          [3, 4, 'trail'],
          [4, 5, 'trail'],
          [5, 6, 'trail'],
          [6, 7, 'verge'],
          [7, 8, 'verge'],
        ];
  const offsets = [-0.14, 0.63, 0.487, 0.493, 0.5, 0.49, 0.486, 0.6, -0.14];
  for (let i = 1; i < lines.length; i++) {
    const a = lines[i - 1],
      b = lines[i],
      s = (a.s + b.s) / 2;
    if (isRoadBreak(s)) continue;
    const at = (row, col) => {
      const fade = Math.min(
        1,
        (row.s - route.start) / 4,
        (route.end - row.s) / 4,
        ...roadEdges.map((e) => 0.16 + Math.abs(row.s - e) / 3),
      );
      const h =
        col === 0 || col === 8 ? offsets[col] : 0.462 + Math.max(0, fade) * (offsets[col] - 0.462);
      return pt(row.points[col], h);
    };
    for (const [l, r, slot] of ribbons) {
      const fog = noise(s, 0.6 * l);
      const color =
        slot === 'trail'
          ? tint(shade.trail, shade.damp, 0.2 + 0.28 * fog)
          : tint(shade.grass, shade.soft, 0.15 + 0.23 * fog);
      const a0 = at(a, l),
        b0 = at(b, l),
        c = at(b, r),
        d = at(a, r);
      if (quality >= 2) {
        tri(out, slot, a0, b0, c, color);
        tri(out, slot, a0, c, d, color);
      } else quad4(out, slot, a0, b0, c, d, color);
    }
  }
}

function tapered(out, a, b, r0, r1, n, color, color2 = color) {
  const dir = normalize(b.map((x, i) => x - a[i]));
  const left = normalize(cross(dir, Math.abs(dir[0]) > 0.8 ? [0, 0, 1] : [1, 0, 0]));
  const right = cross(dir, left);
  const point = (p, r, i) => {
    const angle = (i * 2 * Math.PI) / n;
    return p.map((x, j) => x + r * (left[j] * Math.cos(angle) + right[j] * Math.sin(angle)));
  };
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'timber',
      point(a, r0, i),
      point(a, r0, i + 1),
      point(b, r1, i + 1),
      point(b, r1, i),
      tint(color, color2, noise(i, r0)),
    );
  }
}

function crown(out, p, w, h, n, seed, color, lighter, rounded) {
  const peak = [p[0] + 0.23 * w * Math.cos(seed), p[1] + h, p[2] + 0.19 * w * Math.sin(seed)];
  const bottom = [p[0], p[1] - 0.23 * h, p[2]];
  const ring = Array.from({ length: n }, (_, k) => {
    const angle = seed + (2 * Math.PI * k) / n;
    const width = w * (0.76 + 0.45 * noise(seed, k));
    return [
      p[0] + width * Math.cos(angle),
      p[1] + h * 0.16 * Math.sin(2.31 * k + seed),
      p[2] + width * Math.sin(angle),
    ];
  });
  const shoulder = rounded
    ? ring.map(([x, y, z], i) => [
        mix(peak[0], x, 0.71 + 0.11 * noise(i, seed)),
        mix(peak[1], y, 0.61 + 0.13 * noise(seed, i + 6)),
        mix(peak[2], z, 0.69 + 0.13 * noise(i + 2, seed)),
      ])
    : ring;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      a = ring[i],
      b = ring[j];
    tri(
      out,
      'crown',
      peak,
      shoulder[j],
      shoulder[i],
      tint(color, lighter, 0.42 + 0.38 * noise(i, seed)),
    );
    if (rounded) {
      tri(
        out,
        'crown',
        shoulder[i],
        shoulder[j],
        b,
        tint(color, lighter, 0.24 + 0.43 * noise(seed, i + 1)),
      );
      tri(out, 'crown', shoulder[i], b, a, tint(color, lighter, 0.28 + 0.34 * noise(i + 3, seed)));
    }
    tri(out, 'crown', bottom, a, b, tint(color, lighter, 0.08 + 0.23 * noise(seed, i)));
  }
}

function trees(out, quality) {
  for (const [i, row] of route.trees.entries()) {
    if (quality === 0 && (row.row || i % 5 !== 0)) continue;
    if (quality === 1 && i % 3 !== 0) continue;
    if (quality === 2 && row.row && i % 5 !== 0) continue;
    const birch = row.kind === 'birch';
    const [x, y, z] = row.base;
    const v = noise(i, 8),
      jitter = noise(row.s, 3);
    const height = birch ? 10.5 + v * 4.6 : 15.2 + v * 7.8;
    const width = birch ? 1.6 + v : 1.95 + 1.09 * v;
    const lean = birch ? 0.78 * (jitter - 0.25) : 0.48 * (jitter - 0.45);
    const seed = 0.57 * i;
    const trunk = (t, xoff = 0, zoff = 0) => [
      x + lean * t + xoff,
      y - 0.23 + height * t,
      z + zoff + (jitter - 0.43) * t,
    ];
    const n = [3, 4, 4, 6][quality];
    const color = birch ? shade.silver : shade.bark;
    const top = birch ? shade.silver : shade.barkTop;
    const radius = birch ? 0.15 + 0.11 * v : 0.25 + 0.24 * v;
    const fork = birch ? 0.56 : 0.67;
    if (quality < 2) tapered(out, trunk(0), trunk(0.89), radius, 0.055, n, color, top);
    else {
      tapered(out, trunk(0), trunk(0.13), radius * 1.19, radius * 0.91, n, color);
      tapered(out, trunk(0.13), trunk(fork), radius * 0.91, radius * 0.45, n, color, top);
      tapered(out, trunk(fork), trunk(0.95), radius * 0.46, 0.026, n, top);
    }
    const first = birch ? 0.4 : 0.55;
    const cones = [1, 2, 3, 4][quality];
    const foliage = birch ? shade.birch : shade.pine,
      highlight = birch ? shade.birchLight : shade.pineLight;
    for (let j = 0; j < cones; j++) {
      const t = j / cones;
      const angle = i * 0.91 + j * 2.09;
      const extent = width * (1.17 - 0.63 * t);
      const low = cones === 1 ? 0.76 : mix(first, 0.87, t);
      const dx = 0.46 * extent * Math.cos(angle),
        dz = 0.46 * extent * Math.sin(angle);
      const p = trunk(low, dx, dz);
      crown(
        out,
        p,
        extent,
        height * (cones === 1 ? 0.22 : 0.205 - 0.08 * t),
        n + 1,
        angle,
        foliage,
        highlight,
        quality === 3,
      );
      if (quality < 2) continue;
      tapered(
        out,
        trunk(Math.max(0.34, low - 0.06)),
        trunk(low + 0.045, dx * 2.45, dz * 2.45),
        radius * 0.27,
        0.017,
        3,
        top,
      );
      if (quality === 3) {
        crown(
          out,
          trunk(low + 0.05, dx * 2.14, dz * 2.14),
          extent * 0.56,
          0.19 * height,
          n,
          seed + angle,
          foliage,
          highlight,
          false,
        );
        if (birch && j < 3) {
          const stripe = 0.06 + (j + 1) * 0.12;
          const at = trunk(stripe),
            shift = radius * (1 - stripe * 0.66);
          quad4(
            out,
            'timber',
            [at[0] - shift * 0.4, at[1], at[2] + shift],
            [at[0] + shift * 0.55, at[1] + 0.023, at[2] + shift],
            [at[0] + shift * 0.46, at[1] + 0.095, at[2] + shift * 0.99],
            [at[0] - shift * 0.64, at[1] + 0.071, at[2] + shift * 0.99],
            shade.dark,
          );
        }
      }
    }
  }
}

function build(out, quality) {
  walk(out, quality);
  trees(out, quality);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
