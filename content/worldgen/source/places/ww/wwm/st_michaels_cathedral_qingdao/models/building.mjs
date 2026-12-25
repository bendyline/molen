/**
 * St. Michael's Cathedral, Qingdao (1934): a cross-shaped church of granite and ochre render under red tiles, with two
 * square towers under Rhenish helms and high crosses, three round-arched portals below a rose window, transepts with a
 * great traceried window, and an apse ringed by a low ambulatory between two hipped sacristies.
 *
 * Frame (footprint.json): origin under the middle of the front, +Z towards the plaza (south-west), Y = 0 the plaza, the
 * church floor 1.3 m above it. Heights and depths come from a frontal photograph set on the mapped width of the front and
 * seven more fitted to it; they meet the published 18 m of the eaves, 56 m of the towers and 37.6 m of the transepts.
 * gothic.mjs and wa.mjs hold the masonry helpers.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { curve, disc, fill, orders, range, ring, splay, strip } from './gothic.mjs';
import { around, box, flat, flight, frame, lathe, patch, pick, quad, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.93 },
  render: { slot: 'trim', graph: 'stucco', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.6 },
};

const BASE = rgb('c6bbaa'),
  STONE = rgb('bfb097'),
  STONE2 = rgb('aa9c86'),
  JOINT = rgb('8f8574'),
  OCHRE = rgb('b49d80'),
  OCHRE2 = rgb('a48e73'),
  TILE = rgb('9b5546'),
  RIDGE = rgb('874739'),
  HELM = rgb('b3665a'),
  HELM2 = rgb('a85e52'),
  GLASS = rgb('3f474c'),
  LEAD = rgb('6d6a62'),
  LOUVRE = rgb('32191a'),
  SLAT = rgb('66302d'),
  RED = rgb('93403a'),
  DOOR = rgb('8c3531'),
  HINGE = rgb('2c2523'),
  GRILLE = rgb('2f2a28'),
  COPPER = rgb('3f6458'),
  GUTTER = rgb('8b8f90'),
  STEP = rgb('b5ada0'),
  STEP2 = rgb('958d80'),
  IRON = rgb('26282a');

const FLOOR = 1.3,
  F = frame(0, 0, FLOOR),
  /** Everything stands on walls that go down past the plaza. */
  FOOT = -3.4,
  EAVE = 18.04,
  TOP = 26.6,
  /** Half width of nave, choir and transepts; the roof's half width at the eave. */
  NAVE = 6.7,
  ROOF = 7.05,
  AISLE = 12.75,
  END = 18.2,
  FRONT = -8.3,
  [TF, TB] = [-30.4, -43.75],
  MID = (TF + TB) / 2,
  BACK = -54.5,
  LEVEL = [
    // foot, string, outer half width
    [FOOT, 8.7, 4.18],
    [8.7, 18.15, 4.04],
    [18.15, 27.2, 3.97],
    [27.2, 33.4, 3.91],
    [33.4, 39.65, 3.85],
  ];

// --------------------------------------------------------------------------- walls

/** The wall p → q of the right half, or its mirror image; `at` turns the distance from p into u. */
function mirrored(s, p, q) {
  const S = s > 0 ? side(F, p, q) : side(F, [-q[0], q[1]], [-p[0], p[1]]);
  S.at = (t) => (s > 0 ? t : S.length - t);
  S.span = (a, b) => (s > 0 ? [a, b] : [S.length - b, S.length - a]);
  return S;
}
/** A roof plane of the right half, or its mirror image. */
const plane = (out, slot, s, q, color) => patch(out, slot, F, ...(s > 0 ? q : q.map(([x, y, z]) => [-x, y, z]).reverse()), color);
const opening = (o, detail) => ({ u: o.u, w: o.w, y: o.spring, rise: o.rise ?? o.w, n: o.n ?? pick(detail, 1, 1, 2, 4), round: true });

/** What closes an opening: leaded glass, a louvre, or the wall's own render. */
function pane(out, S, o, d, detail) {
  const a = opening(o, detail),
    [slot, color] = o.kind === 'louvre' ? ['glass', LOUVRE] : o.kind === 'blind' ? ['render', o.color ?? OCHRE2] : o.kind === 'red' ? ['paint', RED] : ['glass', GLASS];
  fill(out, slot, S, a, o.sill, d, color);
  if (detail < 3 || o.plain) return;
  const reach = (y) => (y < a.y ? a.w : a.w * Math.sqrt(Math.max(0, 1 - Math.pow((y - a.y) / a.rise, 2))));
  if (o.kind === 'louvre') {
    const n = Math.round((a.y + a.rise - o.sill) / 0.22);
    for (let i = 0; i < n; i++) {
      const y = o.sill + 0.05 + (i * (a.y + a.rise - o.sill - 0.1)) / n,
        w = reach(y + 0.12) - 0.03;
      if (w > 0.1) quad(out, 'glass', S.f, S.q(a.u - w, y, d + 0.1), S.q(a.u + w, y, d + 0.1), S.q(a.u + w, y + 0.13, d + 0.03), S.q(a.u - w, y + 0.13, d + 0.03), SLAT);
    }
  } else if (!o.kind) {
    const n = Math.max(2, Math.round((a.y - o.sill) / 0.75));
    if (a.w > 0.4) flat(out, 'glass', S, a.u - 0.03, a.u + 0.03, o.sill, a.y + a.rise - 0.02, d + 0.03, LEAD);
    for (let i = 1; i <= n; i++) {
      const y = o.sill + ((a.y - o.sill) * i) / n;
      flat(out, 'glass', S, a.u - a.w + 0.02, a.u + a.w - 0.02, y - 0.025, y + 0.025, d + 0.03, LEAD);
    }
  }
}
/**
 * A wall from u0 to u1 and y0 to y1 at depth d with round-headed openings { u, w, sill, spring, kind }, each `deep` in the
 * wall; `trim` is the width of a stone surround on it, `ledge` that of a sill.
 */
function wall(out, slot, S, [u0, u1], [y0, y1], d, list, color, detail, { deep = 0.3, trim = 0, ledge = 0.1, jamb = color } = {}) {
  const os = [...list].sort((a, b) => a.u - b.u),
    q = (u, y, e = d) => S.q(u, y, e);
  if (detail < 2) flat(out, slot, S, u0, u1, y0, y1, d, color);
  let u = u0;
  for (const o of os) {
    const a = opening(o, detail),
      c = curve(a),
      A = { ...a, w: a.w + trim, rise: a.rise + trim };
    // From the street on, small openings are drawn on the wall; close by they are cut into it.
    const cut = detail > 2 || (detail > 1 && a.w > 0.6);
    if (cut) {
      if (a.u - a.w - u > 0.005) flat(out, slot, S, u, a.u - a.w, y0, y1, d, color);
      if (o.sill - y0 > 0.005) flat(out, slot, S, a.u - a.w, a.u + a.w, y0, o.sill, d, color);
      for (let i = 0; i + 1 < c.length; i++) patch(out, slot, S.f, q(...c[i]), q(...c[i + 1]), q(c[i + 1][0], y1), q(c[i][0], y1), color);
      splay(out, trim ? 'stone' : slot, S, a, a, o.sill, d + (trim ? 0.05 : 0), d - deep, trim ? STONE2 : jamb);
      quad(out, trim ? 'stone' : slot, S.f, q(a.u - a.w, o.sill), q(a.u + a.w, o.sill), q(a.u + a.w, o.sill, d - deep), q(a.u - a.w, o.sill, d - deep), trim ? STONE2 : jamb);
      u = a.u + a.w;
    }
    if (trim && (detail > 1 || (detail && a.w > 0.6))) {
      splay(out, 'stone', S, A, a, o.sill, d + 0.05, d + 0.05, STONE);
      if (detail > 2) splay(out, 'stone', S, A, A, o.sill, d, d + 0.05, STONE2);
    }
    if (ledge && detail > 1) slab(out, 'stone', S, a.u - a.w - trim - 0.1, a.u + a.w + trim + 0.1, o.sill - 0.22, o.sill, d, d + ledge, STONE, { ends: detail > 2 });
    if (!o.draw) pane(out, S, o, cut ? d - deep : d + 0.03, detail);
  }
  if (detail > 1 && u1 - u > 0.005) flat(out, slot, S, u, u1, y0, y1, d, color);
}
/** Joints of the ashlar. */
function joints(out, S, u0, u1, y0, y1, step, d, detail) {
  if (detail < 2) return;
  const n = Math.round((y1 - y0) / step);
  for (let i = 1; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    flat(out, 'stone', S, u0, u1, y - 0.025, y + 0.025, d + 0.012, JOINT);
  }
}
/** The arched corbels under a band: teeth from yTop − h to yTop between depths d0 and d1. */
function teeth(out, S, u0, u1, yTop, h, pitch, d0, d1, detail, color = STONE, slot = 'stone', shade = STONE2) {
  if (detail < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / (detail > 2 ? pitch : pitch * 2))),
    p = (u1 - u0) / n;
  if (detail > 2) quad(out, slot, S.f, S.q(u0, yTop, d0), S.q(u1, yTop, d0), S.q(u1, yTop, d1), S.q(u0, yTop, d1), shade);
  for (let i = 0; i <= n; i++) {
    const u = u0 + p * i,
      w = p * 0.2,
      [a, b] = [Math.max(u0, u - p / 2), Math.min(u1, u + p / 2)],
      [l, r] = [Math.max(u0, u - w), Math.min(u1, u + w)],
      m = yTop - Math.min(h * 0.5, p * 0.32);
    if (detail < 3) {
      flat(out, slot, S, l, r, yTop - h, yTop, d1, color);
      continue;
    }
    const k = m + (yTop - m) * 0.68,
      [c, e] = [Math.max(u0, u - p * 0.29), Math.min(u1, u + p * 0.29)];
    quad(out, slot, S.f, S.q(l, m, d1), S.q(r, m, d1), S.q(e, k, d1), S.q(c, k, d1), color);
    quad(out, slot, S.f, S.q(c, k, d1), S.q(e, k, d1), S.q(b, yTop, d1), S.q(a, yTop, d1), color);
    flat(out, slot, S, l, r, yTop - h, m, d1, color);
    quad(out, slot, S.f, S.q(l, yTop - h, d0), S.q(r, yTop - h, d0), S.q(r, yTop - h, d1), S.q(l, yTop - h, d1), shade);
    if (l > u0) quad(out, slot, S.f, S.q(l, yTop - h, d0), S.q(l, yTop - h, d1), S.q(l, m, d1), S.q(l, m, d0), shade);
    if (r < u1) quad(out, slot, S.f, S.q(r, yTop - h, d1), S.q(r, yTop - h, d0), S.q(r, m, d0), S.q(r, m, d1), shade);
  }
}
/** Corbels stepping up under a rake from p to q. */
function rakeTeeth(out, S, p, q, n, w, h, d0, d1, detail) {
  if (detail < 3) return;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      [u, y] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
      c = ((q[1] - p[1]) / (q[0] - p[0])) * (w / 2),
      P = (a, b, d) => S.q(u + a, b, d);
    quad(out, 'stone', S.f, P(-w / 2, y - h, d1), P(w / 2, y - h, d1), P(w / 2, y + c, d1), P(-w / 2, y - c, d1), STONE);
    quad(out, 'stone', S.f, P(-w / 2, y - h, d0), P(w / 2, y - h, d0), P(w / 2, y - h, d1), P(-w / 2, y - h, d1), STONE2);
    quad(out, 'stone', S.f, P(-w / 2, y - h, d0), P(-w / 2, y - h, d1), P(-w / 2, y - c, d1), P(-w / 2, y - c, d0), STONE2);
    quad(out, 'stone', S.f, P(w / 2, y - h, d1), P(w / 2, y - h, d0), P(w / 2, y + c, d0), P(w / 2, y + c, d1), STONE2);
  }
}
/**
 * The band over a frieze: teeth, a plain course and a moulding on top. With `split`, everything below that height is of the
 * wall's own render, as on the nave, the aisles, the transepts and the sacristies, and the stone starts there.
 */
