/**
 * Myeongdong Cathedral, Seoul (1898): a cruciform church of red and grey brick with a tall clerestory,
 * lean-to aisles, a five-sided apse, and a west tower whose copper spire rises to 45 m from a ring of
 * small tabernacles.
 *
 * Frame (footprint.json): the origin lies on the axis in the plane of the aisle fronts, +Z looks out of
 * the portal (north-north-west), the apse lies at -Z and +X is the viewer's right. Measures come from two
 * photographs solved together (one from a tall building at the side, one from the court), scaled by the
 * 45 m of the spire. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, lathe, opening as kitOpening, outwardRing, pointedArch, quad4, rgb, spire, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  grey: { slot: 'trim', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  coping: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
};

const RED = rgb('b08b7a'),
  DEEP = rgb('976b5a'),
  GREY = rgb('94918a'),
  DARK = rgb('605d57'),
  STONE = rgb('b9b4a8'),
  COPPER = rgb('a9b194'),
  SEAM = rgb('8f9a7e'),
  PATINA = rgb('7f9683'),
  GLASS = rgb('36424b'),
  LEAD = rgb('6d6a63'),
  VOID = rgb('262423'),
  WHITE = rgb('e6e8e8'),
  BRONZE = rgb('6b4c40'),
  PIER = rgb('a58c7d'),
  CROWN = rgb('9c9186');

const BASE = -2,
  NAVE = 6.1,
  AISLE = 11.5,
  ARM = 14.3,
  EAVE = 17.75,
  RIDGE = 22,
  CROSSING = -33.3,
  HALF = 5,
  CHOIR = -45.9,
  BAYS = [-4.18, -9.07, -13.96, -18.85, -23.74],
  T = 5.45,
  W = 3.3;

/** Height of the lean-to aisle roof at |x|. */
const lean = (x) => 12.45 - 0.655 * (x - NAVE);
/** The wall plane at |x| on side s, with the function that turns a z into its u. */
const flank = (s, x) => ({ F: facade([s * x, 0], [0, -s]), U: (z) => -s * z });
/** A box on a flank between two z, whichever way u runs. */
const zbox = (out, slot, s, x, z0, z1, y0, y1, d0, d1, color, o) => {
  const { F, U } = flank(s, x),
    [a, b] = [U(z0), U(z1)].sort((p, q) => p - q);
  fbox(out, slot, F, a, b, y0, y1, d0, d1, color, o);
};
const pane = (out, slot, F, u0, u1, y0, y1, D, color) => quad4(out, slot, F.P(u0, y0, D), F.P(u1, y0, D), F.P(u1, y1, D), F.P(u0, y1, D), color);
/** Pointed panel lying on a wall. */
const lancet = (out, slot, F, u, y0, w, h, rise, D, color, steps) => {
  const head = pointedArch(w / 2, rise, steps).map(([a, y]) => F.P(u + a, y0 + h - rise + y, D));
  fan(out, slot, [F.P(u - w / 2, y0, D), F.P(u + w / 2, y0, D), ...head.reverse().slice(1, -1)], color);
};
const disc = (out, slot, F, u, y, r, D, color, n) => fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), D)), color);
/** A raised ring on a wall. */
const hoop = (out, slot, F, u, y, r0, r1, D, color, n) => {
  const p = (r, i, e) => F.P(u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), e);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, p(r0, i, D), p(r1, i, D), p(r1, i + 1, D), p(r0, i + 1, D), color);
    quad4(out, slot, p(r1, i, D), p(r1, i, 0), p(r1, i + 1, 0), p(r1, i + 1, D), color);
    quad4(out, slot, p(r0, i, 0), p(r0, i, D), p(r0, i + 1, D), p(r0, i + 1, 0), color);
  }
};
/** A pointed opening whose surround is one mitred band instead of the kit's separate blocks. */
function opening(out, F, u, y0, w, h, { frameSlot, frame, frameWidth, frameDepth, sill = true, ...rest }) {
  kitOpening(out, F, u, y0, w, h, { ...rest, frameSlot, frame, frameWidth: 0 });
  const inner = [[-w / 2, y0], ...pointedArch(w / 2, rest.rise, 6).map(([a, y]) => [a, y0 + h - rest.rise + y]), [w / 2, y0]],
    turn = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(p[1] - q[1]) / l, (q[0] - p[0]) / l];
    },
    outer = inner.map((p, i) => {
      if (i === 0 || i === inner.length - 1) return [p[0] + Math.sign(p[0]) * frameWidth, y0];
      const [a, b] = [turn(inner[i - 1], p), turn(p, inner[i + 1])],
        k = frameWidth / (1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
    }),
    at = ([a, y], e) => F.P(u + a, y, e);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [p, q, r, t] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-3) continue;
    quad4(out, frameSlot, at(p, frameDepth), at(q, frameDepth), at(r, frameDepth), at(t, frameDepth), frame);
    quad4(out, frameSlot, at(p, 0), at(q, 0), at(q, frameDepth), at(p, frameDepth), frame);
    quad4(out, frameSlot, at(t, frameDepth), at(r, frameDepth), at(r, 0), at(t, 0), frame);
  }
  if (sill) fbox(out, frameSlot, F, u - w / 2 - frameWidth, u + w / 2 + frameWidth, y0 - 0.2, y0, 0, frameDepth + 0.08, frame);
}
/** Rose of eight petals behind a grey ring. */
const rose = (out, F, u, y, r, d) => {
  disc(out, 'glass', F, u, y, r, 0.06, GLASS, [0, 6, 8, 16][d]);
  if (d < 2) return;
  hoop(out, 'grey', F, u, y, r, r * 1.4, 0.16, GREY, d > 2 ? 16 : 8);
  if (d < 3) return;
  disc(out, 'grey', F, u, y, r * 0.24, 0.12, LEAD, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      [c, s] = [Math.cos(a), Math.sin(a)],
      q = (t, w) => F.P(u + t * c - w * s, y + t * s + w * c, 0.1);
    quad4(out, 'grey', q(r * 0.2, -0.05), q(r, -0.09), q(r, 0.09), q(r * 0.2, 0.05), LEAD);
  }
};
/** Window of two lancets under an oculus in a grey pointed surround. `w` and `h` are the outer opening. */
function twin(out, F, u, y0, w, h, d, { bars = 3, rise = w * 0.95 } = {}) {
  if (d === 0) return;
  if (d === 1) return lancet(out, 'glass', F, u, y0, w * 0.86, h - 0.15, rise, 0.05, GLASS, 1);
  const l = w * 0.38,
    r = w * 0.185,
    top = h - rise * 0.62;
  if (d === 2) {
    lancet(out, 'grey', F, u, y0 - 0.1, w + 0.5, h + 0.35, rise * 1.05, 0.05, GREY, 2);
    for (const s of [-1, 1]) lancet(out, 'glass', F, u + s * w * 0.235, y0, l, top, l * 1.1, 0.08, GLASS, 1);
    return disc(out, 'glass', F, u, y0 + h - rise * 0.62 + r * 0.9, r, 0.08, GLASS, 6);
  }
  opening(out, F, u, y0, w, h, { head: 'pointed', rise, glassSlot: 'red', glass: RED, frameSlot: 'grey', frame: GREY, frameWidth: 0.3, frameDepth: 0.2, d: 0.02 });
  for (const s of [-1, 1]) opening(out, F, u + s * w * 0.235, y0, l, top, { head: 'pointed', rise: l * 1.1, glass: GLASS, frameSlot: 'grey', frame: GREY, frameWidth: 0.11, frameDepth: 0.13, sill: false, transoms: bars, mullionColor: LEAD, d: 0.05 });
  const y = y0 + h - rise * 0.62 + r * 0.9;
  disc(out, 'glass', F, u, y, r, 0.05, GLASS, 12);
  hoop(out, 'grey', F, u, y, r, r + 0.12, 0.13, GREY, 12);
}
/** Slim pyramid on a square or eight-sided base with a bud on top. */
const pinnacle = (out, x, z, r, y0, y1, d, color = PATINA) => {
  spire(out, 'roof', [x, z], r * 1.41, 4, y0, y1 - y0, color, { rotation: Math.PI / 4 });
  if (d > 2) lathe(out, 'coping', [x, z], [[y1 - 0.25, 0.03, 0.03], [y1 - 0.08, 0.11, 0.11], [y1 + 0.1, 0.02, 0.02]], 4, DARK);
};
/** Small cross standing on [x, y, z] in the plane of a facade direction. */
const cross = (out, x, y, z, h, along, d, color = DARK) => {
  const F = facade([x, z], along),
    t = h * 0.06;
  fbox(out, 'coping', F, -t, t, y, y + h, -t, t, color);
  if (d > 1) fbox(out, 'coping', F, -h * 0.32, h * 0.32, y + h * 0.6, y + h * 0.72, -t, t, color, { bottom: true });
};
/** Buttress on a facade in stages [y top, depth], each ending in a dark weathering. */
function buttress(out, F, u, w, stages, d, slope = 0.5) {
  let y = BASE;
  stages.forEach(([Y, e], i) => {
    const next = stages[i + 1]?.[1] ?? 0;
    fbox(out, 'grey', F, u - w / 2, u + w / 2, y, Y, 0, e, GREY);
    if (d > 0) {
      const [a, b] = [u - w / 2 - 0.05, u + w / 2 + 0.05],
        h = i === stages.length - 1 ? slope : 0.22;
      quad4(out, 'coping', F.P(a, Y, e + 0.07), F.P(b, Y, e + 0.07), F.P(b, Y + h, next), F.P(a, Y + h, next), DARK);
      if (d > 1) {
        tri(out, 'coping', F.P(b, Y, e + 0.07), F.P(b, Y, next), F.P(b, Y + h, next), DARK);
        tri(out, 'coping', F.P(a, Y, next), F.P(a, Y, e + 0.07), F.P(a, Y + h, next), DARK);
        fbox(out, 'coping', F, a, b, Y - 0.1, Y, 0, e + 0.07, DARK, { bottom: true });
      }
    }
    y = Y;
  });
}

