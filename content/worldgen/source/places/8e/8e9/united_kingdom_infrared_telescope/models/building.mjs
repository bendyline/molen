/**
 * The United Kingdom Infrared Telescope on Maunakea, Hawaii (1979): a ribbed aluminium dome 19 m across on a round
 * white building, sixteen ventilation openings like hooded boxes round its lower half, a shutter raised over the
 * crown, and a flat-roofed wing that runs away to the east.
 *
 * Frame (footprint.json): origin on the axis of the mapped dome, +X east and +Z south; Y = 0 is the ground at the west
 * foot of the round building, where the photographs were taken. The dome is drawn as in the daylight photograph, its
 * slit toward the east, in a frame of its own turned by TURN. Heights are worked out from that photograph's angles,
 * with the mapped size of the dome for scale.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, arc, bar, line, offset, pane, pick, placed, plank, polar, rail, range, revolve, wall } from './dome.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  silver: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.55 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('ecebe7'),
  FASCIA = rgb('f3f2ee'),
  ROOF = rgb('c4c6c5'),
  SILVER = rgb('bcc2c6'),
  SILVER2 = rgb('b0b7bc'),
  BRIGHT = rgb('d7dadc'),
  PANEL = rgb('a3aaac'),
  RIB = rgb('7f878c'),
  JOINT = rgb('4b5156'),
  GLASS = rgb('5f6f72'),
  DOOR = rgb('46617a'),
  SHADE = rgb('54595d'),
  STEEL = rgb('9ba1a5'),
  CONCRETE = rgb('b5b0a6');

const DRUM = 9.4,
  EAVE = 8.05, // foot of the turning dome
  RING = 8.7,
  R = 9.5,
  MID = 10, // height of the dome's centre
  GORES = 24,
  TURN = 102 * RAD; // the slit, from south toward east
const at = (y) => Math.sqrt(Math.max(0, R * R - (y - MID) * (y - MID)));
/** Azimuth on the round building for an angle seen from the photograph's side (bearing 230 degrees), + to the right. */
const seen = (deg) => (180 - 230 + deg) * RAD;

const [WEST, EAST, NORTH, SOUTH, TOP] = [-6.3, 23.7, -12.1, -1.1, 7.15];

function drum(out, detail) {
  const n = pick(detail, 14, 28, 48, 72);
  revolve(out, 'concrete', [[-3, DRUM + 0.08], [0.12, DRUM + 0.08], [0.12, DRUM]], n, CONCRETE);
  revolve(out, 'wall', [[0.1, DRUM], [EAVE, DRUM]], n, WHITE);
  if (detail < 1) return;
  // The double door under its arched hood.
  const D = wall(seen(17.8), DRUM);
  pane(out, 'dark', D, -0.85, 0.85, 0.05, 2.15, 0.09, DOOR);
  const k = pick(detail, 0, 4, 8, 12),
    hood = range(k + 1).map((i) => {
      const e = Math.PI * (0.16 + (0.68 * i) / k);
      return [-1.55 * Math.cos(e) * 1.1, 1.95 + 0.5 * Math.sin(e)];
    });
  for (const i of range(k)) {
    const [[u, y], [v, z]] = [hood[i], hood[i + 1]];
    quad4(out, 'wall', D.P(u, y, 1.1), D.P(v, z, 1.1), D.P(v, z, -0.2), D.P(u, y, -0.2), FASCIA);
    quad4(out, 'wall', D.P(v, z - 0.09, 1.1), D.P(u, y - 0.09, 1.1), D.P(u, y - 0.09, -0.2), D.P(v, z - 0.09, -0.2), ROOF);
    quad4(out, 'wall', D.P(u, y - 0.09, 1.1), D.P(v, z - 0.09, 1.1), D.P(v, z, 1.1), D.P(u, y, 1.1), FASCIA);
  }
  // Two windows, a ventilator, the low wall beside the door.
  for (const [deg, w, y0, y1] of [[-27.7, 1.15, 0.85, 1.85], [-43.8, 0.95, 0.8, 1.75]]) pane(out, 'dark', wall(seen(deg), DRUM), -w / 2, w / 2, y0, y1, 0.07, GLASS);
  fbox(out, 'silver', wall(seen(0.5), DRUM), -0.62, 0.62, 1.5, 2.5, -0.1, 0.42, PANEL, { bottom: true });
  const [p, q] = [polar(seen(27), 0, DRUM + 0.6), polar(seen(62), 0, DRUM + 5.2)],
    W = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]),
    L = Math.hypot(q[0] - p[0], q[2] - p[2]);
  fbox(out, 'wall', W, 0, L, -2, 0.85, -0.35, 0, WHITE);
  if (detail < 2) return;
  fbox(out, 'dark', D, -0.03, 0.03, 0.05, 2.15, 0.09, 0.13, SHADE);
  for (const u of [-0.92, 0.85]) fbox(out, 'wall', D, u, u + 0.07, 0.05, 2.2, 0, 0.14, STEEL);
  for (const [deg, w, y0, y1] of [[-27.7, 1.15, 0.85, 1.85], [-43.8, 0.95, 0.8, 1.75]]) {
    const F = wall(seen(deg), DRUM);
    fbox(out, 'wall', F, -w / 2 - 0.08, w / 2 + 0.08, y0 - 0.1, y0, 0, 0.16, FASCIA, { bottom: true });
    fbox(out, 'wall', F, -w / 2 - 0.08, w / 2 + 0.08, y1, y1 + 0.07, 0, 0.12, FASCIA, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'wall', F, (s * w) / 2 - 0.04, (s * w) / 2 + 0.04, y0, y1, 0, 0.12, FASCIA);
  }
  const pipe = polar(seen(-38.5), 0, DRUM + 0.07);
  bar(out, 'dark', pipe, [pipe[0], EAVE - 0.3, pipe[2]], 0.035, STEEL, 4);
}

