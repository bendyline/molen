/**
 * Biswa Bangla Gate (Kolkata Gate, New Town): two crossing white arches over a road junction, the
 * glazed gallery ring that hangs from them, two spiral stairs around opposite legs and the lift
 * tower beside the south-western one. Camera, curve and proportions: reference-rights/open-review.md.
 */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const gateSurfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81, metallic: 0 },
};

const white = rgb('e9e8e1');
const shell = rgb('dcd9cd');
const soffit = rgb('c9c7bd');
const seam = rgb('bdbbb0');
const rail = rgb('d5d5cf');
const step = rgb('b9b8b0');
const under = rgb('a7a69f');
const glass = rgb('4a8a82');
const joint = rgb('2c5f5a');
const brace = rgb('9ccabb');
const vent = rgb('4b4d4b');
const panel = rgb('a9aba9');
const panelJoint = rgb('8b8e8c');
const cap = rgb('4f5453');

const turn = 2 * Math.PI;
// Heights in metres above the junction: published top 55 m and walkway about 25 m. The solved camera
// puts the glass band of the ring between 23.2 and 27.5 m; stair and lift end at its floor.
const TOP = 55;
const FLOOR = 23.2;
const BELOW = -4.6;
const CROWN = 0.6;
const crest = TOP - CROWN - 0.1;
const FOOT = 0.4;
// The mapped ring (OpenStreetMap relation 17304258) and the four ends of the mapped arches.
const RING = { outer: 32.2, inner: 26, sill: 23.2, head: 27.5, roof: 27.95 };
const bases = [
  [-33.893, -33.414],
  [34.24, -31.872],
  [34.88, 35.298],
  [-34.501, 36.978],
].map(([x, z]) => {
  const reach = Math.hypot(x, z);
  return { reach, ux: x / reach, uz: z / reach };
});

const pitch = 4.15;
const landings = [5, 4, 3, 2, 1, 0].map((k) => FLOOR - pitch * k);

const face = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
const both = (out, slot, points, color) => {
  face(out, slot, points, color);
  face(out, slot, [...points].reverse(), color);
};

/** Distance of the middle of a leg from the centre at a height; the arches are parabolas. */
const legReach = (arm, y) => arm.reach * Math.sqrt((crest - y) / (crest - FOOT));
/** A point given by distance along an arm, sideways offset and height. */
const along = (arm, r, side, y) => [arm.ux * r - arm.uz * side, y, arm.uz * r + arm.ux * side];

function arches(out, tier) {
  const segments = { master: 56, district: 30, skyline: 16 }[tier];
  // Folded section with a ridge on the outer side.
  const section =
    tier === 'skyline'
      ? [
          [-1, -1],
          [1, -1],
          [0.8, 1],
          [-0.8, 1],
        ]
      : [
          [-0.6, -1],
          [0.6, -1],
          [1, -0.72],
          [1, 0.55],
          [0, 1],
          [-1, 0.55],
          [-1, -0.72],
        ];
  const end = Math.sqrt((crest - BELOW) / (crest - FOOT));
  for (const [start, stop] of [
    [bases[0], bases[2]],
    [bases[1], bases[3]],
  ]) {
    const ridge = [];
    const rings = Array.from({ length: segments + 1 }, (_, i) => {
      const s = ((2 * i) / segments - 1) * end;
      const arm = s < 0 ? start : stop;
      const sign = s < 0 ? -1 : 1;
      const r = Math.abs(s) * arm.reach;
      const y = crest - (crest - FOOT) * s * s;
      const slope = (2 * (crest - FOOT) * Math.abs(s)) / arm.reach;
      const length = Math.hypot(1, slope);
      const k = Math.min(1, s * s);
      const depth = CROWN + 0.9 * k * k;
      const width = 0.6 + 0.95 * k * k;
      const at = (v, n) =>
        along(arm, r + (n * depth * slope) / length, -sign * v * width, y + (n * depth) / length);
      ridge.push([at(-0.16, 0.99), at(0.16, 0.99)]);
      return section.map(([v, n]) => at(v, n));
    });
    loft(out, 'steel', rings, white);
    if (tier !== 'master') continue;
    // Service track with its cleats on the ridge.
    for (let i = 0; i < segments; i++) {
      const lift = (p) => [p[0], p[1] + 0.09, p[2]];
      const [a, b] = ridge[i];
      const [c, d] = ridge[i + 1];
      face(out, 'trim', [lift(a), lift(b), lift(d), lift(c)], seam);
    }
  }
}

