/**
 * The Greenbrier, White Sulphur Springs, West Virginia: the white resort hotel among its lawns. The tall
 * middle block with its attic was built in 1910-1913 (Frederick Sterner); the North Entrance's portico,
 * colonnade and wings came in 1930-1931 (Philip Small), the wings to the south-east and the halls at the
 * back over the following decades.
 *
 * Frame (footprint.json): +X runs south-east along the middle block, -Z north-east to the oval garden
 * before the front entrance, -X to the court of the North Entrance, +Z up the hill. Y = 0 is the ground at
 * the front entrance, 588 m; the North Entrance lies 3.7 m lower and the hill rises to +8 m behind.
 * The plan is read from public-domain aerial photographs, corrected for their lean; storeys come from
 * photographs scaled by the 16 m wide porticoes. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const WHITE = rgb('e8e9e5'),
  PALE = rgb('f0f0ec'),
  SHADE = rgb('b9bcba'),
  SOFFIT = rgb('8fa9b4'),
  DUSK = rgb('4a4f52');
const TAN = rgb('b5a994'),
  ASPHALT = rgb('565b5f'),
  SHINGLE = rgb('6a6e70'),
  MEMBRANE = rgb('c9cac6'),
  AWNING = rgb('1f5b4e');
const GLASS = rgb('39424a'),
  BLUR = rgb('9da2a4');

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });

/** A convex flat polygon turned to face `dir`. */
function facing(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, steps, rise = 1) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a < 1e-3) continue;
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one opening: front at dA, back at dB; the sill closes it. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    if (Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1]) < 1e-4) continue;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A classical column: base, shaft with entasis and a flaring capital; a plain shaft at low detail. */
const column = (out, slot, x, z, y, Y, r, sides, color) =>
  lathe(out, slot, [x, z], sides > 7
    ? [[y, r * 1.38, r * 1.38], [y + r * 0.5, r * 1.38, r * 1.38], [y + r * 0.75, r, r], [Y - r * 2.4, r * 0.86, r * 0.86], [Y - r * 2.3, r * 0.98, r * 0.98], [Y - r * 1.2, r * 1.02, r * 1.02], [Y - r * 0.3, r * 1.42, r * 1.42], [Y, r * 1.42, r * 1.42]]
    : sides > 4
      ? [[y, r * 1.25, r * 1.25], [y + r * 0.6, r, r], [Y - r * 1.8, r * 0.88, r * 0.88], [Y, r * 1.3, r * 1.3]]
      : [[y, r, r], [Y, r, r]], sides, color, { capTop: false, rotation: Math.PI / sides });

