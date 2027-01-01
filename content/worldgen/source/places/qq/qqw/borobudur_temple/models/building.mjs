/**
 * Borobudur as it stands since the restoration of 1975-1982: a hill cased in andesite. A broad foot of two steps,
 * five square terraces whose sides step out twice, each ringed by a walled gallery under a balustrade crowded with
 * niches, their seated Buddhas and small pinnacles; three rounded terraces with 32, 24 and 16 bell-shaped stupas
 * pierced by a lattice; and in the middle the great closed bell with its plain, blunt eight-sided spire. A stair
 * climbs the middle of every side, under gates at the second, fourth and fifth terrace.
 *
 * Frame (footprint.json): the great stupa's axis is the origin, +X east, +Z south; the monument lies square to the
 * compass. Plan (outlines, niches, places of the stupas) and section (levels) are read off the scaled drawings on
 * Wikimedia Commons and agree with the mapped terraces. Y = 0 is the lawn at the foot.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_basalt', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.94 },
  dark: { slot: 'door', graph: 'wood_plain', roughness: 1 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inStone = (hex) => shows(hex, [0.54, 0.56, 0.54]);
const inCarved = (hex) => shows(hex, [0.91, 0.91, 0.91]);

// Andesite: mid grey on the sheltered walls with paler and browner courses, near black with lichen on crowns, cornices and bells.
const WALL = ['60666b', '53575e', '6a6d6a', '4b5056'].map(inStone),
  FLOOR = inStone('63696e'),
  ROUND = inStone('767c81'),
  FOOT = inStone('5b6066'),
  LEDGE = inCarved('555961'),
  BELL = ['545860', '5d6167', '4c5158', '646769', '56595e'].map(inCarved),
  NICHE = ['5b6066', '666a6a', '51555d', '6d7070'].map(inCarved),
  CROWN = ['3e4248', '484b52', '373a40', '50525a'].map(inCarved),
  STATUE = inCarved('7b808b'),
  BAND = inCarved('6a6d6b'),
  STEP = inCarved('676d72');
const DARK = shows('23211e', [0.82, 0.82, 0.82]);

const chance = (n) => {
  const v = Math.sin(n * 127.1 + 3.3) * 43758.5453;
  return v - Math.floor(v);
};
const of = (list, n) => list[Math.floor(chance(n) * list.length)];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

// --------------------------------------------------------------------------------------- the plan

/**
 * Outlines of one quarter, each as pairs [distance from the axis, half width up to which it holds], from the middle
 * of a side to the corner; the last distance is the corner's own.
 */
const FOOT_OUT = [[60.3, 25.3], [57.7, 42.9], [55.2]],
  PLATFORM = [[57.3, 22.2], [54.7, 39.8], [52.1]],
  PLATFORM_IN = [[56, 20.9], [53.4, 38.6], [50.8]];
/** Terraces: plinth, outer and inner face of the balustrade; floor below, own floor, top of the balustrade. */
const TERRACES = [
  { plinth: [[50.6, 15.5], [47.9, 33], [45.3]], outer: [[49.6, 14.5], [46.9, 32], [44.1]], inner: [[47.6, 12.4], [44.9, 30], [42.2]], y0: 3.4, y1: 5.4, top: 8.5, crown: 9.6, niches: [3, 5, 3] },
  { plinth: [[45.9, 10.7], [43.3, 28.2], [40.6]], outer: [[45.3, 10.1], [42.7, 27.6], [40]], inner: [[43.7, 8.5], [41.1, 25.8], [38.4]], y0: 5.4, y1: 8.7, top: 10.65, crown: 12.3, niches: [3, 5, 3] },
  { plinth: [[42.2, 6.9], [39.5, 24.4], [36.8]], outer: [[41.6, 6.3], [38.9, 23.8], [36.2]], inner: [[40, 4.7], [37.3, 22.1], [34.6]], y0: 8.7, y1: 11.5, top: 13.5, crown: 15.2, niches: [1, 5, 3] },
  { plinth: [[35.6, 20.5], [33.1]], outer: [[35, 19.9], [32.5]], inner: [[33.4, 18.3], [30.9]], y0: 11.5, y1: 13.8, top: 15.7, crown: 17.4, niches: [5, 3] },
  { plinth: [[32, 16.6], [29.1]], outer: [[31.4, 16], [28.5]], inner: [[29.8, 14.4], [26.9]], y0: 13.8, y1: 16.1, top: 18, crown: 19.7, niches: [4, 3] },
];
const GAP = 1.35;

