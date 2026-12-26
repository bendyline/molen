/** Round open-air theatre: arcaded outer wall, seating round a marble stage, pergola on the crest and a gate block on the axis. */
import { pointedArch, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.83 },
  steps: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.87 },
  stage: { slot: 'foundation', graph: 'stone_marble', roughness: 0.6 },
  detail: { slot: 'trim', graph: 'stone_travertine', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'openings in shade', roughness: 0.7 },
};
const wallTone = rgb('e9dfcd');
const innerTone = rgb('e4d8c2');
const trimTone = rgb('f1e9da');
const treadTone = rgb('efe5d2');
const riserTone = rgb('d6c8ae');
const floorTone = rgb('ddd3c2');
const stageTone = rgb('e8e0d3');
const shade = rgb('5b5348');
const glass = rgb('46575a');
const green = rgb('56645b');
const chairs = rgb('3a3a3c');

const [cx, cz] = site.center;
const rad = Math.PI / 180;
const { seating } = site;
const front = site.frontDegrees;
const gate = 11.5;
const wallOuter = site.radius - 0.6;
const wallInner = wallOuter - 0.9;
const foot = -1.3;
const stageY = 1;
const crest = 10.2;
const walk = 6;
const wallTop = 13.6;
const levels = [
  { slice: 22, rows: 3, arch: 0, bays: 0 },
  { slice: 14, rows: 7, arch: 1, bays: 21 },
  { slice: 6, rows: 12, arch: 3, bays: 21 },
  { slice: 4, rows: 22, arch: 7, bays: 21 },
];
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (color, m) => color.map((v) => Math.min(1, v * m));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
];

// phi runs in degrees from the axis through the gate block, r in metres from the middle of the round.
function at(phi, r, y) {
  const a = (site.axisDegrees + phi) * rad;
  return [cx + r * Math.sin(a), y, cz - r * Math.cos(a)];
}
const radial = (phi) => sub(at(phi, 1, 0), at(phi, 0, 0));
const sideways = (phi) => radial(phi + 90);
const flip = (v) => v.map((x) => -x);

function tri(out, slot, p, toward, color) {
  const [a, b] = [sub(p[1], p[0]), sub(p[2], p[0])];
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const l = Math.hypot(...n);
  if (l < 1e-3) return;
  const s = (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0 ? -1 : 1) / l;
  out.addTriangle(slot, 'palette:#ffffff', p, n.map((v) => v * s), UV, color);
}
function face(out, slot, [a, b, c, d], toward, color) {
  tri(out, slot, [a, b, c], toward, color);
  tri(out, slot, [a, c, d], toward, color);
}
const up = [0, 1, 0];
const down = [0, -1, 0];

/** A curved box between two angles, two radii and two heights; `skip` names faces nobody can see. */
function sector(out, slot, p0, p1, r0, r1, y0, y1, color, { slice = 90, skip = '', topColor = color, topSlot = slot } = {}) {
  const n = Math.max(1, Math.ceil(Math.abs(p1 - p0) / slice));
  for (let i = 0; i < n; i++) {
    const [a, b] = [lerp(p0, p1, i / n), lerp(p0, p1, (i + 1) / n)];
    const out3 = radial((a + b) / 2);
    if (!skip.includes('o')) face(out, slot, [at(a, r1, y0), at(b, r1, y0), at(b, r1, y1), at(a, r1, y1)], out3, color);
    if (!skip.includes('i')) face(out, slot, [at(a, r0, y0), at(b, r0, y0), at(b, r0, y1), at(a, r0, y1)], flip(out3), color);
    if (!skip.includes('t')) face(out, topSlot, [at(a, r0, y1), at(b, r0, y1), at(b, r1, y1), at(a, r1, y1)], up, topColor);
    if (skip.includes('b')) face(out, slot, [at(a, r0, y0), at(b, r0, y0), at(b, r1, y0), at(a, r1, y0)], down, tint(color, 0.9));
  }
  if (skip.includes('e')) return;
  const s = Math.sign(p1 - p0);
  face(out, slot, [at(p0, r0, y0), at(p0, r1, y0), at(p0, r1, y1), at(p0, r0, y1)], sideways(p0).map((v) => -v * s), color);
  face(out, slot, [at(p1, r0, y0), at(p1, r1, y0), at(p1, r1, y1), at(p1, r0, y1)], sideways(p1).map((v) => v * s), color);
}