/** Four walls, open above and below. */
function walls(out, slot, [x0, z0, x1, z1], y, Y, color) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]])
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
}
const deck = (out, slot, [x0, z0, x1, z1], y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** A roof over [x0, z0, x1, z1] running along `axis`; each end is a hip of that run, or a gable (0)
 * closed with `gable` [slot, color]. */
function roof(out, slot, [x0, z0, x1, z1], y, Y, axis, color, { hips = [null, null], over = 0.35, ridge, gable } = {}) {
  const P = (a, h, c) => (axis === 'x' ? [a, h, c] : [c, h, a]);
  const [A, B, C, D] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = ridge ?? (C + D) / 2,
    [ha, hb] = hips.map((v) => (v === null ? Math.min((D - C) / 2, (B - A) / 2 - 0.05) : v)),
    a0 = ha ? A - over : A,
    b0 = hb ? B + over : B,
    c = C - over,
    d = D + over,
    side = (s) => P(0, 0.7, s);
  const ra = P(A + ha, Y, m),
    rb = P(B - hb, Y, m);
  facing(out, slot, [P(a0, y, d), P(b0, y, d), rb, ra], side(1), color);
  facing(out, slot, [P(a0, y, c), P(b0, y, c), rb, ra], side(-1), color);
  if (ha) facing(out, slot, [P(a0, y, c), P(a0, y, d), ra], P(-1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(A, y, C), P(A, y, D), ra], P(-1, 0, 0), gable[1]);
  if (hb) facing(out, slot, [P(b0, y, c), P(b0, y, d), rb], P(1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(B, y, C), P(B, y, D), rb], P(1, 0, 0), gable[1]);
}

/** A wall plane at x or z = `at` facing `dir`, between a and b on the other axis: the facade and its u span. */
function front(plane, at, dir, a, b) {
  const F = plane === 'x' ? facade([at, 0], [0, -dir]) : facade([0, at], [dir, 0]);
  const k = plane === 'x' ? -dir : dir;
  return { F, u0: Math.min(k * a, k * b), u1: Math.max(k * a, k * b), k };
}

/**
 * A wall u0..u1, y0..y1 at depth d with rectangular windows: `cols` are [middle, half width], `rows` are
 * [sill, head]. Nearby each window is a hole with reveals and glass set back; farther off the wall is
 * whole and the glass lies on it.
 */
function punched(out, slot, F, [u0, u1], [y0, y1], cols, rows, detail, color, { depth = 0.35, glass = GLASS, shade = SHADE, d = 0, bars = 1, cross = 1, proud = 0.1, frame = PALE, glassSlot = 'glass' } = {}) {
  if (detail < 3) {
    flat(out, slot, F, u0, u1, y0, y1, d, color);
    if (detail > 0) for (const [u, h] of cols) for (const [a, b] of rows) flat(out, glassSlot, F, u - h, u + h, a, b, d + proud, glass);
    return;
  }
  let at = u0;
  for (const [u, h] of cols) {
    if (u - h > at + 1e-3) flat(out, slot, F, at, u - h, y0, y1, d, color);
    at = u + h;
    let y = y0;
    for (const [a, b] of rows) {
      if (a > y + 1e-3) flat(out, slot, F, u - h, u + h, y, a, d, color);
      y = b;
      const o = [[u - h, a], [u - h, b], [u + h, b], [u + h, a]];
      reveal(out, slot, F, o, o, d, d - depth, shade);
      flat(out, glassSlot, F, u - h, u + h, a, b, d - depth, glass);
      for (let i = 1; i <= bars; i++) {
        const m = u - h + (2 * h * i) / (bars + 1);
        flat(out, 'trim', F, m - 0.05, m + 0.05, a, b, d - depth + 0.06, frame);
      }
      for (let i = 1; i <= cross; i++) {
        const m = a + ((b - a) * i) / (cross + 1);
        flat(out, 'trim', F, u - h, u + h, m - 0.05, m + 0.05, d - depth + 0.06, frame);
      }
    }
    if (y1 > y + 1e-3) flat(out, slot, F, u - h, u + h, y, y1, d, color);
  }
  if (u1 > at + 1e-3) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A moulding along a wall: a box up close, a strip farther off. */
const course = (out, F, u0, u1, y, Y, d, detail, color = PALE, slot = 'trim') =>
  detail > 1
    ? fbox(out, slot, F, u0, u1, y, Y, -0.05, d, color, { bottom: true })
    : flat(out, slot, F, u0, u1, y, Y, Math.max(0.12, d * 0.6), color);

/** Edges of an outward ring as facades, with how far each end may run on: +1 at an outer corner, -1 at an inner one. */
function edges(ring) {
  const r = outwardRing(ring),
    n = r.length;
  const turn = (i) => {
    const a = r[(i + n - 1) % n],
      b = r[i],
      c = r[(i + 1) % n];
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0 ? 1 : -1;
  };
  return r.map((p, i) => ({ ...wallFace(p, r[(i + 1) % n]), a: turn(i), b: turn((i + 1) % n) }));
}

/** A moulding round a ring: boxes with closed corners up close, strips farther off. */
function ringCourse(out, ring, y, Y, d, detail, color = PALE, slot = 'trim', back = 0.05) {
  for (const e of edges(ring)) {
    const u0 = e.a > 0 ? -d : d,
      u1 = e.length + (e.b > 0 ? d : back);
    if (u1 - u0 < 0.05) continue;
    if (detail > 1) fbox(out, slot, e, u0, u1, y, Y, -back, d, color, { bottom: true });
    else {
      flat(out, slot, e, u0, u1, y, Y, d, color);
      quad4(out, slot, e.P(u0, Y, d), e.P(u1, Y, d), e.P(u1, Y, -back), e.P(u0, Y, -back), color);
    }
  }
}

/** A balustrade standing on a ring: piers, rails and balusters up close, a panelled wall farther off. */
function balustrade(out, ring, y, Y, detail, { bay = 3.8, back = 0.45, set = 0, dark = SHADE, color = PALE } = {}) {
  for (const e of edges(ring)) {
    const u0 = e.a > 0 ? set : -set - back,
      u1 = e.length - (e.b > 0 ? set : -set - back);
    if (u1 - u0 < 0.3) continue;
    if (detail < 3) {
      fbox(out, 'trim', e, u0, u1, y, Y, -set - back, -set, color);
      if (detail === 2 && u1 - u0 > 3) {
        const n = Math.max(1, Math.round((u1 - u0) / bay)), w = (u1 - u0) / n;
        for (let i = 0; i < n; i++) flat(out, 'trim', e, u0 + w * i + 0.6, u0 + w * (i + 1) - 0.6, y + 0.4, Y - 0.35, -set + 0.07, dark);
      }
      continue;
    }
    const n = u1 - u0 > 3 ? Math.max(1, Math.round((u1 - u0) / bay)) : 0;
    if (!n) {
      fbox(out, 'trim', e, u0, u1, y, Y, -set - back, -set, color);
      continue;
    }
    const w = (u1 - u0) / n;
    fbox(out, 'trim', e, u0, u1, y, y + 0.35, -set - back, -set, color);
    fbox(out, 'trim', e, u0, u1, Y - 0.25, Y, -set - back, -set, color, { bottom: true });
    for (let i = 0; i <= n; i++) {
      const a = Math.max(u0, u0 + w * i - 0.55),
        b = Math.min(u1, u0 + w * i + 0.55);
      fbox(out, 'trim', e, a, b, y + 0.35, Y - 0.25, -set - back + 0.04, -set - 0.04, color);
    }
    for (let i = 0; i < n; i++) {
      const a = u0 + w * i + 0.55,
        k = Math.max(1, Math.round((w - 1.1) / 0.58));
      for (let j = 0; j < k; j++) {
        const m = a + ((w - 1.1) * (j + 0.5)) / k;
        flat(out, 'trim', e, m - 0.13, m + 0.13, y + 0.35, Y - 0.25, -set - back / 2, color);
      }
    }
  }
}

const FOOT = -8;
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** One storey-banded body on a ring: walls with rows of windows, a cornice, and a roof with its coping.
 * `bare(x, z)` leaves out the edges whose middle lies against another body, `plain(x, z)` their windows. */
function mass(out, detail, ring, { foot = FOOT, top, rows = [], bare = () => false, plain = () => false, cornice, pitch = 3.35, half = 0.52, roofing = MEMBRANE, cap = true, lip = 0.3 }) {
  for (const e of edges(ring)) {
    const [mx, , mz] = e.P(e.length / 2, 0, 0);
    if (bare(mx, mz)) continue;
    const n = plain(mx, mz) ? 0 : Math.max(0, Math.round((e.length - 1.4) / pitch));
    const w = e.length / Math.max(1, n);
    if (detail === 1 && n) {
      // Farther off three windows blur into one paler pane.
      flat(out, 'wall', e, 0, e.length, foot, top, 0, WHITE);
      const g = Math.max(1, Math.round(n / 3)),
        q = e.length / g;
      for (const [a, b] of rows) for (let i = 0; i < g; i++) flat(out, 'glass', e, q * i + q * 0.14, q * (i + 1) - q * 0.14, a, b, 0.14, BLUR);
      continue;
    }
    const cols = Array.from({ length: n }, (_, i) => [w * (i + 0.5), half]);
    punched(out, 'wall', e, [0, e.length], [foot, top], cols, n ? rows : [], detail, WHITE, { bars: 0, cross: 1, depth: 0.28 });
    if (cornice && detail > 0) {
      const [y, Y, d] = cornice;
      const [u0, u1] = [e.a > 0 ? -d : d, e.length + (e.b > 0 ? d : 0.05)];
      if (detail > 1) fbox(out, 'trim', e, u0, u1, y, Y, -0.05, d, PALE, { bottom: true });
      else flat(out, 'trim', e, u0, u1, y, Y, 0.3, SHADE);
    }
  }
  if (!cap) return;
  extrude(out, 'roof', ring, top - 0.4, top, roofing);
  if (detail > 1) ringCourse(out, ring, top - 0.28, top + lip, 0.12, detail, PALE, 'trim', 0.42);
}

/** A gable-ended temple front on a facade: columns from y to Y on pedestals, entablature, pediment, and the
 * roof that runs `deep` back. `u` is its middle, `half` its half width, `d` the plane of the columns. */
function portico(out, F, u, half, { y, Y, apex, d, deep, lunette }, detail) {
  const eave = Y + 1.45;
  for (let i = 0; i < 4; i++) {
    const at = u - half + 0.95 + ((2 * half - 1.9) * i) / 3;
    const [x, , z] = F.P(at, 0, d - 0.95);
    if (detail > 0) fbox(out, 'trim', F, at - 0.85, at + 0.85, y, y + 1.4, d - 1.8, d - 0.1, PALE);
    column(out, 'trim', x, z, detail > 0 ? y + 1.4 : y, Y + 0.02, 0.66, pick(detail, 3, 5, 10, 14), PALE);
  }
  // Entablature with its soffit, and the pediment's two faces.
  fbox(out, 'trim', F, u - half, u + half, Y, eave - 0.35, d - deep, d, PALE);
  facing(out, 'trim', [F.P(u - half, Y, d - deep), F.P(u + half, Y, d - deep), F.P(u + half, Y, d), F.P(u - half, Y, d)], [0, -1, 0], SOFFIT);
  const w = half + 0.55,
    o = d + 0.55;
  fbox(out, 'trim', F, u - w, u + w, eave - 0.35, eave, d - deep, o, PALE, { bottom: true });
  const face = [F.P(u - half, eave, d), F.P(u + half, eave, d), F.P(u, apex - 0.35, d)];
  const n = F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]);
  facing(out, 'trim', face, n, WHITE);
  for (const s of [-1, 1]) {
    const [a, b, c, e] = [F.P(u + s * w, eave, o), F.P(u + s * w, eave, d - deep), F.P(u, apex, d - deep), F.P(u, apex, o)];
    facing(out, 'roof', [a, b, c, e], [0, 1, 0], SHINGLE);
    if (detail > 0) {
      // The raking cornice: its front edge and its underside.
      facing(out, 'trim', [F.P(u + s * w, eave, o), F.P(u, apex, o), F.P(u, apex - 0.6, o), F.P(u + s * (w - 1.6), eave, o)], n, PALE);
      facing(out, 'trim', [F.P(u, apex - 0.6, o), F.P(u + s * (w - 1.6), eave, o), F.P(u + s * (w - 1.6), eave, d), F.P(u, apex - 0.6, d)], [0, -1, 0], SHADE);
    }
  }
  if (detail < 2) return;
  const base = eave + 0.45;
  if (lunette) {
    const k = pick(detail, 4, 4, 6, 12);
    const head = roundArch(2.9, k).map(([a, q]) => [u + a, base + q * 0.62]);
    pane(out, 'glass', F, head, d + 0.06, GLASS);
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 1.35 - 0.16, u + s * 1.35 + 0.16, base, base + 1.62, d + 0.12, PALE);
  } else {
    const k = pick(detail, 8, 8, 10, 20);
    const ring = Array.from({ length: k }, (_, i) => [u - Math.cos((2 * Math.PI * i) / k) * 1.15, eave + 1.5 + Math.sin((2 * Math.PI * i) / k) * 0.75]);
    pane(out, 'glass', F, ring, d + 0.08, GLASS);
  }
}