/** Points of an outline round the north-east quarter, from beside the north stair to beside the east stair. */
function quarter(line, gap = GAP) {
  const c = line.length - 1;
  const half = [];
  // From the corner back to the middle, on the north side: x grows, z = -distance.
  let from = gap;
  line.forEach(([e, b], i) => {
    half.push([from, -e]);
    if (i < c) half.push([b, -e]);
    from = b;
  });
  const corner = line[c][0];
  // `from` is the last break: the corner run starts there and ends in the corner itself.
  const north = [...half, [corner, -corner]];
  const east = half
    .slice()
    .reverse()
    .map(([x, z]) => [-z, -x]);
  return [...north, ...east];
}
/** The whole outline turned by quarters; with a depth, notched at the stairs. */
function whole(line, depth) {
  const ring = [];
  for (let k = 0; k < 4; k++) {
    const pts = quarter(line).map((p) => turned(p, k));
    if (depth) {
      const e = line[0][0];
      ring.push(turned([GAP, -(e - depth)], k), ...pts, turned([e - depth, -GAP], k));
    } else ring.push(...(k === 0 ? pts : pts));
  }
  return ring;
}
/** Quarter turns clockwise seen from above (north to east to south). */
function turned([x, z], k) {
  return [
    [x, z],
    [-z, x],
    [-x, -z],
    [z, -x],
  ][k];
}
/** The facade of side k at a distance: 0 north, 1 east, 2 south, 3 west; u runs clockwise... as seen on the wall. */
function side(k, e) {
  const [nx, nz] = turned([0, -1], k);
  return facade([nx * e, nz * e], [nz, -nx]);
}

// ------------------------------------------------------------------------------------ small stupas

/** A little solid stupa or jewel on a ledge. */
function pinnacle(out, [x, z], y, h, r, detail, color, sides = 4, slim = false) {
  if (detail < 3) {
    lathe(out, 'carved', [x, z], [[y, r, r], [y + h, 0, 0]], 4, color, { rotation: Math.PI / 4 });
    return;
  }
  lathe(out, 'carved', [x, z], slim ? [[y, r, r], [y + h, 0, 0]] : [[y, r, r], [y + h * 0.45, r * 0.72, r * 0.72], [y + h, r * 0.12, r * 0.12]], sides, color, { capTop: !slim, rotation: sides === 4 ? Math.PI / 4 : 0 });
}