/** Rows of seats rising outward, with the side walls that show at both ends. */
function tier(out, p0, p1, r0, r1, y0, y1, rows, slice, { tread = treadTone, riser = riserTone, slot = 'steps', ends = true } = {}) {
  const n = Math.max(1, Math.ceil(Math.abs(p1 - p0) / slice));
  for (let k = 0; k < rows; k++) {
    const [ra, rb] = [lerp(r0, r1, k / rows), lerp(r0, r1, (k + 1) / rows)];
    const [ya, yb] = [lerp(y0, y1, k / rows), lerp(y0, y1, (k + 1) / rows)];
    for (let i = 0; i < n; i++) {
      const [a, b] = [lerp(p0, p1, i / n), lerp(p0, p1, (i + 1) / n)];
      const inward = flip(radial((a + b) / 2));
      // The first riser reaches below the floor, so no daylight shows where the floor stops short.
      const low = k === 0 && y0 === stageY ? foot : ya;
      face(out, slot, [at(a, ra, low), at(b, ra, low), at(b, ra, yb), at(a, ra, yb)], inward, riser);
      face(out, slot, [at(a, ra, yb), at(b, ra, yb), at(b, rb, yb), at(a, rb, yb)], up, k % 7 === 6 ? tint(tread, 0.95) : tread);
    }
    if (!ends) continue;
    const s = Math.sign(p1 - p0);
    for (const [p, side] of [
      [p0, -s],
      [p1, s],
    ])
      face(out, 'limestone', [at(p, ra, foot), at(p, rb, foot), at(p, rb, yb), at(p, ra, yb)], sideways(p).map((v) => v * side), innerTone);
  }
}

/** One bay of the outer wall. An opening is { half, sill, spring, rise, through }. */
function bay(out, p0, p1, openings, steps, color) {
  const mid = (p0 + p1) / 2;
  const deg = (u) => mid + u / wallOuter / rad;
  const n = radial(mid);
  if (steps === 1) {
    // Far level: the doors are dark shapes on the wall instead of cut openings.
    for (const o of openings.filter((o) => !o.through)) {
      const shape = [[-o.half, o.sill], [o.half, o.sill], [o.half, o.spring], [0, o.spring + o.rise], [-o.half, o.spring]].map(([u, y]) => at(deg(u), wallOuter + 0.12, y));
      if (!o.blind) for (const k of [1, 2, 3]) tri(out, 'dark', [shape[0], shape[k], shape[k + 1]], n, shade);
    }
    openings = openings.filter((o) => o.through);
  }
  const strip = (r, a, b, ya, yb, y1, toward) =>
    face(out, 'limestone', [at(a, r, ya), at(b, r, yb), at(b, r, y1), at(a, r, y1)], toward, toward === n ? color : innerTone);
  const sheets = [
    [wallOuter, n],
    [wallInner, flip(n)],
  ];
  for (const [r, toward] of sheets) {
    let y = foot;
    const list = toward === n ? openings : openings.filter((o) => o.through);
    for (const [k, o] of list.entries()) {
      const top = list[k + 1] ? list[k + 1].sill : wallTop;
      if (o.sill > y) strip(r, p0, p1, y, y, o.sill, toward);
      strip(r, p0, deg(-o.half), o.sill, o.sill, top, toward);
      strip(r, deg(o.half), p1, o.sill, o.sill, top, toward);
      const head = pointedArch(o.half, o.rise, steps);
      for (let i = 0; i + 1 < head.length; i++)
        strip(r, deg(head[i][0]), deg(head[i + 1][0]), o.spring + head[i][1], o.spring + head[i + 1][1], top, toward);
      y = top;
    }
    if (!list.length) strip(r, p0, p1, foot, foot, wallTop, toward);
  }
  for (const o of openings) {
    const back = o.through ? wallInner : wallOuter - 0.55;
    const head = [[-o.half, o.sill - o.spring], ...pointedArch(o.half, o.rise, steps), [o.half, o.sill - o.spring]];
    for (let i = 0; i + 1 < head.length; i++) {
      const [a, b] = [head[i], head[i + 1]];
      const [pa, pb] = [deg(a[0]), deg(b[0])];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const toward = sideways(mid).map((v) => -v * Math.sign(m[0] || 1));
      toward[1] = i === 0 || i === head.length - 2 ? 0 : -1;
      face(out, 'detail', [at(pa, wallOuter, o.spring + a[1]), at(pb, wallOuter, o.spring + b[1]), at(pb, back, o.spring + b[1]), at(pa, back, o.spring + a[1])], toward, tint(wallTone, 0.95));
    }
    face(out, 'detail', [at(deg(-o.half), wallOuter, o.sill), at(deg(o.half), wallOuter, o.sill), at(deg(o.half), back, o.sill), at(deg(-o.half), back, o.sill)], up, trimTone);
    if (o.through) continue;
    const ground = o.sill;
    for (let i = 1; i + 2 < head.length; i++) {
      const [a, b] = [head[i], head[i + 1]];
      face(
        out,
        o.blind ? 'limestone' : 'dark',
        [at(deg(a[0]), back, ground), at(deg(b[0]), back, ground), at(deg(b[0]), back, o.spring + b[1]), at(deg(a[0]), back, o.spring + a[1])],
        n,
        o.blind ? tint(wallTone, 0.93) : shade,
      );
    }
  }
}

