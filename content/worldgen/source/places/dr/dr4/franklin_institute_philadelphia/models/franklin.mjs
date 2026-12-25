/** The Franklin Institute of 1934 on Logan Square, measured in open photographs fitted to its mapped plan. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', metallic: 0, roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.91 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.4 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Bronze and shade', roughness: 0.7 },
};
const tint = {
  wall: rgb('d6cdbb'),
  light: rgb('e2dac9'),
  warm: rgb('cfc5b1'),
  shade: rgb('a59b89'),
  base: rgb('bdb5a7'),
  joint: rgb('8b8479'),
  step: rgb('c9c4ba'),
  stepDark: rgb('aca79d'),
  roof: rgb('8f908b'),
  glass: rgb('3d474d'),
  bronze: rgb('4c4a41'),
  dark: rgb('2a2c2c'),
  letter: rgb('6f6757'),
  addition: rgb('a6a8a6'),
  road: rgb('626363'),
};
const ref = 'palette:#ffffff';
const { PI, cos, sin, abs, hypot, max, min, round, floor } = Math;

/* Heights above the pavement in metres, from the fitted photographs. */
const BASE = 4.4; // top of the rusticated granite storey
const BELT = 4.75;
const LOWER = [6.4, 11.3];
const UPPER = [13.57, 16.61];
const CAPITAL = [16.75, 18.05];
const ENTABLATURE = 18.2;
const FRIEZE = 19.85;
const CORNICE = 21.1;
const ROOF = 22;
const PARAPET = 23.8;
const PEDIMENT = 25.4;
const FLOOR = 4.6; // portico floor at the head of the stairs
const COLUMN_STEP = 4.42;

function face(out, slot, p, color, toward) {
  let points = p;
  let n = normalFor(...points.slice(0, 3));
  if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    points = [...points].reverse();
    n = n.map((v) => -v);
  }
  const uv = points.map(([x, y, z]) =>
    abs(n[1]) > 0.7 ? [x, z] : abs(n[2]) >= abs(n[0]) ? [x, y] : [z, y],
  );
  if (points.length === 3) out.addTriangle(slot, ref, points, n, uv, color);
  else out.addQuad(slot, ref, points, n, uv, color);
}
function cap(out, slot, ring, y, color) {
  const t = triangulate(ring.flat());
  for (let i = 0; i < t.length; i += 3)
    face(
      out,
      slot,
      t.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]),
      color,
      [0, 1, 0],
    );
}
/** A straight wall seen from outside: u runs in metres from a, d stands out from the wall. */
function side(a, b) {
  const length = hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [t[1], -t[0]];
  const at = (u, y, d = 0) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d];
  return { a, b, length, t, n, at };
}
const edges = (ring) =>
  ring.map((a, i) => side(a, ring[(i + 1) % ring.length])).filter((e) => e.length > 0.05);
function panel(out, e, slot, u0, u1, y0, y1, color, d = 0) {
  if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3) return;
  face(
    out,
    slot,
    [e.at(u0, y0, d), e.at(u1, y0, d), e.at(u1, y1, d), e.at(u0, y1, d)],
    color,
    [e.n[0], 0, e.n[1]],
  );
}
/** Box on a wall: front, two ends, top and underside as asked. */
function block(out, e, slot, u0, u1, y0, y1, d0, d1, color, { ends = true, top = true, under = true } = {}) {
  panel(out, e, slot, u0, u1, y0, y1, color, d1);
  if (ends)
    for (const [u, s] of [
      [u0, -1],
      [u1, 1],
    ])
      face(
        out,
        slot,
        [e.at(u, y0, d0), e.at(u, y0, d1), e.at(u, y1, d1), e.at(u, y1, d0)],
        color,
        [e.t[0] * s, 0, e.t[1] * s],
      );
  for (const [on, y, s] of [
    [top, y1, 1],
    [under, y0, -1],
  ])
    if (on)
      face(out, slot, [e.at(u0, y, d0), e.at(u1, y, d0), e.at(u1, y, d1), e.at(u0, y, d1)], color, [
        0,
        s,
        0,
      ]);
}
/** The ring moved outward by d with mitered corners. */
function offsetRing(ring, d) {
  const all = ring.map((a, i) => side(a, ring[(i + 1) % ring.length]));
  return ring.map((p, i) => {
    const m = all[(i + ring.length - 1) % ring.length].n,
      n = all[i].n;
    const k = max(0.35, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + ((m[0] + n[0]) / k) * d, p[1] + ((m[1] + n[1]) / k) * d];
  });
}
/** A projecting course right round a ring, with top and underside. */
function course(out, slot, ring, y0, y1, d, color, under = true, skip = () => false) {
  const outer = offsetRing(ring, d);
  for (const [i, a] of outer.entries()) {
    if (skip(i)) continue;
    const j = (i + 1) % ring.length;
    const n = side(ring[i], ring[j]).n;
    const [b, p, q] = [outer[j], ring[i], ring[j]];
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      color,
      [n[0], 0, n[1]],
    );
    for (const [on, y, s] of [
      [true, y1, 1],
      [under, y0, -1],
    ])
      if (on)
        face(
          out,
          slot,
          [
            [a[0], y, a[1]],
            [b[0], y, b[1]],
            [q[0], y, q[1]],
            [p[0], y, p[1]],
          ],
          color,
          [0, s, 0],
        );
  }
}

