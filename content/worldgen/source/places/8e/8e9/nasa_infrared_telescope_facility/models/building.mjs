/**
 * NASA's Infrared Telescope Facility on Maunakea, Hawaii (1979): a faceted dome of bare aluminium, 20 m across, on a
 * low white building with rounded corners. Two ribs run right over the dome; between them, on the side of the slit,
 * the closed shutter steps down in overlapping leaves, with ladders beside it and fenced platforms at the crown.
 *
 * Frame (footprint.json): origin on the axis of the mapped dome, +X east and +Z south along the mapped walls; Y = 0 is
 * the levelled ground. The dome is drawn with its slit toward the south-east, as in two of the photographs, in a frame
 * of its own turned by TURN. Heights are scaled from photographs by the mapped width of the building.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, arc, bar, ladder, line, offset, pane, pick, placed, plank, polar, rail, range, revolve } from './dome.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85 },
  silver: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.6 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('eceae4'),
  EDGE = rgb('f2f1ec'),
  SEAM = rgb('cfccc4'),
  ROOF = rgb('c9cbca'),
  SILVER = rgb('c9ced3'),
  SILVER2 = rgb('bcc3c9'),
  BAND = rgb('d3d7da'),
  STEEL = rgb('a9adb0'),
  LEAF = rgb('b2b8bc'),
  JOINT = rgb('565d63'),
  SHADE = rgb('4b5055'),
  DOOR = rgb('3c5468'),
  SIGN = rgb('f7f7f4'),
  BROWN = rgb('8a6a4c'),
  CONCRETE = rgb('a49c90');

const TOP = 4.7, // the flat roof
  R = 10.15,
  MID = TOP + 2.55, // height of the dome's centre
  GORES = 24,
  TURN = 38.7 * RAD; // the slit, from south toward east

/** The plan of the building: a rectangle with rounded corners, `d` metres outside its walls. */
const [CX, CZ, HX, HZ, ROUND] = [0.65, 1, 17.35, 16.15, 2.7];
function plan(detail, d = 0) {
  const k = pick(detail, 1, 3, 6, 10);
  return [[1, 1, 0], [1, -1, 90], [-1, -1, 180], [-1, 1, 270]].flatMap(([s, t, a]) =>
    range(k + 1).map((i) => {
      const e = (a + (90 * i) / k) * RAD;
      return [CX + s * (HX - ROUND) + (ROUND + d) * Math.sin(e), CZ + t * (HZ - ROUND) + (ROUND + d) * Math.cos(e)];
    }),
  );
}
const WEST = CX - HX,
  EAST = CX + HX,
  SOUTH = CZ + HZ,
  NORTH = CZ - HZ;

