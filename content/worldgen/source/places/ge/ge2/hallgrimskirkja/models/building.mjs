/**
 * Hallgrímskirkja, Reykjavík: Guðjón Samúelsson's concrete church on Skólavörðuholt. A square tower
 * rises between two curved screens of columns that climb in steps from the low wings to its shoulders,
 * like the basalt at Svartifoss, and ends in a spire of staggered column heads under a cross. Behind it
 * run a plain gothic nave with nine tall windows a side, a stepped gable, and a round choir under an
 * egg-shaped dome. Leifur Eiríksson stands on his granite prow in front.
 *
 * Frame (footprint.json): the anchor is the tower's middle, +Z runs north-west to the plaza, +X
 * south-west. Y = 0 is the plaza at the door; the hill falls 2.4 m towards the choir and 1.8 m towards
 * the statue. Plan points follow the mapped parts; heights come from two photographs solved together
 * against the plan and the published 74.5 m. Behind the wings a hollow lead roof hangs from the tower.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, gableRoof, lathe, pointedArch, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('c2beb3'),
  RIB = rgb('cac6bb'),
  SHADE = rgb('a6a297'),
  DOME = rgb('c7c4ba'),
  TRIM = rgb('e9e8e3'),
  LEAD = rgb('4b4743'),
  SEAM = rgb('5b5651'),
  SLATE = rgb('43464a'),
  GLASS = rgb('33424f'),
  DARK = rgb('23272b'),
  DIAL = rgb('cfd4d6'),
  GOLD = rgb('c9a24a'),
  GRANITE = rgb('b08676'),
  BRONZE = rgb('5c776b');

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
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
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness, a recess. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat band between two outlines, standing on a wall, with its outer edge up close. */
function band(out, slot, F, wide, o, d, color, edge) {
  for (let i = 0; i + 1 < o.length; i++) {
    quad4(out, slot, F.P(...wide[i], d), F.P(...o[i], d), F.P(...o[i + 1], d), F.P(...wide[i + 1], d), color);
    if (edge)
      quad4(out, slot, F.P(...wide[i], 0), F.P(...wide[i], d), F.P(...wide[i + 1], d), F.P(...wide[i + 1], 0), color);
  }
}