/** A niche on the balustrade: pilasters and an arched mouth, the Buddha seated in it, a stepped roof and its crown. */
function niche(out, F, u, d, y, top, crown, detail, seed, hung = false) {
  const color = of(NICHE, seed),
    w = 0.9,
    back = d - 1.15;
  if (detail === 1) {
    // Every other one, a little larger, keeps the spiky outline from afar.
    const e = w * 1.25;
    const base = [F.P(u - e, top - 0.4, d), F.P(u + e, top - 0.4, d), F.P(u + e, top - 0.4, back), F.P(u - e, top - 0.4, back)],
      apex = F.P(u, crown, (d + back) / 2);
    base.forEach((p, i) => tri(out, 'carved', p, base[(i + 1) % 4], apex, color));
    return;
  }
  const face = d + 0.55;
  if (detail === 2) {
    // Front, cheeks and a pointed roof; the mouth is a dark pane.
    const p = (a, b, e) => F.P(u + a, b, e);
    flat(out, 'carved', F, u - w, u + w, y, top, face, color);
    quad4(out, 'carved', p(-w, y, back), p(-w, y, face), p(-w, top, face), p(-w, top, back), color);
    quad4(out, 'carved', p(w, y, face), p(w, y, back), p(w, top, back), p(w, top, face), color);
    flat(out, 'dark', F, u - 0.5, u + 0.5, y + 0.3, top - 0.35, face + 0.05, DARK);
    const base = [p(-w, top, face), p(w, top, face), p(w, top, back), p(-w, top, back)],
      apex = p(0, crown, (face + back) / 2);
    base.forEach((q, i) => tri(out, 'carved', q, base[(i + 1) % 4], apex, color));
    return;
  }
  // The front round the mouth.
  const s = 0.5,
    m = top - y,
    low = y + 0.12,
    high = y + m * 0.62,
    peak = y + m * 0.86;
  flat(out, 'carved', F, u - w, u - s, y, top, face, color);
  flat(out, 'carved', F, u + s, u + w, y, top, face, color);
  const q = (...p) => quad4(out, 'carved', ...p.map(([a, b]) => F.P(a, b, face)), color);
  q([u - s, high], [u, peak], [u, top], [u - s, top]);
  q([u, peak], [u + s, high], [u + s, top], [u, top]);
  // Its cheeks and shadowed back.
  const mouth = [[u - s, y], [u - s, high], [u, peak], [u + s, high], [u + s, y]],
    deep = d + 0.04;
  for (let i = 0; i + 1 < mouth.length; i++)
    quad4(out, 'carved', F.P(...mouth[i], face), F.P(...mouth[i], deep), F.P(...mouth[i + 1], deep), F.P(...mouth[i + 1], face), color);
  fan(out, 'dark', mouth.slice().reverse().map(([a, b]) => F.P(a, b, deep)), DARK);
  // The Buddha: knees, body, head; a good many have lost theirs.
  if (chance(seed + 0.5) > 0.06) {
    const p = F.P(u, 0, face - 0.28),
      h = (peak - low) * 0.86,
      lost = chance(seed + 0.7) < 0.3;
    lathe(out, 'carved', [p[0], p[2]], [[low, 0.36, 0.36], [low + h * 0.66, 0.2, 0.2], ...(lost ? [] : [[low + h, 0.09, 0.09]])], 4, STATUE, {
      rotation: Math.atan2(F.normal[1], F.normal[0]) + Math.PI / 4,
      capTop: lost,
    });
  }
  for (const v of [-w, w]) {
    const G = [F.P(u + v, y, back), F.P(u + v, y, face), F.P(u + v, top, face), F.P(u + v, top, back)];
    quad4(out, 'carved', ...(v < 0 ? G : G.reverse()), color);
  }
  // The roof slab and the crowning stupa.
  const roof = crown - top;
  fbox(out, 'carved', F, u - w - 0.1, u + w + 0.1, top, top + roof * 0.2, back - 0.02, face + 0.1, LEDGE, { bottom: true });
  if (hung) quad4(out, 'carved', F.P(u - w, y, back), F.P(u + w, y, back), F.P(u + w, y, face), F.P(u - w, y, face), color);
  if (hung) quad4(out, 'carved', F.P(u - s, y + 0.02, face), F.P(u + s, y + 0.02, face), F.P(u + s, y + 0.02, deep), F.P(u - s, y + 0.02, deep), LEDGE);
  const c = F.P(u, 0, (face + back) / 2);
  pinnacle(out, [c[0], c[2]], top + roof * 0.19, roof * 0.81, 0.86, 3, of(CROWN, seed + 3));
}

