/**
 * Boston Public Library, Central Library on Copley Square: McKim's palazzo of 1895, thirteen deep arched
 * bays over a plain ground storey, three arched doors between Pratt's seated bronzes, a green copper
 * cresting and a hipped tile roof round an arcaded courtyard; and behind it Philip Johnson's extension
 * of 1972, the same granite and the same eaves in three giant bays a side with lunette windows.
 *
 * Frame (footprint.json): the middle of the McKim building is the origin, +Z faces Dartmouth Street and
 * Copley Square, +X faces Boylston Street. Heights are read from a square-on photograph of the front,
 * scaled by the mapped front of 69.6 m. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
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
    reveal(out, sides, F, o, inner, d, back, sideColor, true);
    pane(out, hole.slot ?? glass, F, inner, back, hole.tint ?? tint);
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


const STONE = rgb('d3cbc0'),
  PALE = rgb('e2dbd0'),
  BAND = rgb('bdb4a8'),
  SHADE = rgb('8f877d'),
  NEW = rgb('d9cfc4'),
  BUFF = rgb('d6bd8c'),
  MARBLE = rgb('eae6dc'),
  TILE = rgb('80605a'),
  COPPER = rgb('6fae9c'),
  IRON = rgb('2f3234'),
  BRONZE = rgb('4a4136'),
  SLATE = rgb('5b6067'),
  DECK = rgb('d9d7d0'),
  GREY = rgb('70747a'),
  GLASS = rgb('39434b'),
  LAWN = rgb('6f8a55');

const G = 0.9; // the terrace the front stands on
const H = 35; // half the width
const D = 34.5; // half the depth
const BAY = 4.78;
const EAVE = G + 19.55;
const RIDGE = 24.4;
const COURT = { x0: -21.5, x1: 21.5, z0: -21.8, z1: 8.8 };

/** One of the great arched bays: splayed jambs, archivolt, tablet and slot window below. */
function greatArches(out, F, L, centres, seals, detail) {
  const holes = centres.map((u) => ({ u, half: 1.62, low: G + 10.45, high: G + 15.55, rise: 1.62, depth: 0.95, inner: { half: 1.22, low: G + 10.7, high: G + 14.8, rise: 1.22 } }));
  punched(out, 'granite', F, [0, L], [G + 8.2, G + 18], holes, STONE, detail, { tint: GLASS, proud: 0.12 });
  if (detail === 0) return;
  centres.forEach((u, i) => {
    archivolt(out, 'granite', F, u, G + 13.93, 1.62, 2.1, detail === 1 ? 0.14 : 0.16, PALE, detail);
    const seal = seals.includes(i);
    if (detail === 1) {
      flat(out, 'granite', F, u - 1.45, u + 1.45, G + 8.5, G + 10.3, 0.1, seal ? MARBLE : BAND);
      return;
    }
    // Tablets of names, or a marble seal over each door.
    fbox(out, 'granite', F, u - 1.5, u + 1.5, G + 8.5, G + 10.35, 0, seal ? 0.16 : 0.07, seal ? MARBLE : BAND, { bottom: true });
    if (!seal) flat(out, 'glass', F, u - 0.19, u + 0.19, G + 8.55, G + 9.25, 0.1, GLASS);
    else {
      disc(out, 'granite', F, u, G + 9.45, 0.62, 0.22, pick(detail, 6, 6, 8, 16), PALE);
      disc(out, 'granite', F, u, G + 9.45, 0.4, 0.26, pick(detail, 6, 6, 8, 16), BAND);
      for (const s of [-1, 1]) fbox(out, 'granite', F, u + s * 1.02 - 0.24, u + s * 1.02 + 0.24, G + 8.65, G + 10.15, 0.16, 0.32, PALE, { bottom: true });
    }
    if (detail === 3) {
      // Iron glazing: uprights, bars and the big crosses.
      const h = { u, half: 1.22, low: G + 10.7, high: G + 14.8, rise: 1.22 };
      sash(out, 'metal', F, h, 4, 4, -0.9, 0.07, IRON);
      for (const [a, b, y, Y] of [[-1.22, 0, 10.7, 12.1], [0, 1.22, 10.7, 12.1], [-1.22, 0, 12.1, 13.5], [0, 1.22, 12.1, 13.5]])
        for (const f of [0, 1]) beam(out, 'metal', F.P(u + (f ? a : b), G + y, -0.88), F.P(u + (f ? b : a), G + Y, -0.88), 0.05, 0.03, IRON);
    }
  });
  // Imposts tie the arches; roundels sit between them.
  const edges = [0, ...centres.flatMap((u) => [u - 1.62, u + 1.62]), L];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i],
      b = edges[i + 1];
    if (detail > 1) fbox(out, 'granite', F, a + (i ? 0.02 : 0), b - (i + 2 < edges.length ? 0.02 : 0), G + 13.72, G + 14.05, 0, 0.18, PALE, { bottom: true });
    else flat(out, 'granite', F, a, b, G + 13.7, G + 14.05, 0.1, PALE);
  }
  if (detail > 1) {
    const mids = [centres[0] - BAY / 2, ...centres.map((u) => u + BAY / 2)];
    for (const u of mids) {
      disc(out, 'granite', F, u, G + 15.85, 0.56, 0.1, pick(detail, 6, 6, 8, 16), SHADE);
      if (detail === 3) disc(out, 'granite', F, u, G + 15.85, 0.4, 0.14, 12, BAND);
    }
  }
}

