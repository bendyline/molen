/**
 * Convention wing: a star-screened hall under a flat roof that flares out on all four sides, and
 * the slanted drop-off canopy on its northeast side. Proportions follow two open photographs.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  screen: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.82, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.68, metallic: 0.22 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.16 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
};

const stone = rgb('b4b1a8');
const paving = rgb('a5a29a');
const pearl = ['dcdad2', 'd3d1c9', 'e4e2da', 'cbc9c1'].map(rgb);
const hole = rgb('45484b');
const middle = rgb('b5b5b0');
const lattice = rgb('8f867b');
const soffit = ['5f554c', '665b51', '584f47'].map(rgb);
const copper = ['6f5848', '775f4e', '685243'].map(rgb);
const shade = rgb('4d4843');
const display = rgb('c6d3dd');
const roof = rgb('b9b8b2');
const fascia = rgb('d2d0c8');
const rail = rgb('5d5f60');
const glass = ['3f4d53', '45545a', '4b5b62'].map(rgb);

export const footingY = -3.5;
/** Roof edge on the mapped outline; the hall stands back under it by the same step all round. */
const ROOF = [87.2, 46.2];
const HALL = [73.6, 32.6];
const Y = { terrace: 3.2, low: 9.6, podium: 13.6, band: 17.2, middle: 21.4, hall: 25.6, eave: 40.9, top: 41.75 };
/** Drop-off canopy: slanted underside from a low foot to a sharp tip. */
const FOOT = [109, 2.6];
const TIP = [128, 21.7];
const STEP_X = 106.7;
const STEPS = 7;
const CANOPY_BACK = -46.2;

const levels = {
  skyline: { rays: 0, relief: false, trusses: 0, stairs: 1, rails: false, bays: 1 },
  district: { rays: 1, relief: false, trusses: 24, stairs: 5, rails: false, bays: 5 },
  street: { rays: 8, relief: true, trusses: 8, stairs: 10, rails: true, bays: 10 },
  closeup: { rays: 16, relief: true, trusses: 8, stairs: 20, rails: true, bays: 10 },
};

/** Rectangle on a facade plane. */
const face = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** One perforated star of the folded cladding: dark slits round a plain middle. */
function star(out, F, u, y, w, h, tier) {
  const cu = u + w / 2;
  const cy = y + h / 2;
  if (tier.rays === 1) {
    fan(
      out,
      'screen',
      [
        [cu, y + h * 0.08],
        [u + w * 0.92, cy],
        [cu, y + h * 0.92],
        [u + w * 0.08, cy],
      ].map(([a, b]) => F.P(a, b, 0.05)),
      middle,
    );
    return;
  }
  const at = (radius, angle) =>
    F.P(cu + Math.cos(angle) * radius * w, cy + Math.sin(angle) * radius * h, 0.05);
  const width = (Math.PI * 0.56) / tier.rays;
  for (let i = 0; i < tier.rays; i++) {
    const angle = ((i + 0.5) / tier.rays) * Math.PI * 2;
    // Rays reach further into the corners than to the sides of the square cell.
    const reach = 0.47 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
    if (tier.rays > 8)
      quad4(
        out,
        'screen',
        at(0.15, angle),
        at(reach * 0.72, angle - width),
        at(reach, angle),
        at(reach * 0.72, angle + width),
        hole,
      );
    else tri(out, 'screen', at(0.13, angle), at(reach, angle - width), at(reach, angle + width), hole);
  }
}

/** Closed panels of the same cladding, folded to a low pyramid. */
function pyramid(out, F, u, y, w, h, index) {
  const corners = [F.P(u, y, 0.02), F.P(u + w, y, 0.02), F.P(u + w, y + h, 0.02), F.P(u, y + h, 0.02)];
  const apex = F.P(u + w * (index % 2 ? 0.36 : 0.64), y + h * 0.5, 0.42);
  for (let i = 0; i < 4; i++)
    tri(out, 'screen', corners[i], corners[(i + 1) % 4], apex, pearl[(i + index) % 4]);
}