/** A wall with round-headed openings, dark inside. */
function arcade(out, F, [u0, u1], [y0, y1], middles, half, low, spring, detail, dark = DUSK) {
  if (detail < 2) {
    flat(out, 'wall', F, u0, u1, y0, y1, 0, WHITE);
    if (detail) for (const m of middles) pane(out, 'glass', F, arch(m, half, low, spring, 4), 0.12, dark);
    return;
  }
  let at = u0;
  middles.forEach((m, i) => {
    const next = i + 1 < middles.length ? (m + middles[i + 1]) / 2 : u1;
    const steps = detail === 3 ? 10 : 6;
    const a = arch(m, half, low, spring, steps);
    pierced(out, 'wall', F, [at, next], [y0, y1], a, 0, WHITE);
    reveal(out, 'wall', F, a, a, 0, -0.5, SHADE);
    pane(out, 'glass', F, a, -0.5, dark);
    if (detail === 3) {
      flat(out, 'trim', F, m - 0.05, m + 0.05, low, spring + half, -0.43, PALE);
      flat(out, 'trim', F, m - half, m + half, spring - 0.06, spring + 0.06, -0.43, PALE);
    }
    at = next;
  });
}

// ------------------------------------------------------------------------------ the North Entrance
const LOW_ROWS = [[-2.1, -0.5], [1.1, 2.8], [4.1, 5.8], [7.1, 8.8], [10.1, 11.7]];
const CORNICE = [12.5, 13.3, 0.6];
const COURT = -48.85; // the middle of its court
const FRONT = -120.4; // the terrace's and the colonnade's face