function outerWall(out, L, level) {
  if (!level) {
    for (const s of [-1, 1]) {
      sector(out, 'limestone', s * gate, s * front, wallInner, wallOuter, foot, wallTop, tint(wallTone, 0.93), { slice: 20.5, skip: 'e' });
      sector(out, 'detail', s * gate, s * front, wallInner - 0.1, wallOuter + 0.6, wallTop, 14.3, trimTone, { slice: 20.5, skip: 'ib' });
    }
    return;
  }
  const width = (front - gate) / L.bays;
  for (const s of [-1, 1])
    for (let i = 0; i < L.bays; i++) {
      const [p0, p1] = [s * (gate + i * width), s * (gate + (i + 1) * width)].sort((a, b) => a - b);
      const mid = (p0 + p1) / 2;
      const last = i >= L.bays - 2;
      const blind = i === 0;
      const openings = last
        ? [{ half: 2.1, sill: foot + 0.9, spring: 4.6, rise: 2.7, through: true }]
        : [
            { half: 1.45, sill: foot + 0.9, spring: 2.5, rise: 1.9, blind },
            { half: 1.95, sill: 6.05, spring: 9.6, rise: 2.6, through: !blind, blind },
          ];
      bay(out, p0, p1, openings, L.arch, wallTone);
      const deg = (u) => u / wallOuter / rad;
      // Balcony in front of each open upper arch.
      if (!last && !blind) {
        if (level > 1) sector(out, 'detail', mid - deg(2.5), mid + deg(2.5), wallOuter, wallOuter + 1, 5.72, 6.04, trimTone, { slice: 3, skip: 'ib' });
        if (level > 1) {
          sector(out, 'detail', mid - deg(2.5), mid + deg(2.5), wallOuter + 0.78, wallOuter + 0.96, 6.9, 7.08, trimTone, { slice: 3, skip: 'b' });
          const posts = level > 2 ? 9 : 4;
          for (let k = 0; k < posts; k++) {
            const p = mid + deg(lerp(-2.35, 2.35, k / (posts - 1)));
            const w = deg(level > 2 ? 0.1 : 0.16);
            sector(out, 'detail', p - w, p + w, wallOuter + 0.8, wallOuter + 0.94, 6.04, 6.9, trimTone, { skip: 't' });
          }
        } else sector(out, 'detail', mid - deg(2.5), mid + deg(2.5), wallOuter, wallOuter + 0.95, 5.72, 7.05, trimTone, { slice: 7, skip: 'i' });
      }
      // Tall engaged column on the joint between two bays.
      const joint = s * (gate + (i + 1) * width);
      const column = (half, reach, y0, y1, color) =>
        sector(out, 'detail', joint - deg(half), joint + deg(half), wallOuter, wallOuter + reach, y0, y1, color, { skip: 'i' });
      if (i < L.bays - 1) {
        if (level > 1) {
          column(0.62, 0.95, foot, 0.7, trimTone);
          for (const [half, reach] of level > 2
            ? [
                [0.42, 0.46],
                [0.3, 0.66],
                [0.15, 0.76],
              ]
            : [[0.36, 0.66]])
            column(half, reach, 0.7, 12.7, tint(trimTone, 1 - (0.42 - half) * 0.06));
          column(0.6, 0.95, 12.7, 13.6, trimTone);
        } else sector(out, 'detail', joint - deg(0.45), joint + deg(0.45), wallOuter, wallOuter + 0.7, foot, 13.6, trimTone, { skip: 'it' });
      }
    }
  for (const s of [-1, 1]) {
    if (level > 1) sector(out, 'detail', s * gate, s * (front - 2 * width), wallOuter, wallOuter + 0.16, 5.2, 5.66, trimTone, { slice: width, skip: 'ib' });
    sector(out, 'detail', s * gate, s * front, wallInner - 0.15, wallOuter + 0.55, 13.6, 14.05, trimTone, { slice: width, skip: 'b' });
    if (level > 1) sector(out, 'detail', s * gate, s * front, wallInner - 0.4, wallOuter + 0.95, 14.05, 14.4, tint(trimTone, 1.02), { slice: width, skip: 'b' });
  }
}