/** A latticed stupa: lotus foot, pierced bell, square block and eight-sided spike. */
function bell(out, [x, z], y, ring, detail, seed) {
  const color = of(BELL, seed),
    k = ring === 2 ? 0.94 : 1,
    H = 4.05 * k;
  const at = (f) => y + H * f;
  if (detail < 2) {
    lathe(out, 'carved', [x, z], [[y, 1.9 * k, 1.9 * k], [at(0.53), 1.25 * k, 1.25 * k], [at(1), 0, 0]], 4, color, { rotation: Math.PI / 4 });
    return;
  }
  const n = detail === 3 ? 12 : 7;
  const profile =
    detail === 3
      ? [[0, 1.95], [0.08, 1.9], [0.2, 1.44], [0.42, 1.36], [0.545, 0.92], [0.56, 0.5]]
      : [[0, 1.95], [0.24, 1.48], [0.5, 1.2], [0.57, 0.62]];
  lathe(out, 'carved', [x, z], profile.map(([f, r]) => [at(f), r * k, r * k]), n, color, { capTop: false });
  if (detail === 3) {
    const box = ring === 2 ? 8 : 4;
    lathe(out, 'carved', [x, z], [[at(0.545), 0.78 * k, 0.78 * k], [at(0.66), 0.72 * k, 0.72 * k]], box, LEDGE, { rotation: Math.PI / box });
  }
  lathe(out, 'carved', [x, z], [[at(0.55), (detail === 3 ? 0.38 : 0.98) * k, (detail === 3 ? 0.38 : 0.98) * k], detail === 3 ? [at(1), 0.2 * k, 0.2 * k] : [at(1.06), 0, 0]], detail === 3 ? 6 : 4, color, { rotation: Math.PI / 8 });
  // The lattice: diamonds in staggered rows, plain squares on the innermost ring.
  const rows = detail === 3 ? 4 : 1,
    m = detail === 3 ? 12 : 7;
  const inscribed = Math.cos(Math.PI / n);
  for (let j = 0; j < rows; j++) {
    const f0 = 0.215 + (0.26 * j) / rows,
      f1 = 0.215 + (0.26 * (j + 1)) / rows;
    // The bell's radius at a height, on the flat of a facet or at its edge.
    const radius = (f, edge) => {
      const r = f < 0.42 ? 1.44 - ((f - 0.2) / 0.22) * 0.08 : 1.36 - ((f - 0.42) / 0.13) * 0.51;
      return r * k * (edge ? 1 : inscribed) + 0.02;
    };
    for (let i = 0; i < m; i++) {
      // Even rows sit on the facets, odd ones over their edges.
      const odd = j % 2 === 1,
        a = ((i + (odd ? 0 : 0.5)) / m) * 2 * Math.PI,
        w = (Math.PI / m) * (ring === 2 ? 0.5 : 0.6);
      const mid = (f0 + f1) / 2,
        g = (f1 - f0) * (ring === 2 ? 0.33 : 0.48);
      const p = (b, f, edge) => {
        const r = radius(f, edge);
        return [x + r * Math.cos(b), at(f), z + r * Math.sin(b)];
      };
      if (ring === 2) quad4(out, 'dark', p(a + w, mid - g, odd), p(a - w, mid - g, odd), p(a - w, mid + g, odd), p(a + w, mid + g, odd), DARK);
      else {
        // Two halves, so that one over an edge bends round it.
        tri(out, 'dark', p(a, mid - g, odd), p(a - w, mid, false), p(a, mid + g, odd), DARK);
        tri(out, 'dark', p(a, mid + g, odd), p(a + w, mid, false), p(a, mid - g, odd), DARK);
      }
    }
  }
}

// -------------------------------------------------------------------------------------- the terraces

function moulding(out, line, d, y0, y1, color, detail) {
  // A course that runs round the outline, standing d proud of it.
  const pts = quarter(line);
  for (let k = 0; k < 4; k++)
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = turned(pts[i], k),
        b = turned(pts[i + 1], k);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.4) continue;
      // The outside lies to the left of the way round, away from the middle.
      const F = facade(b, [a[0] - b[0], a[1] - b[1]]);
      const [lo, hi] = [i === 0 || turnsOut(pts, i + 1) ? 0 : 0, len];
      const e0 = i + 2 < pts.length && turnsOut(pts, i + 1) ? -d : i + 2 < pts.length ? d : 0,
        e1 = i > 0 && turnsOut(pts, i) ? d : i > 0 ? -d : 0;
      const [u0, u1] = [lo + e0, hi + e1];
      flat(out, 'carved', F, u0, u1, y0, y1, d, color);
      quad4(out, 'carved', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, -0.05), F.P(u0, y1, -0.05), color);
      if (detail === 3) quad4(out, 'carved', F.P(u0, y0, -0.05), F.P(u1, y0, -0.05), F.P(u1, y0, d), F.P(u0, y0, d), color);
    }
}
/** Whether the outline turns outward (a jutting corner) at point i. */
function turnsOut(pts, i) {
  const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
  if (!a || !c) return true;
  return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0;
}

