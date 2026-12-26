/**
 * Kresge Auditorium at MIT: an eighth of a sphere on three points. The copper roof has standing seams
 * that run square to each edge up to three ridges, a pale edge beam, and dark glass walls set back
 * under the three arches.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { graph: 'metal_copper', slot: 'roof', roughness: 0.66, metallic: 0.14 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.18 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'auditorium curtain wall',
    slot: 'window',
    roughness: 0.2,
    metallic: 0.1,
  },
};
const COPPER = rgb('93b1a7');
const COPPER_SEAM = rgb('6f938a');
const FLASHING = rgb('a3a4a0');
// The skyline level has no copper texture: this is the tone the texture gives from afar.
const FAR_COPPER = rgb('70917f');
const EDGE = rgb('c2b9a8');
const SOFFIT = rgb('9d968a');
const BRICK = rgb('9a5f4c');
const GLASS = rgb('39444a');
const MULLION = rgb('a9aca8');
const DOOR = rgb('dedfdb');
const LAMP = rgb('33363a');
const STEEL = rgb('d5d2c6');

const TOP = 15.24; // published 50 ft
const FOOT = 0.7; // the three tips of the shell, on their steel hinges
const RADIUS = (TOP - FOOT) / (1 - 1 / Math.sqrt(3));
const CENTER = [0, FOOT - RADIUS / Math.sqrt(3), 0];
const GROUND = -0.47;
const SILL = 0.14;
const INSET = 0.75; // the glass stands this far behind the edge
const FASCIA = 0.42;

const lerp = (a, b, t) => a + (b - a) * t;
const tint = (c, m) => c.map((v) => v * m);
/** Point of the shell in the direction (a, b, c) of the sphere's three corners. */
function onShell([a, b, c], lift = 0) {
  const size = (RADIUS + lift) / Math.hypot(a, b, c);
  return [
    ((a - b) * size) / Math.sqrt(2),
    CENTER[1] + ((a + b + c) * size) / Math.sqrt(3),
    ((a + b - 2 * c) * size) / Math.sqrt(6),
  ];
}
// Side 0 faces the Kresge Oval. Each side runs from its first corner to its second.
const SIDES = [
  (p, q, r) => [q, p, r],
  (p, q, r) => [r, q, p],
  (p, q, r) => [p, r, q],
];
/** `turn` runs along an edge from 0 to 1; `climb` from the edge at 0 to the ridge at 1. */
function shellAt(side, turn, climb, lift = 0) {
  const angle = (turn * Math.PI) / 2;
  const [p, q] = [Math.cos(angle), Math.sin(angle)];
  const slope = Math.atan(Math.min(p, q)) * climb;
  return onShell(SIDES[side](p * Math.cos(slope), q * Math.cos(slope), Math.sin(slope)), lift);
}
/** The same, by distance in meters from the edge, never past the ridge. */
function shellBeside(side, turn, meters, lift = 0) {
  const angle = (turn * Math.PI) / 2;
  const reach = Math.atan(Math.min(Math.cos(angle), Math.sin(angle)));
  return shellAt(side, turn, reach ? Math.min(1, meters / RADIUS / reach) : 0, lift);
}
function edgeAt(side, turn) {
  const p = shellAt(side, turn, 0);
  const a = shellAt(side, Math.max(0, turn - 1e-3), 0);
  const b = shellAt(side, Math.min(1, turn + 1e-3), 0);
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  let n = [(b[2] - a[2]) / length, -(b[0] - a[0]) / length];
  if (n[0] * p[0] + n[1] * p[2] < 0) n = n.map((v) => -v);
  return { p, n };
}
const wallAt = (side, turn, off = 0) => {
  const { p, n } = edgeAt(side, turn);
  return [p[0] - n[0] * (INSET - off), p[1], p[2] - n[1] * (INSET - off)];
};
/** Where two neighboring glass walls meet behind a tip of the shell. */
const START = (() => {
  const tip = edgeAt(0, 0).p;
  let [low, high] = [0, 0.2];
  const before = (t) => {
    const w = wallAt(0, t);
    return Math.sign(w[0] * tip[2] - w[2] * tip[0]);
  };
  const outside = before(0);
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (before(middle) === outside) low = middle;
    else high = middle;
  }
  return high;
})();
const quad = (out, slot, points, color) => {
  const p = points.filter((a, i) => a.some((v, n) => Math.abs(v - points[(i + 1) % 4][n]) > 1e-4));
  if (p.length === 4) quad4(out, slot, ...p, color);
  else if (p.length === 3) fan(out, slot, p, color);
};
const steps = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