function groundStorey(out, F, L, centres, doors, detail) {
  const y0 = -1.2,
    y1 = G + 7.2;
  const holes = centres.map((u, i) =>
    doors.includes(i)
      ? { u, half: 1.5, low: G, high: G + 5.9, rise: 1.5, depth: 1.3 }
      : { u, half: 0.62, low: G + 2.75, high: G + 4.95, depth: 0.4 },
  );
  punched(out, 'granite', F, [0, L], [y0, y1], holes, STONE, detail, { tint: GLASS, proud: 0.12 });
  // The plinth stops at the doors.
  const spans = doors.length ? [[-0.4, centres[doors[0]] - 2.35], [centres[doors.at(-1)] + 2.35, L + 0.4]] : [[-0.4, L + 0.4]];
  for (const [a, b] of spans) {
    fbox(out, 'granite', F, a, b, y0, G + 0.95, -0.1, 0.4, STONE);
    if (detail > 1) fbox(out, 'granite', F, a + 0.24, b - 0.24, G + 0.9, G + 1.6, -0.1, 0.16, PALE);
  }
  if (detail === 0) return;
  centres.forEach((u, i) => {
    if (doors.includes(i)) {
      archivolt(out, 'granite', F, u, G + 4.4, 1.5, 2.2, detail === 1 ? 0.13 : 0.2, PALE, detail);
      if (detail > 1) fbox(out, 'granite', F, u - 0.34, u + 0.34, G + 5.85, G + 7.15, 0, 0.42, PALE, { bottom: true });
      if (detail === 3) {
        const h = { u, half: 1.5, low: G, high: G + 5.9, rise: 1.5 };
        sash(out, 'metal', F, h, 6, 4, -1.24, 0.08, IRON);
        flat(out, 'metal', F, u - 1.5, u + 1.5, G + 4.2, G + 4.5, -1.2, IRON);
      }
    } else if (detail > 1) {
      fbox(out, 'granite', F, u - 0.95, u + 0.95, G + 5.0, G + 5.28, 0, 0.16, PALE, { bottom: true });
      fbox(out, 'granite', F, u - 0.95, u + 0.95, G + 2.5, G + 2.74, 0, 0.16, PALE, { bottom: true });
    }
  });
  // Rustication: a few shadowed joints.
  if (detail === 3)
    for (const y of [2.1, 3, 3.9, 4.8, 5.7, 6.5]) {
      let at = 0;
      for (const [i, u] of [...centres.entries(), [-1, L]]) {
        const w = i < 0 ? 0 : doors.includes(i) ? 2.25 : 0.98;
        if (u - w > at + 0.3) flat(out, 'granite', F, at, u - w, G + y - 0.03, G + y + 0.03, 0.02, SHADE);
        at = u + w;
      }
    }
}