function frieze(out, S, u0, u1, [foot, head, top], pitch, d0, d1, detail, { ends = false, cap = 0.12, split } = {}) {
  if (split) {
    if (!detail) return flat(out, 'stone', S, u0, u1, split, top, 0.04, STONE);
    slab(out, 'stone', S, u0, u1, split, top, d0, d1 + 0.05, STONE, { ends, top: !cap });
    if (detail > 1) slab(out, 'render', S, u0, u1, head, split + 0.05, d0, d1, OCHRE, { ends, top: false });
    teeth(out, S, u0, u1, head, head - foot, pitch, d0, d1, detail, OCHRE, 'render', OCHRE2);
    if (cap && detail > 1) slab(out, 'stone', S, u0, u1, top - 0.2, top, d1 + 0.05, d1 + 0.05 + cap, STONE, { ends });
    return;
  }
  if (!detail) return flat(out, 'stone', S, u0, u1, foot, top, 0.04, STONE);
  slab(out, 'stone', S, u0, u1, detail > 1 ? head : foot, top, d0, d1, STONE, { ends, top: !cap });
  teeth(out, S, u0, u1, head, head - foot, pitch, d0, d1, detail);
  if (cap && detail > 1) slab(out, 'stone', S, u0, u1, top - 0.2, top, d1, d1 + cap, STONE, { ends });
}
/** The foot of the walls round the garden: a course of stone over a stepped base, as [distance out, height]. */
const PLINTH = [[0.32, FOOT], [0.32, -0.62], [0.12, -0.45], [0.12, 0.42], [0, 0.52]];
function plinth(out, S, u0, u1, detail) {
  if (detail < 2) return flat(out, 'stone', S, u0, u1, FOOT, 0.45, 0.12, STONE);
  for (let i = 0; i + 1 < PLINTH.length; i++) {
    const [[d, y], [e, z]] = [PLINTH[i], PLINTH[i + 1]];
    quad(out, 'stone', S.f, S.q(u0, y, d), S.q(u1, y, d), S.q(u1, z, e), S.q(u0, z, e), i % 2 ? BASE : STONE);
  }
}
/** Mouldings round a square of half width h. */
function sweep(out, slot, f, h, profile, color) {
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
    P = (k, d, y) => [c[k][0] * (h + d), y, c[k][1] * (h + d)];
  for (let i = 0; i + 1 < profile.length; i++) for (const k of range(4)) quad(out, slot, f, P(k, ...profile[i]), P((k + 1) % 4, ...profile[i]), P((k + 1) % 4, ...profile[i + 1]), P(k, ...profile[i + 1]), color);
}
/** A round about (x, z): profile of [height over the floor, radius]. */
const round = (out, slot, f, x, z, profile, n, color, { top = false, turn = 0 } = {}) => lathe(out, slot, f.xz(x, z), profile.map(([y, r]) => [f.y + y, r, r]), n, color, { capTop: top, rotation: turn });
/** A half ring over an arch, through a profile of [radius, depth]. */
function archivolt(out, slot, S, [u, y], profile, n, colors) {
  const P = (r, d, i) => S.q(u - r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI), d);
  for (let k = 0; k + 1 < profile.length; k++) for (const i of range(n)) quad(out, slot, S.f, P(...profile[k], i), P(...profile[k + 1], i), P(...profile[k + 1], i + 1), P(...profile[k], i + 1), colors[k % colors.length]);
}
/** A stroke round a circle, flat on the wall with its edges. */
function hoop(out, S, c, r0, r1, d0, d1, n, color, edges = true) {
  ring(out, 'stone', S, c, r1, d1, r0, d1, n, color);
  if (!edges) return;
  ring(out, 'stone', S, c, r0, d1, r0, d0, n, STONE2);
  ring(out, 'stone', S, c, r1, d0, r1, d1, n, STONE2);
}
/** A wheel of round lights about a middle one: glass at d0, stone rings to d1. */
function wheel(out, S, c, R, { n, mid, foil, at }, d0, d1, detail) {
  disc(out, 'glass', S, c, R, d0, pick(detail, 6, 8, 16, 28), GLASS);
  if (detail < 1) return;
  const k = pick(detail, 0, 6, 8, 14);
  hoop(out, S, c, mid, mid + 0.14, d0, d1, k, STONE, detail > 2);
  for (const i of range(n)) {
    const a = Math.PI / 2 + (i / n) * 2 * Math.PI,
      b = a + Math.PI / n;
    if (detail > 1) hoop(out, S, [c[0] + at * Math.cos(a), c[1] + at * Math.sin(a)], foil, foil + 0.12, d0, d1 - 0.02, k, STONE, detail > 2);
    const [p, q] = [mid + 0.1, detail > 1 ? at * 0.98 : R].map((r) => [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b)]),
      m = [-Math.sin(b) * 0.06, Math.cos(b) * 0.06];
    quad(out, 'stone', S.f, S.q(p[0] - m[0], p[1] - m[1], d1 - 0.03), S.q(q[0] - m[0], q[1] - m[1], d1 - 0.03), S.q(q[0] + m[0], q[1] + m[1], d1 - 0.03), S.q(p[0] + m[0], p[1] + m[1], d1 - 0.03), STONE);
  }
}
/** A coping on a rake from p up to q or down again: front, top, underside and back. */
function coping(out, S, p, q, t, d0, d1, detail, color = STONE) {
  strip(out, 'stone', S, p, q, t, d0, d1, color, { inner: detail > 1 });
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t];
  quad(out, 'stone', S.f, S.q(q[0], q[1], d0), S.q(p[0], p[1], d0), S.q(p[0] + n[0], p[1] + n[1], d0), S.q(q[0] + n[0], q[1] + n[1], d0), color);
}

// --------------------------------------------------------------------------- portals

/**
 * A round portal in a wall whose opening of radius R is left out: stepped jambs with shafts and capitals, mouldings over
 * them down to radius r, a tympanum, a lintel and doors.
 */
function portal(out, S, u, { R, r, spring, cap, lintel, doors, steps, deep, carved }, detail) {
  const n = pick(detail, 4, 6, 10, 18),
    m = steps,
    profile = [[R + 0.12, 0], [R + 0.12, 0.12], [R - 0.12, 0.12]];
  for (let i = 0; i < m; i++) {
    const [a, b] = [R - 0.12 - ((R - 0.12 - r) * i) / m, R - 0.12 - ((R - 0.12 - r) * (i + 1)) / m],
      e = 0.12 - ((deep + 0.12) * (i + 1)) / m;
    if (i && detail > 2) profile.push([a, 0.12 - ((deep + 0.12) * i) / m + 0.07]);
    profile.push([a, e], [b, e]);
  }
  if (detail < 2) {
    archivolt(out, 'stone', S, [u, spring], [[R + 0.12, 0.05], [r, 0.05]], n, [STONE]);
    fill(out, carved ? 'stone' : 'glass', S, { u, w: r, y: spring, rise: r, n: 3, round: true }, lintel[0], 0.05, carved ? BASE : GRILLE);
  } else {
    archivolt(out, 'stone', S, [u, spring], profile, n, [BASE, BASE, STONE, BASE]);
    fill(out, carved ? 'stone' : 'glass', S, { u, w: r, y: spring, rise: r, n: n / 2, round: true }, lintel[1] - 0.03, -deep, carved ? BASE : GRILLE);
    slab(out, 'stone', S, u - r - 0.06, u + r + 0.06, lintel[0], lintel[1], -deep - 0.1, -deep + 0.14, BASE);
    for (const s of [-1, 1]) {
      for (let i = 0; i <= m; i++) {
        // Each step of the jamb: its face and its return.
        const [a, b] = i ? [R - 0.12 - ((R - 0.12 - r) * (i - 1)) / m, R - 0.12 - ((R - 0.12 - r) * i) / m] : [R + 0.12, R - 0.12],
          e = i ? 0.12 - ((deep + 0.12) * i) / m : 0.12,
          g = i < m ? 0.12 - ((deep + 0.12) * (i + 1)) / m : -deep - 0.25,
          [p, q] = s > 0 ? [u + b, u + a] : [u - a, u - b];
        flat(out, 'stone', S, p, q, 0, cap[0], e, BASE);
        const edge = s > 0 ? p : q,
          w = [S.q(edge, 0, e), S.q(edge, 0, g), S.q(edge, cap[0], g), S.q(edge, cap[0], e)];
        quad(out, 'stone', S.f, ...(s > 0 ? w.reverse() : w), STONE);
        // Capitals and foot run round the steps.
        slab(out, 'stone', S, p - 0.07, q + 0.07, cap[0], spring, g - 0.1, e + 0.09, BASE, { top: true });
        slab(out, 'stone', S, p - 0.06, q + 0.06, 0, 0.62, g - 0.1, e + 0.08, STONE, { bottom: false });
        if (detail > 2 && i) {
          const c = S.q(u + s * a, 0, e + 0.14);
          round(out, 'stone', S.f, c[0], c[2], [[0.6, 0.17], [0.72, 0.12], [cap[0] - 0.12, 0.12], [cap[0] + 0.02, 0.17]], 8, BASE);
        }
      }
    }
    if (detail > 2) {
      // Carved leaves on the broad mouldings, and dentils on the capitals.
      const k = carved ? 34 : 18,
        b = (R + r) / 2 + (carved ? 0.3 : 0.12);
      for (const i of range(k)) {
        const a = ((i + 0.5) / k) * Math.PI,
          [c, z] = [Math.cos(a), Math.sin(a)],
          P = (x, y, d) => S.q(u + c * x - z * y, spring + z * x + c * y, d),
          h = carved ? 0.26 : 0.16,
          w = ((Math.PI * b) / k) * 0.36;
        for (const [e, g] of carved ? [[R - 0.34, -0.12], [R - 0.95, -0.42]] : [[R - 0.36, -0.1]]) {
            const [l, t, k2, m2] = [P(e - h / 2, -w, g + 0.03), P(e + h / 2, 0, g + 0.03), P(e - h / 2, w, g + 0.03), P(e - h / 8, 0, g + 0.15)];
            for (const [i1, i2] of [[l, t], [t, k2], [k2, l]]) patch(out, 'stone', S.f, i1, i2, m2, m2, STONE2);
          }
      }
    }
  }
  for (const [a, b] of doors) {
    const e = detail < 2 ? 0.08 : -deep - 0.12;
    flat(out, 'paint', S, u + a, u + b, 0, lintel[0], e, DOOR);
    if (detail < 3) continue;
    // Two leaves with strap hinges.
    flat(out, 'paint', S, u + (a + b) / 2 - 0.02, u + (a + b) / 2 + 0.02, 0, lintel[0], e + 0.02, HINGE);
    const h = lintel[0];
    for (const y of [0.13, 0.36, 0.6, 0.84])
      for (const s of [-1, 1]) {
        const w = (b - a) / 2 - 0.12,
          x = s < 0 ? a + 0.03 : b - 0.03 - w;
        flat(out, 'paint', S, u + x, u + x + w, h * y - 0.035, h * y + 0.035, e + 0.03, HINGE);
        for (const v of [0.3, 0.68]) for (const g of [-1, 1]) {
          const [c, z] = [u + x + w * v, h * y];
          patch(out, 'paint', S.f, S.q(c - 0.13, z, e + 0.035), S.q(c - 0.07, z, e + 0.035), S.q(c + 0.12, z + g * 0.2, e + 0.035), S.q(c + 0.06, z + g * 0.22, e + 0.035), HINGE);
        }
      }
  }
  if (detail > 1) {
    // The stone between and beside the doors.
    const gaps = [-r, ...doors.flat(), r];
    for (let i = 0; i < gaps.length; i += 2) if (gaps[i + 1] - gaps[i] > 0.02) slab(out, 'stone', S, u + gaps[i], u + gaps[i + 1], 0, lintel[0], -deep - 0.13, -deep + 0.02, BASE, { top: false, bottom: false });
  }
}