const o = site.outline;
/* The upper storeys leave out the podium of the north portico and add the piers beside the main one. */
const MAIN = { center: -1.85, front: 49.15, west: -13.87, east: 10.2, face: 47.25 };
const upper = [
  ...o.slice(0, 29),
  ...o.slice(31, 36),
  [13.35, MAIN.face],
  [-16.66, MAIN.face],
  [-16.63, 43.46],
  o[39],
  o[40],
  o[41],
];
const NORTH = 28; // edge of `upper` behind the north portico
const FRONT = upper.findIndex((p) => p[0] === 13.35);
const RIGHT_WING = FRONT - 2;
const LEFT_WING = FRONT + 2;

/** Window centres and pilaster centres along a wall, in metres from its start. */
function bays(e, index) {
  if (index === RIGHT_WING || index === LEFT_WING) {
    const x = (v) => (v - e.a[0]) / e.t[0];
    const [five, pavilion] =
      index === RIGHT_WING
        ? [[17.5, 22.02, 26.54, 31.06, 35.58], 47.2]
        : [[-21.83, -26.54, -31.24, -35.95, -40.66], -52.3];
    const gap = abs(five[1] - five[0]);
    const s = five[1] > five[0] ? 1 : -1;
    return {
      windows: [...five, pavilion].map(x),
      pilasters: [
        five[0] - (s * gap) / 2,
        ...five.map((v) => v + (s * gap) / 2),
        pavilion - 2.45,
        pavilion + 2.45,
      ].map(x),
      balustrade: five.map(x),
    };
  }
  if (index === NORTH) {
    const c = e.length / 2;
    return {
      windows: [-2, -1, 0, 1, 2].map((k) => c + k * COLUMN_STEP),
      pilasters: [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => c + k * COLUMN_STEP),
      balustrade: [],
    };
  }
  if (e.length < 5) return { windows: [], pilasters: [], balustrade: [] };
  const pier = e.length > 12 ? 2.4 : 0.6;
  const count = max(1, floor((e.length - 2 * pier) / 4.5));
  const step = (e.length - 2 * pier) / count;
  const windows = Array.from({ length: count }, (_, k) => pier + (k + 0.5) * step);
  return {
    windows,
    pilasters: e.length > 12 ? Array.from({ length: count + 1 }, (_, k) => pier + k * step) : [],
    balustrade: count > 2 ? windows.slice(1, -1) : [],
  };
}

function glazing(out, e, c, w, [y0, y1], d, level) {
  panel(out, e, 'glass', c - w / 2, c + w / 2, y0, y1, tint.glass, d);
  if (level < 3) return;
  const bar = (u0, u1, a, b) => panel(out, e, 'paint', u0, u1, a, b, tint.bronze, d + 0.05);
  bar(c - 0.05, c + 0.05, y0, y1);
  const rows = y1 - y0 > 4 ? 3 : 2;
  for (let i = 1; i < rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows;
    bar(c - w / 2, c - 0.05, y - 0.045, y + 0.045);
    bar(c + 0.05, c + w / 2, y - 0.045, y + 0.045);
  }
}

