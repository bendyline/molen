/** Lina Bo Bardi's retained sheds, concrete sports block and elevated crossings. */
import {
  beam,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../model-controls.json' with { type: 'json' };

export const surfaces = {
  base: {
    slot: 'foundation',
    graph: 'stone_basalt_raw',
    roughness: 0.92,
    metallic: 0,
  },
  wall: {
    slot: 'wall',
    graph: 'concrete_boardformed',
    roughness: 0.92,
    metallic: 0,
  },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87, metallic: 0 },
  wood: {
    slot: 'foundation',
    graph: 'wood_plain',
    roughness: 0.82,
    metallic: 0,
  },
  metal: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'vermillion screens and railings',
    roughness: 0.68,
    metallic: 0.1,
  },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'recessed factory glazing',
    roughness: 0.62,
    metallic: 0,
  },
};
const concrete = [0.37, 0.345, 0.295],
  darker = [0.25, 0.235, 0.205],
  red = [0.53, 0.07, 0.05],
  glass = [0.119, 0.147, 0.145];
const brick = [0.46, 0.235, 0.145],
  clay = [0.5, 0.18, 0.11],
  wood = [0.34, 0.26, 0.18],
  basalt = [0.2, 0.19, 0.18],
  verge = [0.62, 0.62, 0.6];
const mix = (a, b, t) => a + (b - a) * t;
const at = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const scale = (rgb, n) => rgb.map((v) => v * n);
const edge = (ring) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
const loop = (ring) =>
  edge(ring).reduce((sum, [[x, z], [u, v]]) => sum + x * v - z * u, 0) < 0
    ? [...ring].reverse()
    : ring;
const yAt = ([x, z], y) => [x, y, z];
const uv = [
  [0, 0],
  [1, 0],
  [0.5, 1],
];
const area = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const baseElevation = 737.65;
// GeoSampa classified ground, relative to the surveyed 728 m sports group datum.
export const laneLevels = [3.66, 3.57, 3.505, 3.165, 1.96, 0.96, -0.53, -0.46];
const roofFooting = (z) => {
  const stations = plan.streetApproach.map((p) => p[1]);
  const j = stations.findIndex((value) => value < z);
  if (j === 0) return laneLevels[0];
  if (j === -1) return laneLevels.at(-1);
  return mix(
    laneLevels[j - 1],
    laneLevels[j],
    (z - stations[j - 1]) / (stations[j] - stations[j - 1]),
  );
};

function face(out, slot, points, col, normal) {
  const n = normal ?? normalFor(...points.slice(0, 3));
  if (points.length === 3) out.addTriangle(slot, 'palette:#ffffff', points, n, uv, col);
  else quad(out, slot, points, n, col);
}

function frame(a, b) {
  const width = area(a, b),
    nx = (b[1] - a[1]) / width,
    nz = (a[0] - b[0]) / width;
  return {
    width,
    normal: [nx, 0, nz],
    station: (p) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / width,
    map: (u, y, d = 0) => [
      mix(a[0], b[0], u / width) + nx * d,
      y,
      mix(a[1], b[1], u / width) + nz * d,
    ],
  };
}

function opening(out, view, bounds, hole, accent) {
  const { map, normal } = view;
  const [left, bottom, right, top] = bounds;
  const perimeter =
    hole.length === 4
      ? [
          [left, bottom],
          [right, bottom],
          [right, top],
          [left, top],
        ]
      : [
          [left, bottom],
          [(left + right) / 2, bottom],
          [right, bottom],
          [right, (bottom + top) / 2],
          [right, top],
          [(left + right) / 2, top],
          [left, top],
          [left, (bottom + top) / 2],
        ];
  const centre = hole[0].map((_, j) => hole.reduce((sum, p) => sum + p[j] / hole.length, 0));
  for (let i = 0; i < hole.length; i++) {
    const j = (i + 1) % hole.length;
    const a = map(...hole[i]),
      b = map(...hole[j]),
      c = map(...hole[j], -0.65),
      d = map(...hole[i], -0.65);
    face(out, 'wall', [map(...perimeter[i]), map(...perimeter[j]), b, a], concrete, normal);
    // The view frame is left-handed: this order turns the reveal towards the opening.
    face(out, 'wall', [b, a, d, c], darker);
    face(
      out,
      accent ? 'metal' : 'window',
      [map(...centre, -0.66), d, c],
      accent ? scale(red, i % 3 === 0 ? 0.86 : 1) : glass,
      normal,
    );
  }
  return centre;
}