function north(out, detail) {
  const body = [[-132.4, -90.6], [-99.4, -90.6], [-99.4, -56.6], [-86, -56.6], [-86, -40.6], [-99.4, -40.6], [-99.4, -6.6], [-132.4, -6.6], [-132.4, -22.6], [-115.5, -22.6], [-115.5, -75.6], [-132.4, -75.6]];
  const recess = (x) => Math.abs(x + 115.5) < 0.1;
  mass(out, detail, body, { top: 13.3, rows: LOW_ROWS, cornice: CORNICE, bare: (x) => recess(x) || Math.abs(x + 86) < 0.1, cap: false });
  extrude(out, 'roof', body, 12.9, 13.3, ASPHALT);
  // The attic storey stands flush over the wings and the link, and back from the colonnade over the middle.
  const upper = [[15, 16.6]];
  for (const r of [rect(-132.4, -22.6, -99.4, -6.6), rect(-132.4, -90.6, -99.4, -75.6)]) mass(out, detail, r, { foot: 13.3, top: 17.7, rows: upper });
  mass(out, detail, rect(-99.4, -56.6, -86, -40.6), { foot: 13.3, top: 17.7, rows: upper, bare: (x) => Math.abs(x + 86) < 0.1 });
  mass(out, detail, rect(-112.4, -71.6, -102.4, -26.6), { foot: 13.3, top: 17, rows: [[14.7, 15.8]] });
  if (detail > 1) for (const z of [-18.4, -80.2]) box(out, 'roof', [-112, 17.7, z - 2.3], [-103, 18.7, z + 2.3], AWNING);
  // The terrace, the wall behind the columns, and the porch's blue ceiling.
  const T = front('x', FRONT, -1, -75.6, -22.6),
    c = T.k * COURT;
  const side = [11.2, 16, 20.8, 25].slice(0, 3);
  arcade(out, T.F, [T.u0, c - 8], [FOOT, 0.2], side.map((s) => c - s - 0.8).reverse(), 1.15, -4.4, -2.3, detail);
  arcade(out, T.F, [c + 8, T.u1], [FOOT, 0.2], side.map((s) => c + s + 0.8), 1.15, -4.4, -2.3, detail);
  deck(out, 'roof', [FRONT, -75.6, -115.5, -22.6], 0.2, SHADE);
  const W = front('x', -115.5, -1, -75.6, -22.6);
  const cols = [];
  for (const s of [-1, 1]) for (const b of [9.6, 11.5, 14.1, 15.9, 18.8, 20.6, 23.3, 25.1]) cols.push([c + s * b, 0.55]);
  for (const b of [-4.7, 0, 4.7]) cols.push([c + b, 0.75]);
  cols.sort((a, b) => a[0] - b[0]);
  if (detail === 1) {
    flat(out, 'wall', W.F, W.u0, W.u1, 0.2, 12, 0, WHITE);
    for (const [a, b] of LOW_ROWS.slice(1)) for (let i = 0; i < 9; i++) flat(out, 'glass', W.F, W.u0 + 5.9 * i + 0.9, W.u0 + 5.9 * i + 4.9, a, b, 0.14, BLUR);
  } else punched(out, 'wall', W.F, [W.u0, W.u1], [0.2, 12], cols, [[0.9, 2.9], [4.1, 5.8], [7.1, 8.8], [10.1, 11.5]], detail, WHITE, { bars: 0, cross: 1, depth: 0.28 });
  const E = [[-12.4, 0], [-17.1, 0], [-21.8, 0], [12.4, 0], [17.1, 0], [21.8, 0]];
  for (const [b] of E) {
    if (detail > 0) box(out, 'trim', [FRONT + 0.1, 0.2, COURT + b - 0.8], [FRONT + 1.7, 1.6, COURT + b + 0.8], PALE);
    column(out, 'trim', FRONT + 0.9, COURT + b, detail > 0 ? 1.6 : 0.2, 11.92, 0.62, pick(detail, 3, 5, 9, 14), PALE);
  }
  for (const [a, b] of [[T.u0, c - 8], [c + 8, T.u1]]) {
    fbox(out, 'trim', T.F, a, b, 11.9, 13.3, -4.95, 0, PALE);
    facing(out, 'trim', [T.F.P(a, 11.9, -4.95), T.F.P(b, 11.9, -4.95), T.F.P(b, 11.9, 0), T.F.P(a, 11.9, 0)], [0, -1, 0], SOFFIT);
    if (detail > 0) course(out, T.F, a, b, 12.75, 13.35, 0.5, detail);
    // The balustrade over it.
    if (detail === 3) {
      fbox(out, 'trim', T.F, a, b, 13.35, 13.75, -0.5, -0.05, PALE);
      fbox(out, 'trim', T.F, a, b, 14.65, 14.9, -0.5, -0.05, PALE, { bottom: true });
      for (let i = 0; i <= 4; i++) fbox(out, 'trim', T.F, a + ((b - a - 1.1) * i) / 4, a + ((b - a - 1.1) * i) / 4 + 1.1, 13.75, 14.65, -0.46, -0.09, PALE);
      for (let u = a + 1.35; u < b - 1.2; u += 0.55) flat(out, 'trim', T.F, u, u + 0.26, 13.75, 14.65, -0.27, PALE);
    } else if (detail > 0) fbox(out, 'trim', T.F, a, b, 13.35, 14.9, -0.5, -0.05, PALE);
  }
  // The porch in the middle, over three arches.
  const P = front('x', -125.6, -1, COURT - 8, COURT + 8),
    m = P.k * COURT;
  arcade(out, P.F, [m - 8, m + 8], [FOOT, 0.2], [m - 5, m, m + 5], 1.35, -4.4, -1.95, detail);
  for (const s of [-1, 1]) {
    const q = front('z', COURT + s * 8, s, -125.6, FRONT);
    flat(out, 'wall', q.F, q.u0, q.u1, FOOT, 0.2, 0, WHITE);
  }
  deck(out, 'roof', [-125.6, COURT - 8, FRONT, COURT + 8], 0.2, SHADE);
  portico(out, P.F, m, 8, { y: 0.2, Y: 11.9, apex: 16.7, d: 0, deep: 13, lunette: true }, detail);
  if (detail > 1) {
    // Frames of the three tall doors behind the columns, and the porch's railing.
    const D = front('x', -115.5, -1, COURT - 8, COURT + 8);
    for (const b of [-4.7, 0, 4.7]) facing(out, 'trim', [D.F.P(m + b - 1.35, 3.4, 0.16), D.F.P(m + b + 1.35, 3.4, 0.16), D.F.P(m + b, 4.05, 0.16)], [-1, 0, 0], PALE);
    for (const y of detail === 3 ? [0.55, 1.2] : [1.2]) for (const b of [-5, 0, 5]) fbox(out, 'trim', P.F, m + b - 1.7, m + b + 1.7, y - 0.05, y + 0.05, -0.95, -0.85, DUSK, { bottom: true });
  }
}