/** A slope of copper sheets: `q` runs along the eave and back along the ridge; the seams stand up the slope. */
function slope(out, q, turn, d) {
  quad4(out, 'roof', ...(turn ? [...q].reverse() : q), COPPER);
  if (d < 2) return;
  const [a, b, c, e] = q,
    [u, v] = [b.map((n, i) => n - a[i]), e.map((n, i) => n - a[i])],
    cross3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    k = (0.03 / Math.hypot(...cross3)) * Math.sign(cross3[1]),
    length = Math.hypot(...u),
    n = Math.round(length / (d > 2 ? 0.7 : 1.4)),
    at = (p, r, t) => p.map((m, i) => m + (r[i] - m) * t + cross3[i] * k);
  for (let i = 1; i < n; i++) {
    const [t0, t1] = [i / n - 0.03 / length, i / n + 0.03 / length],
      p = [at(a, b, t0), at(a, b, t1), at(e, c, t1), at(e, c, t0)];
    quad4(out, 'roof', ...(turn ? p.reverse() : p), SEAM);
  }
}

// ------------------------------------------------------------------------------------------ the church

const APSE = [0, 1, 2, 3, 4, 5].map((i) => [NAVE * Math.cos((i * Math.PI) / 5), CHOIR - 5 * Math.sin((i * Math.PI) / 5)]);

function nave(out, d) {
  const ring = outwardRing([[-NAVE, 0], [NAVE, 0], ...APSE]);
  extrude(out, 'red', ring, BASE, EAVE, RED, { top: false });
  tri(out, 'red', [-NAVE, EAVE, 0], [NAVE, EAVE, 0], [0, RIDGE - 0.05, 0], RED);
  // Roof: two slopes with a small overhang, five facets round the apse.
  const o = 0.42,
    k = (RIDGE - EAVE) / NAVE,
    ye = EAVE - o * k * 0.4;
  for (const s of [1, -1]) {
    const q = [[s * (NAVE + o), ye, 0.1], [s * (NAVE + o), ye, CHOIR], [0, RIDGE, CHOIR], [0, RIDGE, 0.1]];
    slope(out, q, s < 0, d);
  }
  const edge = APSE.map(([x, z]) => [x * (1 + o / NAVE), CHOIR + (z - CHOIR) * (1 + o / 5)]);
  for (let i = 0; i < 5; i++) tri(out, 'roof', [edge[i][0], ye, edge[i][1]], [edge[i + 1][0], ye, edge[i + 1][1]], [0, RIDGE, CHOIR], COPPER);
  // Gutter and corbels closing the eaves.
  const line = [[NAVE + o, 0], ...edge, [-NAVE - o, 0]],
    wall = [[NAVE, 0], ...APSE, [-NAVE, 0]];
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    pane(out, 'coping', F, 0, F.length, ye - 0.35, ye, 0, DARK);
    quad4(out, 'coping', [wall[i][0], ye - 0.75, wall[i][1]], [wall[i + 1][0], ye - 0.75, wall[i + 1][1]], [line[i + 1][0], ye - 0.35, line[i + 1][1]], [line[i][0], ye - 0.35, line[i][1]], DARK);
  }
  if (d > 1) {
    fbox(out, 'coping', facade([0, 0], [0, -1]), 0, -CHOIR, RIDGE - 0.06, RIDGE + 0.1, -0.12, 0.12, rgb('8f9b7c'));
    cross(out, 0, RIDGE, CHOIR, 1.1, [1, 0], d);
  }
  for (const s of [1, -1]) {
    const { F, U } = flank(s, NAVE);
    // Clerestory: a window to each bay, grey strips between, a dark gutter over the aisle roof.
    for (const z of [...BAYS.map((b) => b + 2.44), -26.1, -43.6]) twin(out, F, U(z), 12.95, 1.95, 4, d, { bars: 2, rise: 1.75 });
    if (d < 1) continue;
    for (const z of [...BAYS, -40.6]) fbox(out, 'grey', F, U(z) - 0.38, U(z) + 0.38, 12, 17, 0, 0.38, GREY);
    if (d > 1) for (const [a, b] of [[0, CROSSING + HALF], [CROSSING - HALF, CHOIR]]) zbox(out, 'coping', s, NAVE, a, b, 12.2, 12.6, 0, 0.22, DARK);
    // Buttress with a pinnacle where the choir turns into the apse.
    fbox(out, 'grey', F, U(CHOIR + 0.4) - 0.5, U(CHOIR + 0.4) + 0.5, 9, 18.9, 0, 0.75, GREY);
    pinnacle(out, s * (NAVE + 0.4), CHOIR + 0.4, 0.38, 18.9, 20.9, d);
  }
  if (d < 1) return;
  // The apse: tall single lancets between buttresses.
  for (let i = 0; i < 5; i++) {
    const F = wallFace(APSE[i], APSE[i + 1]),
      u = F.length / 2;
    if (d < 3) lancet(out, 'glass', F, u, 7.4, 1.35, 9.3, 1.4, 0.06, GLASS, d);
    else opening(out, F, u, 7.4, 1.35, 9.4, { head: 'pointed', rise: 1.4, glass: GLASS, frameSlot: 'grey', frame: GREY, frameWidth: 0.32, frameDepth: 0.2, transoms: 9, mullions: 1, mullionColor: LEAD });
    if (i === 0) continue;
    const [x, z] = APSE[i],
      l = Math.hypot(x, z - CHOIR),
      n = [x / l, (z - CHOIR) / l];
    buttress(out, facade([x, z], [n[1], -n[0]]), 0, 0.85, [[11, 0.95], [16.3, 0.7]], d);
  }
}