/** The wing: one flat roof with a broad edge over plain white walls. */
function wing(out, detail) {
  abox(out, 'concrete', [WEST + 0.05, -3, NORTH + 0.05], [EAST - 0.05, 0.15, SOUTH - 0.05], CONCRETE, { bottom: false });
  abox(out, 'wall', [WEST, 0.1, NORTH], [EAST, TOP - 0.3, SOUTH], WHITE, { bottom: false });
  abox(out, 'wall', [WEST - 0.7, TOP - 0.32, NORTH - 0.7], [EAST + 0.7, TOP, SOUTH + 0.7], FASCIA);
  // The broad roof itself, just inside its edge.
  const lid = (y, d) => quad4(out, 'roof', [WEST - d, y, SOUTH + d], [EAST + d, y, SOUTH + d], [EAST + d, y, NORTH - d], [WEST - d, y, NORTH - d], ROOF);
  lid(TOP + 0.02, 0.5);
  if (detail < 1) return;
  const [E, S, W, N] = [facade([EAST, 0], [0, -1]), facade([0, SOUTH], [1, 0]), facade([WEST, 0], [0, 1]), facade([0, NORTH], [-1, 0])];
  const window = (F, u, y, w, h) => {
    pane(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, 0.05, GLASS);
    if (detail < 2) return;
    fbox(out, 'wall', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.12, y, 0, 0.16, FASCIA, { bottom: true });
    for (const v of detail > 2 ? [-w / 2, 0, w / 2] : [-w / 2, w / 2]) fbox(out, 'wall', F, u + v - 0.04, u + v + 0.04, y, y + h, 0, 0.11, FASCIA);
    fbox(out, 'wall', F, u - w / 2 - 0.04, u + w / 2 + 0.04, y + h, y + h + 0.07, 0, 0.11, FASCIA, { bottom: true });
  };
  for (const x of [20.9, 12.8, 4.6]) window(N, -x, 4.8, 1.7, 1.2);
  for (const x of [22.4, 18.4, 14.4]) window(S, x, 5.1, 1.25, 1.3);
  for (const z of [-8.75, -7.8]) window(W, z, 6, 0.45, 0.45);
  const door = (F, u, w, h, color) => {
    pane(out, 'dark', F, u - w / 2, u + w / 2, 0.12, h, 0.06, color);
    if (detail > 1) for (const v of [-w / 2 - 0.08, w / 2]) fbox(out, 'wall', F, u + v, u + v + 0.08, 0.1, h + 0.08, 0, 0.12, STEEL);
  };
  door(S, 20.4, 1.1, 2.2, DOOR);
  door(N, 0.5, 1.1, 2.2, DOOR);
  door(E, 6.6, 3.2, 3.3, PANEL);
  if (detail < 2) return;
  const r = detail > 2 ? 0.03 : 0.045;
  rail(out, 'dark', [[1, TOP, -11.9], [5, TOP, -11.9], [9, TOP, -11.9], [13, TOP, -11.9], [17, TOP, -11.9]], STEEL, { height: 0.9, r, rails: [1, 0.5], sides: 3 });
  abox(out, 'wall', [18.5, TOP, -8], [20, TOP + 0.8, -6.6], FASCIA);
  bar(out, 'dark', [22.6, TOP, -11.4], [22.6, TOP + 2.2, -11.4], 0.04, STEEL, 4);
}