/** Cladding rows on a facade; `open(column, columns, row)` says where a cell is a star. */
function cladding(out, F, u0, u1, rows, tier, open) {
  if (!tier.rays) return;
  for (const [r, [y0, y1]] of rows.entries()) {
    const n = Math.max(1, Math.round((u1 - u0) / 4));
    const w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) {
      const u = u0 + i * w;
      if (open(i, n, r)) star(out, F, u, y0, w, y1 - y0, tier);
      else if (tier.relief)
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          pyramid(out, F, u + (a * w) / 2, y0 + (b * (y1 - y0)) / 2, w / 2, (y1 - y0) / 2, i + a + b);
    }
  }
}

const everyStar = () => true;
const mostlyClosed = (i, n) => i < 2 || i > n - 3 || i % 7 === 3;

function hall(out, tier) {
  const [X, Z] = HALL;
  const front = wallFace([-X, Z], [X, Z]);
  const northeast = wallFace([X, Z], [X, -Z]);
  const back = wallFace([X, -Z], [-X, -Z]);
  const southwest = wallFace([-X, -Z], [-X, Z]);

  // Closed base below the terrace, and the inner building behind the open levels.
  abox(out, 'ground', [-X, footingY, -Z], [X, Y.terrace, Z], stone);
  abox(out, 'bronze', [-X + 5, Y.terrace, -Z + 0.3], [X - 1.2, Y.band, Z - 9], shade, { bottom: false });
  // Upper hall with its two rows of cladding; the underside is the ceiling of the open levels.
  abox(out, 'screen', [-X, Y.band, -Z], [X, Y.hall, Z], pearl[0]);
  quad4(
    out,
    'bronze',
    [-X + 0.3, Y.band - 0.04, -Z + 0.3],
    [X - 0.3, Y.band - 0.04, -Z + 0.3],
    [X - 0.3, Y.band - 0.04, Z - 0.3],
    [-X + 0.3, Y.band - 0.04, Z - 0.3],
    soffit[2],
  );
  const upper = [
    [Y.middle, Y.hall],
    [Y.band, Y.middle],
  ];
  for (const F of [front, northeast, back, southwest])
    cladding(out, F, 0.3, F.length - 0.3, upper, tier, (i, n, r) => r === 0 || mostlyClosed(i, n));

  // Northeast wall runs down to the canopy roof without an opening.
  abox(out, 'screen', [X - 1.4, Y.terrace, -Z], [X, Y.band, Z], pearl[1], { bottom: false });
  cladding(out, northeast, 0.3, northeast.length - 0.3, [[Y.podium, Y.band]], tier, everyStar);

  // Southwest: low star wall that steps up towards the front, a pale panel and an open gallery.
  abox(out, 'screen', [-X, Y.terrace, -Z], [-X + 5, Y.low, Z - 1.4], pearl[1], { bottom: false });
  abox(out, 'screen', [-X, Y.low, -10], [-X + 5, Y.podium, Z - 1.4], pearl[1], { bottom: false });
  abox(out, 'screen', [-X, Y.low, -14], [-X + 5, 11.6, -10], pearl[1], { bottom: false });
  abox(out, 'edge', [-X, Y.low, -Z], [-X + 1.2, Y.band, -23], display, { bottom: false });
  fbox(out, 'ground', southwest, 0, southwest.length, footingY, 1.6, 0, 0.25, stone);
  cladding(
    out,
    southwest,
    0.3,
    southwest.length - 0.3,
    [
      [1.6, 5.6],
      [5.6, Y.low],
    ],
    tier,
    (i, n) => i > 2 && i < n - 2,
  );
  cladding(out, southwest, 22.6, southwest.length - 0.3, [[Y.low, Y.podium]], tier, everyStar);

  // Front: pale panel at the southwest end, wide entrance opening, star wall at the northeast end.
  const lowRows = [
    [Y.terrace, 5.6],
    [5.6, Y.low],
  ];
  abox(out, 'screen', [-X, Y.terrace, Z - 1.4], [-60, Y.low, Z], pearl[1], { bottom: false });
  abox(out, 'edge', [-X, Y.low, Z - 1.3], [-60, Y.band, Z + 0.12], display);
  cladding(out, front, 0.3, 13.3, lowRows, tier, () => false);
  abox(out, 'screen', [34, Y.terrace, Z - 1.4], [38, 11.6, Z], pearl[1], { bottom: false });
  abox(out, 'screen', [38, Y.terrace, Z - 1.4], [X, Y.podium, Z], pearl[1], { bottom: false });
  abox(out, 'screen', [65, Y.podium, Z - 1.4], [X, Y.band, Z], pearl[1], { bottom: false });
  abox(out, 'edge', [39, 12.4, Z - 1.3], [65, Y.band, Z + 0.12], display);
  cladding(out, front, X + 34.2, front.length, lowRows, tier, (i, n) => i > 2);
  cladding(out, front, X + 38, front.length, [[Y.low, 12.35]], tier, (i) => i > 1);
  cladding(out, front, X + 65.4, front.length - 0.3, [[Y.podium, Y.band]], tier, everyStar);

  // Entrance glass, set back under the hall.
  const G = wallFace([-60, Z - 8.9], [34, Z - 8.9]);
  const bays = tier.relief ? 24 : tier.rays ? 12 : 1;
  for (let i = 0; i < bays; i++) {
    const u0 = (G.length * i) / bays;
    const u1 = (G.length * (i + 1)) / bays;
    const rows = tier.relief ? 4 : 1;
    for (let k = 0; k < rows; k++) {
      const y0 = Y.terrace + 0.1 + (12.6 * k) / rows;
      const pad = bays > 1 ? 0.09 : 0;
      face(out, 'glazing', G, u0 + pad, u1 - pad, y0 + pad, y0 + 12.6 / rows - pad, 0.05, glass[(i + 2 * k) % 3]);
    }
  }
  if (tier.relief)
    for (let i = 0; i <= 8; i++) {
      const u = (G.length * i) / 8;
      fbox(out, 'edge', G, u - 0.35, u + 0.35, Y.terrace, Y.band - 0.04, 0.1, 0.8, lattice);
    }

  // Low link to the foyer behind the hall, under the roof edge.
  abox(out, 'screen', [-X, footingY, -ROOF[1]], [X, Y.podium, -Z], pearl[1], { bottom: false });
  const link = wallFace([-X, -ROOF[1]], [-X, -Z]);
  cladding(out, link, 0.3, link.length - 0.3, [[Y.low, Y.podium]], tier, everyStar);
  for (const F of [back])
    face(out, 'wall', F, 0.3, F.length - 0.3, Y.podium + 0.1, Y.band - 0.1, 0.05, pearl[3]);
}