function ringPoint(angle, r, y) {
  return [r * Math.cos(angle), y, -r * Math.sin(angle)];
}

function gallery(out, tier) {
  const segments = { master: 72, district: 48, skyline: 24 }[tier];
  const { outer, inner, sill, head, roof } = RING;
  const profile =
    tier === 'skyline'
      ? [
          [29, 22, 'steel', soffit],
          [outer, sill, 'glass', glass],
          [outer, head, 'steel', white],
          [31.9, roof, 'roof', white],
          [26.6, roof, 'steel', shell],
          [inner, 25, 'steel', shell],
          [26.7, 22.8, 'steel', soffit],
        ]
      : [
          [29.3, 21.95, 'steel', soffit],
          [31.4, 22.5, 'steel', soffit],
          [outer, 23, 'trim', white],
          [outer, sill, 'glass', glass],
          [outer, head, 'trim', white],
          [32.26, roof - 0.12, 'trim', white],
          [31.95, roof, 'roof', white],
          [27, roof, 'steel', shell],
          [26.3, 27.4, 'steel', shell],
          [inner, 25.9, 'steel', shell],
          [26.08, 24.3, 'steel', shell],
          [26.6, 22.95, 'steel', soffit],
          [27.7, 22.2, 'steel', soffit],
        ];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * turn;
    const b = ((i + 1) / segments) * turn;
    for (let j = 0; j < profile.length; j++) {
      const [r0, y0, slot, color] = profile[j];
      const [r1, y1] = profile[(j + 1) % profile.length];
      face(out, slot, [ringPoint(a, r0, y0), ringPoint(b, r0, y0), ringPoint(b, r1, y1), ringPoint(a, r1, y1)], color);
    }
  }
  if (tier === 'skyline') return;
  // Points on the flat panes, `d` in front of them.
  const pane = (u, y, d) => {
    const i = Math.floor(u);
    const p = ringPoint((i / segments) * turn, outer + d, y);
    const q = ringPoint(((i + 1) / segments) * turn, outer + d, y);
    return p.map((v, k) => v + (q[k] - v) * (u - i));
  };
  // Diagonals of the ring truss behind the glass: 24 periods.
  const period = segments / 24;
  for (let i = 0; i < 48; i++) {
    const parts = tier === 'master' ? 3 : 2;
    const half = 0.055;
    for (let k = 0; k < parts; k++) {
      const u0 = (period / 2) * (i + k / parts);
      const u1 = (period / 2) * (i + (k + 1) / parts);
      const height = (u) => {
        const t = u / (period / 2) - i;
        return sill + 0.1 + (head - sill - 0.4) * (i % 2 ? 1 - t : t);
      };
      // The last point of a pane belongs to that pane.
      const e = 1e-6;
      const quadPoints = [
        pane(u0 + e, height(u0), 0.05),
        pane(u1 - e, height(u1), 0.05),
        pane(u1 - e, height(u1) + half * 5, 0.05),
        pane(u0 + e, height(u0) + half * 5, 0.05),
      ];
      face(out, 'trim', quadPoints, brace);
    }
  }
  const panes = tier === 'master' ? 2 : 1;
  for (let i = 0; i < segments * panes; i++) {
    const u = i / panes;
    const w = 0.02;
    face(
      out,
      'trim',
      [pane(u + 0.0001, sill, 0.09), pane(u + 2 * w, sill, 0.09), pane(u + 2 * w, head, 0.09), pane(u + 0.0001, head, 0.09)],
      joint,
    );
  }
  // Dark vents on the inner side.
  for (let i = 0; i < 12; i++) {
    const from = ((i + 0.4) / 12) * turn;
    const to = from + 0.075;
    const low = i % 2 === 0;
    const [r0, y0, r1, y1] = low ? [26.4, 23.4, 26.12, 24.15] : [26.2, 26.9, 26.6, 27.65];
    face(
      out,
      'trim',
      [ringPoint(from, r0 - 0.07, y0), ringPoint(to, r0 - 0.07, y0), ringPoint(to, r1 - 0.07, y1), ringPoint(from, r1 - 0.07, y1)].reverse(),
      vent,
    );
  }
}