const WORDS = 'THE PUBLIC LIBRARY OF THE CITY OF BOSTON BUILT BY THE PEOPLE AND DEDICATED TO THE ADVANCEMENT OF LEARNING AD MDCCCLXXXVIII';

function mckimOutside(out, detail) {
  const [front, right, back, left] = sides(-H, -D, H, D);
  const along = (L, n) => Array.from({ length: n }, (_, i) => L / 2 + (i - (n - 1) / 2) * BAY);
  const thirteen = along(front.length, 13),
    eleven = along(right.length, 11);
  groundStorey(out, front, front.length, thirteen, [5, 6, 7], detail);
  greatArches(out, front, front.length, thirteen, [5, 6, 7], detail);
  for (const F of [right, left]) {
    groundStorey(out, F, F.length, eleven, [], detail);
    greatArches(out, F, F.length, eleven, [], detail);
  }
  flat(out, 'granite', back, 0, back.length, -1.2, G + 18, 0, STONE);
  const plan = rect(-H, -D, H, D);
  // Belt course with its key pattern, frieze panel, cornice and the copper cresting.
  if (detail > 1) {
    sweep(out, 'granite', plan, [[0, G + 7.2], [0.3, G + 7.25], [0.3, G + 7.5], [0.18, G + 7.55], [0.18, G + 8], [0.32, G + 8.05], [0.32, G + 8.25], [0, G + 8.35]], PALE);
    for (const F of [front, right, left]) {
      flat(out, 'granite', F, 0.2, F.length - 0.2, G + 7.62, G + 7.94, 0.21, SHADE);
      if (detail === 3)
        for (let i = 0; i < F.length / 0.9 - 1; i++) flat(out, 'granite', F, 0.4 + i * 0.9, 0.85 + i * 0.9, G + 7.68, G + 7.88, 0.23, PALE);
      flat(out, 'granite', F, 0.8, F.length - 0.8, G + 16.6, G + 17.65, 0.06, PALE);
      flat(out, 'granite', F, 1, F.length - 1, G + 16.72, G + 17.53, 0.08, STONE);
    }
    sweep(out, 'granite', plan, detail === 3
      ? [[0, G + 17.85], [0.16, G + 17.95], [0.16, G + 18.15], [0.3, G + 18.25], [0.3, G + 18.55], [0.42, G + 18.6], [0.5, G + 18.8], [0.95, G + 18.95], [0.95, G + 19.15], [1.05, G + 19.3]]
      : [[0, G + 17.85], [0.3, G + 18.1], [0.4, G + 18.7], [0.95, G + 18.95], [1.05, G + 19.3]], PALE);
  } else {
    sweep(out, 'granite', plan, [[0, G + 7.2], [0.28, G + 7.3], [0.28, G + 8.2], [0, G + 8.3]], BAND);
    sweep(out, 'granite', plan, [[0, G + 17.9], [1.05, G + 18.9], [1.05, G + 19.3]], PALE);
  }
  if (detail === 3) {
    for (const F of [front, right, left]) dentils(out, 'granite', F, 0, F.length, G + 18.28, G + 18.55, 0.28, 0.46, 0.75, 0.38, PALE);
    // The inscription, letter by letter as strokes.
    const n = WORDS.length,
      step = (front.length - 3.4) / n;
    for (let i = 0; i < n; i++) if (WORDS[i] !== ' ') flat(out, 'granite', front, 1.7 + i * step + 0.1, 1.7 + i * step + (WORDS[i] === 'I' ? 0.2 : 0.38), G + 16.9, G + 17.36, 0.1, rgb('a89f93'));
  }
  sweep(out, 'metal', plan, [[1.05, G + 19.3], [1.1, G + 19.85], [0.85, G + 19.85], [0.85, EAVE]], COPPER);
  if (detail > 1)
    for (const F of [front, right, left]) {
      const n = Math.round(F.length / (detail === 3 ? 1.35 : 2.7));
      const w = detail === 3 ? 0.42 : 0.6;
      for (let i = 0; i <= n; i++) {
        const u = -0.8 + ((F.length + 1.6) * i) / n;
        const p = [[u - w, G + 19.84], [u + w, G + 19.84], [u + w * 0.8, G + 20.2], [u, G + 20.45], [u - w * 0.8, G + 20.2]];
        fan(out, 'metal', p.map(([a, y]) => F.P(a, y, 1.09)), COPPER);
        fan(out, 'metal', p.slice().reverse().map(([a, y]) => F.P(a, y, 1.0)), COPPER);
      }
    }
}

