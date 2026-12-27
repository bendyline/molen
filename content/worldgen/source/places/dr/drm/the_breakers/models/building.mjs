/**
 * The Breakers, Newport: Richard Morris Hunt's Italian palazzo of 1895 for Cornelius Vanderbilt II, in buff
 * Indiana limestone under red tile. Two pavilions stand either side of a double loggia on the ocean front,
 * a round room with a pergola fills the middle of the garden side, arcaded porches fill the corners, and a
 * carriage porch stands before the drive.
 *
 * Frame (footprint.json): +Z faces the ocean lawn (south-east), -Z the drive, -X the garden with the round
 * room. The house is drawn about C, the middle of its mapped front; heights come from square-on photographs
 * scaled by that front of 48.9 m, and the lay of the rooms from Hunt's plan of February 1893. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const pick = (detail, ...values) => values[detail];

/** A flat rectangle on a wall, d meters in front of it. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An opening's outline from its left foot over the head to its right foot, as [u, y]. `rise` is the
 * height of the curved head: half the width for a round arch, less for a segmental one, 0 for none. */
function outline({ u, half, low, high, rise = 0 }, steps) {
  if (rise <= 0) return [[u - half, low], [u - half, high], [u + half, high], [u + half, low]];
  const spring = high - rise;
  const R = (half * half + rise * rise) / (2 * rise);
  const open = Math.atan2(half, R - rise);
  const head = [];
  for (let i = 0; i <= steps * 2; i++) {
    const a = -open + (i / (steps * 2)) * 2 * open;
    head.push([u + R * Math.sin(a), spring + rise - R + R * Math.cos(a)]);
  }
  head[0] = [u - half, spring];
  head[steps * 2] = [u + half, spring];
  return spring - low < 1e-3 ? head : [[u - half, low], ...head, [u + half, low]];
}

/** An outline filled in: glass, a door, louvres. */
const pane = (out, slot, F, points, d, color) =>
  fan(out, slot, points.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The sides of an opening between two outlines: front at dA, back at dB, seen from inside it. */
function reveal(out, slot, F, a, b, dA, dB, color, closed = false) {
  const n = a.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** A wall u0..u1, y0..y1 with openings cut through it (ordered along u, none above another), each
 * with its sides and a pane `depth` behind the wall. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, color, { d = 0, steps = 4, depth = 0.25, glass = 'glass', tint, sides = slot, sideColor = color } = {}) {
  let at = u0;
  for (const hole of holes) {
    const o = outline(hole, steps);
    const left = hole.u - hole.half,
      right = hole.u + hole.half;
    if (left > at + 0.002) flat(out, slot, F, at, left, y0, y1, d, color);
    if (hole.low > y0 + 0.002) flat(out, slot, F, left, right, y0, hole.low, d, color);
    for (let i = 0; i + 1 < o.length; i++) {
      if (o[i + 1][0] - o[i][0] < 1e-4) continue; // a jamb
      if (y1 - Math.max(o[i][1], o[i + 1][1]) < 0.002 && Math.abs(o[i][1] - o[i + 1][1]) < 0.002) continue;
      quad4(out, slot, F.P(...o[i], d), F.P(...o[i + 1], d), F.P(o[i + 1][0], y1, d), F.P(o[i][0], y1, d), color);
    }
    const back = d - (hole.depth ?? depth);
    const inner = hole.inner ? outline({ ...hole, ...hole.inner }, steps) : o;
    if (!hole.bare) reveal(out, sides, F, o, inner, d, back, sideColor, true);
    if (!hole.open) pane(out, hole.slot ?? glass, F, inner, back, hole.tint ?? tint);
    at = right;
  }
  if (u1 > at + 0.002) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** The same wall at any level: cut through nearby, panes laid on a plain wall from farther off. */
function punched(out, slot, F, span, heights, holes, color, detail, options = {}) {
  const { d = 0, steps = pick(detail, 2, 2, 3, 6), glass = 'glass', tint, proud = pick(detail, 0.14, 0.1, 0.05, 0.05), plain = false } = options;
  if (detail >= 2 && !plain) return pierced(out, slot, F, span, heights, holes, color, { ...options, steps });
  flat(out, slot, F, span[0], span[1], heights[0], heights[1], d, color);
  for (const hole of holes) pane(out, hole.slot ?? glass, F, outline(hole, steps), d + proud, hole.tint ?? tint);
}

/** A raised border round an opening: its face, its outer edge and its inner edge back to the wall. */
function surround(out, slot, F, hole, width, proud, color, detail, { d = 0, steps = pick(detail, 2, 2, 3, 6), sill = 0 } = {}) {
  const wide = { ...hole, half: hole.half + width, high: hole.high + width, rise: hole.rise ? hole.rise + width * (hole.rise / hole.half) : 0 };
  const o = outline(hole, steps),
    w = outline(wide, steps);
  if (detail < 2) return pane(out, slot, F, w, d + proud * 0.5, color);
  for (let i = 0; i + 1 < o.length; i++)
    quad4(out, slot, F.P(...o[i], d + proud), F.P(...o[i + 1], d + proud), F.P(...w[i + 1], d + proud), F.P(...w[i], d + proud), color);
  if (detail === 3) {
    reveal(out, slot, F, o, o, d + proud, d, color);
    reveal(out, slot, F, w, w, d, d + proud, color);
  }
  if (sill > 0) fbox(out, slot, F, wide.u - wide.half - 0.05, wide.u + wide.half + 0.05, hole.low - sill, hole.low, d, d + proud + 0.08, color, { bottom: detail === 3 });
}

/** Glazing bars laid just before a pane: `cols` by `rows` lights, following a curved head. */
function sash(out, slot, F, hole, cols, rows, d, width, color) {
  const { u, half, low, high, rise = 0 } = hole;
  const spring = high - rise;
  const R = rise > 0 ? (half * half + rise * rise) / (2 * rise) : 0;
  const top = (x) => (rise > 0 ? high - R + Math.sqrt(Math.max(0, R * R - x * x)) : high);
  for (let i = 1; i < cols; i++) {
    const x = -half + (2 * half * i) / cols;
    flat(out, slot, F, u + x - width / 2, u + x + width / 2, low, top(Math.abs(x) + width / 2), d, color);
  }
  const bars = rise > 0 ? rows : rows - 1;
  for (let i = 1; i <= bars; i++) {
    const y = low + ((spring - low) * i) / rows;
    flat(out, slot, F, u - half, u + half, y - width / 2, y + width / 2, d + 0.01, color);
  }
}

/** An outward ring moved `d` meters out along its corners' miters. */
function offsetRing(ring, d) {
  const n = ring.length;
  const normal = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return ring.map((p, i) => {
    const a = normal(ring[(i + n - 1) % n], p),
      b = normal(p, ring[(i + 1) % n]);
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A profile of [out, up] points carried round a closed plan: cornices, plinths, parapets, or a whole
 * stepped solid, closed on top when `cap` is set. */
function sweep(out, slot, plan, profile, color, { cap = false, capSlot = slot, capColor = color } = {}) {
  const ring = outwardRing(plan);
  const rings = profile.map(([d]) => (d === 0 ? ring : offsetRing(ring, d)));
  for (let j = 0; j + 1 < profile.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const [a, b, c, e] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      quad4(out, slot, [a[0], profile[j][1], a[1]], [b[0], profile[j][1], b[1]], [c[0], profile[j + 1][1], c[1]], [e[0], profile[j + 1][1], e[1]], color);
    }
  if (cap) {
    const y = profile.at(-1)[1];
    if (!out.addCap(capSlot, 'palette:#ffffff', rings.at(-1), [], () => y, [0, 1, 0], (p) => p, capColor)) throw new Error('sweep: cap failed');
  }
}

/** The four corners of a rectangle in plan. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The four walls of a rectangle in plan: front (+Z), right (+X), back, left, each u = 0 at its left end. */
const sides = (x0, z0, x1, z1) => [
  wallFace([x0, z1], [x1, z1]),
  wallFace([x1, z1], [x1, z0]),
  wallFace([x1, z0], [x0, z0]),
  wallFace([x0, z0], [x0, z1]),
];

/** A hipped roof over a rectangle, eaves at y, ridge at top along the longer side; `flatTop` cuts it off there. */
function hip(out, slot, [x0, z0, x1, z1], y, top, color, { run, deck = slot, deckColor = color } = {}) {
  const w = x1 - x0,
    l = z1 - z0;
  const k = run ?? Math.min(w, l) / 2;
  const a = [x0, y, z0],
    b = [x1, y, z0],
    c = [x1, y, z1],
    d = [x0, y, z1];
  const A = [x0 + k, top, z0 + k],
    B = [x1 - k, top, z0 + k],
    C = [x1 - k, top, z1 - k],
    D = [x0 + k, top, z1 - k];
  const face = (p, q, r, s) => {
    if (Math.hypot(r[0] - s[0], r[2] - s[2]) < 1e-3) tri(out, slot, p, q, r, color);
    else quad4(out, slot, p, q, r, s, color);
  };
  face(d, c, C, D);
  face(c, b, B, C);
  face(b, a, A, B);
  face(a, d, D, A);
  if (w > 2 * k + 1e-3 && l > 2 * k + 1e-3) quad4(out, deck, D, C, B, A, deckColor);
}

/** Small blocks under a cornice along one wall. */
function dentils(out, slot, F, u0, u1, y, Y, d, D, pitch, width, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, slot, F, u - width / 2, u + width / 2, y, Y, d, D, color, { bottom: true });
  }
}

/** A balustrade on a wall line: rails and balusters up close, a rail over a pale strip from afar. */
function balustrade(out, slot, F, u0, u1, y, Y, d, detail, color, { thick = 0.3, pitch = 0.45, width = 0.18, shade = color } = {}) {
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, u0, u1, y, y + h * 0.16, d - thick, d, color);
  fbox(out, slot, F, u0, u1, Y - h * 0.16, Y, d - thick, d, color, { bottom: true });
  if (detail === 2) pitch *= 2;
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  const w = detail === 2 ? width * 1.7 : width;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const a = y + h * 0.16,
      b = Y - h * 0.16;
    if (detail === 3) fbox(out, slot, F, u - w / 2, u + w / 2, a, b, d - thick / 2 - w / 2, d - thick / 2 + w / 2, shade);
    else {
      flat(out, slot, F, u - w / 2, u + w / 2, a, b, d - thick / 2, shade);
      quad4(out, slot, F.P(u + w / 2, a, d - thick / 2 - 0.01), F.P(u - w / 2, a, d - thick / 2 - 0.01), F.P(u - w / 2, b, d - thick / 2 - 0.01), F.P(u + w / 2, b, d - thick / 2 - 0.01), shade);
    }
  }
}

/** A round column with base and capital. */
function column(out, slot, x, z, r, y, Y, detail, color, { sides: n = pick(detail, 4, 6, 10, 18), taper = 0.85, cap = r * 1.25 } = {}) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r * taper, r * taper]], n, color, { capTop: false, rotation: Math.PI / n });
  lathe(out, slot, [x, z], [
    [y, r * 1.3, r * 1.3],
    [y + r * 0.35, r * 1.3, r * 1.3],
    [y + r * 0.6, r, r],
    [Y - r * 1.5, r * taper, r * taper],
    [Y - r * 0.6, cap, cap],
    [Y, cap * 1.06, cap * 1.06],
  ], n, color, { rotation: Math.PI / n });
}