/** Upper storeys of one wall from the belt to the entablature: windows set back in the stone. */
function storeys(out, e, layout, level, [from, to] = [0, e.length]) {
  const w = 1.95;
  const top = ENTABLATURE;
  const list = layout.windows.filter((c) => c - w / 2 > from && c + w / 2 < to).sort((a, b) => a - b);
  if (level < 2) {
    panel(out, e, 'stone', from, to, BASE, top, tint.wall);
    for (const c of list)
      if (level)
        for (const y of [LOWER, UPPER]) panel(out, e, 'glass', c - w / 2, c + w / 2, ...y, tint.glass, 0.06);
      else panel(out, e, 'glass', c - w / 2, c + w / 2, LOWER[0], UPPER[1], tint.glass, 0.08);
  } else {
    let u = from;
    for (const c of list) {
      const [l, r] = [c - w / 2, c + w / 2];
      panel(out, e, 'stone', u, l, BASE, top, tint.wall);
      panel(out, e, 'stone', l, r, BASE, LOWER[0], tint.wall);
      panel(out, e, 'stone', l, r, LOWER[1], UPPER[0], tint.warm);
      panel(out, e, 'stone', l, r, UPPER[1], top, tint.wall);
      for (const [y0, y1] of [LOWER, UPPER]) {
        for (const [q, s] of [
          [l, 1],
          [r, -1],
        ])
          face(
            out,
            'stone',
            [e.at(q, y0, -0.34), e.at(q, y0), e.at(q, y1), e.at(q, y1, -0.34)],
            tint.shade,
            [e.t[0] * s, 0, e.t[1] * s],
          );
        for (const [y, s] of [
          [y0, 1],
          [y1, -1],
        ])
          face(out, 'stone', [e.at(l, y, -0.34), e.at(r, y, -0.34), e.at(r, y), e.at(l, y)], tint.shade, [
            0,
            s,
            0,
          ]);
        glazing(out, e, c, w, [y0, y1], -0.34, level);
        if (level > 2) block(out, e, 'stone', l - 0.18, r + 0.18, y0 - 0.26, y0, 0, 0.16, tint.light);
      }
      u = r;
    }
    panel(out, e, 'stone', u, to, BASE, top, tint.wall);
  }
  if (!level) return;
  for (const c of layout.pilasters) {
    if (c - 0.6 < from || c + 0.6 > to) continue;
    if (level === 1) {
      panel(out, e, 'stone', c - 0.62, c + 0.62, BELT, CAPITAL[1], tint.light, 0.1);
      continue;
    }
    const plain = { top: false, under: false };
    block(out, e, 'stone', c - 0.62, c + 0.62, 5.5, CAPITAL[0], 0, 0.26, tint.light, plain);
    block(out, e, 'stone', c - 0.76, c + 0.76, BELT, 5.5, 0, 0.36, tint.light, { under: false });
    // Corinthian capital: a flaring block with two rows of leaves
    block(out, e, 'stone', c - 0.7, c + 0.7, CAPITAL[0], CAPITAL[1] - 0.2, 0, 0.36, tint.warm, { top: false });
    block(out, e, 'stone', c - 0.84, c + 0.84, CAPITAL[1] - 0.2, CAPITAL[1], 0, 0.48, tint.light);
    if (level > 2)
      for (const [y, h, us] of [
        [CAPITAL[0] + 0.05, 0.42, [-0.5, -0.17, 0.17, 0.5]],
        [CAPITAL[0] + 0.55, 0.42, [-0.36, 0, 0.36]],
      ])
        for (const q of us)
          face(
            out,
            'stone',
            [e.at(c + q - 0.13, y, 0.4), e.at(c + q + 0.13, y, 0.4), e.at(c + q, y + h, 0.52)],
            tint.shade,
            [e.n[0], 0, e.n[1]],
          );
  }
}

/** Rusticated granite storey with its doors and small windows. */
function podium(out, level) {
  const list = o.map((a, i) => side(a, o[(i + 1) % o.length]));
  for (const [i, e] of list.entries()) {
    if (e.length < 0.05) continue;
    const door = site.openings.find((d) => d.index === i);
    const [d0, d1] = door ? [door.from * e.length, door.to * e.length] : [];
    const y0 = site.foundationY;
    if (door) {
      panel(out, e, 'granite', 0, d0, y0, BASE, tint.base);
      panel(out, e, 'granite', d1, e.length, y0, BASE, tint.base);
      panel(out, e, 'granite', d0, d1, y0, door.sill, tint.base);
      panel(out, e, 'granite', d0, d1, door.head, BASE, tint.base);
      const garage = /garage|service/.test(door.label);
      const deep = -0.3;
      for (const [u, s] of [
        [d0, 1],
        [d1, -1],
      ])
        face(
          out,
          'granite',
          [e.at(u, door.sill, deep), e.at(u, door.sill), e.at(u, door.head), e.at(u, door.head, deep)],
          tint.joint,
          [e.t[0] * s, 0, e.t[1] * s],
        );
      face(
        out,
        'granite',
        [e.at(d0, door.head, deep), e.at(d1, door.head, deep), e.at(d1, door.head), e.at(d0, door.head)],
        tint.joint,
        [0, -1, 0],
      );
      face(
        out,
        'granite',
        [e.at(d0, door.sill, deep), e.at(d1, door.sill, deep), e.at(d1, door.sill), e.at(d0, door.sill)],
        tint.step,
        [0, 1, 0],
      );
      panel(out, e, garage ? 'paint' : 'glass', d0, d1, door.sill, door.head, garage ? tint.dark : tint.glass, deep);
      if (level > 1 && !garage)
        for (const f of [0, 0.5, 1]) {
          const u = d0 + (d1 - d0) * f;
          panel(out, e, 'paint', max(d0, u - 0.06), min(d1, u + 0.06), door.sill, door.head, tint.bronze, deep + 0.05);
        }
    } else panel(out, e, 'granite', 0, e.length, y0, BASE, tint.base);
    if (!level) continue;
    const at = upperBay.get(i);
    if (at && e.length > 5)
      for (const c of at) {
        if (door && c + 0.9 > d0 && c - 0.9 < d1) continue;
        panel(out, e, 'glass', c - 0.65, c + 0.65, 1.1, 3.25, tint.glass, 0.06);
      }
    if (level < 2) continue;
    // sunk joints of the big granite blocks
    const free = (u, y, w) =>
      !(door && y < door.head + 0.05 && u + w > d0 - 0.05 && u < d1 + 0.05) &&
      !(at && e.length > 5 && y > 0.95 && y < 3.3 && at.some((c) => u + w > c - 0.75 && u < c + 0.75));
    for (let k = 1; k < 6; k++) {
      const y = k * 0.74;
      const cuts = [0, e.length];
      if (door && y < door.head + 0.05) cuts.push(d0, d1);
      if (at && e.length > 5 && y > 0.95 && y < 3.3) for (const c of at) cuts.push(c - 0.75, c + 0.75);
      cuts.sort((a, b) => a - b);
      for (let q = 0; q + 1 < cuts.length; q++) {
        const mid = (cuts[q] + cuts[q + 1]) / 2;
        if (free(mid - 0.01, y, 0.02))
          panel(out, e, 'granite', cuts[q], cuts[q + 1], y - 0.035, y + 0.035, tint.joint, 0.03);
      }
      if (level < 3) continue;
      for (let u = k % 2 ? 0.8 : 1.6; u < e.length - 0.3; u += 1.6)
        if (free(u, y - 0.37, 0.07))
          panel(out, e, 'granite', u - 0.03, u + 0.03, y - 0.705, y - 0.035, tint.joint, 0.03);
    }
  }
}
/* Small windows of the granite storey stand below those above them. */
const upperBay = new Map(
  o.map((a, i) => {
    const j = upper.indexOf(a);
    const b = o[(i + 1) % o.length];
    if (j < 0 || upper[(j + 1) % upper.length] !== b) {
      if (i === 37 || i === 38) return [i, bays(side(a, b), LEFT_WING).windows];
      return [i, null];
    }
    return [i, bays(side(a, b), j).windows];
  }),
);