/** A bar lying on a wall, drawn as a moulding up close and as a strip from farther off. */
function bar(out, F, a, b, d, width, detail, color = TRIM) {
  if (detail === 3) {
    beam(out, 'trim', F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, 'trim', F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** A flat ring on a wall. */
function ringOf(out, F, u, y, r, d, n, width, color = TRIM) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'trim', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A disc on a wall. */
const disc = (out, slot, F, u, y, r, d, n, color) =>
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);

/**
 * A window on a wall: a pane, and nearer by its frame, the mullions of `lights` lights with their
 * little arches, and `circles` of tracery [du, dy, r] over them (dy from the springing line).
 */
function light(out, F, u, low, half, spring, detail, { rise = half * 1.5, lights = 1, circles = [], round = false, glass = GLASS, frame = 0.26, transom, color = TRIM } = {}) {
  const steps = pick(detail, 1, FAR_STEPS, half < 0.7 ? 1 : 2, half > 1.5 ? 5 : half < 0.75 ? 2 : 3);
  const o = arch({ u, half, low, spring, rise, round }, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.12 : 0.05, glass);
  if (detail < 2) return;
  const plain = detail === 2 && half < 0.7;
  const wide = plain ? o : arch({ u, half: half + frame, low, spring, rise: rise + frame * 1.3, round }, steps);
  if (!plain) band(out, 'trim', F, wide, o, 0.22, color, detail === 3);
  if (detail === 3) fbox(out, 'trim', F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.3, low, 0, 0.32, color, { bottom: true });
  const w = Math.max(0.13, Math.min(0.22, half * 0.1));
  const step = (2 * half) / lights;
  const small = step * 0.62;
  for (let i = 1; i < lights; i++) {
    const x = u - half + step * i;
    const top = circles.length ? spring - small * 0.2 : spring + rise * (1 - Math.abs(x - u) / half) * 0.75;
    if (detail === 3) fbox(out, 'trim', F, x - w / 2, x + w / 2, low, top, 0.05, 0.18, color);
    else flat(out, 'trim', F, x - w / 2, x + w / 2, low, top, 0.14, color);
  }
  if (transom !== undefined) bar(out, F, [u - half, transom], [u + half, transom], 0.13, w * 1.2, detail, color);
  if (circles.length || (lights > 1 && detail === 3))
    for (let i = 0; i < lights; i++) {
      const x = u - half + step * (i + 0.5);
      const y = spring - small;
      bar(out, F, [x - step / 2, y], [x, y + small], 0.17, w, 2, color);
      bar(out, F, [x, y + small], [x + step / 2, y], 0.17, w, 2, color);
    }
  for (const [du, dy, r] of circles) ringOf(out, F, u + du, spring + dy, r, 0.17, detail === 3 ? 12 : 6, w * 1.2, color);
}

const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone') =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

const FAR_STEPS = 2;
const FOOT = -4;
const mix = (a, b, t) => a + (b - a) * t;

/** Drawing on one side of the axis: s = 1 at +x, s = -1 mirrored, with the winding kept. */
const side = (out, s) => {
  const m = ([x, y, z]) => [x * s, y, z];
  return {
    quad: (slot, a, b, c, d, color) => (s > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, m(d), m(c), m(b), m(a), color)),
    fan: (slot, pts, color) => fan(out, slot, s > 0 ? pts : pts.map(m).reverse(), color),
  };
};

// ---------------------------------------------------------------- the screens and wings
// The edges of the columns from the tower's corner round to the wing's far end, and their heads.
const EDGES = [[4.2, 4.7], [4.5, 5.2], [4.83, 5.7], [5.2, 6.2], [5.68, 6.55], [6.19, 6.93], [6.73, 7.2], [7.23, 7.42], [7.87, 7.72], [8.45, 7.88], [9.12, 7.98], [9.8, 8]];
const HEADS = [48.1, 44.6, 40.5, 36.8, 33.1, 29.4, 25.4, 21.9, 18, 14.6, 12.3, 10.5, 9.2, 8.25, 7.55, 7, 6.65, 6.35, 6.1, 5.8, 5.6, 5.45, 5.3, 5.2, 5.1, 5, 4.95, 4.9, 4.9, 4.85, 4.85, 4.8, 4.8, 4.8];
const WING = 24.8,
  REAR = -4.7;
const STRAIGHT = HEADS.length - EDGES.length + 1;
for (let i = 1; i <= STRAIGHT; i++) EDGES.push([9.8 + ((WING - 9.8) * i) / STRAIGHT, 8]);
const headAt = (x) => {
  for (let i = 0; i + 1 < EDGES.length; i++) if (x < EDGES[i + 1][0]) return HEADS[i];
  return HEADS.at(-1);
};
// On along the wing's end and back to the nave.
const ENDS = 18,
  BACK = 24;
for (let i = 1; i <= ENDS; i++) {
  EDGES.push([WING, mix(8, REAR, i / ENDS)]);
  HEADS.push(4.8);
}
for (let i = 1; i <= BACK; i++) {
  const x = mix(WING, 8.1, i / BACK);
  EDGES.push([x, REAR]);
  HEADS.push(Math.min(headAt(x + 0.3), 13.2));
}

/** The columns joined `group` at a time into one run of upright prisms with bevelled fronts. */
function screen(out, detail) {
  const cuts = [0];
  const group = (i) => (detail >= 2 ? 1 : detail === 1 ? (i < 12 ? 1 : i < 32 ? 2 : 9) : i < 10 ? 2 : i < 12 ? 2 : i < 33 ? 11 : i < 52 ? 18 : 6);
  const limits = detail >= 2 ? [] : [34 - 0, 34 + ENDS];
  while (cuts.at(-1) < HEADS.length) {
    let next = Math.min(cuts.at(-1) + group(cuts.at(-1)), HEADS.length);
    for (const l of limits) if (cuts.at(-1) < l && next > l) next = l;
    cuts.push(next);
  }
  const P = cuts.map((i) => EDGES[i]);
  const heads = cuts.slice(1).map((c, k) => HEADS.slice(cuts[k], c).reduce((a, b) => a + b, 0) / (c - cuts[k]));
  const unit = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const T = P.slice(1).map((b, i) => unit(P[i], b));
  // The mitred offset at each edge: d metres in from the front line.
  const inset = (i, d) => {
    const a = T[Math.max(0, i - 1)],
      b = T[Math.min(T.length - 1, i)];
    const n = [-(a[1] + b[1]) / 2, (a[0] + b[0]) / 2];
    const k = d / (n[0] * n[0] + n[1] * n[1]);
    return [P[i][0] - n[0] * k, P[i][1] - n[1] * k];
  };
  const deep = detail === 3 ? 0.2 : 0.17;
  const thick = 1.1;
  for (const s of [1, -1]) {
    const q = side(out, s);
    for (let i = 0; i < heads.length; i++) {
      const Y = heads[i];
      const bevel = detail >= 2;
      const at = ([x, z], y) => [x, y, z];
      const G = inset(i, bevel ? deep : 0),
        H = inset(i + 1, bevel ? deep : 0);
      const K = inset(i, thick),
        J = inset(i + 1, thick);
      const n = [T[i][1], -T[i][0]]; // inwards
      const len = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      const w = Math.min(0.16, len * 0.25);
      const A = [P[i][0] + T[i][0] * w, P[i][1] + T[i][1] * w],
        B = [P[i + 1][0] - T[i][0] * w, P[i + 1][1] - T[i][1] * w];
      const wall = (a, b, color, y0 = FOOT) => q.quad('stone', at(a, y0), at(b, y0), at(b, Y), at(a, Y), color);
      if (bevel) {
        wall(G, A, SHADE);
        wall(A, B, RIB);
        wall(B, H, SHADE);
      } else wall(G, H, i % 2 && detail === 1 ? RIB : STONE);
      wall(J, K, STONE);
      // The head, falling a little to the front.
      const lip = detail === 3 ? 0.14 : 0;
      if (bevel) {
        const h = (p, y) => at(p, y);
        q.fan('stone', [h(K, Y), h(G, Y), h(A, Y), h(B, Y), h(H, Y), h(J, Y)], RIB);
        void lip;
      } else q.quad('stone', at(K, Y), at(G, Y), at(H, Y), at(J, Y), RIB);
      // The sides that stand above the neighbours.
      const before = i ? heads[i - 1] : FOOT,
        after = heads[i + 1] ?? FOOT;
      if (before < Y - 0.01) q.quad('stone', at(K, before), at(G, before), at(G, Y), at(K, Y), STONE);
      if (after < Y - 0.01) q.quad('stone', at(H, after), at(J, after), at(J, Y), at(H, Y), STONE);
      void n;
    }
  }
}

/** The hollow lead roof hanging from the tower over each wing. */
function wings(out, detail) {
  const curve = [[4.3, 12.9], [5.4, 11.6], [6.8, 10.2], [8.4, 8.8], [10.2, 7.55], [12.2, 6.4], [14.4, 5.5], [17, 4.85], [20, 4.45], [24.3, 4.25]];
  const line = pick(detail, [0, 2, 4, 7, 9], [0, 2, 4, 6, 9], [0, 2, 4, 5, 6, 7, 9], curve.map((_, i) => i)).map((i) => curve[i]);
  const front = (x) => (x < 4.9 ? 4.9 : x < 9.8 ? EDGES.reduce((z, [ex, ez], i) => (i < 12 && ex <= x ? ez : z), 5.2) - 0.55 : 7.45);
  for (const s of [1, -1]) {
    const q = side(out, s);
    for (let i = 0; i + 1 < line.length; i++) {
      const [x, y] = line[i],
        [X, Y] = line[i + 1];
      q.quad('lead', [x, y, front(x)], [X, Y, front(X)], [X, Y, REAR + 0.55], [x, y, REAR + 0.55], SLATE);
      if (detail === 3)
        for (let k = 1; k < 7; k++) {
          const z = mix(REAR + 1.1, 6.4, k / 7);
          if (z > front(x) - 0.7) continue;
          q.quad('lead', [x, y + 0.06, z + 0.05], [X, Y + 0.06, z + 0.05], [X, Y + 0.06, z - 0.05], [x, y + 0.06, z - 0.05], SEAM);
        }
    }
  }
}

// ---------------------------------------------------------------- the tower
const HALF = 4.55,
  LEDGE = 44.7;
const SPIRE = [[44.7, 4.5], [48.1, 4.5], [50.25, 4.45], [51.8, 4.25], [53.4, 3.98], [55, 3.68], [56.8, 3.36], [58.6, 3.05], [60.5, 2.74], [62.1, 2.43], [63.7, 2.1], [65.4, 1.78], [67.2, 1.45], [68.8, 1.14], [70.5, 0.83], [72.2, 0.5]];
const spireAt = (y) => {
  for (let i = 0; i + 1 < SPIRE.length; i++) if (y <= SPIRE[i + 1][0]) return mix(SPIRE[i][1], SPIRE[i + 1][1], (y - SPIRE[i][0]) / (SPIRE[i + 1][0] - SPIRE[i][0]));
  return SPIRE.at(-1)[1];
};
/** The four faces at a distance h from the middle, u = 0 on each one's axis: front, back, +x, -x. */
const faces = (h) => [facade([0, h], [1, 0]), facade([0, -h], [-1, 0]), facade([h, 0], [0, -1]), facade([-h, 0], [0, 1])];

/** The clock: a pale dial in a dark ring with golden strokes. */
function clock(out, F, y, detail) {
  const n = pick(detail, 6, 8, 16, 28);
  if (detail < 2) {
    disc(out, 'glass', F, 0, y, 1.35, 0.14, n, detail ? DARK : SHADE);
    if (detail) disc(out, 'trim', F, 0, y, 0.95, 0.28, n, DIAL);
    return;
  }
  disc(out, 'trim', F, 0, y, 1.3, 0.1, n, DIAL);
  ringOfDark(out, F, y, 1.2, 0.2, n, 0.26);
  if (detail === 3) ringOfDark(out, F, y, 0.86, 0.18, n, 0.05);
  const hand = (a, r0, r1, w, d, color, slot) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    const p = (r, t) => F.P(r * c - t * s, y + r * s + t * c, d);
    quad4(out, slot, p(r0, -w), p(r1, -w), p(r1, w), p(r0, w), color);
  };
  if (detail === 3) for (let i = 0; i < 12; i++) hand((i / 12) * 2 * Math.PI, 1.02, 1.42, 0.07, 0.27, GOLD, 'trim');
  hand(2.55, -0.25, 0.72, 0.07, 0.3, DARK, 'glass');
  hand(-1.2, -0.3, 1.02, 0.05, 0.36, DARK, 'glass');
}
function ringOfDark(out, F, y, r, d, n, width) {
  const at = (i, rad) => F.P(rad * Math.cos((i / n) * 2 * Math.PI), y + rad * Math.sin((i / n) * 2 * Math.PI), d);
  for (let i = 0; i < n; i++) quad4(out, 'glass', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), DARK);
}