// --------------------------------------------------------------------------- towers

function cross(out, x, z, detail) {
  const f = frame(x, z, FLOOR),
    C = side(f, [0, 0], [1, 0]);
  round(out, 'paint', f, 0, 0, detail > 1 ? [[53.9, 0.3], [54.05, 0.42], [54.25, 0.3], [54.35, 0.44], [54.6, 0.5], [54.85, 0.4], [55.05, 0.16]] : [[53.9, 0.35], [55, 0.2]], pick(detail, 3, 4, 8, 14), COPPER);
  const t = 0.13,
    bar = (a, b, y0, y1, e = t) => box(out, 'paint', f, [a, y0, -e], [b, y1, e], COPPER, { bottom: detail > 1 });
  bar(-t, t, 54.9, 58.8);
  if (detail < 2) return bar(-1.15, 1.15, 57.65 - t, 57.65 + t, t * 0.8);
  bar(-1.15, -t, 57.65 - t, 57.65 + t);
  bar(t, 1.15, 57.65 - t, 57.65 + t);
  // Trefoils at the ends and a ring on the crossing.
  for (const [u, y, a, b] of [[-1.15, 57.65, -1, 0], [1.15, 57.65, 1, 0], [0, 58.8, 0, 1]]) {
    bar(u - 0.2, u + 0.2, y - 0.2, y + 0.2, 0.16);
    bar(u + a * 0.26 - 0.11, u + a * 0.26 + 0.11, y + b * 0.26 - 0.11, y + b * 0.26 + 0.11, 0.12);
  }
  if (detail > 2) for (const S of [C, side(f, [0, 0], [-1, 0])]) ring(out, 'paint', S, [0, 57.65], 0.34, 0.15, 0.2, 0.19, 14, COPPER);
}
/** Four gables and the helm whose edges run to their tips and to the corners. */
function helm(out, f, h, detail) {
  const [y0, y1, yc, yt] = [39.65, 44.15, 51.9, 54.1],
    e = h + 0.16,
    c = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
    g = [[0, 1], [1, 0], [0, -1], [-1, 0]],
    C = (k, r, y) => [c[k % 4][0] * r, y, c[k % 4][1] * r],
    G = (k, r, y) => [g[k % 4][0] * r, y, g[k % 4][1] * r];
  for (const k of range(4)) {
    const S = around(f, h, h)[k],
      [a, m, b] = [[-0.16, y0], [h, y1], [2 * h + 0.16, y0]];
    patch(out, 'render', f, S.q(0, y0, -0.12), S.q(2 * h, y0, -0.12), S.q(h, y1, -0.12), S.q(h, y1, -0.12), OCHRE2);
    // The roof: from the corner and the gables' tips to a collar, then steeper to the ball.
    const [ck, cn] = [0.6, 0.27];
    if (!detail) {
      patch(out, 'tile', f, C(k, e, y0), G(k, e, y1), [0, yt, 0], [0, yt, 0], HELM);
      patch(out, 'tile', f, G(k, e, y1), C(k + 1, e, y0), [0, yt, 0], [0, yt, 0], HELM);
      continue;
    }
    for (const [p, q, r, s] of [
      [C(k, e, y0), G(k, e, y1), G(k, 0.78, yc), C(k, ck, yc)],
      [G(k, e, y1), C(k + 1, e, y0), C(k + 1, ck, yc), G(k, 0.78, yc)],
    ]) quad(out, 'tile', f, p, q, r, s, HELM);
    quad(out, 'tile', f, C(k, ck * 0.92, yc), G(k, 0.7, yc), G(k, 0.3, yt), C(k, cn * 0.8, yt), HELM2);
    quad(out, 'tile', f, G(k, 0.7, yc), C(k + 1, ck * 0.92, yc), C(k + 1, cn * 0.8, yt), G(k, 0.3, yt), HELM2);
    strip(out, 'stone', S, a, m, -0.26, -0.12, 0.16, STONE, { outer: false });
    strip(out, 'stone', S, m, b, -0.26, -0.12, 0.16, STONE, { outer: false });
    const at = (u, y, w, y2) => ({ u: h + u, w, sill: y, spring: y2 - w, kind: 'red', plain: true });
    if (detail < 2) {
      flat(out, 'paint', S, h - 0.6, h + 0.6, 40.2, 41.4, -0.08, RED);
      continue;
    }
    disc(out, 'paint', S, [h, 40.95], 0.83, -0.09, pick(detail, 6, 8, 12, 22), RED);
    if (detail > 2) hoop(out, S, [h, 40.95], 0.83, 0.95, -0.12, -0.02, 22, STONE);
    for (const o of [at(0, 42.2, 0.12, 43.4), at(-1.4, 39.95, 0.13, 41), at(1.4, 39.95, 0.13, 41)]) {
      pane(out, S, o, -0.09, detail);
      if (detail > 2) splay(out, 'stone', S, opening({ ...o, w: o.w + 0.07 }, detail), opening(o, detail), o.sill, -0.05, -0.05, STONE);
    }
    rakeTeeth(out, S, [0.75, y0 + 0.62], [h - 0.25, y1 - 0.5], 8, 0.17, 0.42, -0.12, 0.02, detail);
    rakeTeeth(out, S, [h + 0.25, y1 - 0.5], [2 * h - 0.75, y0 + 0.62], 8, 0.17, 0.42, -0.12, 0.02, detail);
  }
}
function tower(out, s, detail) {
  const [x, z] = [s * 9.05, -4.18],
    f = frame(x, z, FLOOR),
    outer = s > 0 ? 1 : 3,
    inner = 4 - outer;
  LEVEL.forEach(([y0, y1, h], j) => {
    const L = 2 * h,
      P = j > 2 ? 1.32 : 1.45,
      last = j === 4;
    around(f, h, h).forEach((S, k) => {
      if (j === 0) {
        if (k) flat(out, 'stone', S, 0, L, y0, y1, 0, BASE);
        else {
          // The side portal.
          const R = 2.17,
            a = { u: h, w: R, y: 3.43, rise: R, n: pick(detail, 1, 1, 5, 9), round: true };
          if (detail < 2) flat(out, 'stone', S, 0, L, y0, y1, 0, BASE);
          else {
            flat(out, 'stone', S, 0, L, y0, 0, 0, BASE);
            wall(out, 'stone', S, [0, L], [0, y1], 0, [{ u: h, w: R, sill: 0, spring: 3.43, n: a.n, draw: true }], BASE, detail, { deep: 0.2, ledge: 0 });
          }
          portal(out, S, h, { R, r: 1.2, spring: 3.43, cap: [2.85, 3.43], lintel: [2.77, 3.25], doors: [[-0.8, 0.8]], steps: 2, deep: 0.75 }, detail);
        }
        if (k !== inner && (k !== 2 || detail > 2)) {
          for (const [a, b, e] of k ? [[0, L, 8.3]] : [[0, h - 2.36, 3.6], [h + 2.36, L, 3.6]]) joints(out, S, a, b, 0.7, k ? e : 3.55, 0.72, 0, detail);
          if (!k) joints(out, S, 0, L, 5.7, 8.5, 0.72, 0, detail);
          if (!k && detail > 1)
            for (const y of [3.55, 4.26, 4.98]) {
              // Joints that stop at the ring of the arch.
              const w = y < 3.5 ? 2.36 : Math.sqrt(Math.max(0, Math.pow(2.36, 2) - Math.pow(y - 3.43, 2)));
              for (const [a, b] of [[0, h - w], [h + w, L]]) flat(out, 'stone', S, a, b, y - 0.025, y + 0.025, 0.012, JOINT);
            }
        }
        return;
      }
      if (j === 1) {
        const os = k === 0 || k === outer ? [{ u: h, w: 0.66, sill: 11.74, spring: 14.05, rise: 0.6 }] : [];
        wall(out, 'stone', S, [0, L], [y0, y1], -0.12, os, STONE, detail, { deep: 0.35, trim: 0.2, ledge: 0.22 });
        if (k !== inner) {
          joints(out, S, 0, L, y0 + 0.1, 11.4, 0.72, -0.12, detail);
          joints(out, S, 0, h - 0.9, 11.4, 14.9, 0.72, -0.12, detail);
          joints(out, S, h + 0.9, L, 11.4, 14.9, 0.72, -0.12, detail);
          joints(out, S, 0, L, 14.9, 16.7, 0.72, -0.12, detail);
        }
        frieze(out, S, 0, L, [16.7, 17.45, y1], 0.42, -0.12, 0, detail, { cap: 0 });
        return;
      }
      // Stone corners with a panel of render between them.
      const D = -0.14,
        band = j === 2 ? [25.95, 26.6] : j === 3 ? [32.24, 32.9] : [38.55, 39.2],
        mid = j > 2 ? 0.28 : 0,
        panels = mid ? [[P, h - mid], [h + mid, L - P]] : [[P, L - P]];
      const windows =
        j === 2
          ? [{ u: h, w: 0.7, sill: 20.9, spring: 23.4, rise: 0.67, kind: k === 2 ? 'blind' : undefined }]
          : j === 3
            ? [-1.23, 1.23].map((u) => ({ u: h + u, w: 0.73, sill: 28.19, spring: 30.42, kind: 'louvre' }))
            : [-1.32, 1.32].map((u) => ({ u: h + u, w: 0.84, sill: 34.4, spring: 37.0, kind: 'blind', plain: true }));
      if (detail < 1) {
        flat(out, 'stone', S, 0, L, y0, y1, 0, STONE);
        if (k === inner && j === 2) return;
        flat(out, 'render', S, P, L - P, y0 + 0.4, band[0], 0.03, OCHRE);
        for (const o of windows) flat(out, 'glass', S, o.u - o.w * 0.9, o.u + o.w * 0.9, o.sill, o.spring + 0.4, 0.06, j === 2 ? GLASS : LOUVRE);
        return;
      }
      if (k === inner && j === 2) return flat(out, 'stone', S, 0, L, y0, y1, 0, STONE);
      for (const [a, b] of [[0, P], [L - P, L], ...(mid ? [[h - mid, h + mid]] : [])]) {
        slab(out, 'stone', S, a, b, y0, y1, D, a && b < L && mid ? -0.02 : 0, STONE, { top: false, bottom: false, ends: detail > 1 });
        if (detail > 2 && (a === 0 || b === L)) joints(out, S, a, b, y0 + 0.05, y1 - 0.1, 0.62, 0, detail);
      }
      for (const [a, b] of panels) {
        wall(out, 'render', S, [a, b], [y0, y1], D, windows.filter((o) => o.u > a && o.u < b), OCHRE, detail, { deep: last ? 0.14 : 0.28, trim: j === 2 ? 0.36 : j === 3 && detail > 2 ? 0.09 : 0, ledge: j === 2 ? 0.2 : 0.14, jamb: OCHRE2 });
        slab(out, 'stone', S, a, b, detail > 1 ? band[1] : band[0], y1, D, -0.02, STONE, { ends: false, top: false });
        teeth(out, S, a, b, band[1], band[1] - band[0], 0.3, D, -0.02, detail);
      }
      if (!last) return;
      // Pairs of lights under a round arch with a red disc.
      for (const o of windows)
        for (const v of detail > 1 ? [-0.4, 0.4] : []) {
          const w = { u: o.u + v, w: 0.31, sill: 34.6, spring: 36.72, kind: 'louvre' };
          pane(out, S, w, D - 0.12, detail);
          if (detail > 2) splay(out, 'stone', S, opening({ ...w, w: 0.39 }, detail), opening(w, detail), w.sill, D - 0.07, D - 0.07, STONE);
          if (v < 0) disc(out, 'paint', S, [o.u, 37.4], 0.21, D - 0.11, detail > 2 ? 12 : 6, RED);
        }
      if (detail === 1) for (const o of windows) flat(out, 'glass', S, o.u - 0.7, o.u + 0.7, 34.6, 36.9, D + 0.05, LOUVRE);
    });
    if (detail) sweep(out, 'stone', f, h, last ? [[0, y1 - 0.18], [0.2, y1 - 0.05], [0.2, y1 + 0.1], [-0.12, y1 + 0.14]] : [[0, y1 - 0.24], [0.2, y1 - 0.12], [0.2, y1], [LEVEL[j + 1][2] - h - 0.15, y1 + 0.08]], STONE2);
  });
  helm(out, f, LEVEL[4][2], detail);
  cross(out, x, z, detail);
}