// ------------------------------------------------------------------------------ the middle block
const HIGH_ROWS = [[9.2, 11], [12.3, 14.1], [15.4, 17.2], [18.5, 20.2]];
const LONG = [[-86, -61.6], [-70, -61.6], [-70, -56.4], [-37, -56.4], [-37, -61.6], [-20.5, -61.6], [-20.5, -56.4], [14, -56.4], [14, -61.6], [29.2, -61.6], [29.2, -6.4], [13.2, -6.4], [13.2, -40.4], [-20.5, -40.4], [-20.5, -36.4], [-37, -36.4], [-37, -40.4], [-70, -40.4], [-70, -36.4], [-86, -36.4]];

function middle(out, detail) {
  mass(out, detail, LONG, { top: 8.2, rows: detail === 1 ? [[2.6, 6.2]] : [[-1.7, -0.3], [2.6, 6.2]], pitch: 4.1, half: 0.85, cap: false });
  mass(out, detail, LONG, { foot: 8.2, top: 26.2, rows: [...HIGH_ROWS, [23.2, 24.9]], cornice: [21.3, 22.2, 0.75], roofing: TAN });
  if (detail > 1) ringCourse(out, LONG, 7.9, 8.35, 0.2, detail);
  if (detail > 1) for (const [x, z, w] of [[-29, -48.6, 2.4], [-7, -48.5, 2.6], [17, -36, 2.3]]) box(out, 'wall', [x - w, 26.2, z - w * 1.2], [x + w, 28.6, z + w * 1.2], WHITE);
  if (detail === 3) for (const [x, z] of [[-83, -57], [-74, -50], [-60, -51], [-48, -47], [3, -50], [21, -55], [21, -20]]) box(out, 'roof', [x - 1, 26.2, z - 0.8], [x + 1, 27.3, z + 0.8], SHADE);
  // The two bays over the garden: pilasters and a pediment each, and the round dining rooms at their feet.
  for (const x of [-78, -28.75]) {
    const F = front('z', -36.4, 1, x - 8, x + 8);
    if (detail > 0) {
      for (let i = 0; i < 4; i++) {
        const u = F.k * x - 6.6 + 4.4 * i;
        if (detail > 1) fbox(out, 'trim', F.F, u - 0.5, u + 0.5, 11.6, 21.35, -0.02, 0.3, PALE, { bottom: true });
        else flat(out, 'trim', F.F, u - 0.5, u + 0.5, 11.6, 21.35, 0.28, PALE);
      }
      const [a, b, c] = [[F.k * x - 7.6, 22.2], [F.k * x + 7.6, 22.2], [F.k * x, 25.6]];
      facing(out, 'trim', [a, b, c].map(([u, y]) => F.F.P(u, y, 0.75)), [0, 0, 1], PALE);
      for (const p of [a, b]) facing(out, 'roof', [F.F.P(...p, 0.75), F.F.P(...c, 0.75), F.F.P(...c, -0.02), F.F.P(...p, -0.02)], [0, 1, 0], SHINGLE);
    }
    round(out, detail, [x, -36.4], 8.2, [0, Math.PI], 8.4, MEMBRANE, 2.4);
    // The terrace that runs round them.
    if (detail > 0) round(out, detail, [x, -36.4], 11.4, [0, Math.PI], 0.8, TAN);
  }
  if (detail > 0) {
    walls(out, 'wall', [-88.8, -40.6, -18, -35.6], FOOT, 0.8, WHITE);
    deck(out, 'roof', [-88.8, -40.6, -18, -35.6], 0.8, TAN);
  }
  // The front entrance: a covered drive, the arched storey behind it, and the portico above.
  const x0 = -36.6,
    x1 = -20.9,
    mid = (x0 + x1) / 2;
  const F = front('z', -76.5, -1, x0, x1),
    m = F.k * mid;
  arcade(out, F.F, [F.u0, F.u1], [-3, 9], [m - 5, m, m + 5], 1.5, 1.2, 6.4, detail);
  for (const [x, d] of [[x0, -1], [x1, 1]]) {
    const q = front('x', x, d, -76.5, -61.6);
    punched(out, 'wall', q.F, [q.u0, q.u1], [-3, 9], detail > 1 ? [-3.6, 0, 3.6].map((v) => [(q.u0 + q.u1) / 2 + v, 0.75]) : [], [[2.2, 6.4]], detail, WHITE, { bars: 1 });
  }
  deck(out, 'roof', [x0, -76.5, x1, -61.6], 9, SHADE);
  if (detail > 1) course(out, F.F, F.u0, F.u1, 8.3, 9, 0.35, detail);
  portico(out, F.F, m, 8.1, { y: 9, Y: 21, apex: 27.2, d: -0.35, deep: 14.8 }, detail);
  if (detail > 1) {
    // Windows of the block's face behind the columns are its own; the drive's roof stands on square piers.
    for (const z of [-90, -84.5, -78.6]) for (const u of z === -90 ? [-6.4, -2.4, 2.4, 6.4] : [-6.4, 6.4]) box(out, 'trim', [mid + u - 0.4, -2, z - 0.4], [mid + u + 0.4, 4.6, z + 0.4], PALE);
  } else if (detail === 1) for (const u of [-6.4, 6.4]) box(out, 'trim', [mid + u - 0.5, -2, -90.4], [mid + u + 0.5, 4.6, -89.4], PALE);
  box(out, 'trim', [mid - 7.4, 4.6, -91], [mid + 7.4, 5.7, -76.6], PALE, true);
  if (detail > 1) roof(out, 'glass', [mid - 4, -87.5, mid + 4, -81], 5.85, 7.2, 'x', rgb('9fb1b5'), { hips: [3, 3], over: 0 });
}

