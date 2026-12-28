/**
 * Springwood at Hyde Park, the home of Franklin D. Roosevelt, and the presidential library he drew up for
 * the field beside it. The house is a stuccoed middle of 1800, raised to three storeys between two
 * fieldstone wings in 1915: a recessed centre with a round portico, two pavilions, a loggia of three arches
 * under the north wing, a tall chimney on each end of the south wing's one great room, and two canted bays
 * over a columned porch to the south. The library (1941, wings 1972) is a Dutch farmhouse grown large:
 * steep slate roofs with white dormers over fieldstone walls and a veranda round three sides of a court.
 *
 * Frame (footprint.json): +X is north, +Z is east (both fronts), Y = 0 the terrace floor, 0.7 m over the
 * drive. Positions follow the map, the shape of the roofs a public-domain air photograph (USDA NAIP), the
 * heights square-on photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone', roughness: 0.95 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  white: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.8 },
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


const FIELD = rgb('8e8475'),
  FIELD2 = rgb('aaa293'),
  TAN = rgb('a99880'),
  WHITE = rgb('e9e6de'),
  SHADE = rgb('b4b8b2'),
  GREEN = rgb('3f7f62'),
  GREY = rgb('9b9a95'),
  RED = rgb('937563'),
  SLATE = rgb('8a9298'),
  PAVING = rgb('aba79e'),
  STEP = rgb('9b9c9a'),
  LEAF = rgb('56703f'),
  DARK = rgb('2b2c2b'),
  GLASS = rgb('46525a');

/** Windows in a wall: dark panes in white frames with white bars, shutters beside them where asked. */
function windows(out, slot, F, span, heights, list, color, detail, { shutters = GREEN, deep = 0.18, frame = 0.1, bars = [3, 4] } = {}) {
  const holes = (detail === 0 ? list.filter((h) => h.keep) : list).slice().sort((a, b) => a.u - b.u);
  punched(out, slot, F, span, heights, holes, color, detail, { tint: GLASS, depth: deep });
  if (detail === 0) return;
  for (const h of holes) {
    if (h.slot || h.bare) continue;
    const s = h.shutters === undefined ? shutters : h.shutters;
    if (s) for (const side of [-1, 1]) {
      const w = h.half * 0.95;
      const a = h.u + side * (h.half + 0.06 + (side < 0 ? w : 0)),
        b = a + w;
      if (a < span[0] || b > span[1]) continue;
      if (detail === 3) fbox(out, 'white', F, a, b, h.low, h.high, 0.02, 0.09, s, { bottom: true });
      else flat(out, 'white', F, a, b, h.low, h.high, 0.06, s);
    }
    if (detail < 2) continue;
    surround(out, 'white', F, h, frame, 0.04, WHITE, detail, { sill: 0.12 });
    if (detail === 3) sash(out, 'white', F, h, h.bars?.[0] ?? bars[0], h.bars?.[1] ?? bars[1], -deep + 0.03, 0.035, WHITE);
  }
}

/** A white parapet with panels of balusters let into it. */
function balusters(out, F, a, b, y, Y, detail, panels = 1, d = 0) {
  if (detail < 1 || b - a < 1) return;
  const w = (b - a) / panels;
  for (let i = 0; i < panels; i++) {
    const p = a + i * w + w * 0.16,
      q = a + (i + 1) * w - w * 0.16;
    flat(out, 'white', F, p, q, y, Y, d + 0.012, SHADE);
    if (detail < 2) continue;
    const n = Math.max(2, Math.round((q - p) / (detail === 3 ? 0.24 : 0.48)));
    for (let k = 0; k < n; k++) {
      const u = p + ((k + 0.5) * (q - p)) / n;
      flat(out, 'white', F, u - (q - p) / n * 0.3, u + (q - p) / n * 0.3, y, Y, d + 0.03, WHITE);
    }
  }
}

/** The four or more walls of a closed plan given counter-clockwise from above with +Z down the page. */
const facesOf = (plan) => plan.map((p, i) => wallFace(p, plan[(i + 1) % plan.length]));

const WF = 2.6, // front of the wings
  PF = -3.2, // of the pavilions
  RF = -5.6, // of the recessed centre
  BK = -16.6, // back of the wings
  CB = -14.2, // back of the centre
  XS0 = -22,
  XS1 = -11.3,
  XN0 = 15.4,
  XN1 = 26,
  PS = -4.8,
  PN = 8.9,
  MID = 2.05,
  LOW = -1.3;
const ENT = 6.65,
  CORN = 7.45,
  PAR = 8.4;

/** The frieze and cornice of a stone wing, its parapet, and the flat roof inside it. */
function crown(out, plan, detail) {
  const p = detail === 0 ? [[0, ENT], [0.42, CORN], [0, PAR]]
    : [[0, ENT], [0.1, ENT], [0.1, CORN - 0.42], [0.42, CORN - 0.12], [0.46, CORN], [0, CORN + 0.03], [0, PAR - 0.14], [0.06, PAR - 0.12], [0.06, PAR], [-0.32, PAR], [-0.32, CORN + 0.1]];
  sweep(out, 'white', plan, p, WHITE, { cap: true, capSlot: 'metal', capColor: GREY });
}

const win = (u, low, high, half = 0.58, more = {}) => ({ u, half, low, high, ...more });