/** Entablature, modillion cornice and parapet on the ring of the upper storeys. */
function crown(out, level) {
  const list = upper.map((a, i) => side(a, upper[(i + 1) % upper.length]));
  const parapet = (i) => i < FRONT - 1 || i > FRONT + 1;
  for (const [i, e] of list.entries()) {
    if (e.length < 0.05) continue;
    panel(out, e, 'stone', 0, e.length, ENTABLATURE, CORNICE, tint.wall);
    if (parapet(i)) panel(out, e, 'stone', 0, e.length, CORNICE, PARAPET, tint.wall);
  }
  if (!level) {
    for (const e of list)
      if (e.length > 0.5) panel(out, e, 'stone', 0, e.length, 20.35, CORNICE, tint.shade, 0.12);
    return;
  }
  course(out, 'stone', upper, 20.35, CORNICE, 1, tint.light);
  if (level > 1) {
    course(out, 'stone', upper, ENTABLATURE, 18.62, 0.14, tint.light, true);
    course(out, 'stone', upper, FRIEZE - 0.12, FRIEZE + 0.1, 0.24, tint.light, true);
  }
  const inner = offsetRing(upper, -0.5);
  const skip = (i) => !parapet(i);
  course(out, 'stone', inner, PARAPET - 0.12, PARAPET + 0.22, 0.62, tint.light, true, skip);
  for (const [i, a] of inner.entries()) {
    if (skip(i)) continue;
    const b = inner[(i + 1) % inner.length];
    const n = side(a, b).n;
    face(
      out,
      'stone',
      [
        [a[0], ROOF, a[1]],
        [b[0], ROOF, b[1]],
        [b[0], PARAPET + 0.2, b[1]],
        [a[0], PARAPET + 0.2, a[1]],
      ],
      tint.shade,
      [-n[0], 0, -n[1]],
    );
  }
  for (const [i, e] of list.entries()) {
    if (e.length < 1.4) continue;
    if (level > 1) {
      const count = round(e.length / 1.13);
      for (let k = 0; k < count; k++) {
        const u = ((k + 0.5) * e.length) / count;
        if (level > 2)
          block(out, e, 'stone', u - 0.19, u + 0.19, FRIEZE + 0.12, 20.35, 0.02, 0.78, tint.warm, { top: false });
        else panel(out, e, 'stone', u - 0.27, u + 0.27, FRIEZE + 0.12, 20.34, tint.shade, 0.07);
      }
    }
    for (const c of bays(e, i).balustrade) {
      panel(out, e, 'paint', c - 1.5, c + 1.5, 22.5, 23.5, tint.bronze, 0.04);
      if (level > 1)
        for (let k = 0; k < (level > 2 ? 9 : 6); k++) {
          const u = c - 1.5 + ((k + 0.5) * 3) / (level > 2 ? 9 : 6);
          panel(out, e, 'stone', u - 0.1, u + 0.1, 22.5, 23.5, tint.light, 0.09);
        }
    }
  }
}