function terraces(out, detail) {
  // The foot in two steps, its parapet, then the five square terraces, each a solid with its walls on it.
  extrude(out, 'stone', whole(FOOT_OUT, 2), -4, 1.6, FOOT, { topColor: FLOOR });
  extrude(out, 'stone', whole(PLATFORM, 2.4), 0, 3.4, WALL[2], { topColor: FLOOR });
  if (detail >= 2) {
    moulding(out, FOOT_OUT, 0.18, 1.25, 1.62, LEDGE, detail);
    parapet(out, PLATFORM, PLATFORM_IN, 3.3, 4.15, WALL[2]);
    if (detail === 3) {
      moulding(out, PLATFORM, 0.16, 3.05, 3.4, LEDGE, detail);
      moulding(out, PLATFORM, 0.2, 1.55, 1.95, FOOT_TRIM, detail);
    }
  }
  TERRACES.forEach((t, i) => {
    const color = WALL[i % 4];
    if (detail === 1) {
      extrude(out, 'stone', whole(t.outer, i > 2 ? 2.2 : 2.45), t.y0 - 0.6, t.top, color, { topColor: FLOOR });
    } else {
      extrude(out, 'stone', whole(t.plinth, i > 2 ? 2.2 : 2.45), t.y0 - 0.6, t.y1, color, { topColor: FLOOR });
      parapet(out, t.outer, t.inner, t.y1 - 0.1, t.top, color);
      if (detail === 3) {
        moulding(out, t.outer, 0.22, t.top - 0.34, t.top, LEDGE, detail);
        moulding(out, t.plinth, 0.2, t.y1 - 0.4, t.y1 + 0.02, LEDGE, detail);
        // The rows of reliefs, a shade lighter, between the courses.
        if (i < 3) moulding(out, t.plinth, 0.07, t.y0 + 0.6, t.y1 - 0.75, BAND, 2);
      }
    }
    niches(out, t, i, detail);
  });
}
const FOOT_TRIM = inCarved('56565b');

/** Walls between two outlines, one piece to each quarter, open at the stairs. */
function parapet(out, outer, inner, y0, y1, color) {
  const a = quarter(outer),
    b = quarter(inner);
  for (let k = 0; k < 4; k++) extrude(out, 'stone', [...a, ...b.slice().reverse()].map((p) => turned(p, k)), y0, y1, color, { topColor: FLOOR });
}

/** The niches of one balustrade: along each straight run, and one in every step of the plan. */
function niches(out, t, level, detail) {
  // The lowest row hangs on its wall; the others stand on their terrace's edge.
  const y = level === 0 ? t.top - 2 : t.y1 - 0.02;
  let n = level * 200;
  for (let k = 0; k < 4; k++)
    for (const hand of [-1, 1]) {
      const F = side(k, 0);
      let from = GAP;
      t.outer.forEach(([e, b], j) => {
        const last = j === t.outer.length - 1,
          to = last ? e : b;
        const many = t.niches[j],
          pitch = Math.min(3.6, (to - from) / many);
        for (let i = 0; i < many; i++) {
          // Counted from the outer end of the run, which leaves room for the step.
          const u = to - 1.45 - pitch * i;
          if (u < from + 0.75 || (detail === 1 && i % 2)) continue;
          niche(out, F, hand * u, e, y, t.top, t.crown, detail, n++, level === 0);
          if (detail === 3 && i > 0) {
            const p = F.P(hand * (u + pitch / 2), 0, e - 0.6);
            pinnacle(out, [p[0], p[2]], t.top - 0.02, (t.crown - t.top) * 0.62, 0.36, 3, of(CROWN, n + 0.3), 4, true);
          }
        }
        if (last) return;
        // The step's own niche looks sideways.
        const next = t.outer[j + 1][0],
          G = side((k + (hand > 0 ? 1 : 3)) % 4, 0);
        niche(out, G, -hand * ((e + next) / 2 + 0.1), b, y, t.top, t.crown, detail, n++, level === 0);
        from = b;
      });
    }
}

// ------------------------------------------------------------------------------ stairs and gates