/** Flat roof whose underside rises outwards from the hall to a thin edge. */
function flare(out, tier) {
  const [X, Z] = HALL;
  const [RX, RZ] = ROOF;
  const inner = [
    [-X, Z],
    [X, Z],
    [X, -Z],
    [-X, -Z],
  ];
  const outer = [
    [-RX, RZ],
    [RX, RZ],
    [RX, -RZ],
    [-RX, -RZ],
  ];
  const at = (p, y) => [p[0], y, p[1]];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  quad4(out, 'edge', ...outer.map((p) => at(p, Y.top)), roof);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const [a, b] = [at(inner[i], Y.hall), at(inner[j], Y.hall)];
    const [c, d] = [at(outer[i], Y.eave), at(outer[j], Y.eave)];
    quad4(out, 'edge', c, d, at(outer[j], Y.top), at(outer[i], Y.top), fascia);
    const strips = tier.relief ? 3 : 1;
    for (let k = 0; k < strips; k++) {
      const [s, t] = [k / strips, (k + 1) / strips];
      quad4(out, 'bronze', mix(a, c, s), mix(b, d, s), mix(b, d, t), mix(a, c, t), soffit[(i + k) % 3]);
    }
    if (!tier.trusses) continue;
    // Steel lattice below the skin: V struts, level rails and the corner ridge.
    const length = 2 * (i % 2 ? RZ : RX);
    const n = Math.round(length / tier.trusses);
    const out3 = i % 2 ? [Math.sign(outer[i][0]), -0.9, 0] : [0, -0.9, Math.sign(outer[i][1])];
    const drop = (p, m = 0.22) => p.map((v, q) => v + out3[q] * m);
    const thick = tier.relief ? 0.3 : 0.7;
    for (let k = 0; k < n; k++) {
      const top = drop(mix(c, d, (k + 0.5) / n));
      beam(out, 'edge', drop(mix(a, b, k / n)), top, thick, thick, lattice);
      beam(out, 'edge', drop(mix(a, b, (k + 1) / n)), top, thick, thick, lattice);
    }
    if (tier.relief)
      for (const t of [0.33, 0.66, 0.97])
        beam(out, 'edge', drop(mix(a, c, t)), drop(mix(b, d, t)), 0.22, 0.22, lattice);
    beam(out, 'edge', drop(a, 0.1), drop(c, 0.1), 0.4, 0.4, fascia);
  }
}

