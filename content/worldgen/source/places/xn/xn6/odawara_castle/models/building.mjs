/**
 * Odawara Castle, the keep rebuilt in concrete in 1960: three white storeys with thin raised bands under
 * three tiled roofs, a two-storey bay with a broad gable in the middle of the front, two small gables on the
 * second roof, waves in the eaves of the second and third, a viewing balcony behind tall white posts, and a
 * one-storey turret along the south side with a gable at its east end, another over its wide porch, and the
 * stairs that lead up to it. All stand on battered walls of grey-brown stone.
 *
 * Frame (footprint.json): the origin is the middle of the mapped keep, +Z faces its front (about east) and +X
 * runs north along it. Y = 0 is the plaza at the foot of the walls. The mapped parts give the plans of the
 * storeys and their heights (stone 6 and 11.5 m, eaves 21, 28.5, top 38.5 m); eaves, gables, windows and the turret
 * were measured by fitting the cameras of one photograph of the front and one of the south side to them.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, bar, box, boxOn, face, flare, frame, gable, grain, irimoya, mouldings, pick, quad4, ringOf, rgb, rise, sideOf, skirt, steps, stones, storey, style, tint, topRidge, tri } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const WHITE = rgb('f1f1ee'),
  DARK = rgb('23252a'),
  RAIL = rgb('3c4043'),
  STEEL = rgb('e6e7e6'),
  STONES = [rgb('8b8782'), rgb('7f7b76'), rgb('95908a'), rgb('8a837b'), rgb('97897c'), rgb('7a7774')],
  JOINT = rgb('4b4845'),
  QUOIN = rgb('858280');
/** Grey tiles with pale, limed ribs and near-black edges and ridges. */
const st = style({
  rowSlot: 'rows',
  tile: rgb('6c6a66'),
  rib: rgb('b0ada6'),
  ridge: rgb('4d4e4f'),
  ridgeTop: rgb('6f7071'),
  edge: rgb('323335'),
  dot: rgb('4b4c4e'),
  wall: ['plaster', WHITE],
  bar: ['plaster', rgb('e9e9e5')],
  dark: ['paint', DARK],
  fish: ['paint', rgb('7fb096')],
});

const f = frame();
const W1 = [11.12, 10.12],
  W2 = [8.99, 7.7],
  W3 = [7.03, 5.87],
  TOP = 11.74, // the keep's stone base
  LOW = 5.9; // the terrace before it
const BAY = { x: 3.91, z: 11.66 };
/** The turret: its walls, and the height of its floor. */
const T = { x: [-21.74, -14.25], z: [-2.25, 16.14], y: 10 };
/** Its porch, in the middle of the south wall: from and to along z, and its head. */
const PORCH = { z: [4.92, 9.22], top: 13.62 };
const cx = (T.x[0] + T.x[1]) / 2,
  cz = (T.z[0] + T.z[1]) / 2,
  hx = (T.x[1] - T.x[0]) / 2,
  hz = (T.z[1] - T.z[0]) / 2;

/** A frame whose front looks from point a to point b of the plan. */
function toward(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { F: { P: (u, y, d = 0) => [a[0] + dz * u + dx * d, y, a[1] - dx * u + dz * d], k: 0 }, l };
}

function base(out, detail) {
  const look = { tones: STONES, joint: JOINT, quoin: QUOIN, size: 0.82, rough: 0.2 };
  stones(out, f, ringOf([-16, 17.3, -12.6, 17.2]), { ...look, y0: -3, y1: LOW, batter: 1.7, sweep: 1.1, cap: null, skip: detail > 1 ? [3] : [] }, detail);
  quad4(out, 'lawn', [-16, LOW, 17.2], [17.3, LOW, 17.2], [17.3, LOW, -12.6], [-16, LOW, -12.6], rgb('8c8f62'));
  stones(out, f, ringOf([-15, 11.5, -10.5, 10.5]), { ...look, y0: LOW - 0.3, y1: TOP, batter: 1.95, seed: 5, skip: detail > 1 ? [3] : [] }, detail);
  // Beside the turret only the top of that side stands free, over the terrace behind the turret.
  if (detail > 1) stones(out, f, ringOf([-15, -14, -10.45, T.z[0] + 0.1]), { ...look, y0: T.y - 0.1, y1: TOP, batter: 0.3, cap: null, seed: 7, skip: [0, 1, 2] }, detail);
  stones(out, f, ringOf([T.x[0] - 0.35, T.x[1] + 0.3, -10.4, T.z[1] + 0.35]), { ...look, y0: -3, y1: T.y, batter: 3.7, sweep: 1.3, seed: 9 }, detail);
}

