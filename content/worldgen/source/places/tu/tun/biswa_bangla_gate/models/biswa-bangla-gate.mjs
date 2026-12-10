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
const glass = [0.13, 0.3, 0.26];
const slate = [0.23, 0.29, 0.28];
const concrete = [0.51, 0.49, 0.42];
const twoPi = 2 * Math.PI;
const curveScale = 18.4;
const apex = 53.58;
const rise = 25;
const radiusAtHeight = (y) => curveScale * Math.acosh(1 + (apex - y) / curveScale);
const foot = radiusAtHeight(1.45);
const deckRadius = radiusAtHeight(rise);

// The origin is the mapped ring center. Each base follows a separate traffic island.
const bases = [
  { x: -33.893, z: -33.414, y: -0.6 },
  { x: 34.24, z: -31.872, y: 2.9 },
  { x: 34.88, z: 35.298, y: 0.07 },
  { x: -34.501, z: 36.978, y: 0.98 },
].map((arm) => {
  const radius = Math.hypot(arm.x, arm.z);
  return { ...arm, radius, ux: arm.x / radius, uz: arm.z / radius };
});

function islandBlend(radius) {
  const t = Math.max(0, (radius - deckRadius) / (foot - deckRadius));
  return t * t * (3 - 2 * t);
}

function seatedRadius(arm, radius) {
  return radius + (arm.radius - foot) * islandBlend(radius);
}

function emitQuad(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function ringPoint(angle, radius, height, center = [0, 0]) {
  return [center[0] + radius * Math.cos(angle), height, center[1] - radius * Math.sin(angle)];
}

/** A folded section through an annulus with a genuinely open central void. */
function annulus(out, profile, segments, centerAtHeight = () => [0, 0]) {
  for (let i = 0; i < segments; i++) {
    const from = (i / segments) * twoPi;
    const to = ((i + 1) / segments) * twoPi;
    for (let j = 0; j < profile.length; j++) {
      const [r0, y0, slot, color] = profile[j];
      const [r1, y1] = profile[(j + 1) % profile.length];
      const first = centerAtHeight(y0);
      const second = centerAtHeight(y1);
      emitQuad(
        out,
        slot,
        [
          ringPoint(from, r0, y0, first),
          ringPoint(to, r0, y0, first),
          ringPoint(to, r1, y1, second),
          ringPoint(from, r1, y1, second),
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
  for (const [start, end] of [[bases[0], bases[2]], [bases[1], bases[3]]]) {
    const rings = Array.from({ length: segments + 1 }, (_, i) => {
      const r = ((2 * i) / segments - 1) * foot;
      const absRadius = Math.abs(r);
      const sign = r < 0 ? -1 : 1;
      const arm = r < 0 ? start : end;
      const ux = sign * arm.ux;
      const uz = sign * arm.uz;
      const k = absRadius / foot;
      const y = apex + curveScale * (1 - Math.cosh(r / curveScale)) + arm.y * islandBlend(absRadius);
      const slope = -Math.sinh(r / curveScale);
      const length = Math.hypot(slope, 1);
      const depth = 1.42 + 0.45 * k * k;
      const width = 1.06 + 0.5 * k * k;
      return section.map(([n, v]) => {
        const radial = sign * seatedRadius(arm, absRadius) - (n * depth * slope) / length;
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
    [29.33, 28.8, 'roof', white],
    [26.15, 28.8, 'steel', white],
    [25.82, 28.44, 'steel', coolWhite],
    [25.82, 24.9, 'steel', white],
    [26.2, 23.55, 'steel', coolWhite],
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

function supportBase(out, { x, y, z }) {
  const foundation = Math.min(-1.8, y - 1.8);
  box(out, 'slab', [x - 2.25, foundation, z - 2.25], [x + 2.25, y + 0.55, z + 2.25], concrete);
  box(out, 'slab', [x - 1.8, y + 0.52, z - 1.8], [x + 1.8, y + 2.1, z + 1.8], coolWhite);
}

function stairs(out, arm, tier) {
  const angle = Math.atan2(-arm.z, arm.x);
  const centerAtHeight = (height) => {
    const progress = Math.min(1, Math.max(0, (height - arm.y) / (rise - arm.y)));
    const radius = seatedRadius(arm, radiusAtHeight(1.45 + (rise - 1.45) * progress));
    return [radius * arm.ux, radius * arm.uz];
  };
  const [x, z] = centerAtHeight(arm.y);
  const sides = tier === 'master' ? 16 : tier === 'district' ? 10 : 6;
  box(out, 'slab', [x - 1.55, arm.y - 0.6, z - 1.55], [x + 1.55, arm.y + 0.3, z + 1.55], concrete);
  annulus(
    out,
    [
      [1.38, arm.y + 0.25, 'slab', concrete],
      [1.38, 23.9, 'steel', coolWhite],
      [1.38, 25.65, 'steel', white],
      [1.38, 26.6, 'roof', slate],
      [0.03, 26.6, 'steel', white],
      [0.03, arm.y + 0.25, 'slab', concrete],
    ],
    sides,
    centerAtHeight,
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
  const startHeight = arm.y + 0.2;
  const pitch = (rise - startHeight) / stepCount;
  const angleStep = (3.7 * twoPi) / stepCount;
  const first = angle + Math.PI - stepCount * angleStep;
  const inner = 1.45;
  const outer = 3.15;
  for (let i = 0; i < stepCount; i++) {
    const from = first + i * angleStep;
    const to = from + angleStep;
    const y0 = startHeight + i * pitch;
    const y1 = y0 + pitch;
    const lowerCenter = centerAtHeight(y0);
    const upperCenter = centerAtHeight(y1);
    emitQuad(
      out,
      'steel',
      [
        ringPoint(from, inner, y1, upperCenter),
        ringPoint(from, outer, y1, upperCenter),
        ringPoint(to, outer, y1, upperCenter),
        ringPoint(to, inner, y1, upperCenter),
      ],
      coolWhite,
    );
    emitQuad(
      out,
      'trim',
      [
        ringPoint(from, outer, y0, lowerCenter),
        ringPoint(to, outer, y1, upperCenter),
        ringPoint(to, outer, y1 + 0.64, upperCenter),
        ringPoint(from, outer, y0 + 0.64, lowerCenter),
      ],
      silver,
    );
  }
  if (tier === 'master') {
    const rail = Array.from({ length: stepCount + 1 }, (_, i) =>
      ringPoint(first + i * angleStep, outer, startHeight + 0.71 + i * pitch, centerAtHeight(startHeight + i * pitch)),
    );
    tubePath(out, 'trim', rail, 0.052, white, 5);
  }
}

export function buildBiswaBanglaGate(out, tier = 'master') {
  const archSegments = { master: 48, district: 28, skyline: 16 }[tier];
  const gallerySegments = { master: 48, district: 32, skyline: 24 }[tier];
  arches(out, archSegments, tier === 'master');
  gallery(out, gallerySegments, tier);
  for (const base of bases) supportBase(out, base);
  stairs(out, bases[1], tier);
  stairs(out, bases[3], tier);
}

export function buildSkyline(out) {
  buildBiswaBanglaGate(out, 'skyline');
}

export function buildDistrict(out) {
  buildBiswaBanglaGate(out, 'district');
}