function mckimRoof(out, detail) {
  const e = 0.85,
    lip = detail ? 0.4 : 0;
  const at = (x0, z0, x1, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const O = at(-H - e, -D - e, H + e, D + e, EAVE),
    R = at(-24.6, -24.5, 24.6, 24.5, RIDGE),
    R2 = at(-24.6, -24.5, 24.6, 11, RIDGE),
    C = at(COURT.x0 + lip, COURT.z0 + lip, COURT.x1 - lip, COURT.z1 - lip, 21.2);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(out, 'tile', O[k], O[i], R[i], R[k], TILE);
    quad4(out, 'tile', C[i], C[k], R2[k], R2[i], TILE);
  }
  quad4(out, 'metal', [-24.6, RIDGE, 24.5], [24.6, RIDGE, 24.5], [24.6, RIDGE, 11], [-24.6, RIDGE, 11], GREY);
  // Copper ridges on the side wings and the back, skylights on the front deck.
  if (detail > 0) {
    const w = detail > 1 ? 0.35 : 0.5;
    for (const s of [-1, 1]) abox(out, 'metal', [s * 24.6 - w, RIDGE - 0.4, -24.5], [s * 24.6 + w, RIDGE + 0.35, 24.6], COPPER, { bottom: false });
    abox(out, 'metal', [-24.4, RIDGE - 0.4, -24.5 - w], [24.4, RIDGE + 0.35, -24.5 + w], COPPER, { bottom: false });
    for (const x of [-19, -10, -5.5, 5.5, 10, 19]) {
      if (detail === 1 && Math.abs(x) < 6) continue;
      hip(out, 'metal', [x - 1.9, 17.2, x + 1.9, 21.4], RIDGE - 0.02, RIDGE + 1.1, COPPER);
      if (detail > 1) for (const F of [facade([x, 17.2], [-1, 0]), facade([x, 21.4], [1, 0])]) {
        const s = 1.1 / 1.9;
        quad4(out, 'glass', F.P(-1.2, RIDGE + 0.2, -0.25), F.P(1.2, RIDGE + 0.2, -0.25), F.P(0.5, RIDGE + 0.85, -0.85 / s + 0.25), F.P(-0.5, RIDGE + 0.85, -0.85 / s + 0.25), GLASS);
      }
    }
  }
  // The two iron masts at the front corners of the ridge.
  for (const x of [-24.6, 24.6]) {
    if (detail === 0) lathe(out, 'metal', [x, 24.4], [[RIDGE - 0.3, 0.6, 0.6], [RIDGE + 5.6, 0.12, 0.12]], 4, IRON);
    else
      lathe(out, 'metal', [x, 24.4], [
        [RIDGE - 0.3, 0.75, 0.75],
        [RIDGE + 0.7, 0.45, 0.45],
        [RIDGE + 1, 0.7, 0.7],
        [RIDGE + 1.5, 0.3, 0.3],
        [RIDGE + 2.2, 0.42, 0.42],
        [RIDGE + 2.7, 0.14, 0.14],
        [RIDGE + 5.8, 0.06, 0.06],
      ], pick(detail, 4, 5, 6, 10), IRON);
  }
}

