import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Dongshuimen's two shuttle pylons, raised roadway and red double-deck truss. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  pylon: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  truss: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.18 },
  cable: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.21 },
  deck: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.2 },
};

const concrete = rgb('e2e1df');
const concreteEdge = rgb('caccc4');
const base = rgb('b0b1ad');
const red = rgb('c84126');
const stayRed = rgb('d25836');
const railColor = rgb('888e8c');
const deck = rgb('5e6263');
const paint = rgb('dbd9c4');

const roadY = 66.5;
const trackY = roadY - 11.74;
const spanStart = -429;
const spanEnd = 429;
const towerX = [-238.5, 206.5];
const towerTop = [131.3, 139.4];

const detail = {
  skyline: {
    towerSides: 4,
    towerStep: 2,
    cableStep: 2,
    bars: 12,
    deckSegments: 2,
    deckDetail: false,
    postPitch: 0,
  },
  district: {
    towerSides: 8,
    towerStep: 1,
    cableStep: 1,
    bars: 30,
    deckSegments: 8,
    deckDetail: true,
    postPitch: 0,
  },
  street: {
    towerSides: 8,
    towerStep: 1,
    cableStep: 1,
    bars: 54,
    deckDetail: true,
    postPitch: 14,
    deckSegments: 18,
  },
  closeup: {
    towerSides: 12,
    towerStep: 1,
    cableStep: 1,
    bars: 54,
    deckDetail: true,
    postPitch: 6,
    deckSegments: 28,
  },
};

function ellipses(out, slot, x, z, profiles, sides, color) {
  const rings = profiles.map(([y, xHalf, zHalf, zOffset]) =>
    Array.from({ length: sides }, (_, j) => {
      const angle = (j * 2 * Math.PI) / sides + (sides === 4 ? Math.PI / 4 : 0);
      return [x + xHalf * Math.sin(angle), y, z + zOffset + zHalf * Math.cos(angle)];
    }),
  );
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1];
    const b = rings[i];
    for (let j = 0; j < sides; j++) {
      const next = (j + 1) % sides;
      quad4(out, slot, a[j], a[next], b[next], b[j], color);
    }
  }
  fan(out, slot, rings[0].toReversed(), color);
  fan(out, slot, rings.at(-1), color);
}

function towers(out, options) {
  for (let p = 0; p < towerX.length; p++) {
    const x = towerX[p];
    const peak = towerTop[p];
    ellipses(
      out,
      'footing',
      x,
      0,
      [
        [0, 9.8, 13.7, 0],
        [6.1, 9.8, 13.1, 0],
        [30.7, 6.8, 10.75, 0],
      ],
      options.towerSides,
      base,
    );
    for (const side of [-1, 1]) {
      const sections = [
        [29.7, 6.3, 4.46, side * 5.2],
        [44.1, 5.9, 3.92, side * 8.7],
        [60.2, 5.4, 3.25, side * 12.1],
        [71.1, 4.6, 2.94, side * 13.0],
        [85.6, 4.0, 2.94, side * 11.75],
        [100.3, 3.7, 2.88, side * 8.42],
        [115.0, 3.4, 2.82, side * 4.78],
        [peak - 6.5, 3.3, 2.98, side * 1.76],
      ];
      const visible = sections.filter(
        (_, i) => i % options.towerStep === 0 || i === sections.length - 1,
      );
      ellipses(
        out,
        'pylon',
        x,
        0,
        visible,
        options.towerSides,
        side === 1 ? concrete : concreteEdge,
      );
    }
    ellipses(
      out,
      'pylon',
      x,
      0,
      [
        [peak - 31.5, 2.54, 0.86, 0],
        [peak - 21.0, 3.08, 1.65, 0],
        [peak - 8.8, 3.22, 4.3, 0],
        [peak - 4.1, 3.12, 3.46, 0],
        [peak, 2.69, 2.82, 0],
      ],
      options.towerSides,
      concrete,
    );
    for (const side of [-1, 1]) {
      const bound = side < 0 ? spanStart : spanEnd;
      for (let i = 0; i < 10; i += options.cableStep) {
        const landing = x + side * (33.2 + i * 15.4);
        if ((bound - landing) * side < 1) continue;
        const sourceY = peak - 30.4 + i * 2.48;
        const visibleThickness = options.cableStep === 1 ? 0.68 : 1.15;
        beam(
          out,
          'cable',
          [x + side * 1.35, sourceY, 0],
          [landing, roadY + 0.36, 0],
          visibleThickness,
          visibleThickness,
          stayRed,
        );
      }
    }
  }
}