function wallBand(out, view, left, right, low, high, col = concrete, depth = 0) {
  const { map, normal } = view;
  if (right - left > 0.02 && high - low > 0.02)
    face(
      out,
      'wall',
      [
        map(left, low, depth),
        map(right, low, depth),
        map(right, high, depth),
        map(left, high, depth),
      ],
      col,
      normal,
    );
}

function sportFacade(out, view, side, detail) {
  const rows = [12.7, 20.85, 29, 37.1];
  const bayCount = 4;
  const bay = view.width / bayCount;
  wallBand(out, view, 0, view.width, -3.2, 8.6);
  wallBand(out, view, 0, view.width, 41, plan.towers.sports.height);
  const silhouette = [
    [-0.44, -0.32],
    [-0.11, -0.5],
    [0.43, -0.31],
    [0.48, 0.05],
    [0.38, 0.44],
    [0.02, 0.49],
    [-0.45, 0.32],
    [-0.5, 0.03],
  ];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const low = i === 0 ? 8.6 : (rows[i - 1] + row) / 2;
    const high = i === rows.length - 1 ? 41 : (row + rows[i + 1]) / 2;
    for (let j = 0; j < bayCount; j++) {
      const x = (j + 0.5) * bay;
      const notch = side % 2 === 1 && j === 1 && i === 0;
      if (notch) {
        wallBand(out, view, j * bay, (j + 1) * bay, low, high);
        continue;
      }
      const width = 2.1 + ((i * 3 + j * 5 + side) % 7) * 0.175;
      const height = 2.08 + ((i * 7 + j * 2 + side) % 5) * 0.145;
      const variation = (((i * 5 + j * 3) % 7) - 3) / 6;
      const contour = silhouette.map(([u, v], k) => [
        x + (u + ((k % 3) - 1) * variation * 0.18) * width,
        row + (v + ((k % 2) - 0.5) * variation * 0.08) * height,
      ]);
      const shape = detail === 1 ? contour.filter((_, k) => k % 2 === 0) : contour;
      const accent = (i + j * 2 + side) % 3 !== 1;
      opening(out, view, [j * bay, low, (j + 1) * bay, high], shape, accent);
    }
  }
  if (detail > 1 && side % 2 === 0) {
    for (let i = 0; i <= 4; i++) {
      const x = 0.2 + ((view.width - 0.4) * i) / 4;
      beam(out, 'wall', view.map(x, 41.2, -0.04), view.map(x, 41.0, 1.33), 0.34, 0.39, concrete);
    }
  }
}

function sportsBridgeFacade(out, view) {
  const levels = plan.bridges;
  wallBand(out, view, 0, view.width, -3.2, levels[0].height - 0.32);
  for (let i = 0; i < levels.length; i++) {
    const { height, endpoints } = levels[i];
    const doors = endpoints.map((pair) => view.station(pair[0])).sort((a, b) => a - b);
    const limits = [0, (doors[0] + doors[1]) / 2, view.width];
    const ceiling = i < levels.length - 1 ? levels[i + 1].height - 0.32 : plan.towers.sports.height;
    for (const [j, u] of doors.entries()) {
      const x = Math.max(limits[j] + 1.38, Math.min(limits[j + 1] - 1.38, u));
      opening(
        out,
        view,
        [limits[j], height - 0.32, limits[j + 1], ceiling],
        [
          [x - 1.19, height + 0.37],
          [x + 1.19, height + 0.37],
          [x + 1.19, height + 3.17],
          [x - 1.19, height + 3.17],
        ],
        true,
      );
    }
  }
}