/** One wall of the courtyard: arcade, two rows of small windows, arched windows, cornice. */
function courtWall(out, F, L, n, detail, arcade = true) {
  const step = L / n;
  const us = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  const r = Math.min(1.45, step * 0.4);
  const low = us.map((u) => (arcade ? { u, half: r, low: 0.62, high: 5.9, rise: r, depth: 3, slot: 'granite', tint: rgb('8d7f68') } : { u, half: 0.65, low: 2, high: 4.4 }));
  punched(out, 'granite', F, [0, L], [0, 7], detail === 0 && !arcade ? [] : low, arcade ? MARBLE : BUFF, detail, { tint: GLASS, plain: detail < 3 && !arcade });
  if (arcade && detail > 1)
    for (let i = 0; i <= n; i++) {
      const [x, , z] = F.P(i * step, 0, 0.1);
      if (i > 0 && i < n) column(out, 'granite', x, z, 0.36, 0.62, 4.45, detail, MARBLE);
    }
  if (detail > 0) fbox(out, 'granite', F, 0, L, 6.75, 7.15, -0.1, 0.35, MARBLE, { bottom: true });
  if (detail > 2) balustrade(out, 'granite', F, 0.1, L - 0.1, 7.15, 7.95, 0.33, 3, MARBLE, { thick: 0.22, pitch: 0.6, width: 0.2 });
  if (detail < 2) {
    punched(out, 'granite', F, [0, L], [7, 21.2], us.map((u) => ({ u, half: 1.1, low: 14.6, high: 18.4, rise: 1.1 })), BUFF, detail, { tint: GLASS, steps: detail + 1 });
    return;
  }
  for (const [y, Y, a, b] of [[7, 10.2, 8.4, 9.8], [10.2, 13.6, 11, 12.5]])
    punched(out, 'granite', F, [0, L], [y, Y], us.map((u) => ({ u, half: 0.52, low: a, high: b })), BUFF, detail, { tint: GLASS, depth: 0.2, plain: detail < 3 });
  const arches = us.map((u) => ({ u, half: 1.1, low: 14.6, high: 18.4, rise: 1.1 }));
  punched(out, 'granite', F, [0, L], [13.6, 21.2], arches, BUFF, detail, { tint: GLASS, depth: 0.3 });
  fbox(out, 'granite', F, 0, L, 13.4, 13.75, 0, 0.18, MARBLE, { bottom: true });
  for (const h of arches) {
    archivolt(out, 'granite', F, h.u, 17.3, 1.1, 1.42, 0.1, MARBLE, detail);
    if (detail === 3) sash(out, 'metal', F, h, 3, 3, -0.27, 0.07, MARBLE);
  }
}

