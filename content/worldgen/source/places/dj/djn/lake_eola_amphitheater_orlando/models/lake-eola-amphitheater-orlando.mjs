/**
 * Bandshell of six nested concrete arches that step down toward the lake. Every arch is pale aqua
 * outside and shows a band of the rainbow on its lake side; the front arch carries a crown of
 * leaves and stands on two fountain pylons. +Z is the open side toward the seats, height 0 the
 * ground there; the deck stands on piers over the water behind.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  shell: { slot: 'wall', graph: 'metal_painted', roughness: 0.82, metallic: 0 },
  inside: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8, metallic: 0 },
};

const aqua = rgb('a5dccf');
const aquaSide = rgb('8fd2c4');
const beige = rgb('cdbca2');
const beigeStep = rgb('bdab90');
const beigeBack = rgb('c3b196');
const leaf = [rgb('2ea58d'), rgb('46bda3')];
const teal = rgb('1f9a85');
const tealDark = rgb('17705f');
const water = rgb('97dccb');
const heron = rgb('8b9592');
const concrete = rgb('c9bfab');
const edge = rgb('b7ab94');
const pier = rgb('99968c');
const rail = rgb('2c3a3a');
const dark = rgb('2a2550');
const lamp = rgb('26282a');

const floor = 0.9; // stage above the seats
const front = 7.1;
/** Nested arches: half width, crown above the stage, depth, color of the lake side. */
const arches = [
  [9.85, 9.6, 2.7, '9e1a2c'],
  [9.1, 8.7, 2.4, 'dc7535'],
  [7.95, 7.75, 2.2, 'efc84e'],
  [6.9, 6.7, 2.5, '239a50'],
  [5.8, 5.6, 2.2, '2b8fdd'],
  [4.55, 4.45, 2.2, '3b2c80'],
].map(([half, crown, depth, color]) => ({ half, crown, depth, color: rgb(color) }));
/** Open arches inside: half width, crown, and where each begins. */
const vaults = [
  [8.45, 8.3, front],
  [7.2, 7.1, 4.5],
  [5.95, 5.9, 2.2],
];
const back = -0.2; // stage wall
const spring = 2.4;
const legs = 2; // the front arch ends this high over the stage

/** Outline from the left foot over the crown to the right foot, [x, y]. */
function arch(half, crown, n, foot = 0) {
  const line = [[-half, foot]];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1 - i / n);
    line.push([half * Math.cos(a), spring + (crown - spring) * Math.sin(a)]);
  }
  line.push([half, foot]);
  return line.map(([x, y]) => [x, y + floor]);
}

/** Skin between two outlines of equal length at depths z0 and z1. */
function skin(out, slot, a, z0, b, z1, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const c = typeof color === 'function' ? color(i, a.length - 1) : color;
    const p = [
      [...a[i], z0],
      [...a[i + 1], z0],
      [...b[i + 1], z1],
      [...b[i], z1],
    ];
    quad4(out, slot, ...p, c);
  }
}

function shells(out, o) {
  let z = front;
  for (const [i, { half, crown, depth, color }] of arches.entries()) {
    const foot = i ? 0 : legs;
    const line = arch(half, crown, o.arc, foot);
    const end = z - depth;
    const side = (k, n) => (k === 0 || k === n - 1 ? aquaSide : aqua);
    const band = o.bands ? 0.42 : 0;
    skin(out, 'shell', line, z, line, end + band, side);
    if (band) skin(out, 'paint', line, end + band, line, end, color);
    const next = arches[i + 1];
    if (next) skin(out, 'paint', line, end, arch(next.half, next.crown, o.arc, foot), end, color);
    else {
      fan(out, 'paint', line.map(([x, y]) => [x, y, end]), color);
      if (o.details) rearWall(out, end, color);
    }
    if (next && o.crest) {
      const y = floor + next.crown;
      abox(out, 'paint', [-0.38, y - 0.4, end - 0.75], [0.38, floor + crown - 0.35, end], color);
      abox(out, 'paint', [-0.3, floor + crown - 0.35, end - 0.35], [0.3, floor + crown + 0.22, end + 0.5], color);
    }
    z = end;
  }
}

/** Door and louvres in the lake side wall. */
function rearWall(out, z, color) {
  const y = floor;
  const light = color.map((v) => Math.min(1, v * 1.25 + 0.02));
  const door = [];
  for (let i = 0; i <= 6; i++) {
    const a = (Math.PI * i) / 6;
    door.push([-0.95 * Math.cos(a), y + 1.55 + 0.75 * Math.sin(a), z - 0.05]);
  }
  fan(out, 'paint', [[0.95, y + 0.02, z - 0.05], [-0.95, y + 0.02, z - 0.05], ...door], light);
  for (const x of [-1.6, 1.6])
    abox(out, 'paint', [x - 0.62, y + 2.75, z - 0.08], [x + 0.62, y + 3.1, z], dark);
  abox(out, 'paint', [-0.4, y + 2.85, z - 0.3], [0.4, y + 3.7, z], dark);
}