/** A turned stone urn or ball finial. */
function urn(out, slot, x, y, z, h, detail, color) {
  const r = h * 0.24;
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r * 0.8, r * 0.8], [y + h * 0.55, r, r], [y + h, 0, 0]], 4, color, { rotation: Math.PI / 4 });
  lathe(out, slot, [x, z], [
    [y, r * 0.8, r * 0.8],
    [y + h * 0.12, r * 0.45, r * 0.45],
    [y + h * 0.3, r * 0.6, r * 0.6],
    [y + h * 0.55, r, r],
    [y + h * 0.68, r * 0.5, r * 0.5],
    [y + h, 0, 0],
  ], pick(detail, 4, 4, 5, 8), color);
}

/** A chimney stack with its cap. */
function chimney(out, slot, x0, z0, x1, z1, y, Y, color, detail, { trim = slot, trimColor = color } = {}) {
  sweep(out, slot, rect(x0, z0, x1, z1), [[0, y], [0, Y]], color, { cap: true });
  if (detail >= 2) sweep(out, trim, rect(x0, z0, x1, z1), [[0.02, Y - 0.45], [0.12, Y - 0.35], [0.12, Y - 0.1], [0, Y - 0.05]], trimColor);
}

/** A raw level wrapped for the World: outward faces, then no two materials on one plane. */
const grown = (draw, maxTriangles, over, options = {}) =>
  layered(outward(draw, { maxTriangles, ...options }), { over });

/** A raised moulding over a round arch: centre [u, y], from radius r to R. */
function archivolt(out, slot, F, u, y, r, R, proud, color, detail, { d = 0 } = {}) {
  const n = pick(detail, 4, 6, 8, 14);
  const at = (i, q) => [u + q * Math.cos((i / n) * Math.PI), y + q * Math.sin((i / n) * Math.PI)];
  for (let i = 0; i < n; i++) {
    quad4(out, slot, F.P(...at(i, r), d + proud), F.P(...at(i, R), d + proud), F.P(...at(i + 1, R), d + proud), F.P(...at(i + 1, r), d + proud), color);
    if (detail < 3) continue;
    quad4(out, slot, F.P(...at(i, R), d + proud), F.P(...at(i, R), d), F.P(...at(i + 1, R), d), F.P(...at(i + 1, R), d + proud), color);
    quad4(out, slot, F.P(...at(i + 1, r), d + proud), F.P(...at(i + 1, r), d), F.P(...at(i, r), d), F.P(...at(i, r), d + proud), color);
  }
}

/** A flat round plate on a wall. */
function disc(out, slot, F, u, y, r, d, n, color) {
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
}

/** A free-standing wall `t` thick with openings right through it; from afar a plain wall with dark openings. */
function openWall(out, slot, F, [u0, u1], [y0, y1], holes, t, color, detail, { steps = pick(detail, 2, 2, 3, 6), dark = color, darkSlot = 'glass' } = {}) {
  if (detail < 2) return punched(out, slot, F, [u0, u1], [y0, y1], holes, color, detail, { tint: dark, glass: darkSlot });
  pierced(out, slot, F, [u0, u1], [y0, y1], holes.map((h) => ({ ...h, open: true, depth: t })), color, { steps });
  const B = { P: (u, y, d = 0) => F.P(-u, y, -t - d) };
  pierced(out, slot, B, [-u1, -u0], [y0, y1], holes.map((h) => ({ ...h, u: -h.u, open: true, bare: true })).reverse(), color, { steps });
}