function courtyard(out, detail) {
  const { x0, x1, z0, z1 } = COURT;
  const S = { x: 8, z: 0.6 },
    lip = detail ? 0.4 : 0;
  courtWall(out, facade([x0, z0], [1, 0]), x1 - x0, 11, detail);
  courtWall(out, facade([x1, z0], [0, 1]), z1 - z0, 8, detail);
  courtWall(out, facade([x0, z1], [0, -1]), z1 - z0, 8, detail);
  const F = facade([x1, z1], [-1, 0]);
  courtWall(out, F, x1 - S.x, 3, detail, false);
  courtWall(out, facade([-S.x, z1], [-1, 0]), x1 - S.x, 3, detail, false);
  // The staircase stands forward into the court.
  courtWall(out, facade([S.x, S.z], [-1, 0]), 2 * S.x, 5, detail, false);
  courtWall(out, facade([S.x, z1], [0, -1]), z1 - S.z, 2, detail, false);
  courtWall(out, facade([-S.x, S.z], [0, 1]), z1 - S.z, 2, detail, false);
  const y = 21.2;
  const roof = [[-S.x - lip, y, S.z - lip], [S.x + lip, y, S.z - lip]];
  tri(out, 'tile', roof[1], roof[0], [0, 24.2, S.z + 7.6], TILE);
  tri(out, 'tile', roof[0], [-S.x - lip, y, z1 + 0.2], [0, 24.2, S.z + 7.6], TILE);
  tri(out, 'tile', [-S.x - lip, y, z1 + 0.2], [0, 24.2, 11], [0, 24.2, S.z + 7.6], TILE);
  tri(out, 'tile', [S.x + lip, y, z1 + 0.2], roof[1], [0, 24.2, S.z + 7.6], TILE);
  tri(out, 'tile', [0, 24.2, 11], [S.x + lip, y, z1 + 0.2], [0, 24.2, S.z + 7.6], TILE);
  if (detail > 0) for (const [W, L] of [
    [facade([x0, z0], [1, 0]), x1 - x0],
    [facade([x1, z0], [0, 1]), z1 - z0],
    [facade([x0, z1], [0, -1]), z1 - z0],
    [F, x1 - S.x + 0.1],
    [facade([-S.x + 0.1, z1], [-1, 0]), x1 - S.x + 0.1],
    [facade([S.x + 0.4, S.z], [-1, 0]), 2 * S.x + 0.8],
    [facade([S.x, z1], [0, -1]), z1 - S.z],
    [facade([-S.x, S.z], [0, 1]), z1 - S.z],
  ])
    fbox(out, 'granite', W, 0, L, 20.4, 21.21, -0.05, 0.42, MARBLE, { bottom: true });
  // Paving, beds and the square pool with its bronze Bacchante.
  quad4(out, 'granite', [x0, 0.6, z1], [x1, 0.6, z1], [x1, 0.6, z0], [x0, 0.6, z0], rgb('c9b79d'));
  if (detail === 0) return;
  const cz = -10.5;
  for (const sx of [-1, 1])
    for (const [a, b] of [[z0 + 3, cz - 5], [cz + 5, S.z - 2.5]]) {
      const [l, r] = sx < 0 ? [x0 + 3.2, -4.4] : [4.4, x1 - 3.2];
      abox(out, 'metal', [l, 0.5, a], [r, 0.72, b], LAWN, { bottom: false });
    }
  abox(out, 'granite', [-3.6, 0.5, cz - 3.6], [3.6, 1, cz + 3.6], MARBLE, { bottom: false });
  quad4(out, 'glass', [-3.1, 1.06, cz + 3.1], [3.1, 1.06, cz + 3.1], [3.1, 1.06, cz - 3.1], [-3.1, 1.06, cz - 3.1], rgb('4f6b70'));
  if (detail > 1) {
    lathe(out, 'granite', [0, cz], [[1, 0.6, 0.6], [1.9, 0.5, 0.5]], detail === 3 ? 12 : 6, MARBLE);
    lathe(out, 'metal', [0, cz], [[1.9, 0.3, 0.3], [2.9, 0.18, 0.18], [3.3, 0.26, 0.26], [3.5, 0.1, 0.1], [3.75, 0.13, 0.13], [3.9, 0, 0]], detail === 3 ? 8 : 5, BRONZE);
  }
}

