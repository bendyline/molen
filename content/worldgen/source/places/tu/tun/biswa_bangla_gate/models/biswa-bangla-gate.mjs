/** The original Kolkata Gate exterior. The gallery and four road quadrants stay open. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const gateSurfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.51, metallic: 0.17 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.44, metallic: 0.38 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.24 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81, metallic: 0 },
};

const white = [0.82, 0.83, 0.79];
const coolWhite = [0.57, 0.62, 0.62];
const silver = [0.52, 0.58, 0.59];
const glass = [0.23, 0.38, 0.38];
const slate = [0.23, 0.29, 0.28];
const concrete = [0.51, 0.49, 0.42];
const twoPi = 2 * Math.PI;
const rootHalf = Math.SQRT1_2;
const curveScale = 18.4;
const apex = 53.58;
const rise = 25;
const foot = curveScale * Math.acosh(1 + (apex - 1.45) / curveScale);

function emitQuad(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function ringPoint(angle, radius, height, center = [0, 0]) {
  return [center[0] + radius * Math.cos(angle), height, center[1] - radius * Math.sin(angle)];
}

/** A folded section through an annulus with a genuinely open central void. */
function annulus(out, profile, segments, center) {
  for (let i = 0; i < segments; i++) {
    const from = (i / segments) * twoPi;
    const to = ((i + 1) / segments) * twoPi;
    for (let j = 0; j < profile.length; j++) {
      const [r0, y0, slot, color] = profile[j];
      const [r1, y1] = profile[(j + 1) % profile.length];
      emitQuad(
        out,
        slot,
        [
          ringPoint(from, r0, y0, center),
          ringPoint(to, r0, y0, center),
          ringPoint(to, r1, y1, center),
          ringPoint(from, r1, y1, center),
        ],
        color,
      );
    }
  }
}