// --------------------------------------------------------------------------- the bay between the towers

function centre(out, detail) {
  const w = 5.1,
    S = side(F, [-w, -0.42], [w, -0.42]),
    P = side(F, [-4.95, 0.1], [4.95, 0.1]),
    m = 4.95,
    back = side(F, [w, -8.1], [-w, -8.1]);
  // The portal block with its gable.
  const A = { u: m, w: 4.12, y: 4.16, rise: 4.12, n: pick(detail, 1, 2, 6, 12), round: true },
    [sh, ga] = [7.26, 11.15],
    top = (v) => (Math.abs(v - m) < 4.38 ? ga - ((ga - sh) * Math.abs(v - m)) / 4.38 : sh);
  flat(out, 'stone', P, 0, 2 * m, FOOT, 0, 0, BASE);
  if (detail < 2) {
    flat(out, 'stone', P, 0, 2 * m, 0, sh, 0, BASE);
    patch(out, 'stone', F, P.q(m - 4.38, sh, 0), P.q(m + 4.38, sh, 0), P.q(m, ga, 0), P.q(m, ga, 0), BASE);
  } else {
    const c = curve(A);
    for (const v of [0, 1]) {
      const q = v ? [m + 4.12, 2 * m] : [0, m - 4.12];
      flat(out, 'stone', P, ...q, 0, sh, 0, BASE);
    }
    patch(out, 'stone', F, P.q(m - 4.38, sh, 0), P.q(m - 4.12, sh, 0), P.q(m - 4.12, top(m - 4.12), 0), P.q(m - 4.12, top(m - 4.12), 0), BASE);
    patch(out, 'stone', F, P.q(m + 4.12, sh, 0), P.q(m + 4.38, sh, 0), P.q(m + 4.12, top(m + 4.12), 0), P.q(m + 4.12, top(m + 4.12), 0), BASE);
    for (let i = 0; i + 1 < c.length; i++) quad(out, 'stone', F, P.q(...c[i], 0), P.q(...c[i + 1], 0), P.q(c[i + 1][0], top(c[i + 1][0]), 0), P.q(c[i][0], top(c[i][0]), 0), BASE);
    for (const v of [-1, 1]) {
      const q = [P.q(m + v * m, FOOT, 0), P.q(m + v * m, FOOT, -0.6), P.q(m + v * m, sh, -0.6), P.q(m + v * m, sh, 0)];
      quad(out, 'stone', F, ...(v > 0 ? q : q.reverse()), STONE);
      slab(out, 'stone', P, v > 0 ? m + 4.3 : -0.02, v > 0 ? 2 * m + 0.02 : m - 4.3, sh - 0.06, sh + 0.14, -0.6, 0.12, STONE);
      // Niches with a lamp beside the portal.
      const o = { u: m + v * 4.6, w: 0.185, sill: 1.93, spring: 3.5, plain: true };
      pane(out, P, o, 0.02, detail);
      if (detail > 2) splay(out, 'stone', P, opening({ ...o, w: 0.27 }, 3), opening(o, 3), o.sill, 0.06, 0.05, STONE);
      if (detail > 2) box(out, 'paint', F, [v * 3.72 - 0.09, 2.45, 0.32], [v * 3.72 + 0.09, 3.05, 0.5], COPPER, { bottom: true });
    }
    disc(out, 'render', P, [m, 9.37], 0.5, 0.012, detail > 2 ? 24 : 10, OCHRE);
    hoop(out, P, [m, 9.37], 0.42, 0.72, 0, 0.09, detail > 2 ? 24 : 10, STONE);
  }
  coping(out, P, [m - 4.42, sh], [m, ga], 0.24, -0.6, 0.14, detail);
  coping(out, P, [m, ga], [m + 4.42, sh], 0.24, -0.6, 0.14, detail);
  portal(out, P, m, { R: 4.12, r: 2.57, spring: 4.16, cap: [3.42, 4.16], lintel: [3.36, 4.16], doors: [[-2.22, -0.35], [0.35, 2.22]], steps: 4, deep: 1.35, carved: true }, detail);
  if (detail > 1) {
    // The tympanum: a cross on scallops and rays.
    const D = -1.35,
      c = [m, 4.3];
    slab(out, 'paint', P, m - 0.11, m + 0.11, 4.24, 6.05, D, D + 0.1, COPPER, { bottom: false });
    for (const v of [-1, 1]) slab(out, 'paint', P, v < 0 ? m - 0.63 : m + 0.11, v < 0 ? m - 0.11 : m + 0.63, 5.3, 5.52, D, D + 0.1, COPPER);
    if (detail > 2) {
      for (const i of range(25)) {
        const a = ((i + 0.5) / 25) * Math.PI,
          [x, y] = [Math.cos(a), Math.sin(a)],
          t = 0.018;
        quad(out, 'stone', F, P.q(c[0] + x * 0.75 + y * t, c[1] + y * 0.75 - x * t, D + 0.03), P.q(c[0] + x * 1.85 + y * t * 2, c[1] + y * 1.85 - x * t * 2, D + 0.03), P.q(c[0] + x * 1.85 - y * t * 2, c[1] + y * 1.85 + x * t * 2, D + 0.03), P.q(c[0] + x * 0.75 - y * t, c[1] + y * 0.75 + x * t, D + 0.03), STONE2);
      }
      for (const i of range(7)) {
        const a = ((i + 0.5) / 7) * Math.PI;
        archStroke(out, P, [c[0] + 1.86 * Math.cos(a), c[1] + 1.86 * Math.sin(a)], 0.42, a - Math.PI / 2, D + 0.05);
      }
    }
  }
  // The rose in its wall of render.
  const c = [w, 14.12],
    R = 2.4,
    n = pick(detail, 4, 6, 9, 16);
  if (detail < 2) {
    flat(out, 'render', S, 0, 2 * w, 7, 18.1, 0, OCHRE);
    ring(out, 'stone', S, c, 2.47, 0.04, 1.92, 0.04, detail ? 12 : 6, STONE);
    wheel(out, S, c, 1.92, { n: 7, mid: 0.64, foil: 0.46, at: 1.35 }, 0.03, 0.06, detail);
  } else {
    flat(out, 'render', S, 0, w - R, 7, 18.1, 0, OCHRE);
    flat(out, 'render', S, w + R, 2 * w, 7, 18.1, 0, OCHRE);
    for (const i of range(2 * n)) {
      const X = (k) => w - R * Math.cos((k / (2 * n)) * Math.PI),
        Y = (k) => R * Math.sin((k / (2 * n)) * Math.PI);
      quad(out, 'render', F, S.q(X(i), 7, 0), S.q(X(i + 1), 7, 0), S.q(X(i + 1), c[1] - Y(i + 1), 0), S.q(X(i), c[1] - Y(i), 0), OCHRE);
      quad(out, 'render', F, S.q(X(i), c[1] + Y(i), 0), S.q(X(i + 1), c[1] + Y(i + 1), 0), S.q(X(i + 1), 18.1, 0), S.q(X(i), 18.1, 0), OCHRE);
    }
    for (const [a, d, b, e, col] of [[2.4, 0.12, 2.52, 0.0, STONE], [2.24, 0.12, 2.4, 0.12, STONE], [2.1, -0.08, 2.24, 0.12, STONE2], [1.98, -0.08, 2.1, -0.08, STONE], [1.92, -0.34, 1.98, -0.08, STONE2]]) ring(out, 'stone', S, c, b, e, a, d, 2 * n, col);
    wheel(out, S, c, 1.92, { n: 7, mid: 0.64, foil: 0.45, at: 1.36 }, -0.34, -0.18, detail);
  }
  frieze(out, S, 0, 2 * w, [16.94, 17.5, 18.1], 0.49, 0, 0.16, detail, { cap: 0 });
  if (detail) slab(out, 'stone', S, 0, 2 * w, 18.03, 18.3, 0, 0.42, STONE2, { ends: false });
  // The louvres between two panels.
  flat(out, 'stone', S, 0, 2 * w, 18.1, 23.23, 0.1, STONE);
  for (const v of [-1, 1]) if (detail) flat(out, 'render', S, w + (v > 0 ? 2.46 : -4.8), w + (v > 0 ? 4.8 : -2.46), 18.65, 22.35, detail > 1 ? 0.115 : 0.13, OCHRE);
  for (const x of [-1.12, 0, 1.12]) {
    flat(out, 'glass', S, w + x - 0.4, w + x + 0.4, 18.95, 22.35, 0.125, LOUVRE);
    if (detail > 2) for (const i of range(13)) quad(out, 'glass', F, S.q(w + x - 0.38, 19 + i * 0.255, 0.2), S.q(w + x + 0.38, 19 + i * 0.255, 0.2), S.q(w + x + 0.38, 19.15 + i * 0.255, 0.14), S.q(w + x - 0.38, 19.15 + i * 0.255, 0.14), SLAT);
  }
  if (detail > 1) {
    for (const x of [-1.68, -0.56, 0.56, 1.68]) slab(out, 'stone', S, w + x - 0.15, w + x + 0.15, 18.3, 22.4, 0.1, 0.3, STONE, { bottom: false });
    for (const x of [-4.95, -2.2, 2.2, 4.95]) slab(out, 'stone', S, w + x - 0.13, w + x + 0.13, 18.3, 22.4, 0.1, 0.24, STONE, { bottom: false });
    slab(out, 'stone', S, 0, 2 * w, 22.38, 23.25, 0.1, 0.3, STONE, { ends: false });
  }
  // Seven blind arches.
  const k = 7,
    pitch = 9.7 / k;
  flat(out, 'render', S, 0, 2 * w, 23.23, 26.6, 0, OCHRE);
  for (const i of range(k + 1)) {
    const u = w - 4.85 + pitch * i;
    if (detail) slab(out, 'stone', S, u - 0.24, u + 0.24, 23.25, 24.85, 0, 0.16, STONE, { bottom: false, ends: detail > 1 });
    if (detail > 1) slab(out, 'stone', S, u - 0.33, u + 0.33, 24.72, 25.0, 0, 0.24, STONE);
    if (i < k && detail > 1) archivolt(out, 'stone', S, [u + pitch / 2, 25], [[0.69, 0], [0.69, 0.17], [0.45, 0.17], [0.45, 0]], detail > 2 ? 12 : 6, [STONE2, STONE, STONE2]);
    else if (i < k && detail) archivolt(out, 'stone', S, [u + pitch / 2, 24.9], [[0.69, 0.1], [0.45, 0.1]], 4, [STONE]);
  }
  frieze(out, S, 0, 2 * w, [26, 26.55, 27.07], 0.37, 0, 0.16, detail, { cap: 0 });
  if (detail) slab(out, 'stone', S, 0, 2 * w, 27.02, 27.24, 0, 0.42, STONE2, { ends: false });
  // The walk behind a balustrade, front and back.
  quad(out, 'ground', F, S.q(0, 27.2, 0), S.q(2 * w, 27.2, 0), [w, 27.2, -8.1], [-w, 27.2, -8.1], STEP2);
  flat(out, 'render', back, 0, 2 * w, 16, 26.6, 0, OCHRE);
  slab(out, 'stone', back, 0, 2 * w, 26.6, 27.24, 0, 0.2, STONE, { ends: false });
  for (const B of [S, back]) {
    const e = B === S ? 0.3 : 0.12,
      flip = B === S ? side(F, [w, -0.42 + e - 0.26], [-w, -0.42 + e - 0.26]) : side(F, [-w, -8.1 - e + 0.26], [w, -8.1 - e + 0.26]);
    if (detail < 2) {
      slab(out, 'stone', B, 0, 2 * w, 27.2, 28.35, e - 0.26, e, STONE, { ends: false, bottom: false });
      flat(out, 'stone', flip, 0, 2 * w, 27.2, 28.35, 0, STONE);
      continue;
    }
    for (const [a, b] of [[27.22, 27.42], [28.1, 28.35]]) {
      slab(out, 'stone', B, 0, 2 * w, a, b, e - 0.26, e, STONE, { ends: false });
      flat(out, 'stone', flip, 0, 2 * w, a, b, 0, STONE);
    }
    const posts = [0.15, w - 2.1, w + 2.1, 2 * w - 0.15];
    posts.forEach((u, i) => {
      box(out, 'stone', F, B.q(u, 27.2, e - 0.13).map((v, j) => v - (j === 1 ? 0 : j ? 0.16 : 0.2)), B.q(u, 28.42, e - 0.13).map((v, j) => v + (j === 1 ? 0 : j ? 0.16 : 0.2)), STONE);
      if (i === 3) return;
      const [a, b] = [u + 0.2, posts[i + 1] - 0.2],
        q = Math.round((b - a) / (detail > 2 ? 0.31 : 0.62));
      for (const r of range(q)) {
        const v = a + ((b - a) * (r + 0.5)) / q,
          t = detail > 2 ? 0.085 : 0.17;
        flat(out, 'stone', B, v - t, v + t, 27.4, 28.12, e - 0.05, STONE);
        flat(out, 'stone', flip, 2 * w - v - t, 2 * w - v + t, 27.4, 28.12, -0.05, STONE);
      }
    });
  }
}
/** Two thirds of a small circle about c, open towards `turn` + 90° below: a scallop of the tympanum. */
function archStroke(out, S, c, r, turn, d) {
  const n = 8,
    P = (i, q) => {
      const a = turn - 0.25 + ((Math.PI + 0.5) * i) / n;
      return S.q(c[0] + q * Math.cos(a), c[1] + q * Math.sin(a), d);
    };
  for (const i of range(n)) quad(out, 'stone', S.f, P(i, r - 0.05), P(i, r), P(i + 1, r), P(i + 1, r - 0.05), STONE2);
}