/** A round-ended body: its curved wall from angle a to b (0 = +X, quarter turn = +Z) and its flat roof. */
function round(out, detail, [cx, cz], r, [a, b], top, roofing, tall = 0, foot = FOOT) {
  const n = pick(detail, 4, 6, 10, 16);
  const pts = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((t) => [cx + r * Math.cos(t), cz + r * Math.sin(t)]);
  for (let i = 0; i < n; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const t = a + ((b - a) * (i + 0.5)) / n;
    const F = facade([cx + r * Math.cos(t) * Math.cos((b - a) / n / 2), cz + r * Math.sin(t) * Math.cos((b - a) / n / 2)], [Math.sin(t), -Math.cos(t)]);
    const h = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2;
    if (tall && detail > 0) punched(out, 'wall', F, [-h, h], [foot, top], [[0, Math.min(h * 0.62, 1.1)]], [[tall, top - 1.7]], detail, WHITE, { bars: 1, cross: 2, depth: 0.25 });
    else flat(out, 'wall', F, -h, h, foot, top, 0, WHITE);
    if (detail > 1) fbox(out, 'trim', F, -h - 0.05, h + 0.05, top - 0.5, top + 0.25, -0.35, 0.22, PALE, { bottom: true });
    tri(out, 'roof', [cx, top, cz], [q[0], top, q[1]], [p[0], top, p[1]], roofing);
  }
}