/** The long stairs up to the turret's porch, along the mapped steps. */
function stairs(out, detail) {
  const look = ['stone', rgb('a39c92')],
    wall = tint(JOINT, 1.5),
    W = 2.3;
  const flights = [
    [[-22.3, 7.07], [-43.5, -0.7], T.y - 0.05, 3.9, 36],
    [[-43.5, -0.7], [-47.8, 7.7], 3.9, 0.3, 21],
  ];
  // The landing where they turn.
  box(out, look, f, [-46.2, -3, -3.4], [-41.2, 3.9, 1.6]);
  for (const [a, b, ya, yb, n] of flights) {
    const { F, l } = toward(a, b);
    steps(out, look, F, -W, W, 0, ya, l, yb, detail === 3 ? n : 12, detail, { foot: Math.min(3.2, yb + 3) });
    const low = -3;
    for (const s of [-1, 1]) {
      // The stone side of the ramp, its upper edge a step above the treads.
      const top = (d) => ya + 0.28 + ((yb - ya) * d) / l,
        put = (d0, d1, y00, y01, y10, y11, o, color) => {
          const q = [F.P(s * (W + o), y00, d0), F.P(s * (W + o), y01, d1), F.P(s * (W + o), y11, d1), F.P(s * (W + o), y10, d0)];
          quad4(out, 'stone', ...(s > 0 ? q.reverse() : q), color);
        };
      put(0, l, low, low, top(0), top(l), 0.4, detail === 3 ? JOINT : detail ? tint(STONES[0], 0.8) : STONES[0]);
      const e = [F.P(s * W, top(0), 0), F.P(s * (W + 0.4), top(0), 0), F.P(s * (W + 0.4), top(l), l), F.P(s * W, top(l), l)];
      quad4(out, 'stone', ...(s > 0 ? e.reverse() : e), look[1]);
      const i = [F.P(s * W, low, 0), F.P(s * W, low, l), F.P(s * W, top(l), l), F.P(s * W, top(0), 0)];
      if (detail) quad4(out, 'stone', ...(s > 0 ? i : i.reverse()), wall);
      const end = [F.P(s * W, low, l), F.P(s * (W + 0.4), low, l), F.P(s * (W + 0.4), top(l), l), F.P(s * W, top(l), l)];
      quad4(out, 'stone', ...(s > 0 ? end : end.reverse()), wall);
      if (detail === 3)
        for (let c = 0, y = -0.6; y < top(0); c++, y += 0.72) {
          const m = Math.round(l / 0.95);
          for (let k = 0; k < m; k++) {
            const [d0, d1] = [(l * (k + (grain(k, c) - 0.5) * 0.4 * (k > 0))) / m + 0.03, (l * (k + 1 + (grain(k + 1, c) - 0.5) * 0.4 * (k + 1 < m))) / m - 0.03],
              [t0, t1] = [Math.min(y + 0.67, top(d0) - 0.04), Math.min(y + 0.67, top(d1) - 0.04)];
            if (t1 - y < 0.12) continue;
            put(d0, d1, y, y, t0, t1, 0.45, tint(STONES[Math.floor(grain(k, c, 4) * STONES.length)], 0.92 + 0.16 * grain(c, k)));
          }
        }
      if (detail > 1) {
        const n2 = Math.round(l / 2);
        bar(out, 'paint', [F.P(s * (W + 0.2), top(0) + 0.9, 0), F.P(s * (W + 0.2), top(l) + 0.9, l)], 0.07, 0.07, RAIL, 0);
        if (detail === 3) {
          bar(out, 'paint', [F.P(s * (W + 0.2), top(0) + 0.45, 0), F.P(s * (W + 0.2), top(l) + 0.45, l)], 0.05, 0.05, RAIL, 0);
          for (let k = 0; k <= n2; k++) { const d = 0.05 + ((l - 0.1) * k) / n2; boxOn(out, ['paint', RAIL], F, s * (W + 0.2) - 0.035, s * (W + 0.2) + 0.035, top(d) - 0.05, top(d) + 0.95, d - 0.035, d + 0.035); }
        }
      }
    }
  }
}

const win = (u, y = 15.73, h = 1.38, w = 0.8) => ({ u, y, w, h, kind: 'bars', frame: st.wall, frameWidth: 0.05, bars: 3 });
const both = (list, h, ...ys) => ys.flatMap((y) => list.map((u) => win(u, y, h)));
const mirror = (...us) => us.flatMap((u) => [-u, u]);