// --------------------------------------------------------------------------- roofs

const depthAt = (y) => (ROOF * (TOP - y)) / (TOP - EAVE);
/** A long low dormer on the roof plane that falls from the line of S: a shed roof over a row of small lights. */
function dormer(out, S, u, hw, detail) {
  if (detail < 1) return;
  const [y0, y1, y2] = [19.7, 20.62, 22.55],
    [d0, d2] = [depthAt(y0) + 0.02, depthAt(y2) - 0.02],
    e = d0 + 0.42,
    ye = y1 - 0.12,
    [a, b] = [u - hw, u + hw];
  flat(out, 'glass', S, a, b, y0, y1, d0, GLASS);
  const Q = (v, y, d) => S.q(v, y, d);
  quad(out, 'tile', S.f, Q(a - 0.4, ye, e), Q(b + 0.4, ye, e), Q(b + 0.4, y2, d2), Q(a - 0.4, y2, d2), TILE);
  if (detail < 2) return;
  quad(out, 'tile', S.f, Q(a - 0.4, ye - 0.12, e), Q(b + 0.4, ye - 0.12, e), Q(b + 0.4, ye, e), Q(a - 0.4, ye, e), RIDGE);
  quad(out, 'tile', S.f, Q(b + 0.4, ye - 0.12, e), Q(a - 0.4, ye - 0.12, e), Q(a - 0.4, y2 - 0.12, d2), Q(b + 0.4, y2 - 0.12, d2), RIDGE);
  for (const [v, k] of [[a, 1], [b, 0]]) {
    const cheek = [Q(v, y0, d0), Q(v, y2 - 0.1, d2), Q(v, y1, d0)],
      edge = v + (k ? -0.4 : 0.4),
      rim = [Q(edge, ye - 0.12, e), Q(edge, y2 - 0.12, d2), Q(edge, y2, d2), Q(edge, ye, e)];
    if (k) {
      cheek.reverse();
      rim.reverse();
    }
    patch(out, 'render', S.f, ...cheek, cheek[2], OCHRE2);
    quad(out, 'tile', S.f, ...rim, RIDGE);
  }
  const n = detail > 2 ? 8 : 4;
  for (const i of range(n + 1)) {
    const v = a + ((b - a) * i) / n;
    slab(out, 'render', S, v - 0.05, v + 0.05, y0, y1, d0, d0 + 0.05, OCHRE2, { ends: false, top: false, bottom: false });
  }
}
/** The great roof: a cross of equal ridges with copings on three gables. */
function roof(out, detail) {
  const e = EAVE,
    t = TOP;
  for (const s of [-1, 1]) {
    plane(out, 'tile', s, [[ROOF, e, FRONT + 0.4], [ROOF, e, MID + ROOF], [0, t, MID], [0, t, FRONT + 0.4]], TILE);
    plane(out, 'tile', s, [[ROOF, e, MID + ROOF], [END - 0.3, e, MID + ROOF], [END - 0.3, t, MID], [0, t, MID]], TILE);
    plane(out, 'tile', s, [[END - 0.3, e, MID - ROOF], [ROOF, e, MID - ROOF], [0, t, MID], [END - 0.3, t, MID]], TILE);
    plane(out, 'tile', s, [[ROOF, e, MID - ROOF], [ROOF, e, BACK + 0.3], [0, t, BACK + 0.3], [0, t, MID]], TILE);
    const A = mirrored(s, [0, 0], [0, -60]),
      X = mirrored(s, [0, MID], [END, MID]),
      Y = mirrored(s, [END, MID], [0, MID]);
    for (const z of [11.65, 19.15, 26.65]) dormer(out, A, A.at(z), 1.75, detail);
    dormer(out, A, A.at(49.2), 1.75, detail);
    dormer(out, X, X.at(12.6), 1.75, detail);
    dormer(out, Y, Y.at(END - 12.6), 1.75, detail);
    if (detail > 1) box(out, 'tile', F, [s > 0 ? 0 : -END + 0.4, t - 0.12, MID - 0.14], [s > 0 ? END - 0.4 : 0, t + 0.1, MID + 0.14], RIDGE);
  }
  if (detail > 1) box(out, 'tile', F, [-0.14, t - 0.12, BACK + 0.4], [0.14, t + 0.1, FRONT + 0.3], RIDGE);
}

// --------------------------------------------------------------------------- nave and transepts