function aisles(out, d) {
  const o = 0.4,
    end = CHOIR - 0.1;
  for (const s of [1, -1]) {
    const { F, U } = flank(s, AISLE);
    const side = (z0, z1, x, front, back) => {
      // Outer wall, sloping roof with gutter, and the two end walls of one length of aisle.
      zbox(out, 'red', s, x - 0.4, z0, z1, BASE, lean(x + 0.05), 0, 0.4, RED);
      const q = [[s * (x + o), lean(x + o), z0], [s * (x + o), lean(x + o), z1], [s * NAVE, lean(NAVE), z1], [s * NAVE, lean(NAVE), z0]];
      slope(out, q, s < 0, d);
      zbox(out, 'coping', s, x, z0, z1, lean(x + o) - 0.3, lean(x + o) - 0.02, 0, o, DARK, { bottom: true });
      for (const [z, on, n] of [[z0, front, 1], [z1, back, -1]]) {
        if (!on) continue;
        const e = [[s * NAVE, BASE, z], [s * x, BASE, z], [s * x, lean(x), z], [s * NAVE, lean(NAVE), z]];
        fan(out, 'red', s * n > 0 ? e : e.reverse(), RED);
      }
    };
    side(0, -23.3, AISLE, true, false);
    side(-23.3, CROSSING + HALF, 14.1, true, false);
    side(CROSSING - HALF, end, AISLE, false, true);
    for (const z of [-1.74, -6.62, -11.5, -16.4, -21.2]) twin(out, F, U(z), 2.75, 2.35, 5.35, d, { bars: 4, rise: 2 });
    for (const z of [-39.9, -43.8]) twin(out, F, U(z), 4.85, 2.1, 3.3, d, { bars: 2, rise: 1.8 });
    if (d < 1) continue;
    // Strip of lawn behind a stone kerb along the aisle.
    zbox(out, 'stone', s, AISLE, -0.9, -23.3, -1, 0.1, 0, 3.5, STONE);
    zbox(out, 'coping', s, AISLE, -1.1, -23.3, -1, 0.14, 0, 3.3, rgb('76894f'));
    for (const z of BAYS.slice(0, 4)) buttress(out, F, U(z), 0.85, [[2.6, 0.95], [7.9, 0.68]], d, 0.6);
    buttress(out, F, U(-22.95), 0.6, [[7.9, 0.5]], d);
    // The choir aisle: a buttress with a tall pinnacle, a plain one at the corner.
    fbox(out, 'grey', F, U(-41.85) - 0.42, U(-41.85) + 0.42, 3, 10.3, 0, 0.7, GREY);
    pinnacle(out, s * (AISLE + 0.3), -41.85, 0.36, 10.3, 12.2, d);
    buttress(out, F, U(end) - s * 0.4, 0.85, [[8.2, 0.68]], d);
    // Triangular vents in the roof.
    for (const z of [-1.73, -10.8, -20.7]) {
      const x = 10.17,
        y = lean(x),
        top = y + 1.45,
        back = NAVE + (12.45 - top) / 0.655,
        a = [s * x, y, z + s * 1.36],
        b = [s * x, y, z - s * 1.36],
        c = [s * x, top, z],
        r = [s * back, top, z];
      tri(out, 'red', a, b, c, DEEP);
      tri(out, 'roof', b, r, c, COPPER);
      tri(out, 'roof', c, r, a, COPPER);
      if (d < 2) continue;
      const D = facade([s * x, z], [0, -s]);
      for (const e of [1, -1]) {
        const p = [D.P(e * 1.5, y - 0.1, 0.12), D.P(e * 1.2, y - 0.1, 0.12), D.P(0, top - 0.18, 0.12), D.P(0, top + 0.12, 0.12)];
        quad4(out, 'coping', ...(e > 0 ? p.reverse() : p), DARK);
      }
      if (d > 2) for (const v of [0.3, 0.6, 0.9]) pane(out, 'coping', D, -1.36 * (1 - v / 1.45) + 0.1, 1.36 * (1 - v / 1.45) - 0.1, y + v - 0.05, y + v + 0.05, 0.05, DARK);
      cross(out, s * x, top, z, 0.65, [0, 1], d);
    }
    if (d > 1) {
      // Sill string, granite plinth.
      zbox(out, 'coping', s, AISLE, 0, -22.7, 2.4, 2.58, 0, 0.12, DARK, { bottom: true });
      zbox(out, 'stone', s, AISLE, 0, -23.3, BASE, 0.45, 0, 0.2, STONE);
    }
    // The side chapel with its door and rose, flush with the transept.
    const P = flank(s, 14.1);
    rose(out, P.F, P.U(-26), 5.15, 0.68, d);
    if (d < 3) lancet(out, 'door', P.F, P.U(-25.8), 0, 1.5, 3.2, 1, 0.06, VOID, d);
    else opening(out, P.F, P.U(-25.8), 0, 1.4, 3.1, { head: 'pointed', rise: 1, glassSlot: 'door', glass: VOID, frameSlot: 'grey', frame: GREY, frameWidth: 0.32, frameDepth: 0.22, sill: false });
    for (const z of [-23.65, -28]) buttress(out, P.F, P.U(z), 0.6, [[2.6, 0.55], [5.9, 0.4]], d);
    if (d > 1) {
      zbox(out, 'stone', s, 14.1, -23.3, -28.3, BASE, 0.3, 0, 0.16, STONE);
      zbox(out, 'stone', s, 14.1, -24.6, -27, BASE, 0.02, 0, 1.4, STONE);
    }
  }
}