function lower(out, detail) {
  const rows = [15.73, 12.98];
  storey(out, f, {
    walls: W1, y0: TOP - 0.02, y1: 19.2,
    openings: [
      both(mirror(5.31, 7.27, 9.23), 1.38, ...rows),
      both(mirror(1.2, 4.6, 8), 1.38, ...rows),
      both(mirror(1.3, 5.31, 7.27, 9.23), 1.38, ...rows),
      both(mirror(1.2, 4.6, 8), 1.38, ...rows),
    ],
  }, detail, st);
  mouldings(out, f, W1, [17.24, 15.55, 14.52, 12.78], detail, st);
  if (detail) flare(out, f, W1, TOP - 0.02, 12.72, 0.3, st.wall);
  // The bay, which hangs a little over the edge of the stone.
  const [X, Z] = [BAY.x, BAY.z];
  storey(out, f, { walls: [-X, X, 8, Z], y0: TOP + 0.35, y1: 18.7, sides: detail > 1 ? [0, 1, 3] : [0, 1, 3], openings: [both(mirror(1.14, 2.14), 1.2, 15.8, 13.2)] }, detail, st);
  mouldings(out, f, [-X, X, 8, Z], [17.24, 15.55, 14.52, 12.78], detail, st, { sides: [0, 1, 3] });
  if (detail) flare(out, f, [-X, X, 8, Z], TOP + 0.33, 12.72, 0.3, st.wall, [0, 1, 3]);
  const low = TOP + 0.33;
  quad4(out, 'plaster', [-X - 0.3, low, 10], [X + 0.3, low, 10], [X + 0.3, low, Z + 0.3], [-X - 0.3, low, Z + 0.3], rgb('8f8f8c'));
  if (detail > 1) for (const u of [-3.75, -1.9, 0, 1.9, 3.75]) boxOn(out, st.wall, sideOf(f, 0), u - 0.24, u + 0.24, low - 0.42, low, 10.3, Z + 0.24, true);

  skirt(out, f, { eave: [W1[0] + 2.41, W1[1] + 2.41], wall: W1, top: W2, yE: 18.85, yT: 21.78, lift: 0.4, sag: 0.16, under: 0.12 }, detail, st);
  // Its roof: a ridge toward the viewer, the rear end buried in the keep.
  const g = frame(0, 5.6, 0, 1);
  irimoya(out, g, { eave: [7.66, 5.5], wall: [6.06, X], yE: 18.5, yR: 22.35, gable: [6.2, 3.95], verge: 0.62, lift: 0.3, sag: 0.3, under: 0.14, sides: [0, 2, 3], only: [3], ends: { boardHeight: 0.34, pendant: 0.8 }, ridge: { high: 0.32, wide: 0.34, fish: 0 } }, detail, st);
}

function middle(out, detail) {
  const y = 21.86;
  const pair = (...us) => us.flatMap((u) => [win(u - 0.52, y, 1.37), win(u + 0.52, y, 1.37)]);
  const ends = [win(-5.65, y, 1.37), ...pair(-2, 2), win(5.65, y, 1.37)];
  storey(out, f, { walls: W2, y0: 20.6, y1: 26.1, openings: [pair(-5.86, -1.94, 1.94, 5.86), ends, pair(-5.86, -1.94, 1.94, 5.86), ends] }, detail, st);
  mouldings(out, f, W2, [24.4, 23.36, 21.8], detail, st);
  const wave = { half: 3.4, rise: 1.1 };
  skirt(out, f, { eave: [W2[0] + 2.45, W2[1] + 2.45], wall: W2, top: W3, yE: 25.8, yT: 27.62, lift: 0.4, sag: 0.12, under: 0.12, waves: { 1: wave, 3: wave } }, detail, st);
  for (const k of [0, 2]) for (const u of [-4.84, 4.84]) gable(out, sideOf(f, k), { u, half: 2.4, y0: 26.2, yR: 28.4, back: W3[1], wall: 9.0, over: 0.45, base: 25.95, boardHeight: 0.26, pendant: 0.5, sag: 0.4, flare: 0.1 }, detail, st);
}