function base(out, detail) {
  extrude(out, 'concrete', plan(detail, -0.06), -3, 0.3, CONCRETE, { top: false });
  extrude(out, 'wall', plan(detail), detail > 1 ? 0.12 : -0.2, TOP, WHITE, { topSlot: 'roof', topColor: ROOF });
  if (detail < 1) return;
  extrude(out, 'wall', plan(detail, 0.1), TOP - 0.32, TOP + 0.08, EDGE, { topSlot: 'roof', topColor: ROOF });
  const [E, S, W, N] = [facade([EAST, CZ], [0, -1]), facade([CX, SOUTH], [1, 0]), facade([WEST, CZ], [0, 1]), facade([CX, NORTH], [-1, 0])];
  // East: the sliding door on its beam, the blue door, two hoods.
  pane(out, 'wall', E, -7.6, -1, 0.15, 3.7, 0.1, EDGE);
  pane(out, 'dark', E, 5, 6.1, 0.15, 2.35, 0.06, DOOR);
  for (const u of [11.1, 13.1]) {
    const P = E.P;
    quad4(out, 'wall', P(u, 2, 1), P(u + 1.55, 2, 1), P(u + 1.55, 4, 0.02), P(u, 4, 0.02), EDGE);
    quad4(out, 'wall', P(u + 1.55, 1.97, 1), P(u, 1.97, 1), P(u, 3.93, 0), P(u + 1.55, 3.93, 0), SHADE);
    for (const v of [u, u + 1.55]) tri(out, 'wall', P(v, 2, 0), P(v, 2, 1), P(v, 4, 0), EDGE);
  }
  // West: the entrance with the sign, up a ramp, beside a brown retaining wall.
  pane(out, 'dark', W, -9.1, -6.3, 0.8, 3.15, 0.05, BROWN);
  pane(out, 'dark', W, -8.8, -6.6, 0.8, 2.95, 0.09, DOOR);
  pane(out, 'wall', W, -6.05, -4.35, 1.9, 3.3, 0.12, SIGN);
  const F = facade([WEST, CZ], [0, 1]);
  fbox(out, 'concrete', F, -9.6, -3.6, -2, 0.8, 0, 2.6, CONCRETE);
  quad4(out, 'concrete', F.P(-9.6, 0.8, 2.6), F.P(-9.6, -0.05, 9), F.P(-3.6, -0.05, 9), F.P(-3.6, 0.8, 2.6), CONCRETE);
  for (const u of [-9.6, -3.6]) quad4(out, 'concrete', F.P(u, -2, 2.6), F.P(u, -2, 9), F.P(u, -0.05, 9), F.P(u, 0.8, 2.6), CONCRETE);
  quad4(out, 'wall', F.P(-1.9, -2, 0), F.P(-1.9, -2, 7), F.P(-1.9, 2.4, 7), F.P(-1.9, 4.2, 0), BROWN);
  quad4(out, 'wall', F.P(-1.55, -2, 7), F.P(-1.55, -2, 0), F.P(-1.55, 4.2, 0), F.P(-1.55, 2.4, 7), BROWN);
  quad4(out, 'wall', F.P(-1.9, -2, 7), F.P(-1.55, -2, 7), F.P(-1.55, 2.4, 7), F.P(-1.9, 2.4, 7), BROWN);
  quad4(out, 'wall', F.P(-1.9, 2.4, 7), F.P(-1.55, 2.4, 7), F.P(-1.55, 4.2, 0), F.P(-1.9, 4.2, 0), BROWN);
  // North: a door and a loading door, estimated.
  pane(out, 'dark', N, -9, -7.9, 0.15, 2.3, 0.05, DOOR);
  pane(out, 'wall', N, 3, 6.4, 0.15, 3.5, 0.08, SEAM);
  // On the roof: a stair box by the dome, a small vent, the mast at the south-east corner.
  abox(out, 'wall', [3.1, TOP, -14.9], [5.1, TOP + 2.4, -12.2], EDGE);
  abox(out, 'wall', [-6.6, TOP, 14.2], [-5.4, TOP + 0.45, 15], EDGE);
  bar(out, 'dark', [EAST - 1.7, 2.9, SOUTH - 0.45], [EAST - 1.7, TOP + 3.6, SOUTH - 0.45], detail > 1 ? 0.05 : 0.08, STEEL, 4);
  bar(out, 'wall', [WEST + 0.8, 0, SOUTH - 0.4], [WEST + 0.8, 3.5, SOUTH - 0.4], 0.24, WHITE, detail > 1 ? 8 : 5);
  if (detail < 2) return;
  // Seams in the sheeting, frames, louvres and rails.
  const seams = (G, u0, u1, step, skip = []) => {
    for (let u = u0; u <= u1 + 0.01; u += step) if (!skip.some(([a, b]) => u > a - 0.1 && u < b + 0.1)) pane(out, 'wall', G, u - 0.02, u + 0.02, 0.35, TOP - 0.35, 0.012, SEAM);
  };
  const step = detail > 2 ? 0.9 : 2.7;
  seams(S, -14.4, 14.4, step);
  seams(N, -14.4, 14.4, step, [[-9, -7.9], [3, 6.4]]);
  seams(E, -13.2, 13.2, step, [[-7.6, -1], [5, 6.1], [11.1, 14.7]]);
  seams(W, -13.2, 13.2, step, [[-9.1, -4.35], [-1.9, -1.55]]);
  fbox(out, 'wall', E, -8, 4.9, 3.75, 4.05, 0, 0.45, EDGE, { bottom: true });
  fbox(out, 'dark', E, -0.95, -0.7, 0.1, 3.75, 0, 0.16, STEEL);
  fbox(out, 'wall', E, 6.5, 6.7, 0.6, 4.3, 0, 0.12, STEEL);
  fbox(out, 'wall', E, -1, 6.7, 4.2, 4.3, 0, 0.12, STEEL, { bottom: true });
  pane(out, 'dark', E, 8.9, 9.6, 2.9, 3.6, 0.04, SHADE);
  const louvre = (G, u, y, w, h) => {
    pane(out, 'dark', G, u - w / 2, u + w / 2, y, y + h, 0.03, SHADE);
    const n = detail > 2 ? 5 : 3;
    for (const i of range(n)) fbox(out, 'wall', G, u - w / 2, u + w / 2, y + (h * i) / n, y + (h * (i + 0.45)) / n, 0.02, 0.08, WHITE, { bottom: true });
  };
  louvre(E, -12.7, 0.55, 0.95, 0.8);
  louvre(S, 13.6, 2.4, 0.75, 0.5);
  pane(out, 'dark', S, -12.3, -11.5, 0.5, 1.35, 0.04, SHADE);
  for (const u of [-8.8, 6.8]) fbox(out, 'dark', S, u, u + 0.28, 0.55, 0.75, 0, 0.12, STEEL, { bottom: true });
  pane(out, 'concrete', S, -14.5, 6.6, -0.3, 0.42, 0.03, CONCRETE);
  // Railings of the ramp, the frame round the entrance, a fence beside the stair box.
  const r = detail > 2 ? 0.035 : 0.05;
  for (const u of [-9.4, -3.8]) rail(out, 'wall', [F.P(u, 0.8, 0.3), F.P(u, 0.8, 2.6), F.P(u, 0.38, 5.8), F.P(u, -0.05, 9)], EDGE, { r, rails: [1, 0.5] });
  rail(out, 'wall', [F.P(-5.9, 0.8, 0.3), F.P(-5.9, 0.8, 2.5), F.P(-3.8, 0.8, 2.5)], EDGE, { r, rails: [1, 0.5] });
  fbox(out, 'dark', W, -9.1, -6.3, 2.95, 3.15, 0, 0.14, BROWN, { bottom: true });
  if (detail > 2) {
    fbox(out, 'dark', W, -7.75, -7.65, 0.8, 2.95, 0.05, 0.13, BROWN);
    for (const [y, a, b] of [[2.95, -5.7, -4.7], [2.6, -5.85, -4.5], [2.3, -5.6, -4.8]]) pane(out, 'dark', W, a, b, y, y + 0.14, 0.13, SHADE);
  }
  rail(out, 'dark', [[5.2, TOP, -12.3], [7, TOP, -12.3], [7, TOP, -10.4]], STEEL, { r, rails: [1, 0.5] });
  bar(out, 'dark', [-15, TOP, -3.8], [-15, TOP + 2.7, -3.8], 0.045, STEEL, 4);
  bar(out, 'dark', [-15, TOP + 2.6, -4.3], [-15, TOP + 2.6, -3.3], 0.045, STEEL, 4);
  // The cable on short stands along the roof's edge.
  const edge = plan(detail, -0.5);
  edge.forEach(([x, z], i) => {
    const [X, Z] = edge[(i + 1) % edge.length],
      k = Math.max(1, Math.round(Math.hypot(X - x, Z - z) / 2.7));
    if (detail > 2) bar(out, 'dark', [x, TOP + 0.4, z], [X, TOP + 0.4, Z], 0.02, STEEL, 3);
    if (k > 1) for (const j of range(k)) bar(out, 'dark', [x + ((X - x) * j) / k, TOP, z + ((Z - z) * j) / k], [x + ((X - x) * j) / k, TOP + 0.42, z + ((Z - z) * j) / k], 0.025, STEEL, 3);
  });
}