function transept(out, d) {
  const [z0, z1] = [CROSSING + HALF, CROSSING - HALF],
    k = (RIDGE - EAVE) / HALF;
  for (const s of [1, -1]) {
    const { F, U } = flank(s, ARM);
    zbox(out, 'red', s, NAVE, z0, z1, BASE, EAVE, 0, ARM - NAVE, RED);
    tri(out, 'red', F.P(U(CROSSING) - HALF, EAVE, 0), F.P(U(CROSSING) + HALF, EAVE, 0), F.P(U(CROSSING), RIDGE, 0), RED);
    for (const e of [1, -1]) {
      const z = CROSSING + e * (HALF + 0.35),
        y = EAVE - 0.35 * k * 0.4,
        q = [[0, y, z], [s * ARM, y, z], [s * ARM, RIDGE, CROSSING], [0, RIDGE, CROSSING]];
      slope(out, q, s * e < 0, d);
      const wall = CROSSING + e * HALF,
        g = [[s * 6, y - 0.7, wall], [s * ARM, y - 0.7, wall], [s * ARM, y - 0.02, z], [s * 6, y - 0.02, z]];
      quad4(out, 'coping', ...(s * e > 0 ? g : g.reverse()), DARK);
    }
    // Raised coping on the gable.
    const c = U(CROSSING);
    for (const e of [1, -1]) {
      const p = [[HALF + 0.1, EAVE + 0.35], [0, RIDGE + 0.05], [0, RIDGE + 0.5], [HALF + 0.1, EAVE + 0.8]].map(([u, y]) => [c + e * u, y]),
        [a, b] = [p.map(([u, y]) => F.P(u, y, 0.14)), p.map(([u, y]) => F.P(u, y, -0.5))];
      quad4(out, 'coping', ...(e > 0 ? a : a.slice().reverse()), DARK);
      if (d > 0) {
        quad4(out, 'coping', ...(e > 0 ? b.slice().reverse() : b), DARK);
        const t = [a[3], a[2], b[2], b[3]];
        quad4(out, 'coping', ...(e > 0 ? t : t.reverse()), DARK);
      }
    }
    if (d > 0) cross(out, s * (ARM - 0.15), RIDGE + 0.45, CROSSING, 0.9, [0, 1], d);
    // The great window: four lights, two eyes and a rose.
    const [y0, w, h] = [5.95, 4.3, 8.2];
    if (d < 2) {
      if (d) lancet(out, 'glass', F, c, y0, w * 0.88, h - 0.3, 3.7, 0.06, GLASS, 2);
      else lancet(out, 'glass', F, c, y0, w * 0.88, h - 0.3, 3.7, 0.06, GLASS, 1);
    } else {
      opening(out, F, c, y0, w, h, { head: 'pointed', rise: 4, glassSlot: d > 2 ? 'red' : 'grey', glass: d > 2 ? RED : GREY, frameSlot: 'grey', frame: GREY, frameWidth: 0.42, frameDepth: 0.26, d: 0.02 });
      for (const e of [-1, 1]) {
        for (const f of [-1, 1]) {
          const u = c + e * 1.06 + f * 0.47;
          if (d > 2) opening(out, F, u, y0, 0.74, 5, { head: 'pointed', rise: 0.85, glass: GLASS, frameSlot: 'grey', frame: GREY, frameWidth: 0.1, frameDepth: 0.14, sill: false, transoms: 5, mullionColor: LEAD, d: 0.05 });
          else lancet(out, 'glass', F, u, y0, 0.74, 5, 0.85, 0.06, GLASS, 1);
        }
        disc(out, 'glass', F, c + e * 1.06, 11.45, 0.45, 0.05, GLASS, d > 2 ? 12 : 6);
        if (d > 2) hoop(out, 'grey', F, c + e * 1.06, 11.45, 0.45, 0.6, 0.14, GREY, 12);
      }
      rose(out, F, c, 12.75, 0.6, d);
    }
    // Paired buttresses at the corners under twin pinnacles.
    for (const e of [1, -1]) {
      const z = CROSSING + e * HALF;
      buttress(out, F, U(z - e * 0.5), 0.95, [[7, 0.95], [13, 0.75], [18.3, 0.55]], d, 0.3);
      if (d < 1) continue;
      const B = facade([s * ARM, z], [e, 0]);
      buttress(out, B, -s * e * 0.5, 0.95, [[13, 0.75], [18.3, 0.55]], d, 0.3);
      fbox(out, 'grey', F, U(z) - 0.62, U(z) + 0.62, 18.3, 19.1, -0.95, 0.3, GREY);
      for (const [x, f] of [[ARM + 0.02, -0.28], [ARM - 0.62, 0.32]]) pinnacle(out, s * x, z + e * f, 0.26, 19.1, 20.6, d);
    }
    if (d > 1) zbox(out, 'stone', s, ARM, z0, z1, BASE, 0.4, 0, 0.18, STONE);
  }
}

/** The low passage round the choir; its outer wall is mostly behind trees in the photographs. */
function ambulatory(out, d) {
  const n = [6, 8, 12, 16][d],
    at = (r, c) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((i * Math.PI) / n), c - r * Math.sin((i * Math.PI) / n)]);
  const z = CROSSING - HALF,
    wall = [[13.4, z], ...at(13.4, -40), [-13.4, z]],
    eave = [[13.7, z], ...at(13.7, -40), [-13.7, z]],
    top = [[9.6, z], ...at(9.6, -42), [-9.6, z]];
  for (let i = 0; i + 1 < wall.length; i++) {
    const F = wallFace(wall[i], wall[i + 1]);
    pane(out, 'red', F, 0, F.length, BASE, 3, 0, RED);
    const [a, b, c, e] = [[eave[i][0], 2.95, eave[i][1]], [eave[i + 1][0], 2.95, eave[i + 1][1]], [top[i + 1][0], 5.5, top[i + 1][1]], [top[i][0], 5.5, top[i][1]]];
    tri(out, 'roof', a, b, c, COPPER);
    tri(out, 'roof', a, c, e, COPPER);
    tri(out, 'roof', e, c, [0, 6.2, -44], COPPER);
    pane(out, 'coping', wallFace(eave[i], eave[i + 1]), 0, Math.hypot(eave[i + 1][0] - eave[i][0], eave[i + 1][1] - eave[i][1]), 2.7, 2.97, 0, DARK);
    if (d < 2 || F.length < 1.5) continue;
    pane(out, 'coping', F, 0, F.length, 0.55, 0.72, 0.06, DARK);
    pane(out, 'glass', F, F.length / 2 - 0.45, F.length / 2 + 0.45, 1.05, 1.95, 0.05, GLASS);
    if (d > 2) fbox(out, 'grey', F, -0.3, 0.3, BASE, 2.5, 0, 0.35, GREY);
  }
}

// -------------------------------------------------------------------------------------------- the tower

const FRONT = facade([0, T + W], [1, 0]);