/* Stroke letters: width, then polylines on a unit grid. */
const LETTERS = {
  A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.15, 0.36], [0.65, 0.36]]],
  B: [0.6, [[0, 0], [0, 1], [0.42, 1], [0.54, 0.78], [0.42, 0.54], [0, 0.54]], [[0.42, 0.54], [0.6, 0.28], [0.44, 0], [0, 0]]],
  E: [0.58, [[0.58, 1], [0, 1], [0, 0], [0.58, 0]], [[0, 0.52], [0.48, 0.52]]],
  F: [0.56, [[0.56, 1], [0, 1], [0, 0]], [[0, 0.52], [0.46, 0.52]]],
  H: [0.72, [[0, 0], [0, 1]], [[0.72, 0], [0.72, 1]], [[0, 0.52], [0.72, 0.52]]],
  I: [0.08, [[0.04, 0], [0.04, 1]]],
  J: [0.4, [[0.38, 1], [0.38, 0.2], [0.24, 0], [0, 0.08]]],
  K: [0.68, [[0, 0], [0, 1]], [[0.66, 1], [0, 0.42]], [[0.2, 0.6], [0.68, 0]]],
  L: [0.54, [[0, 1], [0, 0], [0.54, 0]]],
  M: [0.86, [[0, 0], [0.08, 1], [0.43, 0.25], [0.78, 1], [0.86, 0]]],
  N: [0.74, [[0, 0], [0, 1], [0.74, 0], [0.74, 1]]],
  O: [0.82, [[0.41, 0], [0.1, 0.14], [0, 0.5], [0.1, 0.86], [0.41, 1], [0.72, 0.86], [0.82, 0.5], [0.72, 0.14], [0.41, 0]]],
  R: [0.66, [[0, 0], [0, 1], [0.44, 1], [0.62, 0.76], [0.44, 0.5], [0, 0.5]], [[0.34, 0.5], [0.66, 0]]],
  S: [0.62, [[0.58, 0.82], [0.42, 1], [0.16, 0.98], [0.02, 0.78], [0.14, 0.56], [0.46, 0.44], [0.62, 0.24], [0.46, 0.02], [0.18, 0], [0, 0.18]]],
  T: [0.7, [[0, 1], [0.7, 1]], [[0.35, 1], [0.35, 0]]],
  U: [0.7, [[0, 1], [0, 0.22], [0.2, 0], [0.5, 0], [0.7, 0.22], [0.7, 1]]],
};
function inscription(out, at, n, text, width, y, size) {
  const chars = [...text];
  const w = chars.map((c) => (c === ' ' ? 0.5 : LETTERS[c][0]) * size);
  const gap = (width - w.reduce((a, b) => a + b, 0)) / (chars.length - 1);
  const h = 0.055;
  let u = -width / 2;
  for (const [i, c] of chars.entries()) {
    if (c !== ' ')
      for (const line of LETTERS[c].slice(1))
        for (let k = 0; k + 1 < line.length; k++) {
          const [p, q] = [line[k], line[k + 1]].map(([a, b]) => [u + a * size, y + b * size]);
          const l = hypot(q[0] - p[0], q[1] - p[1]);
          const [s, t] = [((p[1] - q[1]) / l) * h, ((q[0] - p[0]) / l) * h];
          face(
            out,
            'paint',
            [
              [p[0] - s, p[1] - t],
              [q[0] - s, q[1] - t],
              [q[0] + s, q[1] + t],
              [p[0] + s, p[1] + t],
            ].map((v) => at(v[0], v[1], 0.04)),
            tint.letter,
            n,
          );
        }
    u += w[i] + gap;
  }
}