const STONE = rgb('d8cbb4'),
  PALE = rgb('e3d8c4'),
  BAND = rgb('cbbda4'),
  CARVED = rgb('b9aa90'),
  SHADE = rgb('a39680'),
  ROOM = rgb('b8a98d'),
  RED = rgb('987463'),
  DECK = rgb('8a8d8c'),
  TIMBER = rgb('6e655a'),
  BROWN = rgb('b49a80'),
  PAVING = rgb('c2bcb0'),
  DARK = rgb('2f3438'),
  GLASS = rgb('4a5a66'),
  FRAME = rgb('2b2d2c'),
  HEDGE = rgb('4c6238');

const C = 13.85; // the axis of the ocean front
const G = 1.4; // ground floor above the lawn
const Y1 = 8.2; // top of the first cornice
const Y2 = 13.55; // top of the second
const Y3 = 17.4; // sill band of the attic
const EAVE = 19.35;
const TOP = 23.3;
const OVER_EAVE = 1.15;
const at = (ring) => ring.map(([x, z]) => [x + C, z]);

// The walls above the first cornice; the loggia's back wall stands well behind its front.
const HEAD = [[-20, 14.5], [-8, 14.5]];
const TAIL = [[8, 14.5], [20, 14.5], [20, 6.2], [30.15, 6.2], [30.15, -11.2], [20, -11.2], [20, -24.4], [8.35, -24.4], [8.35, -26.2], [-8.35, -26.2], [-8.35, -24.4], [-20, -24.4], [-20, -14.4], [-24.45, -14.4], [-24.45, 3.5], [-20, 3.5]];
const UPPER = at([...HEAD, [-8, 4.9], [8, 4.9], ...TAIL]);
const MIDDLE = at([...HEAD, [-8, 13.5], [8, 13.5], ...TAIL]);
const LOWER = at([
  [-23.9, 13.5], [-20, 13.5], [-20, 14.5], [-8, 14.5], [-8, 13.5], [8, 13.5], [8, 14.5], [20, 14.5], [20, 13.5], [24.45, 13.5], [24.45, 6.2], [30.15, 6.2],
  [30.15, -11.2], [24.45, -11.2], [24.45, -24.4], [8.35, -24.4], [8.35, -26.2], [-8.35, -26.2], [-8.35, -24.4], [-23.9, -24.4], [-23.9, -14.4], [-24.45, -14.4], [-24.45, 3.5], [-23.9, 3.5],
]);
const wall = (x0, z0, x1, z1) => wallFace([x0 + C, z0], [x1 + C, z1]);

/** A row of sash windows: panes, raised border, and on the closest level a hood and the meeting rail. */
function row(out, F, span, [y, Y], centres, { half, low, high, rise = 0, hood = true, trim = true, sill = 0.15 }, detail, d = 0) {
  if (detail === 0) centres = centres.length > 3 ? centres.filter((_, i) => i % 2 === 0) : centres.length === 2 ? [] : centres;
  const holes = centres.map((u) => ({ u, half: detail ? half : half * 1.3, low, high, rise }));
  punched(out, 'stone', F, span, [y, Y], holes, STONE, detail, { d, tint: GLASS, depth: 0.3 });
  if (detail < 2) return;
  for (const hole of holes) {
    if (trim) surround(out, 'stone', F, hole, 0.2, 0.07, PALE, detail, { d, sill: detail === 3 ? sill : 0 });
    if (detail < 3) continue;
    sash(out, 'metal', F, hole, 1, 2, d - 0.27, 0.09, FRAME);
    if (hood && !rise) fbox(out, 'stone', F, hole.u - half - 0.32, hole.u + half + 0.32, high + 0.42, high + 0.56, d, d + 0.24, PALE, { bottom: true });
  }
}

/** Quoins: long and short blocks up the two sides of a corner, each side drawn with its own wall. */
function quoins(out, F, u0, u1, y, Y, detail, d = 0) {
  if (detail < 3) return;
  const n = Math.max(2, Math.round((Y - y) / 0.52));
  const h = (Y - y) / n;
  for (const [u, s] of [[u0, 1], [u1, -1]])
    for (let i = 0; i < n; i++) {
      const w = i % 2 ? 0.75 : 1.15;
      const a = Math.min(u, u + s * w),
        b = Math.max(u, u + s * w);
      fbox(out, 'stone', F, a, b, y + i * h + 0.05, y + (i + 1) * h, d, d + 0.05, STONE);
    }
}

/** Flat pilasters with base and capital. */
function pilasters(out, F, centres, w, y, Y, detail, d = 0) {
  if (detail === 0) return;
  for (const u of centres) {
    if (detail === 1) {
      flat(out, 'stone', F, u - w / 2, u + w / 2, y, Y, d + 0.1, PALE);
      continue;
    }
    fbox(out, 'stone', F, u - w / 2, u + w / 2, y, Y, d, d + 0.14, PALE);
    if (detail < 3) continue;
    fbox(out, 'stone', F, u - w / 2 - 0.07, u + w / 2 + 0.07, y, y + 0.32, d, d + 0.22, PALE);
    fbox(out, 'stone', F, u - w / 2 - 0.09, u + w / 2 + 0.09, Y - 0.42, Y, d, d + 0.24, BAND, { bottom: true });
  }
}

/** The attic under the eaves: small windows between the brackets. */
function attic(out, F, L, centres, detail) {
  if (detail === 0) return flat(out, 'stone', F, 0, L, Y3, EAVE - 0.25, 0, STONE);
  row(out, F, [0, L], [Y3, EAVE - 0.25], centres, { half: 0.48, low: 17.75, high: 18.35, trim: false }, detail);
}