/** Steps, terrace, the two seated bronzes and the iron lanterns of the entrance. */
function approach(out, detail) {
  abox(out, 'granite', [-33.6, -1.2, D - 0.2], [33.6, G, D + 4.6], PALE, { bottom: false });
  const n = pick(detail, 1, 2, 3, 6);
  for (let i = 0; i < n; i++) {
    const y = (G * (n - i)) / (n + 1);
    abox(out, 'granite', [-33.6, -1.2, D + 4.5 + i * (2.1 / n)], [33.6, y, D + 4.6 + (i + 1) * (2.1 / n)], PALE, { bottom: false });
  }
  if (detail === 0) return;
  for (const x of [-11.4, 11.4]) {
    const z = D + 1.9;
    abox(out, 'granite', [x - 3.4, G - 0.05, z - 1.1], [x + 3.4, G + 1.35, z + 1.1], PALE, { bottom: false });
    const s = pick(detail, 4, 4, 5, 10);
    // Seated figure: chair, robed lap and shins, torso, arms, head.
    abox(out, 'metal', [x - 0.85, G + 1.3, z - 0.95], [x + 0.85, G + 2.6, z + 0.35], BRONZE, { bottom: false });
    lathe(out, 'metal', [x, z + 0.55], [[G + 1.3, 0.72, 0.42], [G + 2.65, 0.62, 0.36], [G + 2.75, 0.2, 0.1]], s, BRONZE);
    lathe(out, 'metal', [x, z - 0.25], [[G + 2.5, 0.62, 0.5], [G + 3.3, 0.55, 0.42], [G + 3.75, 0.62, 0.36], [G + 3.95, 0.16, 0.16], [G + 4.05, 0.22, 0.24], [G + 4.35, 0.24, 0.26], [G + 4.55, 0.06, 0.06]], s, BRONZE);
    if (detail > 1) for (const e of [-1, 1]) beam(out, 'metal', [x + e * 0.62, G + 3.6, z - 0.2], [x + e * 0.72, G + 2.75, z + 0.45], 0.2, 0.2, BRONZE);
  }
  if (detail < 2) return;
  const F = facade([0, D], [1, 0]);
  for (const u of [-7.55, -2.39, 2.39, 7.55]) {
    beam(out, 'metal', F.P(u, G + 3.6, 0), F.P(u, G + 3.9, 1.05), 0.12, 0.12, IRON);
    const lamp = (du, d, y, r, h) => {
      const [x, , z] = F.P(u + du, 0, d);
      lathe(out, 'metal', [x, z], [[y, 0.05, 0.05], [y + h * 0.3, r, r], [y + h * 0.62, r, r], [y + h * 0.75, r * 0.4, r * 0.4], [y + h, 0, 0]], detail === 3 ? 8 : 4, IRON);
    };
    lamp(0, 1.05, G + 3.8, 0.34, 2.4);
    for (const [du, d] of [[-0.62, 1.05], [0.62, 1.05], [0, 1.6], [-0.4, 0.6], [0.4, 0.6]].slice(0, detail === 3 ? 5 : 2)) {
      lamp(du, d, G + 3.5, 0.2, 1.1);
      if (detail === 3) beam(out, 'metal', F.P(u, G + 3.75, 1.05), F.P(u + du, G + 3.6, d), 0.07, 0.07, IRON);
    }
  }
}