/** The shaft with its clocks, small windows and the slim ribs on the back corners. */
function shaft(out, detail) {
  block(out, -HALF, -4.75, HALF, 4.7, FOOT, LEDGE, STONE);
  const F = [facade([0, 4.7], [1, 0]), facade([HALF, 0], [0, -1]), facade([-HALF, 0], [0, 1]), facade([0, -4.75], [-1, 0])];
  for (const [i, f] of F.entries()) {
    clock(out, f, 41.4, detail);
    if (detail)
      for (let k = 0; k < (i === 3 ? 2 : i ? 6 : 6); k++) {
        const y = 36.6 - 4.06 * k;
        if (detail === 3) fbox(out, 'trim', f, -0.4, 0.4, y - 0.78, y + 0.78, 0, 0.08, TRIM, { bottom: true });
        const w = detail === 1 ? 0.4 : 0.28;
        flat(out, 'glass', f, -w, w, y - 0.66, y + 0.66, detail === 1 ? 0.12 : detail === 3 ? 0.13 : 0.06, GLASS);
      }
    // The ledge under the belfry.
    if (detail === 3) fbox(out, 'stone', f, -HALF - 0.12, HALF + 0.12, LEDGE - 0.12, LEDGE + 0.1, -0.2, 0.12, RIB, { bottom: true });
  }
  if (detail < 1) return;
  // Ribs on the corners away from the screens.
  for (const s of [1, -1]) {
    const q = side(out, s);
    void q;
    const ribs = [[0, 44.6, 0.42], [1, 40.5, 0.3], [2, 36.8, 0.18]];
    for (const [k, Y, d] of detail === 1 ? ribs.slice(0, 1) : ribs) {
      const z0 = -4.75 + 0.62 * k;
      abox(out, 'stone', [s > 0 ? HALF - 0.3 : -HALF - d, FOOT, z0 - (k ? 0 : 0.32)], [s > 0 ? HALF + d : -HALF + 0.3, Y, z0 + 0.6], RIB, { bottom: false });
      const x0 = HALF - 0.3 - 0.62 * (k + 1);
      if (k < 2) abox(out, 'stone', [s > 0 ? x0 : -x0 - 0.6, 12, -4.75 - d + 0.1], [s > 0 ? x0 + 0.6 : -x0, Y - 3.7, -4.6], RIB, { bottom: true });
    }
  }
}

