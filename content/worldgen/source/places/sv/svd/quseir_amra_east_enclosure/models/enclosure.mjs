import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const { east, length, width } = JSON.parse(
  readFileSync(new URL('../enclosure-plan.json', import.meta.url)),
);
const halfWidth = width / 2,
  halfLength = length / 2;
const floor = -0.62,
  thickness = 0.55;
const limestone = ['c5aa7d', 'ccb185', 'd1b48b', 'bca378', 'c6ae83', 'c3a878', 'b59c71'].map(rgb);
const roughStone = ['c0a381', 'bda484', 'ae9570', 'b79a70', 'c5ac8a'].map(rgb);
const mortar = rgb('ac936d'),
  dust = rgb('bba483');
export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  worn: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  court: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
};

const rotate = ([x, y, z]) => [east[0] * x - east[1] * z, y, east[1] * x + east[0] * z];
function oriented(out) {
  const wrap = (method) => (slot, ref, points, normal, uv, color) =>
    out[method](slot, ref, points.map(rotate), rotate(normal), uv, color);
  return {
    addQuad: wrap('addQuad'),
    addTriangle: wrap('addTriangle'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}

function wallRun(out, axis, inner, outer, start, end, top, tier, seed) {
  const point = (u, y, d) => (axis === 'x' ? [d, y, u] : [u, y, d]);
  function block(u0, u1, y0, y1, d0, d1, slot, tint) {
    const a = point(u0, y0, d0),
      b = point(u1, y1, d1);
    box(
      out,
      slot,
      a.map((v, i) => Math.min(v, b[i])),
      a.map((v, i) => Math.max(v, b[i])),
      tint,
    );
  }
  const side = Math.sign(outer - inner);
  const bodyTop = top - 0.3;
  block(
    start,
    end,
    floor - 0.15,
    bodyTop,
    inner + side * 0.035,
    outer - side * 0.052,
    'ashlar',
    mortar,
  );

  function hewnFace(a, b, y0, y1, face, base, direction, color, slot, number) {
    const corner = Math.min(0.047, (b - a) * 0.092, (y1 - y0) * 0.14);
    const at = ([u, y], d) => point(u, y, d);
    const outline = [
      [a, y0],
      [b, y0],
      [b, y1],
      [a, y1],
    ];
    const facePoints = [
      [a + corner, y0 + corner * 0.45],
      [b - corner * 0.52, y0 + corner],
      [b - corner, y1 - corner * 0.63],
      [a + corner * 0.8, y1 - corner],
    ];
    const cut = facePoints.map((p, i) => at(p, face - direction * 0.004 * ((i * 7 + number) % 3)));
    const root = outline.map((p) => at(p, base));
    const normal = axis === 'x' ? [direction, 0, 0] : [0, 0, direction];
    if ((axis === 'x' ? 1 : -1) * direction > 0) {
      cut.reverse();
      root.reverse();
    }
    out.addQuad(slot, 'palette:#ffffff', cut, normal, [], color);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      const points = [root[i], root[next], cut[next], cut[i]];
      out.addQuad(slot, 'palette:#ffffff', points, normalFor(...points), [], color);
    }
  }
  const rows = [1, 4, 7, 7][tier];
  const columns = Math.max(1, Math.ceil((end - start) / [1.35, 0.86, 0.61, 0.53][tier]));
  const step = (end - start) / columns,
    rise = (bodyTop - floor) / rows;
  for (let row = 0; row <= rows; row++) {
    const crest = row === rows;
    const cuts = [
      start,
      ...Array.from(
        { length: columns - 1 },
        (_, i) => start + (i + 1) * step + step * ((((row * 11 + i * 7 + seed * 3) % 13) - 6) / 21),
      ),
      end,
    ];
    for (let i = 0; i < columns; i++) {
      const number = i * 43 + row * 17 + seed * 11;
      const bottom = floor + row * rise + 0.008 + rise * (((number % 7) - 3) * 0.017);
      const y1 = crest
        ? top - 0.092 * (number % 4)
        : floor +
          (row + 1) * rise -
          0.008 +
          rise * (((((row + 1) * 17 + i * 43 + seed * 11) % 7) - 3) * 0.017);
      const a = cuts[i] + 0.012,
        b = cuts[i + 1] - 0.012;
      const color = limestone[number % limestone.length];
      const slot = crest && number % 3 !== 0 ? 'worn' : 'ashlar';
      if (crest) {
        block(a, b, bodyTop - 0.022, y1, inner + side * 0.014, outer - side * 0.021, slot, color);
      } else if (tier < 2) {
        block(a, b, bottom, y1, outer - side * 0.059, outer - side * 0.013, slot, color);
      } else {
        hewnFace(
          a,
          b,
          bottom,
          y1,
          outer - side * (0.006 + 0.006 * (number % 5)),
          outer - side * 0.066,
          side,
          color,
          slot,
          number,
        );
        hewnFace(
          a,
          b,
          bottom,
          y1,
          inner + side * (0.008 + 0.006 * (number % 4)),
          inner + side * 0.055,
          -side,
          limestone[(number + 3) % limestone.length],
          slot,
          number + 11,
        );
      }
    }
  }
}

function voussoirs(out, tier) {
  const center = 0.27,
    shoulder = 1.03,
    radius = 0.76,
    ring = 0.28,
    top = 2.52;
  const segments = [8, 12, 18, 23][tier];
  const west = -halfWidth,
    inner = west + thickness;
  const p = (angle, r) => [shoulder + Math.sin(angle) * r, center + Math.cos(angle) * r];
  const vertex = (x, [y, z]) => [x, y, z];
  function quad(slot, points, tint) {
    out.addQuad(slot, 'palette:#ffffff', points, normalFor(...points), [], tint);
  }
  function prism(slot, polygon, front, back, tint) {
    const face = polygon.map((yz) => vertex(front, yz));
    const rim = normalFor(...face)[0] > 0 ? [...polygon].reverse() : polygon;
    quad(
      slot,
      rim.map((yz) => vertex(front, yz)),
      tint,
    );
    quad(
      slot,
      [...rim].reverse().map((yz) => vertex(back, yz)),
      tint,
    );
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i],
        b = rim[(i + 1) % rim.length];
      quad(slot, [vertex(front, b), vertex(front, a), vertex(back, a), vertex(back, b)], tint);
    }
  }
  for (let i = 0; i < segments; i++) {
    const start = (Math.PI * i) / segments,
      end = (Math.PI * (i + 1)) / segments;
    const a = p(start, radius),
      b = p(end, radius),
      c = p(end, radius + ring),
      d = p(start, radius + ring);
    prism('ashlar', [a, b, c, d], west + 0.06, inner - 0.04, mortar);
    prism(
      'ashlar',
      [d, c, [top - 0.032, c[1]], [top - 0.032, d[1]]],
      west + 0.033,
      inner - 0.022,
      limestone[2],
    );
    if (tier) {
      const gap = 0.007,
        a1 = p(start + gap, radius - 0.008),
        b1 = p(end - gap, radius - 0.008);
      const c1 = p(end - gap, radius + ring + 0.017 * (i % 3)),
        d1 = p(start + gap, radius + ring + 0.017 * (i % 3));
      prism(
        'worn',
        [a1, b1, c1, d1],
        west + 0.004,
        inner - 0.007,
        limestone[(i * 3 + 2) % limestone.length],
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = center - radius - ring + ((radius + ring) * 2 * i) / 5;
    const b = center - radius - ring + ((radius + ring) * 2 * (i + 1)) / 5;
    box(
      out,
      'worn',
      [west + 0.021, top - 0.044, a + 0.011],
      [inner - 0.016, top + 0.051 * (i % 3), b - 0.014],
      roughStone[(i + 1) % roughStone.length],
    );
  }
  for (const side of [-1, 1]) {
    const outer = center + side * (radius + ring + 0.045),
      jamb = center + side * radius;
    box(
      out,
      'ashlar',
      [west + 0.012, floor - 0.12, Math.min(outer, jamb)],
      [inner - 0.012, shoulder, Math.max(outer, jamb)],
      limestone[1],
    );
  }
  // The exterior sill reaches the sampled ground just inside the western cut edge.
  for (const [offset, run, height] of [
    [0.017, 0.174, 0.096],
    [0.186, 0.176, -0.154],
    [0.358, 0.181, -0.398],
  ]) {
    box(
      out,
      'worn',
      [west + offset, floor - 0.08, center - radius - 0.014],
      [west + offset + run, height, center + radius + 0.014],
      roughStone[1],
    );
  }
  wallRun(out, 'x', inner, west, -halfLength, center - radius - ring + 0.001, top, tier, 2);
  wallRun(out, 'x', inner, west, center + radius + ring - 0.001, halfLength, top + 0.19, tier, 6);
}

function build(target, tier) {
  const out = oriented(target);
  box(
    out,
    'court',
    [-halfWidth + 0.025, floor - 0.16, -halfLength + 0.025],
    [halfWidth - 0.025, floor, halfLength - 0.025],
    dust,
  );
  voussoirs(out, tier);
  wallRun(
    out,
    'z',
    -halfLength + thickness,
    -halfLength,
    -halfWidth + thickness,
    halfWidth,
    1.95,
    tier,
    3,
  );
  wallRun(
    out,
    'z',
    halfLength - thickness,
    halfLength,
    -halfWidth + thickness,
    halfWidth,
    2.3,
    tier,
    4,
  );
  const doorA = -2.15,
    doorB = -0.87;
  wallRun(
    out,
    'x',
    halfWidth - thickness,
    halfWidth,
    -halfLength + thickness,
    doorA,
    2.68,
    tier,
    4,
  );
  wallRun(out, 'x', halfWidth - thickness, halfWidth, doorB, halfLength - thickness, 2.32, tier, 6);
  for (let index = 0; index < 3; index++) {
    const x = halfWidth - 0.99 + index * 0.325,
      top = floor + (index + 1) * 0.199;
    box(
      out,
      'worn',
      [x, floor - 0.03, doorA + 0.044],
      [x + 0.334, top, doorB - 0.041],
      roughStone[index],
    );
  }
  for (let index = 0; index < (tier < 2 ? 4 : 13); index++) {
    const a = -halfLength + 0.38 + ((index * 137) % 610) * 0.01;
    const x = halfWidth - 0.34 - ((index * 9) % 12) * 0.034;
    if (a > doorA - 0.18 && a < doorB + 0.46) continue;
    const size = 0.12 + (index % 4) * 0.027;
    box(
      out,
      'worn',
      [x - size, floor - 0.012, a - size],
      [x + size, floor + 0.1 + (index % 3) * 0.05, a + size],
      roughStone[index % roughStone.length],
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