/** The south wing: one great room with rooms over it, bays and porch to the south. */
function southWing(out, detail) {
  const plan = [[XS0, BK], [XS0, -15.2], [-24.8, -13.5], [-24.8, -10.3], [XS0, -8.6], [XS0, -5.4], [-24.8, -3.7], [-24.8, -0.5], [XS0, 1.2], [XS0, WF], [XS1, WF], [XS1, BK]];
  const F = facesOf(plan);
  const g = [0.35, 2.85],
    s = [4.65, 6.25];
  const both = (f, us, half = 0.6, more = {}) => {
    if (detail === 0 && !more.keep) return flat(out, 'stone', f, 0, f.length, LOW, ENT, 0, FIELD);
    windows(out, 'stone', f, [0, f.length], [LOW, 3.6], us.map((u) => win(u, g[0], g[1], half, { bars: [3, 6], ...more })), FIELD, detail);
    windows(out, 'stone', f, [0, f.length], [3.6, ENT], us.map((u) => win(u, s[0], s[1], half, more)), FIELD, detail);
  };
  const door = (f, u, half) => {
    windows(out, 'stone', f, [0, f.length], [LOW, 3.6], [win(u, 0.02, 3.0, half, { shutters: null, bars: [4, 6] })], FIELD, detail);
    windows(out, 'stone', f, [0, f.length], [3.6, ENT], [win(u, 4.35, 6.25, half, { shutters: null, bars: [4, 5] })], FIELD, detail);
  };
  both(F[0], []);
  both(F[8], []);
  for (const i of [2, 6]) both(F[i], [F[i].length / 2], 0.62, { keep: true });
  for (const i of [1, 3, 5, 7]) both(F[i], detail ? [F[i].length / 2] : [], 0.45, { shutters: null, bars: [2, 4] });
  door(F[4], F[4].length / 2, 0.8);
  both(F[9], [2.3, 8.4], 0.6, { keep: true });
  both(F[10], [2.9, 9.5, 13.5, 17]);
  both(facesOf([[XS1, BK], [XS0, BK]])[0], [2.3, 8.4]);
  crown(out, plan, detail);
  for (const [f, n] of [[F[2], 1], [F[6], 1], [F[4], 1], [F[9], 3], [F[10], 5], [F[1], 1], [F[3], 1], [F[5], 1], [F[7], 1], [F[11], 3]]) balusters(out, f, 0.1, f.length - 0.1, CORN + 0.14, PAR - 0.16, detail, n);
  // The two outside chimneys.
  for (const z of [WF, BK]) {
    const x = (XS0 + XS1) / 2;
    const [a, b] = z > 0 ? [z - 0.7, z + 0.75] : [z - 0.75, z + 0.7];
    chimney(out, 'stone', x - 0.85, a, x + 0.85, b, LOW, 10.7, FIELD, detail, { trimColor: STEP });
  }
  porch(out, detail);
}

/** The south porch: four columns to the lawn, a deck with a balustrade over it. */
function porch(out, detail) {
  const [x0, x1, z0, z1] = [-28.2, -24.7, -13.1, -0.9];
  const zs = [-12.6, -8.85, -5.15, -1.4];
  abox(out, 'stone', [x0 - 0.25, LOW, z0 - 0.25], [x1 + 0.1, 0.0, z1 + 0.25], STEP);
  for (const z of zs) column(out, 'white', x0 + 0.35, z, 0.3, 0, 3.4, detail, WHITE);
  for (const z of [zs[0], zs[3]]) if (detail > 0) column(out, 'white', x1 - 0.3, z, 0.26, 0, 3.4, detail, WHITE);
  const plan = rect(x0, z0, x1 + 0.1, z1);
  sweep(out, 'white', plan, [[-0.25, 3.4], [0, 3.4], [0, 3.95], [0.28, 4.1], [0.28, 4.22], [-0.05, 4.24]], WHITE, { cap: true, capSlot: 'metal', capColor: GREY });
  fan(out, 'white', [[x0 + 0.25, 3.4, z0 + 0.25], [x1, 3.4, z0 + 0.25], [x1, 3.4, z1 - 0.25], [x0 + 0.25, 3.4, z1 - 0.25]], WHITE);
  const F = wallFace([x0, z0], [x0, z1]),
    L = wallFace([x1, z0], [x0, z0]),
    R = wallFace([x0, z1], [x1, z1]);
  if (detail === 0) return;
  const o = { thick: 0.2, pitch: 0.24, width: 0.13, shade: WHITE };
  const n = 3;
  for (let i = 0; i < n; i++) balustrade(out, 'white', F, 0.15 + (i * (F.length - 0.3)) / n + 0.12, 0.15 + ((i + 1) * (F.length - 0.3)) / n - 0.12, 4.24, 5.05, 0.05, detail, WHITE, o);
  for (const f of [L, R]) balustrade(out, 'white', f, 0.1, f.length - 0.2, 4.24, 5.05, 0.05, detail, WHITE, o);
  if (detail >= 2) for (let i = 0; i <= n; i++) fbox(out, 'white', F, (i * (F.length - 0.3)) / n + 0.02, (i * (F.length - 0.3)) / n + 0.28, 4.24, 5.15, -0.2, 0.08, WHITE);
  // The screened middle of the porch.
  if (detail >= 2) {
    const S = wallFace([x0 + 0.75, zs[1]], [x0 + 0.75, zs[2]]);
    flat(out, 'glass', S, 0, S.length, 0.05, 3.4, 0, rgb('4b4a44'));
    for (const u of [0, S.length / 3, (2 * S.length) / 3, S.length]) flat(out, 'white', S, u - 0.05, u + 0.05, 0, 3.4, 0.02, WHITE);
    for (const y of [0, 1.0, 2.3]) flat(out, 'white', S, 0, S.length, y, y + 0.09, 0.03, WHITE);
  }
}