/** One of the four pavilion fronts: a three-part order on two storeys, a balcony and the attic. */
function pavilion(out, F, L, uc, detail) {
  const c = [uc - 2.65, uc, uc + 2.65];
  const small = { half: 0.5, low: 2.3, high: 4.4 };
  const ground = [{ u: c[0], ...small }, { u: uc, half: 1.02, low: G, high: 6.1, rise: 1.02 }, { u: c[2], ...small }];
  punched(out, 'stone', F, [0, L], [detail ? G : -1.2, Y1 - 0.3], ground, STONE, detail, { tint: GLASS, depth: 0.45 });
  const second = [{ u: c[0], half: 0.5, low: 9.3, high: 11.1 }, { u: uc, half: 0.85, low: 8.9, high: 12.1, rise: 0.85 }, { u: c[2], half: 0.5, low: 9.3, high: 11.1 }];
  punched(out, 'stone', F, [0, L], [Y1 - 0.3, Y2 - 0.3], second, STONE, detail, { tint: GLASS, depth: 0.4 });
  row(out, F, [0, L], [Y2 - 0.3, Y3], c, { half: 0.5, low: 14.55, high: 16.35 }, detail);
  attic(out, F, L, c, detail);
  const orders = [uc - 3.7, uc - 1.68, uc + 1.68, uc + 3.7];
  pilasters(out, F, orders, 0.5, G + 0.1, 6.95, detail);
  pilasters(out, F, orders, 0.45, 8.3, 12.7, detail);
  if (detail > 0) balustrade(out, 'stone', F, uc - 4.05, uc + 4.05, Y2 - 0.02, 14.75, 0.45, detail, PALE, { shade: BAND });
  if (detail < 2) return;
  for (const [holes, d] of [[ground, 0.4], [second, 0.35]]) {
    const arch = holes[1];
    archivolt(out, 'stone', F, uc, arch.high - arch.rise, arch.half, arch.half + 0.28, 0.1, PALE, detail);
    for (const h of [holes[0], holes[2]]) surround(out, 'stone', F, h, 0.18, 0.07, PALE, detail, { sill: detail === 3 ? 0.15 : 0 });
    if (detail < 3) continue;
    sash(out, 'metal', F, arch, 2, 2, -d, 0.12, FRAME);
    for (const h of [holes[0], holes[2]]) sash(out, 'metal', F, h, 1, 2, -d, 0.09, FRAME);
  }
  for (const u of [c[0], c[2]]) {
    disc(out, 'stone', F, u, 5.75, 0.55, 0.08, detail === 3 ? 14 : 8, BAND);
    if (detail === 3) disc(out, 'stone', F, u, 5.75, 0.36, 0.11, 12, CARVED);
    flat(out, 'stone', F, u - 0.55, u + 0.55, 11.6, 12.15, 0.06, CARVED);
  }
  if (detail === 3) balustrade(out, 'stone', F, uc - 1.0, uc + 1.0, 8.25, 9.0, 0.12, detail, PALE, { shade: BAND, thick: 0.12, width: 0.12, pitch: 0.3 });
  quoins(out, F, 0, L, G, 6.95, detail);
  quoins(out, F, 0, L, 8.3, 12.7, detail);
  quoins(out, F, 0, L, 13.6, 17.2, detail);
}

/** The walls that rise over the porches, and the plainer sides: three windows to a floor. */
function plainWall(out, F, L, n, detail, { ground = false, corners = true } = {}) {
  const c = Array.from({ length: n }, (_, i) => L * ((i + 0.5) / n));
  if (ground) row(out, F, [0, L], [detail ? G : -1.2, Y1 - 0.3], c, { half: 0.55, low: 2.5, high: 4.9 }, detail);
  row(out, F, [0, L], [Y1 - 0.3, Y2 - 0.3], c, { half: 0.52, low: 9.1, high: 11.1 }, detail);
  row(out, F, [0, L], [Y2 - 0.3, Y3], c, { half: 0.5, low: 14.5, high: 16.3 }, detail);
  attic(out, F, L, c, detail);
  if (!corners) return;
  if (ground) quoins(out, F, 0, L, G, 6.95, detail);
  quoins(out, F, 0, L, 8.3, 12.7, detail);
  quoins(out, F, 0, L, 13.6, 17.2, detail);
}

/** An oval window in its wreath. */
function oval(out, F, u, y, detail) {
  const n = pick(detail, 4, 8, 10, 18);
  const ring = (a, b, d) => Array.from({ length: n }, (_, i) => F.P(u + a * Math.cos((i / n) * 2 * Math.PI), y + b * Math.sin((i / n) * 2 * Math.PI), d));
  if (detail >= 2) fan(out, 'stone', ring(1.05, 0.8, 0.08), CARVED);
  fan(out, 'glass', ring(0.78, 0.55, 0.12), GLASS);
}

/** The dining room end: three double-light windows, three ovals, three pairs of sashes. */
function dining(out, detail) {
  const F = wall(30.15, 6.2, 30.15, -11.2);
  const L = F.length;
  const c = [L / 2 - 4.9, L / 2, L / 2 + 4.9];
  const arches = { half: 1.35, low: 2.4, high: 6.2, rise: 1.35 };
  punched(out, 'stone', F, [0, L], [detail ? G : -1.2, Y1 - 0.3], c.map((u) => ({ u, ...arches })), STONE, detail, { tint: GLASS, depth: 0.45 });
  flat(out, 'stone', F, 0, L, Y1 - 0.3, Y2 - 0.3, 0, STONE);
  for (const u of c) oval(out, F, u, 10.6, detail);
  const pairs = c.flatMap((u) => [u - 0.68, u + 0.68]);
  row(out, F, [0, L], [Y2 - 0.3, Y3], detail ? pairs : c, { half: detail ? 0.5 : 1.1, low: 14.5, high: 16.3 }, detail);
  attic(out, F, L, pairs, detail);
  quoins(out, F, 0, L, G, 6.95, detail);
  quoins(out, F, 0, L, 8.3, 12.7, detail);
  quoins(out, F, 0, L, 13.6, 17.2, detail);
  if (detail < 2) return;
  for (const u of c) {
    archivolt(out, 'stone', F, u, 4.85, 1.35, 1.65, 0.1, PALE, detail);
    fbox(out, 'stone', F, u - 0.11, u + 0.11, 2.4, 5.0, -0.42, -0.1, PALE);
    for (const s of [-0.64, 0.64]) pane(out, 'stone', F, [[u + s - 0.7, 4.85], [u + s - 0.55, 5.3], [u + s, 5.52], [u + s + 0.55, 5.3], [u + s + 0.7, 4.85], [u + s + 0.52, 4.85], [u + s, 5.3], [u + s - 0.52, 4.85]].slice(0, 5), -0.3, BAND);
  }
}