/** Tall steel posts with a net's top wire round the balcony. */
function fence(out, detail, y, reach) {
  if (!detail) return;
  for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [W3[1] + reach, W3[0] + reach] : [W3[0] + reach, W3[1] + reach],
      n = pick(detail, 0, 4, 8, 8);
    for (let i = 0; i <= n; i++) {
      const u = -w + (2 * w * i) / n;
      boxOn(out, ['paint', STEEL], F, u - 0.05, u + 0.05, y - 0.25, y + 1.75, d, d + 0.1, true);
    }
    for (const h of detail === 3 ? [1.72, 1.2] : [1.72]) boxOn(out, ['paint', STEEL], F, -w, w, y + h - 0.025, y + h + 0.025, d + 0.02, d + 0.07, true);
  }
}

function upper(out, detail) {
  const F = 27.76; // the balcony's floor
  const long = [{ u: -4.05, y: 28.55, w: 1.75, h: 1.6, kind: 'bars', frame: st.wall, frameWidth: 0.05, bars: 7 }, { u: -0.14, y: F, w: 3.6, h: 2.38, kind: 'door' }, { u: 3.8, y: 28.55, w: 1.75, h: 1.6, kind: 'bars', frame: st.wall, frameWidth: 0.05, bars: 7 }];
  const side = [-3.5, 3.5].map((u) => ({ u, y: 28.55, w: 0.95, h: 1.45, kind: 'bars', frame: st.wall, frameWidth: 0.05, bars: 4 }));
  const ends = [side[0], { u: 0, y: F, w: 1.5, h: 2.3, kind: 'shut', leaf: ['plaster', rgb('cfd0cd')], frame: st.wall, frameWidth: 0.08 }, side[1]];
  storey(out, f, { walls: W3, y0: 26.8, y1: 32.5, openings: [long, ends, long, ends] }, detail, st);
  mouldings(out, f, W3, [31.08, 30.5], detail, st);
  balcony(out, f, { walls: W3, out: 1.15, y: F, rail: 0.95, thick: 0.28, posts: 1.5, look: ['wood', RAIL], floor: ['plaster', rgb('dcdcd8')], joists: false }, detail, st);
  fence(out, detail, F, 1.17);
  const wave = { half: 3.45, rise: 1.3 };
  irimoya(out, f, { eave: [W3[0] + 2.42, W3[1] + 2.42], wall: W3, yE: 32.15, yR: 37.55, gable: [6.05, 4.9], verge: 0.8, lift: 0.4, sag: 0.3, under: 0.12, waves: { 0: wave, 2: wave }, ends: { boardHeight: 0.42, pendant: 0.9 }, ridge: { high: 0.62, fish: 1.4 } }, detail, st);
}

/**
 * The turret along the south side: a gable at its east end, and over its porch a second one whose ridge runs
 * back to the keep, above the passage between them.
 */