/** Six fluted Corinthian columns, entablature and pediment. `at(u, y, d)`: d = 0 is the podium's front. */
function portico(out, level, { at, n, t, back, roofBack, foot, text }) {
  const half = 2.5 * COLUMN_STEP + 1.05;
  const e = { at: (u, y, d = 0) => at(u, y, d), n: [n[0], n[2]], t: [t[0], t[2]] };
  const segments = [4, 8, 14, 24][level];
  for (let k = 0; k < 6; k++) {
    const c = (k - 2.5) * COLUMN_STEP,
      d = -1.12;
    const ring = (y, r, flute = false) =>
      Array.from({ length: segments }, (_, i) => {
        const a = PI / segments - (i / segments) * 2 * PI,
          q = flute && i % 2 ? r * 0.94 : r;
        return at(c + cos(a) * q, y, d + sin(a) * q);
      });
    const rings =
      level > 1
        ? [
            [foot + 0.42, 0.92],
            [foot + 0.62, 0.92],
            [foot + 0.72, 0.8],
            [foot + 0.86, 0.84],
            [foot + 0.96, 0.7],
            [16.85, 0.59],
            [16.95, 0.66],
            [17.02, 0.6],
            [17.5, 0.72],
            [17.95, 0.98],
          ]
        : level
          ? [
              [foot, 0.8],
              [16.9, 0.62],
              [18, 0.95],
            ]
          : [
              [foot, 0.8],
              [ENTABLATURE, 0.75],
            ];
    loft(
      out,
      'stone',
      rings.map(([y, r]) => ring(y, r, level > 2 && y > foot + 0.9 && y < 16.9)),
      tint.light,
      { cap: false },
    );
    if (level > 1) {
      block(out, e, 'stone', c - 0.98, c + 0.98, foot, foot + 0.42, d - 0.98, d + 0.98, tint.light, { under: false });
      block(out, e, 'stone', c - 1, c + 1, 17.93, ENTABLATURE, d - 0.98, d + 0.98, tint.light, { top: false });
      face(out, 'stone', [at(c - 0.98, foot, d - 0.98), at(c + 0.98, foot, d - 0.98), at(c + 0.98, foot + 0.42, d - 0.98), at(c - 0.98, foot + 0.42, d - 0.98)], tint.light, n.map((v) => -v));
    }
    if (level > 2)
      for (const [y, r, h, m, s] of [
        [17.02, 0.62, 0.46, 8, 0],
        [17.42, 0.72, 0.44, 8, 0.5],
      ])
        for (let i = 0; i < m; i++) {
          const a = ((i + s) / m) * 2 * PI,
            w = 0.2;
          const p = (rr, y1, b) => at(c + cos(a) * rr - sin(a) * b, y1, d + sin(a) * rr + cos(a) * b);
          const facing = [0, 1, 2].map((j) => t[j] * cos(a) + n[j] * sin(a));
          face(out, 'stone', [p(r + 0.06, y, -w), p(r + 0.06, y, w), p(r + 0.26, y + h, 0)], tint.warm, facing);
        }
  }
  // entablature, with its ceiling, over the columns and back to the wall
  const box = { under: true, top: false };
  block(out, e, 'stone', -half, half, ENTABLATURE, CORNICE, back, -0.12, tint.wall, box);
  block(out, e, 'stone', -half - 0.95, half + 0.95, 20.35, CORNICE, back, 0.85, tint.light, { top: true });
  if (level > 1) {
    block(out, e, 'stone', -half - 0.12, half + 0.12, ENTABLATURE + 0.02, 18.62, back, 0.02, tint.light);
    block(out, e, 'stone', -half - 0.2, half + 0.2, FRIEZE - 0.12, FRIEZE + 0.1, back, 0.1, tint.light);
    const width = 2 * half - 2.6;
    inscription(out, (u, y, d) => at(u, y, d - 0.12), n, text, width, 18.82, 0.72);
    for (let i = 0; i < 22; i++) {
      const u = -half + ((i + 0.5) * 2 * half) / 22;
      block(out, e, 'stone', u - 0.19, u + 0.19, FRIEZE + 0.12, 20.35, -0.1, 0.62, tint.warm, { top: false });
    }
  }
  // pediment: tympanum, sloping cornices and the roof behind it
  const reach = half + 0.95,
    peak = PEDIMENT;
  const slope = (peak - CORNICE) / reach;
  face(out, 'stone', [at(-reach, CORNICE, -0.1), at(reach, CORNICE, -0.1), at(0, peak - 0.1, -0.1)], tint.wall, n);
  for (const s of [-1, 1]) {
    const up = [s * slope * t[0], 1, s * slope * t[2]];
    face(
      out,
      'roof',
      [at(s * reach, CORNICE + 0.02, roofBack), at(s * reach, CORNICE + 0.02, 0.85), at(0, peak, 0.85), at(0, peak, roofBack)],
      tint.roof,
      up,
    );
    if (!level) continue;
    const y = (u) => CORNICE + (reach - abs(u)) * slope;
    const strip = [at(s * reach, y(reach) - 0.02, 0.87), at(0, peak - 0.02, 0.87), at(0, peak - 0.62, 0.87), at(s * (reach - 0.62 / slope), CORNICE, 0.87)];
    face(out, 'stone', strip, tint.light, n);
    const under = [at(s * (reach - 0.62 / slope), CORNICE, 0.87), at(0, peak - 0.62, 0.87), at(0, peak - 0.62, -0.1), at(s * (reach - 0.62 / slope), CORNICE, -0.1)];
    face(out, 'stone', under, tint.shade, up.map((v) => -v));
    if (level > 1)
      for (let i = 0; i < 9; i++) {
        const u = s * (0.7 + i * 1.12),
          h = y(u) - 0.62;
        if (h - 0.42 < CORNICE) continue;
        block(out, e, 'stone', u - 0.19, u + 0.19, h - 0.42, h + 0.05, -0.08, 0.6, tint.warm, { top: false });
      }
  }
  face(out, 'stone', [at(-reach, CORNICE, roofBack), at(reach, CORNICE, roofBack), at(0, peak, roofBack)], tint.wall, n.map((v) => -v));
}