function endPiers(out) {
  for (const s of [-1, 1]) {
    sector(out, 'limestone', s * (front - 0.2), s * (front + 1.5), wallInner - 0.7, wallOuter + 0.8, foot, 14.5, wallTone);
    sector(out, 'detail', s * (front - 0.6), s * (front + 1.9), wallInner - 1.1, wallOuter + 1.2, 14.5, 15.1, trimTone, { skip: 'b' });
  }
}

function seats(out, L, level) {
  const { lowerCenter, upperCenter, sides } = seating;
  const total = L.rows;
  const part = (from, to) => Math.max(1, Math.round((total * (to - from)) / 33));
  const ledge = 4.4;
  const [l0, l1] = lowerCenter.radii;
  const [u0, u1] = upperCenter.radii;
  tier(out, -lowerCenter.halfDegrees, lowerCenter.halfDegrees, l0, l1, stageY, ledge, part(l0, l1), L.slice);
  sector(out, 'steps', -upperCenter.halfDegrees, upperCenter.halfDegrees, l1, u0, foot, ledge, treadTone, { slice: L.slice, skip: 'oie' });
  tier(out, -upperCenter.halfDegrees, upperCenter.halfDegrees, u0, u1, ledge, crest, part(u0, u1), L.slice);
  for (const s of [-1, 1]) {
    const p = (v) => s * v;
    tier(out, p(sides.degrees[0]), p(sides.degrees[1]), sides.radii[0], sides.radii[1], stageY, crest, total, L.slice);
    // Between the middle and the side seats: a stair, a walled landing and a block of dark chairs above it.
    sector(out, 'limestone', p(lowerCenter.halfDegrees), p(upperCenter.halfDegrees), l0 + 2.5, u0, foot, ledge + 0.9, innerTone, { slice: 8, skip: 'o', topColor: treadTone });
    tier(out, p(upperCenter.halfDegrees), p(sides.degrees[0]), l0 + 1, u0, stageY, ledge, part(l0, u0), 10, { ends: false });
    tier(out, p(upperCenter.halfDegrees), p(sides.degrees[0]), u0, 35, ledge, 7.6, Math.max(1, part(u0, 35)), 10, {
      ends: false,
      tread: level ? chairs : tint(chairs, 1.6),
      riser: level ? chairs : tint(chairs, 1.6),
      slot: 'dark',
    });
    tier(out, p(upperCenter.halfDegrees), p(sides.degrees[0]), 35, u1, 7.6, crest, part(35, u1), 10, { ends: false });
    if (level > 1)
      // Narrow stairs divide the side seats.
      for (const v of [57.7, 73.1, 88.6])
        tier(out, p(v - 0.9), p(v + 0.9), sides.radii[0] - 0.05, sides.radii[1], stageY + 0.06, crest + 0.06, total, 10, {
          tread: tint(riserTone, 0.96),
          riser: tint(riserTone, 0.9),
        });
    // Crest path, its back wall and the walkway behind the arcade.
    sector(out, 'steps', p(7), p(sides.degrees[1]), u1, 46.9, 0, crest, treadTone, { slice: L.slice, skip: 'oi' });
    sector(out, 'limestone', p(gate), p(sides.degrees[1]), 46.9, 47.7, 0, 11, innerTone, { slice: L.slice });
    sector(out, 'steps', p(gate), p(sides.degrees[1]), 47.7, wallInner, 0, walk, floorTone, { slice: L.slice, skip: 'oi' });
  }
}