/** Red ventilation horns in pairs, one pair under each walkway and one above the highest. */
function horns(out, view) {
  const { map } = view;
  const middle = view.station([-3.2, 0]);
  for (const y of [...plan.bridges.slice(1).map(({ height }) => height - 1.25), 41.4])
    for (const u of [middle - 0.62, middle + 0.62]) {
      const ring = (d, r, drop) =>
        Array.from({ length: 10 }, (_, k) => {
          const a = (2 * Math.PI * k) / 10;
          return map(u + r * Math.cos(a), y - drop + r * Math.sin(a), d);
        });
      const [neck, bend, mouth] = [ring(-0.05, 0.36, 0), ring(0.42, 0.4, 0.04), ring(1.05, 0.58, 0.32)];
      const heart = map(u, y - 0.12, 0.5);
      for (const [near, far] of [[neck, bend], [bend, mouth]])
        for (let k = 0; k < 10; k++) {
          const n = (k + 1) % 10;
          const points = [near[k], near[n], far[n], far[k]];
          const normal = normalFor(...points.slice(0, 3));
          const away = [0, 1, 2].reduce((sum, i) => sum + normal[i] * (near[k][i] - heart[i]), 0);
          face(out, 'metal', away < 0 ? points.reverse() : points, red);
        }
      const centre = map(u, y - 0.3, 0.9);
      for (let k = 0; k < 10; k++) {
        const points = [centre, mouth[k], mouth[(k + 1) % 10]];
        const normal = normalFor(...points);
        const outside = normal.reduce((sum, v, i) => sum + v * view.normal[i], 0) > 0;
        face(out, 'metal', outside ? points : points.reverse(), scale(red, 0.22));
      }
    }
}

function serviceFacade(out, view, side, detail) {
  const count = Math.max(1, Math.round(view.width / (detail === 1 ? 6.4 : 5.2)));
  const width = view.width / count;
  for (let floor = 0; floor < 11; floor++) {
    const low = -2.3 + floor * 4.7,
      high = Math.min(plan.towers.utility.height, low + 4.7);
    for (let col = 0; col < count; col++) {
      const a = width * col,
        b = a + width;
      if (
        view.width < 2.2 ||
        floor < 1 ||
        floor === 10 ||
        (floor + side + col * 4) % 5 === 0 ||
        (detail === 1 && (floor + side) % 2 === 0)
      ) {
        wallBand(out, view, a, b, low, high);
        continue;
      }
      const x = (a + b) / 2 + (((col + floor) % 3) - 1) * 0.14,
        y = (low + high) / 2;
      const half = detail === 1 ? 0.6 : 0.67;
      const centre = opening(
        out,
        view,
        [a, low, b, high],
        [
          [x - half, y - 0.53],
          [x + half, y - 0.53],
          [x + half, y + 0.53],
          [x - half, y + 0.53],
        ],
        (floor + side) % 3 !== 1,
      );
      if (detail > 1 && (floor + side) % 3 !== 1) {
        const [u, v] = centre;
        const p = view.map(u - half + 0.075, v, -0.63),
          q = view.map(u + half - 0.075, v, -0.63);
        beam(out, 'window', p, q, 0.04, 0.05, glass);
      }
    }
  }
}

/** Concrete waterspouts under the roof edge of the utility tower. */
function spouts(out, view) {
  if (view.width < 7) return;
  for (const t of [0.22, 0.78])
    beam(
      out,
      'wall',
      view.map(view.width * t, 47.7, -0.04),
      view.map(view.width * t, 47.5, 1.5),
      0.36,
      0.42,
      concrete,
    );
}

function shellRoof(out, outline, y, tint) {
  for (const triangle of triangulate(outline))
    face(
      out,
      'wall',
      triangle.map((p) => yAt(p, y)),
      tint,
      [0, 1, 0],
    );
}

function triangulate(ring) {
  const triangles = earcut(ring.flat());
  return Array.from({ length: triangles.length / 3 }, (_, i) =>
    triangles.slice(3 * i, 3 * i + 3).map((index) => ring[index]),
  );
}

// The open terrain falls towards Avenida Pompeia, past the edge of the graded court.
const utilityFooting = -4.8;
const deckFooting = -3.9;