/** A wall with a pointed doorway through it, `t` thick. */
function pierced(out, F, half, y0, y1, w, spring, rise, t, steps) {
  const arch = pointedArch(w, rise, steps).map(([u, y]) => [u, spring + y]),
    // The side towards the porch, seen through the arch across from it.
    inside = (a, b, ya, yb) => quad4(out, 'red', F.P(b, yb, -t), F.P(a, ya, -t), F.P(a, y1, -t), F.P(b, y1, -t), DEEP);
  inside(t - half, -w, y0, y0);
  inside(w, half - t, y0, y0);
  pane(out, 'red', F, -half, -w, y0, y1, 0, RED);
  pane(out, 'red', F, w, half, y0, y1, 0, RED);
  for (let i = 0; i + 1 < arch.length; i++) {
    const [a, b] = [arch[i], arch[i + 1]];
    quad4(out, 'red', F.P(...a, 0), F.P(...b, 0), F.P(b[0], y1, 0), F.P(a[0], y1, 0), RED);
    inside(a[0], b[0], a[1], b[1]);
    quad4(out, 'grey', F.P(...a, -t), F.P(...b, -t), F.P(...b, 0), F.P(...a, 0), GREY);
  }
  for (const s of [1, -1]) {
    const q = [F.P(s * w, y0, 0), F.P(s * w, y0, -t), F.P(s * w, spring, -t), F.P(s * w, spring, 0)];
    quad4(out, 'grey', ...(s > 0 ? q.reverse() : q), GREY);
  }
}

function tower(out, d) {
  const sides = [FRONT, facade([W, T], [0, -1]), facade([-W, T], [0, 1]), facade([0, T - W], [-1, 0])],
    square = (h) => [[-h, T + h], [h, T + h], [h, T - h], [-h, T - h]];
  // Open porch below, then one shaft up to the cornice.
  if (d < 2) {
    extrude(out, 'red', square(W), BASE, 29, RED, { top: false });
    for (const F of sides.slice(0, 3)) lancet(out, 'glass', F, 0, 0.7, 2.4, 3, 1.6, 0.05, VOID, 1);
  } else {
    extrude(out, 'red', square(W), 5.2, 29, RED, { top: false, bottom: true });
    sides.slice(0, 3).forEach((F, i) => pierced(out, F, W, BASE, 5.2, i ? 1.25 : 1.4, i ? 2 : 2.6, i ? 1.7 : 1.55, 0.7, d + 1));
    extrude(out, 'stone', square(W - 0.05), BASE, 0.72, STONE, {});
    pane(out, 'red', facade([0, T - W + 0.1], [1, 0]), -W, W, 0.7, 5.2, 0, DEEP);
    // Bronze door under stained glass.
    const D = facade([0, T - W + 0.12], [1, 0]);
    if (d > 2) {
      opening(out, D, 0, 0.72, 2, 3.6, { head: 'pointed', rise: 1.5, glass: rgb('4a4566'), frameSlot: 'grey', frame: GREY, frameWidth: 0.5, frameDepth: 0.3, sill: false });
      fbox(out, 'door', D, -1, 1, 0.72, 2.85, 0, 0.12, BRONZE);
      pane(out, 'coping', D, -0.02, 0.02, 0.75, 2.8, 0.14, VOID);
      // Panels of the two leaves and the round light of the tympanum.
      for (const e of [-0.5, 0.5]) for (const [a, b] of [[0.9, 1.75], [1.9, 2.7]]) fbox(out, 'door', D, e - 0.38, e + 0.38, a, b, 0.12, 0.15, rgb('7a594b'));
      disc(out, 'glass', D, 0, 3.4, 0.36, 0.05, rgb('8a3f45'), 10);
      disc(out, 'glass', D, 0, 3.4, 0.15, 0.07, rgb('c9a65a'), 8);
    } else lancet(out, 'door', D, 0, 0.72, 2, 3.4, 1.4, 0.05, BRONZE, 2);
  }
  sides.forEach((F, i) => {
    // Belfry on all four sides; window, clock and strings where the nave leaves room.
    for (const s of [1, -1]) {
      const u = s * 0.66;
      if (d < 2) lancet(out, 'glass', F, u, 22.7, 0.98, 4.4, 0.9, 0.05, VOID, 1);
      else opening(out, F, u, 22.7, 0.98, 4.4, { head: 'pointed', rise: 0.9, glass: VOID, frameSlot: 'grey', frame: GREY, frameWidth: d > 2 ? 0.26 : 0.2, frameDepth: 0.2, sill: false, transoms: 0 });
      if (d > 1) for (let k = 0; k < (d > 2 ? 7 : 4); k++) {
        const y = 22.95 + (k * 3.5) / (d > 2 ? 7 : 4);
        quad4(out, 'coping', F.P(u - 0.47, y, 0.16), F.P(u + 0.47, y, 0.16), F.P(u + 0.47, y + 0.3, 0.05), F.P(u - 0.47, y + 0.3, 0.05), LEAD);
      }
    }
    if (d > 1) {
      fbox(out, 'coping', F, -W, W, 22.2, 22.42, 0, 0.14, DARK, { bottom: true });
      // Corbel table under the cornice, grey strips on the corners.
      const n = d > 2 ? 11 : 0;
      for (let k = 0; k < n; k++) fbox(out, 'grey', F, -2.55 + k * 0.47, -2.3 + k * 0.47, 27.95, 28.3, 0, 0.16, GREY, { bottom: true });
      fbox(out, 'grey', F, -W, W, 28.3, 28.62, 0, 0.18, GREY, { bottom: true });
      for (const s of [1, -1]) fbox(out, 'grey', F, s > 0 ? W - 0.5 : -W, s > 0 ? W : 0.5 - W, 22.42, 28.3, 0, 0.09, GREY);
    }
    if (i === 3) return;
    if (d === 1) lancet(out, 'glass', F, 0, 6.8, 2.2, 9.3, 2.2, 0.05, GLASS, 1);
    else twin(out, F, 0, 6.8, 2.5, 9.35, d, { bars: 9, rise: 2.4 });
    for (const y of d > 1 ? [5.2, 17.7] : []) fbox(out, 'coping', F, -W, W, y, y + 0.2, 0, 0.13, DARK, { bottom: true });
    disc(out, 'glass', F, 0, 19.95, 0.98, 0.1, WHITE, [6, 8, 12, 24][d]);
    if (d < 2) return;
    hoop(out, 'grey', F, 0, 19.95, 0.98, 1.38, 0.18, GREY, d > 2 ? 24 : 12);
    disc(out, 'glass', F, 0, 19.95, 0.78, 0.13, rgb('9fb2c0'), d > 2 ? 24 : 12);
    if (d < 3) return;
    for (let k = 0; k < 12; k++) {
      const [c, s] = [Math.cos((k * Math.PI) / 6), Math.sin((k * Math.PI) / 6)],
        q = (r, w) => F.P(r * c - w * s, 19.95 + r * s + w * c, 0.16);
      quad4(out, 'coping', q(0.58, -0.03), q(0.74, -0.03), q(0.74, 0.03), q(0.58, 0.03), VOID);
    }
    for (const [a, r, w] of [[2.6, 0.42, 0.035], [0.75, 0.64, 0.025]]) {
      const [c, s] = [Math.cos(a), Math.sin(a)],
        q = (t, e) => F.P(t * c - e * s, 19.95 + t * s + e * c, 0.17);
      quad4(out, 'coping', q(-0.08, -w), q(r, -w), q(r, w), q(-0.08, w), VOID);
    }
  });
  // Buttresses in pairs at the front corners, single ones over the turrets behind.
  const stages = d > 0 ? [[5.3, 1], [11.2, 0.84], [17.6, 0.7], [20.7, 0.52]] : [[20.7, 0.8]];
  for (const s of [1, -1]) {
    buttress(out, FRONT, s * 2.95, 1.35, stages, d, 1.5);
    buttress(out, facade([s * W, T], [0, -s]), -s * 2.35, 1.35, stages, d, 1.5);
    if (d > 0) {
      fbox(out, 'grey', FRONT, s > 0 ? 3.1 : -3.72, s > 0 ? 3.72 : -3.1, BASE, 20.5, -0.7, 0.35, GREY);
      buttress(out, facade([s * W, T], [0, -s]), s * 2.65, 1.2, [[20.7, 0.75]], d, 1.5);
    }
    turret(out, s, d);
  }
  portal(out, d);
  crown(out, d, sides);
}