function pergola(out, L, level) {
  const [from, to] = [14, 101];
  const posts = [4, 8, 16, 16][level];
  for (const s of [-1, 1]) {
    for (let i = 0; i <= posts; i++) {
      const p = s * lerp(from, to, i / posts);
      const w = [0.9, 0.7, 0.5, 0.5][level];
      sector(out, 'detail', p - w, p + w, 46.95, 47.65, 11, 12.9, wallTone, { skip: 't' });
    }
    sector(out, 'detail', s * (from - 0.6), s * (to + 0.6), 46.75, 47.85, 12.9, 13.75, trimTone, { slice: L.slice, skip: 'b' });
    if (level > 1) sector(out, 'detail', s * (from - 0.9), s * (to + 0.9), 46.45, 48.15, 13.75, 14.05, tint(trimTone, 1.02), { slice: L.slice, skip: 'b' });
  }
}

function gateBlock(out, L, level) {
  const slice = level ? 3.5 : 8;
  // Side toward the seats: a tall block between two glazed boxes.
  sector(out, 'limestone', -7, 7, 43.3, 49, crest - 0.4, 16.1, wallTone, { slice });
  sector(out, 'detail', -7.5, 7.5, 42.85, 49.4, 16.1, 16.7, trimTone, { slice, skip: 'b' });
  const inner = 43.3 - 0.06;
  const panel = (p0, p1, y0, y1, color, slot = 'dark', d = 0) =>
    face(out, slot, [at(p0, inner - d, y0), at(p1, inner - d, y0), at(p1, inner - d, y1), at(p0, inner - d, y1)], flip(radial((p0 + p1) / 2)), color);
  if (level)
    for (const c of [-3.7, 0, 3.7]) {
      if (level > 1) panel(c - 1.35, c + 1.35, crest + 0.1, 15.5, tint(wallTone, 0.9), 'limestone', 0);
      for (const u of [-0.6, 0.6]) panel(c + u - 0.24, c + u + 0.24, 13.6, 15.1, shade, 'dark', 0.06);
      panel(c - 0.62, c + 0.62, 11.4, 12.6, glass, 'dark', 0.06);
    }
  for (const s of [-1, 1]) {
    sector(out, 'limestone', s * 7, s * 13.4, 43.6, 47, crest - 0.4, 12.2, innerTone, { slice: 7 });
    sector(out, 'detail', s * 7, s * 13.7, 42.7, 47.3, 12.2, 12.95, trimTone, { slice: 7, skip: 'b' });
    if (level) {
      const [a, b] = [s * 7.9, s * 12.7];
      face(out, 'dark', [at(a, 43.54, 10.8), at(b, 43.54, 10.8), at(b, 43.54, 12.05), at(a, 43.54, 12.05)], flip(radial(s * 10)), glass);
    }
  }
  // Side toward the square: a curved front with a portico below and an open gallery under the roof.
  const outer = wallOuter + 0.5;
  sector(out, 'limestone', -gate, gate, 47, outer, foot, 13.9, wallTone, { slice, skip: 'i' });
  sector(out, 'detail', -gate, gate, 46.8, outer + 0.7, 13.9, 14.7, trimTone, { slice, skip: 'b' });
  for (const s of [-1, 1]) sector(out, 'detail', s * gate, s * (gate + 0.75), 53, outer + 1.1, foot, 15.9, green);
  if (!level) return;
  const sheet = (p0, p1, y0, y1, color, slot, d) => {
    const n = Math.max(1, Math.ceil((p1 - p0) / slice));
    for (let i = 0; i < n; i++) {
      const [a, b] = [lerp(p0, p1, i / n), lerp(p0, p1, (i + 1) / n)];
      face(out, slot, [at(a, outer + d, y0), at(b, outer + d, y0), at(b, outer + d, y1), at(a, outer + d, y1)], radial((a + b) / 2), color);
    }
  };
  sheet(-9.6, 9.6, 11.1, 13.4, shade, 'dark', 0.12);
  sheet(-9.6, 9.6, 0, 4.4, shade, 'dark', 0.12);
  sector(out, 'detail', -gate + 0.2, gate - 0.2, outer, outer + 0.5, 5.4, 6, trimTone, { slice, skip: 'ib' });
  const posts = level > 1 ? 10 : 5;
  for (let i = 0; i < posts; i++) {
    const p = lerp(-9.6, 9.6, i / (posts - 1));
    sector(out, 'detail', p - 0.26, p + 0.26, outer, outer + 0.4, 11, 13.5, trimTone, { skip: 'it' });
  }
  for (let i = 0; i < 6; i++) {
    const p = lerp(-9.8, 9.8, i / 5);
    sector(out, 'detail', p - 0.45, p + 0.45, outer, outer + 0.75, foot, 5.4, trimTone, { skip: 'it' });
  }
}

