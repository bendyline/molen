/** Original model of the 906-meter Queshi cable-stayed main unit. */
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
const white = rgb('d5d5cf');
const concrete = rgb('aeb2ac');
const dark = rgb('575a5a');
const deck = rgb('546769');
const laneWhite = rgb('d2d1c7');
const cable = rgb('d2ab57');
const rail = rgb('8e493d');
const boot = rgb('98543a');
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

function base(out, detail) {
  const z = detail
    ? [-453, -406, -359, -259, -125, 0, 125, 259, 359, 406, 453, southJoin]
    : [-453, -359, 0, 359, 453, southJoin];
  beamPath(
    out,
    'concrete',
    z.filter((v) => v <= -359).map((v) => bridgePoint(0, roadY(v) - 1.51, v)),
    30.35,
    2.75,
    concrete,
  );
  beamPath(
    out,
    'metal',
    z.filter((v) => v >= -359 && v <= 359).map((v) => bridgePoint(0, roadY(v) - 1.51, v)),
    30.35,
    2.75,
    deck,
  );
  beamPath(
    out,
    'concrete',
    z.filter((v) => v >= 359).map((v) => bridgePoint(0, roadY(v) - 1.51, v)),
    30.35,
    2.75,
    concrete,
  );
  beamPath(
    out,
    'road',
    z.map((v) => bridgePoint(0, roadY(v) + 0.04, v)),
    28.72,
    0.22,
    dark,
  );
  for (const side of [-1, 1]) {
    for (const p of [359, 406, 453]) {
      const v = side * p;
      bridgeBox(
        out,
        'concrete',
        [-10.2, roadY(v) - 4.12, v - 2.0],
        [10.2, roadY(v) - 2.18, v + 2.0],
        concrete,
      );
      for (const x of [-6.8, 6.8])
        bridgeBox(
          out,
          'concrete',
          [x - 2.08, -0.6, v - 2.15],
          [x + 2.08, roadY(v) - 4.0, v + 2.15],
          concrete,
        );
    }
  }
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

function tower(out, z, detail) {
  for (const sign of [-1, 1]) {
    const crown = [
      [7.62, -0.7, 8.28, 8.3],
      [10.6, 17.6, 7.23, 7.4],
      [18.65, 40.5, 6.58, 7.11],
      [14.76, 72.43, 5.93, 6.81],
      [6.1, 114.1, 5.21, 6.21],
      [2.56, 139.0, 5.18, 6.01],
      [2.21, 148, 4.49, 5.82],
    ];
    const rows = detail
      ? crown
      : crown.filter((_, index) => index !== 1 && index !== 3 && index !== 5);
    const rings = rows.map(([x, y, w, d]) =>
      chamferedRectangle(sign * x, y, z, w, d, 0.58).map(([cross, y, along]) =>
        bridgePoint(cross, y, along),
      ),
    );
    loft(out, 'concrete', rings, white);
    bridgeBox(
      out,
      'concrete',
      [sign * 7.62 - 4.72, -0.63, z - 5.27],
      [sign * 7.62 + 4.72, 3.43, z + 5.27],
      boot,
    );
  }
  beam(
    out,
    'concrete',
    bridgePoint(-17.8, 36.32, z),
    bridgePoint(17.8, 36.32, z),
    7.89,
    4.37,
    concrete,
  );
  bridgeBox(out, 'concrete', [-13.7, 83.4, z - 2.3], [13.7, 87.8, z + 2.3], white);
  bridgeBox(out, 'concrete', [-4.9, 135.3, z - 3.08], [4.9, 147.25, z + 3.08], white);
}

function stays(out, detail) {
  const n = [3, 7, 11, 15][detail];
  for (const end of [-1, 1]) {
    const z = 259 * end;
    for (const bank of [-1, 1]) {
      for (const direction of [-1, 1]) {
        const length = direction === 1 ? 238 : 181;
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const dst = z - end * direction * (32 + length * 0.85 * t);
          const topY = 97.2 + t * 47.4;
          const x = bank * (10.55 - 8.05 * t);
          beam(
            out,
            'metal',
            bridgePoint(x, topY, z + end * direction * 0.98),
            bridgePoint(bank * 14.82, roadY(dst) + 0.35, dst),
            detail ? 0.21 : 0.4,
            0.23,
            cable,
          );
        }
      }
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