/** Eight-sided stair turret between the tower and the aisle. */
function turret(out, s, d) {
  const c = [s * 5.15, 2.15],
    n = d > 0 ? 8 : 4,
    turn = { rotation: Math.PI / 8 };
  const shaft = d > 1 ? [[BASE, 1.52], [5.15, 1.52], [5.35, 1.36], [13.95, 1.36], [14.15, 1.24], [18.7, 1.24]] : [[BASE, 1.42], [18.7, 1.3]];
  const ring = (r, y) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(Math.PI / n + (i * 2 * Math.PI) / n), y, c[1] - r * Math.sin(Math.PI / n + (i * 2 * Math.PI) / n)]);
  for (let i = 0; i + 1 < shaft.length; i++) {
    const [a, b] = [ring(shaft[i][1] / Math.cos(Math.PI / 8), shaft[i][0]), ring(shaft[i + 1][1] / Math.cos(Math.PI / 8), shaft[i + 1][0])];
    for (let k = 0; k < n; k++) quad4(out, 'grey', a[k], a[(k + 1) % n], b[(k + 1) % n], b[k], i % 2 ? DARK : GREY);
  }
  const [e, w] = [ring(1.62, 18.75), ring(1.62, 18.45)],
    f = ring(1.3, 18.3);
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n;
    tri(out, 'roof', e[k], e[j], [c[0], 21.8, c[1]], rgb('9aa57a'));
    if (d < 1) continue;
    quad4(out, 'coping', w[k], w[j], e[j], e[k], DARK);
    quad4(out, 'coping', f[k], f[j], w[j], w[k], DARK);
    if (d < 2) continue;
    const F = wallFace([ring(1.34, 0)[k][0], ring(1.34, 0)[k][2]], [ring(1.34, 0)[j][0], ring(1.34, 0)[j][2]]);
    pane(out, 'glass', F, F.length / 2 - 0.13, F.length / 2 + 0.13, 16.6, 17.8, 0.03, VOID);
  }
  if (d > 1) lathe(out, 'coping', c, [[21.6, 0.1, 0.1], [21.9, 0.08, 0.08], [22.05, 0.2, 0.2], [22.3, 0.05, 0.05]], 6, DARK, turn);
}

/** Gabled portal between the front buttresses, with its orders and the steps. */
function portal(out, d) {
  const z = T + W + 2,
    F = facade([0, z], [1, 0]),
    [w, top, apex] = [2.25, 5.35, 6.3];
  if (d < 2) {
    const e = [F.P(-w, BASE, 0), F.P(w, BASE, 0), F.P(w, 4.2, 0), F.P(0, apex, 0), F.P(-w, 4.2, 0)];
    fan(out, 'grey', e, GREY);
    for (const s of [1, -1]) {
      const r = [F.P(s * w, 4.2, 0), F.P(s * w, 4.2, -2), F.P(0, apex, -2), F.P(0, apex, 0)],
        q = [F.P(s * w, BASE, 0), F.P(s * w, BASE, -2), F.P(s * w, 4.2, -2), F.P(s * w, 4.2, 0)];
      quad4(out, 'coping', ...(s > 0 ? r : r.reverse()), DARK);
      quad4(out, 'grey', ...(s > 0 ? q : q.reverse()), GREY);
    }
    if (d) lancet(out, 'glass', F, 0, 0.6, 2.4, 3.2, 1.8, 0.05, VOID, 2);
    return;
  }
  // Orders stepping back from the face, alternately grey and red. The arch curves in at the spring and
  // runs nearly straight to its point, every order at an even distance outside the innermost.
  const orders = d > 2 ? [2.1, 1.95, 1.8, 1.65, 1.5, 1.35, 1.2] : [2.1, 1.65, 1.2],
    step = 0.96 / (orders.length - 1),
    front = 0.1,
    spring = 2.6,
    turn = (57 * Math.PI) / 180,
    n = d > 2 ? 6 : 3,
    curve = (r) => {
      const e = r - 1.2,
        q = Array.from({ length: n + 1 }, (_, i) => [0.38 + (0.82 + e) * Math.cos((i * turn) / n), spring + (0.82 + e) * Math.sin((i * turn) / n)]),
        tip = [0, spring + 1.224 + e / Math.sin(turn)],
        half = [q[n][0] / 2 + 0.03, (q[n][1] + tip[1]) / 2 + 0.045];
      q.push(half);
      return [...q.map(([u, y]) => [-u, y]), tip, ...q.reverse()];
    },
    arch = (r) => [[-r, BASE], ...curve(r), [r, BASE]],
    slope = 1.18,
    rake = (u) => apex - slope * Math.abs(u),
    band = 4.95;
  // The face: gable and jambs stand a little in front of the wall under the parapet.
  const face = curve(orders[0]);
  for (let i = 0; i + 1 < face.length; i++) {
    const [a, b] = [face[i], face[i + 1]];
    quad4(out, 'grey', F.P(...a, front), F.P(...b, front), F.P(b[0], rake(b[0]), front), F.P(a[0], rake(a[0]), front), GREY);
  }
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [orders[0], w] : [-w, -orders[0]];
    quad4(out, 'grey', F.P(a, BASE, front), F.P(b, BASE, front), F.P(b, rake(b), front), F.P(a, rake(a), front), GREY);
    const wing = [F.P(s * w, 3.4, 0), F.P(s * w, band, 0), F.P(s * ((apex - band) / slope - 0.1), band, 0)];
    tri(out, 'grey', ...(s > 0 ? wing : wing.reverse()), GREY);
  }
  orders.forEach((r, k) => {
    const p = arch(r),
      q = arch(orders[k + 1] ?? r),
      [D, E] = [front - step * k, orders[k + 1] ? front - step * (k + 1) : -2],
      color = k % 2 ? DEEP : rgb('a5a098');
    for (let i = 0; i + 1 < p.length; i++) {
      quad4(out, 'grey', F.P(...p[i], E), F.P(...p[i + 1], E), F.P(...p[i + 1], D), F.P(...p[i], D), color);
      if (orders[k + 1]) quad4(out, 'grey', F.P(...q[i], E), F.P(...q[i + 1], E), F.P(...p[i + 1], E), F.P(...p[i], E), color);
    }
    if (d < 3 || k % 2 || !orders[k + 1]) return;
    for (const s of [1, -1]) {
      // Shafts with capitals in the angles, three to a side.
      const c = F.P(s * (r - 0.09), 0, E + 0.1);
      lathe(out, 'grey', [c[0], c[2]], [[0.75, 0.13, 0.13], [0.95, 0.09, 0.09], [2.3, 0.09, 0.09], [2.5, 0.15, 0.15], [2.6, 0.15, 0.15]], 6, rgb('9a958c'));
    }
  });
  // Body behind the face, and the parapet with its loops.
  for (const s of [1, -1]) {
    const q = [F.P(s * w, BASE, front), F.P(s * w, BASE, -2), F.P(s * w, top, -2), F.P(s * w, top, front)];
    quad4(out, 'grey', ...(s > 0 ? q : q.reverse()), GREY);
  }
  quad4(out, 'coping', F.P(-w, top, 0.1), F.P(w, top, 0.1), F.P(w, top, -2), F.P(-w, top, -2), DARK);
  fbox(out, 'grey', F, -w, w, band, top, -0.15, 0.02, GREY);
  for (const [a, b] of [[band - 0.05, band + 0.05], [top - 0.1, top]]) fbox(out, 'coping', F, -w - 0.03, w + 0.03, a, b, -0.15, 0.1, DARK, { bottom: true });
  // Gable: coping, back and the three pierced rounds over the arch.
  tri(out, 'grey', F.P((apex - band) / slope, band, -0.3), F.P(-(apex - band) / slope, band, -0.3), F.P(0, apex, -0.3), GREY);
  const edge = rgb('8b877e');
  for (const s of [1, -1]) {
    const p = [[w, rake(w) - 0.06], [0, apex - 0.06], [0, apex + 0.2], [w, rake(w) + 0.2]].map(([u, y]) => [s * u, y]),
      a = p.map(([u, y]) => F.P(u, y, 0.24)),
      b = p.map(([u, y]) => F.P(u, y, -0.35)),
      t = [a[3], a[2], b[2], b[3]],
      v = [a[1], a[0], F.P(s * w, rake(w) - 0.06, front), F.P(0, apex - 0.06, front)];
    quad4(out, 'coping', ...(s > 0 ? a.slice().reverse() : a), edge);
    quad4(out, 'coping', ...(s > 0 ? b : b.slice().reverse()), edge);
    quad4(out, 'coping', ...(s > 0 ? t.reverse() : t), edge);
    quad4(out, 'coping', ...(s > 0 ? v.reverse() : v), edge);
    if (d < 3) continue;
    for (const u of [0.95, 1.38, 1.81]) {
      disc(out, 'coping', F, s * (u + 0.21), (band + top) / 2, 0.12, 0.05, VOID, 8);
      lathe(out, 'stone', [s * u, z], [[top, 0.09, 0.09], [top + 0.14, 0.05, 0.05], [top + 0.24, 0.14, 0.14], [top + 0.36, 0.1, 0.1], [top + 0.45, 0.02, 0.02]], 6, rgb('cfc9bb'));
    }
  }
  if (d > 1)
    for (const [u, y] of [[0, 5.62], [-0.22, 5.24], [0.22, 5.24]]) {
      disc(out, 'coping', F, u, y, 0.15, front + 0.02, VOID, 8);
      if (d > 2) hoop(out, 'coping', F, u, y, 0.13, 0.21, front + 0.07, edge, 10);
    }
  cross(out, 0, apex + 0.12, z, 0.8, [1, 0], d, rgb('cfc9bb'));
  // Five granite steps between low white cheeks.
  const S = facade([0, z - 0.4], [1, 0]),
    steps = d > 2 ? 5 : 2;
  for (let i = 0; i < steps; i++) fbox(out, 'stone', S, -2.6, 2.6, i ? (0.72 * i) / steps : BASE, (0.72 * (i + 1)) / steps, -1, 2.4 - (1.9 * i) / steps, STONE);
  for (const s of [1, -1]) fbox(out, 'stone', S, s > 0 ? 2.6 : -3.2, s > 0 ? 3.2 : -2.6, BASE, 0.75, 0.45, 1.6, WHITE);
}