function stageAndWings(out, L, level) {
  const slice = [30, 15, 8, 5][level];
  const side = seating.sides.degrees[1];
  // The round floor runs a little way under the first row of seats.
  const n = Math.round((2 * side) / slice);
  for (let i = 0; i < n; i++) {
    const [a, b] = [lerp(-side, side, i / n), lerp(-side, side, (i + 1) / n)];
    tri(out, 'stage', [at(0, 0, stageY), at(a, 14.8, stageY), at(b, 14.8, stageY)], up, stageTone);
  }
  for (const s of [-1, 1]) {
    sector(out, 'stage', s * side, s * front, 0, wallInner, foot, stageY, stageTone, { slice, skip: 'io' });
    sector(out, 'stage', s * front, s * 180, 0, site.poolRadius, foot, stageY, stageTone, { slice, skip: 'ioe' });
    // Low white wall between the stage and the pool.
    sector(out, 'detail', s * front, s * 180, site.poolRadius - 0.45, site.poolRadius, foot, 2, trimTone, { slice, skip: 'e' });
    // Solid wings that close the seats toward the sea.
    sector(out, 'limestone', s * side, s * 125, 21, 46, stageY - 0.4, 10.7, innerTone, { slice, topColor: treadTone });
    sector(out, 'limestone', s * 125, s * 147, 27, 44.5, stageY - 0.4, 5.4, wallTone, { slice, topColor: treadTone });
    if (level > 1) {
      sector(out, 'detail', s * (side - 0.2), s * 125.3, 20.8, 46.2, 10.7, 10.95, trimTone, { slice, skip: 'b' });
      sector(out, 'detail', s * 125.05, s * 147.3, 26.8, 44.7, 5.4, 5.65, trimTone, { slice, skip: 'b' });
      const door = (p, r, w) =>
        face(out, 'dark', [at(p - w, r, stageY), at(p + w, r, stageY), at(p + w, r, stageY + 2.6), at(p - w, r, stageY + 2.6)], flip(radial(p)), shade);
      door(s * 114, 20.94, 3);
      door(s * 135, 26.94, 2);
    }
  }
}

function build(out, level) {
  const L = levels[level];
  outerWall(out, L, level);
  endPiers(out);
  seats(out, L, level);
  pergola(out, L, level);
  gateBlock(out, L, level);
  stageAndWings(out, L, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
