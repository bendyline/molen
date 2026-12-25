/**
 * Signature Bridge, Delhi: twin carriageways on piers and a bent steel pylon with a harp of stays.
 *
 * The pylon stands where the open map widens the deck round its two legs, 251 m from the last pier on
 * the west bank; its shape is measured on two open photographs (reference-rights/open-review.md).
 * The deck, the piers and the frame come from map-frame.json: +X runs east along the deck, +Z south.
 */
import { readFileSync } from 'node:fs';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { bridgeSurfaces } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { westernTransition } from './west-approach.mjs';

const { controls } = JSON.parse(
  readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'),
);

export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  // Painted sheaths: a bare metal would turn the thin stays black against the sky.
  stays: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0 },
  marking: {
    slot: 'trim',
    localRef: 'palette:#f3f2e8',
    name: 'carriageway paint',
    roughness: 0.87,
    metallic: 0,
  },
};

const colors = {
  concrete: rgb('b6bab3'),
  deck: rgb('616a6d'),
  marking: rgb('d8d8cc'),
  steel: rgb('cdc7af'),
  stays: rgb('d9dcd8'),
  glass: rgb('74878a'),
  trim: rgb('8f9998'),
  rib: rgb('7d7a69'),
};
const palette = 'palette:#ffffff';

/** Middle of the widened deck in the open map; the legs start here. */
const pylonAt = -179;
const mainSpan = 251;
const sideSpan = 36;
const eastEnd = 72;
const halfDeck = 17.6;
const median = 1.55;
const girder = 3.1;

/**
 * The pylon from the side: height, front (west) edge and back (east) edge from its foot, how far the
 * middle of a leg stands from the bridge's axis, and half its width across the bridge.
 */
const legs = [
  [16, -5, 5, 21, 2.9],
  [45, 10, 26, 15.2, 3.2],
  [67, 20.3, 37.8, 10.4, 3.4],
  [81, 25, 43.5, 7.2, 3.5],
  [96, 27.6, 50, 3.65, 3.6],
];
const mast = [
  [96, 27.6, 50, 0, 7.25],
  [104, 28.6, 52.6, 0, 6.7],
  [118, 29.4, 51.3, 0, 5.8],
  [142.3, 32.7, 46.6, 0, 4.5],
];
/** Steel, glass and rim of the tip, each lower on the river side: [height, edge, half width]. */
const tip = {
  steel: [
    [[118, 29.4, 5.8], [118, 51.3, 5.8]],
    [[138.4, 32.2, 4.7], [142.3, 46.6, 4.5]],
  ],
  glass: [
    [[138.4, 32.4, 4.5], [142.3, 46.4, 4.3]],
    [[160.8, 36, 3.57], [164.1, 45, 3.43]],
  ],
  cap: [
    [[160.8, 35.9, 3.67], [164.1, 45.1, 3.53]],
    [[161.7, 36, 3.64], [165, 45, 3.5]],
  ],
};
/** Dark joints across the pylon's sides: height at the back edge and at the river edge. */
const ribs = [
  [129, 121.6],
  [117, 107],
  [110, 97],
  [92, 62],
];

const segment = (out, surface, a, b, width, depth = width) =>
  beam(out, surface, a, b, width, depth, colors[surface]);

function face(out, surface, points) {
  out.addQuad(
    surface,
    palette,
    points,
    normalFor(...points),
    points.map(([x, y, z]) => [x + z, y]),
    colors[surface],
  );
}

function sweep(out, surface, frames) {
  for (let i = 1; i < frames.length; i++) {
    const start = frames[i - 1];
    const end = frames[i];
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4;
      face(out, surface, [start[j], end[j], end[next], start[next]]);
    }
  }
  face(out, surface, frames[0]);
  face(out, surface, [...frames.at(-1)].reverse());
}

/** Height and middle of the deck at a station. */
function curve(x) {
  const upper = controls.findIndex(([next]) => x <= next);
  const index = upper < 0 ? controls.length - 1 : Math.max(1, upper);
  const [a, az, ay] = controls[index - 1];
  const [b, bz, by] = controls[index];
  const t = (x - a) / (b - a);
  return [x, ay + (by - ay) * t, az + (bz - az) * t];
}

