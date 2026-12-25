/**
 * La Pyramide in Abidjan: fifteen triangular floors that draw in toward the top, each with a raw
 * concrete sill, dark glass and a sloping sunshade of pale slats; a pair of lift towers stands
 * against the straight side, and a dark glazed base fills the city block.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.13 },
};
const CONCRETE = rgb('a39c90');
const TOWER = rgb('b3aa9c');
const SILL = rgb('8b8378');
const SLAT = rgb('b8a888');
const GAP = rgb('574c3e');
const UNDER = rgb('4a4137');
const GLASS = rgb('2c383c');
const BAY = rgb('7d9aa0');
const FRAME = rgb('a8aaa6');
const BLACK = rgb('26282a');
const RED = rgb('b03a3a');
const ROOF = rgb('8f8a80');
const tint = (c, m) => c.map((v) => v * m);
const lerp = (a, b, t) => a + (b - a) * t;
const DEEP = -7.5;
const FIRST = 4.25;
const STORY = 3.67;
const FLOORS = 15;
const ROOF_Y = FIRST + STORY * FLOORS;
const TAPER = 51.8;

/** The outline of the floors at a height, drawn in by `inset` meters. */
function outline(y, inset = 0) {
  const t = Math.max(0, Math.min(1, (y - FIRST) / TAPER));
  const scale = 1 - 0.72 * t;
  const ring = outwardRing(site.body).map(([x, z]) => [-8.2 * t + x * scale, -6.4 * t + z * scale]);
  if (!inset) return ring;
  return ring.map((p, i) => {
    const [a, b] = [ring.at(i - 1), ring[(i + 1) % ring.length]];
    const [m, k] = [wallFace(a, p).normal, wallFace(p, b).normal];
    const f = inset / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] - (m[0] + k[0]) * f, p[1] - (m[1] + k[1]) * f];
  });
}
const at = (ring, i, y) => [ring[i % ring.length][0], y, ring[i % ring.length][1]];

/** A band from one ring up to another: every side is one flat panel. */
function band(out, slot, low, y0, high, y1, color) {
  for (let i = 0; i < low.length; i++) quad4(out, slot, at(low, i, y0), at(low, i + 1, y0), at(high, i + 1, y1), at(high, i, y1), color);
}

function story(out, k, detail) {
  const y = FIRST + STORY * k;
  const top = y + STORY;
  const edge = outline(y);
  const back = outline(y, 0.9);
  // The floor edge and sill in raw concrete, with its underside and the ledge in front of the glass.
  band(out, 'concrete', edge, y - 0.35, edge, y + 0.75, tint(SILL, 0.96 + (k % 3) * 0.04));
  band(out, 'concrete', outline(y, 1.6), y - 0.35, edge, y - 0.35, UNDER);
  band(out, 'concrete', edge, y + 0.75, back, y + 0.75, SILL);
  // The glass leans back with the building, so that it stays behind the sunshade.
  const lean = outline(top, 0.9);
  band(out, 'glass', back, y + 0.75, lean, top - 0.35, GLASS);
  // The sunshade hangs from the next floor and slopes out over the upper half of the glass.
  const [y1, y0] = [top + 0.35, top - 1.55];
  const shade = (t, off = 0) => outline(lerp(y0, y1, t), lerp(-0.95, -0.1, t) - off);
  const [low, high] = [shade(0), shade(1)];
  if (k < FLOORS - 1 || detail.far) {
    band(out, 'metal', low, y0, high, y1, detail.fine ? GAP : tint(SLAT, 0.86));
    if (!detail.far) band(out, 'metal', high, y1 - 0.08, low, y0, UNDER);
  }
  if (!detail.fine) return;
  const slats = 6;
  if (k < FLOORS - 1)
    for (let i = 0; i < slats; i++) {
      const [t0, t1] = [i / slats + 0.02, (i + 0.72) / slats];
      band(out, 'metal', shade(t0, 0.05), lerp(y0, y1, t0) + 0.03, shade(t1, 0.05), lerp(y0, y1, t1) + 0.03, tint(SLAT, 0.94 + (i % 2) * 0.08));
    }
  for (let i = 0; i < back.length; i++) {
    const F = wallFace(back[i], back[(i + 1) % back.length]);
    const G = wallFace(lean[i], lean[(i + 1) % lean.length]);
    const n = Math.round(F.length / 2.7);
    for (let j = 1; j < n; j++) {
      const [u, v] = [(j * F.length) / n, (j * G.length) / n];
      quad4(out, 'metal', F.P(u - 0.06, y + 0.75, 0.06), F.P(u + 0.06, y + 0.75, 0.06), G.P(v + 0.06, top - 0.35, 0.06), G.P(v - 0.06, top - 0.35, 0.06), FRAME);
    }
  }
}