/** The north wing: a loggia of three arches with rooms over it, and the kitchen wing behind. */
function northWing(out, detail) {
  const zb = -7.2;
  const plan = rect(XN0, zb, XN1, WF);
  const [front, right, back, left] = sides(XN0, zb, XN1, WF);
  const arch = (u, half = 0.92) => ({ u, half, low: 0.02, high: 3.86, rise: half * 0.92, slot: 'stucco', tint: rgb('4e463b'), depth: 1.7, keep: true });
  const up = (us, more = {}) => us.map((u) => win(u, 4.65, 6.25, 0.58, more));
  const loggia = (f, us, half) => {
    windows(out, 'stone', f, [0, f.length], [LOW, 4.2], us.map((u) => arch(u, half)), FIELD, detail);
    if (detail === 0) return;
    for (const u of us) {
      const h = arch(u, half);
      const spring = h.high - h.rise;
      pane(out, 'stucco', f, outline({ ...h, low: spring }, pick(detail, 2, 2, 3, 6)), detail >= 2 ? -0.32 : 0.16, TAN);
      if (detail === 3) archivolt(out, 'stone', f, u, spring, half + 0.02, half + 0.42, 0.04, rgb('9b9182'), detail);
    }
  };
  loggia(front, [2.07, 5.12, 8.2], 0.92);
  windows(out, 'stone', front, [0, front.length], [4.2, ENT], up([2.07, 5.12, 8.2], { keep: true }), FIELD, detail);
  if (detail >= 2) for (const u of [2.07, 8.2]) balustrade(out, 'white', front, u - 0.92, u + 0.92, 0.02, 0.95, -0.1, detail, WHITE, { thick: 0.2, pitch: 0.26, width: 0.14 });
  loggia(left, [left.length - 1.7], 0.78);
  windows(out, 'stone', left, [0, left.length], [4.2, ENT], up([left.length - 4.4]), FIELD, detail);
  windows(out, 'stone', right, [0, right.length], [LOW, 4.2], [win(2.4, 0.9, 2.8), win(6.6, 0.9, 2.8)], FIELD, detail);
  windows(out, 'stone', right, [0, right.length], [4.2, ENT], up([2.4, 6.6]), FIELD, detail);
  windows(out, 'stone', back, [0, back.length], [LOW, ENT], [], FIELD, detail);
  crown(out, plan, detail);
  for (const [f, n] of [[front, 3], [left, 3], [right, 3], [back, 3]]) balusters(out, f, 0.3, f.length - 0.3, CORN + 0.14, PAR - 0.16, detail, n);
  // Steps up to the middle arch.
  if (detail > 0) for (let i = 0; i < 3; i++) abox(out, 'stone', [XN0 + 3.4, LOW, WF - 0.05], [XN0 + 6.9, -0.02 - i * 0.18, WF + 0.45 + i * 0.36], STEP);
  // The kitchen wing: plain stone walls, a low red metal roof.
  const [, r2, b2, l2] = sides(XN0, BK, 23.4, zb);
  for (const [f, us] of [[r2, [2, 6]], [b2, [1.9, 6]], [l2, []]]) {
    windows(out, 'stone', f, [0, f.length], [LOW, 3.6], us.map((u) => win(u, 0.7, 2.5, 0.5)), FIELD, detail);
    windows(out, 'stone', f, [0, f.length], [3.6, 6.4], us.map((u) => win(u, 4.2, 5.8, 0.5)), FIELD, detail);
  }
  sweep(out, 'white', rect(XN0, BK, 23.4, zb), [[0, 6.4], [0.4, 6.5], [0.42, 6.75]], WHITE);
  hip(out, 'metal', [XN0 - 0.1, BK - 0.42, 23.82, zb + 0.3], 6.75, 7.4, RED, { run: 3.6 });
}