function hollow(out, o) {
  const lines = vaults.map(([half, crown], i) => arch(half, crown, o.arc, i ? 0 : legs));
  // Face of the front arch.
  skin(out, 'shell', arch(arches[0].half, arches[0].crown, o.arc, legs), front, lines[0], front, aqua);
  for (const [i, line] of lines.entries()) {
    const z0 = vaults[i][2];
    const z1 = vaults[i + 1]?.[2] ?? back;
    skin(out, 'inside', line, z0, line, z1, beige);
    const next = vaults[i + 1];
    if (next)
      skin(out, 'inside', line, z1, arch(next[0], next[1], o.arc, i ? 0 : legs), z1, beigeStep);
  }
  fan(out, 'inside', lines.at(-1).map(([x, y]) => [x, y, back]), beigeBack);
  // Undersides of the front arch and the piers behind it.
  const y = floor + legs;
  for (const s of [-1, 1]) {
    abox(out, 'inside', [Math.min(s * 8.45, s * 9.85), y - 0.12, front - 2.7], [Math.max(s * 8.45, s * 9.85), y, front], beigeStep);
    abox(out, 'inside', [Math.min(s * 7.2, s * 9.1), floor, 3.6], [Math.max(s * 7.2, s * 9.1), y + 0.4, 4.45], beige);
    if (o.details) column(out, s * 8.75, front - 1.1, floor, y - 0.1);
  }
  if (o.details) {
    abox(out, 'inside', [-5.4, floor + 3.35, back], [5.4, floor + 3.47, back + 0.09], beigeStep);
    for (const [half, crown, z0] of vaults) lamps(out, half - 0.35, crown - 0.35, z0 - 0.7);
  }
}

function column(out, x, z, y0, y1) {
  const at = (i, r, y) => {
    const a = (Math.PI * i) / 4;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  for (const [r, a, b] of [[0.34, y0, y0 + 0.18], [0.2, y0 + 0.18, y1 - 0.2], [0.34, y1 - 0.2, y1]])
    for (let i = 0; i < 8; i++)
      quad4(out, 'shell', at(i, r, a), at(i, r, b), at(i + 1, r, b), at(i + 1, r, a), aqua);
}

function lamps(out, half, crown, z) {
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.1 + (0.8 * i) / 12);
    const [x, y] = [half * Math.cos(a), floor + spring + (crown - spring) * Math.sin(a)];
    abox(out, 'paint', [x - 0.13, y - 0.16, z - 0.13], [x + 0.13, y + 0.14, z + 0.13], lamp);
  }
}

/** Crown of pointed leaves around the opening. */
function leaves(out, count) {
  const [half, crown] = vaults[0];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const a = Math.PI * (1 - t);
    const at = (d, r) => {
      const b = a - d / 8.4;
      const n = [(crown - spring) * Math.cos(b), half * Math.sin(b)];
      const len = Math.hypot(...n);
      return [
        half * Math.cos(b) + (n[0] / len) * r,
        floor + spring + (crown - spring) * Math.sin(b) + (n[1] / len) * r,
        front + 0.05,
      ];
    };
    const wide = (0.44 * 31) / count;
    const tip = at(0, 1.12);
    const mid = [...at(0, 0.02).slice(0, 2), front + 0.2]; // ridge of the leaf
    quad4(out, 'paint', at(-wide * 0.8, 0.02), mid, tip, at(-wide, 0.48), leaf[0]);
    quad4(out, 'paint', mid, at(wide * 0.8, 0.02), at(wide, 0.48), tip, leaf[1]);
  }
}

