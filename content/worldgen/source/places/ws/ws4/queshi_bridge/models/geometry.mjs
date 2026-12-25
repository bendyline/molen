/**
 * The 906-meter main unit of the Queshi cable-stayed bridge. The spans, the height of the pylons and
 * the clearance are published; the pylons, stays, girder and piers follow openly licensed photographs.
 */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.34, roughness: 0.55 },
  road: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Dark composite deck pavement',
    roughness: 0.92,
  },
};
const white = rgb('d9d9d3');
const concrete = rgb('b4b7b2');
const weathered = rgb('838985');
const dark = rgb('575a5a');
const deck = rgb('3f5a57');
const laneWhite = rgb('d2d1c7');
const cable = rgb('dcb46a');
const sleeve = rgb('e0a52f');
const rail = rgb('a4382f');
const boot = rgb('b23a3a');
const letters = rgb('b5282a');
const lamp = rgb('929d9f');
export const roadY = (distance) => 41.8 - 4.8 * Math.pow(distance / 453, 2);
export const southJoin = 462.25;
// Project transverse, vertical and longitudinal measurements to native X along the crossing.
const bridgePoint = (across, y, along) => [along, y, -across];

function bridgeBox(out, slot, low, high, color) {
  const [left, bottom, start] = low;
  const [right, top, finish] = high;
  box(out, slot, [start, bottom, -right], [finish, top, -left], color);
}

function pavementMark(out, lane, width, begin, end, color, y) {
  const corner = (offset, along) => bridgePoint(lane + offset, y(along) + 0.167, along);
  const across = width / 2;
  quad(
    out,
    'road',
    [corner(-across, begin), corner(across, begin), corner(across, end), corner(-across, end)],
    [0, 1, 0],
    color,
  );
}

/** Two edge girders of dark green steel with cross beams under a thin slab. */
function girders(out, z, detail) {
  const path = (x, down) => z.map((v) => bridgePoint(x, roadY(v) - down, v));
  beamPath(out, 'metal', path(0, 0.36), 30.35, 0.45, deck);
  for (const x of [-13.7, 13.7]) beamPath(out, 'metal', path(x, 1.72), 0.9, 2.3, deck);
  const count = detail > 2 ? 80 : 40;
  for (let i = 0; i <= count; i++) {
    const v = -358.6 + (717.2 * i) / count;
    const y = roadY(v) - 0.55;
    bridgeBox(out, 'metal', [-13.3, y - 1.45, v - 0.28], [13.3, y, v + 0.28], deck);
  }
}

/** Side-span pier: two columns on a red pile cap, tied near the top; the last one is stouter and
 * carries a head for the joint with the approach. */
function pier(out, v, detail) {
  const last = Math.abs(v) > 430;
  const top = roadY(v) - (detail < 2 ? 2.85 : 2.8);
  const [half, deep] = last ? [2.4, 2.2] : [1.9, 1.9];
  for (const x of [-10.2, 10.2])
    bridgeBox(out, 'concrete', [x - half, 1.4, v - deep], [x + half, top, v + deep], concrete);
  if (!detail) return;
  if (last)
    bridgeBox(out, 'concrete', [-13.4, top - 2.1, v - 2.5], [13.4, top + 0.02, v + 2.5], concrete);
  else bridgeBox(out, 'concrete', [-8.4, top - 6.6, v - 1.4], [8.4, top - 3.8, v + 1.4], concrete);
  bridgeBox(out, 'concrete', [-14.4, -0.6, v - 3.6], [14.4, 1.6, v + 3.6], boot);
}