function strip(out, surface, left, right, topOffset, depth) {
  sweep(
    out,
    surface,
    controls.map(([x, center, y]) => {
      const top = y + topOffset;
      return [
        [x, top, center + left],
        [x, top - depth, center + left],
        [x, top - depth, center + right],
        [x, top, center + right],
      ];
    }),
  );
}

function roadway(out, detail) {
  for (const direction of [-1, 1]) {
    const left = Math.min(direction * halfDeck, direction * median);
    const right = Math.max(direction * halfDeck, direction * median);
    strip(out, 'concrete', left, right, 0, girder);
    strip(out, 'deck', left + 0.62, right - 0.62, 0.08, 0.1);
    if (!detail) continue;
    for (const edge of [left, right - 0.42]) {
      strip(out, 'concrete', edge, edge + 0.42, 1.12, 1.14);
      if (detail > 1) strip(out, 'trim', edge + 0.07, edge + 0.35, 1.39, 0.2);
    }
  }
}

function markings(out) {
  const first = controls[0][0];
  const last = controls.at(-1)[0];
  const mark = (start, end, offset) => {
    const [a, ay, az] = curve(start);
    const [b, by, bz] = curve(end);
    const half = 0.075;
    face(out, 'marking', [
      [a, ay + 0.12, az + offset - half],
      [a, ay + 0.12, az + offset + half],
      [b, by + 0.12, bz + offset + half],
      [b, by + 0.12, bz + offset - half],
    ]);
  };
  for (const side of [-1, 1]) {
    for (const offset of [2.45, 16.7])
      for (let i = 1; i < controls.length; i++)
        mark(controls[i - 1][0], controls[i][0], offset * side);
    for (const offset of [5.96, 9.57, 13.18])
      for (let start = first + 1.2; start < last - 1.2; start += 10) {
        const end = Math.min(start + 3.25, last - 1.2);
        const bend = controls.find(([station]) => station > start && station < end);
        if (bend) {
          mark(start, bend[0], offset * side);
          mark(bend[0], end, offset * side);
        } else mark(start, end, offset * side);
      }
  }
}

/** The deck widens round the two legs, as the map draws it. */
function platforms(out) {
  const [, y] = curve(pylonAt);
  const x = (offset) => pylonAt + offset;
  for (const side of [-1, 1]) {
    const ring = [
      [x(-29.5), side * halfDeck],
      [x(-13), side * 24.4],
      [x(14), side * 24.4],
      [x(30), side * halfDeck],
    ];
    const top = ring.map(([px, pz]) => [px, y - 0.05, pz]);
    const low = ring.map(([px, pz]) => [px, y - girder + 0.05, pz]);
    face(out, 'concrete', side > 0 ? [...top].reverse() : top);
    face(out, 'concrete', side > 0 ? low : [...low].reverse());
    for (let i = 0; i < 3; i++) {
      const wall = [low[i], low[i + 1], top[i + 1], top[i]];
      face(out, 'concrete', side > 0 ? wall : wall.reverse());
    }
    segment(out, 'concrete', [pylonAt, -10, side * 21], [pylonAt, y - girder + 0.2, side * 21], 6.8, 11);
  }
}

function pier(out, x, detailed) {
  const [, y] = curve(x);
  for (const side of [-1, 1])
    segment(out, 'concrete', [x, -10, side * 10.5], [x, y - (detailed ? 4.4 : 2.9), side * 10.5], 4.6, 3.2);
  if (detailed) segment(out, 'concrete', [x, y - 4.4, -14], [x, y - 4.4, 14], 4.2, 2.6);
}

const steel = (out, surface, sections, side = 1) =>
  sweep(
    out,
    surface,
    sections.map(([y, front, back, z, half]) => [
      [pylonAt + front, y, side * z - half],
      [pylonAt + back, y, side * z - half],
      [pylonAt + back, y, side * z + half],
      [pylonAt + front, y, side * z + half],
    ]),
  );

/** The pylon's edges and width at a height, between the measured sections. */
function sectionAt(y) {
  const rows = y <= 96 ? legs : mast;
  const i = Math.max(1, rows.findIndex(([top]) => y <= top));
  const [low, high] = [rows[i - 1], rows[i]];
  const t = (y - low[0]) / (high[0] - low[0]);
  return low.map((value, k) => value + (high[k] - value) * t);
}