function mainPortico(out, level) {
  const { center, front, west, east, face: z } = MAIN;
  const wall = 43.86;
  // piers either side of the recess, and the recess with its doors
  const e = side([13.35, z], [-16.66, z]);
  const u = (x) => 13.35 - x;
  storeys(out, e, { windows: [], pilasters: level > 1 ? [u(13.35) + 0.8, e.length - 0.8] : [] }, level, [0, u(east)]);
  storeys(out, e, { windows: [], pilasters: level > 1 ? [e.length - 0.8] : [] }, level, [u(west), e.length]);
  for (const [x, s] of [
    [east, -1],
    [west, 1],
  ])
    face(
      out,
      'stone',
      [
        [x, FLOOR, wall],
        [x, FLOOR, z],
        [x, ENTABLATURE, z],
        [x, ENTABLATURE, wall],
      ],
      tint.warm,
      [s, 0, 0],
    );
  const inside = side([east, wall], [west, wall]);
  const cs = [-2, -1, 0, 1, 2].map((k) => east - center - k * COLUMN_STEP);
  panel(out, inside, 'stone', 0, inside.length, FLOOR, ENTABLATURE, tint.wall);
  for (const c of cs) {
    panel(out, inside, 'glass', c - 1.15, c + 1.15, FLOOR, 9.6, tint.glass, 0.06);
    if (!level) continue;
    panel(out, inside, 'glass', c - 0.95, c + 0.95, ...UPPER, tint.glass, 0.06);
    if (level < 2) continue;
    block(out, inside, 'stone', c - 1.5, c + 1.5, 9.6, 10.15, 0, 0.35, tint.light);
    for (const q of [-1.15, -0.05, 1.05]) panel(out, inside, 'paint', c + q, c + q + 0.1, FLOOR, 9.6, tint.bronze, 0.11);
    panel(out, inside, 'paint', c - 1.05, c + 1.05, 7.3, 7.42, tint.bronze, 0.14);
  }
  if (level > 1)
    for (const k of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) {
      const c = east - center - k * COLUMN_STEP;
      if (c - 0.62 > 0 && c + 0.62 < inside.length)
        block(out, inside, 'stone', c - 0.55, c + 0.55, FLOOR, ENTABLATURE, 0, 0.26, tint.light, { top: false, under: false });
    }
  // podium up to the floor
  const base = site.porticoBase;
  for (const b of edges(base)) {
    panel(out, b, 'granite', 0, b.length, site.foundationY, FLOOR, tint.base);
    if (level > 1 && b.length > 1.5)
      for (let k = 1; k < 6; k++) panel(out, b, 'granite', 0, b.length, k * 0.74 - 0.035, k * 0.74 + 0.035, tint.joint, 0.03);
  }
  cap(out, 'granite', base, FLOOR, tint.step);
  portico(out, level, {
    at: (q, y, d) => [center + q, y, front + d],
    n: [0, 0, 1],
    t: [1, 0, 0],
    back: wall - front + 0.02,
    roofBack: 45.9 - front,
    foot: FLOOR,
    text: 'IN HONOR OF BENJAMIN FRANKLIN',
  });
}

function northPortico(out, level) {
  const [a, b] = [o[29], o[30]];
  const e = side(a, b);
  const c = e.length / 2;
  cap(out, 'granite', [o[28], o[29], o[30], o[31]], BELT, tint.step);
  portico(out, level, {
    at: (q, y, d) => {
      const p = e.at(c - q, y, d);
      return p;
    },
    n: [e.n[0], 0, e.n[1]],
    t: [-e.t[0], 0, -e.t[1]],
    back: -2.6,
    roofBack: -9,
    foot: BELT,
    text: 'THE FRANKLIN INSTITUTE',
  });
}