const TRIPLE = (u) => [-1.4, 0, 1.4].map((v) => ({ u: u + v, w: 0.475, sill: 12.1, spring: 14.5 }));
/** The upper wall under the eaves: frieze, stone course and cornice. */
function eaves(out, S, u0, u1, detail) {
  frieze(out, S, u0, u1, [15.8, 16.35, 17.6], 0.45, 0, 0.1, detail, { cap: 0, split: 16.75 });
  if (detail) slab(out, 'stone', S, u0, u1, 17.6, EAVE + 0.02, 0, 0.33, STONE2, { top: false, ends: detail > 1 });
}
function nave(out, s, detail) {
  const S = mirrored(s, [NAVE, FRONT], [NAVE, TF]),
    A = mirrored(s, [AISLE, FRONT], [AISLE, TF]),
    L = S.length,
    // Distances from the front: the middles of the upper triples and the strips between them, then those of the aisle.
    bays = [11.65, 19.15, 26.7].map((z) => z + FRONT),
    strips = [15.4, 22.95].map((z) => z + FRONT),
    lights = [9.4, 12.25, 17, 19.75, 24.4, 27.15].map((z) => z + FRONT),
    piers = [14.75, 22].map((z) => z + FRONT);
  wall(out, 'render', S, [0, L], [8, EAVE], 0, detail ? bays.flatMap((u) => TRIPLE(S.at(u))) : [], OCHRE, detail, { trim: 0.19, deep: 0.3 });
  if (!detail) for (const u of bays) flat(out, 'glass', S, ...S.span(u - 1.8, u + 1.8), 12, 14.4, 0.05, GLASS);
  eaves(out, S, 0, L, detail);
  if (detail) for (const [a, b] of [...strips.map((u) => [u - 0.4, u + 0.4]), [L - 0.5, L]]) slab(out, 'stone', S, ...S.span(a, b), 11, 16.8, 0, 0.13, STONE, { top: false, bottom: false, ends: detail > 1 });
  // The aisle: two windows in each bay, well apart, between strips of stone under a lean-to.
  wall(out, 'render', A, [0, L], [FOOT, 8.5], 0, detail ? lights.map((u) => ({ u: A.at(u), w: 0.36, sill: 4.2, spring: 5.62 })) : [], OCHRE, detail, { trim: 0.24, deep: 0.3 });
  plinth(out, A, 0, L, detail);
  frieze(out, A, 0, L, [6.75, 7.25, 8.5], 0.45, 0, 0.1, detail, { cap: 0, split: 7.7 });
  if (detail) for (const u of piers) {
    slab(out, 'stone', A, ...A.span(u - 0.45, u + 0.45), FOOT, 4, 0, 0.42, STONE, { bottom: false, ends: detail > 1 });
    slab(out, 'stone', A, ...A.span(u - 0.4, u + 0.4), 4, 7.75, 0, 0.17, STONE, { bottom: false, top: false, ends: detail > 1 });
  }
  const o = 0.4;
  plane(out, 'tile', s, [[AISLE + o, 8.5, FRONT + 0.3], [AISLE + o, 8.5, TF], [NAVE, 11.5, TF], [NAVE, 11.5, FRONT + 0.3]], TILE);
  slab(out, 'paint', A, 0, L, 8.3, 8.5, 0, o, GUTTER, { ends: false, top: false });
}
/** The end wall of a transept: a great window with a wheel over lancets, louvres in stepped blind arches above. */
function gableEnd(out, s, detail) {
  const S = mirrored(s, [END, TF], [END, TB]),
    L = S.length,
    c = L / 2,
    k = (TOP - EAVE) / ROOF,
    top = (u) => TOP + 0.02 - Math.abs(u - c) * k,
    W = { u: c, w: 2.6, sill: 9.05, spring: 13.35, rise: 2.6, n: pick(detail, 2, 3, 6, 10), draw: true };
  wall(out, 'render', S, [0, L], [FOOT, 17.6], 0, detail > 1 ? [W] : [], OCHRE, detail, { trim: 0.26, deep: 0.5, ledge: 0.25 });
  patch(out, 'render', F, S.q(0, 17.6, 0), S.q(L, 17.6, 0), S.q(L, top(L), 0), S.q(0, top(0), 0), OCHRE);
  patch(out, 'render', F, S.q(0, top(0), 0), S.q(L, top(L), 0), S.q(c, top(c), 0), S.q(c, top(c), 0), OCHRE);
  // Corners of stone, thicker below.
  for (const v of [0, 1]) {
    const a = v ? L - 1.45 : -0.18,
      b = v ? L + 0.18 : 1.45;
    slab(out, 'stone', S, a, b, detail ? 13.2 : FOOT, 18.35, detail ? -1.5 : 0, 0.3, STONE, { bottom: false });
    if (detail) slab(out, 'stone', S, v ? L - 1.6 : -0.36, v ? L + 0.36 : 1.6, FOOT, 13.2, -1.6, 0.58, STONE, { bottom: false });
    joints(out, S, a, b, 13.2, 18.2, 0.62, 0.3, detail);
    joints(out, S, v ? L - 1.6 : -0.36, v ? L + 0.36 : 1.6, 0.4, 13.2, 0.62, 0.58, detail);
  }
  coping(out, S, [-0.3, top(-0.3)], [c, top(c)], 0.24, -0.5, 0.34, detail);
  coping(out, S, [c, top(c)], [L + 0.3, top(L + 0.3)], 0.24, -0.5, 0.34, detail);
  rakeTeeth(out, S, [1.5, top(1.5) - 0.35], [c - 0.2, top(c) - 0.6], 15, 0.2, 0.5, 0, 0.16, detail);
  rakeTeeth(out, S, [c + 0.2, top(c) - 0.6], [L - 1.5, top(L - 1.5) - 0.35], 15, 0.2, 0.5, 0, 0.16, detail);
  if (detail) {
    plinth(out, S, 1.5, L - 1.5, detail);
    frieze(out, S, 1.6, L - 1.6, [7.4, 7.95, 8.9], 0.45, 0, 0.1, detail, { split: 8.4 });
    for (const [a, b] of [[1.5, c - 2.86], [c + 2.86, L - 1.5]]) slab(out, 'stone', S, a, b, 12.8, 13.05, 0, 0.16, STONE, { ends: false });
  }
  louvres(out, S, c, [[0, 18.55, 20.95, 0.34], [-1.05, 18.55, 20.95, 0.34], [1.05, 18.55, 20.95, 0.34]], detail);
  blinds(out, S, c, [[0, 21.4, 23.6], [1.05, 21.4, 22.6], [2.05, 18.55, 21.4], [3.05, 18.55, 20.1], [4.05, 18.05, 18.95]], detail);
  // The great window.
  const g = detail > 1 ? -0.5 : 0.04,
    y = 13.2;
  fill(out, 'glass', S, opening(W, detail), W.sill, g, GLASS);
  if (detail < 2) {
    if (!detail) return;
    splay(out, 'stone', S, opening({ ...W, w: 2.86, rise: 2.86 }, 1), opening(W, 1), W.sill, 0.05, 0.05, STONE);
    wheel(out, S, [c, y], 1.95, { n: 8, mid: 0.6, foil: 0.4, at: 1.4 }, 0.06, 0.09, 1);
    return;
  }
  wheel(out, S, [c, y], 1.9, { n: 8, mid: 0.6, foil: 0.42, at: 1.4 }, g + 0.02, g + 0.2, detail);
  hoop(out, S, [c, y], 1.88, 2.06, g, g + 0.24, detail > 2 ? 32 : 16, STONE);
  for (const i of range(5)) {
    const p = 5.2 / 5,
      u = c - 2.6 + p * (i + 0.5),
      h = 11.05 - 0.14 * Math.pow(i - 2, 2) * -1 - 0.14 * 2;
    archivolt(out, 'stone', S, [u, h], [[p / 2, g + 0.16], [p / 2 - 0.12, g + 0.16], [p / 2 - 0.12, g]], detail > 2 ? 8 : 4, [STONE, STONE2]);
    if (i) slab(out, 'stone', S, u - p / 2 - 0.09, u - p / 2 + 0.09, W.sill, 11.3, g, g + 0.18, STONE, { bottom: false });
    if (detail > 2) for (const v of range(4)) flat(out, 'glass', S, u - 0.4, u + 0.4, 9.45 + v * 0.45, 9.49 + v * 0.45, g + 0.03, LEAD);
  }
}
/** Louvred lights drawn on a gable, with their stone edges. */
function louvres(out, S, c, list, detail) {
  for (const [v, sill, top, w] of list) {
    const o = { u: c + v, w, sill, spring: top - w, kind: 'louvre' };
    if (detail < 1) {
      if (!v) flat(out, 'glass', S, c - 1.2, c + 1.2, sill, top - 0.1, 0.05, LOUVRE);
    } else pane(out, S, o, 0.03, detail);
    if (detail < 2) continue;
    splay(out, 'stone', S, opening({ ...o, w: w + 0.16 }, detail), opening(o, detail), sill, 0.14, 0.14, STONE);
    if (detail > 2) {
      splay(out, 'stone', S, opening({ ...o, w: w + 0.16 }, detail), opening({ ...o, w: w + 0.16 }, detail), sill, 0, 0.14, STONE2);
      splay(out, 'stone', S, opening(o, detail), opening(o, detail), sill, 0.14, 0.03, STONE2);
    }
    slab(out, 'stone', S, o.u - w - 0.22, o.u + w + 0.22, sill - 0.2, sill, 0, 0.22, STONE, { ends: detail > 2 });
  }
}
/** Blind arches on both sides of the middle, drawn as raised edges. */
function blinds(out, S, c, list, detail) {
  if (detail < 2) return;
  for (const [v, sill, top] of list)
    for (const s of v ? [-1, 1] : [1]) {
      const o = { u: c + s * v, w: 0.34, sill, spring: top - 0.34, kind: 'blind', plain: true };
      pane(out, S, o, 0.015, detail);
      splay(out, 'stone', S, opening({ ...o, w: 0.42 }, detail), opening(o, detail), sill, 0.05, 0.05, STONE);
    }
}
function transept(out, s, detail) {
  for (const [S, front] of [[mirrored(s, [NAVE, TF], [END, TF]), true], [mirrored(s, [END, TB], [NAVE, TB]), false]]) {
    const L = S.length;
    wall(out, 'render', S, [0, L], [FOOT, EAVE], 0, front && detail ? [12.9, 14.4].map((x) => ({ u: S.at(x - NAVE), w: 0.475, sill: 12.15, spring: 14.72 })) : [], OCHRE, detail, { trim: 0.19 });
    if (front && !detail) flat(out, 'glass', S, ...S.span(5.8, 8.1), 12.2, 15, 0.05, GLASS);
    eaves(out, S, ...S.span(front ? 0 : 1.2, front ? L - 1.2 : L), detail);
    if (front && detail) slab(out, 'stone', S, ...S.span(0, 0.5), 11, 16.8, 0, 0.13, STONE, { top: false, bottom: false, ends: detail > 1 });
    if (front && detail) {
      const [a, b] = S.span(AISLE - NAVE, L - 1.4);
      frieze(out, S, a, b, [7.4, 7.95, 8.9], 0.45, 0, 0.1, detail, { split: 8.4 });
      plinth(out, S, a, b, detail);
    }
  }
  gableEnd(out, s, detail);
}

// --------------------------------------------------------------------------- choir, apse and sacristies