/** Bars that hold the ring at each leg: down to the roof edge and to the floor on either side. */
function hangers(out, tier) {
  if (tier === 'skyline') return;
  const sides = tier === 'master' ? 6 : 3;
  for (const arm of bases) {
    const angle = Math.atan2(-arm.uz, arm.ux);
    for (const side of [-1, 1]) {
      const bar = (y, da, r, yr, radius) =>
        tube(out, 'steel', along(arm, legReach(arm, y), 0, y), ringPoint(angle + side * da, r, yr), radius, white, sides);
      bar(31.5, 0.1, 32.1, RING.roof - 0.1, 0.13);
      // The covered passage takes the place of the lower bars at the two stairs.
      if (side === 1 && (arm === bases[1] || arm === bases[3])) continue;
      bar(27.2, 0.13, 32.1, 23.05, 0.15);
      bar(23.2, 0.06, 32, 22.95, 0.13);
    }
  }
}

/** Level bridge between two points in plan with open railings. */
function bridge(out, a, b, half, y, tier, { screen = false } = {}) {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const length = Math.hypot(dx, dz);
  const nx = (-dz / length) * half;
  const nz = (dx / length) * half;
  const at = (p, side, h) => [p[0] + side * nx, h, p[2] + side * nz];
  const ring = (h) => [at(a, 1, h), at(b, 1, h), at(b, -1, h), at(a, -1, h)];
  loft(out, 'steel', [ring(y - 0.3), ring(y)], soffit);
  for (const side of [-1, 1]) {
    const band = (lo, hi, color) => both(out, 'trim', [at(a, side, lo), at(b, side, lo), at(b, side, hi), at(a, side, hi)], color);
    if (tier === 'master') for (const h of [0.35, 0.7, 1.05]) band(y + h, y + h + 0.06, rail);
    else band(y + 0.3, y + 1.1, rail);
    if (screen) band(y + 1.35, y + 2.75, panel);
  }
  if (screen) loft(out, 'steel', [ring(y + 2.75), ring(y + 2.9)], panel);
}

/** Spiral stair around a leg: level landings on the outer side, joined by flights behind it. */
function stair(out, arm, tier) {
  const outside = Math.atan2(-arm.uz, arm.ux);
  const landing = 0.62;
  const centre = (y) => {
    const r = legReach(arm, y);
    return [arm.ux * r, arm.uz * r];
  };
  const outer = 2.55;
  const point = (angle, r, y, at) => {
    const [cx, cz] = centre(at);
    return [cx + r * Math.cos(angle), y, cz - r * Math.sin(angle)];
  };
  if (tier === 'skyline') {
    for (const y of landings) {
      const ring = (h) => Array.from({ length: 5 }, (_, i) => point((i / 5) * turn, outer, h, y));
      loft(out, 'steel', [ring(y - 1.1), ring(y)], step);
    }
    return;
  }
  const master = tier === 'master';
  // Angle and height of every edge between two treads; the way up turns clockwise from above.
  const edges = [];
  const flight = (y0, y1, from, sweep) => {
    const risers = Math.max(3, Math.round((y1 - y0) / (master ? 0.23 : 0.7)));
    for (let i = 0; i < risers; i++)
      edges.push([
        from - (sweep * i) / risers,
        y0 + ((y1 - y0) * i) / risers,
        y0 + ((y1 - y0) * (i + 1)) / risers,
      ]);
  };
  const sweep = turn - 2 * landing;
  const first = (sweep * (landings[0] - FOOT)) / pitch;
  flight(FOOT, landings[0], outside + landing + first, first);
  for (const [k, y] of landings.entries()) {
    const from = outside - turn * k + landing;
    const plates = master ? 4 : 2;
    for (let i = 0; i < plates; i++) edges.push([from - (2 * landing * i) / plates, y, y]);
    if (y < FLOOR) flight(y, y + pitch, from - 2 * landing, sweep);
    else edges.push([from - 2 * landing, y, y]);
  }
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, below, y] = edges[i];
    const [b] = edges[i + 1];
    const mid = FOOT + ((y - FOOT) * (edges.length - 1)) / edges.length;
    const hub = 0.9;
    const thick = master ? 0.16 : 0.3;
    const A = (r, h) => point(a, r, h, mid);
    const B = (r, h) => point(b, r, h, mid);
    face(out, 'steel', [A(hub, y), B(hub, y), B(outer, y), A(outer, y)], step);
    face(out, 'steel', [A(outer, y - thick), B(outer, y - thick), B(hub, y - thick), A(hub, y - thick)], under);
    // String along the outer edge and the railing above it, both rising with the flight.
    both(out, 'trim', [A(outer, below - 0.22), B(outer, y - 0.22), B(outer, y + 0.04), A(outer, below + 0.04)], shell);
    if (master) {
      if (y > below) face(out, 'steel', [A(outer, below - thick), A(hub, below - thick), A(hub, y), A(outer, y)], step);
      for (const h of [0.35, 0.68, 1.02]) both(out, 'trim', [A(outer, below + h), B(outer, y + h), B(outer, y + h + 0.05), A(outer, below + h + 0.05)], rail);
      if (i % 2 === 0) {
        const w = 0.035 / outer;
        both(out, 'trim', [point(a - w, outer, below, mid), point(a + w, outer, below, mid), point(a + w, outer, below + 1.05, mid), point(a - w, outer, below + 1.05, mid)], rail);
      }
    } else both(out, 'trim', [A(outer, below + 0.35), B(outer, y + 0.35), B(outer, y + 1), A(outer, below + 1)], rail);
  }
}