/** Steps from (from, y0) down outside to (to, y1) up inside, in the notch of a terrace. */
function flight(out, k, from, to, y0, y1, half, detail) {
  const F = side(k, 0);
  const n = detail === 3 ? Math.max(3, Math.round((y1 - y0) / 0.34)) : detail === 2 ? 2 : 1;
  if (n === 1) {
    quad4(out, 'carved', F.P(-half, y0, from), F.P(half, y0, from), F.P(half, y1, to), F.P(-half, y1, to), STEP);
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n,
      b = from + ((to - from) * (i + 1)) / n,
      y = y0 + ((y1 - y0) * (i + 1)) / n,
      low = y0 + ((y1 - y0) * i) / n;
    flat(out, 'carved', F, -half, half, i === 0 ? y0 - 0.4 : low, y, a, STEP);
    quad4(out, 'carved', F.P(-half, y, a), F.P(half, y, a), F.P(half, y, b), F.P(-half, y, b), STEP);
  }
}

/** A gate over the stair: two piers, a pointed arch with its guardian's head, a stepped roof with stupas. */
function gate(out, k, d, y, w, h, detail, seed) {
  const F = side(k, 0),
    color = of(NICHE, seed),
    thick = 1.5,
    m = GAP - 0.1;
  const spring = y + h * 0.52,
    peak = y + h * 0.78,
    top = y + h;
  if (detail === 1) {
    fbox(out, 'carved', F, -w, w, y - 0.6, top, d - thick, d, color);
    flat(out, 'dark', F, -1, 1, y, peak - 0.4, d + 0.12, DARK);
    const c = F.P(0, 0, d - thick / 2);
    pinnacle(out, [c[0], c[2]], top, 2.6, 1.3, 1, color);
    return;
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-w, -m] : [m, w];
    fbox(out, 'carved', F, a, b, y - 0.6, spring, d - thick, d, color);
  }
  for (const [e, back] of [
    [d, false],
    [d - thick, true],
  ]) {
    const q = (...p) => {
      const pts = p.map(([u, v]) => F.P(u, v, e));
      quad4(out, 'carved', ...(back ? pts.reverse() : pts), color);
    };
    q([-w, spring], [-m, spring], [-m, top], [-w, top]);
    q([m, spring], [w, spring], [w, top], [m, top]);
    q([-m, spring], [0, peak], [0, top], [-m, top]);
    q([0, peak], [m, spring], [m, top], [0, top]);
  }
  quad4(out, 'dark', F.P(-m, spring, d), F.P(-m, spring, d - thick), F.P(0, peak, d - thick), F.P(0, peak, d), DARK);
  quad4(out, 'dark', F.P(0, peak, d), F.P(0, peak, d - thick), F.P(m, spring, d - thick), F.P(m, spring, d), DARK);
  for (const s of [-1, 1]) {
    const p = [F.P(s * w, spring, d), F.P(s * w, spring, d - thick), F.P(s * w, top, d - thick), F.P(s * w, top, d)];
    quad4(out, 'carved', ...(s > 0 ? p : p.reverse()), color);
  }
  fbox(out, 'carved', F, -w - 0.2, w + 0.2, top, top + 0.3, d - thick - 0.2, d + 0.2, LEDGE, { bottom: true });
  fbox(out, 'carved', F, -w * 0.7, w * 0.7, top + 0.3, top + 0.95, d - thick + 0.1, d - 0.1, color);
  if (detail === 3) {
    // Kala over the arch, makaras at its feet.
    fbox(out, 'carved', F, -0.62, 0.62, peak - 0.12, peak + 0.75, d - 0.2, d + 0.34, LEDGE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'carved', F, s * (m + 0.32) - 0.26, s * (m + 0.32) + 0.26, y - 0.1, y + 0.75, d - 0.1, d + 0.55, LEDGE);
  }
  const at = (u) => {
    const p = F.P(u, 0, d - thick / 2);
    return [p[0], p[2]];
  };
  pinnacle(out, at(0), top + 0.9, 1.9, 0.75, detail, color, 8);
  for (const s of [-1, 1]) pinnacle(out, at(s * w * 0.86), top + 0.28, 1.25, 0.42, detail, color, 6);
}