function choir(out, detail) {
  for (const s of [-1, 1]) {
    const S = mirrored(s, [NAVE, TB], [NAVE, BACK]),
      L = S.length;
    wall(out, 'render', S, [0, L], [8, EAVE], 0, detail ? [2.4, 3.9, 6.6, 8.1].map((u) => ({ u: S.at(u), w: 0.475, sill: 12.1, spring: 14.7 })) : [], OCHRE, detail, { trim: 0.19 });
    if (!detail) for (const u of [2, 6.2]) flat(out, 'glass', S, ...S.span(u, u + 2.3), 12.2, 15, 0.05, GLASS);
    eaves(out, S, ...S.span(0, L - 1.2), detail);
  }
  const S = side(F, [NAVE, BACK], [-NAVE, BACK]),
    L = S.length,
    c = L / 2,
    k = (TOP - EAVE) / ROOF,
    top = (u) => TOP + 0.02 - Math.abs(u - c) * k;
  flat(out, 'render', S, 0, L, 6, top(0), 0, OCHRE);
  patch(out, 'render', F, S.q(0, top(0), 0), S.q(L, top(L), 0), S.q(c, top(c), 0), S.q(c, top(c), 0), OCHRE);
  for (const v of [0, 1]) {
    const [a, b] = v ? [L - 1.3, L + 0.18] : [-0.18, 1.3];
    slab(out, 'stone', S, a, b, 7, 18.35, -1.4, 0.3, STONE, { bottom: false });
    joints(out, S, a, b, 9, 18.2, 0.62, 0.3, detail);
  }
  coping(out, S, [-0.3, top(-0.3)], [c, top(c)], 0.24, -0.5, 0.34, detail);
  coping(out, S, [c, top(c)], [L + 0.3, top(L + 0.3)], 0.24, -0.5, 0.34, detail);
  rakeTeeth(out, S, [1.4, top(1.4) - 0.35], [c - 0.2, top(c) - 0.6], 15, 0.2, 0.5, 0, 0.16, detail);
  rakeTeeth(out, S, [c + 0.2, top(c) - 0.6], [L - 1.4, top(L - 1.4) - 0.35], 15, 0.2, 0.5, 0, 0.16, detail);
  louvres(out, S, c, [[0, 21.7, 23.75, 0.28], [-0.9, 21.2, 22.66, 0.28], [0.9, 21.2, 22.66, 0.28]], detail);
  blinds(out, S, c, [[1.77, 20.2, 21.58], [2.63, 19, 20.5], [3.5, 18.1, 19.28], [4.35, 17.9, 18.65]], detail);
  if (detail > 1) {
    slab(out, 'stone', S, c - 0.09, c + 0.09, TOP + 0.35, TOP + 1.2, -0.1, 0.08, STONE, { bottom: false });
    slab(out, 'stone', S, c - 0.3, c + 0.3, TOP + 0.75, TOP + 0.93, -0.1, 0.08, STONE);
  }
}
/** Points of a half round behind the gable: azimuth a in degrees from the axis, positive to the right. */
const bow = (r, a, y) => [r * Math.sin((a * Math.PI) / 180), y, BACK - r * Math.cos((a * Math.PI) / 180)];
/** Bands of a half round over the azimuths `at` (rising), through a profile of [radius, height]. */
function band(out, slot, at, profile, color) {
  for (let i = 0; i + 1 < at.length; i++) for (let j = 0; j + 1 < profile.length; j++) patch(out, slot, F, bow(profile[j][0], at[i + 1], profile[j][1]), bow(profile[j][0], at[i], profile[j][1]), bow(profile[j + 1][0], at[i], profile[j + 1][1]), bow(profile[j + 1][0], at[i + 1], profile[j + 1][1]), color);
}
const facet = (r, a, b) => {
  const [p, q] = [bow(r, b, 0), bow(r, a, 0)];
  return side(F, [p[0], p[2]], [q[0], q[2]]);
};
const both = (list) => [...list.slice(1).map((a) => -a).reverse(), ...list];
function apse(out, detail) {
  // The upper round: five windows between strips.
  const r = 5.3,
    at = detail > 1 ? both([0, 9.2, 18.7, 27.3, 45.7, 57, 65, 83, 90]).filter((a) => a) : detail ? [-90, -57, -18.7, 18.7, 57, 90] : [-90, -30, 30, 90],
    fine = detail > 2 ? range(33).map((i) => -90 + (i * 180) / 32) : detail > 1 ? range(17).map((i) => -90 + (i * 180) / 16) : at;
  for (let i = 0; i + 1 < at.length; i++) {
    const [a, b] = [at[i], at[i + 1]],
      S = facet(r, a, b),
      m = (a + b) / 2,
      win = detail > 1 ? [0, 36.5, 74].some((v) => Math.abs(Math.abs(m) - v) < 1) : Math.abs(m) < 60;
    wall(out, 'render', S, [0, S.length], [8.6, 14.97], 0, win && detail ? [{ u: S.length / 2, w: 0.525, sill: 9.8, spring: 11.5 }] : [], OCHRE, detail, { trim: 0.26 });
    if (win && !detail) flat(out, 'glass', S, S.length / 2 - 0.7, S.length / 2 + 0.7, 9.8, 12, 0.05, GLASS);
    if (detail < 2) continue;
    teeth(out, S, 0, S.length, 13, 0.32, 0.4, 0, 0.1, detail);
    teeth(out, S, 0, S.length, 14.2, 0.3, 0.4, 0, 0.1, detail);
  }
  if (detail > 1) {
    band(out, 'stone', fine, [[r, 13], [r + 0.12, 13], [r + 0.12, 13.24], [r, 13.3]], STONE);
    for (const v of [-57, -18.7, 18.7, 57]) {
      const S = facet(r + 0.02, v - 3.6, v + 3.6);
      slab(out, 'stone', S, 0, S.length, 8.6, 13, -0.1, 0.14, STONE, { top: false, bottom: false });
    }
    for (const v of [-57, -18.7, 18.7, 57]) {
      const S = facet(r + 0.02, v - 6, v + 6);
      disc(out, 'glass', S, [S.length / 2, 13.62], 0.2, 0.06, detail > 2 ? 10 : 6, GLASS);
      if (detail > 2) hoop(out, S, [S.length / 2, 13.62], 0.2, 0.29, 0.02, 0.1, 10, STONE);
    }
  }
  band(out, 'stone', fine, [[r + 0.12, detail > 1 ? 14.2 : 13], [r + 0.12, 14.97]], STONE);
  if (detail > 1) band(out, 'stone', fine, [[r, 14.2], [r + 0.12, 14.2]], STONE2);
  band(out, 'paint', fine, [[r + 0.12, 14.97], [r + 0.42, 15.1], [r + 0.42, 15.38]], GUTTER);
  // The half cone leans on the gable.
  for (let i = 0; i + 1 < fine.length; i++) patch(out, 'tile', F, bow(r + 0.42, fine[i + 1], 15.38), bow(r + 0.42, fine[i], 15.38), [0, 21.05, BACK - 0.05], [0, 21.05, BACK - 0.05], HELM);
  // The ambulatory round its foot.
  const R = 9.75,
    A = detail > 1 ? both([0, 10.6, 20.5, 30.6, 41, 51.4, 61, 70, 79, 88, 90]) : detail ? [-90, -61, -20.5, 20.5, 61, 90] : [-90, -45, 0, 45, 90],
    f2 = detail > 2 ? range(41).map((i) => -90 + i * 4.5) : A;
  for (let i = 0; i + 1 < A.length; i++) {
    const [a, b] = [A[i], A[i + 1]],
      S = facet(R, a, b),
      m = Math.abs(a + b) / 2,
      win = detail > 1 ? [5.3, 35.8, 46.2, 74.5, 83.5].some((v) => Math.abs(m - v) < 0.6) : detail === 1 && m < 85;
    wall(out, 'render', S, [0, S.length], [FOOT, 7], 0, win ? (detail > 1 ? [0] : [-0.95, 0.95]).map((v) => ({ u: S.length / 2 + v, w: 0.34, sill: 3.85, spring: 5.16 })) : [], OCHRE, detail, { trim: 0.2 });
    teeth(out, S, 0, S.length, 6.4, 0.4, 0.42, 0, 0.1, detail);
  }
  band(out, 'stone', f2, (detail > 1 ? PLINTH : [[0.12, FOOT], [0.12, 0.45]]).map(([d, y]) => [R + d, y]), BASE);
  if (detail > 1) band(out, 'stone', f2, [[R, 6.4], [R + 0.12, 6.4]], STONE2);
  band(out, 'stone', f2, [[R + 0.12, detail > 1 ? 6.4 : 6], [R + 0.12, 7]], STONE);
  band(out, 'paint', f2, [[R + 0.12, 7], [R + 0.45, 7.05], [R + 0.45, 7.25]], GUTTER);
  band(out, 'tile', f2, [[R + 0.45, 7.25], [r, 9.35]], HELM);
  if (detail)
    for (const v of [-61, -20.5, 20.5, 61]) {
      const S = facet(R, v - 1.84, v + 1.84);
      slab(out, 'stone', S, 0, S.length, FOOT, 5.3, -0.1, 0.62, STONE, { top: false, bottom: false });
      quad(out, 'stone', F, S.q(0, 5.3, 0.62), S.q(S.length, 5.3, 0.62), S.q(S.length, 5.65, 0.2), S.q(0, 5.65, 0.2), STONE2);
      slab(out, 'stone', S, 0, S.length, 5.3, 6.5, -0.1, 0.2, STONE, { top: false, bottom: false });
    }
}
/** A tile face that is not plane, as two triangles. */
function bent(out, f, a, b, c, d, color) {
  patch(out, 'tile', f, a, b, c, c, color);
  patch(out, 'tile', f, a, c, d, d, color);
}
/** A low rounded opening that lifts the tiles like an eyelid, on a plane falling `k` per metre from the line of S. */
function eyebrow(out, S, u, y0, hw, h, at, detail) {
  if (detail < 1) return;
  const n = pick(detail, 0, 4, 8, 14),
    H = (i) => h * Math.pow(Math.sin((i / n) * Math.PI), 1.5),
    U = (i) => u - hw + (2 * hw * i) / n,
    d = at(y0) + 0.04;
  for (const i of range(n)) {
    const [a, b, p, q] = [U(i), U(i + 1), H(i), H(i + 1)];
    patch(out, 'glass', S.f, S.q(a, y0, d), S.q(b, y0, d), S.q(b, y0 + q, d), S.q(a, y0 + p, d), GLASS);
    // The tiles run back from the arch to the plane, a little uphill.
    const e = 0.3,
      up = 1.25,
      P = (v, t, g) => S.q(v, t, g);
    bent(out, S.f, P(a, y0 + p - e * 0.2 * (p > 0 ? 1 : 0), d + (p > 0 ? e : 0)), P(b, y0 + q - e * 0.2 * (q > 0 ? 1 : 0), d + (q > 0 ? e : 0)), P(b, y0 + q * up + 0.02, at(y0 + q * up)), P(a, y0 + p * up + 0.02, at(y0 + p * up)), TILE);
    if (detail > 2 && i && i % 2 === 0) flat(out, 'glass', S, a - 0.03, a + 0.03, y0, y0 + p, d + 0.03, LEAD);
  }
}
function sacristy(out, s, detail) {
  const [x0, x1, y, t] = [NAVE, 17.3, 9, 15.6],
    [xr, zr] = [11.9, -48.4],
    back = mirrored(s, [x1, BACK], [x0, BACK]),
    flank = mirrored(s, [x1, TB], [x1, BACK]),
    o = 0.4;
  for (const [S, a, b] of [[back, 0, x1 - x0], [flank, 0, TB - BACK]]) {
    const L = b - a,
      windows = S === flank ? [3.1, 7.6].map((v) => ({ u: S.at(v), w: 0.42, sill: 2.75, spring: 4.0 })) : [];
    wall(out, 'render', S, [0, L], [FOOT, y], 0, detail ? windows : [], OCHRE, detail, { trim: 0.22 });
    plinth(out, S, 0, L, detail);
    frieze(out, S, 0, L, [7.25, 7.75, 8.8], 0.42, 0, 0.1, detail, { cap: 0, split: 8.1 });
    slab(out, 'paint', S, -0.1, L + 0.1, 8.78, y, 0, o, GUTTER, { top: false, ends: detail > 1 });
    if (detail > 1 && S === back) slab(out, 'stone', S, 0, L, 6.8, 7, 0, 0.12, STONE, { ends: false });
    if (S === flank && detail) {
      for (const v of [3.1, 7.6]) {
        const u = S.at(v);
        for (const g of [-0.75, 0, 0.75]) {
          flat(out, 'glass', S, u + g - 0.26, u + g + 0.26, 5.85, 6.75, 0.02, GLASS);
          if (detail > 2) flat(out, 'glass', S, u + g - 0.02, u + g + 0.02, 5.85, 6.75, 0.035, LEAD);
        }
        if (detail > 1) {
          for (const g of [-1.12, -0.37, 0.37, 1.12]) slab(out, 'stone', S, u + g - 0.1, u + g + 0.1, 5.85, 6.75, 0, 0.09, STONE, { top: false, bottom: false });
          slab(out, 'stone', S, u - 1.3, u + 1.3, 6.75, 6.95, 0, 0.09, STONE);
          slab(out, 'stone', S, u - 1.35, u + 1.35, 5.65, 5.85, 0, 0.16, STONE);
        }
      }
      slab(out, 'stone', S, ...S.span(4.95, 5.75), FOOT, 8.15, 0, 0.17, STONE, { top: false, bottom: false });
    }
  }
  if (detail) {
    // The outer corner is a pier of stone, thicker at its foot.
    const c = (a, b, y0, y1, e) => box(out, 'stone', F, [s > 0 ? x1 - a : -x1 - e, y0, BACK - e], [s > 0 ? x1 + e : -x1 + a, y1, BACK + b], STONE);
    c(1.1, 1.1, FOOT, 6, 0.45);
    c(1.1, 1.1, 6, 7.6, 0.2);
    if (detail > 2) {
      joints(out, back, ...back.span(-0.45, 1.1), 0.4, 6, 0.62, 0.45, detail);
      joints(out, flank, ...flank.span(TB - BACK - 1.1, TB - BACK + 0.45), 0.4, 6, 0.62, 0.45, detail);
    }
  }
  // The hipped roof runs back against the transept.
  plane(out, 'tile', s, [[x1 + o, y, TB], [x1 + o, y, BACK - o], [xr, t, zr], [xr, t, TB]], TILE);
  plane(out, 'tile', s, [[x1 + o, y, BACK - o], [x0, y, BACK - o], [xr, t, zr], [xr, t, zr]], TILE);
  plane(out, 'tile', s, [[x0, y, BACK - o], [x0, y, TB], [xr, t, TB], [xr, t, zr]], TILE);
  eyebrow(out, mirrored(s, [x1, zr], [x0, zr]), s > 0 ? 5.3 : 5.3, 10.1, 1.75, 0.72, (v) => ((t - v) / (t - y)) * (zr - BACK + o), detail);
  eyebrow(out, mirrored(s, [xr, TB], [xr, BACK]), s > 0 ? 5.3 : BACK * -1 + TB - 5.3, 10.1, 1.75, 0.72, (v) => ((t - v) / (t - y)) * (x1 + o - xr), detail);
}