/** The middle of the garden side: the round room on two storeys, its terrace and pergola. */
const ROUND = { z: -5.45, r: 4.75 };
const spoke = (r, deg) => [C - 24.3 - r * Math.cos((deg * Math.PI) / 180), ROUND.z - r * Math.sin((deg * Math.PI) / 180)];
function gardenSide(out, detail) {
  const F = wall(-24.45, -14.4, -24.45, 3.5);
  const L = F.length,
    m = L / 2;
  const sideWindows = [m - 6.6, m + 6.6];
  row(out, F, [0, L], [detail ? G : -1.2, Y1 - 0.3], sideWindows, { half: 0.75, low: G, high: 4.2 }, detail);
  row(out, F, [0, L], [Y1 - 0.3, Y2 - 0.3], sideWindows, { half: 0.55, low: 9.2, high: 11.4 }, detail);
  row(out, F, [0, L], [Y2 - 0.3, Y3], [m - 6.6, m - 3.3, m, m + 3.3, m + 6.6], { half: 0.5, low: 14.9, high: 16.5 }, detail);
  attic(out, F, L, [m - 6.6, m - 3.3, m, m + 3.3, m + 6.6], detail);
  if (detail >= 2) for (const u of sideWindows) flat(out, 'stone', F, u - 1.1, u + 1.1, 5.2, 6.5, 0.06, CARVED);
  quoins(out, F, 0, L, G, 6.95, detail);
  quoins(out, F, 0, L, 8.3, 12.7, detail);
  quoins(out, F, 0, L, 13.6, 17.2, detail);

  const edges = detail < 2 ? [-90, -52, -18, 18, 52, 90] : [-90, -77.5, -65, -39, -26, -13, 13, 26, 39, 65, 77.5, 90];
  const lit = detail < 2 ? [1, 2, 3] : [2, 5, 8];
  const points = edges.map((a) => spoke(ROUND.r, a));
  const deck = 13.95;
  for (let i = 0; i + 1 < points.length; i++) {
    const W = wallFace(points[i + 1], points[i]);
    const w = W.length,
      open = detail < 2 ? i > 0 && i < 4 : lit.includes(i);
    const low = open ? [{ u: w / 2, half: Math.min(0.8, w / 2 - 0.12), low: G, high: 5.6, rise: Math.min(0.8, w / 2 - 0.12) }] : [];
    const up = open ? [{ u: w / 2, half: 0.6, low: 9.6, high: 12.0 }] : [];
    punched(out, 'stone', W, [0, w], [-1.2, 7.5], low, STONE, detail, { tint: GLASS, depth: 0.4 });
    punched(out, 'stone', W, [0, w], [7.5, deck - 0.4], up, STONE, detail, { tint: GLASS, depth: 0.35 });
    if (detail < 2) continue;
    for (const h of up) surround(out, 'stone', W, h, 0.2, 0.07, PALE, detail, { sill: 0 });
    if (detail === 3) {
      for (const h of low) sash(out, 'metal', W, h, 2, 2, -0.36, 0.1, FRAME);
      for (const h of up) sash(out, 'metal', W, h, 1, 2, -0.32, 0.09, FRAME);
      if (!open && w > 1) pilasters(out, W, [w / 2], 0.42, 8.3, 12.8, 3);
    }
  }
  const shell = [...points, [C - 23, ROUND.z + (points.at(-1)[1] - ROUND.z)], [C - 23, points[0][1]]];
  if (detail > 0) sweep(out, 'stone', shell, [[0, 7.3], [0.3, 7.5], [0.3, 7.75], [0, 7.8]], BAND);
  sweep(out, 'stone', shell, detail === 0 ? [[0, 13], [0.3, deck]] : [[0, 12.9], [0.1, 12.95], [0.1, 13.4], [0.5, 13.6], [0.5, deck], [-0.1, deck + 0.02]], BAND, { cap: true, capSlot: 'metal', capColor: DECK });
  if (detail > 0)
    for (let i = 0; i + 1 < points.length; i++) {
      const W = wallFace(spoke(ROUND.r + 0.3, edges[i + 1]), spoke(ROUND.r + 0.3, edges[i]));
      balustrade(out, 'stone', W, 0, W.length, deck, 15.0, 0, detail, PALE, { shade: BAND, thick: 0.26 });
    }

  if (detail === 0) return;
  // The terrace under the pergola, its steps, and the pergola itself.
  const R = 9.3;
  const plan = [-90, -60, -30, 0, 30, 60, 90].map((a) => spoke(R, a));
  const floor = [...plan, [C - 24, plan.at(-1)[1]], [C - 24, plan[0][1]]];
  sweep(out, 'stone', floor, [[0, -1.2], [0, G]], BAND, { cap: true, capColor: PAVING });
  {
    const n = detail === 3 ? 7 : 4;
    const S = facade([C - 24.3 - R * 0.86, ROUND.z - 3.6], [0, 1]);
    for (let i = 0; i < n; i++) fbox(out, 'stone', S, 0, 7.2, -1.2, G - (G * (i + 1)) / (n + 1), 0, 1.4 + (i + 1) * 0.34, PAVING);
    const angles = [-78, -29, -19, 19, 29, 78];
    for (const a of angles) {
      const [x, z] = spoke(8.2, a);
      if (detail >= 2) sweep(out, 'stone', rect(x - 0.5, z - 0.5, x + 0.5, z + 0.5), [[0, G], [0, G + 0.75]], PALE, { cap: true });
      column(out, 'stone', x, z, 0.36, detail >= 2 ? G + 0.75 : G, 6.9, detail, BROWN, { sides: pick(detail, 4, 4, 7, 14) });
    }
    const beam = pick(detail, [], [-80, -45, 0, 45, 80], [-82, -58, -29, 0, 29, 58, 82], [-82, -62, -42, -21, 0, 21, 42, 62, 82]);
    for (let i = 0; i + 1 < beam.length; i++) {
      const W = wallFace(spoke(8.4, beam[i + 1]), spoke(8.4, beam[i]));
      fbox(out, 'metal', W, 0, W.length, 6.9, 7.2, -0.4, 0, TIMBER, { bottom: true });
    }
    const rafters = pick(detail, 0, 0, 13, 25);
    for (let i = 0; i < rafters; i++) {
      const a = -84 + (168 * i) / (rafters - 1);
      const [x, z] = spoke(5, a),
        [X, Z] = spoke(9.5, a);
      const W = wallFace([x, z], [X, Z]);
      fbox(out, 'metal', W, 0, W.length, 7.2, 7.42, -0.09, 0.09, TIMBER, { bottom: true });
    }
  }
}

/** The drive front between its wings: rusticated ground floor, three arched bays with an order, five sashes. */
function driveFront(out, detail) {
  const F = wall(8.35, -26.2, -8.35, -26.2);
  const L = F.length,
    m = L / 2;
  const side = [m - 6.1, m + 6.1];
  row(out, F, [0, L], [detail ? G : -1.2, Y1 - 0.3], side, { half: 0.55, low: 2.2, high: 4.8 }, detail);
  const middle = [m - 2.75, m, m + 2.75];
  const holes = [side[0], ...middle, side[1]].map((u) => ({ u, half: 0.55, low: 9.0, high: 11.0 }));
  punched(out, 'stone', F, [0, L], [Y1 - 0.3, Y2 - 0.3], holes, STONE, detail, { tint: GLASS, depth: 0.35 });
  const five = [side[0], ...middle, side[1]];
  row(out, F, [0, L], [Y2 - 0.3, Y3], five, { half: 0.52, low: 14.5, high: 16.4 }, detail);
  attic(out, F, L, five, detail);
  if (detail > 0) balustrade(out, 'stone', F, m - 4.5, m + 4.5, Y2 - 0.02, 14.65, 0.4, detail, PALE, { shade: BAND });
  pilasters(out, F, [m - 4.15, m - 1.38, m + 1.38, m + 4.15], 0.55, 8.3, 12.7, detail);
  quoins(out, F, 0, L, G, 6.95, detail);
  quoins(out, F, 0, L, 8.3, 12.7, detail);
  quoins(out, F, 0, L, 13.6, 17.2, detail);
  if (detail >= 2) {
    for (const h of holes) {
      surround(out, 'stone', F, h, 0.18, 0.07, PALE, detail);
      if (detail === 3) sash(out, 'metal', F, h, 1, 2, -0.32, 0.09, FRAME);
    }
    for (const u of middle) archivolt(out, 'stone', F, u, 11.35, 0.75, 1.05, 0.1, PALE, detail);
    for (const u of side) tri(out, 'stone', F.P(u - 0.85, 11.5, 0.1), F.P(u + 0.85, 11.5, 0.1), F.P(u, 12.3, 0.1), CARVED);
  }

  // The carriage porch: one wide arch each way, small arches beside it.
  const [x0, z0, x1, z1] = [8.4, -33.9, 17.1, -26.2];
  const [, right, back, left] = sides(x0, z0, x1, z1);
  const top = 7.4;
  const small = { half: 0.62, low: 0.9, high: 4.1, rise: 0.62 };
  const wide = { half: 1.75, low: 0.05, high: 5.2, rise: 1.75 };
  for (const W of [right, left]) openWall(out, 'stone', W, [0, W.length], [-1.2, top - 0.4], [{ u: W.length / 2, ...wide }], 0.8, STONE, detail, { dark: DARK });
  const w = back.length;
  openWall(out, 'stone', back, [0, w], [-1.2, top - 0.4], [{ u: 1.5, ...small }, { u: w / 2, ...small, half: 0.95, rise: 0.95, high: 4.6 }, { u: w - 1.5, ...small }], 0.8, STONE, detail, { dark: DARK });
  sweep(out, 'stone', rect(x0, z0, x1, z1 + 0.2), detail === 0 ? [[0, 5.7], [0.3, 7.6]] : [[0, 5.7], [0.08, 5.75], [0.08, 6.4], [0.42, 6.65], [0.42, 6.9], [0.05, 6.95], [0.05, 7.6]], BAND, { cap: true, capColor: PAVING });
  if (detail >= 2) {
    quad4(out, 'stone', [x0 + 0.8, 6.4, z0 + 0.8], [x1 - 0.8, 6.4, z0 + 0.8], [x1 - 0.8, 6.4, z1], [x0 + 0.8, 6.4, z1], ROOM);
    quad4(out, 'stone', [x0 + 0.1, 0.08, z1], [x1 - 0.1, 0.08, z1], [x1 - 0.1, 0.08, z0 + 0.1], [x0 + 0.1, 0.08, z0 + 0.1], PAVING);
    for (const W of [right, left]) archivolt(out, 'stone', W, W.length / 2, 3.45, 1.75, 2.1, 0.1, PALE, detail);
    pane(out, 'glass', F, outline({ u: m + 1.1, half: 1.3, low: G, high: 5.2, rise: 1.3 }, detail === 3 ? 6 : 3), 0.05, DARK);
    fbox(out, 'stone', F, m - 1.4, m + 3.6, -1.2, 0.7, 0, 1.2, PAVING);
  }
}

