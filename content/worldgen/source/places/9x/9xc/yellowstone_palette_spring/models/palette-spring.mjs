import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  mineral: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.92 },
  wet: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.61 },
  clearPool: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Shallow geothermal water color',
    roughness: 0.38,
  },
};
const { positions, shelfFractions } = site;
const cream = rgb('e4ddc9'),
  white = rgb('eee9df'),
  powder = rgb('bdb9ad');
const ochre = rgb('c49a69'),
  sienna = rgb('9a633d'),
  wetBrown = rgb('795a3f');
const teal = rgb('9cbaad'),
  aqua = rgb('95bdad'),
  dark = rgb('8a8679');
const rawEdge = rgb('b4aa94');
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const clamp = (n) => Math.min(1, Math.max(0, n));
const align = [
  { i: 6, v: [0, 2, 4, 7, 9, 12, 14] },
  { i: 3, v: [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14] },
  { i: 2, v: positions.map((_, i) => i) },
  { i: 1, v: positions.map((_, i) => i) },
];

function channel(p, depth) {
  const [x, y, z] = p;
  const run = -4.8 + 5.9 * Math.sin(z * 0.105 + 0.4) + z * 0.155;
  const tail = clamp(1 - Math.abs(x - run) / (21.8 - 0.149 * z));
  const split = clamp(1 - Math.abs(x + 22.4 - 0.13 * z) / 7.2) * 0.34;
  const ripple =
    0.32 + 0.27 * Math.sin(x * 0.49 + z * 0.82) + 0.15 * Math.sin(x * 1.2 + y * 0.71 - z * 0.18);
  return clamp((tail + split) * (0.8 + 0.31 * ripple) + depth);
}

function colorAt(p, band, riser) {
  const [x, y, z] = p;
  const carbonate = clamp(
    0.5 + 0.22 * Math.sin(z * 0.42 + x * 0.27) + 0.2 * Math.sin(x * 0.66 + band * 0.41),
  );
  const base = mix(mix(powder, cream, carbonate), white, 0.46);
  const stain = mix(
    ochre,
    mix(sienna, wetBrown, 0.52),
    clamp(channel(p, 0) * (0.74 + 0.24 * Math.sin(z * 0.51))),
  );
  const opal = mix(base, stain, clamp(channel(p, 0) * 1.55 - 0.076));
  const lipShade = riser ? 0.09 + 0.16 * Math.abs(Math.cos(x * 0.83 + y * 0.51)) : 0.021;
  return mix(opal, dark, lipShade);
}

function shelfRow(low, high, v, stage, lip) {
  const frac = shelfFractions[Math.min(shelfFractions.length - 1, v)];
  return low.map((a, i) => {
    const b = high[i];
    const width = low.length - 1;
    const field = Math.sin((Math.PI * i) / width);
    const serration =
      field *
      (0.082 + 0.013 * stage) *
      (Math.sin(i * 0.58 + v * 0.41) + 0.33 * Math.sin(i * 1.31 - v * 0.3));
    const base = frac - 0.085 + serration;
    const t = lip ? base + 0.097 : base;
    const [x, , z] = mix(a, b, t);
    if (i === 0 || i === width) return mix(a, b, t);
    const y = lip ? b[1] - 0.07 : a[1] + (b[1] - a[1]) * (0.1 + 0.048 * Math.sin(i * 0.22 + v));
    return [x, y, z];
  });
}

function terraceSurface(out, a, b, band, riser) {
  for (let i = 0; i < a.length - 1; i++) {
    const u = a[i],
      v = a[i + 1],
      w = b[i],
      r = b[i + 1];
    const spot = mix(mix(u, v, 0.5), mix(w, r, 0.5), 0.5);
    const m = channel(spot, 0) > 0.52 ? 'wet' : 'mineral';
    const edge = Math.max(i === 0 || i === a.length - 2 ? 0.59 : 0, band === 0 ? 0.21 : 0);
    const color = mix(colorAt(spot, band, riser), rawEdge, edge);
    tri(out, m, u, w, v, color);
    tri(out, m, v, w, r, mix(color, cream, 0.054));
  }
}

function skirt(out, boundary) {
  for (let i = 0; i < boundary.length; i++) {
    const a = boundary[i],
      b = boundary[(i + 1) % boundary.length];
    const [ax, , az] = a,
      [bx, , bz] = b;
    tri(out, 'mineral', a, b, [bx, 1.7, bz], cream);
    tri(out, 'mineral', a, [bx, 1.7, bz], [ax, 1.7, az], powder);
  }
}

function puddles(out, rows, stage) {
  const tracks = [3, 7, 10];
  for (const j of tracks) {
    const line = rows[j];
    if (!line) continue;
    const n = line.length;
    const exact = Math.floor(n * 0.53);
    const [x, y, z] = line[exact];
    const spots = [
      [-0.83, -0.14],
      [-0.63, 0.4],
      [-0.07, 0.6],
      [0.52, 0.41],
      [0.79, -0.1],
      [0.18, -0.56],
      [-0.43, -0.48],
    ];
    const radius = stage === 3 ? 2.6 : 1.1;
    const p = spots.map(([px, pz]) => [x + px * radius, y + 0.061, z + pz * 0.55]);
    for (let i = 0; i < p.length; i++) {
      tri(
        out,
        'clearPool',
        [x, y + 0.07, z],
        p[i],
        p[(i + 1) % p.length],
        mix(teal, aqua, 0.22 + i * 0.068),
      );
    }
  }
}

function build(out, stage) {
  const tier = align[stage];
  const rows = tier.v.map((v) => positions[v].filter((_, i) => i % tier.i === 0));
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j],
      k = tier.v[j - 1];
    const shelf = shelfRow(a, b, k, stage, false),
      lip = shelfRow(a, b, k, stage, true);
    terraceSurface(out, a, shelf, k, false);
    terraceSurface(out, shelf, lip, k, true);
    terraceSurface(out, lip, b, k, false);
  }
  const boundary = [
    ...rows[0],
    ...rows.slice(1).map((r) => r.at(-1)),
    ...rows.at(-1).slice(0, -1).reverse(),
    ...rows
      .slice(1, -1)
      .reverse()
      .map((r) => r[0]),
  ];
  skirt(out, boundary);
  if (stage >= 2) puddles(out, rows, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