// ------------------------------------------------------------------------------ the south-east wings and the back
function east(out, detail) {
  const ring = [[41, -90], [84, -90], [84, -75], [58.2, -75], [58.2, -57], [58.2, -39], [29.2, -39], [29.2, -57], [41, -57]];
  mass(out, detail, ring, { top: 16.2, rows: [[0.6, 2.4], [3.8, 5.5], [6.9, 8.6], [10, 11.7], [13.4, 14.9]], cornice: [12.3, 12.9, 0.5], foot: -3, bare: (x) => Math.abs(x - 29.2) < 0.1 });
  round(out, detail, [58.2, -48], 8, [-Math.PI / 2, Math.PI / 2], 8.6, MEMBRANE, 3, -3);
  mass(out, detail, rect(60, -96.5, 84, -90), { top: 8.6, rows: [[3.4, 6.2]], foot: -3, half: 0.8, pitch: 4, bare: (x, z) => Math.abs(z + 90) < 0.1 });
  if (detail > 1) box(out, 'roof', [44, 16.2, -80], [51, 17.2, -72], AWNING);
  // The older hall to the north with its grey hipped roof.
  mass(out, detail, rect(37, -140, 58.5, -90), { top: 9.4, rows: [[1, 2.9], [5.4, 7.6]], foot: -3, bare: (x, z) => Math.abs(z + 90) < 0.1, cap: false });
  if (detail > 1) ringCourse(out, rect(37, -140, 58.5, -90), 8.9, 9.45, 0.5, detail);
  roof(out, 'roof', [37, -140, 58.5, -90.05], 9.42, 14.6, 'z', SHINGLE, { hips: [8, 0], over: 0.55, gable: ['wall', WHITE] });
  // The low links, the ballroom, the great hall in the hillside and the kitchens behind the middle block.
  mass(out, detail, rect(-20.5, -40.4, 1, -4.5), { top: 6.6, rows: [[1.4, 4.4]], foot: -4, half: 0.9, pitch: 4.2, roofing: ASPHALT, bare: (x, z) => z < -40 || z > -5 || x > 0.5 });
  mass(out, detail, rect(1, -40.4, 13.2, -4.5), { top: 5, foot: -4, roofing: ASPHALT, bare: () => true });
  if (detail > 0) walls(out, 'wall', [0.9, -40.4, 1.1, -4.5], 4.9, 6.6, WHITE);
  mass(out, detail, rect(-18, -4.5, 29.2, 15.5), { top: 12.4, rows: [[8.8, 10.8]], foot: -3, half: 0.7, pitch: 4.6 });
  round(out, detail, [-18, 5.5], 9.6, [Math.PI / 2, (3 * Math.PI) / 2], 8.4, rgb('8fa39a'), 3.4, -4);
  const hall = [[-27.5, 15.5], [45.5, 15.5], [45.5, 44], [30, 53.5], [-27.5, 53.5]];
  mass(out, detail, hall, { top: 11, rows: [[6.4, 8.8]], foot: -3, half: 1, pitch: 6.4, roofing: ASPHALT, plain: (x, z) => z > 16 });
  round(out, detail, [-27.5, 35.5], 12.6, [Math.PI / 2, (3 * Math.PI) / 2], 11, ASPHALT, 4.4, -4);
  mass(out, detail, rect(29.2, -27, 62, -6.4), { top: 9.6, rows: [[3.4, 5.2], [6.4, 8]], foot: -2, roofing: ASPHALT, bare: (x) => Math.abs(x - 29.2) < 0.1 });
  mass(out, detail, rect(29.2, -6.4, 56, 15.5), { top: 6.4, rows: [[3.2, 5]], foot: -2, pitch: 5, bare: (x, z) => Math.abs(x - 29.2) < 0.1 || z < -6 });
  if (detail > 1) for (const [x, z, w, d, h] of [[33, 24, 2, 1.6, 1.6], [39, 28, 2.4, 1.5, 1.8], [43, 37, 2.2, 1.4, 1.5]]) box(out, 'wall', [x - w, 11, z - d], [x + w, 11 + h, z + d], WHITE);
  if (detail > 1) for (const [x, z] of [[34, 2], [44, 6], [50, -1]]) box(out, 'roof', [x - 2, 6.4, z - 1.5], [x + 2, 7.6, z + 1.5], SHADE);
  // The low passage to the baths beside the north wing.
  mass(out, detail, rect(-99.4, -90.6, -87.2, -56.6), { top: 9, rows: [[-0.6, 1.4], [4, 6.8]], half: 0.75, pitch: 4.2, bare: (x, z) => Math.abs(x + 99.4) < 0.1 || z > -57 });
}

function build(out, detail) {
  north(out, detail);
  middle(out, detail);
  east(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['trim', 'glass', 'roof', 'wall'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