/** Fountain pylon beside the opening: round-headed stelae rising toward the stage. */
function pylon(out, s, o) {
  const z0 = front - 0.5;
  const pieces = [
    [7.65, 0.5, 4.0, 0.55],
    [8.5, 0.5, 3.5, 0.72],
    [9.3, 0.55, 2.9, 0.9],
    [10.15, 0.5, 2.1, 0.62],
  ];
  const slab = (x, half, top, depth, z, color) => {
    const n = o.details ? 6 : 2;
    const head = Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [s * x - half * Math.cos(a), floor + top - half + half * Math.sin(a)];
    });
    const line = [[s * x - half, floor], ...head, [s * x + half, floor]];
    fan(out, 'paint', line.map(([a, b]) => [a, b, z + depth]), color);
    for (let i = 0; i + 1 < line.length; i++)
      quad4(out, 'paint', [...line[i], z], [...line[i], z + depth], [...line[i + 1], z + depth], [...line[i + 1], z], teal);
    fan(out, 'paint', line.map(([a, b]) => [a, b, z]).reverse(), teal);
  };
  for (const [x, half, top, depth] of pieces) {
    slab(x, half, top, depth, z0, teal);
    if (!o.details) continue;
    slab(x, half - 0.13, top - 0.13, 0.05, z0 + depth, water);
    for (const dx of [-0.12, 0.12])
      abox(out, 'paint', [s * x + dx - 0.035, floor + 0.5, z0 + depth + 0.05], [s * x + dx + 0.035, floor + top - 0.55, z0 + depth + 0.09], tealDark);
  }
  abox(out, 'paint', [Math.min(s * 7.05, s * 10.75), floor, z0 - 0.05], [Math.max(s * 7.05, s * 10.75), floor + 0.28, z0 + 1.05], teal);
  if (o.details) {
    // Bird relief in the middle of the pylon: body, bent neck, beak.
    const at = ([x, y]) => [s * x, floor + y, z0 + 1.0];
    const piece = (points) => fan(out, 'paint', points.map(at), heron);
    piece(
      Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * i) / 5;
        const [u, v] = [0.34 * Math.cos(a), 0.62 * Math.sin(a)];
        return [9.15 + u + 0.3 * v, 0.95 + v];
      }),
    );
    piece([[9.05, 1.3], [9.35, 1.35], [9.0, 1.85], [8.8, 1.8]]);
    piece([[8.8, 1.8], [9.0, 1.85], [9.2, 2.2], [9.02, 2.32]]);
    piece([[9.02, 2.32], [9.2, 2.2], [9.55, 1.98]]);
  }
}

/** Mapped edge of the deck over the water, closed by the curved stage front. */
const deckRing = [
  [-13.9, 4.2], [-13.6, 1.8], [-13, -0.6], [-11.9, -2.9], [-10.4, -5.2], [-8.6, -7.2], [-6.3, -8.7],
  [-3.4, -9.8], [0, -10.3], [3.4, -9.8], [6.3, -8.7], [8.6, -7.2], [10.4, -5.2], [11.9, -2.9],
  [13, -0.6], [13.6, 1.8], [13.9, 4.2], [12.6, 6.6], [10.4, 8.6], [7.4, 10.1], [3.8, 11], [0, 11.3],
  [-3.8, 11], [-7.4, 10.1], [-10.4, 8.6], [-12.6, 6.6],
];

function deck(out, o) {
  const ring = o.far ? deckRing.filter((_, i) => i % 2 === 0) : deckRing;
  extrude(out, 'deck', ring, 0.15, floor, edge, { topColor: concrete, bottom: true });
  const inner = ring.map(([x, z]) => [x * 0.9, z > 0 ? z * 0.94 : z * 0.86]);
  extrude(out, 'deck', inner, -2.2, 0.15, pier, { top: false });
  if (!o.details) return;
  // Railing along the water side.
  const n = 17;
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = [deckRing[i], deckRing[i + 1]].map(([x, z]) => [x * 0.975, z * 0.975]);
    for (const [y0, y1] of [[1.0, 1.06], [0.62, 0.65], [0.3, 0.33]])
      for (const f of [0, 1]) {
        const [p, q] = f ? [b, a] : [a, b];
        quad4(out, 'paint', [p[0], floor + y0, p[1]], [q[0], floor + y0, q[1]], [q[0], floor + y1, q[1]], [p[0], floor + y1, p[1]], rail);
      }
    for (let k = 0; k < 2; k++) {
      const [x, z] = [0, 1].map((m) => a[m] + ((b[m] - a[m]) * k) / 2);
      abox(out, 'paint', [x - 0.035, floor, z - 0.035], [x + 0.035, floor + 1.06, z + 0.035], rail);
    }
  }
  // Steps down to the seats on both sides of the stage front.
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++)
      abox(out, 'deck', [Math.min(s * 12.4, s * 14.2), -0.4, 6.2], [Math.max(s * 12.4, s * 14.2), 0.72 - k * 0.18, 7.2 + k * 0.34], concrete);
}

function build(out, o) {
  deck(out, o);
  shells(out, o);
  hollow(out, o);
  leaves(out, o.leaves);
  for (const s of [-1, 1]) pylon(out, s, o);
}

const levels = {
  skyline: { arc: 12, leaves: 15, far: true },
  district: { arc: 20, leaves: 31, bands: true, crest: true },
  master: { arc: 36, leaves: 31, bands: true, crest: true, details: true },
};
const wrap = (o) =>
  layered(outward((out) => build(out, o)), { over: ['deck', 'shell', 'inside', 'paint'] });
export const buildSkyline = wrap(levels.skyline);
export const buildDistrict = wrap(levels.district);
export const buildMaster = wrap(levels.master);