/** Grey panelled lift tower, 29 m high, beside the south-western leg. */
function liftTower(out, arm, tier) {
  const r0 = 36;
  const r1 = 41.5;
  const s0 = 4.7;
  const s1 = 7.4;
  const height = 28.8;
  const ring = (y, g = 0) => [
    along(arm, r0 - g, s1 + g, y),
    along(arm, r1 + g, s1 + g, y),
    along(arm, r1 + g, s0 - g, y),
    along(arm, r0 - g, s0 - g, y),
  ];
  loft(out, 'steel', [ring(BELOW), ring(height)], panel);
  loft(out, 'roof', [ring(height, 0.4), ring(height + 0.22, 0.4)], cap);
  const wall = (slot, p, q, y0, y1, color) => {
    const [a, b] = [p, q];
    face(out, slot, [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]], color);
  };
  // Glazed shaft on the side of the junction.
  const g = 0.05;
  wall('glass', along(arm, r0 - g, s0 + 0.35, 0), along(arm, r0 - g, s1 - 0.35, 0), 0.5, height - 0.4, glass);
  if (tier === 'skyline') return;
  // Joints of the metal panels.
  if (tier === 'master')
    for (let y = 3.6; y < height - 1; y += 4.1) {
      const line = (a, b) => wall('trim', a, b, y, y + 0.09, panelJoint);
      line(along(arm, r1 + g, s1, 0), along(arm, r1 + g, s0, 0));
      line(along(arm, r1, s0 - g, 0), along(arm, r0, s0 - g, 0));
      line(along(arm, r0, s1 + g, 0), along(arm, r1, s1 + g, 0));
      line(along(arm, r0 - 2 * g, s0 + 0.35, 0), along(arm, r0 - 2 * g, s1 - 0.35, 0));
    }
  // Doors and bridges to every second landing of the stair.
  for (const k of [1, 3, 5]) {
    const y = landings[k];
    // Far enough from the outer corner that the slanting lowest bridge clears it.
    const r = Math.min(r1 - 1.9, Math.max(r0 + 1.2, legReach(arm, y) - 0.5));
    wall('glass', along(arm, r + 0.9, s0 - 2 * g, 0), along(arm, r - 0.9, s0 - 2 * g, 0), y, y + 2.3, vent);
    const to = legReach(arm, y);
    bridge(out, along(arm, r, s0, 0), along(arm, Math.max(to, r), 1.7, 0), 0.7, y, tier, { screen: k === 5 });
    const roof = (h) => [
      along(arm, r - 1.2, s0, h),
      along(arm, r + 1.2, s0, h),
      along(arm, r + 1.2, s0 - 1.3, h),
      along(arm, r - 1.2, s0 - 1.3, h),
    ];
    loft(out, 'steel', [roof(y + 2.95), roof(y + 3.1)], cap);
  }
}

export function buildBiswaBanglaGate(out, tier = 'master') {
  arches(out, tier);
  gallery(out, tier);
  hangers(out, tier);
  for (const arm of [bases[1], bases[3]]) {
    stair(out, arm, tier);
    // Covered passage from the top landing to the ring.
    const r = legReach(arm, FLOOR);
    bridge(out, along(arm, r - 0.2, -2.1, 0), along(arm, RING.outer - 0.3, -2.1, 0), 1, FLOOR, tier, { screen: true });
  }
  liftTower(out, bases[3], tier);
}

export const buildMaster = (out) => buildBiswaBanglaGate(out, 'master');

export function buildSkyline(out) {
  buildBiswaBanglaGate(out, 'skyline');
}

export function buildDistrict(out) {
  buildBiswaBanglaGate(out, 'district');
}