/** Cornice, the ring of tabernacles and the copper spire. */
function crown(out, d, sides) {
  const c = [0, T],
    P = 29.1,
    deck = [[-3.62, T + 3.62], [3.62, T + 3.62], [3.62, T - 3.62], [-3.62, T - 3.62]];
  extrude(out, 'coping', deck, 28.62, P, rgb('a3a998'), { bottom: true });
  // Eight-sided spire with a slight flare at the foot.
  const n = 8,
    k = 1 / Math.cos(Math.PI / 8),
    rows = d > 0 ? [[P, 2.5], [31.9, 2.3], [37.2, 1.3], [44, 0.2]] : [[P, 2.45], [44.6, 0.05]],
    ring = (r, y) => Array.from({ length: n }, (_, i) => [c[0] + r * k * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), y, c[1] - r * k * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)]);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [ring(rows[i][1], rows[i][0]), ring(rows[i + 1][1], rows[i + 1][0])];
    for (let j = 0; j < n; j++) quad4(out, 'roof', a[j], a[(j + 1) % n], b[(j + 1) % n], b[j], i ? rgb('93aa8c') : PATINA);
  }
  if (d > 0) lathe(out, 'roof', c, [[43.9, 0.34, 0.34], [44.25, 0.36, 0.36], [44.4, 0.22, 0.22], [45.1, 0.2, 0.2], [45.25, 0.02, 0.02]], d > 1 ? 8 : 4, rgb('b3b48a'), { capTop: false });
  const X = facade(c, [1, 0]);
  fbox(out, 'coping', X, -0.06, 0.06, 45, 48, -0.06, 0.06, DARK);
  if (d > 0) fbox(out, 'coping', X, -0.85, 0.85, 46.85, 47.02, -0.06, 0.06, DARK, { bottom: true });
  if (d > 2) {
    hoop(out, 'coping', X, 0, 46.93, 0.27, 0.35, 0.05, DARK, 12);
    for (const u of [-0.85, 0.85]) fbox(out, 'coping', X, u - 0.05, u + 0.05, 46.75, 47.12, -0.07, 0.07, DARK, { bottom: true });
  }
  // A square tabernacle on each corner.
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const [x, z, h] = [sx * 2.72, T + sz * 2.72, 0.66];
      const box = [[x - h, z + h], [x + h, z + h], [x + h, z - h], [x - h, z - h]];
      extrude(out, 'coping', box, P, 31.45, d > 1 ? CROWN : PIER, { top: false });
      spire(out, 'roof', [x, z], h * 1.1, 4, 32, 4.2, PATINA, { rotation: Math.PI / 4 });
      extrude(out, 'coping', box.map(([a, b]) => [x + (a - x) * 1.16, z + (b - z) * 1.16]), 31.45, 32, rgb('9aa08f'), { bottom: true });
      if (d < 1) continue;
      box.forEach((p, i) => {
        const F = wallFace(p, box[(i + 1) % 4]);
        lancet(out, 'glass', F, h, P + 0.1, 0.62, 2.1, 0.5, 0.03, VOID, d > 1 ? 3 : 1);
        if (d > 1) for (const u of [0.12, 2 * h - 0.12]) fbox(out, 'coping', F, u - 0.13, u + 0.13, P, 30.75, 0, 0.06, PIER);
      });
      if (d < 2) continue;
      for (const a of [1, -1]) for (const b of [1, -1]) pinnacle(out, x + a * h * 0.95, z + b * h * 0.95, 0.15, 32, 33.7, d);
      cross(out, x, 36, z, 0.6, [1, 0], d);
    }
  // A gabled one in the middle of each side.
  if (d > 0)
    for (const F of sides) {
      const [a, b, y] = [0.72, -0.75, 31.5];
      fbox(out, 'coping', F, -a, a, P, y, b - 0.6, 0.02, CROWN);
      lancet(out, 'glass', F, 0, P + 0.1, 0.72, 2.3, 0.55, 0.05, rgb('5a2a26'), d > 1 ? 3 : 1);
      tri(out, 'coping', F.P(-a, y, 0.02), F.P(a, y, 0.02), F.P(0, 33.6, 0.02), CROWN);
      if (d > 2) disc(out, 'coping', F, 0, 32.15, 0.13, 0.05, VOID, 6);
      for (const s of [1, -1]) {
        const q = [F.P(s * (a + 0.12), y - 0.15, 0.12), F.P(s * (a + 0.12), y - 0.15, -1.8), F.P(0, 33.8, -1.8), F.P(0, 33.8, 0.12)];
        quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), PATINA);
        if (d < 2) continue;
        fbox(out, 'coping', F, s > 0 ? a - 0.24 : -a, s > 0 ? a : 0.24 - a, P, 30.75, 0, 0.12, PIER);
        const p = F.P(s * (a + 0.1), 0, 0);
        pinnacle(out, p[0], p[2], 0.16, y, 32.9, d);
      }
      if (d > 1) {
        const p = F.P(0, 0, 0.05);
        cross(out, p[0], 33.7, p[2], 0.45, F.along, d);
      }
    }
  // Lucarnes on the diagonal faces of the spire.
  if (d > 0)
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      const q = Math.SQRT1_2,
        F = facade([sx * q * 1.75, T + sz * q * 1.75], [sz * q, -sx * q]),
        [a, y0, y1, y2] = [0.33, 35.2, 36.8, 37.45];
      fbox(out, 'roof', F, -a, a, y0, y1, -0.6, 0.05, PATINA);
      if (d > 1) lancet(out, 'glass', F, 0, y0 + 0.15, 0.4, 1.6, 0.4, 0.08, VOID, 2);
      for (const s of [1, -1]) {
        const r = [F.P(s * (a + 0.14), y1 - 0.1, 0.3), F.P(s * (a + 0.14), y1 - 0.1, -0.9), F.P(0, y2, -0.9), F.P(0, y2, 0.3)];
        quad4(out, 'roof', ...(s > 0 ? r : r.reverse()), PATINA);
      }
      tri(out, 'roof', F.P(-a, y1, 0.05), F.P(a, y1, 0.05), F.P(0, y2, 0.05), PATINA);
    }
}