/** Philip Johnson's extension: slab piers, a glass ground floor, a lunette and a slot under a deep parapet. */
function johnsonWall(out, F, L, detail) {
  const top = 20,
    bay = L / 3;
  if (detail === 0) {
    flat(out, 'granite', F, 0, L, -1.2, top, 0, NEW);
    for (let i = 0; i < 3; i++) {
      const u = (i + 0.5) * bay;
      flat(out, 'glass', F, u - 9.2, u + 9.2, 0.3, 6.3, 0.14, GLASS);
      flat(out, 'glass', F, u - 9.2, u + 9.2, 14.2, 15.5, 0.14, GLASS);
      pane(out, 'glass', F, outline({ u, half: 6.4, low: 8.6, high: 12.9, rise: 4.3 }, 2), 0.14, GLASS);
    }
    return;
  }
  const deep = 0.8;
  for (let i = 0; i < 3; i++) {
    const u = (i + 0.5) * bay,
      w = bay / 2 - 2.2;
    pierced(out, 'granite', F, [i * bay, (i + 1) * bay], [15.6, top], [], NEW);
    flat(out, 'granite', F, i * bay, u - w, -1.2, 15.6, 0, NEW);
    flat(out, 'granite', F, u + w, (i + 1) * bay, -1.2, 15.6, 0, NEW);
    // The infill lies back behind the piers, their edges splayed.
    const o = outline({ u, half: w, low: -1.2, high: 15.6 }, 1),
      b = outline({ u, half: w - 0.5, low: -1.2, high: 15.6 }, 1);
    reveal(out, 'granite', F, o, b, 0, -deep, NEW);
    const q = w - 0.5;
    const steps = pick(detail, 2, 3, 4, 10);
    pierced(out, 'granite', F, [u - q, u + q], [-1.2, 6.8], [{ u, half: q - 0.02, low: 0.2, high: 6.3, depth: 1.4 }], NEW, { d: -deep, tint: GLASS });
    pierced(out, 'granite', F, [u - q, u + q], [6.8, 13.9], [{ u, half: 6.4, low: 8.6, high: 12.9, rise: 4.3, depth: 1.1, inner: { half: 5.8, high: 12.3, rise: 3.7 } }], NEW, { d: -deep, tint: GLASS, steps });
    pierced(out, 'granite', F, [u - q, u + q], [13.9, 15.6], [{ u, half: q - 0.02, low: 14.2, high: 15.5, depth: 1 }], NEW, { d: -deep, tint: GLASS });
    if (detail < 2) continue;
    const bar = detail === 3 ? 0.12 : 0.18;
    const cols = detail === 3 ? 8 : 4;
    for (let k = 1; k < cols; k++) flat(out, 'metal', F, u - q + (2 * q * k) / cols - bar / 2, u - q + (2 * q * k) / cols + bar / 2, 0.2, 6.3, -deep - 1.34, IRON);
    sash(out, 'metal', F, { u, half: 5.8, low: 8.6, high: 12.3, rise: 3.7 }, detail === 3 ? 10 : 5, 1, -deep - 1.04, bar, IRON);
    // The shadow groove down each pier.
    for (const s of [-1, 1]) flat(out, 'granite', F, u + s * (w + 0.55) - 0.09, u + s * (w + 0.55) + 0.09, -1.2, top - 0.3, 0.03, SHADE);
    if (detail === 3) for (const y of [16.7, 18.1, 19.3]) flat(out, 'granite', F, i * bay, (i + 1) * bay, y - 0.03, y + 0.03, 0.04, BAND);
  }
}

function johnson(out, detail) {
  const x0 = -36,
    x1 = 35,
    z0 = -112,
    z1 = -43.3;
  const [front, right, back, left] = sides(x0, z0, x1, z1);
  for (const F of [right, back, left]) johnsonWall(out, F, F.length, detail);
  flat(out, 'granite', front, 0, front.length, -1.2, 20, 0, NEW);
  hip(out, 'metal', [x0, z0, x1, z1], 20, RIDGE - 0.2, SLATE, { run: 8.8, deckColor: DECK });
  // Roof lights over the great hall, and the plant along the old building.
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2 - 1;
  for (const x of [-5.4, 0, 5.4]) {
    if (detail > 0) abox(out, 'metal', [cx + x - 2.4, RIDGE - 0.3, cz - 5.6], [cx + x + 2.4, RIDGE + 0.5, cz + 5.6], IRON, { bottom: false });
    else if (x === 0) abox(out, 'metal', [cx - 7.8, RIDGE - 0.3, cz - 5.6], [cx + 7.8, RIDGE + 0.5, cz + 5.6], IRON, { bottom: false });
  }
  if (detail > 0) for (const [a, b, c, h] of [[-20, -56, 5, 2.2], [-11, -55, 3, 1.4], [12, -56, 6, 1.6]]) abox(out, 'metal', [a, RIDGE - 0.3, b], [a + c, RIDGE - 0.2 + h, b + 3], DECK, { bottom: false });
  // The link between the two buildings.
  abox(out, 'granite', [-30, -1.2, z1 - 0.1], [30, 17.6, -D + 0.1], NEW, { bottom: false });
  if (detail > 0) quad4(out, 'metal', [-30, 17.66, -D], [30, 17.66, -D], [30, 17.66, z1], [-30, 17.66, z1], GREY);
}

function build(out, detail) {
  mckimOutside(out, detail);
  mckimRoof(out, detail);
  courtyard(out, detail);
  approach(out, detail);
  johnson(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['granite', 'tile', 'metal', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