function turret(out, detail) {
  const g = frame(cx, cz, 0, 0),
    o = (u) => win(u, 11.82, 1.3, 0.76),
    F = sideOf(g, 3),
    south = (z) => z - cz;
  const porch = { u: south((PORCH.z[0] + PORCH.z[1]) / 2), y: T.y, w: PORCH.z[1] - PORCH.z[0], h: PORCH.top - T.y, kind: 'door', deep: 1.1, reveal: ['wood', rgb('4a443e')] };
  storey(out, g, { walls: [hx, hz], y0: T.y - 0.02, y1: 15.1, openings: [[o(-1.02), o(0)], [], [], [porch, ...[1.7, 2.68, 11.8, 12.92].map((z) => o(south(z)))]] }, detail, st);
  mouldings(out, g, [hx, hz], [13.4, 11.55], detail, st, { sides: [0, 1, 2] });
  if (detail) flare(out, g, [hx, hz], T.y - 0.02, 11.48, 0.28, st.wall, [0, 1, 2]);
  // The south wall's bands and foot stop at the porch.
  for (const [a, b, ea, eb] of [[-hz, south(PORCH.z[0]), 1, 0], [south(PORCH.z[1]), hz, 0, 1]]) {
    if (detail) quad4(out, 'plaster', F.P(a - 0.28 * ea, T.y - 0.02, hx + 0.28), F.P(b + 0.28 * eb, T.y - 0.02, hx + 0.28), F.P(b, 11.48, hx), F.P(a, 11.48, hx), WHITE);
    if (detail > 1) for (const y of [13.4, 11.55]) boxOn(out, st.wall, F, a - 0.06 * ea, b + 0.06 * eb, y - 0.065, y + 0.065, hx, hx + 0.06, true);
    // The cut end of the foot, beside the opening.
    const u = ea ? b : a,
      e = [F.P(u, T.y - 0.02, hx - 0.02), F.P(u, T.y - 0.02, hx + 0.28), F.P(u, 11.48, hx)];
    if (detail > 1) tri(out, 'plaster', ...(ea ? e.reverse() : e), WHITE);
  }
  if (detail === 3) {
    // The porch: a beam across it, two brackets, posts and the inner doors.
    const wood = ['wood', rgb('5c544b')],
      [a, b] = [south(PORCH.z[0]), south(PORCH.z[1])];
    boxOn(out, wood, F, a, b, 12.75, 13.05, hx - 0.95, hx - 0.7, true);
    for (const u of [a + 1.45, a + 2.9]) boxOn(out, wood, F, u - 0.16, u + 0.16, 13.05, 13.45, hx - 1, hx - 0.05, true);
    for (const u of [a + 0.42, b - 1.25]) boxOn(out, wood, F, u - 0.14, u + 0.14, T.y, 12.75, hx - 0.95, hx - 0.7);
    boxOn(out, wood, F, b - 1.05, b - 0.05, T.y, 12.6, hx - 1.05, hx - 0.98);
  }
  // The main roof, its ridge along the south side; the west slope runs up under the porch's gable.
  const R = frame(cx, cz, 0, 3),
    [ex, ez, gx, gz] = [hz + 1.74, hx + 1.74, 8.45, 2.87],
    [yE, yR, sag, u] = [14.75, 17.95, 0.3, south(2.4)],
    pf = (s) => rise(s, sag),
    q = (ez - gz) / ez,
    yG = yE + (yR - yE) * pf(q);
  skirt(out, R, { eave: [ex, ez], wall: [hz, hx], top: [south(-0.22), gx, -gz, gz], yE, yT: yG, lift: 0.36, under: 0.12, prof: (t) => pf(t * q) / pf(q) }, detail, st);
  gable(out, sideOf(R, 1), { half: gz, y0: yG, yR, back: u, wall: gx, over: 0.6, prof: (t) => (pf(q + (1 - q) * t) - pf(q)) / (1 - pf(q)), base: yG - 0.5, ridge: false, flare: 0, boardHeight: 0.32, pendant: 0.7 }, detail, st);
  const m = (u + gx + 0.6) / 2;
  topRidge(out, frame(cx, cz + m, 0, 3), gx + 0.6 - m, yR, detail, st, { high: 0.4, wide: 0.36, fish: 0 });
  // The porch's gable, back to the keep.
  gable(out, F, { u, half: 4.1, y0: 15.35, yR, back: W1[0] + cx, wall: hx + 0.5, over: 0.6, base: 14.9, boardHeight: 0.4, pendant: 0.95, sag: 0.3, flare: 0.1 }, detail, st);
  // The walls of the passage between the turret and the keep, and the low eaves over them.
  const [a, b] = [T.x[1] - 0.1, -W1[0] + 0.1];
  for (const [G, s] of [[sideOf(f, 0), 1], [sideOf(f, 2), -1]]) {
    const [u0, u1] = s > 0 ? [a, b] : [-b, -a],
      d = s > 0 ? 8.2 : 2.2;
    face(out, st.wall, G, u0, u1, T.y - 0.3, 14.3, d);
    const mid = s > 0 ? 3 : -3,
      p = (u, y, z) => G.P(u, y, z),
      e = d + 1;
    quad4(out, 'tile', p(u0, 14.35, e), p(u1, 14.35, e), p(u1, 16.6, mid), p(u0, 16.6, mid), st.mean);
    if (detail) {
      quad4(out, 'tile', p(u0, 14.12, e), p(u1, 14.12, e), p(u1, 14.35, e), p(u0, 14.35, e), st.edge);
      quad4(out, 'plaster', p(u0, 13.95, e - 0.08), p(u1, 13.95, e - 0.08), p(u1, 14.14, e - 0.08), p(u0, 14.14, e - 0.08), WHITE);
      quad4(out, 'plaster', p(u0, 14.25, d), p(u1, 14.25, d), p(u1, 13.95, e - 0.08), p(u0, 13.95, e - 0.08), rgb('d4d4d0'));
    }
    if (detail > 1) for (let i = 0; i < 6; i++) { const u = u0 + 0.3 + i * 0.5; quad4(out, 'tile', p(u - 0.11, 14.4, e), p(u + 0.11, 14.4, e), p(u + 0.11, 16.65, mid), p(u - 0.11, 16.65, mid), st.rib); }
  }
}

function build(out, detail) {
  base(out, detail);
  stairs(out, detail);
  lower(out, detail);
  middle(out, detail);
  upper(out, detail);
  turret(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['rows'] }), { over: ['stone', 'lawn', 'plaster', 'wood', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