function body(out, detail) {
  for (let k = 0; k < FLOORS; k++) story(out, k, detail);
  // Sloping concrete ribs run up all corners and cut the sunshades of the two sides apart.
  // They keep the slope of the floors to the top, where the last floor stands upright.
  const low = outline(FIRST);
  const high = outline(ROOF_Y).map((p, i) => p.map((v, n) => lerp(low[i][n], v, (ROOF_Y + 0.3 - FIRST) / TAPER)));
  for (let i = 0; i < low.length; i++) {
    const F0 = wallFace(low.at(i - 1), low[i]);
    const F1 = wallFace(low[i], low[(i + 1) % low.length]);
    const out2 = [F0.normal[0] + F1.normal[0], F0.normal[1] + F1.normal[1]];
    const l = Math.hypot(...out2);
    const n = out2.map((v) => v / l);
    // The sharper the corner, the farther the glass draws back behind it and the sunshades reach out.
    const reach = l / (1 + F0.normal[0] * F1.normal[0] + F0.normal[1] * F1.normal[1]);
    const [inner, outer] = [-0.9 * reach - 0.5, Math.max(1.5, 1.05 * reach)];
    const side = [-n[1], n[0]];
    const p = (q, d, w, y) => [q[0] + n[0] * d + side[0] * w, y, q[1] + n[1] * d + side[1] * w];
    const [a, b] = [low[i], high[i]];
    const [y0, y1] = [FIRST - 0.35, ROOF_Y + 0.3];
    for (const [d0, w0, d1, w1] of [[outer, 0.38, outer, -0.38], [outer, -0.38, inner, -0.38], [inner, 0.38, outer, 0.38]])
      quad4(out, 'concrete', p(a, d0, w0, y0), p(a, d1, w1, y0), p(b, d1, w1, y1), p(b, d0, w0, y1), CONCRETE);
    quad4(out, 'concrete', p(b, outer, 0.38, y1), p(b, outer, -0.38, y1), p(b, inner, -0.38, y1), p(b, inner, 0.38, y1), CONCRETE);
  }
  extrude(out, 'concrete', outline(ROOF_Y), ROOF_Y - 0.35, ROOF_Y + 0.8, CONCRETE, { topSlot: 'roof', topColor: ROOF });
}

/** The two lift towers on the mapped rectangle, with the slot between them. */
function towers(out, detail) {
  // Seen from outside: u runs along the straight side, from its southwest end.
  const F = wallFace([-18.162, -16.691], [-22.919, -9.258]);
  const L = F.length;
  const top = 61.95;
  for (const [u0, u1, y1] of [[0, 3.7, top], [L - 3.7, L, top - 2.4]]) {
    fbox(out, 'concrete', F, u0, u1, DEEP, y1, -10.4, 0, TOWER);
    if (detail.far) continue;
    // A column of small stair and lobby windows in each tower.
    for (let k = 0; k < FLOORS; k++) {
      const [a, y] = [(u0 + u1) / 2, FIRST + STORY * k + 1];
      quad4(out, 'glass', F.P(a - 0.45, y, 0.05), F.P(a + 0.45, y, 0.05), F.P(a + 0.45, y + 1.5, 0.05), F.P(a - 0.45, y + 1.5, 0.05), GLASS);
    }
  }
  fbox(out, 'glass', F, 3.6, L - 3.6, DEEP, top - 4.6, -10, -1.4, tint(GLASS, 1.2));
  if (!detail.far)
    for (let k = 0; k <= FLOORS; k++) fbox(out, 'concrete', F, 3.6, L - 3.6, FIRST + STORY * k - 0.35, FIRST + STORY * k + 0.45, -1.4, -0.7, CONCRETE, { bottom: true });
  // The machine room joins both towers to the top floors.
  fbox(out, 'concrete', F, 0.4, L - 0.4, top - 7.6, top - 1.2, -10.8, -2, tint(TOWER, 0.94), { bottom: true });
}

const LETTERS = {
  L: [[0, 0, 0, 1], [0, 0, 0.6, 0]],
  A: [[0, 0, 0.4, 1], [0.4, 1, 0.8, 0], [0.2, 0.35, 0.6, 0.35]],
  P: [[0, 0, 0, 1], [0, 1, 0.65, 1], [0.65, 1, 0.65, 0.5], [0, 0.5, 0.65, 0.5]],
  Y: [[0, 1, 0.4, 0.5], [0.8, 1, 0.4, 0.5], [0.4, 0.5, 0.4, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.65, 1], [0.65, 1, 0.65, 0.5], [0, 0.5, 0.65, 0.5], [0.3, 0.5, 0.7, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.4, 0.4], [0.4, 0.4, 0.8, 1], [0.8, 1, 0.8, 0]],
  I: [[0.3, 0, 0.3, 1]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 0.85], [0.6, 0.85, 0.6, 0.15], [0.6, 0.15, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0, 0.5, 0.5, 0.5], [0, 0, 0.6, 0]],
};