// --------------------------------------------------------------------------- small rounds beside the towers

/** Walls of a round from azimuth a0 (degrees from +Z towards +X) in n facets, each a side. */
const facets = (x, z, r, a0, a1, n) =>
  range(n).map((i) => {
    const P = (k) => {
      const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
      return [x + r * Math.sin(a), z + r * Math.cos(a)];
    };
    return side(F, P(i), P(i + 1));
  });
function stairs(out, detail) {
  // The stair turret on the right tower.
  const [x, z, r] = [14, -4.1, 2],
    n = pick(detail, 6, 8, 12, 18),
    walls = facets(x, z, r, -45, 225, n);
  walls.forEach((S, i) => {
    const L = S.length,
      a = -45 + (270 * (i + 0.5)) / n,
      near = (v) => a - v > -135 / n + 0.01 && a - v < 135 / n + 0.01,
      w = near(22.5) || (detail > 1 && near(157.5)),
      bands = w && detail ? [[FOOT, 6, 5.6], [6, 8.7, 8], [8.7, 11.3, 10.8], [11.3, 13.9, 13.35], [13.9, 17.5, 16.1], [17.5, 21, 20.3]] : [[FOOT, 8.7], [8.7, 21]];
    for (const [y0, y1, y] of bands) wall(out, 'stone', S, [0, L], [y0, y1], 0, y ? [{ u: L / 2, w: 0.22, sill: y - 1.25, spring: y - 0.22, plain: true }] : [], y1 < 9 ? BASE : STONE, detail, { deep: 0.25, ledge: detail > 2 ? 0.08 : 0 });
    if (detail > 2) {
      joints(out, S, 0, L, 0.7, 4.1, 0.72, 0, 3);
      if (!w) joints(out, S, 0, L, 4.3, 17.4, 0.72, 0, 3);
    }
    teeth(out, S, 0, L, 18, 0.4, 0.36, 0, 0.1, detail);
  });
  if (detail) for (const [y, h, e] of [[8.55, 0.3, 0.14], [18, 0.35, 0.14], [20.7, 0.4, 0.22]]) round(out, 'stone', F, x, z, [[y, r], [y + 0.06, r + e], [y + h - 0.06, r + e], [y + h, r]], detail > 2 ? 24 : 12, STONE2, { turn: Math.PI / 8 });
  round(out, 'tile', F, x, z, [[21, r + 0.3], [22.7, 0]], pick(detail, 6, 8, 12, 24), HELM);
}
/** The baptistery on the left tower: five ochre panels, a window or a blind arch in turn, between strips of stone. */
function baptistery(out, detail) {
  const [x, z, r] = [-12.9, -4.15, 2.1],
    [ledge, panel, eave] = [3.5, 5.64, 6.35],
    m = pick(detail, 6, 10, 18, 28);
  if (detail < 2) for (const S of facets(x, z, r, -180, 0, pick(detail, 4, 6))) flat(out, 'stone', S, 0, S.length, FOOT, eave, 0, BASE);
  else {
    for (const S of facets(x, z, r, -180, 0, detail > 2 ? 18 : 9)) {
      flat(out, 'stone', S, 0, S.length, FOOT, ledge + 0.1, 0, BASE);
      joints(out, S, 0, S.length, 0.3, 3.3, 0.62, 0, detail);
    }
    for (const i of range(5)) {
      const [S] = facets(x, z, r, -160 + i * 30, -140 + i * 30, 1),
        L = S.length;
      wall(out, 'render', S, [0, L], [ledge, panel + 0.04], 0, [{ u: L / 2, w: 0.28, sill: 3.78, spring: 4.69, kind: i % 2 ? 'blind' : undefined }], OCHRE, detail, { deep: 0.24, ledge: 0 });
      teeth(out, S, 0, L, panel, 0.34, L / 3, 0, 0.06, detail);
      slab(out, 'stone', S, 0, L, panel, eave - 0.2, 0, 0.06, STONE, { top: false, ends: false });
    }
    for (const i of range(6))
      for (const S of facets(x, z, r, i ? -170 + i * 30 : -180, i < 5 ? -160 + i * 30 : 0, i % 5 ? 1 : 2)) slab(out, 'stone', S, 0, S.length, ledge, eave - 0.2, 0, 0.06, STONE, { top: false, bottom: false });
  }
  if (detail) for (const [y, h, e] of [[ledge, 0.2, 0.16], [eave - 0.22, 0.24, 0.24]]) round(out, 'stone', F, x, z, [[y, r], [y + 0.05, r + e], [y + h - 0.05, r + e], [y + h, r]], m, STONE2);
  round(out, 'tile', F, x, z, [[eave, r + 0.3], [7.75, 0]], m, HELM);
}

// --------------------------------------------------------------------------- steps and fence

function forecourt(out, detail) {
  const G = frame(0, 0, 0);
  // A landing before the doors and eight steps down to the plaza.
  quad(out, 'ground', G, [-13.4, FLOOR, 1.3], [13.4, FLOOR, 1.3], [13.4, FLOOR, -1.8], [-13.4, FLOOR, -1.8], STEP);
  flight(out, 'ground', G, 13.4, 1.3, FLOOR, 4.1, 0, 8, detail, STEP, { side: STEP2, wall: 0.45, base: 1.5 });
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [13.4, 13.85] : [-13.85, -13.4];
    box(out, 'ground', G, [a, -2, 0], [b, FLOOR + 0.12, 1.35], STEP);
    if (!detail) continue;
    // Gate piers at the ends of the iron fence.
    box(out, 'stone', G, [s * 14.9 - 0.45, -1.5, 5.15], [s * 14.9 + 0.45, 1.75, 6.05], BASE);
    if (detail > 1) box(out, 'stone', G, [s * 14.9 - 0.55, 1.75, 5.05], [s * 14.9 + 0.55, 1.95, 6.15], STONE);
  }
  if (detail < 2) return;
  const S = side(G, [-14.45, 5.6], [14.45, 5.6]),
    B = side(G, [14.45, 5.6], [-14.45, 5.6]),
    L = S.length,
    n = 12;
  for (const T of [S, B]) for (const y of [0.18, 0.85, 1.3]) slab(out, 'paint', T, 0, L, y, y + 0.05, 0, 0.025, IRON, { ends: false });
  for (const i of range(n + 1)) {
    const x = -14.45 + (L * i) / n;
    box(out, 'paint', G, [x - 0.06, -0.3, 5.54], [x + 0.06, 1.55, 5.66], IRON);
  }
  const m = detail > 2 ? 190 : 60;
  for (const i of range(m)) for (const T of [S, B]) flat(out, 'paint', T, (L * (i + 0.5)) / m - 0.012, (L * (i + 0.5)) / m + 0.012, 0.18, 1.5, 0.01, IRON);
}

export function build(out, detail) {
  for (const s of [-1, 1]) tower(out, s, detail);
  centre(out, detail);
  roof(out, detail);
  for (const s of [-1, 1]) {
    nave(out, s, detail);
    transept(out, s, detail);
    sacristy(out, s, detail);
  }
  choir(out, detail);
  apse(out, detail);
  stairs(out, detail);
  baptistery(out, detail);
  forecourt(out, detail);
}
const draw = (detail) => (out) => build(out, detail);
const over = { over: ['ground', 'stone', 'render', 'tile', 'glass', 'paint'] };
export const buildSkyline = layered(outward(draw(0), { maxTriangles: 1000 }), over);
export const buildDistrict = layered(outward(draw(1), { maxTriangles: 4000 }), over);
export const buildStreet = layered(outward(draw(2), { maxTriangles: 16000 }), over);
export const buildCloseup = layered(outward(draw(3), { maxTriangles: 64000 }), over);