/** The middle: a recessed front of five bays between two pavilions, three storeys of stucco. */
function middle(out, detail) {
  const g = [0.35, 2.55],
    s = [4.6, 6.2],
    t = [8.5, 9.95];
  const three = (f, us, half = 0.6, more = {}) => {
    windows(out, 'stucco', f, [0, f.length], [LOW, 3.6], us.map((u) => win(u, g[0], g[1], half, { bars: [3, 6], ...more })), TAN, detail);
    windows(out, 'stucco', f, [0, f.length], [3.6, 6.75], us.map((u) => win(u, s[0], s[1], half, more)), TAN, detail);
  };
  const S = sides(XS1, CB, PS, PF),
    P = sides(PN, CB, XN0, PF);
  for (const [f, u] of [[S[0], 3.25], [P[0], 3.25]]) three(f, [u], 0.62, { keep: true });
  // The returns of the pavilions, with a window on each floor.
  for (const f of [wallFace([PS, PF], [PS, RF]), wallFace([PN, RF], [PN, PF])]) three(f, detail > 1 ? [1.2] : [], 0.34, { bars: [2, 6] });
  const C = wallFace([PS, RF], [PN, RF]);
  const m = MID - PS;
  const door = { u: m, half: 0.78, low: 0.02, high: 3.12, rise: 0.76, slot: 'white', tint: WHITE, depth: 0.2, keep: true };
  const small = win(m + 6.05, 1.0, 2.1, 0.3, { shutters: null, bars: [2, 4] });
  windows(out, 'stucco', C, [0, C.length], [LOW, 3.6], [win(m - 4.55, g[0], g[1], 0.6, { bars: [3, 6], keep: true }), door, win(m + 4.55, g[0], g[1], 0.6, { bars: [3, 6], keep: true }), ...(detail === 3 ? [small] : [])], TAN, detail);
  windows(out, 'stucco', C, [0, C.length], [3.6, 6.75], [m - 4.55, m, m + 4.55].map((u) => win(u, u === m ? 4.4 : s[0], s[1], 0.6, { keep: true })), TAN, detail);
  if (detail >= 2) {
    // Fanlight, door case and panels.
    const fan1 = { u: m, half: 0.7, low: 2.36, high: 3.04, rise: 0.66 };
    pane(out, 'glass', C, outline(fan1, detail === 3 ? 6 : 3), -0.17, GLASS);
    if (detail === 3) for (const a of [0.52, 1.05, 1.57, 2.09, 2.62]) {
      const at = (r, k) => C.P(m + r * Math.cos(a) + k * 0.02 * Math.sin(a), 2.38 + r * Math.sin(a) - k * 0.02 * Math.cos(a), -0.15);
      quad4(out, 'white', at(0.12, 1), at(0.68, 1), at(0.68, -1), at(0.12, -1), WHITE);
    }
    surround(out, 'white', C, door, 0.2, 0.08, WHITE, detail);
    if (detail === 3) {
      flat(out, 'white', C, m - 0.012, m + 0.012, 0.05, 2.3, -0.18, rgb('8f918c'));
      for (const x of [-0.42, 0.42]) for (const [a, b] of [[0.25, 0.95], [1.15, 2.1]]) flat(out, 'white', C, m + x - 0.24, m + x + 0.24, a, b, -0.18, rgb('d2d0c8'));
    }
    for (const u of [m - 2.35, m + 2.35]) fbox(out, 'white', C, u - 0.48, u + 0.48, 5.6, 6.25, 0, 0.06, WHITE, { bottom: true });
    fbox(out, 'white', P[0], 2.65, 3.9, 6.33, 6.68, 0, 0.05, WHITE, { bottom: true });
  }
  // The main cornice runs round the pavilions and the recess alike.
  const plan = [[XS1, CB], [XN0, CB], [XN0, PF], [PN, PF], [PN, RF], [PS, RF], [PS, PF], [XS1, PF]];
  sweep(out, 'white', plan, detail === 0 ? [[0.1, 6.75], [0.1, 7.7], [0.6, 8.2], [0, 8.27]] : [[0, 6.75], [0.09, 6.75], [0.09, 7.0], [0.05, 7.02], [0.05, 7.6], [0.2, 7.72], [0.55, 7.86], [0.62, 8.2], [0, 8.3]], WHITE);
  if (detail === 3) for (const f of [S[0], P[0], C]) dentils(out, 'white', f, f === C ? 0.1 : 0, f.length - (f === C ? 0.1 : 0), 7.6, 7.74, 0.05, 0.17, 0.24, 0.12, WHITE);
  // Attic: pavilions a little taller than the centre.
  for (const Q of [S, P]) {
    windows(out, 'stucco', Q[0], [0, Q[0].length], [8.25, 10.15], [win(3.25, t[0], t[1], 0.6, { keep: true })], TAN, detail);
    windows(out, 'stucco', Q[2], [0, Q[2].length], [8.25, 10.15], [win(1.7, t[0], t[1], 0.55), win(4.8, t[0], t[1], 0.55)], TAN, detail);
    for (const f of [Q[1], Q[3]]) windows(out, 'stucco', f, [0, f.length], [8.25, 10.15], f === S[3] || f === P[1] ? [win(3, t[0], t[1], 0.55), win(8, t[0], t[1], 0.55)] : [], TAN, detail);
  }
  for (const [a, b] of [[XS1, PS], [PN, XN0]]) {
    sweep(out, 'white', rect(a, CB, b, PF), detail === 0 ? [[0.08, 10.15], [0.4, 10.75], [0.4, 10.95]] : [[0, 10.15], [0.07, 10.15], [0.07, 10.5], [0.38, 10.72], [0.42, 10.95]], WHITE);
    hip(out, 'metal', [a - 0.42, CB - 0.42, b + 0.42, PF + 0.42], 10.95, 11.45, RED, { run: 2.6 });
  }
  const A = { P: (u, y, d = 0) => C.P(u, y, d), length: C.length };
  flat(out, 'stucco', A, 0, C.length, 8.25, 9.75, 0, TAN);
  sweep(out, 'white', rect(PS, CB, PN, RF), detail === 0 ? [[0.08, 9.75], [0.4, 10.2], [0.4, 10.35], [0, 10.4]] : [[0, 9.75], [0.07, 9.75], [0.07, 9.95], [0.34, 10.14], [0.38, 10.36], [0, 10.4]], WHITE, { cap: true, capSlot: 'metal', capColor: GREY });
  const lunette = { u: m, half: 1.05, low: 8.42, high: 9.5, rise: 1.05 };
  if (detail > 0) {
    const n = pick(detail, 6, 8, 10, 18);
    const oval = (u, a, b) => Array.from({ length: n }, (_, i) => [u - a * Math.cos((i / n) * 2 * Math.PI), 9.02 + b * Math.sin((i / n) * 2 * Math.PI)]);
    for (const u of [m - 4.55, m + 4.55]) {
      pane(out, 'white', A, oval(u, 0.64, 0.42), 0.05, WHITE);
      pane(out, 'glass', A, oval(u, 0.5, 0.29), 0.075, GLASS);
      if (detail === 3) {
        for (let i = 0; i < 3; i++) flat(out, 'white', A, u - 0.17 + i * 0.17 - 0.015, u - 0.17 + i * 0.17 + 0.015, 8.75, 9.29, 0.085, WHITE);
        flat(out, 'white', A, u - 0.49, u + 0.49, 9.005, 9.035, 0.09, WHITE);
      }
    }
    surround(out, 'white', A, lunette, 0.14, 0.06, WHITE, detail);
    pane(out, 'glass', A, outline(lunette, pick(detail, 2, 4, 5, 8)), 0.075, GLASS);
    if (detail === 3) for (let i = 1; i < 8; i++) {
      const a = (i / 8) * Math.PI;
      const at = (r, k) => A.P(m + r * Math.cos(a) + k * 0.018 * Math.sin(a), 8.44 + r * Math.sin(a) - k * 0.018 * Math.cos(a), 0.09);
      quad4(out, 'white', at(0.2, 1), at(1.0, 1), at(1.0, -1), at(0.2, -1), WHITE);
    }
    // Garlands of drapery over the three attic lights.
    if (detail >= 2) for (const u of [m - 4.55, m, m + 4.55]) for (const s2 of [-1, 1]) {
      const at = [[0.05, 9.68], [0.6, 9.5], [1.15, 9.66]].map(([x, y]) => [u + s2 * x, y]);
      for (let i = 0; i < 2; i++) beam(out, 'white', A.P(...at[i], 0.07), A.P(...at[i + 1], 0.07), 0.13, 0.08, WHITE);
      beam(out, 'white', A.P(u + s2 * 1.15, 9.7, 0.07), A.P(u + s2 * 1.17, 9.08, 0.07), 0.13, 0.08, WHITE);
    }
  }
  // The walk on the roof, with its urns, and the chimneys.
  const [wx0, wx1, wz0, wz1] = [MID - 3, MID + 3, -11.4, -6.9];
  if (detail > 0) {
    for (const f of sides(wx0, wz0, wx1, wz1)) balustrade(out, 'white', f, 0, f.length, 10.45, 11.75, 0, detail, WHITE, { thick: 0.22, pitch: 0.26, width: 0.14 });
    for (const x of [MID - 2.35, MID + 2.35]) {
      abox(out, 'white', [x - 0.32, 10.38, RF - 0.85], [x + 0.32, 10.85, RF - 0.2], WHITE);
      urn(out, 'white', x, 10.85, RF - 0.52, 1.35, detail, WHITE);
    }
  } else abox(out, 'white', [wx0, 10.4, wz0], [wx1, 11.7, wz1], WHITE);
  for (const [x, z, a, b, top] of [[PS - 0.2, -7.4, 0.55, 0.75, 13.3], [PN + 0.2, -7.4, 0.55, 0.75, 13.3], [MID - 3.75, -10.4, 0.75, 0.5, 12.6], [MID + 3.75, -10.4, 0.75, 0.5, 12.6]]) {
    const pl = rect(x - a, z - b, x + a, z + b);
    sweep(out, 'stucco', pl, detail < 2 ? [[0, 10.2], [0, top]] : [[0, 10.2], [0, top - 0.75], [0.05, top - 0.72], [0.05, top - 0.35], [0.2, top - 0.2], [0.2, top], [0, top]], TAN, { cap: true, capColor: DARK });
  }
  // The back: plain rows of windows over a two-storey projection.
  const B = wallFace([XN0, CB], [XS1, CB]);
  three(B, [2, 5.2, 21.3, 24.6], 0.55);
  flat(out, 'stucco', B, PN - PN + 6.5, 20.2, 8.25, 9.75, 0, TAN);
  const R = sides(-3.2, -17.4, 7.6, CB);
  for (const [f, us] of [[R[1], [1.6]], [R[2], [1.8, 5.4, 9]], [R[3], [1.6]]]) three(f, us, 0.55);
  sweep(out, 'white', rect(-3.2, -17.4, 7.6, CB), [[0, 6.75], [0.35, 6.95], [0.38, 7.2], [-0.2, 7.3]], WHITE, { cap: true, capSlot: 'metal', capColor: RED });
}