function base(out, detail) {
  const roof = FIRST - 0.15;
  const ring = outwardRing(site.outline);
  extrude(out, 'base', ring, roof - 0.9, roof, CONCRETE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const L = F.length;
    // A dark wall down to the lowest pavement, and a glazed bay that stands out above it.
    quad4(out, 'base', F.P(0, DEEP, -0.02), F.P(L, DEEP, -0.02), F.P(L, roof - 0.9, -0.02), F.P(0, roof - 0.9, -0.02), BLACK);
    if (L < 5) continue;
    const [u0, u1] = [0.5, L - 0.5];
    quad4(out, 'glass', F.P(u0, 0.9, 0.55), F.P(u1, 0.9, 0.55), F.P(u1, 3.1, 0.55), F.P(u0, 3.1, 0.55), BAY);
    if (detail.far) continue;
    quad4(out, 'metal', F.P(u0, -0.1, 0), F.P(u1, -0.1, 0), F.P(u1, 0.9, 0.55), F.P(u0, 0.9, 0.55), tint(BLACK, 1.3));
    for (const [u, s] of [[u0, 1], [u1, -1]]) {
      const q = [F.P(u, 0.9, 0), F.P(u, 0.9, 0.55), F.P(u, 3.1, 0.55), F.P(u, 3.1, 0)];
      quad4(out, 'metal', ...(s > 0 ? q : q.reverse()), FRAME);
    }
    quad4(out, 'metal', F.P(u0, 3.1, 0.55), F.P(u1, 3.1, 0.55), F.P(u1, 3.1, 0), F.P(u0, 3.1, 0), FRAME);
    const n = Math.round((u1 - u0) / (detail.fine ? 1.6 : 4.8));
    for (let j = 0; j <= n; j++) {
      const u = lerp(u0 + 0.05, u1 - 0.05, j / n);
      quad4(out, 'metal', F.P(u - 0.05, 0.9, 0.6), F.P(u + 0.05, 0.9, 0.6), F.P(u + 0.05, 3.1, 0.6), F.P(u - 0.05, 3.1, 0.6), FRAME);
    }
    if (detail.fine) for (const y of [0.95, 2.45, 3.05]) quad4(out, 'metal', F.P(u0, y - 0.05, 0.64), F.P(u1, y - 0.05, 0.64), F.P(u1, y + 0.05, 0.64), F.P(u0, y + 0.05, 0.64), FRAME);
  }
  if (detail.far) return;
  // The entrance on the south side: a black canopy with the name in red letters, steps and doors.
  const F = wallFace([-3.892, 28.498], [26.432, 34.147]);
  const [a, b] = [3.6, 13.8];
  fbox(out, 'metal', F, a, b, 3.35, 4.65, 0, 3.4, BLACK, { bottom: true });
  fbox(out, 'metal', F, a + 0.4, b - 0.4, DEEP, 3.35, 0, 0.7, tint(BLACK, 0.8));
  for (let j = 0; j < 4; j++) {
    const u = a + 1.4 + j * 1.9;
    quad4(out, 'glass', F.P(u, 0.35, 0.76), F.P(u + 1.7, 0.35, 0.76), F.P(u + 1.7, 2.9, 0.76), F.P(u, 2.9, 0.76), BAY);
  }
  for (let j = 0; j < 5; j++) fbox(out, 'base', F, a, b, DEEP, 0.35 - j * 0.3, 0.7, 2.6 + j * 0.42, tint(CONCRETE, 1.06 - (j % 2) * 0.08));
  if (!detail.fine) return;
  const text = 'LA PYRAMIDE';
  const height = 0.86;
  const step = (b - a - 0.9) / text.length;
  [...text].forEach((letter, i) => {
    for (const [j, [x0, h0, x1, h1]] of (LETTERS[letter] ?? []).entries()) {
      const p = [a + 0.55 + i * step + x0 * step * 0.92, 3.57 + h0 * height];
      const q = [a + 0.55 + i * step + x1 * step * 0.92, 3.57 + h1 * height];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, ny] = [(-(q[1] - p[1]) / len) * 0.09, ((q[0] - p[0]) / len) * 0.09];
      const d = 3.44 + j * 0.01;
      quad4(out, 'metal', F.P(p[0] - nx, p[1] - ny, d), F.P(q[0] - nx, q[1] - ny, d), F.P(q[0] + nx, q[1] + ny, d), F.P(p[0] + nx, p[1] + ny, d), RED);
    }
  });
}

function pyramide(out, detail) {
  base(out, detail);
  body(out, detail);
  towers(out, detail);
}
const level = (detail, options) =>
  layered(outward((out) => pyramide(out, detail), { grade: -5, ...options }), { over: ['concrete', 'base', 'metal', 'glass'] });
export const buildMaster = level({ fine: true });
export const buildDistrict = level({}, { maxTriangles: 4000 });
export const buildSkyline = level({ far: true }, { maxTriangles: 1000 });