function stairs(out, detail) {
  for (let k = 0; k < 4; k++) {
    const F = side(k, 0);
    // The approach: broad wings either side of the lowest flights, stone lions on them.
    for (const s of [-1, 1]) {
      const wing = (u0, u1, y, d0, d1, color) => fbox(out, 'stone', F, Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), -4, y, d0, d1, color);
      wing(GAP, 3, 1.6, 57, 62, WALL[3]);
      if (detail < 2) continue;
      wing(GAP, 2.35, 3.4, 54.6, 58.6, WALL[0]);
      wing(GAP, 2.3, 0.9, 61.5, 63.4, FOOT);
      if (detail < 3) continue;
      fbox(out, 'carved', F, s * 2.2 - 0.35, s * 2.2 + 0.35, 1.6, 2.35, 60.2, 61.5, LEDGE);
      fbox(out, 'carved', F, s * 2.2 - 0.3, s * 2.2 + 0.3, 2.3, 2.85, 61, 61.65, LEDGE, { bottom: true });
      fbox(out, 'carved', F, s * 1.85 - 0.3, s * 1.85 + 0.3, 3.4, 4.05, 57, 58.2, LEDGE);
    }
    flight(out, k, 62.6, 58.2, 0, 1.6, GAP, detail);
    flight(out, k, 58.4, 54.8, 1.6, 3.4, GAP, detail);
    TERRACES.forEach((t, i) => {
      const e = t.plinth[0][0];
      flight(out, k, e + (i === 0 ? 1.2 : 0.35), e - (i > 2 ? 2.2 : 2.45), t.y0, t.y1, GAP, detail);
      if (detail < 1) return;
      if (i === 1) gate(out, k, 45.4, 8.7, 2.7, 3.3, detail, k + 0.1);
      if (i === 3) gate(out, k, 36.4, 11.7, 2.5, 4.3, detail, k + 0.4);
      if (i === 4) gate(out, k, 31.5, 16.1, 2.4, 3.2, detail, k + 0.8);
    });
    if (detail >= 2) {
      flight(out, k, 28, 25.6, 16.1, 17.5, 1, detail);
      flight(out, k, 21.8, 19.3, 17.5, 19.3, 0.8, detail);
      flight(out, k, 15.6, 13.4, 19.3, 20.9, 0.8, detail);
    }
  }
}

// ----------------------------------------------------------------------------------- the round summit

/** Places of the stupas in one eighth... quarter turn, read from the plan; four turns make 32, 24 and 16. */
const RINGS = [
  [[2.8, 23.4], [7.3, 23.1], [11.6, 21.6], [15.5, 19.4], [18.9, 16.1], [21.2, 12], [22.8, 7.4], [23.4, 2.9]],
  [[2.6, 17.1], [7, 16.7], [11.2, 14.9], [14.4, 11.4], [16.3, 7.2], [17, 2.8]],
  [[2.4, 11.3], [6.4, 9.5], [9.4, 6.6], [11.2, 2.6]],
];
const LEVELS = [17.5, 19.3, 20.9];

/** A disc that bulges toward the diagonals: the two lower round terraces are nearly square with rounded corners. */
const disc = (r, bulge, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI,
      c = Math.sin(2 * a);
    const R = r * (1 + bulge * c * c);
    return [R * Math.cos(a), R * Math.sin(a)];
  });