/** The round portico, the terrace with its balustrade and steps, and the tubs on its piers. */
function terrace(out, detail) {
  const r = 2.5;
  const n = pick(detail, 4, 6, 8, 16);
  const arc = (q, k = n) => Array.from({ length: k + 1 }, (_, i) => [MID - q * Math.cos((i / k) * Math.PI), RF + q * Math.sin((i / k) * Math.PI)]);
  const half = arc(r);
  for (const [x, z] of [[-1.3, 1.88], [1.3, 1.88], [-2.15, 0.62], [2.15, 0.62]]) if (detail > 0 || z > 1) column(out, 'white', MID + x, RF + z, 0.27, 0, 3.5, detail, WHITE);
  const plan = [...half, [MID + r, RF - 0.05], [MID - r, RF - 0.05]].reverse();
  sweep(out, 'white', [...half.map(([x, z]) => [x, z])].reverse(), detail === 0 ? [[0, 3.5], [0.18, 4.3]] : [[0, 3.5], [0, 3.98], [0.17, 4.1], [0.2, 4.3], [-0.02, 4.32]], WHITE, { cap: true, capSlot: 'metal', capColor: GREY });
  fan(out, 'white', half.map(([x, z]) => [x, 3.5, z]), WHITE);
  void plan;
  if (detail > 0) {
    const m = pick(detail, 4, 5, 7, 10);
    const ring = arc(r - 0.08, m);
    for (let i = 0; i < m; i++) {
      const f = wallFace(ring[i], ring[i + 1]);
      balustrade(out, 'white', f, 0, f.length, 4.32, 5.2, 0, detail, WHITE, { thick: 0.14, pitch: 0.2, width: 0.1 });
    }
  }
  // Terrace floor and its stone wall.
  const T = 2.2;
  const gap = 3.1;
  abox(out, 'stone', [XS1 + 0.02, LOW, RF + 0.02], [MID - gap, -0.02, T], FIELD);
  abox(out, 'stone', [MID + gap, LOW, RF + 0.02], [XN0 - 0.02, -0.02, T], FIELD);
  abox(out, 'stone', [MID - gap, LOW, RF + 0.02], [MID + gap, -0.02, T], STEP);
  quad4(out, 'stone', [XS1, 0, T + 0.06], [XN0, 0, T + 0.06], [XN0, 0, RF], [XS1, 0, RF], PAVING);
  if (detail >= 2) quad4(out, 'stone', [XS1, -0.13, T + 0.06], [XN0, -0.13, T + 0.06], [XN0, 0, T + 0.06], [XS1, 0, T + 0.06], PAVING);
  if (detail === 0) return;
  for (let i = 0; i < 4; i++) abox(out, 'stone', [MID - gap, LOW - 0.1, T], [MID + gap, -0.17 * (i + 1), T + 0.42 * (i + 1)], i % 2 ? STEP : PAVING);
  const f = wallFace([XS1, T], [XN0, T]);
  const mid = MID - XS1;
  for (const [a, b] of [[0.02, mid - gap], [mid + gap, f.length - 0.02]]) {
    const w = (b - a - 0.7 * 3) / 2;
    for (let i = 0; i < 3; i++) {
      const u = a + i * (w + 0.7);
      fbox(out, 'white', f, u, u + 0.7, 0, 1.0, -0.4, 0.02, WHITE);
      if (detail >= 2) tub(out, f.P(u + 0.35, 1.0, -0.2), detail);
      if (i < 2) balustrade(out, 'white', f, u + 0.7, u + 0.7 + w, 0, 0.95, 0, detail, WHITE, { thick: 0.3, pitch: 0.3, width: 0.17 });
    }
  }
}