function base(out, detail) {
  const z = detail
    ? [-453, -406, -359, -259, -125, 0, 125, 259, 359, 406, 453, southJoin]
    : [-453, -359, 0, 359, 453, southJoin];
  // steel over the main and the first side spans, concrete over the short outer spans
  const [steelPart, outer] = [z.filter((v) => Math.abs(v) <= 359), z.filter((v) => v >= 359)];
  const whole = (part, slot, color) =>
    beamPath(
      out,
      slot,
      part.map((v) => bridgePoint(0, roadY(v) - 1.51, v)),
      30.35,
      2.75,
      color,
    );
  if (detail < 2) whole(steelPart, 'metal', deck);
  else girders(out, steelPart, detail);
  whole(outer, 'concrete', weathered);
  whole(
    z.filter((v) => v <= -359),
    'concrete',
    weathered,
  );
  beamPath(
    out,
    'road',
    z.map((v) => bridgePoint(0, roadY(v) + 0.04, v)),
    28.72,
    0.22,
    dark,
  );
  for (const side of [-1, 1]) for (const p of [359, 406, 453]) pier(out, side * p, detail);
  if (detail) {
    for (const x of [-14.7, 14.7]) {
      beamPath(
        out,
        'concrete',
        z.map((v) => bridgePoint(x, roadY(v) + 0.29, v)),
        0.53,
        0.38,
        concrete,
      );
      beamPath(
        out,
        'metal',
        z.map((v) => bridgePoint(x, roadY(v) + 0.72, v)),
        0.32,
        0.48,
        rail,
      );
      const n = [0, 27, 47, 65][detail];
      for (let i = 0; i < n; i++) {
        const v = -452 + (904 * i) / (n - 1);
        beam(
          out,
          'metal',
          bridgePoint(x, roadY(v), v),
          bridgePoint(x, roadY(v) + 0.71, v),
          0.12,
          0.11,
          rail,
        );
      }
    }
  }
  if (detail < 2) return;
  for (let i = 1; i < z.length; i++) {
    const from = z[i - 1];
    const to = z[i];
    const grade = (roadY(to) - roadY(from)) / (to - from);
    const y = (along) => roadY(from) + (along - from) * grade;
    const count = Math.ceil((to - from) / 18);
    for (const lane of [-11.55, -0.19, 0.19, 11.55]) {
      const color = Math.abs(lane) < 1 ? cable : laneWhite;
      pavementMark(out, lane, 0.105, from, to, color, y);
    }
    for (const lane of [-7.65, -3.83, 3.83, 7.65]) {
      for (let j = 0; j < count; j++) {
        const start = from + ((j + 0.18) * (to - from)) / count;
        pavementMark(out, lane, 0.112, start, start + (0.6 * (to - from)) / count, laneWhite, y);
      }
    }
  }
  if (detail === 3) {
    for (const x of [-14.04, 14.04])
      for (let along = -434; along <= 434; along += 34.5) {
        const top = roadY(along) + 7.7;
        const inward = x - Math.sign(x) * 1.78;
        beam(
          out,
          'metal',
          bridgePoint(x, roadY(along) + 0.25, along),
          bridgePoint(x, top, along),
          0.21,
          0.22,
          lamp,
        );
        beam(
          out,
          'metal',
          bridgePoint(x, top, along),
          bridgePoint(inward, top + 0.3, along),
          0.095,
          0.13,
          lamp,
        );
        beam(
          out,
          'metal',
          bridgePoint(inward, top + 0.26, along),
          bridgePoint(inward - Math.sign(x) * 0.53, top + 0.26, along),
          0.24,
          0.17,
          deck,
        );
      }
  }
}

/** Half widths of a pylon across the bridge: outer and inner face of the leg, length along it. */
const legs = {
  lower: [
    [3, 17.6, 9.6, 8.2],
    [33.6, 21.4, 14.6, 8],
    [40.4, 21.4, 13.9, 7.6],
  ],
  upper: [
    [40.4, 20.1, 14.1, 7.2],
    [84, 13.1, 8.3, 6.6],
    [131, 6.3, 0, 6],
  ],
};
const outerFace = (y) => {
  const [, low, high] = legs.upper;
  const [a, b] = y < low[0] ? [legs.upper[0], low] : [low, high];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};