function stay(out, top, deck, width, detail) {
  if (detail) {
    segment(out, 'stays', top, deck, width);
    return;
  }
  const half = width * 0.5;
  const band = (a) => [
    top.map((value, i) => value - a[i]),
    deck.map((value, i) => value - a[i]),
    deck.map((value, i) => value + a[i]),
    top.map((value, i) => value + a[i]),
  ];
  for (const points of [band([0, 0, half]), band([0, half, 0])]) {
    face(out, 'stays', points);
    face(out, 'stays', [...points].reverse());
  }
}

function stays(out, detail) {
  const interval = detail ? 1 : 2;
  for (const side of [-1, 1]) {
    // Fifteen toward the river, 13.6 m apart on the deck, the farthest from highest up.
    for (let i = 0; i < 15; i += interval) {
      const [height, front, , z] = sectionAt(136 - (i * 70) / 14);
      const x = pylonAt - 243.6 + i * 13.6;
      const [, y] = curve(x);
      stay(
        out,
        [pylonAt + front + 1.2, height, side * (height < 96 ? z : 3)],
        [x, y + 0.4, side * 16.9],
        detail ? 0.36 : 0.83,
        detail,
      );
    }
    // Four behind, held together over the fourth pier east of the pylon.
    for (let i = 0; i < 4; i++) {
      const [height, , back] = sectionAt(127 - i * 9);
      const x = pylonAt + 151 - i * 3.6;
      const [, y] = curve(x);
      stay(
        out,
        [pylonAt + back - 1.2, height, side * 3],
        [x, y + 0.4, side * 15.6],
        detail ? 0.5 : 0.92,
        detail,
      );
    }
  }
}

const tipFrame = ([front, back]) => [
  [pylonAt + front[1], front[0], -front[2]],
  [pylonAt + back[1], back[0], -back[2]],
  [pylonAt + back[1], back[0], back[2]],
  [pylonAt + front[1], front[0], front[2]],
];

/** Glazing bars of the tip. */
function crownFrame(out) {
  const [low, high] = tip.glass.map(tipFrame);
  const at = (corner, t) => low[corner].map((value, i) => value + (high[corner][i] - value) * t);
  for (let corner = 0; corner < 4; corner++) {
    segment(out, 'trim', low[corner], high[corner], 0.36);
    for (let line = 1; line < 6; line++)
      segment(out, 'trim', at(corner, line / 6), at((corner + 1) % 4, line / 6), 0.24);
  }
}

function joints(out) {
  const outer = (y, edge) => {
    const [, front, back, z, half] = sectionAt(y);
    return [front + (back - front) * edge, y, z + half + 0.06];
  };
  for (const [atBack, atFront] of ribs)
    for (const side of [-1, 1]) {
      const steps = atFront < 96 ? 5 : 1;
      for (let i = 0; i < steps; i++) {
        const [a, b] = [i / steps, (i + 1) / steps].map((t) => {
          const [x, y, z] = outer(atBack + (atFront - atBack) * t, 1 - t);
          return [pylonAt + x, y, side * z];
        });
        beam(out, 'steel', a, b, 0.3, 0.7, colors.rib);
      }
    }
}

function build(out, detail) {
  roadway(out, detail);
  if (detail) markings(out);
  platforms(out);
  for (let i = 0; i < 3; i++) pier(out, pylonAt - mainSpan - i * sideSpan, detail > 0);
  for (let x = pylonAt + sideSpan; x < eastEnd; x += sideSpan) pier(out, x, detail > 0);
  for (const side of [-1, 1]) steel(out, 'steel', legs, side);
  steel(out, 'steel', mast.slice(0, 3));
  for (const [part, sections] of Object.entries(tip))
    sweep(out, part === 'glass' ? 'glass' : 'steel', sections.map(tipFrame));
  if (detail) joints(out);
  if (detail > 1) crownFrame(out);
  stays(out, detail);
  westernTransition(out, detail);
}

const over = { over: ['concrete', 'steel', 'deck', 'trim', 'marking', 'glass', 'stays'] };
const drawn = (detail) => layered(outward((out) => build(out, detail)), over);

export const buildSkyline = drawn(0);
export const buildDistrict = drawn(1);
export const buildMaster = drawn(2);