/** The belfry's three pointed openings on each face, and the column heads between and over them. */
const MOUTHS = [
  { u: 0, half: 0.62, low: 46.3, spring: 50.2, rise: 1.45 },
  { u: -2.5, half: 0.6, low: 46.3, spring: 48.7, rise: 1.35 },
  { u: 2.5, half: 0.6, low: 46.3, spring: 48.7, rise: 1.35 },
];
const CORE = 4.1,
  CORE_TOP = 52.2;
function belfry(out, detail) {
  for (const f of faces(CORE)) {
    if (detail === 3) {
      const cuts = [-CORE, -1.25, 1.25, CORE];
      for (const [i, m] of [MOUTHS[1], MOUTHS[0], MOUTHS[2]].entries()) {
        const o = arch(m, 3);
        pierced(out, 'stone', f, [cuts[i], cuts[i + 1]], [LEDGE, CORE_TOP], o, 0, STONE);
        reveal(out, 'stone', f, o, o, 0, -0.55, SHADE);
        const sill = [f.P(m.u - m.half, m.low, 0), f.P(m.u + m.half, m.low, 0), f.P(m.u + m.half, m.low, -0.55), f.P(m.u - m.half, m.low, -0.55)];
        quad4(out, 'stone', ...sill, RIB);
        pane(out, 'glass', f, o, -0.55, DARK);
        const fork = m.spring - 0.25;
        const w = 0.09;
        flat(out, 'trim', f, m.u - w, m.u + w, m.low, fork, -0.42, TRIM);
        for (const t of [1, -1]) {
          const a = [m.u, fork],
            b = [m.u + t * m.half * 0.62, fork + m.rise * 0.72];
          const p = [f.P(a[0] - w, a[1], -0.42), f.P(a[0] + w, a[1], -0.42), f.P(b[0] + w, b[1], -0.42), f.P(b[0] - w, b[1], -0.42)];
          quad4(out, 'trim', ...p, TRIM);
        }
        for (let k = 0; k < 5; k++) flat(out, 'stone', f, m.u - 0.62 + k * 0.27, m.u - 0.48 + k * 0.27, LEDGE + 0.1, m.low - 0.15, 0.07, RIB);
      }
    } else {
      flat(out, 'stone', f, -CORE, CORE, LEDGE, CORE_TOP, 0, STONE);
      for (const m of MOUTHS) {
        const wide = detail === 1 ? { ...m, half: 0.72 } : m;
        pane(out, 'glass', f, arch(wide, 1), 0.13, DARK);
        if (detail === 2) flat(out, 'trim', f, m.u - 0.08, m.u + 0.08, m.low, m.spring + 0.3, 0.22, TRIM);
      }
    }
  }
  const lid = (h, y) => quad4(out, 'stone', [-h, y, h], [h, y, h], [h, y, -h], [-h, y, -h], STONE);
  lid(CORE, CORE_TOP);
  // Column piers beside the openings: [u, half width, head, how far they stand out].
  const piers =
    detail === 1
      ? [[1.27, 0.4, 50.4, 0.35]]
      : [[0.93, 0.28, 51, 0.3], [1.5, 0.27, 50, 0.42], [3.4, 0.26, 50, 0.3]];
  for (const f of faces(CORE))
    for (const [u, w, Y, d] of piers) for (const t of [1, -1]) fbox(out, 'stone', f, t * u - w, t * u + w, LEDGE, Y, -0.1, d, RIB);
  for (const x of [1, -1])
    for (const z of [1, -1]) {
      const c = (lo, hi, Y) => abox(out, 'stone', [x > 0 ? lo : -hi, LEDGE - 0.05, z > 0 ? lo : -hi], [x > 0 ? hi : -lo, Y, z > 0 ? hi : -lo], RIB);
      c(3.72, 4.5, 48.1);
      if (detail > 1) c(3.66, 4.42, 49.9);
    }
}

/** The spire's rows of staggered column heads, each row standing on the one below. */
function spire(out, detail) {
  if (detail === 0) {
    const layers = [44.6, 50.4, 55, 62.1, 68.8].map((y) => [y, spireAt(y) * Math.SQRT2, spireAt(y) * Math.SQRT2]);
    lathe(out, 'stone', [0, 0], [...layers, [72.4, 0.5, 0.5]], 4, STONE, { rotation: Math.PI / 4 });
    for (const f of faces(4.5)) for (const u of [-2.5, 0, 2.5]) flat(out, 'glass', f, u - 0.75, u + 0.75, 46.2, u ? 49.4 : 50.3, 0.15, DARK);
    return;
  }
  if (detail === 1) {
    const steps = 9;
    let y = 50.4;
    for (let i = 1; i <= steps; i++) {
      const Y = mix(50.4, 72.2, i / steps);
      const h = spireAt(mix(y, Y, 0.45)) + 0.05;
      block(out, -h, -h, h, h, y - 0.3, Y, i % 2 ? STONE : RIB);
      y = Y;
    }
    return;
  }
  const rows = detail === 3 ? 14 : 10;
  const top = 72.2;
  const base = 50.4;
  const rise = (top - base) / rows;
  for (let j = 0; j < rows; j++) {
    const y0 = base + rise * j,
      Y = y0 + rise;
    const h = spireAt(y0 + rise * 0.35);
    const core = j ? h - 0.3 : CORE;
    if (j) block(out, -core, -core, core, core, y0 - 0.35, Y - rise * 0.15, SHADE);
    const n = Math.max(1, Math.round((2 * h) / 0.68));
    const count = j % 2 === n % 2 ? n : Math.max(1, n - 1);
    const w = (2 * h) / count;
    for (const [k, f] of faces(core).entries()) {
      for (let i = 0; i < count; i++) {
        const u0 = -h + w * i,
          u1 = u0 + w;
        const mid = (u0 + u1) / 2;
        if (Math.abs(mid) < 0.95 && Y < 52.6) continue; // the middle opening's head
        const edge = i === 0 || i === count - 1;
        const even = (i + j) % 2 === 0;
        const d = h - core - (edge || even ? 0 : 0.13);
        const Z = edge ? Y : even ? Y - rise * 0.05 : Y - rise * 0.42;
        // Corner columns belong to the front and back faces.
        if (edge && k > 1) continue;
        const x0 = edge && i === 0 ? u0 : u0 + 0.03,
          x1 = edge && i === count - 1 ? u1 : u1 - 0.03;
        fbox(out, 'stone', f, x0, x1, y0 - 0.12, Z, edge ? -Math.min(w, core) : -0.05, d, even ? RIB : STONE);
        if (detail === 3 && !edge && !even && j > 0) flat(out, 'glass', f, mid - 0.06, mid + 0.06, Z + 0.06, Z + 0.42, 0.05, DARK);
      }
    }
  }
}