function tower(out, z, detail) {
  const point = (cross, y, along) => bridgePoint(cross, y, along);
  for (const sign of [-1, 1])
    for (const all of [legs.lower, legs.upper]) {
      const rows = detail ? all : [all[0], all[2]];
      const rings = rows.map(([y, outer, inner, d]) =>
        chamferedRectangle(
          (sign * (outer + inner)) / 2,
          y,
          z,
          outer - inner,
          d,
          detail ? 0.7 : 0.4,
        ).map((corner) => point(...corner)),
      );
      loft(out, 'concrete', rings, white);
    }
  // solid head above the slot, with a slight taper
  loft(
    out,
    'concrete',
    [
      [129.4, 6.53, 6.02],
      [148, 3.9, 5.6],
    ].map(([y, half, d]) =>
      chamferedRectangle(0, y, z, half * 2, d, detail ? 0.7 : 0.4).map((corner) =>
        point(...corner),
      ),
    ),
    white,
  );
  // cross beam below the deck, haunched into the legs
  bridgeBox(out, 'concrete', [-15.4, 30.9, z - 3.1], [15.4, 37.1, z + 3.1], white);
  bridgeBox(out, 'concrete', [-9.6, 82.6, z - 1.7], [9.6, 89, z + 1.7], white);
  // red pile cap with a plinth under each leg
  if (detail) {
    loft(
      out,
      'concrete',
      [-0.63, 2.7].map((y) => chamferedRectangle(0, y, z, 45, 17, 3.4).map((c) => point(...c))),
      boot,
    );
    for (const sign of [-1, 1])
      bridgeBox(
        out,
        'concrete',
        [sign * 13.6 - 5.2, 2.6, z - 5.3],
        [sign * 13.6 + 5.2, 4.1, z + 5.3],
        boot,
      );
  } else bridgeBox(out, 'concrete', [-22.5, -0.63, z - 8.5], [22.5, 2.7, z + 8.5], boot);
  if (detail < 3) return;
  // the painted name on the tie, as six red blocks on both faces
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const x = -6.2 + i * 2.48;
      const face = z + side * 1.72;
      bridgeBox(
        out,
        'metal',
        [x - 0.8, 84.9, Math.min(face, face + side * 0.05)],
        [x + 0.8, 87.2, Math.max(face, face + side * 0.05)],
        letters,
      );
    }
}

function stays(out, detail) {
  const n = [3, 8, 14, 20][detail];
  for (const tower of [-259, 259])
    for (const bank of [-1, 1])
      for (const toward of [-1, 1]) {
        // the main span carries longer stays than the side spans
        const main = Math.sign(tower) !== toward;
        const reach = main ? 244 : 186;
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const foot = tower + toward * (14 + (reach - 14) * t);
          const top = 95 + 47.5 * t ** 0.92;
          const head = bridgePoint(bank * (outerFace(top) - 1.9), top, tower + toward * 2.9);
          const low = bridgePoint(bank * 14.2, roadY(foot) + 0.2, foot);
          beam(out, 'metal', head, low, detail ? 0.2 : 0.4, 0.22, cable);
          if (detail < 3) continue;
          // yellow sleeve at the deck anchor
          const share = 4.2 / Math.hypot(...head.map((value, axis) => value - low[axis]));
          const end = low.map((value, axis) => value + (head[axis] - value) * share);
          beam(out, 'metal', low, end, 0.42, 0.42, sleeve);
        }
      }
}

function buildBridge(out, detail) {
  base(out, detail);
  tower(out, -259, detail);
  tower(out, 259, detail);
  stays(out, detail);
}
export const buildSkyline = (out) => buildBridge(out, 0);
export const buildDistrict = (out) => buildBridge(out, 1);
export const buildStreet = (out) => buildBridge(out, 2);
export const buildCloseup = (out) => buildBridge(out, 3);