/** The double loggia between the ocean pavilions: open arches, rooms behind them, a terrace on top. */
function loggia(out, detail) {
  const F = wall(-8, 13.5, 8, 13.5);
  const L = 16,
    c = [L / 2 - 4.62, L / 2, L / 2 + 4.62];
  const big = c.map((u) => ({ u, half: 1.5, low: G + 0.02, high: 6.45, rise: 1.5 }));
  const pairs = c.flatMap((u) => [u - 0.93, u + 0.93]).map((u) => ({ u, half: 0.8, low: 9.25, high: 12.15, rise: 0.8 }));
  openWall(out, 'stone', F, [0, L], [detail ? G : -1.2, Y1 - 0.3], big, 0.9, STONE, detail, { dark: DARK });
  openWall(out, 'stone', F, [0, L], [Y1 - 0.3, detail ? Y2 - 0.3 : Y2], pairs, 0.7, STONE, detail, { dark: DARK });
  pilasters(out, F, [0.55, L / 2 - 2.31, L / 2 + 2.31, L - 0.55], 0.6, G + 0.1, 6.95, detail);
  pilasters(out, F, [0.55, L / 2 - 2.31, L / 2 + 2.31, L - 0.55], 0.5, 8.3, 12.7, detail);
  // Upper wall and the terrace in front of it.
  const B = wall(-8, 4.9, 8, 4.9);
  row(out, B, [0, L], [Y2, Y3], c, { half: 0.55, low: 14.4, high: 15.9 }, detail);
  attic(out, B, L, c, detail);
  quad4(out, 'stone', B.P(0, Y2, 8.6), B.P(L, Y2, 8.6), B.P(L, Y2, 0), B.P(0, Y2, 0), PAVING);
  if (detail > 0) balustrade(out, 'stone', F, 0, L, Y2 - 0.02, 14.75, 0.25, detail, PALE, { shade: BAND });
  if (detail < 2) return;
  for (const [y, Y, floor] of [[G + 0.03, 7.3, PAVING], [8.3, 12.9, PAVING]]) {
    flat(out, 'stone', B, 0, L, y, Y, 0.02, ROOM);
    quad4(out, 'stone', B.P(0, y, 8), B.P(L, y, 8), B.P(L, y, 0), B.P(0, y, 0), floor);
    quad4(out, 'stone', B.P(L, Y, 8), B.P(0, Y, 8), B.P(0, Y, 0), B.P(L, Y, 0), ROOM);
    for (const u of c) pane(out, 'glass', B, outline({ u, half: y < 5 ? 1.35 : 1.1, low: y, high: y < 5 ? 5.9 : 11.6, rise: y < 5 ? 1.35 : 1.1 }, detail === 3 ? 6 : 3), 0.08, DARK);
    for (const [s, x] of [[1, 0.02], [-1, L - 0.02]]) {
      const p = [B.P(x, y, 0), B.P(x, y, 8), B.P(x, Y, 8), B.P(x, Y, 0)];
      quad4(out, 'stone', ...(s > 0 ? p : p.reverse()), ROOM);
    }
  }
  for (const u of c) {
    archivolt(out, 'stone', F, u, 4.95, 1.5, 1.8, 0.1, PALE, detail);
    const [x, , z] = F.P(u, 0, -0.35);
    column(out, 'stone', x, z, 0.15, 9.25, 11.4, detail, PALE, { sides: detail === 3 ? 8 : 5 });
    balustrade(out, 'stone', F, u - 1.75, u + 1.75, 8.25, 9.25, -0.12, detail, PALE, { shade: BAND, thick: 0.24 });
  }
}