function cross(out, detail) {
  const t = pick(detail, 0.24, 0.2, 0.13, 0.11);
  abox(out, 'trim', [-t, 71.9, -t], [t, 74.5, t], TRIM, { bottom: false });
  if (detail) abox(out, 'trim', [-0.72, 73.45, -t * 0.9], [0.72, 73.45 + t * 2, t * 0.9], TRIM);
}

/** The great door: five stepped orders round a tall window over a dark doorway. */
function portal(out, detail) {
  const F = facade([0, 4.7], [1, 0]);
  const top = { low: FOOT, spring: 9.2, half: 2.15, rise: 4.9 };
  if (detail < 2) {
    pane(out, 'stone', F, arch(top, detail ? 2 : 1), 0.14, SHADE);
    if (detail) {
      pane(out, 'glass', F, arch({ low: 4.5, spring: 9, half: 1, rise: 3.2 }, 1), 0.3, GLASS);
      flat(out, 'glass', F, -1, 1, 0, 3.7, 0.3, DARK);
    }
    return;
  }
  const orders = detail === 3 ? 5 : 2;
  const steps = detail === 3 ? 6 : 3;
  const ring = (t) => arch({ low: FOOT, spring: mix(9.2, 8.9, t), half: mix(2.15, 1.05, t), rise: mix(4.9, 3.4, t) }, steps);
  const out0 = 0.55,
    in0 = 0.07;
  reveal(out, 'stone', F, ring(0).slice().reverse(), ring(0).slice().reverse(), out0, 0, STONE);
  for (let k = 0; k < orders; k++) {
    const a = ring(k / orders),
      b = ring((k + 0.62) / orders),
      c = ring((k + 1) / orders);
    const d = mix(out0, in0, k / orders),
      e = mix(out0, in0, (k + 1) / orders);
    band(out, 'stone', F, a, b, d, RIB, false);
    reveal(out, 'stone', F, b, c, d, e, SHADE);
  }
  // Window, lintel and doorway fill the innermost order.
  light(out, F, 0, 4.55, 0.92, 8.9, detail, { rise: 3, lights: 3, frame: 0.1, transom: 6.7 });
  fbox(out, 'stone', F, -1.12, 1.12, 3.72, 4.45, 0, 0.2, RIB, { bottom: true });
  flat(out, 'glass', F, -0.98, 0.98, -0.6, 3.72, 0.09, DARK);
  if (detail === 3) {
    flat(out, 'glass', F, -0.98, 0.98, 2.75, 3.72, 0.14, GLASS);
    flat(out, 'trim', F, -0.03, 0.03, 0, 2.75, 0.13, SEAM);
  }
}

// ---------------------------------------------------------------- the nave
const NAVE = 8.2,
  EAVE = 16.2,
  RIDGE = 25.8,
  END = -46.4,
  PLINTH = 3.9,
  AISLE = 10.2;
const PIERS = [-9.4, -14, -18.6, -23.2, -27.8, -32.3, -37, -41.6, -46.1];
const LIGHTS = [-7, -11.7, -16.3, -20.9, -25.5, -30.05, -34.65, -39.3, -43.85];

/** A slim pier with a cap and a foot that runs out in steps to the edge of the plinth. */
function pier(out, F, u, reach, detail) {
  const w = 0.27;
  if (detail === 1) {
    fbox(out, 'stone', F, u - 0.3, u + 0.3, PLINTH - 0.2, 14.6, -0.1, 0.4, RIB);
    return;
  }
  fbox(out, 'stone', F, u - w, u + w, PLINTH - 0.3, 14.7, -0.1, 0.42, RIB);
  if (detail === 3) fbox(out, 'stone', F, u - w - 0.07, u + w + 0.07, 14.1, 14.35, -0.1, 0.5, STONE, { bottom: true });
  const heads = detail === 3 ? [8.6, 7.3, 6.4, 5.7, 5.2, 4.8] : [8.1, 5.6];
  const step = (reach + 0.1 - 0.42) / heads.length;
  for (const [i, Y] of heads.entries()) {
    const d0 = 0.42 + step * i,
      d1 = d0 + step;
    const next = heads[i + 1] ?? PLINTH - 0.3;
    const P = (t, y, d) => F.P(u + t * w * 1.12, y, d);
    quad4(out, 'stone', P(-1, next - 0.02, d1), P(1, next - 0.02, d1), P(1, Y, d1), P(-1, Y, d1), RIB);
    quad4(out, 'stone', P(-1, Y, d1), P(1, Y, d1), P(1, Y, d0), P(-1, Y, d0), RIB);
    quad4(out, 'stone', P(-1, PLINTH - 0.3, d0), P(-1, PLINTH - 0.3, d1), P(-1, Y, d1), P(-1, Y, d0), STONE);
    quad4(out, 'stone', P(1, PLINTH - 0.3, d1), P(1, PLINTH - 0.3, d0), P(1, Y, d0), P(1, Y, d1), STONE);
  }
  // The pier goes on down the plinth.
  fbox(out, 'stone', F, u - w * 1.3, u + w * 1.3, FOOT, PLINTH + 0.45, reach - 0.1, reach + 0.2, RIB, { bottom: true });
}

