/** The paired circular facades and suspended orthogonal floors of Guangzhou Circle. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.39, metallic: 0.32 },
  bronze: { slot: 'window', localRef: 'palette:#fffefd', roughness: 0.26, metallic: 0.28 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.2 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82, metallic: 0 },
};

const tint = (hex) =>
  [0, 2, 4].map((index) => {
    const srgb = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
const warm = tint('d0a14e');
const lightRim = tint('ddba68');
const darkRim = tint('9c783c');
const bronze = ['b89758', 'bea05b', 'b39354', 'c3a362'].map(tint);
const glass = tint('6d756f');
const stone = tint('c0b9a8');
const terrace = tint('9a937e');
const deckColor = tint('b19a69');
const outside = { radius: 68, center: 70 };
const opening = { radius: 24, center: 74 };
const front = 23;

function panel(out, slot, points, color, reverse = false) {
  const corners = reverse ? [...points].reverse() : points;
  quad(out, slot, corners, normalFor(...corners.slice(0, 3)), color);
}

function point(theta, across, z) {
  const radius = opening.radius + (outside.radius - opening.radius) * across;
  const center = opening.center + (outside.center - opening.center) * across;
  return [radius * Math.cos(theta), center + radius * Math.sin(theta), z];
}

function facade(out, sign, step, count, detailed) {
  const z = sign * front;
  const bands = detailed ? 4 : 1;
  for (let band = 0; band < bands; band++) {
    const lo = band / bands;
    const hi = (band + 1) / bands;
    const a = point(step, lo, z);
    const b = point(step, hi, z);
    const c = point(count, hi, z);
    const d = point(count, lo, z);
    panel(out, 'bronze', [a, b, c, d], bronze[band % bronze.length], sign < 0);
    if (!detailed) continue;
    const proud = z + sign * 0.09;
    const joint = 0.004;
    panel(
      out,
      'gold',
      [
        point(step, lo, proud),
        point(step, hi, proud),
        point(step + joint, hi, proud),
        point(step + joint, lo, proud),
      ],
      warm,
      sign < 0,
    );
    // The diagonals are shallow panel divisions, kept as geometry with no private texture.
    const diagonal = band % 2 === 0 ? [b, d] : [a, c];
    const [p, q] = diagonal;
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const dx = ((p[1] - q[1]) / length) * 0.14;
    const dy = ((q[0] - p[0]) / length) * 0.14;
    panel(
      out,
      'gold',
      [
        [p[0] - dx, p[1] - dy, proud],
        [q[0] - dx, q[1] - dy, proud],
        [q[0] + dx, q[1] + dy, proud],
        [p[0] + dx, p[1] + dy, proud],
      ],
      warm,
      sign < 0,
    );
  }
  for (const [lo, hi] of [
    [0, 0.035],
    [0.968, 1],
  ]) {
    const lip = z + sign * 0.32;
    panel(
      out,
      'gold',
      [point(step, lo, lip), point(step, hi, lip), point(count, hi, lip), point(count, lo, lip)],
      lightRim,
      sign < 0,
    );
  }
  panel(
    out,
    'gold',
    [
      point(step, 1, z),
      point(step, 1, z - sign * 2.9),
      point(count, 1, z - sign * 2.9),
      point(count, 1, z),
    ],
    warm,
    sign < 0,
  );
  const back = z - sign * 2.9;
  panel(
    out,
    'gold',
    [point(step, 0, back), point(step, 1, back), point(count, 1, back), point(count, 0, back)],
    darkRim,
    sign > 0,
  );
}

function suspendedFloors(out, detailed) {
  const steps = [
    [7, 20, 37],
    [20, 33, 49],
    [33, 46, 59],
    [46, 60, 65],
    [60, 74, 68],
    [74, 88, 66],
    [88, 103, 62],
    [103, 117, 53],
    [117, 129, 41],
    [129, 135, 23],
  ];
  for (const [bottom, top, edge] of steps) {
    const nearest = Math.max(bottom, Math.min(top, opening.center));
    const delta = nearest - opening.center;
    const inside = Math.min(edge - 2, Math.sqrt(Math.max(0, opening.radius ** 2 - delta ** 2)) + 2);
    for (const sign of [-1, 1]) {
      const [x0, x1] = sign < 0 ? [-edge, -inside] : [inside, edge];
      box(out, 'glass', [x0, bottom, -20], [x1, top, 20], glass);
      box(out, 'roof', [x0 - 0.5, top - 0.55, -20.4], [x1 + 0.5, top + 0.11, 20.4], deckColor);
      if (!detailed) continue;
      const x = sign * (edge + 0.08);
      for (let y = bottom + 3.55; y < top - 0.4; y += 3.55) {
        panel(
          out,
          'gold',
          [
            [x, y - 0.24, 20],
            [x, y - 0.24, -20],
            [x, y + 0.08, -20],
            [x, y + 0.08, 20],
          ],
          deckColor,
          sign < 0,
        );
      }
      for (let z = -17.3; z < 19; z += 4.3) {
        const mullionX = x + sign * 0.025;
        panel(
          out,
          'gold',
          [
            [mullionX, bottom, z + 0.075],
            [mullionX, bottom, z - 0.075],
            [mullionX, top - 0.55, z - 0.075],
            [mullionX, top - 0.55, z + 0.075],
          ],
          deckColor,
          sign < 0,
        );
      }
    }
  }
}

export function buildGuangzhouCircle(out, detail = 'street') {
  const detailed = detail === 'street';
  box(out, 'concrete', [-45, 0, -30], [45, 1.9, 31], stone);
  box(out, 'glass', [-35, 1.9, -25.4], [35, 9.8, 26.8], glass);
  box(out, 'gold', [-35.6, 8.4, -27], [35.6, 9.2, 28.8], warm);
  box(out, 'roof', [-37.5, 9.2, -26.5], [37.5, 10.1, 27.2], terrace);
  if (detailed) {
    for (const z of [-25.7, 27.1]) {
      for (let x = -32.5; x <= 32.5; x += 5) {
        box(out, 'gold', [x - 0.095, 1.9, z - 0.13], [x + 0.095, 8.4, z + 0.13], warm);
      }
    }
    box(out, 'gold', [-10, 4.2, 26.8], [10, 4.8, 32.6], darkRim);
    for (const x of [-10, 9.65]) {
      box(out, 'gold', [x, 1.9, 31.5], [x + 0.35, 4.2, 31.85], warm);
    }
    for (let i = 0; i < 4; i++) {
      box(out, 'concrete', [-12, 0, 31 + i * 0.66], [12, 1.45 - i * 0.35, 31.66 + i * 0.66], stone);
    }
  }

  suspendedFloors(out, detailed);
  const segments = detailed ? 48 : detail === 'district' ? 36 : 20;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * 2 * Math.PI;
    const b = ((i + 1) / segments) * 2 * Math.PI;
    for (const sign of [-1, 1]) facade(out, sign, a, b, detailed);
    // The inside lining is wound toward the opening. Neither facade fills the aperture.
    panel(
      out,
      'bronze',
      [point(a, 0, front), point(b, 0, front), point(b, 0, -front), point(a, 0, -front)],
      bronze[2],
    );
  }
}

export function buildSkyline(out) {
  buildGuangzhouCircle(out, 'skyline');
}

export function buildDistrict(out) {
  buildGuangzhouCircle(out, 'district');
}