/** The arcaded corners: open porches towards the ocean, glazed towards the drive. */
function porches(out, detail) {
  const arches = (L, n, half = 1.05) => Array.from({ length: n }, (_, i) => ({ u: 1.0 + ((L - 2.0) * (i + 0.5)) / n, half, low: G + 0.02, high: 5.9, rise: half }));
  const wallOf = (F, n, open) => {
    const L = F.length;
    const holes = arches(L, n, n === 1 ? 1.2 : 1.05).slice(0, detail ? n : n - 1);
    if (open) openWall(out, 'stone', F, [0, L], [detail ? G : -1.2, Y1 - 0.3], holes, 0.55, STONE, detail, { dark: DARK });
    else punched(out, 'stone', F, [0, L], [detail ? G : -1.2, Y1 - 0.3], holes.map((h) => ({ ...h, low: 2.1 })), STONE, detail, { tint: GLASS, depth: 0.4 });
    if (detail >= 2) {
      for (const h of holes) archivolt(out, 'stone', F, h.u, h.high - h.rise, h.half, h.half + 0.26, 0.09, PALE, detail);
      if (n > 1)
        for (let i = 0; i + 1 < n; i++) {
          const u = (holes[i].u + holes[i + 1].u) / 2;
          if (detail === 3) disc(out, 'stone', F, u, 6.35, 0.4, 0.08, 12, CARVED);
          if (!open) for (const s of [-0.27, 0.27]) fbox(out, 'stone', F, u + s - 0.15, u + s + 0.15, G, 4.85, 0, 0.16, PALE);
        }
      if (!open && detail === 3) for (const h of holes) sash(out, 'metal', F, { ...h, low: 2.1 }, 2, 2, -0.36, 0.1, FRAME);
    }
    if (detail > 0) balustrade(out, 'stone', F, 0, L, Y1 + 0.03, 9.3, 0.2, detail, PALE, { shade: BAND });
    if (n > 1) quoins(out, F, 0, L, G, 6.95, detail);
  };
  const roof = (x0, z0, x1, z1) => quad4(out, 'stone', [x0 + C, Y1 + 0.03, z1], [x1 + C, Y1 + 0.03, z1], [x1 + C, Y1 + 0.03, z0], [x0 + C, Y1 + 0.03, z0], PAVING);
  // South and east porches, open.
  wallOf(wall(-23.9, 3.5, -23.9, 13.5), 3, true);
  wallOf(wall(-23.9, 13.5, -20, 13.5), 1, true);
  wallOf(wall(24.45, 13.5, 24.45, 6.2), 2, true);
  wallOf(wall(20, 13.5, 24.45, 13.5), 1, true);
  roof(-23.9, 3.5, -20, 13.5);
  roof(20, 6.2, 24.45, 13.5);
  // West corner, glazed; north corner, plain.
  wallOf(wall(-23.9, -24.4, -23.9, -14.4), 3, false);
  wallOf(wall(-20, -24.4, -23.9, -24.4), 1, false);
  roof(-23.9, -24.4, -20, -14.4);
  roof(20, -24.4, 24.45, -11.2);
  if (detail < 2) return;
  for (const [x0, z0, x1, z1, s] of [[-23.9, 3.5, -20, 13.5, 1], [20, 6.2, 24.45, 13.5, -1]]) {
    quad4(out, 'stone', [x0 + C, G + 0.03, z1], [x1 + C, G + 0.03, z1], [x1 + C, G + 0.03, z0], [x0 + C, G + 0.03, z0], PAVING);
    quad4(out, 'stone', [x0 + C, 7.2, z0], [x1 + C, 7.2, z0], [x1 + C, 7.2, z1], [x0 + C, 7.2, z1], ROOM);
    const E = s > 0 ? wall(x1, z0, x1, z1) : wall(x0, z1, x0, z0); // the pavilion's side, inside the porch
    const W = E.length;
    flat(out, 'stone', E, 0, W, G, 7.3, 0.01, ROOM);
    pane(out, 'glass', E, outline({ u: W / 2, half: 0.95, low: G + 0.04, high: 5.6, rise: 0.95 }, detail === 3 ? 6 : 3), 0.06, DARK);
    const N = wall(x0, z0, x1, z0);
    flat(out, 'stone', N, 0, N.length, G, 7.3, 0.01, ROOM);
  }
}

/** Service end: the low corner by the drive, the passage and the kitchen wing. */
function service(out, detail) {
  const drive = wall(24.45, -24.4, 20, -24.4);
  row(out, drive, [0, drive.length], [detail ? G : -1.2, Y1 - 0.3], [drive.length / 2], { half: 0.55, low: 2.5, high: 4.9 }, detail);
  const block = (x0, z0, x1, z1, top, skip = []) => {
    sides(x0, z0, x1, z1).forEach((F, i) => {
      if (skip.includes(i)) return;
      if (detail === 0) return flat(out, 'stone', F, 0, F.length, -1.2, top - 0.5, 0, STONE);
      const n = Math.max(1, Math.round(F.length / 3.2));
      const c = Array.from({ length: n }, (_, k) => F.length * ((k + 0.5) / n));
      row(out, F, [0, F.length], [-1.2, 4.7], c, { half: 0.55, low: 1.6, high: 3.6, hood: false }, detail);
      row(out, F, [0, F.length], [4.7, top - 0.5], c, { half: 0.5, low: 5.1, high: 6.2, hood: false, trim: detail === 3 }, detail);
    });
    sweep(out, 'stone', rect(x0, z0, x1, z1), detail === 0 ? [[0, top - 0.5], [0, top]] : [[0, top - 0.6], [0.4, top - 0.35], [0.45, top - 0.1], [0, top]], BAND, { cap: true, capSlot: 'metal', capColor: DECK });
  };
  block(37.9, -23.6, 45.9, -11.3, 7.3, [3]);
  block(45.5, -31.6, 55.2, -11.6, 7.7);
  if (detail > 0) chimney(out, 'stone', 49.4, -22.4, 51.2, -21.2, 7.6, 11.2, STONE, detail, { trimColor: BAND });
}

/** Cornices, brackets, tile roofs and chimneys. */
function roofs(out, detail) {
  if (detail > 0) sweep(out, 'stone', LOWER, detail === 1 ? [[0, 7.1], [0.5, 7.9], [0.5, Y1], [0, Y1 + 0.02]] : [[0, 6.95], [0.08, 7.0], [0.08, 7.65], [0.45, 7.9], [0.52, Y1], [0, Y1 + 0.04]], BAND);
  if (detail > 0) sweep(out, 'stone', LOWER, [[0.22, -1.2], [0.22, 1.15], [0, G]], BAND);
  if (detail > 0) sweep(out, 'stone', MIDDLE, detail < 2 ? [[0, 12.9], [0.42, 13.3], [0, Y2]] : [[0, 12.7], [0.09, 12.75], [0.09, 13.1], [0.38, 13.3], [0.44, 13.5], [0, Y2]], BAND);
  if (detail >= 2) sweep(out, 'stone', UPPER, [[0, 17.2], [0.14, 17.28], [0.14, 17.42], [0, 17.5]], BAND);
  sweep(out, 'stone', UPPER, detail === 0 ? [[0, EAVE - 0.5], [OVER_EAVE, EAVE]] : detail === 1 ? [[0, EAVE - 0.5], [OVER_EAVE - 0.05, EAVE - 0.24], [OVER_EAVE, EAVE]] : [[0, EAVE - 0.45], [0.3, EAVE - 0.3], [OVER_EAVE - 0.05, EAVE - 0.24], [OVER_EAVE, EAVE]], BAND);
  if (detail >= 2) {
    const ring = outwardRing(UPPER);
    ring.forEach((a, i) => {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      const n = Math.max(1, Math.round(F.length / (detail === 3 ? 0.9 : 2.2)));
      for (let k = 0; k <= n; k++) {
        const u = 0.12 + ((F.length - 0.24) * k) / n;
        const w = detail === 3 ? 0.13 : 0.2;
        if (detail === 2) fbox(out, 'stone', F, u - w, u + w, 18.15, EAVE - 0.26, 0, 0.75, PALE, { bottom: true });
        else {
          fbox(out, 'stone', F, u - w, u + w, 18.55, EAVE - 0.26, 0, 0.9, PALE, { bottom: true });
          fbox(out, 'stone', F, u - w, u + w, 17.75, 18.55, 0, 0.3, PALE, { bottom: true });
        }
      }
    });
  }
  const o = OVER_EAVE;
  const run = 7.1;
  const hipAt = (x0, z0, x1, z1, top, k, deckY = 0) => hip(out, 'tile', [x0 + C - o, z0 - o, x1 + C + o, z1 + o], EAVE, top + deckY, RED, { run: k, deck: 'metal', deckColor: DECK });
  hipAt(-20, -24.4, 20, 4.9, TOP, run);
  hipAt(-20, 2.4, -8, 14.5, TOP, run);
  hipAt(8, 2.4, 20, 14.5, TOP, run);
  hipAt(-24.45, -14.4, -4, 3.5, TOP, run, 0.03);
  hipAt(4, -11.2, 30.15, 6.2, TOP, run, 0.03);
  hipAt(-8.35, -26.2, 8.35, -8, TOP, run, 0.06);
  abox(out, 'metal', [C - 7, TOP - 0.2, -14.5], [C + 7, TOP + 1.3, -5.5], DECK, { bottom: false });
  // Chimneys: slim ones by the loggia, the round room and the drive, broad ones behind the pavilions.
  const slim = [[-8.9, 6.4], [8.9, 6.4], [-22.6, -10.2], [-22.6, -1.0], [-3.2, -22.2], [3.2, -22.2]];
  const broad = [[-14, 2.2], [14, 2.2], [-13.5, -20], [13.5, -20], [27.5, -8.5]];
  for (const [x, z] of slim) stack(out, x + C, z, 0.72, 0.72, 25.6, detail);
  for (const [x, z] of broad) stack(out, x + C, z, 1.45, 0.75, 25.1, detail);
}
function stack(out, x, z, a, b, Y, detail) {
  const plan = rect(x - a, z - b, x + a, z + b);
  const base = 19.6;
  if (detail < 2) return sweep(out, 'stone', plan, detail ? [[0, base], [0, Y - 0.9], [0.4, Y - 0.2], [0.4, Y]] : [[0.05, base], [0.05, Y]], STONE, { cap: true });
  sweep(out, 'stone', plan, [[0, base], [0, Y - 1.35], [0.08, Y - 1.3], [0.08, Y - 1.15], [0, Y - 1.1], [0.05, Y - 0.6], [0.36, Y - 0.35], [0.42, Y - 0.1], [0, Y]], STONE, { cap: true, capSlot: 'metal', capColor: DARK });
  if (detail < 3) return;
  sides(x - a, z - b, x + a, z + b).forEach((F) => dentils(out, 'stone', F, 0, F.length, Y - 1.0, Y - 0.42, 0, 0.26, 0.45, 0.2, PALE));
}