function towerShell(out, tower, detail, service = false) {
  const outline = loop(tower.outline);
  if (detail === 0) {
    prism(out, 'wall', outline, service ? utilityFooting : -3.2, tower.height, concrete, {
      bottom: false,
    });
    return;
  }
  shellRoof(out, outline, tower.height, scale(concrete, 1.08));
  for (const [[a, b], side] of edge(outline).map((pair, index) => [pair, index])) {
    const view = frame(a, b);
    if (service) {
      wallBand(out, view, 0, view.width, utilityFooting, -2.3);
      serviceFacade(out, view, side, detail);
      if (detail > 1) spouts(out, view);
    }
    else if (view.normal[2] < -0.8) {
      sportsBridgeFacade(out, view);
      if (detail > 1) horns(out, view);
    }
    else sportFacade(out, view, side, detail);
  }
}

function towers(out, detail) {
  const { sports, utility, water } = plan.towers;
  towerShell(out, sports, detail);
  towerShell(out, utility, detail, true);
  const x = plan.footprints[0].outline.map((p) => p[0]);
  const z = plan.footprints[0].outline.map((p) => p[1]);
  box(
    out,
    'wall',
    [Math.min(...x) + 6.15, -3.2, Math.max(...z) - 4.7],
    [Math.min(...x) + 16.85, 44.9, Math.max(...z) - 0.32],
    concrete,
  );
  const [tankX, tankZ] = water.center;
  const segments = detail === 0 ? 12 : detail === 1 ? 18 : 20;
  const top = 0.07 + water.height;
  const ring = (y, r) => radialRing(y, r, r, segments, water.center, Math.PI / segments);
  const bands = detail === 0 ? 7 : detail === 1 ? 12 : 56;
  const lip = detail > 1 ? 0.09 : 0.023;
  for (let i = 0; i < bands; i++) {
    const y = mix(-3, top, i / bands),
      high = mix(-3, top, (i + 1) / bands);
    const lowRing = ring(y, water.radius + lip),
      topRing = ring(high, water.radius - 0.018);
    for (let j = 0; j < segments; j++) {
      const k = (j + 1) % segments;
      const a = lowRing[j],
        b = lowRing[k],
        c = topRing[k],
        d = topRing[j];
      face(out, 'wall', [a, b, c, d], scale(concrete, i % 4 === 1 ? 1.08 : 1.12));
    }
    if (detail < 2 || i === 0) continue;
    const under = ring(y, water.radius - 0.018);
    for (let j = 0; j < segments; j++) {
      const k = (j + 1) % segments;
      face(out, 'wall', [under[j], under[k], lowRing[k], lowRing[j]], darker);
    }
  }
  const outside = ring(top, water.radius - 0.018),
    inside = ring(top, water.radius - 0.31),
    innerLow = ring(top - 1.1, water.radius - 0.31);
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    face(out, 'wall', [outside[i], outside[j], inside[j], inside[i]], concrete, [0, 1, 0]);
    face(out, 'wall', [inside[i], inside[j], innerLow[j], innerLow[i]], darker);
  }
  shellRoof(
    out,
    innerLow.map(([x, , z]) => [x, z]),
    top - 1.1,
    darker,
  );
  if (detail > 1) {
    for (const offset of [-0.34, 0.34])
      beam(
        out,
        'metal',
        [tankX + offset, 1.15, tankZ - water.radius - 0.1],
        [tankX + offset, top + 0.08, tankZ - water.radius - 0.1],
        0.045,
        0.045,
        red,
      );
    for (let y = 3; y < top; y += 0.72)
      beam(
        out,
        'metal',
        [tankX - 0.34, y, tankZ - water.radius - 0.1],
        [tankX + 0.34, y, tankZ - water.radius - 0.1],
        0.038,
        0.04,
        red,
      );
  }
}