function alongSpan(out, slot, y0, y1, z0, z1, tint, segments) {
  for (let i = 0; i < segments; i++) {
    const x0 = spanStart + ((spanEnd - spanStart) * i) / segments;
    const x1 = spanStart + ((spanEnd - spanStart) * (i + 1)) / segments;
    // The two mapped road ends differ by 30 cm. Lap the paved edge
    // over the end joint so neither carriageway has a crack.
    const lap = i + 1 === segments && slot === 'deck' && y1 === roadY ? 0.3 : 0;
    abox(out, slot, [x0, y0, z0], [x1 + lap, y1, z1], tint);
  }
}

function spans(out, options) {
  alongSpan(out, 'deck', roadY - 0.72, roadY, -12, 12, deck, options.deckSegments);
  alongSpan(out, 'deck', trackY, trackY + 0.68, -7.5, 7.5, deck, options.deckSegments);
  abox(
    out,
    'footing',
    [spanStart, roadY - 6.3, -12],
    [spanStart + 15, roadY - 0.67, 12],
    concreteEdge,
  );
  abox(out, 'footing', [spanEnd - 15, roadY - 6.3, -12], [spanEnd, roadY - 0.67, 12], concreteEdge);
  for (const side of [-1, 1]) {
    const outside = side * 11.62;
    const inside = side * 7.25;
    const lo = (z, width) => z - width / 2;
    const hi = (z, width) => z + width / 2;
    alongSpan(
      out,
      'truss',
      roadY - 1.46,
      roadY - 0.11,
      lo(outside, 0.79),
      hi(outside, 0.79),
      red,
      options.deckSegments,
    );
    alongSpan(
      out,
      'truss',
      trackY - 0.12,
      trackY + 0.82,
      lo(inside, 0.86),
      hi(inside, 0.86),
      red,
      options.deckSegments,
    );
    const count = options.bars;
    for (let i = 0; i < count; i++) {
      const x0 = spanStart + ((spanEnd - spanStart) * i) / count;
      const x1 = spanStart + ((spanEnd - spanStart) * (i + 1)) / count;
      const upper = [i % 2 === 0 ? x0 : x1, roadY - 0.91, outside];
      const lower = [i % 2 === 0 ? x1 : x0, trackY + 0.4, inside];
      beam(out, 'truss', upper, lower, 0.99, 0.73, red);
      if (options.deckDetail && i % 2 === 0) {
        beam(
          out,
          'truss',
          [x1, roadY - 0.72, outside],
          [x1, trackY + 0.39, inside],
          0.42,
          0.39,
          red,
        );
        beam(
          out,
          'truss',
          [x1, trackY - 0.22, -inside],
          [x1, trackY - 0.22, inside],
          0.35,
          0.39,
          red,
        );
      }
    }
    if (options.deckDetail) {
      abox(
        out,
        'rail',
        [spanStart, roadY + 0.88, lo(outside, 0.13)],
        [spanEnd, roadY + 1.02, hi(outside, 0.13)],
        railColor,
      );
      for (const z of [side * 2.03, side * 3.47])
        abox(
          out,
          'rail',
          [spanStart, trackY + 0.68, lo(z, 0.14)],
          [spanEnd, trackY + 0.85, hi(z, 0.14)],
          railColor,
        );
    }
    if (options.postPitch)
      for (let x = spanStart + options.postPitch; x < spanEnd; x += options.postPitch) {
        abox(
          out,
          'rail',
          [x - 0.087, roadY, lo(outside, 0.12)],
          [x + 0.087, roadY + 0.92, hi(outside, 0.12)],
          railColor,
        );
        abox(
          out,
          'deck',
          [x, roadY + 0.006, side * 5.15 - 0.045],
          [Math.min(x + 5, spanEnd), roadY + 0.019, side * 5.15 + 0.045],
          paint,
          { bottom: false },
        );
      }
  }
}

// The upper road runs from 232 to 251 m on a 150 m foundation datum.
// The 858 m truss ends 381 m east of the mapped bridge outline center.
function build(target, options) {
  const grade = 19 / 858;
  const draw =
    (method) =>
    (slot, ref, pts, normal, ...rest) => {
      const moved = pts.map(([x, y, z]) => [x - 48, y + (y < 7 ? 0 : 15.5 + grade * (x + 429)), z]);
      const [a, b, c] = normal;
      const u = a - (pts[0][1] < 7 ? 0 : b * grade);
      const scale = Math.sqrt(u * u + b * b + c * c) || 1;
      target[method](slot, ref, moved, [u / scale, b / scale, c / scale], ...rest);
    };
  const out = {
    addQuad: draw('addQuad'),
    addTriangle: draw('addTriangle'),
    addConvexPolygon: draw('addConvexPolygon'),
  };
  spans(out, options);
  towers(out, options);
}

export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => build(out, detail.skyline),
  buildDistrict: (out) => build(out, detail.district),
  buildStreet: (out) => build(out, detail.street),
  buildCloseup: (out) => build(out, detail.closeup),
});