function nave(out, detail) {
  for (const s of [1, -1]) {
    const q = side(out, s);
    q.quad('stone', [NAVE, FOOT, -4.6], [NAVE, FOOT, END - 0.5], [NAVE, EAVE, END - 0.5], [NAVE, EAVE, -4.6], STONE);
    // The plinth with its walk.
    q.quad('stone', [AISLE, FOOT, -4.6], [AISLE, FOOT, END - 1], [AISLE, PLINTH, END - 1], [AISLE, PLINTH, -4.6], STONE);
    q.quad('stone', [NAVE - 0.1, PLINTH, -4.6], [AISLE, PLINTH, -4.6], [AISLE, PLINTH, END - 1], [NAVE - 0.1, PLINTH, END - 1], SHADE);
    q.quad('stone', [AISLE, FOOT, END - 1], [4, FOOT, END - 1], [4, PLINTH, END - 1], [AISLE, PLINTH, END - 1], STONE);
    const F = s > 0 ? facade([NAVE, 0], [0, -1]) : facade([-NAVE, 0], [0, 1]);
    const u = (z) => (s > 0 ? -z : z);
    if (detail === 0) {
      for (const z of LIGHTS) flat(out, 'glass', F, u(z) - 0.8, u(z) + 0.8, 4.3, 11.8, 0.14, GLASS);
      continue;
    }
    for (const z of PIERS) pier(out, F, u(z), AISLE - NAVE, detail);
    for (const z of LIGHTS) light(out, F, u(z), 4.1, 0.62, 10.5, detail, { rise: 1.75, lights: 3, frame: 0.12, transom: 7.6 });
    if (detail === 1) continue;
    // Small windows of the lower storey.
    const G = s > 0 ? facade([AISLE, 0], [0, -1]) : facade([-AISLE, 0], [0, 1]);
    for (const [i, z] of LIGHTS.entries())
      if (detail === 2) flat(out, 'glass', G, u(z) - 1.4, u(z) + 1.4, 1.1, 2.3, 0.05, GLASS);
      else
        for (let k = -2; k <= 2; k++) {
          const c = u(z) + k * 0.62;
          flat(out, 'glass', G, c - 0.21, c + 0.21, 1.1, 2.3, 0.05, i % 3 === 1 && k > 1 ? DARK : GLASS);
        }
  }
  // The front gable behind the tower and the roof.
  tri(out, 'stone', [-NAVE, EAVE, -4.65], [NAVE, EAVE, -4.65], [0, RIDGE - 0.1, -4.65], STONE);
  quad4(out, 'stone', [-NAVE, FOOT, -4.65], [NAVE, FOOT, -4.65], [NAVE, EAVE, -4.65], [-NAVE, EAVE, -4.65], STONE);
  gableRoof(out, 'lead', [0, -4.6], [0, END - 0.2], NAVE * 2, EAVE, RIDGE, LEAD, { overhang: detail ? 0.22 : 0.02, ends: [true, true], endSlot: 'lead', endColor: LEAD });
  if (detail < 2) return;
  const fall = (RIDGE - EAVE) / NAVE;
  const n = detail === 3 ? 34 : 11;
  for (const s of [1, -1]) {
    const q = side(out, s);
    const lift = 0.07;
    for (let i = 1; i < n; i++) {
      const z = mix(-4.8, END + 0.4, i / n);
      const w = detail === 3 ? 0.05 : 0.07;
      const p = (x, dz) => [x + lift * 0.76, RIDGE - x * fall + lift * 0.65, z + dz];
      q.quad('lead', p(NAVE + 0.1, w), p(NAVE + 0.1, -w), p(0.12, -w), p(0.12, w), SEAM);
    }
  }
  if (detail < 3) return;
  // The saw-toothed ridge.
  for (let i = 0; i < 44; i++) {
    const z = mix(-4.95, END + 0.1, i / 44),
      Z = mix(-4.95, END + 0.1, (i + 1) / 44);
    const w = 0.2,
      y = RIDGE - 0.12,
      Y = RIDGE + 0.36;
    quad4(out, 'lead', [-w, y, z], [w, y, z], [w, Y, z], [-w, Y, z], LEAD);
    quad4(out, 'lead', [-w, Y, z], [w, Y, z], [w, y, Z], [-w, y, Z], LEAD);
    tri(out, 'lead', [w, y, z], [w, y, Z], [w, Y, z], LEAD);
    tri(out, 'lead', [-w, y, Z], [-w, y, z], [-w, Y, z], LEAD);
  }
}