/** The ventilation openings: two at the back, seven down each side; angles from the slit. */
const VENTS = [172.5, -172.5, ...[142.5, 127.5, 112.5, 97.5, 82.5, 67.5, 52.5].flatMap((a) => [a, -a])];
function vents(out, detail) {
  const [y0, y1, r, w] = [10.5, 13.3, 9.82, 1.07];
  for (const deg of VENTS) {
    const F = wall(deg * RAD, r),
      d1 = at(y1) - r - 0.1;
    if (detail < 1) {
      const mid = at(11.4) - r - 0.05;
      quad4(out, 'silver', F.P(-w, 12.4, 0), F.P(w, 12.4, 0), F.P(w, y1, 0), F.P(-w, y1, 0), BRIGHT);
      quad4(out, 'dark', F.P(-w, y0, 0), F.P(w, y0, 0), F.P(w, 12.4, 0), F.P(-w, 12.4, 0), PANEL);
      quad4(out, 'silver', F.P(-w, y1, 0), F.P(w, y1, 0), F.P(w, y1, d1), F.P(-w, y1, d1), BRIGHT);
      for (const s of [-1, 1]) {
        const q = [F.P(s * w, y0, mid), F.P(s * w, y0, 0), F.P(s * w, y1, 0), F.P(s * w, y1, d1)];
        quad4(out, 'silver', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), SILVER2);
      }
      continue;
    }
    fbox(out, 'silver', F, -w, w, 12.42, y1, d1, 0.1, BRIGHT, { bottom: true });
    pane(out, 'dark', F, -w + 0.12, w - 0.12, y0 + 0.1, 12.42, -0.02, PANEL);
    fbox(out, 'silver', F, -w, w, y0 - 0.06, y0 + 0.1, -0.5, 0.08, BRIGHT, { bottom: true });
    for (const s of [-1, 1]) {
      const plate = [[8.95, at(8.95) - r - 0.06], [y0 - 0.1, 0.04], [y1, 0.04], [y1, d1], [MID, at(MID) - r - 0.06]];
      for (const u of [s * w, s * (w - 0.1)]) {
        const q = plate.map(([y, d]) => F.P(u, y, d));
        fan(out, 'silver', u * s === w ? (s > 0 ? q.reverse() : q) : s > 0 ? q : q.reverse(), u * s === w ? SILVER2 : RIB);
      }
      const [a, b, c] = plate,
        [u0, u1] = [Math.min(s * w, s * (w - 0.1)), Math.max(s * w, s * (w - 0.1))];
      for (const [p, q] of [[a, b], [b, c]]) quad4(out, 'silver', F.P(u0, p[0], p[1]), F.P(u1, p[0], p[1]), F.P(u1, q[0], q[1]), F.P(u0, q[0], q[1]), SILVER);
    }
    if (detail > 1) for (const k of range(detail > 2 ? 8 : 3)) {
      const y = y0 + 0.1 + ((12.42 - y0 - 0.1) * (k + 1)) / (detail > 2 ? 9 : 4);
      fbox(out, 'dark', F, -w + 0.12, w - 0.12, y - 0.015, y + 0.015, -0.03, 0.005, RIB, { bottom: true });
    }
  }
}