function arches(out, segments, bevel) {
  const section = bevel
    ? [
        [-0.82, -1],
        [0.82, -1],
        [1, -0.79],
        [1, 0.79],
        [0.82, 1],
        [-0.82, 1],
        [-1, 0.79],
        [-1, -0.79],
      ]
    : [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
  for (const side of [1, -1]) {
    const ux = rootHalf;
    const uz = side * rootHalf;
    const rings = Array.from({ length: segments + 1 }, (_, i) => {
      const r = ((2 * i) / segments - 1) * foot;
      const k = Math.abs(r) / foot;
      const y = apex + curveScale * (1 - Math.cosh(r / curveScale));
      const slope = -Math.sinh(r / curveScale);
      const length = Math.hypot(slope, 1);
      const depth = 1.42 + 0.45 * k * k;
      const width = 1.06 + 0.5 * k * k;
      return section.map(([n, v]) => {
        const radial = r - (n * depth * slope) / length;
        return [
          radial * ux - v * width * uz,
          y + (n * depth) / length,
          radial * uz + v * width * ux,
        ];
      });
    });
    loft(out, 'steel', rings, white);
  }
}

function gallery(out, segments, tier) {
  const profile = [
    [28.7, 23.3, 'steel', silver],
    [29.7, 24.45, 'steel', white],
    [30, 25.05, 'glass', glass],
    [29.83, 28.42, 'trim', silver],
    [29.33, 28.8, 'roof', slate],
    [24.52, 28.8, 'steel', white],
    [24.03, 28.44, 'steel', coolWhite],
    [24.03, 24.9, 'steel', white],
    [24.65, 23.55, 'steel', coolWhite],
  ];
  annulus(out, profile, segments);
  if (tier === 'skyline') return;

  const windowCount = tier === 'master' ? 96 : 32;
  for (let i = 0; i < windowCount; i++) {
    // Galleries are faceted, so the mullions follow the panel chord.
    const segment = (i * segments) / windowCount;
    const lower = Math.floor(segment);
    const weight = segment - lower;
    const pointOnChord = (r, y, w) => {
      const a = ringPoint((lower / segments) * twoPi, r, y);
      const b = ringPoint(((lower + 1) / segments) * twoPi, r, y);
      return a.map((n, j) => n + (b[j] - n) * w);
    };
    const span = 0.085 / ((twoPi * 30) / segments);
    emitQuad(
      out,
      'trim',
      [
        pointOnChord(30.045, 25.05, weight - span),
        pointOnChord(30.045, 25.05, weight + span),
        pointOnChord(29.89, 28.42, weight + span),
        pointOnChord(29.89, 28.42, weight - span),
      ],
      silver,
    );
  }
}

function supportBase(out, angle) {
  const [x, , z] = ringPoint(angle, foot, 0);
  box(out, 'slab', [x - 2.85, 0, z - 2.85], [x + 2.85, 0.55, z + 2.85], concrete);
  box(out, 'slab', [x - 2.05, 0.52, z - 2.05], [x + 2.05, 2.1, z + 2.05], coolWhite);
}

function stairs(out, angle, tier) {
  const [x, , z] = ringPoint(angle, 33.6, 0);
  const center = [x, z];
  const sides = tier === 'master' ? 16 : tier === 'district' ? 10 : 6;
  box(out, 'slab', [x - 1.55, 0, z - 1.55], [x + 1.55, 0.27, z + 1.55], concrete);
  annulus(
    out,
    [
      [1.38, 0.25, 'slab', concrete],
      [1.38, 23.9, 'glass', glass],
      [1.38, 25.65, 'steel', white],
      [1.38, 26.6, 'roof', slate],
      [0.03, 26.6, 'steel', white],
      [0.03, 0.25, 'slab', concrete],
    ],
    sides,
    center,
  );
  // The short bridge lands at the viewing floor between the core and the annular gallery.
  const halfAngle = 0.039;
  const landing = (y) => [
    ringPoint(angle - halfAngle, 29.5, y),
    ringPoint(angle - halfAngle, 34.08, y),
    ringPoint(angle + halfAngle, 34.08, y),
    ringPoint(angle + halfAngle, 29.5, y),
  ];
  if (tier === 'skyline') {
    loft(out, 'steel', [landing(24.7), landing(27.88)], coolWhite);
    return;
  }
  loft(out, 'steel', [landing(24.7), landing(rise)], silver);
  loft(out, 'glass', [landing(rise), landing(27.63)], glass);
  loft(out, 'roof', [landing(27.63), landing(27.88)], slate);

  const stepCount = tier === 'master' ? 112 : 40;
  const pitch = 24.8 / stepCount;
  const angleStep = (3.7 * twoPi) / stepCount;
  const first = angle + Math.PI - stepCount * angleStep;
  const inner = 1.45;
  const outer = 3.15;
  for (let i = 0; i < stepCount; i++) {
    const from = first + i * angleStep;
    const to = from + angleStep;
    const y0 = 0.2 + i * pitch;
    const y1 = y0 + pitch;
    emitQuad(
      out,
      'steel',
      [
        ringPoint(from, inner, y1, center),
        ringPoint(from, outer, y1, center),
        ringPoint(to, outer, y1, center),
        ringPoint(to, inner, y1, center),
      ],
      coolWhite,
    );
    emitQuad(
      out,
      'trim',
      [
        ringPoint(from, outer, y0, center),
        ringPoint(to, outer, y1, center),
        ringPoint(to, outer, y1 + 0.64, center),
        ringPoint(from, outer, y0 + 0.64, center),
      ],
      silver,
    );
  }
  if (tier === 'master') {
    const rail = Array.from({ length: stepCount + 1 }, (_, i) =>
      ringPoint(first + i * angleStep, outer, 0.91 + i * pitch, center),
    );
    tubePath(out, 'trim', rail, 0.052, white, 5);
  }
}

export function buildBiswaBanglaGate(out, tier = 'master') {
  const archSegments = { master: 48, district: 28, skyline: 16 }[tier];
  const gallerySegments = { master: 48, district: 32, skyline: 24 }[tier];
  arches(out, archSegments, tier === 'master');
  gallery(out, gallerySegments, tier);
  for (let i = 0; i < 4; i++) supportBase(out, ((2 * i + 1) * Math.PI) / 4);
  stairs(out, Math.PI * 0.35, tier);
  stairs(out, Math.PI * 1.35, tier);
}

export function buildSkyline(out) {
  buildBiswaBanglaGate(out, 'skyline');
}

export function buildDistrict(out) {
  buildBiswaBanglaGate(out, 'district');
}