function bridges(out, detail) {
  for (const { height, endpoints } of plan.bridges) {
    for (const [i, [start, finish]] of endpoints.entries()) {
      const width = i === 0 ? 2.68 : 2.9;
      const a = yAt(at(start, finish, -0.072), height),
        b = yAt(at(start, finish, 1.05), height + 0.1);
      beam(out, 'wall', a, b, width, 0.74, concrete);
      if (detail === 0) continue;
      const [dx, dz] = [a[0] - b[0], a[2] - b[2]];
      const d = Math.hypot(dx, dz);
      for (const edge of [-1, 1]) {
        const offset = edge * (width / 2 - 0.12);
        const shift = ([x, y, z], up) => [x - (dz / d) * offset, y + up, z + (dx / d) * offset];
        beam(out, 'wall', shift(a, 0.91), shift(b, 0.91), 0.26, 1.08, concrete);
        if (detail > 1) beam(out, 'metal', shift(a, 1.46), shift(b, 1.46), 0.045, 0.045, red);
      }
    }
  }
  if (detail === 0) return;
  const outboard = loop(plan.towers.utility.outline)
    .filter((p) => p[1] < -15)
    .sort((a, b) => a[0] - b[0]);
  const faceStart = outboard[0],
    faceEnd = outboard.at(-1);
  for (let i = 0; i < 10; i++) {
    const a = yAt(at(faceStart, faceEnd, 0.2), 2.8 + i * 4.25),
      b = yAt(at(faceStart, faceEnd, 0.83), 2.8 + i * 4.25);
    beam(out, 'wall', [a[0], a[1], a[2] - 0.93], [b[0], b[1], b[2] - 0.93], 2.1, 0.53, concrete);
    beam(
      out,
      'wall',
      [a[0], a[1] + 0.7, a[2] - 1.72],
      [b[0], b[1] + 0.7, b[2] - 1.72],
      0.21,
      0.9,
      concrete,
    );
  }
}

/** Concrete string courses and posts that divide the brick walls. */
function concreteFrame(out, view, [ya, yb], panes, upper) {
  const strip = (u, v, low, high) => {
    const point = (at, h) => view.map(at, mix(ya, yb, at / view.width) + h, 0.04);
    face(
      out,
      'wall',
      [point(u, low), point(v, low), point(v, high), point(u, high)],
      concrete,
      view.normal,
    );
  };
  strip(0, view.width, 0.9, 1.15);
  if (upper < 5) return;
  strip(0, view.width, 4.3, 4.62);
  for (let n = 0; n < panes; n++) {
    const u = ((n + 0.45) * view.width) / panes;
    strip(u, u + 0.26, 1.15, 4.3);
    strip(u, u + 0.26, -0.4, 0.9);
  }
}