function dome(out, detail) {
  const rows = pick(detail, 5, 8, 14, 20),
    n = pick(detail, 12, GORES, GORES, GORES),
    foot = -Math.asin(1 / R);
  revolve(out, 'silver', detail > 0 ? [[TOP - 0.1, 11.15], [TOP + 0.14, 11.15], [TOP + 0.14, 11.02], [TOP + 0.95, 11.02], [TOP + 1.45, 10.2]] : [[TOP - 0.1, 11.1], [TOP + 0.95, 11.05], [TOP + 1.45, 10.1]], n, BAND);
  if (detail > 0) revolve(out, 'dark', [[TOP + 1.45, 10.2], [TOP + 1.62, 9.98]], n, JOINT);
  const at = (e, r = R) => [MID + r * Math.sin(e), r * Math.cos(e)];
  const profile = range(rows + 1).map((i) => {
    const e = foot + ((Math.PI / 2 - foot) * i) / rows;
    return i === rows ? [MID + R, 0] : at(e);
  });
  // Every second sheet a shade apart, as the bare metal weathers.
  for (const i of range(n)) revolve(out, 'silver', profile, 1, i % 2 ? SILVER : SILVER2, { a0: (i / n) * 2 * Math.PI, a1: ((i + 1) / n) * 2 * Math.PI });
  if (detail < 2) return;
  const r = detail > 2 ? 0.03 : 0.045;
  for (const i of range(GORES)) {
    const a = (i / GORES) * 2 * Math.PI;
    line(out, 'silver', profile.slice(0, -2).map(([y, q]) => polar(a, y, q + 0.015)), r, BAND, 3);
    const [y, q] = at(8 * RAD);
    bar(out, 'silver', polar(a, y, q + 0.01), polar(a + (2 * Math.PI) / GORES, y, q + 0.01), r, BAND, 3);
    if (detail > 2) for (const e of [28, 52]) {
      const [Y, Q] = at(e * RAD);
      bar(out, 'silver', polar(a, Y, Q + 0.005), polar(a + (2 * Math.PI) / GORES, Y, Q + 0.005), 0.02, BAND, 3);
    }
  }
  for (const a of [25.5, 69.5, 114.5, -25.5, -69.5, -114.5]) {
    const F = facade(polar(a * RAD, 0, 10.02).filter((_, i) => i !== 1), [Math.cos(a * RAD), -Math.sin(a * RAD)]);
    fbox(out, 'dark', F, -0.2, 0.2, MID - 0.75, MID - 0.35, 0, 0.17, SHADE);
  }
}

