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
const warm = tint('cda360');
const lightRim = tint('ddba68');
const darkRim = tint('9c783c');
const faceGlass = tint('909680');
const glassJoint = tint('726f5c');
const lining = tint('80634a');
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

function facade(out, sign, step, count, detail) {
  const z = sign * front;
  panel(
    out,
    'glass',
    [point(step, 0, z), point(step, 1, z), point(count, 1, z), point(count, 0, z)],
    faceGlass,
    sign < 0,
  );
  for (const [lo, hi] of [
    [0, 0.024],
    [0.981, 1],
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
  if (detail === 'skyline') return;
  const back = z - sign * 2.9;
  panel(
    out,
    'bronze',
    [point(step, 0, back), point(step, 1, back), point(count, 1, back), point(count, 0, back)],
    darkRim,
    sign > 0,
  );
}

function discInterval([x, y], [dx, dy], center, radius) {
  const magnitude = dx * dx + dy * dy;
  const relativeY = y - center;
  const projection = x * dx + relativeY * dy;
  const discriminant =
    projection * projection - magnitude * (x * x + relativeY * relativeY - radius * radius);
  if (discriminant <= 0) return [];
  const root = Math.sqrt(discriminant);
  return [(-projection - root) / magnitude, (-projection + root) / magnitude];
}

function facadeStrip(out, sign, start, end, width, slot, color, depth) {
  const [x, y] = start;
  const delta = [end[0] - x, end[1] - y];
  const [dx, dy] = delta;
  const half = width / 2;
  const [outerIn, outerOut] = discInterval(
    start,
    delta,
    outside.center,
    outside.radius - 0.95 - half,
  );
  if (outerIn === undefined) return;
  const [holeIn, holeOut] = discInterval(start, delta, opening.center, opening.radius + 0.6 + half);
  const lo = Math.max(0, outerIn);
  const hi = Math.min(1, outerOut);
  const intervals =
    holeIn === undefined
      ? [[lo, hi]]
      : [
          [lo, Math.min(hi, holeIn)],
          [Math.max(lo, holeOut), hi],
        ];
  const length = Math.hypot(dx, dy);
  const ox = (-dy / length) * half;
  const oy = (dx / length) * half;
  const z = sign * (front + depth);
  for (const [from, to] of intervals) {
    if (!(to - from > 0.001)) continue;
    panel(
      out,
      slot,
      [
        [x + dx * from - ox, y + dy * from - oy, z],
        [x + dx * to - ox, y + dy * to - oy, z],
        [x + dx * to + ox, y + dy * to + oy, z],
        [x + dx * from + ox, y + dy * from + oy, z],
      ],
      color,
      sign < 0,
    );
  }
}

function facadeLattice(out, sign, detail) {
  if (detail === 'street') {
    for (let x = -66; x <= 66; x += 3.3)
      facadeStrip(out, sign, [x, 0], [x, 140], 0.12, 'glass', glassJoint, 0.04);
    for (let y = 6; y <= 136; y += 3.7)
      facadeStrip(out, sign, [-70, y], [70, y], 0.11, 'glass', glassJoint, 0.04);
  }
  const rows = [3, 20, 36, 53, 72, 91, 106, 120, 138];
  for (const y of rows.slice(1, -1))
    facadeStrip(out, sign, [-70, y], [70, y], 0.66, 'gold', warm, 0.18);
  const spacing = detail === 'skyline' ? 26 : 13.3;
  for (const [index, low] of rows.slice(0, -1).entries()) {
    const high = rows[index + 1];
    for (let x = -spacing * 5; x <= spacing * 5; x += spacing) {
      for (const direction of [-1, 1]) {
        facadeStrip(
          out,
          sign,
          [x, low],
          [x + (direction * spacing) / 2, high],
          0.85,
          'gold',
          warm,
          0.18,
        );
      }
      if (index !== 1 && index !== 6) continue;
      const pointY = index === 1 ? low : high;
      const baseY = index === 1 ? high : low;
      const inside = ([px, py]) => Math.hypot(px, py - outside.center) < outside.radius - 1.7;
      const triangle = [
        [x, pointY],
        [x - spacing * 0.37, baseY],
        [x + spacing * 0.37, baseY],
      ];
      if (!triangle.every(inside)) continue;
      const coords = triangle.map(([px, py]) => [px, py, sign * (front + 0.21)]);
      if ((index === 1) !== sign < 0) coords.reverse();
      out.addTriangle(
        'gold',
        'palette:#ffffff',
        coords,
        normalFor(...coords),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        lightRim,
      );
    }
  }
}

function entryCanopy(out, detail) {
  const segments = detail === 'street' ? 16 : 9;
  const arc = (step, radiusX, radiusY, z) => {
    const angle = (step / segments) * Math.PI;
    return [radiusX * Math.cos(angle), 1.9 + radiusY * Math.sin(angle), z];
  };
  for (let step = 0; step < segments; step++) {
    const next = step + 1;
    const face = [arc(step, 10.4, 7.8, 32.6), arc(next, 10.4, 7.8, 32.6)];
    const inner = [arc(step, 9.5, 7, 32.6), arc(next, 9.5, 7, 32.6)];
    panel(out, 'gold', [face[0], face[1], inner[1], inner[0]], lightRim);
    panel(
      out,
      'gold',
      [face[0], arc(step, 10.4, 7.8, 26.7), arc(next, 10.4, 7.8, 26.7), face[1]],
      warm,
    );
    panel(
      out,
      'gold',
      [inner[0], inner[1], arc(next, 9.5, 7, 26.7), arc(step, 9.5, 7, 26.7)],
      darkRim,
    );
  }
}

function suspendedFloors(out, detail) {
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
    const cut = opening.radius ** 2 - delta ** 2;
    const inside = cut > 0 ? Math.min(edge - 2, Math.sqrt(cut) + 2) : 0;
    const spans =
      inside > 0
        ? [
            [-edge, -inside],
            [inside, edge],
          ]
        : [[-edge, edge]];
    for (const [x0, x1] of spans) {
      box(out, 'glass', [x0, bottom, -20], [x1, top, 20], glass);
      if (detail !== 'skyline') {
        box(out, 'roof', [x0 - 0.5, top - 0.55, -20.4], [x1 + 0.5, top + 0.11, 20.4], deckColor);
      }
    }
    if (detail !== 'street') continue;
    for (const sign of [-1, 1]) {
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
  box(out, 'concrete', [-45, -1.45, -30], [45, 1.9, 31], stone);
  box(out, 'glass', [-35, 1.9, -25.4], [35, 9.8, 26.8], glass);
  box(out, 'gold', [-35.6, 8.4, -26], [35.6, 8.75, 27], warm);
  box(out, 'roof', [-37.5, 9.2, -26.5], [37.5, 10.1, 27.2], terrace);
  if (detail !== 'skyline') entryCanopy(out, detail);
  if (detailed) {
    for (const z of [-25.7, 27.1]) {
      for (let x = -32.5; x <= 32.5; x += 5) {
        box(out, 'gold', [x - 0.095, 1.9, z - 0.13], [x + 0.095, 8.4, z + 0.13], warm);
      }
    }
    box(out, 'bronze', [-3.3, 1.9, 26.81], [3.3, 4.92, 26.87], glassJoint);
    for (const x of [-3.3, 0, 3.3]) {
      box(out, 'gold', [x - 0.09, 1.9, 26.88], [x + 0.09, 4.92, 26.99], warm);
    }
    box(out, 'gold', [-3.39, 4.92, 26.88], [3.39, 5.04, 26.99], warm);
    for (let i = 0; i < 10; i++) {
      box(
        out,
        'concrete',
        [-11, -0.9, 31 + i * 0.39],
        [11, 1.66 - i * 0.25, 31.39 + i * 0.39],
        stone,
      );
    }
  }

  suspendedFloors(out, detail);
  for (const sign of [-1, 1]) facadeLattice(out, sign, detail);
  const segments = detailed ? 48 : detail === 'district' ? 36 : 18;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * 2 * Math.PI;
    const b = ((i + 1) / segments) * 2 * Math.PI;
    for (const sign of [-1, 1]) facade(out, sign, a, b, detail);
    // The inside lining is wound toward the opening. Neither facade fills the aperture.
    panel(
      out,
      'bronze',
      [point(a, 0, front), point(b, 0, front), point(b, 0, -front), point(a, 0, -front)],
      lining,
    );
  }
}

export function buildSkyline(out) {
  buildGuangzhouCircle(out, 'skyline');
}

export function buildDistrict(out) {
  buildGuangzhouCircle(out, 'district');
}