function summit(out, detail) {
  const n = [12, 16, 28, 56][detail];
  for (const [r, bulge, y0, y1] of [
    [25.8, 0.035, 15.8, 17.5],
    [19.5, 0.04, 17.3, 19.3],
    [13.7, 0.01, 19.1, 20.9],
  ]) {
    extrude(out, 'stone', disc(r, bulge, n), y0, y1, WALL[2], { topColor: ROUND });
    if (detail < 3) continue;
    const lip = disc(r + 0.16, bulge, n);
    extrude(out, 'carved', lip, y1 - 0.32, y1 + 0.03, LEDGE, { bottom: true });
  }
  RINGS.forEach((quarterRing, ring) => {
    for (let k = 0; k < 4; k++)
      quarterRing.forEach(([x, z], i) => {
        if (detail === 0) return;
        bell(out, turned([x, -z], k), LEVELS[ring] + (detail >= 2 ? 0.03 : 0), ring, detail, ring * 50 + k * 9 + i);
      });
  });
  // The great stupa: lotus courses, the closed bell, its eight-sided block and blunt spire.
  const m = [10, 14, 20, 48][detail];
  const foot =
    detail < 2
      ? [[20.9, 8.5], [23.8, 6.3]]
      : [[20.9, 8.6], [21.6, 8.6], [21.62, 8], [22.2, 8], [22.22, 7.4], [22.8, 7.3], [22.82, 6.8], [23.4, 6.7], [23.42, 6.3], [24, 6.2]];
  lathe(out, 'carved', [0, 0], foot.map(([y, r]) => [y, r, r]), m, BELL[0]);
  const body =
    detail < 2
      ? [[23.7, 5.95], [25.6, 5.75], [26.8, 4]]
      : [[23.95, 6], [24.5, 5.9], [25.3, 5.85], [25.9, 5.65], [26.35, 5.25], [26.65, 4.6], [26.82, 3.6]];
  lathe(out, 'carved', [0, 0], body.map(([y, r]) => [y, r, r]), m, BELL[1]);
  if (detail >= 2) lathe(out, 'carved', [0, 0], [[24.75, 5.98, 5.98], [25.1, 5.97, 5.97]], m, LEDGE, { capTop: true, capBottom: true });
  lathe(out, 'carved', [0, 0], [[26.6, 2.95, 2.95], [27.75, 2.85, 2.85], ...(detail >= 2 ? [[27.76, 3.1, 3.1], [28.1, 3.1, 3.1]] : [])], 8, LEDGE, { rotation: Math.PI / 8 });
  lathe(out, 'carved', [0, 0], [[28, 1.95, 1.95], [34.3, 1.02, 1.02]], 8, BELL[3], { rotation: Math.PI / 8 });
}

function skyline(out) {
  const plain = (line, y0, y1, color) => {
    const ring = [];
    for (let k = 0; k < 4; k++) ring.push(...quarter(line, 0.01).slice(1, -1).map((p) => turned(p, k)));
    extrude(out, 'stone', ring, y0, y1, color, { topColor: FLOOR });
  };
  plain([[60.3, 25.3], [55.4]], -4, 1.6, FOOT);
  plain([[57, 22], [52.2]], 1, 3.9, WALL[2]);
  TERRACES.forEach((t, i) => plain([[t.outer.length > 2 ? t.outer[1][0] + 1 : t.outer[0][0], t.outer.at(-2)[1]], [t.outer.at(-1)[0]]], t.y0 - 0.5, t.top + 0.9, WALL[i % 4]));
  for (const [r, y0, y1] of [
    [25.9, 17, 17.6],
    [19.6, 17.4, 19.4],
    [13.7, 19.2, 21],
  ])
    extrude(out, 'stone', disc(r, 0.02, 10), y0, y1, WALL[2], { topColor: ROUND });
  // The rings of bells as low crowns of points.
  for (const [ring, r, n] of [
    [0, 23.9, 14],
    [1, 17.4, 11],
    [2, 11.5, 8],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      lathe(out, 'carved', [r * Math.cos(a), r * Math.sin(a)], [[LEVELS[ring], 2, 2], [LEVELS[ring] + 3.4, 0, 0]], 3, of(BELL, i + ring * 20));
    }
  for (let k = 0; k < 4; k++) {
    const F = side(k, 0);
    fbox(out, 'stone', F, -3, 3, -4, 1.6, 57, 62.5, WALL[3]);
    quad4(out, 'carved', F.P(-1.8, 2, 60.5), F.P(1.8, 2, 60.5), F.P(1.8, 18.6, 31.6), F.P(-1.8, 18.6, 31.6), STEP);
    for (const s of [-1, 1]) {
      const p = [F.P(s * 1.8, 2, 60.5), F.P(s * 1.8, 2, 31.6), F.P(s * 1.8, 18.6, 31.6)];
      tri(out, 'stone', ...(s > 0 ? p : p.reverse()), WALL[1]);
    }
  }
}

function build(out, detail) {
  terraces(out, detail);
  stairs(out, detail);
  summit(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'carved', 'dark'] });
const raw = {
  skyline: (out) => {
    skyline(out);
    summit(out, 0);
  },
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