/** The stepped gable: ranks of columns falling from the ridge to the eaves and back to the choir. */
function gable(out, detail) {
  const ranks = pick(detail, [[8.45, 26.6, END + 0.35, END - 1.3]], [[8.45, 26.9, END + 0.35, END - 0.9], [7.2, 23.6, END - 0.9, END - 2.6]], [[8.45, 26.9, END + 0.35, END - 0.8], [7.7, 24.4, END - 0.8, END - 1.8], [7, 22, END - 1.8, END - 2.9]], [[8.45, 26.9, END + 0.35, END - 0.7], [7.95, 25, END - 0.7, END - 1.4], [7.45, 23.2, END - 1.4, END - 2.1], [6.95, 21.5, END - 2.1, END - 2.8], [6.45, 19.9, END - 2.8, END - 3.5]]);
  const count = pick(detail, 3, 5, 9, 12);
  for (const [r, [half, peak, z0, z1]] of ranks.entries()) {
    const flat0 = 0.45;
    const w = (half - flat0) / count;
    const head = (i) => peak - 1.17 * w * i;
    const last = r === ranks.length - 1;
    for (const s of [1, -1]) {
      const q = side(out, s);
      for (let i = 0; i <= count; i++) {
        const x0 = i ? flat0 + w * (i - 1) : 0,
          x1 = flat0 + w * i,
          Y = head(i);
        const color = i % 2 ? RIB : STONE;
        const back = i % 2 && detail > 1 ? z1 - 0.12 : z1;
        // Back face towards the choir, front face over the roof, head, and the riser outside.
        q.quad('stone', [x1, FOOT, back], [x0, FOOT, back], [x0, Y, back], [x1, Y, back], color);
        if (r === 0) q.quad('stone', [x0, EAVE - 6, z0], [x1, EAVE - 6, z0], [x1, Y, z0], [x0, Y, z0], color);
        q.quad('stone', [x0, Y, z0], [x1, Y, z0], [x1, Y, back], [x0, Y, back], RIB);
        const below = i === count ? FOOT : head(i + 1);
        q.quad('stone', [x1, below, z0], [x1, below, back], [x1, Y, back], [x1, Y, z0], STONE);
        if (back < z1 - 0.01) {
          if (i === count) continue;
          q.quad('stone', [x1, FOOT, z1], [x1, FOOT, back], [x1, below, back], [x1, below, z1], SHADE);
          q.quad('stone', [x0, FOOT, back], [x0, FOOT, z1], [x0, Y, z1], [x0, Y, back], SHADE);
        }
      }
      void last;
    }
  }
}

// ---------------------------------------------------------------- the choir
const C = [0, -51.3];
const DRUM = 6.3,
  RING = 8.35,
  RIM = 16.9;
/** The wall plane that touches a circle of radius r at angle a from the choir's far end. */
const round = (r, a) => {
  const n = [Math.sin(a), -Math.cos(a)];
  return facade([C[0] + n[0] * r, C[1] + n[1] * r], [n[1], -n[0]]);
};
const DEG = Math.PI / 180;
function choir(out, detail) {
  const n = pick(detail, 10, 16, 24, 48);
  const turn = Math.PI / n;
  const tight = 1 / Math.cos(Math.PI / n);
  const r = (v) => v * (detail < 2 ? (1 + tight) / 2 : 1);
  lathe(out, 'stone', C, [[FOOT, r(RING), r(RING)], [PLINTH, r(RING), r(RING)]], n, STONE, { rotation: turn });
  lathe(out, 'stone', C, [[PLINTH - 0.3, r(DRUM), r(DRUM)], [RIM, r(DRUM), r(DRUM)]], n, STONE, { rotation: turn });
  const egg = pick(
    detail,
    [[0, 5.5], [5.2, 5.1], [8.6, 3.4], [11.6, 0]],
    [[0, 5.5], [3, 5.6], [6.2, 4.75], [8.8, 3.25], [10.6, 1.2], [12.6, 0]],
    [[0, 5.5], [1.8, 5.62], [3.6, 5.5], [5.4, 5.05], [7.2, 4.25], [8.8, 3.2], [10, 2.05], [10.75, 0.95], [11.4, 0.42], [12.7, 0]],
    [[0, 5.5], [1.2, 5.62], [2.4, 5.63], [3.6, 5.5], [4.8, 5.24], [6, 4.84], [7.1, 4.32], [8.1, 3.72], [9, 3.06], [9.7, 2.4], [10.3, 1.7], [10.7, 1.08], [11, 0.66], [11.5, 0.42], [12.1, 0.3], [12.6, 0.22], [12.75, 0]],
  );
  lathe(out, 'stone', C, egg.map(([y, v]) => [RIM - 0.02 + y, r(v), r(v)]), n, DOME, { rotation: turn });
  const apothem = (v) => v * Math.cos(Math.PI / n);
  for (const a of [-70, -35, 0, 35, 70]) {
    if (!detail) {
      flat(out, 'glass', round(r(DRUM), a * DEG), -0.8, 0.8, 4.3, 12, 0.1, GLASS);
      continue;
    }
    const F = round(apothem(DRUM), a * DEG);
    if (detail === 1) light(out, F, 0, 4.1, 0.75, 10.7, 1, { rise: 1.8 });
    else light(out, round(DRUM - 0.02, a * DEG), 0, 4.1, 0.64, 10.7, detail, { rise: 1.8, lights: 3, frame: 0.12, transom: 7.6 });
  }
  if (!detail) return;
  for (const a of [-88, -52.5, -17.5, 17.5, 52.5, 88]) pier(out, round(apothem(DRUM), a * DEG), 0, RING - DRUM, detail);
  if (detail < 2) return;
  // The lower storey's windows and the door at the far end.
  for (const [a, b] of [[-84, -57], [-48, -22], [-13, 13], [22, 48], [57, 84]]) {
    const k = detail === 3 ? 8 : 3;
    for (let i = 0; i < k; i++) {
      const F = round(detail === 3 ? RING + 0.02 : RING - 0.03, mix(a, b, (i + 0.5) / k) * DEG);
      const w = detail === 3 ? 0.17 : 0.5;
      flat(out, 'glass', F, -w, w, 1, 2.25, 0.05, GLASS);
    }
  }
  const D = round(RING, 0);
  fbox(out, 'stone', D, -1.5, 1.5, 0, 0.22, -0.4, 0.9, RIB, { bottom: true });
  fbox(out, 'trim', D, -1.15, 1.15, FOOT, -0.15, -0.3, 0.08, TRIM);
  flat(out, 'glass', D, -0.62, 0.62, -2.45, -0.35, 0.14, DARK);
}