function factory(out, detail) {
  for (const { id, outline, height } of plan.footprints.slice(2)) {
    if (id === 35184891876261) continue;
    const body = loop(id === 35184891872885 ? clipFactorySpur(outline) : outline);
    const upper = id === 35184891872883 || id === 35184891872884 ? height : 5.9;
    for (const [a, b] of edge(body)) {
      const ya = roofFooting(a[1]),
        yb = roofFooting(b[1]);
      const view = frame(a, b);
      face(
        out,
        'brick',
        [yAt(a, ya - 3), yAt(b, yb - 3), yAt(b, yb + upper), yAt(a, ya + upper)],
        brick,
        view.normal,
      );
      if (detail === 0 || view.width < 9) continue;
      const panes = Math.max(2, Math.min(detail === 1 ? 9 : 17, Math.floor(view.width / 4.8)));
      for (let n = 0; n < panes; n++) {
        const u = ((n + 0.65) * view.width) / panes,
          v = Math.min(view.width - 0.25, u + Math.min(2.18, (view.width / panes) * 0.63));
        const floor = mix(ya, yb, u / view.width),
          sill = upper > 7 ? 2.72 : 2.19;
        face(
          out,
          'window',
          [
            view.map(u, floor + sill, 0.024),
            view.map(v, floor + sill, 0.024),
            view.map(v, floor + sill + 1.43, 0.024),
            view.map(u, floor + sill + 1.43, 0.024),
          ],
          glass,
          view.normal,
        );
      }
      if (detail > 1) concreteFrame(out, view, [ya, yb], panes, upper);
    }
    for (const tri of triangulate(body))
      face(
        out,
        'roof',
        tri.map((p) => yAt(p, roofFooting(p[1]) + upper)),
        scale(clay, 0.9),
        [0, 1, 0],
      );
  }
  for (const [
    i,
    {
      rect: [[a, z0], [b, z1]],
      eave,
      ridge,
    },
  ] of plan.factorySheds.entries()) {
    const start = Math.min(a, b),
      end = Math.max(a, b),
      mid = mix(z0, z1, 0.43);
    const p = (x, z, h) => [x, roofFooting(z) + h, z];
    const shade = i === 5 ? 0.72 : i % 3 === 0 ? 0.94 : 1;
    face(
      out,
      'roof',
      [p(start, z0, eave), p(end, z0, eave), p(end, mid, ridge), p(start, mid, ridge)],
      scale(clay, shade),
    );
    face(
      out,
      'roof',
      [p(start, mid, ridge), p(end, mid, ridge), p(end, z1, eave), p(start, z1, eave)],
      scale(clay, shade * 0.92),
    );
    face(
      out,
      'brick',
      [p(start, z0, eave), p(start, z1, eave), p(start, mid, ridge)],
      brick,
      [-1, 0, 0],
    );
    face(out, 'brick', [p(end, z1, eave), p(end, z0, eave), p(end, mid, ridge)], brick, [1, 0, 0]);
    if (detail < 2) continue;
    for (const x of [start + 0.12, end - 0.12])
      for (const [from, to] of [
        [p(x, z0, eave), p(x, mid, ridge)],
        [p(x, mid, ridge), p(x, z1, eave)],
      ])
        beam(out, 'metal', from, to, 0.3, 0.16, verge);
  }
  for (const { outline, roofAboveLane } of plan.coveredLane) {
    const ring = loop(outline);
    const canopyTop = ([x, z]) => [x, roofFooting(z) + roofAboveLane, z];
    const below = ([x, y, z]) => [x, y - 0.36, z];
    for (const triangle of triangulate(ring)) {
      const points = triangle.map(canopyTop);
      face(out, 'wall', points, concrete, [0, 1, 0]);
      face(out, 'wall', points.map(below), darker, [0, -1, 0]);
    }
    for (const [a, b] of edge(ring)) {
      const p = canopyTop(a),
        q = canopyTop(b);
      face(out, 'wall', [p, q, below(q), below(p)], concrete, frame(a, b).normal);
    }
  }
}

function clipFactorySpur(outline) {
  const west = 47.12;
  return edge(outline).flatMap(([a, b]) => {
    const result = a[0] <= west ? [a] : [];
    if (a[0] <= west !== b[0] <= west)
      result.push([west, mix(a[1], b[1], (west - a[0]) / (b[0] - a[0]))]);
    return result;
  });
}

function court(out) {
  const stations = plan.streetApproach;
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = stations.slice(i - 1, i + 1);
    const atWidth = ([x, z], side) => [x + side * 3.55, roofFooting(z) + 0.1, z];
    face(
      out,
      'base',
      [atWidth(a, 1), atWidth(a, -1), atWidth(b, -1), atWidth(b, 1)],
      basalt,
      [0, 1, 0],
    );
  }
  const deckFloor = ([x, z]) => 0.28 - Math.max(0, x + 14) * 0.0056 + Math.max(0, z) * 0.014;
  const deck = loop(plan.deck);
  for (const triangle of triangulate(deck))
    face(
      out,
      'wood',
      triangle.map((p) => yAt(p, deckFloor(p))),
      wood,
      [0, 1, 0],
    );
  for (const [a, b] of edge(deck)) {
    const p = deckFloor(a),
      q = deckFloor(b);
    face(
      out,
      'wood',
      [yAt(a, p), yAt(b, q), yAt(b, q - 0.34), yAt(a, p - 0.34)],
      wood,
      frame(a, b).normal,
    );
    if (Math.min(a[0], b[0]) < -8)
      face(
        out,
        'wall',
        [yAt(a, p - 0.34), yAt(b, q - 0.34), yAt(b, deckFooting), yAt(a, deckFooting)],
        concrete,
        frame(a, b).normal,
      );
  }
}

function build(out, detail) {
  towers(out, detail);
  bridges(out, detail);
  factory(out, detail);
  court(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildModel = (out) => build(out, 2);