function roof(out, detail) {
  for (let side = 0; side < 3; side++) {
    const turns = steps(detail.turns);
    const climbs = steps(detail.climbs);
    for (let i = 0; i + 1 < turns.length; i++)
      for (let k = 0; k + 1 < climbs.length; k++) {
        const c = tint(detail.plain ? FAR_COPPER : COPPER, i % 2 ? 1 : 0.965);
        quad(out, 'shell', [shellAt(side, turns[i], climbs[k]), shellAt(side, turns[i + 1], climbs[k]), shellAt(side, turns[i + 1], climbs[k + 1]), shellAt(side, turns[i], climbs[k + 1])], c);
      }
    if (!detail.border) continue;
    // Gray flashing along the edge, widest at the tips.
    for (let i = 0; i + 1 < turns.length; i++) {
      const strip = (t, m) => shellBeside(side, t, m, 0.05);
      const wide = (t) => 0.75 + 0.75 * Math.abs(2 * t - 1) ** 3;
      quad(out, 'shell', [strip(turns[i], 0), strip(turns[i + 1], 0), strip(turns[i + 1], wide(turns[i + 1])), strip(turns[i], wide(turns[i]))], detail.plain ? tint(FLASHING, 0.62) : FLASHING);
    }
    if (!detail.seams) continue;
    const half = 0.035 / RADIUS / (Math.PI / 2);
    for (let i = 1; i < detail.seams; i++) {
      const t = i / detail.seams;
      const parts = Math.max(1, Math.round(detail.seamParts * Math.min(1, 2.2 * Math.min(t, 1 - t) + 0.15)));
      const from = (0.75 + 0.75 * Math.abs(2 * t - 1) ** 3) / RADIUS / Math.atan(Math.min(Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)));
      if (from >= 0.97) continue;
      for (let k = 0; k < parts; k++) {
        const [c0, c1] = [lerp(from, 1, k / parts), lerp(from, 1, (k + 1) / parts)];
        quad(out, 'shell', [shellAt(side, t - half, c0, 0.06), shellAt(side, t + half, c0, 0.06), shellAt(side, t + half, c1, 0.06), shellAt(side, t - half, c1, 0.06)], COPPER_SEAM);
      }
    }
    // The ridge from this side's first corner to the crown.
    const ridge = (s, w) => {
      const p = onShell(SIDES[side](1, s, s), 0.09);
      const corner = edgeAt(side, 0).p;
      const span = Math.hypot(corner[0], corner[2]);
      return [p[0] - (corner[2] / span) * w, p[1], p[2] + (corner[0] / span) * w];
    };
    const marks = steps(detail.seams ? 14 : 8).map((t) => Math.tan(Math.atan(1) * lerp(0.05, 1, t)));
    for (let k = 0; k + 1 < marks.length; k++) quad(out, 'shell', [ridge(marks[k], -0.12), ridge(marks[k + 1], -0.12), ridge(marks[k + 1], 0.12), ridge(marks[k], 0.12)], tint(COPPER, 0.9));
  }
  if (!detail.seams) return;
  // The small vent low on the front of the roof.
  const [x, y, z] = shellBeside(0, 0.5, 2.6);
  block(out, 'trim', [x - 0.45, y - 0.3, z - 0.3], [x + 0.45, y + 0.35, z + 0.3], LAMP);
}