// ---------------------------------------------------------------- Leifur Eiríksson
const HERO = [0.4, 54.4],
  LAWN = -1.8;
function hero(out, detail) {
  const [x, z] = HERO;
  // The prow: a sharp stem to the plaza's far end, a back that sweeps down towards the church.
  const curve = pick(detail, [], [[1.9, 4.6], [0.5, 4.5], [-2.3, 0.5]], [[1.95, 4.75], [0.6, 4.55], [-0.3, 2.7], [-1.3, 1.5], [-2.5, 0.95]], [[1.95, 4.75], [0.75, 4.6], [0.35, 3.7], [-0.15, 2.8], [-0.8, 2.05], [-1.6, 1.45], [-2.6, 1.1]]);
  if (!detail) return;
  const w = (dz, y) => (dz > 1.8 ? 0.12 : 0.95) + (4.75 - Math.min(4.75, y)) * 0.05;
  for (const s of [1, -1]) {
    const q = {
      quad: (a, b, c, d, color) => (s > 0 ? quad4(out, 'stone', a, b, c, d, color) : quad4(out, 'stone', d, c, b, a, color)),
    };
    const p = (dz, y, half) => [x + s * half, LAWN + y, z + dz];
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, ya] = curve[i],
        [b, yb] = curve[i + 1];
      q.quad(p(a, -1.2, w(a, 0)), p(b, -1.2, w(b, 0)), p(b, yb, w(b, yb)), p(a, ya, w(a, ya)), GRANITE);
      q.quad(p(a, ya, w(a, ya)), p(b, yb, w(b, yb)), p(b, yb, 0), p(a, ya, 0), GRANITE);
    }
    const [e, ye] = curve.at(-1),
      [f, yf] = curve[0];
    q.quad(p(e, -1.2, w(e, 0)), p(e, -1.2, 0), p(e, ye, 0), p(e, ye, w(e, ye)), GRANITE);
    q.quad(p(f, -1.2, 0), p(f, -1.2, w(f, 0)), p(f, yf, w(f, yf)), p(f, yf, 0), GRANITE);
  }
  if (detail > 1) {
    abox(out, 'stone', [x - 2.6, LAWN - 1.2, z - 3], [x + 2.6, LAWN + 0.35, z + 2.4], rgb('9d9a94'), { bottom: false });
    abox(out, 'stone', [x - 1.9, LAWN + 0.3, z - 2.8], [x + 1.9, LAWN + 0.75, z + 2.1], GRANITE, { bottom: false });
  }
  const y = LAWN + 4.62,
    c = [x, z + 1.15];
  if (detail === 1) {
    lathe(out, 'stone', c, [[y - 0.1, 0.5, 0.45], [y + 2.4, 0.42, 0.35], [y + 3.2, 0.12, 0.12]], 5, BRONZE);
    return;
  }
  const n = detail === 3 ? 10 : 6;
  // Cloak and body, head with its helmet, arms, axe and sword.
  lathe(out, 'stone', [c[0], c[1] - 0.12], [[y - 0.05, 0.52, 0.4], [y + 0.9, 0.44, 0.34], [y + 1.7, 0.4, 0.3], [y + 2.3, 0.44, 0.28], [y + 2.55, 0.18, 0.16]], n, BRONZE);
  lathe(out, 'stone', c, [[y + 2.5, 0.14, 0.15], [y + 2.72, 0.19, 0.2], [y + 2.92, 0.19, 0.19], [y + 3.1, 0.05, 0.05]], n, BRONZE);
  if (detail < 3) return;
  for (const s of [1, -1]) lathe(out, 'stone', [c[0] + s * 0.2, c[1] + 0.2], [[y - 0.05, 0.15, 0.2], [y + 0.5, 0.14, 0.16], [y + 1.3, 0.17, 0.18]], 6, BRONZE);
  beam(out, 'stone', [c[0] - 0.42, y + 2.2, c[1]], [c[0] - 0.5, y + 1.45, c[1] + 0.22], 0.18, 0.18, BRONZE);
  beam(out, 'stone', [c[0] + 0.42, y + 2.2, c[1]], [c[0] + 0.15, y + 1.6, c[1] + 0.36], 0.18, 0.18, BRONZE);
  beam(out, 'stone', [c[0] - 0.52, y - 0.05, c[1] + 0.32], [c[0] - 0.48, y + 1.9, c[1] + 0.24], 0.07, 0.07, BRONZE);
  beam(out, 'stone', [c[0] + 0.5, y + 0.55, c[1] - 0.1], [c[0] + 0.3, y + 1.5, c[1] + 0.2], 0.07, 0.07, BRONZE);
}

function church(out, detail) {
  screen(out, detail);
  wings(out, detail);
  shaft(out, detail);
  if (detail) belfry(out, detail);
  spire(out, detail);
  cross(out, detail);
  portal(out, detail);
  nave(out, detail);
  gable(out, detail);
  choir(out, detail);
  hero(out, detail);
}

export const raw = {
  skyline: (out) => church(out, 0),
  district: (out) => church(out, 1),
  street: (out) => church(out, 2),
  closeup: (out) => church(out, 3),
};
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 980 }), { over: ['stone', 'trim', 'lead', 'glass'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 3900 }), { over: ['stone', 'trim', 'lead', 'glass'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 15500 }), { over: ['stone', 'trim', 'lead', 'glass'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 63000 }), { over: ['stone', 'trim', 'lead', 'glass'] });