/** The ocean terrace: paving, balustrades, two flights down to the lawn, urns. */
function terrace(out, detail) {
  const z0 = 13.3,
    z1 = 20.4;
  const x0 = C - 25.6,
    x1 = C + 26.6;
  const [front, right, , left] = sides(x0, z0, x1, z1);
  for (const F of [front, right, left]) flat(out, 'stone', F, 0, F.length, -1.2, G - 0.02, 0, BAND);
  quad4(out, 'stone', [x0, G - 0.02, z1], [x1, G - 0.02, z1], [x1, G - 0.02, z0], [x0, G - 0.02, z0], PAVING);
  const u = (x) => x + C - x0;
  const flights = [[-19.2, -8.8], [8.8, 19.2]];
  const n = pick(detail, 1, 2, 4, 8);
  for (const [a, b] of detail ? flights : [])
    for (let i = 0; i < n; i++) fbox(out, 'stone', front, u(a), u(b), -1.2, ((n - i) * G) / (n + 1) - 0.02, 0, 0.36 * 8 * ((i + 1) / n), PAVING);
  if (detail === 0) return;
  const rail = (a, b) => balustrade(out, 'stone', front, u(a), u(b), G - 0.02, G + 1.0, -0.1, detail, PALE, { shade: BAND });
  rail(-25.6, -19.6);
  rail(-8.4, 8.4);
  rail(19.6, 26.6);
  balustrade(out, 'stone', left, 0, left.length, G - 0.02, G + 1.0, 0, detail, PALE, { shade: BAND });
  balustrade(out, 'stone', right, 0, right.length, G - 0.02, G + 1.0, 0, detail, PALE, { shade: BAND });
  for (const x of [-19.55, -8.45, 8.45, 19.55]) {
    abox(out, 'stone', [C + x - 0.42, -1.2, z1 - 0.42], [C + x + 0.42, G + 1.15, z1 + 0.55], PALE, { bottom: false });
    abox(out, 'stone', [C + x - 0.36, -1.2, z1 + 0.5], [C + x + 0.36, 0.75, z1 + 2.95], PALE, { bottom: false });
    urn(out, 'stone', C + x, G + 1.15, z1 + 0.1, 2.3, detail, PALE);
  }
  for (const x of [-2.4, 2.4]) urn(out, 'stone', C + x, G + 1.0, z1 - 0.2, 1.7, detail, PALE);
  if (detail >= 2) abox(out, 'metal', [C - 8, -0.4, z1 + 0.02], [C + 8, 1.2, z1 + 1.1], HEDGE, { bottom: false });
}

function build(out, detail) {
  for (const [x0, x1] of [[-20, -8], [8, 20]]) {
    const F = wall(x0, 14.5, x1, 14.5);
    pavilion(out, F, 12, 6, detail);
  }
  const west = wall(-8.35, -24.4, -20, -24.4),
    north = wall(20, -24.4, 8.35, -24.4);
  pavilion(out, west, west.length, 5.6, detail);
  pavilion(out, north, north.length, 6.05, detail);
  loggia(out, detail);
  porches(out, detail);
  dining(out, detail);
  driveFront(out, detail);
  gardenSide(out, detail);
  service(out, detail);
  // Walls over the porches and the plainer sides.
  const over = (a, b, c, d, n, options) => {
    const F = wall(a, b, c, d);
    plainWall(out, F, F.length, n, detail, options);
  };
  over(-20, 3.5, -20, 14.5, 3);
  over(20, 14.5, 20, 6.2, 2);
  over(-20, -24.4, -20, -14.4, 3);
  over(20, -11.2, 20, -24.4, 3);
  over(20, 6.2, 30.15, 6.2, 2);
  over(30.15, -11.2, 20, -11.2, 2, { ground: true });
  over(-20, -14.4, -24.45, -14.4, 1);
  over(-24.45, 3.5, -20, 3.5, 1);
  const low = wall(24.45, 6.2, 30.15, 6.2);
  row(out, low, [0, low.length], [detail ? G : -1.2, Y1 - 0.3], [low.length / 2], { half: 0.6, low: 2.4, high: 4.8 }, detail);
  const flank = wall(24.45, -11.2, 24.45, -24.4);
  flat(out, 'stone', flank, 0, flank.length, detail ? G : -1.2, Y1 - 0.3, 0, STONE);
  // Short returns: the loggia's sides above its terrace, the pavilions' own returns, the drive front's.
  for (const [a, b, c, d] of [[-8, 14.5, -8, 4.9], [8, 4.9, 8, 14.5], [8.35, -24.4, 8.35, -26.2], [-8.35, -26.2, -8.35, -24.4]]) {
    const F = wall(a, b, c, d);
    flat(out, 'stone', F, 0, F.length, detail ? G : -1.2, EAVE - 0.25, 0, STONE);
    quoins(out, F, 0, F.length, 13.6, 17.2, F.length > 3 ? detail : 0);
  }
  for (const [a, b, c, d] of [[-20, 13.5, -20, 14.5], [20, 14.5, 20, 13.5], [-23.9, -14.4, -24.45, -14.4], [-24.45, 3.5, -23.9, 3.5]]) {
    const F = wall(a, b, c, d);
    flat(out, 'stone', F, 0, F.length, detail ? G : -1.2, Y1 - 0.3, 0, STONE);
  }
  roofs(out, detail);
  terrace(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['stone', 'tile', 'metal', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