function block(out, slot, a, b, color) {
  const c = (i, j, k) => [i ? b[0] : a[0], j ? b[1] : a[1], k ? b[2] : a[2]];
  quad(out, slot, [c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)], color);
  quad(out, slot, [c(1, 0, 0), c(0, 0, 0), c(0, 1, 0), c(1, 1, 0)], color);
  quad(out, slot, [c(1, 0, 1), c(1, 0, 0), c(1, 1, 0), c(1, 1, 1)], color);
  quad(out, slot, [c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0)], color);
  quad(out, slot, [c(0, 1, 1), c(1, 1, 1), c(1, 1, 0), c(0, 1, 0)], color);
}

function wall(out, side, detail) {
  // Edge beam and soffit.
  const rim = steps(detail.turns);
  for (let i = 0; i + 1 < rim.length; i++) {
    const at = (t) => {
      const { p, n } = edgeAt(side, t);
      return [p, [p[0] - n[0] * 0.12, p[1] - FASCIA, p[2] - n[1] * 0.12]];
    };
    const [[a, c], [b, d]] = [at(rim[i]), at(rim[i + 1])];
    quad(out, 'concrete', [c, d, b, a], EDGE);
    if (rim[i + 1] <= START || rim[i] >= 1 - START) continue;
    const clip = (t) => Math.max(START, Math.min(1 - START, t));
    const inner = (t) => {
      const w = wallAt(side, clip(t), -0.1);
      return [w[0], w[1] - FASCIA + 0.02, w[2]];
    };
    quad(out, 'concrete', [d, c, inner(rim[i]), inner(rim[i + 1])], SOFFIT);
  }
  const height = (t) => shellAt(side, t, 0)[1] - FASCIA + 0.02;
  const n = detail.bays;
  const turn = (i) => lerp(START, 1 - START, i / n);
  const spot = (t, y, off = 0) => {
    const w = wallAt(side, t, off);
    return [w[0], y, w[2]];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [turn(i), turn(i + 1)];
    quad(out, 'brick', [spot(a, GROUND, 0.12), spot(b, GROUND, 0.12), spot(b, SILL, 0.12), spot(a, SILL, 0.12)], BRICK);
    if (detail.rows) quad(out, 'brick', [spot(a, SILL, 0.12), spot(b, SILL, 0.12), spot(b, SILL), spot(a, SILL)], BRICK);
    quad(out, 'glass', [spot(a, SILL), spot(b, SILL), spot(b, Math.max(SILL + 0.02, height(b))), spot(a, Math.max(SILL + 0.02, height(a)))], tint(GLASS, i % 2 ? 1 : 0.94));
  }
  if (!detail.rows) return;
  // Bars every bay and every story of glass, as fine light lines.
  const bars = detail.bars;
  for (let i = 1; i < bars; i++) {
    const t = lerp(START, 1 - START, i / bars);
    if (height(t) < SILL + 0.25) continue;
    const w = detail.barWidth / RADIUS / (Math.PI / 2);
    quad(out, 'trim', [spot(t - w, SILL, 0.06), spot(t + w, SILL, 0.06), spot(t + w, height(t + w), 0.06), spot(t - w, height(t - w), 0.06)], MULLION);
  }
  for (let row = 1; row <= detail.rows; row++) {
    const y = SILL + row * detail.rowHeight;
    for (let i = 0; i < n; i++) {
      const [a, b] = [turn(i), turn(i + 1)];
      if (Math.min(height(a), height(b)) < y + 0.1) continue;
      const h = detail.barWidth * 0.8;
      quad(out, 'trim', [spot(a, y - h, 0.06), spot(b, y - h, 0.06), spot(b, y + h, 0.06), spot(a, y + h, 0.06)], MULLION);
    }
  }
  if (!detail.fine) return;
  // Black floodlights hang in pairs under the edge.
  for (let i = 1; i < 14; i++)
    for (const o of [-0.004, 0.004]) {
      const t = i / 14 + o;
      const { p, n: out2 } = edgeAt(side, t);
      if (p[1] < 2.2) continue;
      const [x, z] = [p[0] - out2[0] * 0.38, p[2] - out2[1] * 0.38];
      const y = p[1] - FASCIA - 0.12;
      const ring = (r, h) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => [x + u, h, z + v]);
      const [low, high] = [ring(0.2, y - 0.62), ring(0.11, y + 0.1)];
      for (let k = 0; k < 4; k++) quad(out, 'trim', [low[k], low[(k + 1) % 4], high[(k + 1) % 4], high[k]], LAMP);
      quad(out, 'trim', [...low].reverse(), LAMP);
    }
}