/** Drop-off canopy: star-clad gable with a stepped top over a slanted copper underside. */
function dropOff(out, tier) {
  const [X, Z] = HALL;
  const rise = (Y.podium - TIP[1]) / -STEPS;
  const run = (TIP[0] - 6.6 - STEP_X) / STEPS;
  const slant = (x) => (x <= FOOT[0] ? FOOT[1] : FOOT[1] + ((x - FOOT[0]) / (TIP[0] - FOOT[0])) * (TIP[1] - FOOT[1]));
  // Upper outline as [x from, x to, height].
  const top = [[X, STEP_X, Y.podium]];
  if (tier.rays)
    for (let i = 0; i < STEPS; i++)
      top.push([STEP_X + i * run, STEP_X + (i + 1) * run, Y.podium + (i + 1) * rise]);
  else top.push([STEP_X, STEP_X + STEPS * run, 0]);
  top.push([STEP_X + STEPS * run, TIP[0], TIP[1]]);
  const from = (part) => (part[2] ? part[2] : Y.podium);
  const to = (part) => (part[2] ? part[2] : TIP[1]);

  for (const side of [1, -1]) {
    const z = side > 0 ? Z : CANOPY_BACK;
    const F = side > 0 ? wallFace([X, z], [TIP[0], z]) : wallFace([TIP[0], z], [X, z]);
    const u = (x) => (side > 0 ? x - X : TIP[0] - x);
    const polygon = (points, slot, color, d = 0) => {
      const q = points.map(([x, y]) => F.P(u(x), y, d));
      fan(out, slot, side > 0 ? q : q.reverse(), color);
    };
    for (const part of top) {
      const cuts = part[0] < FOOT[0] && part[1] > FOOT[0] ? [part[0], FOOT[0], part[1]] : [part[0], part[1]];
      const height = (x) => from(part) + ((x - part[0]) / (part[1] - part[0])) * (to(part) - from(part));
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [a, b] = [cuts[i], cuts[i + 1]];
        const ring = [
          [a, slant(a)],
          [b, slant(b)],
          [b, height(b)],
        ];
        if (height(a) - slant(a) > 0.01) ring.push([a, height(a)]);
        if (b === TIP[0]) ring.splice(1, 2, [b, TIP[1]]);
        polygon(ring, 'screen', pearl[1]);
      }
    }
    // Cladding cells that lie fully inside the gable: stars near the hall, closed folds at the tip.
    if (tier.relief) {
      const cell = 4;
      for (let x = X + 0.4; x + cell <= TIP[0]; x += cell)
        for (let y = 5.6 - cell; y < TIP[1]; y += cell) {
          const inside = (px, py) =>
            py >= slant(px) + 0.25 && py <= (top.find((p) => px <= p[1])?.[2] ?? 0) + 0.001;
          const all = (w) => (px, py) =>
            [
              [px, py],
              [px + w, py],
              [px, py + w],
              [px + w, py + w],
            ].every(([a, b]) => inside(a, b));
          const left = (px, w) => (side > 0 ? u(px) : u(px + w));
          if (x < 100 && all(cell)(x, y)) star(out, F, left(x, cell), y, cell, cell, tier);
          else
            for (const [a, b] of [
              [0, 0],
              [2, 0],
              [0, 2],
              [2, 2],
            ])
              if (all(2)(x + a, y + b)) pyramid(out, F, left(x + a, 2), y + b, 2, 2, a + b);
        }
      // Pale frame along the slanted edge.
      polygon(
        [
          [FOOT[0], FOOT[1]],
          [TIP[0], TIP[1]],
          [TIP[0] - 1.1, TIP[1]],
          [FOOT[0] - 1.1, FOOT[1]],
        ],
        'edge',
        middle,
        0.06,
      );
    }
  }

  // Roof treads and risers through the whole depth.
  for (const [i, part] of top.entries()) {
    quad4(
      out,
      'edge',
      [part[0], from(part), Z],
      [part[1], to(part), Z],
      [part[1], to(part), CANOPY_BACK],
      [part[0], from(part), CANOPY_BACK],
      roof,
    );
    const before = i ? to(top[i - 1]) : from(part);
    if (from(part) - before > 0.01)
      quad4(
        out,
        'screen',
        [part[0], before, CANOPY_BACK],
        [part[0], before, Z],
        [part[0], from(part), Z],
        [part[0], from(part), CANOPY_BACK],
        pearl[1],
      );
  }
  // Copper-brown underside in bays, with pale ribs.
  const along = (t, z, m = 0) => {
    const x = FOOT[0] + (TIP[0] - FOOT[0]) * t;
    return [x + 0.71 * m, slant(x) - 0.71 * m, z];
  };
  const depth = Z - CANOPY_BACK;
  for (let i = 0; i < tier.bays; i++) {
    const z0 = Z - (depth * i) / tier.bays;
    const z1 = Z - (depth * (i + 1)) / tier.bays;
    quad4(out, 'bronze', along(0, z0), along(0, z1), along(1, z1), along(1, z0), copper[i % 3]);
  }
  quad4(
    out,
    'bronze',
    [X, FOOT[1], CANOPY_BACK],
    [FOOT[0], FOOT[1], CANOPY_BACK],
    [FOOT[0], FOOT[1], Z],
    [X, FOOT[1], Z],
    copper[2],
  );
  if (tier.rays) {
    for (let i = 0; i <= tier.bays; i++) {
      const z = Math.min(Z - 0.3, Math.max(CANOPY_BACK + 0.3, Z - (depth * i) / tier.bays));
      beam(out, 'edge', along(0.01, z, 0.1), along(0.985, z, 0.1), 0.42, 0.24, lattice);
      if (tier.relief) abox(out, 'ground', [FOOT[0] - 1.1, footingY, z - 0.28], [FOOT[0] - 0.1, FOOT[1], z + 0.28], stone, { bottom: false });
    }
    if (tier.relief)
      for (let k = 1; k < 7; k++)
        beam(out, 'edge', along(k / 7, Z - 0.3, 0.06), along(k / 7, CANOPY_BACK + 0.3, 0.06), 0.14, 0.14, lattice);
  }

  // Ground floor below the canopy.
  abox(out, 'bronze', [X, footingY, CANOPY_BACK + 1.6], [104, FOOT[1], Z - 1.6], shade, { bottom: false });
  const D = wallFace([104, Z - 1.6], [104, CANOPY_BACK + 1.6]);
  const doors = tier.relief ? 20 : 1;
  for (let i = 0; i < doors; i++) {
    const w = D.length / doors;
    face(out, 'glazing', D, i * w + 0.12, (i + 1) * w - 0.12, 0.1, FOOT[1] - 0.2, 0.05, glass[i % 3]);
  }
}