function dome(out, detail) {
  const n = pick(detail, 12, GORES, GORES * 2, GORES * 2),
    rows = pick(detail, 5, 7, 12, 18),
    foot = -Math.asin((MID - RING) / R),
    half = Math.PI / GORES;
  if (detail > 0) revolve(out, 'dark', [[EAVE - 0.12, DRUM + 0.02], [EAVE - 0.12, DRUM + 0.1], [EAVE + 0.04, DRUM + 0.1]], n, JOINT, { a0: half, a1: half + 2 * Math.PI });
  revolve(out, 'silver', [[EAVE, DRUM], [EAVE, 9.62], [RING, 9.62], [RING, at(RING)]], n, BRIGHT, { a0: half, a1: half + 2 * Math.PI });
  const profile = range(rows + 1).map((i) => {
    const e = foot + ((Math.PI / 2 - foot) * i) / rows;
    return [MID + R * Math.sin(e), i === rows ? 0 : R * Math.cos(e)];
  });
  const g = pick(detail, 12, GORES, GORES, GORES);
  for (const i of range(g)) revolve(out, 'silver', profile, n / g, i % 2 ? SILVER : SILVER2, { a0: ((i - 0.5) / g) * 2 * Math.PI, a1: ((i + 0.5) / g) * 2 * Math.PI });
  if (detail < 1) return;
  // A rib between every two gores, finer seams in between; the crown under the shutter needs none.
  const path = profile.slice(0, -1);
  for (const i of range(GORES)) line(out, 'silver', path.map(([y, r]) => polar(((i + 0.5) / GORES) * 2 * Math.PI, y, r + 0.03)), pick(detail, 0, 0.07, 0.06, 0.05), RIB, 3);
  if (detail > 2)
    for (const i of range(GORES)) for (const t of [-0.25, 0, 0.25]) line(out, 'silver', path.slice(0, -2).map(([y, r]) => polar(((i + t) / GORES) * 2 * Math.PI, y, r + 0.008)), 0.022, STEEL, 3);
}

const HALF = 3.05;
/** The shutter, closed: a strip a hand's breadth above the dome from behind the crown to the foot in front, with two ribs. */
function slit(out, detail) {
  const n = pick(detail, 7, 11, 20, 32),
    end = 110 * RAD,
    skin = arc(0, MID, R + 0.2, -4 * RAD, end, n);
  plank(out, 'silver', skin, -HALF, HALF, SILVER, { inner: offset(skin, -0.85), sideColor: SILVER2 });
  const rib = arc(0, MID, R + 0.32, -7 * RAD, end + 0.02, n);
  for (const s of [-1, 1]) plank(out, 'silver', rib, Math.min(s * HALF, s * (HALF + 0.22)), Math.max(s * HALF, s * (HALF + 0.22)), BRIGHT, { inner: offset(rib, -0.97) });
  if (detail < 1) return;
  // The joint between the two leaves and the sheets of the shutter.
  for (const [z, y] of arc(0, MID, R + 0.22, 8 * RAD, 104 * RAD, detail > 1 ? 9 : 3)) bar(out, 'silver', [-HALF, y, z], [HALF, y, z], 0.05, RIB, 4);
  if (detail < 2) return;
  // Lamps round the crown and a short low rail on top of the shutter.
  const r = detail > 2 ? 0.03 : 0.045,
    y = MID + 8.72;
  for (const deg of range(13).map((i) => 90 + 15 * i)) {
    const p = polar(deg * RAD, y, 3.75);
    if (Math.abs(p[0]) < HALF + 0.3 && p[2] > -3.4) continue;
    bar(out, 'dark', p, [p[0], p[1] + 0.38, p[2]], 0.06, STEEL, 4);
  }
  rail(out, 'silver', [-1.7, -1.1, -0.5, 0.1].map((z) => [0.2, MID + Math.sqrt((R + 0.2) * (R + 0.2) - z * z) - 0.03, z]), BRIGHT, { height: 0.45, r, rails: [1, 0.5], sides: 3 });
}

function build(out, detail) {
  drum(out, detail);
  wing(out, detail);
  const turned = placed(out, { turn: TURN });
  dome(turned, detail);
  vents(turned, detail);
  slit(turned, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'wall', 'silver', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