/** A sago palm in a white tub. */
function tub(out, [x, y, z], detail) {
  lathe(out, 'white', [x, z], [[y, 0.26, 0.26], [y + 0.5, 0.3, 0.3]], detail === 3 ? 10 : 6, WHITE);
  if (detail < 3) return;
  lathe(out, 'white', [x, z], [[y + 0.5, 0.11, 0.11], [y + 0.85, 0.09, 0.09]], 6, rgb('6b5c49'));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 2 * Math.PI;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    beam(out, 'white', [x, y + 0.82, z], [x + 0.42 * c, y + 1.12, z + 0.42 * s], 0.16, 0.03, LEAF);
    beam(out, 'white', [x + 0.42 * c, y + 1.12, z + 0.42 * s], [x + 0.78 * c, y + 0.95, z + 0.78 * s], 0.12, 0.03, LEAF);
  }
}

/* ------------------------------------------------------------------ the library */

const LX = 168.2,
  LY = 0.6;

/** A gable roof whose two eaves lie at different distances and heights. */
function gable(out, F, u0, u1, [Wa, ya], [Wb, yb], yr, t, color, edge, plain = false) {
  const q = (s, c, ...p) => quad4(out, s, ...p.map((v) => F.P(...v)), c);
  q('slate', color, [u0, ya, Wa], [u1, ya, Wa], [u1, yr, 0], [u0, yr, 0]);
  q('slate', color, [u1, yb, -Wb], [u0, yb, -Wb], [u0, yr, 0], [u1, yr, 0]);
  if (plain) return;
  q('white', edge, [u1, ya - t, Wa], [u0, ya - t, Wa], [u0, yr - t, 0], [u1, yr - t, 0]);
  q('white', edge, [u0, yb - t, -Wb], [u1, yb - t, -Wb], [u1, yr - t, 0], [u0, yr - t, 0]);
  q('white', edge, [u0, ya - t, Wa], [u1, ya - t, Wa], [u1, ya, Wa], [u0, ya, Wa]);
  q('white', edge, [u1, yb - t, -Wb], [u0, yb - t, -Wb], [u0, yb, -Wb], [u1, yb, -Wb]);
  q('white', edge, [u0, ya - t, Wa], [u0, ya, Wa], [u0, yr, 0], [u0, yr - t, 0]);
  q('white', edge, [u0, yb - t, -Wb], [u0, yr - t, 0], [u0, yr, 0], [u0, yb, -Wb]);
  q('white', edge, [u1, ya, Wa], [u1, ya - t, Wa], [u1, yr - t, 0], [u1, yr, 0]);
  q('white', edge, [u1, yr - t, 0], [u1, yb - t, -Wb], [u1, yb, -Wb], [u1, yr, 0]);
}

/** A white dormer on a slope that rises `k` for each meter in: a window, two cheeks and a flatter roof. */
function wedge(out, D, u, y, d, k, detail) {
  const w = 0.72,
    h = 1.55,
    k2 = k * 0.42,
    run = h / (k - k2);
  const p = (x, Y, v) => D.P(u + x, Y, v);
  quad4(out, 'white', p(-w, y, d), p(w, y, d), p(w, y + h, d), p(-w, y + h, d), WHITE);
  tri(out, 'white', p(w, y, d), p(w, y + k * run, d - run), p(w, y + h, d), WHITE);
  tri(out, 'white', p(-w, y, d), p(-w, y + h, d), p(-w, y + k * run, d - run), WHITE);
  const o = 0.12;
  quad4(out, 'slate', p(-w - o, y + h + 0.05 - k2 * o, d + o), p(w + o, y + h + 0.05 - k2 * o, d + o), p(w + o, y + k * run + 0.05, d - run), p(-w - o, y + k * run + 0.05, d - run), SLATE);
  if (detail < 2) return;
  const H = { u, half: 0.42, low: y + 0.28, high: y + 1.36 };
  flat(out, 'glass', D, H.u - H.half, H.u + H.half, H.low, H.high, d + 0.02, GLASS);
  if (detail === 3) sash(out, 'white', D, H, 3, 4, d + 0.035, 0.035, WHITE);
}