const HALF = 3.2; // half the width of the slit
/** The ribs right over the dome, the leaves of the shutter between them, ladders, platforms and fences. */
function slit(out, detail) {
  const n = pick(detail, 9, 14, 26, 40),
    over = arc(0, MID, R + 0.42, -6 * RAD, 186 * RAD, n);
  for (const s of [-1, 1]) plank(out, 'silver', over, Math.min(s * HALF, s * (HALF + 0.3)), Math.max(s * HALF, s * (HALF + 0.3)), BAND, { inner: offset(over, -1.05) });
  // The back between the ribs is closed by a sheet just above the dome.
  const back = arc(0, MID, R + 0.2, 112 * RAD, 186 * RAD, Math.ceil(n * 0.4));
  plank(out, 'silver', back, -HALF, HALF, LEAF, { inner: offset(back, -0.9) });
  const leaf = (path, x, color, depth) => plank(out, 'silver', path, -x, x, color, { inner: offset(path, -depth) });
  leaf(arc(0, MID, R + 0.75, 46 * RAD, 113 * RAD, pick(detail, 4, 7, 12, 18)), HALF - 0.1, LEAF, 1.5);
  leaf(arc(0, MID, R + 0.55, 24 * RAD, 48 * RAD, pick(detail, 2, 3, 4, 6)), HALF - 0.05, SILVER, 1.5);
  // The foot leaf stands upright and ends just above the base ring.
  abox(out, 'silver', [-HALF, MID - 0.85, 8.4], [HALF, MID + 2.15, R + 0.75], SILVER);
  // Two overhanging lips that step out from the curve.
  const lips = [[[7.45, 7.45], [10.3, 5.2], [9.8, 4.5], [6.7, 5.7]], [[8.75, 5], [11.35, 2.75], [10.85, 2.1], [8, 3.3]]];
  for (const lip of lips) {
    const P = ([z, y], x) => [x, MID + y, z],
      [a, b, c, d] = lip,
      x = HALF + 0.12;
    quad4(out, 'silver', P(b, -x), P(b, x), P(a, x), P(a, -x), SILVER2);
    quad4(out, detail > 1 ? 'dark' : 'silver', P(c, -x), P(c, x), P(b, x), P(b, -x), STEEL);
    quad4(out, 'silver', P(d, -x), P(d, x), P(c, x), P(c, -x), SHADE);
    for (const s of [-1, 1]) {
      const q = lip.map((p) => P(p, s * x));
      quad4(out, 'silver', ...(s > 0 ? [q[3], q[2], q[1], q[0]] : q), BAND);
    }
    if (detail > 1) {
      // The open frame on the face of the lip, with a motor.
      const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
        face = (t, lift) => {
          const [z, y] = m(b, a, t);
          return [z + lift * 0.61, y + lift * 0.79];
        };
      const w = detail > 2 ? 0.045 : 0.07;
      for (const t of [0.03, 0.34, 0.92]) bar(out, 'silver', P(face(t, 0.1), -x), P(face(t, 0.1), x), w, BAND, 4);
      for (const s of [-1, 1]) line(out, 'silver', [0, 0.5, 1].map((t) => P(face(t, 0.1), s * (x - 0.05))), w, BAND, 4);
      const p = face(0.62, 0),
        q = face(0.36, 0),
        top = face(0.62, 0.45),
        end = face(0.36, 0.45),
        [u, v] = [-2.4, -1.1];
      quad4(out, 'dark', P(end, u), P(end, v), P(top, v), P(top, u), SHADE);
      quad4(out, 'dark', P(q, u), P(q, v), P(end, v), P(end, u), SHADE);
      quad4(out, 'dark', P(top, u), P(top, v), P(p, v), P(p, u), SHADE);
      quad4(out, 'dark', P(q, v), P(p, v), P(top, v), P(end, v), SHADE);
      quad4(out, 'dark', P(p, u), P(q, u), P(end, u), P(top, u), SHADE);
      if (detail > 2)
        for (const i of range(9)) {
          const k = -x + (2 * x * i) / 9,
            K = k + (2 * x) / 9;
          bar(out, 'silver', P(face(0.03, 0.1), k), P(face(0.0, -0.35), (k + K) / 2), 0.03, BAND, 3);
          bar(out, 'silver', P(face(0.0, -0.35), (k + K) / 2), P(face(0.03, 0.1), K), 0.03, BAND, 3);
        }
    }
  }
  if (detail < 1) return;
  // Platforms on both flanks of the crown, their fences running on down the ribs.
  const y = MID + 9.05,
    thin = pick(detail, 0, 0.07, 0.05, 0.035);
  for (const s of [-1, 1]) {
    const [x0, x1] = [Math.min(s * 3.4, s * 5.1), Math.max(s * 3.4, s * 5.1)];
    abox(out, 'silver', [x0, y - 0.18, -3.4], [x1, y, 3.4], STEEL);
    const posts = detail > 1 ? [-3.3, -1.65, 0, 1.65, 3.3] : [-3.3, 3.3];
    rail(out, 'silver', [[s * 3.5, y, -3.3], ...posts.map((z) => [s * 5, y, z]), [s * 3.5, y, 3.3]], BAND, { height: 1.95, r: thin, rails: detail > 1 ? [1, 0.66, 0.33] : [1], sides: 3 });
    if (detail < 2) continue;
    for (const f of [1, -1]) {
      const run = arc(0, MID, R + 0.42, 58 * RAD, 82 * RAD, 4).map(([z, h]) => [s * 3.35, h, f * z]);
      rail(out, 'silver', run, BAND, { height: 0.95, r: thin, rails: [1, 0.5], sides: 3 });
      const climb = arc(0, MID, R + 0.25, -6 * RAD, 64 * RAD, detail > 2 ? 18 : 10).map(([z, h]) => [s * 3.85, h, f * z]);
      ladder(out, 'silver', climb, STEEL, { width: 0.42, r: thin, step: detail > 2 ? 0.36 : 0.8, sides: 3 });
    }
  }
  if (detail < 2) return;
  rail(out, 'silver', range(6).map((i) => [-3 + 1.2 * i, MID + R + 0.72, 0.8]), BAND, { height: 0.55, r: thin, rails: [1], sides: 3 });
  for (const v of [1.3, -0.65]) bar(out, 'silver', [-HALF, MID + v, R + 0.77], [HALF, MID + v, R + 0.77], 0.04, BAND, 4);
}

function build(out, detail) {
  base(out, detail);
  const turned = placed(out, { turn: TURN });
  dome(turned, detail);
  slit(turned, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'wall', 'silver', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
