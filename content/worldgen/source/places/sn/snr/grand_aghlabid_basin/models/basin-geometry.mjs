import {
  fan,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.89 },
  apron: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  water: {
    slot: 'roof',
    localRef: 'palette:#4f8287',
    name: 'Standing reservoir water',
    roughness: 0.24,
    metallic: 0.12,
  },
};

const tau = Math.PI * 2;
const at = ([x, z], y) => [x, y, z];
const polar = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
const ring = (start, count, radius) =>
  Array.from({ length: count }, (_, i) => polar(start - (i * tau) / count, radius));
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const limestone = rgb('c5b897');
const lime = rgb('d3c4a5');
const damp = rgb('80765d');
const earth = rgb('9b9179');
const waterTint = rgb('8eb7b5');

/** Connect two rings in the same direction. Positive ring slope faces up on the outside. */
function strip(out, slot, lower, upper, y0, y1, color) {
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    quad4(out, slot, at(lower[i], y0), at(lower[j], y0), at(upper[j], y1), at(upper[i], y1), color);
  }
}

function inlet(out, a, b, bottom, top, level) {
  const F = wallFace(b, a);
  const center = F.length * 0.5;
  const radius = Math.min(F.length * 0.25, 0.78);
  const sill = -0.79;
  const spring = -0.11;
  const arch = roundArch(radius, level === 3 ? 10 : 6).map(([x, y]) => [
    center + x,
    spring + y * 0.72,
  ]);
  const left = center - radius;
  const right = center + radius;
  const face = (x0, x1, lo, hi) =>
    quad4(out, 'plaster', F.P(x0, lo), F.P(x1, lo), F.P(x1, hi), F.P(x0, hi), lime);
  face(0, left, bottom, top);
  face(right, F.length, bottom, top);
  face(left, right, bottom, sill);
  for (let i = 1; i < arch.length; i++) {
    const [[x0, y0], [x1, y1]] = arch.slice(i - 1, i + 1);
    quad4(out, 'plaster', F.P(x0, y0), F.P(x1, y1), F.P(x1, top), F.P(x0, top), lime);
  }

  const reveal = [[left, sill], ...arch, [right, sill]];
  const shadow = rgb('756951');
  const depth = -0.83;
  for (let i = 1; i < reveal.length; i++) {
    const [[x0, y0], [x1, y1]] = reveal.slice(i - 1, i + 1);
    quad4(
      out,
      'stone',
      F.P(x0, y0),
      F.P(x0, y0, depth),
      F.P(x1, y1, depth),
      F.P(x1, y1),
      limestone,
    );
  }
  quad4(
    out,
    'stone',
    F.P(left, sill, depth),
    F.P(left, sill),
    F.P(right, sill),
    F.P(right, sill, depth),
    limestone,
  );
  fan(
    out,
    'stone',
    reveal.toReversed().map(([x, y]) => F.P(x, y, depth)),
    shadow,
  );
}

function buttresses(out, count, stride, start, wallRadius, radius, base, top, level) {
  const sides = [4, 6, 8, 12][level];
  for (let i = 0; i < count; i += stride) {
    const angle = start + (i * tau) / count;
    const foot = polar(angle, wallRadius);
    const tint = mix(limestone, lime, 0.5 + Math.cos(i * 1.77) * 0.29);
    const h = top - base;
    const profile = [
      [base, radius, radius],
      [top - Math.min(radius * 0.62, h * 0.72), radius * 0.92, radius * 0.92],
      [top - Math.min(radius * 0.16, h * 0.22), radius * 0.56, radius * 0.56],
      [top, 0, 0],
    ];
    const layers = level === 0 ? [profile[0], profile[3]] : profile;
    lathe(out, 'plaster', foot, layers, sides, tint, { capTop: false, rotation: angle });
  }
}

function waterSurface(out, points, level, y) {
  if (level < 2) {
    fan(
      out,
      'water',
      points.map((p) => at(p, y)),
      waterTint,
    );
    return;
  }
  const shallow = rgb('87aaa1');
  const seam = (i) => 0.978 + 0.009 * Math.sin((i * tau * 5) / points.length);
  const waterline = points.map((p, i) => p.map((v) => v * seam(i)));
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    quad4(
      out,
      'water',
      at(points[i], y),
      at(points[j], y),
      at(waterline[j], y),
      at(waterline[i], y),
      mix(waterTint, shallow, 0.55 + 0.3 * Math.sin((i * tau * 3) / points.length)),
    );
  }
  fan(
    out,
    'water',
    waterline.map((p) => at(p, y)),
    waterTint,
  );
}

export function buildBasin(out, site, level) {
  const { radius, innerCount, outerCount, inletAngle, wallTop, waterY, floorY } = site;
  const facets = site.pier ? [24, 40, 64, 96][level] : [17, 34, 51, 68][level];
  const start = inletAngle + Math.PI / facets;
  const outside = ring(start, facets, radius + 1.57);
  const coping = ring(start, facets, radius + 1.22);
  const inside = ring(start, facets, radius);
  const bed = ring(start, facets, radius - 0.49);
  const apron = ring(start, facets, radius + 4.7);
  const wetTop = waterY + 0.17;

  strip(out, 'apron', apron, outside, -0.21, 0.035, earth);
  strip(out, 'apron', apron, apron, floorY, -0.21, earth);
  strip(out, 'plaster', outside, coping, -0.32, wallTop - 0.075, lime);
  strip(out, 'stone', coping, inside, wallTop - 0.075, wallTop, limestone);
  strip(out, 'plaster', bed.toReversed(), inside.toReversed(), floorY, wetTop, damp);

  for (let i = 0; i < inside.length; i++) {
    const a = inside[i];
    const b = inside[(i + 1) % inside.length];
    if (i === 0 && level >= 2) {
      inlet(out, a, b, wetTop, wallTop, level);
    } else {
      quad4(out, 'plaster', at(b, wetTop), at(a, wetTop), at(a, wallTop), at(b, wallTop), lime);
    }
  }
  fan(
    out,
    'stone',
    bed.map((p) => at(p, floorY)),
    damp,
  );
  const waterRing = inside.map((p) => p.map((value) => value * (1 - 0.022 / radius)));
  waterSurface(out, waterRing, level, waterY);
  buttresses(
    out,
    innerCount,
    [4, 2, 1, 1][level],
    inletAngle + Math.PI / innerCount,
    radius + 0.07,
    0.77,
    floorY + 0.02,
    wallTop - 0.22,
    level,
  );
  buttresses(
    out,
    outerCount,
    [6, 3, 2, 1][level],
    inletAngle + 0.082,
    radius + 1.42,
    0.89,
    0.018,
    wallTop - 0.02,
    level,
  );

  if (site.pier) {
    const height = wallTop + 0.1;
    const base = [
      [floorY, 2.65, 2.65],
      [waterY - 0.2, 2.65, 2.65],
      [waterY - 0.17, 1.48, 1.48],
      [height, 1.48, 1.48],
    ];
    lathe(out, 'stone', [0, 0], base, 8, limestone, { rotation: Math.PI / 8 });
    if (level >= 2) {
      for (let i = 0; i < 8; i++) {
        const angle = (i * tau) / 8;
        lathe(
          out,
          'plaster',
          polar(angle, 1.44),
          [
            [waterY - 0.3, 0.2, 0.2],
            [height - 0.04, 0.2, 0.2],
          ],
          6,
          lime,
          { rotation: angle },
        );
      }
    }
  }
}
