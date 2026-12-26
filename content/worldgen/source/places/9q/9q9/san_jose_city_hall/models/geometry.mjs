/**
 * San José City Hall over its mapped outline: office tower, rotunda and council wing.
 * Zero is the plaza beside the rotunda; +Z faces East Santa Clara Street, +X the council wing.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.84, metallic: 0 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Curtain wall and rotunda glazing',
    roughness: 0.24,
    metallic: 0.12,
  },
};
const LAYERS = ['base', 'stone', 'wall', 'roof', 'glass', 'trim'];

const white = rgb('e4e6e6'),
  silver = rgb('cfd3d6'),
  mesh = rgb('d6d7d8'),
  buff = rgb('c2b7a2'),
  sandstone = rgb('cbb99e'),
  concrete = rgb('c2b9a6'),
  slate = rgb('56626d'),
  roofGray = rgb('bdbbb5'),
  paneDark = rgb('3f5260'),
  paneBlue = rgb('54697a'),
  teal = rgb('55777f'),
  tealLight = rgb('75949a'),
  rust = rgb('8a5638'),
  boulder = rgb('8f857a');

const FOOT = -1.1;
const FLOOR = 4.1;
const BASE = 10.0;
const ROOF = 76.0;
const TAU = Math.PI * 2;

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = true) =>
    abox(
      out,
      slot,
      [Math.min(x0, x1), y0, Math.min(z0, z1)],
      [Math.max(x0, x1), y1, Math.max(z0, z1)],
      color,
      { bottom },
    );
  /** A sheet that shows from both sides. */
  const sheet = (slot, a, b, c, d, color) => {
    quad4(out, slot, a, b, c, d, color);
    quad4(out, slot, d, c, b, a, color);
  };
  /** Square bar between two points, `w` across. */
  const bar = (slot, a, b, w, color) => {
    const v = b.map((p, i) => p - a[i]);
    const l = Math.hypot(...v);
    const t = v.map((p) => p / l);
    const up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const cross = (p, q) => [
      p[1] * q[2] - p[2] * q[1],
      p[2] * q[0] - p[0] * q[2],
      p[0] * q[1] - p[1] * q[0],
    ];
    const unit = (p) => p.map((q) => q / Math.hypot(...p));
    const n = unit(cross(up, t));
    const m = cross(t, n);
    const at = (p, i, j) => p.map((q, k) => q + (n[k] * i + m[k] * j) * (w / 2));
    const s = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ];
    for (let i = 0; i < 4; i++) {
      const [p, q] = [s[i], s[(i + 1) % 4]];
      quad4(out, slot, at(a, ...p), at(a, ...q), at(b, ...q), at(b, ...p), color);
    }
  };
  tower({ box, sheet, bar });
  rotunda({ box, sheet, bar });
  council({ box, sheet, bar });
  plaza({ box, bar });

  function banded(a, b, { y0 = BASE, y1 = ROOF, color = white, pane = paneDark, mullion = 3.4 } = {}) {
    const F = wallFace(a, b);
    const every = detail === 0 ? 4 : detail === 1 ? 2 : 1;
    const floors = Math.round((y1 - y0) / FLOOR);
    quad4(out, 'glass', F.P(0, y0, 0), F.P(F.length, y0, 0), F.P(F.length, y1, 0), F.P(0, y1, 0), pane);
    for (let k = 0; k <= floors; k += every) {
      const y = y0 + k * FLOOR;
      const lo = Math.max(y0, y - 0.9 * every ** 0.9),
        hi = Math.min(y1 + 0.2, y + 0.9 * every ** 0.9);
      if (detail === 2 || (detail === 1 && F.length > 40))
        fbox(out, 'wall', F, 0, F.length, lo, hi, -0.1, 0.3, color, { bottom: true });
      else if (detail === 1 || F.length > 15)
        quad4(out, 'wall', F.P(0, lo, 0.2), F.P(F.length, lo, 0.2), F.P(F.length, hi, 0.2), F.P(0, hi, 0.2), color);
    }
    if (detail < 2) return;
    const n = Math.max(1, Math.round(F.length / mullion));
    for (let i = 1; i < n; i++) {
      const u = (F.length * i) / n;
      quad4(
        out,
        'trim',
        F.P(u - 0.07, y0, 0.06),
        F.P(u + 0.07, y0, 0.06),
        F.P(u + 0.07, y1, 0.06),
        F.P(u - 0.07, y1, 0.06),
        silver,
      );
    }
  }

  function tower({ box, sheet, bar }) {
    // The slab: eighteen storeys, white bands and dark ribbon windows.
    const slab = [
      [-54.1, -30.9],
      [-54.1, 31.6],
      [-51.4, 31.6],
      [-51.4, 39.7],
      [-63.6, 39.7],
      [-63.6, 49.7],
      [-75.5, 49.7],
      [-75.5, -30.9],
    ];
    const ring = outwardRing(slab);
    extrude(out, 'stone', slab, FOOT, BASE, buff, { top: false });
    for (let i = 0; i < ring.length; i++) banded(ring[i], ring[(i + 1) % ring.length]);
    // The outline has inward corners: a fan of triangles would reach over them.
    out.addCap('roof', 'palette:#ffffff', ring, [], () => ROOF, [0, 1, 0], (p) => p, roofGray);
    box('roof', -72.3, ROOF - 0.2, -17, -58.9, 80.2, 3.9, silver, false);
    // Low east wing on Sixth Street side.
    const low = [
      [-75.5, -27.5],
      [-75.5, 31],
      [-86.5, 31],
      [-86.5, 32.1],
      [-93.6, 32.1],
      [-93.6, -27.5],
    ];
    extrude(out, 'stone', low, FOOT, 14.2, buff, { topSlot: 'roof', topColor: roofGray });
    for (const [a, b] of [
      [
        [-93.6, -26.5],
        [-93.6, 31],
      ],
      [
        [-92.6, 32.1],
        [-87.5, 32.1],
      ],
    ])
      for (const y of detail === 0 ? [] : [1.2, 5.6, 9.8]) {
        const F = wallFace(a, b);
        fbox(out, 'glass', F, 0, F.length, y, y + 2.4, -0.1, 0.12, paneDark);
      }
    // Concrete shaft at the southeast end, a step higher than the roof.
    box('base', -77.5, FOOT, -36.2, -58.7, 82.5, -30.9, concrete, false);
    box('base', -76.4, FOOT, -38.6, -67.3, 74.9, -36.2, concrete, false);
    box('base', -83.9, FOOT, -32.3, -77.5, ROOF, -27.5, concrete, false);
    // Street end: concrete fin, dark braced recess, then the white stair shaft.
    box('base', -63.6, FOOT, 46.7, -51.4, 86.9, 48.6, concrete, false);
    box('wall', -63.6, 13, 39.7, -54.5, 79.7, 46.7, slate);
    if (detail === 2)
      for (let k = 0; k < 16; k++) {
        const y = 14 + k * FLOOR;
        const F = facade([-54.5, 46.7], [0, -1]);
        quad4(out, 'trim', F.P(0, y, 0.05), F.P(7, y, 0.05), F.P(7, y + 0.18, 0.05), F.P(0, y + 0.18, 0.05), silver);
        const [u, v] = k % 2 ? [0.2, 6.8] : [6.8, 0.2];
        const lo = Math.min(u, v) === u;
        const p = F.P(u, y + (lo ? 0.1 : 3.9), 0.05),
          q = F.P(v, y + (lo ? 3.9 : 0.1), 0.05);
        const [l, r] = lo ? [p, q] : [q, p];
        quad4(out, 'trim', l, r, [r[0], r[1] + 0.2, r[2]], [l[0], l[1] + 0.2, l[2]], silver);
      }
    box('wall', -43.2, FOOT, 34.7, -39.5, 85.7, 44, white, false);
    box('wall', -51.4, FOOT, 31.6, -41.3, 85.7, 37.7, white, false);
    box('wall', -51.4, FOOT, 37.7, -48.4, 79, 42.9, white, false);
    box('glass', -48.4, FOOT, 37.7, -43.2, 82.7, 42.9, paneBlue, false);
    box('glass', -52.4, 76.6, 37.7, -43.2, 82.7, 44, paneBlue);
    box('trim', -52.5, 82.5, 37.7, -43.2, 83, 44.3, white);
    box('trim', -52, 85.7, 38.4, -42.4, 86.1, 45.2, silver);
    if (detail > 0) {
      for (let k = 1; k < 19; k += detail === 1 ? 2 : 1)
        box('trim', -49.4, k * FLOOR - 0.15, 42.9, -43.2, k * FLOOR + 0.25, 44.3, silver);
      box('trim', -52, 83, 44, -51.6, 85.7, 44.4, silver);
      box('trim', -47.4, 30, 44.3, -47.1, 73, 44.6, white);
    }
    // Plaza front: perforated screen around the curved sun shades.
    const X = -54.1;
    const rows = detail === 2 ? 1.05 : detail === 1 ? 4.1 : 16.4;
    const fill = detail === 2 ? 0.52 : 0.6;
    const screen = (y0, y1, points, color = mesh) => {
      for (let y = y0; y < y1 - 0.2; y += rows)
        for (let i = 0; i + 1 < points.length; i++) {
          const [a, b] = [points[i], points[i + 1]];
          const top = (p) => Math.min(y + rows * fill, y1 + (p[2] ?? 0));
          const sit = (p) => y + ((p[2] ?? 0) * (y - y0)) / (y1 - y0);
          const lift = (p) => ((p[2] ?? 0) * (y - y0)) / (y1 - y0);
          const f = (p, up) => [p[0], (up ? top([0, 0, 0]) : y) + lift(p), p[1]];
          if (sit(a) > 90) continue;
          if (detail === 2) sheet('trim', f(a, false), f(b, false), f(b, true), f(a, true), color);
          else quad4(out, 'trim', f(a, false), f(b, false), f(b, true), f(a, true), color);
        }
    };
    const curve = (z) => X + 3.3 - 2.1 * (1 - ((z - 2) / 13.5) ** 2);
    const wide = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    screen(26, 75.6, [
      [X + 1.3, 23],
      [X + 1.3, 16.8],
    ]);
    const steps = detail === 2 ? 8 : 3;
    screen(26, 31, wide(steps, 16.8, -10.5).map((z) => [curve(z), z]));
    // The sail at the southeast: it leans out and rises over the roof.
    screen(26, 76, [
      [X + 2.9, -10.5, 0.5],
      [X + 3.4, -15.5, 2.2],
      [X + 4.4, -21, 5],
    ]);
    if (detail > 0) {
      bar('trim', [X + 4.4, 26, -21], [X + 4.4, 81, -21], 0.4, white);
      box('trim', X + 2.2, 47, 15.6, X + 4.2, 80, 16.3, white);
      for (const k of [9, 10, 11, 12, 14])
        box('wall', X + 0.3, BASE + k * FLOOR - 0.6, 10.2, X + 3.9, BASE + k * FLOOR + 1.6, 15.6, white);
    }
    for (const k of detail === 0 ? [6, 10] : [5, 7, 8, 9, 10, 11, 14]) {
      const y = BASE + k * FLOOR + 0.1;
      const zs = wide(steps, k > 8 ? 10.4 : 15.6, -10.8);
      for (let i = 0; i + 1 < zs.length; i++) {
        const [a, b] = [zs[i], zs[i + 1]];
        const [p, q, r, s] = [
          [curve(a), y, a],
          [curve(b), y, b],
          [curve(b) + 1.5, y, b],
          [curve(a) + 1.5, y, a],
        ];
        const u = (v, h) => [v[0], v[1] + h, v[2]];
        quad4(out, 'trim', s, r, u(r, 0.4), u(s, 0.4), white);
        if (detail === 2) quad4(out, 'trim', q, p, u(p, 0.4), u(q, 0.4), silver);
        quad4(out, 'trim', u(s, 0.4), u(r, 0.4), u(q, 0.4), u(p, 0.4), white);
        if (detail > 0) quad4(out, 'trim', p, q, r, s, silver);
      }
    }
    // Lobby behind the plaza and its stairs.
    const lobby = [
      [-54.1, 31.6],
      [-43.8, 31.6],
      [-43.5, 25.8],
      [-42, 25.7],
      [-44.2, 21.3],
      [-45.8, 16.6],
      [-46.6, 11.7],
      [-46.6, 6.7],
      [-45.9, 1.8],
      [-44.5, -2.9],
      [-42.3, -7.4],
      [-39.5, -11.4],
      [-54.1, -11.3],
    ];
    extrude(out, 'stone', lobby, FOOT, 10, sandstone, { topSlot: 'roof', topColor: roofGray });
    if (detail === 0) return;
    for (const [a, b, y] of [
      [[-45.8, 16.6], [-46.6, 11.7], 0.1],
      [[-46.6, 6.7], [-45.9, 1.8], 0.1],
      [[-44.2, 21.3], [-45.8, 16.6], 5.2],
      [[-46.6, 11.7], [-46.6, 6.7], 5.2],
    ]) {
      const F = wallFace(a, b);
      fbox(out, 'glass', F, 0.3, F.length - 0.3, y, y + 3.2, -0.1, 0.1, paneDark);
    }
  }

  function rotunda({ sheet, bar, box }) {
    const C = [0, 0.5];
    const P = (r, az, y) => {
      const a = (az * TAU) / 360;
      return [C[0] + r * Math.sin(a), y, C[1] + r * Math.cos(a)];
    };
    const step = detail === 2 ? 7.5 : detail === 1 ? 15 : 24;
    const arc = (a0, a1, s = step) => {
      const n = Math.max(1, Math.round((a1 - a0) / s));
      return Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
    };
    const wallBand = (slot, a0, a1, r0, y0, r1, y1, color, both = false) => {
      const at = arc(a0, a1);
      for (let i = 0; i + 1 < at.length; i++) {
        const q = [P(r0, at[i], y0), P(r0, at[i + 1], y0), P(r1, at[i + 1], y1), P(r1, at[i], y1)];
        if (both) sheet(slot, ...q, color);
        else quad4(out, slot, ...q, color);
      }
    };
    const flat = (slot, a0, a1, r0, r1, y, color, up) => {
      const at = arc(a0, a1);
      for (let i = 0; i + 1 < at.length; i++) {
        const q = [P(r1, at[i], y), P(r1, at[i + 1], y), P(r0, at[i + 1], y), P(r0, at[i], y)];
        quad4(out, slot, ...(up ? q : q.reverse()), color);
      }
    };
    /** The solid white drum runs from the tower side round the street and the west plaza. */
    const SOLID = [-79, 146];
    const OPEN = [146, 281];
    const HEAD = 19;
    // Glazed ground floor behind the drum.
    if (detail > 0) wallBand('base', 0, 360, 15.7, FOOT, 15.7, 0.25, concrete);
    wallBand('glass', ...SOLID, 15.4, detail > 0 ? 0.25 : FOOT, 15.4, 4, paneDark);
    if (detail > 0) flat('wall', ...SOLID, 15.4, 16.7, 4, silver, false);
    // Drum with its ribbon window.
    const RIBBON = [-58, 104];
    wallBand('wall', ...SOLID, 16.7, 4, 16.7, 8.2, white);
    wallBand('glass', ...RIBBON, 16.35, 8.2, 16.35, 10.7, paneDark);
    if (detail === 2) {
      flat('wall', ...RIBBON, 16.35, 16.7, 8.2, silver, true);
      flat('wall', ...RIBBON, 16.35, 16.7, 10.7, silver, false);
    }
    wallBand('wall', SOLID[0], RIBBON[0], 16.7, 8.2, 16.7, 10.7, white);
    wallBand('wall', RIBBON[1], SOLID[1], 16.7, 8.2, 16.7, 10.7, white);
    wallBand('wall', ...SOLID, 16.7, 10.7, 16.7, HEAD, white);
    flat('wall', ...SOLID, 15.6, 16.7, HEAD, silver, true);
    for (const [az, turn] of [
      [SOLID[0], 1],
      [SOLID[1], -1],
    ]) {
      const q = [P(15.2, az, FOOT), P(16.7, az, FOOT), P(16.7, az, HEAD), P(15.2, az, HEAD)];
      quad4(out, 'wall', ...(turn > 0 ? q : q.reverse()), white);
      const inner = az + turn * 3;
      const pier = [P(15.42, inner, FOOT), P(16.7, inner, FOOT), P(16.7, inner, 4), P(15.42, inner, 4)];
      quad4(out, 'wall', ...(turn > 0 ? pier.reverse() : pier), white);
      const [a, b] = turn > 0 ? [az, inner] : [inner, az];
      quad4(out, 'wall', P(16.7, a, FOOT), P(16.7, b, FOOT), P(16.7, b, 4), P(16.7, a, 4), white);
    }
    // Tall glass wall toward the southeast, then the glass dome with its ring.
    const G = 16.1;
    wallBand('glass', ...OPEN, G, detail > 0 ? 0.25 : FOOT, G, 20, teal);
    wallBand('glass', ...SOLID, G, HEAD, G, 20, teal);
    const phis = detail === 0 ? [0, 0.5, 0.95, 1.24] : [0, 0.25, 0.5, 0.75, 1, 1.24];
    const dome = (phi) => [G * Math.cos(phi), 20 + 13.05 * Math.sin(phi)];
    for (let j = 0; j + 1 < phis.length; j++) {
      const [r0, y0] = dome(phis[j]),
        [r1, y1] = dome(phis[j + 1]);
      wallBand('glass', 0, 360, r0, y0, r1, y1, j % 2 ? tealLight : teal);
    }
    const [ringR, ringY] = dome(phis.at(-1));
    const rim = arc(0, 360);
    for (let i = 0; i + 1 < rim.length; i++) {
      const [a, b] = [rim[i], rim[i + 1]];
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        [P(ringR, a, ringY), P(ringR, b, ringY), [C[0], 33.05, C[1]]],
        [0, 1, 0],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        tealLight,
      );
      if (detail > 0) {
        const o = ringR + 0.45;
        quad4(out, 'trim', P(o, a, ringY - 0.35), P(o, b, ringY - 0.35), P(o, b, ringY + 0.4), P(o, a, ringY + 0.4), white);
        quad4(out, 'trim', P(o, a, ringY + 0.4), P(o, b, ringY + 0.4), P(ringR - 0.4, b, ringY + 0.4), P(ringR - 0.4, a, ringY + 0.4), white);
      }
    }
    // White ribs every thirty degrees; on the open side they reach the ground.
    const ribs = detail === 0 ? [179, 239] : [-31, -1, 29, 59, 89, 119, 149, 179, 209, 239, 269, 299];
    for (const az of ribs) {
      const open = az >= 146 && az <= 281;
      const points = phis.map(dome).map(([r, y]) => P(r + 0.32, az, y + 0.15));
      if (open) points.unshift(P(G + 0.32, az, 0));
      else if (detail < 2 && az > 10 && az < 230) continue;
      for (let i = 0; i + 1 < points.length; i++) bar('trim', points[i], points[i + 1], 0.62, white);
    }
    // Ring beam at the foot of the dome and girts over the tall glass.
    if (detail > 0) wallBand('trim', -90, 6, G + 0.6, 21.3, G + 0.6, 22.1, white, true);
    if (detail === 2) {
      for (const y of [4, 8, 12, 16]) wallBand('trim', ...OPEN, G + 0.1, y, G + 0.1, y + 0.2, silver);
      const posts = arc(-76, 143, 7.3);
      for (const az of posts) bar('trim', P(15.5, az, 0.2), P(15.5, az, 4), 0.18, silver);
      for (const az of arc(-54, 100, 5.5)) bar('trim', P(16.42, az, 8.2), P(16.42, az, 10.7), 0.14, silver);
      wallBand('trim', ...SOLID, 15.46, 1.9, 15.46, 2.05, silver);
    }
    // Louvred shell over the west and south: a larger dome cut by a slanting plane.
    const AXIS = 122;
    const shell = (phi) => [17.4 * Math.cos(phi), 19.7 + 14.2 * Math.sin(phi)];
    const cut = (y) => -7.8 + ((y - 19.7) * 11.8) / 13.8;
    const half = (r, y) => (Math.acos(Math.max(-1, Math.min(0.998, cut(y) / r))) * 360) / TAU;
    const N = detail === 2 ? 26 : detail === 1 ? 8 : 4;
    const share = detail === 2 ? 0.62 : detail === 1 ? 0.74 : 0.98;
    for (let j = 0; j < N; j++) {
      const p0 = 0.03 + (1.32 * j) / N,
        p1 = p0 + (1.32 * share) / N;
      const [r0, y0] = shell(p0),
        [r1, y1] = shell(p1);
      const h0 = half(r0, y0),
        h1 = half(r1, y1);
      const n = Math.max(2, Math.round((h0 * 2) / (detail === 2 ? 13 : detail === 1 ? 26 : 34)));
      for (let i = 0; i < n; i++) {
        const a = (k, h) => AXIS - h + (2 * h * k) / n;
        const q = [P(r0, a(i, h0), y0), P(r0, a(i + 1, h0), y0), P(r1, a(i + 1, h1), y1), P(r1, a(i, h1), y1)];
        // The rows are skewed where the plane cuts them, so each is drawn as two triangles.
        tri(out, 'trim', q[0], q[1], q[2], white);
        tri(out, 'trim', q[0], q[2], q[3], white);
        if (detail < 2) continue;
        tri(out, 'trim', q[2], q[1], q[0], white);
        tri(out, 'trim', q[3], q[2], q[0], white);
      }
    }
    if (detail === 2) {
      const edge = [0.03, 0.3, 0.6, 0.85, 1.1, 1.3, 1.36].map((phi) => {
        const [r, y] = shell(phi);
        return [r, y, half(r, y)];
      });
      for (const side of [-1, 1])
        for (let i = 0; i + 1 < edge.length; i++) {
          const [a, b] = [edge[i], edge[i + 1]];
          bar('trim', P(a[0], AXIS + side * a[2], a[1]), P(b[0], AXIS + side * b[2], b[1]), 0.34, white);
        }
    }
    // Louvre screens before the ribbon window, balcony, outside stair, footbridge.
    if (detail > 0) {
      const S0 = detail === 2 ? 0.56 : 2.1;
      const across = arc(6, 104, detail === 2 ? 8.2 : 16);
      for (const [lo, hi] of [
        [4.2, 8.1],
        [10.9, 13.5],
      ])
        for (let y = lo; y < hi - 0.1; y += S0)
          for (let i = 0; i + 1 < across.length; i++) {
            const [a, b] = [across[i], across[i + 1]];
            const q = [P(19.2, a, y), P(19.2, b, y), P(19.2, b, y + S0 * 0.55), P(19.2, a, y + S0 * 0.55)];
            if (detail === 2) sheet('trim', ...q, silver);
            else quad4(out, 'trim', ...q, silver);
          }
      if (detail === 2) for (const az of across) bar('trim', P(19.2, az, 4), P(19.2, az, 13.6), 0.16, silver);
      flat('wall', -24, 104, 16.7, 19.1, 8.05, silver, true);
      flat('wall', -24, 104, 16.7, 19.1, 7.6, silver, false);
      wallBand('wall', -24, 6, 19.1, 6.6, 19.1, 8.05, white);
      wallBand('wall', 6, 104, 19.1, 7.6, 19.1, 8.05, white);
    }
    const flight = detail === 2 ? 8 : 3;
    for (let i = 0; i < flight && detail > 0; i++) {
      const [a0, a1] = [104 + (34 * i) / flight, 104 + (34 * (i + 1)) / flight];
      const [y0, y1] = [8 - (8 * i) / flight, 8 - (8 * (i + 1)) / flight];
      for (const r of [17.1, 19.2]) {
        const q = [P(r, a0, y0 - 1), P(r, a1, y1 - 1), P(r, a1, y1 + 1), P(r, a0, y0 + 1)];
        sheet('wall', ...q, white);
      }
      const tread = [P(19.2, a0, y0), P(19.2, a1, y1), P(17.1, a1, y1), P(17.1, a0, y0)];
      quad4(out, 'wall', ...tread, silver);
      quad4(out, 'wall', ...tread.map((p) => [p[0], p[1] - 0.4, p[2]]).reverse(), silver);
    }
    box('wall', -0.4, 11.4, -45.2, 2.4, 12.35, -15.4, silver);
    if (detail === 2)
      for (const x of [-0.4, 2.3]) box('trim', x, 13.2, -45.2, x + 0.1, 13.35, -15.4, white);
    if (detail > 0)
      for (const x of [-0.4, 2.3])
        for (let z = -44; z < -16; z += detail === 2 ? 3.5 : 14)
          box('trim', x, 12.35, z, x + 0.1, 13.2, z + 0.1, white);
  }

  function council({ box, sheet, bar }) {
    /** The front is an arc of a circle about a point on the plaza. */
    const O = [2.2, 64];
    const Q = (r, deg, y) => {
      const a = (deg * TAU) / 360;
      return [O[0] + r * Math.sin(a), y, O[1] - r * Math.cos(a)];
    };
    const n = detail === 2 ? 16 : detail === 1 ? 9 : 4;
    const at = (a, b, m = n) => Array.from({ length: m + 1 }, (_, i) => a + ((b - a) * i) / m);
    const END = 59.4;
    const outer = at(0, END).map((d) => Q(94.5, d, 0)).map((p) => [p[0], p[2]]);
    const body = [
      ...outer,
      [97.3, 10.3],
      [97.3, -45],
      [43.4, -45],
      [43.4, -47.8],
      [6.1, -47.8],
      [6.1, -38.2],
      [2.2, -38.2],
    ].filter((p, i, l) => i === 0 || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 0.05);
    extrude(out, 'wall', body, FOOT, 14.4, silver, { topSlot: 'roof', topColor: roofGray });
    // Curved stone front, a storey lower than the metal floor behind it.
    const inner = at(0, END).map((d) => Q(89.9, d, 0)).map((p) => [p[0], p[2]]);
    const front = [...inner, ...outer.slice().reverse()];
    extrude(out, 'stone', front, FOOT, 12.25, sandstone, { topSlot: 'roof', topColor: concrete });
    const strip = (slot, r, a, b, y0, y1, color, m) => {
      const ds = at(a, b, m);
      for (let i = 0; i + 1 < ds.length; i++)
        quad4(out, slot, Q(r, ds[i], y0), Q(r, ds[i + 1], y0), Q(r, ds[i + 1], y1), Q(r, ds[i], y1), color);
    };
    const m = Math.max(2, Math.round(n * 0.7));
    strip('glass', 89.82, 8, 52, 5.6, 7.6, paneDark, m);
    strip('glass', 89.82, 14, 56, 9.3, 11.2, paneDark, m);
    if (detail > 0) strip('glass', 94.42, 2, 58, 12.7, 14.1, paneBlue, n);
    if (detail > 0) strip('glass', 89.82, 34, 57, 0.4, 3.6, paneDark, m);
    // Glazed strip along the edge of the main roof.
    if (detail > 0) {
      const ds = at(2, 57);
      for (let i = 0; i + 1 < ds.length; i++)
        quad4(out, 'glass', Q(94.6, ds[i], 14.46), Q(94.6, ds[i + 1], 14.46), Q(97.4, ds[i + 1], 14.46), Q(97.4, ds[i], 14.46), paneDark);
    }
    if (detail === 2)
      for (const d of at(2, 57, 34)) bar('trim', Q(94.5, d, 14.5), Q(97.4, d, 14.5), 0.22, white);
    // Windows to Fourth Street, the north end and the rear.
    for (const [a, b] of [
      [
        [97.3, 9.3],
        [97.3, -44],
      ],
      [
        [82, 10.3],
        [96.3, 10.3],
      ],
      [
        [96, -45],
        [45, -45],
      ],
      [
        [42.4, -47.8],
        [7, -47.8],
      ],
    ]) {
      const F = wallFace(a, b);
      fbox(out, 'stone', F, -1, F.length + 1, FOOT, 5, -0.1, 0.25, sandstone, { bottom: false });
      for (const y of detail === 0 ? [6.5] : [1.2, 5.9, 10.2])
        fbox(out, 'glass', F, 0, F.length, y, y + 2.2, -0.1, y < 5 ? 0.35 : 0.15, paneDark);
    }
    // Rooftop rooms and the stair tower.
    box('wall', 48.2, 14.3, -43.1, 81.5, 19.3, -34.2, silver, false);
    box('wall', 72, 14.3, -8.2, 81.1, 18.75, -1, silver, false);
    box('base', 2.1, FOOT, -45.3, 6.1, 22, -38.2, concrete, false);
    // Raised terrace between the rotunda and the stone front.
    const T = [2, 33];
    const terrace = [
      ...at(...T).map((d) => Q(83.4, d, 0)),
      ...at(...T)
        .reverse()
        .map((d) => Q(89.95, d, 0)),
    ].map((p) => [p[0], p[2]]);
    extrude(out, 'base', terrace, FOOT, 4.5, concrete, { topSlot: 'roof', topColor: roofGray });
    if (detail > 0) {
      const ds = at(...T, detail === 2 ? 10 : 4);
      for (let i = 0; i + 1 < ds.length; i++) {
        bar('trim', Q(83.5, ds[i], 5.55), Q(83.5, ds[i + 1], 5.55), 0.12, white);
        bar('trim', Q(83.5, ds[i], 4.4), Q(83.5, ds[i], 5.55), 0.12, white);
      }
    }
    // Pergola before the council chamber: long white planks on cross beams and posts.
    const O1 = [
        [49.5, -13],
        [59.7, -5.6],
        [67.4, 2.1],
        [73, 9.2],
        [77.2, 17.9],
        [80.8, 25.3],
        [80.8, 35],
      ],
      I1 = [
        [45.5, -3.6],
        [52.4, 3.2],
        [56.1, 7.8],
        [58.2, 14.6],
        [58.7, 22],
        [58.7, 28],
        [59.7, 36],
      ];
    const mix = (i, w) => O1[i].map((p, k) => p + (I1[i][k] - p) * w);
    const planks = detail === 2 ? 8 : detail === 1 ? 3 : 1;
    for (let j = 0; j < planks; j++) {
      const w0 = (j + 0.12) / planks,
        w1 = w0 + (detail === 2 ? 0.42 : 0.55) / planks;
      for (let i = 0; i + 1 < O1.length; i++) {
        const [a, b, c, d] = [mix(i, w0), mix(i + 1, w0), mix(i + 1, w1), mix(i, w1)];
        const [lo, hi] = [8.6, 9.1];
        const v = (p, y) => [p[0], y, p[1]];
        quad4(out, 'trim', v(a, hi), v(d, hi), v(c, hi), v(b, hi), white);
        quad4(out, 'trim', v(a, lo), v(b, lo), v(c, lo), v(d, lo), silver);
        if (detail === 0) continue;
        quad4(out, 'trim', v(b, lo), v(a, lo), v(a, hi), v(b, hi), white);
        quad4(out, 'trim', v(d, lo), v(c, lo), v(c, hi), v(d, hi), white);
      }
    }
    if (detail > 0)
      for (let i = 0; i < O1.length; i++) {
        const [a, b] = [mix(i, 0.02), mix(i, 0.99)];
        bar('trim', [a[0], 8.4, a[1]], [b[0], 8.4, b[1]], 0.4, white);
        for (const w of i < 2 ? [0.85] : [0.3, 0.85]) {
          const p = mix(i, w);
          bar('trim', [p[0], FOOT, p[1]], [p[0], 8.3, p[1]], 0.45, white);
        }
      }
    // Curved walk from the council wing to the tower: sandstone wall and metal roof.
    const wallOut = [
        [-0.4, -30.5],
        [-9, -29.9],
        [-18.3, -28],
        [-26.5, -24.7],
        [-34.3, -19.8],
        [-41.1, -13.6],
        [-43.1, -11.4],
      ],
      wallIn = [
        [-39.5, -11.4],
        [-36.1, -14.2],
        [-31.6, -18.4],
        [-23.9, -23],
        [-15, -26],
        [-6.3, -28],
        [-0.4, -28.4],
      ];
    extrude(out, 'stone', [...wallOut, ...wallIn], FOOT, 10, sandstone);
    const A = [
        [-0.4, -28.3],
        [-9.2, -27.4],
        [-20, -24.6],
        [-29.2, -19.8],
        [-36.1, -14],
        [-40.2, -6.9],
        [-43.5, 0.1],
        [-44.5, 8.9],
        [-43.3, 18.5],
        [-39, 28],
      ],
      B = [
        [-0.4, -19.9],
        [-6.2, -19.6],
        [-17.6, -16.7],
        [-25.7, -13],
        [-32.5, -7.2],
        [-36.2, -1.7],
        [-38, 4.1],
        [-38.1, 10],
        [-36.3, 18.7],
        [-32.8, 25.7],
      ];
    const v = (p, y) => [p[0], y, p[1]];
    const stride = detail === 0 ? 3 : 1;
    for (let i = 0; i + 1 < A.length; i += stride) {
      const [a, b, c, d] = [A[i], A[i + stride], B[i + stride], B[i]];
      quad4(out, 'wall', v(a, 9.7), v(b, 9.7), v(c, 9.7), v(d, 9.7), silver);
      quad4(out, 'wall', v(a, 9.2), v(d, 9.2), v(c, 9.2), v(b, 9.2), white);
      quad4(out, 'wall', v(d, 9.2), v(d, 9.7), v(c, 9.7), v(c, 9.2), white);
      if (detail > 0) {
        const p = d.map((q, k) => q + (a[k] - q) * 0.12);
        bar('trim', v(p, FOOT), v(p, 9.2), 0.4, white);
      }
    }
    for (const [a, b] of [
      [A[0], B[0]],
      [B.at(-1), A.at(-1)],
    ])
      sheet('wall', v(a, 9.2), v(b, 9.2), v(b, 9.7), v(a, 9.7), white);
  }

  function plaza({ box, bar }) {
    if (detail === 0) return;
    for (const ring of [
      [
        [5.7, 54.3],
        [2.9, 42.4],
        [18.5, 39.1],
        [30.8, 53.5],
      ],
      [
        [-3, 50.6],
        [-13.7, 44],
        [-11.1, 39.9],
        [-1.9, 42.5],
      ],
    ])
      extrude(out, 'base', ring, FOOT, 0.6, rust);
    if (detail < 2) return;
    // Bare flagpoles in loose rows, and boulders, as the photographs show.
    for (let i = 0; i < 13; i++) {
      const x = -27 + (i % 5) * 7.3 + ((i * 7) % 3) * 1.2,
        z = 25 + Math.floor(i / 5) * 5.2 + ((i * 5) % 4) * 0.8;
      bar('trim', [x, FOOT, z], [x, 14.5 + ((i * 3) % 5), z], 0.2, silver);
    }
    for (const [x, z, s] of [
      [-24, 21, 1.3],
      [-19, 24.5, 0.9],
      [-14, 21.5, 1.1],
      [-8, 25, 1.5],
      [4, 25.5, 1],
      [10, 28, 1.3],
      [17, 26, 0.9],
      [-30, 30, 1.2],
    ]) {
      const ring = (r, y) =>
        [0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k * TAU) / 6 + s;
          return [x + r * Math.cos(a) * 1.25, y, z - r * Math.sin(a)];
        });
      const [a, b] = [ring(s, FOOT * 0.5), ring(s * 0.72, s * 0.85)];
      for (let k = 0; k < 6; k++) quad4(out, 'base', a[k], a[(k + 1) % 6], b[(k + 1) % 6], b[k], boulder);
      fan(out, 'base', b, boulder);
    }
  }
}

export const buildModel = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
