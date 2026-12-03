import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
};

const { stones, hearth, hearthOutline, siteSurface: field } = site;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tint = (c, m) => c.map((v) => clamp(v * m, 0, 1));

function terrain(x, z) {
  const [nx, nz] = field.count;
  const u = clamp((x - field.origin[0]) / field.step, 0, nx - 1);
  const v = clamp((z - field.origin[1]) / field.step, 0, nz - 1);
  const i = Math.min(nx - 2, Math.floor(u)),
    j = Math.min(nz - 2, Math.floor(v));
  const a = u - i,
    b = v - j,
    k = j * nx + i;
  return (
    (field.y[k] * (1 - a) + field.y[k + 1] * a) * (1 - b) +
    (field.y[k + nx] * (1 - a) + field.y[k + nx + 1] * a) * b
  );
}

function frame([x, z], bearing) {
  const angle = (bearing * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (u, y, v) => [x + c * u - s * v, y, z + s * u + c * v];
}

function faceBands(out, rings, slot, baseTint, asymmetric) {
  for (let layer = 1; layer < rings.length; layer++) {
    const low = rings[layer - 1],
      high = rings[layer];
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      const color = tint(baseTint, 0.92 + layer * 0.018 + 0.065 * Math.cos(i * 1.17 + asymmetric));
      tri(out, slot, low[i], high[i], high[j], color);
      tri(out, slot, low[i], high[j], low[j], tint(color, 1.02));
    }
  }
}

function cap(out, ring, slot, color, lift) {
  const center = ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, lift, 0]);
  for (let i = 0; i < ring.length; i++)
    tri(out, slot, center, ring[(i + 1) % ring.length], ring[i], color);
}

function monolith(out, stone, level) {
  const move = frame(stone.position, stone.bearing);
  const ground = terrain(...stone.position);
  const crossSection =
    level < 2
      ? [
          [-0.46, -0.45],
          [0.43, -0.48],
          [0.51, 0.31],
          [-0.5, 0.44],
        ]
      : [
          [-0.5, -0.24],
          [-0.41, -0.48],
          [0.16, -0.5],
          [0.44, -0.36],
          [0.5, 0.18],
          [0.34, 0.47],
          [-0.24, 0.49],
          [-0.47, 0.23],
        ];
  const source = stone.slices;
  const bands =
    level === 0
      ? [source[0], source[2], source.at(-1)]
      : level < 3
        ? [source[0], source[1], source[3], source.at(-1)]
        : source;
  const rings = bands.map(([t, span, lean, cleave], layer) =>
    crossSection.map(([u, v], side) => {
      const chip =
        level > 1 ? Math.sin(stone.label * 1.7 + layer * 1.61 + side * 1.43) * 0.034 * t : 0;
      const crest = t < 0.74 ? 0 : 3.6 * (t - 0.74) * (stone.crest * u + v * 0.05);
      const ledge = (side % 2 === 0 ? 1 : -1) * cleave;
      const x = (u * span + lean + chip) * stone.width;
      const y = ground + stone.height * (t + crest + chip * 0.5) - (t === 0 ? 0.59 : 0);
      const z = (v * (1 - cleave) + ledge) * stone.thickness;
      return move(x, y, z);
    }),
  );
  const sandstone = rgb(stone.color);
  faceBands(out, rings, 'stone', sandstone, stone.label * 0.33);
  cap(out, rings.at(-1), 'stone', tint(sandstone, 1.03), level === 3 ? 0.032 : 0);
}

function centralHearth(out, level) {
  const stop = (p, scale, depth) => {
    const x = hearth.position[0] + (p[0] - hearth.position[0]) * scale;
    const z = hearth.position[1] + (p[1] - hearth.position[1]) * scale;
    return [x, terrain(x, z) + depth, z];
  };
  const rim = hearthOutline.map((p) => stop(p, 1, 0.004));
  const bowl = hearthOutline.map((p) => stop(p, 0.72, -0.17));
  const skirt = rim.map(([x, y, z]) => [x, Math.min(-0.36, y - 0.065), z]);
  const [x, z] = hearth.position;
  const fill = [x, terrain(x, z) - 0.195, z];
  const dryTurf = rgb('74844c'),
    earth = rgb('635a42');
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    tri(out, 'earth', bowl[i], bowl[j], rim[j], dryTurf);
    tri(out, 'earth', bowl[i], rim[j], rim[i], dryTurf);
    tri(out, 'earth', fill, bowl[j], bowl[i], earth);
    tri(out, 'earth', skirt[i], rim[i], rim[j], dryTurf);
    tri(out, 'earth', skirt[i], rim[j], skirt[j], dryTurf);
  }
  const place = frame(hearth.position, hearth.bearing);
  const rock = rgb('8e8974');
  const pieces = [
    [-1, 0.97, -0.89, -0.69],
    [-0.99, -0.74, -0.68, 0.83],
    [0.73, 1.0, -0.59, 0.78],
    [-0.69, 0.62, 0.65, 0.89],
  ];
  for (const [id, [u0, u1, w0, w1]] of pieces.entries()) {
    const p = [
      [u0 + 0.04, w0],
      [u1 - 0.07, w0 + 0.023],
      [u1, w0 + 0.074],
      [u1 - 0.029, w1 - 0.034],
      [u1 - 0.125, w1],
      [u0 + 0.039, w1 - 0.021],
      [u0, w1 - 0.126],
    ];
    const base = p
      .map(([u, v]) => place(u, -0.132, v))
      .map(([x, y, z]) => [x, terrain(x, z) + y, z]);
    const top = p
      .map(([u, v], i) => place(u, ((i * 2 + id) % 4) * 0.019 - 0.022, v))
      .map(([x, y, z]) => [x, terrain(x, z) + y, z]);
    const color = tint(rock, 0.94 + id * 0.028);
    faceBands(out, [base, top], 'stone', color, id);
    cap(out, top, 'stone', color, level === 3 ? 0.023 : 0.005);
  }
}

function build(out, detail) {
  centralHearth(out, detail);
  for (const stone of stones) monolith(out, stone, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