function library(out, detail) {
  const zr = 115.9,
    top = LY + 10.3,
    e = LY + 2.8,
    low = -1.2;
  const big = (u, half = 0.62, more = {}) => ({ u, half, low: LY + 0.6, high: LY + 2.4, ...more });
  const o = { shutters: WHITE, bars: [4, 4] };
  const R = { P: (u, y, d = 0) => [LX + u, y, zr + d] };
  const k = (top - e) / 12.1;
  gable(out, R, -20.8, 20.8, [12.1, e], [12.1, e], top, 0.25, SLATE, WHITE, detail === 0);
  // Main walls: set back under the veranda in front.
  const M = sides(LX - 20.4, 104.3, LX + 20.4, 125.1);
  const doors = { u: 20.4, half: 0.95, low: LY + 0.02, high: LY + 2.4, slot: 'glass', tint: GLASS, shutters: null };
  windows(out, 'stone', M[0], [10.3, 30.5], [low, LY + 3.9], [big(12.6), big(16.2), doors, big(24.6), big(28.2)], FIELD2, detail, o);
  windows(out, 'stone', M[2], [0, 40.8], [low, LY + 2.9], [3, 8, 13, 18, 23, 28, 33, 38].map((u) => big(u)), FIELD2, detail, o);
  for (const f of [M[1], M[3]]) {
    const L = f.length;
    const mid = f === M[1] ? 125.1 - zr : zr - 104.3;
    flat(out, 'stone', f, 0, L, low, e, 0, FIELD2);
    fan(out, 'stone', [f.P(0, e), f.P(L, e), f.P(L, top - k * (L - mid) - 0.2), f.P(mid, top - 0.2), f.P(0, top - k * mid - 0.2)], FIELD2);
    if (detail > 0) for (const u of [4, 8]) flat(out, 'white', f, f === M[1] ? L - u - 0.5 : u - 0.5, f === M[1] ? L - u + 0.5 : u + 0.5, LY + 3.6, LY + 5.0, 0.03, WHITE);
  }
  if (detail > 0) for (const u of [-5.4, -1.8, 1.8, 5.4]) wedge(out, R, u, top - k * 7.7, 7.7, k, detail);
  if (detail > 0) for (const u of [-14, -7, 0, 7, 14]) wedge(out, { P: (a, y, d = 0) => R.P(-a, y, -d) }, u, top - k * 7.7, 7.7, k, detail);
  for (const u of [-13.4, 13.4]) for (const s of detail === 0 ? [0] : [-1, 1]) chimney(out, 'stone', LX + u - 0.75, zr + s * 1.1 - (s ? 0.7 : 1.5), LX + u + 0.75, zr + s * 1.1 + (s ? 0.7 : 1.5), top - 1.8, LY + 12.3, FIELD2, detail, { trimColor: STEP });
  // The two arms to the front.
  const a0 = 117.5,
    a1 = 146.4,
    ra = LY + 9.8,
    ka = 0.75;
  for (const s of [-1, 1]) {
    const c = LX + s * 16.6;
    // Ridge line with +d to the court for the south arm's inner side and out for the north arm's.
    const Q = { P: (u, y, d = 0) => [c + d, y, a1 + 0.3 - u] };
    const inner = [9.4, ra - 9.4 * ka],
      outer = [8, ra - 8 * ka];
    gable(out, Q, 0, a1 + 0.3 - a0, s < 0 ? inner : outer, s < 0 ? outer : inner, ra, 0.22, SLATE, WHITE, detail === 0);
    const xo = c + s * 7.6,
      xi = c - s * 6.5; // outer wall, wall behind the veranda
    const [x0, x1] = [Math.min(xo, xi), Math.max(xo, xi)];
    const W = sides(x0, a0, x1, a1);
    const roofAt = (x) => ra - Math.abs(x - c) * ka - 0.2;
    const front = W[0];
    const band = LY + 3.0;
    const door = { u: front.length / 2, half: 0.55, low: LY + 0.02, high: LY + 2.4, slot: 'white', tint: WHITE, shutters: WHITE };
    windows(out, 'stone', front, [0, front.length], [low, band], [big(front.length / 2 - 4, 0.7), door, big(front.length / 2 + 4, 0.7)], FIELD2, detail, o);
    fan(out, 'stone', [front.P(0, band), front.P(front.length, band), front.P(front.length, roofAt(x1)), front.P(c - x0, ra - 0.2), front.P(0, roofAt(x0))], FIELD2);
    if (detail > 0) fan(out, 'white', [front.P(c - x0 - 2.1, ra - 0.22 - 2.1 * ka, 0.06), front.P(c - x0 + 2.1, ra - 0.22 - 2.1 * ka, 0.06), front.P(c - x0, ra - 0.22, 0.06)], WHITE);
    fan(out, 'stone', [W[2].P(0, low), W[2].P(front.length, low), W[2].P(front.length, roofAt(x0)), W[2].P(x1 - c, ra - 0.2), W[2].P(0, roofAt(x1))], FIELD2);
    const outerF = s > 0 ? W[1] : W[3],
      innerF = s > 0 ? W[3] : W[1];
    const along = (L, n, from, to) => Array.from({ length: n }, (_, i) => big(from + ((i + 0.5) * (to - from)) / n)).filter((h) => h.u < L);
    windows(out, 'stone', outerF, [0, outerF.length], [low, roofAt(xo)], along(outerF.length, 5, s > 0 ? 1 : 11.5, s > 0 ? 17.5 : 28), FIELD2, detail, o);
    windows(out, 'stone', innerF, [0, innerF.length], [low, roofAt(xi)], along(innerF.length, 4, s > 0 ? 12 : 1.5, s > 0 ? 27.5 : 17), FIELD2, detail, o);
    // The veranda's white end panel, its posts and beam.
    const xe = c - s * 9.3;
    const V = wallFace([Math.min(xe, xi), a1 - 0.15], [Math.max(xe, xi), a1 - 0.15]);
    const tl = roofAt(Math.min(xe, xi)),
      tr = roofAt(Math.max(xe, xi));
    const vb = LY + 2.35;
    quad4(out, 'white', V.P(0, vb), V.P(V.length, vb), V.P(V.length, tr), V.P(0, tl), WHITE);
    quad4(out, 'white', V.P(V.length, vb, -0.16), V.P(0, vb, -0.16), V.P(0, tl, -0.16), V.P(V.length, tr, -0.16), WHITE);
    for (let i = 0; i < 7; i++) {
      if (detail === 0) continue;
      const z = a1 - 0.25 - i * 2.85;
      abox(out, 'white', [xe + (s > 0 ? 0.05 : -0.27), low, z - 0.11], [xe + (s > 0 ? 0.27 : -0.05), LY + 2.55, z + 0.11], WHITE);
    }
    abox(out, 'stone', [Math.min(xe, xi), low, 125.2], [Math.max(xe, xi), LY, a1], PAVING);
    if (detail > 0) for (let i = 0; i < 3; i++) {
      const I = s > 0 ? { P: (u, y, d = 0) => [c - d, y, u] } : { P: (u, y, d = 0) => [c + d, y, -u] };
      wedge(out, I, s * (132.6 + i * 4.4), ra - 6.2 * ka, 6.2, ka, detail);
      const X = s > 0 ? { P: (u, y, d = 0) => [c + d, y, -u] } : { P: (u, y, d = 0) => [c - d, y, u] };
      wedge(out, X, -s * (131.6 + i * 5), ra - 5.6 * ka, 5.6, ka, detail);
    }
    // The later wings, lower and plainer.
    const b0 = 20.6,
      b1 = s > 0 ? 50.9 : 49.3;
    const zc = 120.3;
    const Z = { P: (u, y, d = 0) => [LX + u, y, zc + d] };
    const [u0, u1] = s > 0 ? [b0, b1 + 0.3] : [-b1 - 0.3, -b0];
    const wt = LY + 7.8,
      we = LY + 3.0,
      kw = (wt - we) / 7.3;
    gable(out, Z, u0, u1, [7.3, we], [7.3, we], wt, 0.22, SLATE, WHITE, detail === 0);
    const Y = sides(LX + Math.min(s * b0, s * b1), zc - 6.9, LX + Math.max(s * b0, s * b1), zc + 6.9);
    const L = Y[0].length;
    windows(out, 'stone', Y[0], [0, L], [low, we], [0.3, 0.45, 0.6, 0.75, 0.9].map((q) => big(s > 0 ? q * L : (1 - q) * L)), FIELD2, detail, o);
    windows(out, 'stone', Y[2], [0, L], [low, we], [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((q) => big(q * L)), FIELD2, detail, o);
    const end = s > 0 ? Y[1] : Y[3];
    windows(out, 'stone', end, [0, end.length], [low, we], [big(3.4), big(10.4)], FIELD2, detail, o);
    fan(out, 'stone', [end.P(0, we), end.P(end.length, we), end.P(end.length, we + 0.4 * kw - 0.2), end.P(end.length / 2, wt - 0.2), end.P(0, we + 0.4 * kw - 0.2)], FIELD2);
    if (detail > 0) for (const q of [0.32, 0.56, 0.8]) {
      wedge(out, Z, s * (b0 + q * (b1 - b0)), wt - kw * 4.4, 4.4, kw, detail);
      wedge(out, { P: (a, y, d = 0) => Z.P(-a, y, -d) }, -s * (b0 + q * (b1 - b0)), wt - kw * 4.4, 4.4, kw, detail);
    }
  }
  // Veranda in front of the main wall.
  abox(out, 'stone', [LX - 10, low, 125.1], [LX + 10, LY - 0.01, 128.1], PAVING);
  for (let i = 0; i < 7; i++) {
    if (detail === 0) continue;
    const u = -7.2 + i * 2.4;
    abox(out, 'white', [LX + u - 0.11, low, 127.5], [LX + u + 0.11, e + 0.05, 127.72], WHITE);
  }
  // The low wall across the court, open in the middle.
  for (const s of [-1, 1]) abox(out, 'stone', [Math.min(LX + s * 1.6, LX + s * 7.1), low, 145.9], [Math.max(LX + s * 1.6, LX + s * 7.1), LY + 0.62, 146.4], FIELD2);
}

function build(out, detail) {
  southWing(out, detail);
  northWing(out, detail);
  middle(out, detail);
  terrace(out, detail);
  library(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const parts = { southWing, northWing, middle, terrace, library };
const OVER = ['stone', 'stucco', 'white', 'slate', 'metal', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