function stairs(out, level) {
  const { x, z, lower } = site.stairs;
  const count = [4, 9, 14, 28][level];
  const run = (z[1] - z[0]) / count;
  for (let i = 0; i < count; i++) {
    const y = lower + ((FLOOR - lower) * (i + 1)) / count - (FLOOR - lower) / count;
    const front = z[1] - i * run;
    const next = i ? lower + ((FLOOR - lower) * i) / count - (FLOOR - lower) / count : site.foundationY;
    face(out, 'granite', [[x[0], next, front], [x[1], next, front], [x[1], y, front], [x[0], y, front]], tint.stepDark, [0, 0, 1]);
    face(out, 'granite', [[x[0], y, front], [x[1], y, front], [x[1], y, front - run], [x[0], y, front - run]], tint.step, [0, 1, 0]);
  }
  const top = FLOOR - (FLOOR - lower) / count;
  face(out, 'granite', [[x[0], top, z[0]], [x[1], top, z[0]], [x[1], FLOOR, z[0]], [x[0], FLOOR, z[0]]], tint.stepDark, [0, 0, 1]);
  // cheek walls: level at the top, falling to a square pedestal at the pavement
  for (const [west, east] of [
    [-13.45, x[0]],
    [x[1], 9.1],
  ]) {
    const line = [
      [49.2, 5.05],
      [51.4, 5.05],
      [55.6, 2.55],
      [59.85, 2.55],
    ];
    for (let i = 0; i + 1 < line.length; i++) {
      const [[z0, y0], [z1, y1]] = [line[i], line[i + 1]];
      face(out, 'granite', [[west, y0, z0], [east, y0, z0], [east, y1, z1], [west, y1, z1]], tint.step, [0, 1, 0]);
      for (const [q, s] of [
        [west, -1],
        [east, 1],
      ])
        face(out, 'granite', [[q, site.foundationY, z0], [q, site.foundationY, z1], [q, y1, z1], [q, y0, z0]], tint.base, [s, 0, 0]);
    }
    face(out, 'granite', [[west, site.foundationY, 59.85], [east, site.foundationY, 59.85], [east, 2.55, 59.85], [west, 2.55, 59.85]], tint.base, [0, 0, 1]);
    if (level > 1) {
      const e = side([east, 59.85], [west, 59.85]);
      block(out, e, 'granite', -0.15, e.length + 0.15, 2.3, 2.62, -3.9, 0.15, tint.step);
    }
  }
  const apron = site.entryProbes;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const k = i * 3 + j;
      face(out, 'granite', [apron[k], apron[k + 1], apron[k + 4], apron[k + 3]], tint.step, [0, 1, 0]);
    }
  for (const [i, a] of site.garageApron.slice(0, -1).entries()) {
    const b = site.garageApron[i + 1];
    for (let j = 0; j < a.length - 1; j++)
      face(out, 'granite', [a[j], a[j + 1], b[j + 1], b[j]], tint.road, [0, 1, 0]);
  }
}

/** Attic over the portico, and behind it the gabled mass over the Memorial Hall. */
function attic(out, level) {
  const walls = (ring, y0, y1, slot, color) => {
    for (const e of edges(ring)) panel(out, e, slot, 0, e.length, y0, y1, color);
  };
  const front = [
    [13.35, 30.35],
    [13.35, 46],
    [-16.66, 46],
    [-17.1, 30.35],
  ];
  walls(front, CORNICE, 26.5, 'stone', tint.wall);
  cap(out, 'roof', front, 26.5, tint.roof);
  if (level) course(out, 'stone', front, 26.02, 26.5, 0.3, tint.light);
  const hall = [...site.rotunda].reverse();
  const ring = signed(hall) === signed(front) ? hall : hall.reverse();
  const eaves = 29.5,
    ridge = 34.1;
  walls(ring, ROOF, eaves, 'stone', tint.wall);
  if (level) course(out, 'stone', ring, eaves - 0.55, eaves, 0.6, tint.light);
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1]);
  const [w, e, n, s] = [min(...xs) - 0.6, max(...xs) + 0.6, min(...zs) - 0.6, max(...zs) + 0.6];
  const m = (w + e) / 2;
  face(out, 'roof', [[w, eaves, n], [w, eaves, s], [m, ridge, s], [m, ridge, n]], tint.roof, [-1, 1, 0]);
  face(out, 'roof', [[e, eaves, n], [e, eaves, s], [m, ridge, s], [m, ridge, n]], tint.roof, [1, 1, 0]);
  for (const [z, q] of [
    [s, 1],
    [n, -1],
  ]) {
    const inset = level ? 0.6 : 0;
    face(out, 'stone', [[w, eaves, z - q * inset], [e, eaves, z - q * inset], [m, ridge - 0.08, z - q * inset]], tint.wall, [0, 0, q]);
    if (level)
      for (const x of [w, e])
        beam(out, 'stone', [x, eaves + 0.18, z - q * 0.3], [m, ridge - 0.2, z - q * 0.3], 0.62, 0.56, tint.light);
  }
  // later additions behind the front building, clear of the parapet
  for (const [plan, top, color] of [
    [site.southAddition, 23.4, tint.addition],
    [site.rearCurve, 23, tint.warm],
  ]) {
    const turned = signed(plan) === signed(front) ? plan : [...plan].reverse();
    const inner = offsetRing(turned.filter((p, i) => hypot(p[0] - turned.at(i - 1)[0], p[1] - turned.at(i - 1)[1]) > 0.05), -1);
    walls(inner, ROOF, top, 'stone', color);
    cap(out, 'roof', inner, top, tint.roof);
  }
}
const signed = (ring) =>
  Math.sign(ring.reduce((sum, [x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    return sum + x * b - a * z;
  }, 0));

function build(out, level) {
  podium(out, level);
  if (level) course(out, 'granite', o, BASE, BELT, 0.3, tint.light, level > 1, (i) => i > 33 && i < 38);
  for (const [i, a] of upper.entries()) {
    if (i === FRONT) continue;
    const e = side(a, upper[(i + 1) % upper.length]);
    if (e.length > 0.05) storeys(out, e, bays(e, i), level);
  }
  crown(out, level);
  cap(out, 'roof', upper, ROOF, tint.roof);
  attic(out, level);
  mainPortico(out, level);
  northPortico(out, level);
  stairs(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