/** The two entrances toward the oval: white double doors in pairs under a deep lintel. */
function doors(out) {
  for (const target of [-15.1, 15.1]) {
    let [low, high] = [START, 1 - START];
    for (let i = 0; i < 40; i++) {
      const middle = (low + high) / 2;
      if (wallAt(0, middle)[0] < target) low = middle;
      else high = middle;
    }
    const [a, b] = [wallAt(0, low - 0.004, 0.14), wallAt(0, low + 0.004, 0.14)];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [ux, uz] = [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
    const [cx, , cz] = wallAt(0, low, 0.14);
    const at = (u, y, off = 0) => [cx + ux * u + (off * cx) / 22, y, cz + uz * u + (off * cz) / 22];
    const panel = (slot, u0, u1, y0, y1, off, color) => quad(out, slot, [at(u0, y0, off), at(u1, y0, off), at(u1, y1, off), at(u0, y1, off)], color);
    panel('trim', -1.65, 1.65, SILL - 0.06, 2.75, 0, DOOR);
    for (const u of [-1.65, 1.65]) quad(out, 'trim', [at(u, SILL - 0.06, -0.3), at(u, SILL - 0.06), at(u, 2.75), at(u, 2.75, -0.3)], DOOR);
    quad(out, 'trim', [at(-1.65, 2.75, -0.3), at(1.65, 2.75, -0.3), at(1.65, 2.75), at(-1.65, 2.75)], DOOR);
    for (const u of [-1.58, -0.78, 0.06, 0.86]) {
      panel('glass', u, u + 0.72, SILL + 0.1, 1.18, 0.05, GLASS);
      panel('glass', u, u + 0.72, 1.28, 2.4, 0.05, GLASS);
    }
  }
}

/** The pale steel hinge and its footing under each tip. */
function hinge(out, side, detail) {
  const { p } = edgeAt(side, 0);
  const reach = Math.hypot(p[0], p[2]);
  const [dx, dz] = [p[0] / reach, p[2] / reach];
  const at = (r, w, y) => [p[0] + dx * r - dz * w, y, p[2] + dz * r + dx * w];
  const ring = (r0, r1, w0, w1, y) => [at(r0, -w0, y), at(r0, w0, y), at(r1, w1, y), at(r1, -w1, y)];
  const rings = [ring(-1.1, 1.05, 0.5, 0.62, GROUND), ring(-1.0, 0.75, 0.5, 0.6, 0.16), ring(-0.75, -0.05, 0.42, 0.4, 0.62)];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < 4; i++) quad(out, 'concrete', [rings[j - 1][i], rings[j - 1][(i + 1) % 4], rings[j][(i + 1) % 4], rings[j][i]], STEEL);
  if (detail.fine) fan(out, 'concrete', rings[2], STEEL);
}

function kresge(out, detail) {
  roof(out, detail);
  for (let side = 0; side < 3; side++) {
    wall(out, side, detail);
    hinge(out, side, detail);
  }
  if (detail.fine) doors(out);
}
const MASTER = { turns: 40, climbs: 9, border: true, seams: 72, seamParts: 8, bays: 32, bars: 60, barWidth: 0.03, rows: 5, rowHeight: 1.42, fine: true };
const DISTRICT = { turns: 20, climbs: 5, border: true, bays: 16, bars: 30, barWidth: 0.05, rows: 5, rowHeight: 1.42 };
const SKYLINE = { turns: 8, climbs: 3, border: true, bays: 8, plain: true };
const level = (detail, options) =>
  layered(outward((out) => kresge(out, detail), options), { over: ['shell', 'trim', 'glass', 'concrete'] });
export const buildMaster = level(MASTER);
export const buildDistrict = level(DISTRICT, { maxTriangles: 4000 });
export const buildSkyline = level(SKYLINE, { maxTriangles: 1000 });