/** Fronts of the aisles beside the tower. */
function fronts(out, d) {
  const F = facade([0, 0], [1, 0]);
  for (const s of [1, -1]) {
    // Corner piers with three small pinnacles.
    const lo = s > 0 ? 10.35 : -11.75;
    fbox(out, 'grey', F, lo, lo + 1.4, BASE, 10.6, -0.9, 0.5, GREY);
    if (d > 0) {
      fbox(out, 'grey', F, s > 0 ? 11.5 : -12.35, s > 0 ? 12.35 : -11.5, BASE, 9, -0.85, 0.15, GREY);
      fbox(out, 'grey', F, lo + 0.25, lo + 1.15, BASE, 9, 0, 1.05, GREY);
      if (d > 1) for (const y of [8.9, 10.5]) fbox(out, 'coping', F, lo - 0.08, lo + 1.48, y, y + 0.14, -0.98, 0.58, DARK, { bottom: true });
    }
    for (const [u, e] of d > 0 ? [[0.3, 0.15], [1.05, 0.15], [1.05, -0.6]] : [[0.7, -0.2]]) pinnacle(out, s * (10.35 + u), e, d > 0 ? 0.26 : 0.5, 10.6, 12.2, d);
    if (d < 1) continue;
    // Raking parapet, open between its bars.
    const line = (x) => 10.55 + 0.655 * (10.6 - x),
      bar = (y0, y1, x0 = 6.3, x1 = 10.4) => {
        const p = [[x0, line(x0) + y0], [x1, line(x1) + y0], [x1, line(x1) + y1], [x0, line(x0) + y1]].map(([x, y]) => [s * x, y]),
          a = p.map(([u, y]) => F.P(u, y, 0.12)),
          b = p.map(([u, y]) => F.P(u, y, -0.18)),
          t = [a[3], a[2], b[2], b[3]],
          v = [a[1], a[0], b[0], b[1]];
        quad4(out, 'coping', ...(s > 0 ? a : a.slice().reverse()), DARK);
        quad4(out, 'coping', ...(s > 0 ? b.slice().reverse() : b), DARK);
        quad4(out, 'coping', ...(s > 0 ? t : t.reverse()), DARK);
        quad4(out, 'coping', ...(s > 0 ? v : v.reverse()), DARK);
      };
    if (d === 1) bar(-0.75, 0.05);
    else {
      bar(-0.1, 0.08);
      bar(-0.95, -0.7);
      const n = d > 2 ? 8 : 5;
      for (let i = 0; i < n; i++) {
        const x = 6.55 + ((i + 0.5) * 3.75) / n;
        fbox(out, 'grey', F, s * x - 0.07, s * x + 0.07, line(x) - 0.8, line(x) - 0.05, -0.1, 0.05, GREY);
      }
    }
    // Wall between the roof and the parapet.
    const w = [[6.1, lean(6.1) - 0.3], [10.4, lean(10.4) - 0.3], [10.4, line(10.4) - 0.9], [6.1, line(6.1) - 0.9]].map(([x, y]) => F.P(s * x, y, 0.02));
    quad4(out, 'red', ...(s > 0 ? w : w.reverse()), RED);
    // Side door under a blind arch, the string at the eaves.
    const u = s * 8.05;
    if (d < 3) lancet(out, 'door', F, u, 0.3, 1.9, 3.2, 1.5, 0.06, BRONZE, d);
    else {
      opening(out, F, u, 0.3, 2.2, 3.4, { head: 'pointed', rise: 1.7, glassSlot: 'red', glass: DEEP, frameSlot: 'grey', frame: GREY, frameWidth: 0.35, frameDepth: 0.26, sill: false });
      fbox(out, 'door', F, u - 0.85, u + 0.85, 0.3, 2.3, 0, 0.1, BRONZE);
      fbox(out, 'stone', F, u - 1.5, u + 1.5, BASE, 0.3, 0, 1.1, STONE);
    }
    if (d > 1) fbox(out, 'coping', F, s > 0 ? 6.3 : -10.35, s > 0 ? 10.35 : -6.3, 9.05, 9.23, 0, 0.12, DARK, { bottom: true });
  }
}

function draw(out, d) {
  nave(out, d);
  aisles(out, d);
  transept(out, d);
  ambulatory(out, d);
  tower(out, d);
  fronts(out, d);
}

const over = ['red', 'grey', 'stone', 'roof', 'coping', 'glass', 'door'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 990 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3900 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15800 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 62000 }), { over });