/** Raised terrace before the entrance, with a broad stair and a ramp towards the drop-off side. */
function terrace(out, tier) {
  const Z = HALL[1];
  const front = 50;
  abox(out, 'ground', [-78, footingY, Z], [74, Y.terrace, front], paving, { bottom: false });
  abox(out, 'ground', [74, Y.terrace - 0.7, Z], [104.5, Y.terrace, front], paving);
  if (tier.rays)
    for (const x of [82, 92, 103.4])
      for (const z of [front - 1]) abox(out, 'ground', [x - 0.35, footingY, z - 0.35], [x + 0.35, Y.terrace - 0.7, z + 0.35], stone, { bottom: false });
  else abox(out, 'ground', [82, footingY, front - 1.4], [103.8, Y.terrace - 0.7, front - 0.7], stone, { bottom: false });
  // Stair in the middle of the front.
  const n = tier.stairs;
  const depth = 11;
  if (n > 1)
    for (let i = 0; i < n; i++) {
      const height = Y.terrace * (1 - (i + 1) / (n + 1));
      abox(out, 'ground', [-56, footingY, front + (depth * i) / n], [30, height, front + (depth * (i + 1)) / n], i % 2 ? stone : paving, { bottom: false });
    }
  else {
    const a = [-56, Y.terrace, front];
    quad4(out, 'ground', [-56, 0, front + depth], [30, 0, front + depth], [30, Y.terrace, front], a, stone);
    tri(out, 'ground', [30, 0, front + depth], [30, 0, front], [30, Y.terrace, front], stone);
    tri(out, 'ground', [-56, 0, front], [-56, 0, front + depth], a, stone);
  }
  // Ramp along the terrace edge, rising to the northeast corner.
  const [x0, x1, z0, z1] = [50, 104.5, front + 0.02, front + 5];
  const end = -0.7;
  const thick = 0.7;
  const at = (x, z, m = 0) => [x, end + ((x - x0) / (x1 - x0)) * (Y.terrace - end) - m, z];
  quad4(out, 'ground', at(x0, z1), at(x1, z1), at(x1, z0), at(x0, z0), paving);
  quad4(out, 'ground', at(x0, z0, thick), at(x1, z0, thick), at(x1, z1, thick), at(x0, z1, thick), stone);
  quad4(out, 'ground', at(x0, z1, thick), at(x1, z1, thick), at(x1, z1), at(x0, z1), stone);
  quad4(out, 'ground', at(x1, z1, thick), at(x1, z0, thick), at(x1, z0), at(x1, z1), stone);
  if (!tier.rails) return;
  // Pale parapets with a dark handrail.
  const parapet = (a, b) => {
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    beam(out, 'ground', up(a, 0.45), up(b, 0.45), 0.22, 0.9, pearl[1]);
    beam(out, 'edge', up(a, 1.12), up(b, 1.12), 0.08, 0.08, rail);
  };
  parapet(at(x0, z1 - 0.15), at(x1, z1 - 0.15));
  parapet([30.4, Y.terrace, front - 0.2], [99, Y.terrace, front - 0.2]);
  parapet([-77.8, Y.terrace, front - 0.2], [-56.4, Y.terrace, front - 0.2]);
  parapet([-77.8, Y.terrace, Z + 0.2], [-77.8, Y.terrace, front - 0.4]);
  for (const x of [-55.8, -13, 29.8])
    beam(out, 'edge', [x, Y.terrace + 0.95, front], [x, 0.95, front + depth], 0.09, 0.09, rail);
}

function build(out, name) {
  const tier = levels[name];
  hall(out, tier);
  flare(out, tier);
  dropOff(out, tier);
  terrace(out, tier);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
