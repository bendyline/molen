/**
 * 'attraction_water_park': a seaside lido built around a beach-entry lagoon and a palm island.
 * Three flumes peel away from a white steel tower behind a coral, striped entrance pavilion.
 */
import './install-deterministic-math.mjs';
import earcut from 'earcut';
import {
  box,
  circle2,
  lathe,
  linear,
  plate,
  prism,
  sweep,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam, beamPath, cross, normalFor, normalize } from './authored-structure-mesh.mjs';
import { tubePath } from './structure-mesh.mjs';

const palette = {
  water: '#3fa5d1',
  shallows: '#80ced9',
  tile: '#a7d8ea',
  mosaic: '#368fa3',
  deck: '#efe7d6',
  band: '#d9cfb8',
  white: '#f2f2ee',
  coral: '#ef7a5f',
  yellow: '#f2c230',
  red: '#d64933',
  blue: '#2f6db5',
  marine: '#286878',
  palm: '#3f7a3a',
  leaf: '#82a956',
  grass: '#a0b774',
  trunk: '#6f5a42',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const tau = Math.PI * 2;
const waterY = -0.15;
const xz = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;
const rect = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const inset = (loop, cx, cz, sx, sz) =>
  loop.map(([x, z]) => [cx + (x - cx) * sx, cz + (z - cz) * sz]);

// Triangulate twisted quads on their actual planes. Orient each triangle toward the given side.
function face(out, part, points, towards, tint) {
  for (let i = 1; i < points.length - 1; i++) {
    const tri = [points[0], points[i], points[i + 1]];
    const n = normalFor(...tri);
    const flip = n.reduce((sum, v, k) => sum + v * towards[k], 0) < 0;
    out.addTriangle(part, '', tri, flip ? n.map((v) => -v) : n, [], tint);
  }
}

function flat(out, part, outline, holes, y, up, tint) {
  const rings = [outline, ...holes];
  const pts = rings.flat();
  let count = 0;
  const starts = rings.slice(0, -1).map((r) => (count += r.length));
  const indices = earcut(pts.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((k) => xz(pts[k], y));
    out.addTriangle(part, '', tri, [0, up, 0], [], tint);
  }
}

// Both loops follow the same counterclockwise plan ordering. A positive sign faces outward.
function sides(out, part, a, b, ya, yb, sign, tint) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const dir = [(a[j][1] - a[i][1]) * sign, 0, (a[i][0] - a[j][0]) * sign];
    face(out, part, [xz(a[i], ya), xz(a[j], ya), xz(b[j], yb), xz(b[i], yb)], dir, tint);
  }
}

// The band, narrow glazed line and bullnose share edges with the surrounding deck.
function paving(out, outer, inner, tint, y = 0) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    face(
      out,
      'paving',
      [xz(outer[i], y), xz(outer[j], y), xz(inner[j], y), xz(inner[i], y)],
      [0, 1, 0],
      tint,
    );
  }
}

// Offset stadium with a gently meandering spine. Straight reaches at the bridge landings.
function riverLoop(radius) {
  const pts = [];
  function point(dx, z) {
    pts.push([-29 + dx + 2.3 * Math.cos((z * Math.PI) / 32), z - 1]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i * Math.PI) / 12;
    point(radius * Math.cos(a), 16 + radius * Math.sin(a));
  }
  for (const z of [8, 0, -8]) point(-radius, z);
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i * Math.PI) / 12;
    point(radius * Math.cos(a), -16 + radius * Math.sin(a));
  }
  for (const z of [-8, 0, 8]) point(radius, z);
  return pts;
}

// Sections from the deep west cove to the dry sand-colored beach at the east lip.
// x, rear and front shores, and the finished floor height.
const lagoonSections = [
  [-11, -0.3, 4, -1.55],
  [-10.4, -3.0, 7.2, -1.55],
  [-9, -4.8, 10, -1.55],
  [-6.6, -5.7, 12.4, -1.55],
  [-3.6, -5.9, 13.3, -1.55],
  [0, -5.0, 13.4, -1.55],
  [3.4, -3.5, 12.5, -1.5],
  [6.4, -2.9, 11.8, -1.48],
  [9, -3.6, 12.2, -1.45],
  [12, -5.0, 14.2, -1.4],
  [15, -5.5, 16, -1.13],
  [17.5, -5.1, 16.7, -0.86],
  [19.4, -3.6, 15.9, -0.64],
  [21, -1.1, 14.4, -0.42],
  [22.6, 1.7, 12.3, -0.15],
  [23.6, 4.8, 9.8, 0],
];
function shore(sections) {
  return [...sections.map(([x, lo]) => [x, lo]), ...sections.map(([x, , hi]) => [x, hi]).reverse()];
}
const lagoon = shore(lagoonSections);
const kids = circle2(36, 16, 4, 24);
const splash = rect(25, -5, 35, 3);
const riverOuter = riverLoop(13.5);
const riverInner = riverLoop(10.5);
// Terrain cutout rings have no holes. Cut the river in four adjoining spans and keep its island.
const riverCuts = Array.from({ length: 4 }, (_, i) => {
  const span = riverOuter.length / 4;
  const stations = Array.from({ length: span + 1 }, (_, j) => (i * span + j) % riverOuter.length);
  return [...stations.map((j) => riverOuter[j]), ...stations.reverse().map((j) => riverInner[j])];
});
const bridges = [
  [-29 + 2.3 * Math.cos((12 * Math.PI) / 32) + 12, -13],
  [-29 + 2.3 * Math.cos((8 * Math.PI) / 32) - 12, 7],
];
const basins = [
  { lip: lagoon, surround: inset(lagoon, 6, 5, 1.075, 1.12) },
  { lip: splash, surround: rect(24.15, -5.85, 35.85, 3.85) },
  { lip: kids, surround: circle2(36, 16, 5.15, 24) },
  { lip: riverOuter, surround: riverLoop(14.25) },
];

function deck(out) {
  const site = rect(-48, -36, 48, 36);
  flat(
    out,
    'paving',
    site,
    basins.map((b) => b.surround),
    0,
    1,
    c.deck,
  );
  flat(
    out,
    'paving',
    site,
    basins.map((b) => b.lip),
    -0.3,
    -1,
    c.band,
  );
  sides(out, 'paving', site, site, -0.3, 0, 1, c.band);
  for (const { lip, surround } of basins) {
    const rim = lip.map((p, i) => p.map((v, axis) => mix(v, surround[i][axis], 0.31)));
    const line = lip.map((p, i) => p.map((v, axis) => mix(v, surround[i][axis], 0.4)));
    paving(out, surround, line, c.band);
    paving(out, line, rim, c.mosaic);
    paving(out, rim, lip, c.white);
  }
  const green = riverLoop(9.8);
  flat(out, 'paving', green, [], 0, 1, c.grass);
  paving(out, riverInner, green, c.band);
  flat(out, 'paving', riverInner, [], -0.3, -1, c.band);
}

// The tile liner, buried exterior and soffit join the deck into one shell.
function basinWall(out, lip, foot, sign, floor) {
  sides(out, 'tile', lip, foot, 0, floor, -sign, c.tile);
  sides(out, 'paving', lip, lip, -0.3, floor - 0.22, sign, c.band);
  return lip.map((p, i) => p.map((v, k) => mix(v, foot[i][k], waterY / floor)));
}

function pools(out) {
  const channelFloor = -1.15;
  const channelOutside = riverLoop(13.25),
    channelInside = riverLoop(10.75);
  const outside = basinWall(out, riverOuter, channelOutside, 1, channelFloor);
  const inside = basinWall(out, riverInner, channelInside, -1, channelFloor);
  flat(out, 'tile', channelOutside, [channelInside], channelFloor, 1, c.tile);
  flat(out, 'paving', riverOuter, [riverInner], channelFloor - 0.22, -1, c.band);
  flat(out, 'water', outside, [inside], waterY, 1, c.water);
  for (const [lip, floor, foot, tint] of [
    [kids, -0.55, circle2(36, 16, 3.83, 24), c.shallows],
    [splash, -1.55, rect(25.2, -4.8, 34.8, 2.8), c.water],
  ]) {
    const waterline = basinWall(out, lip, foot, 1, floor);
    flat(out, 'tile', foot, [], floor, 1, c.tile);
    flat(out, 'paving', lip, [], floor - 0.22, -1, c.band);
    flat(out, 'water', waterline, [], waterY, 1, tint);
  }
}

function beach(out) {
  const rows = lagoonSections.map(([x, lo, hi, y], i) => {
    const toe = Math.min(0.24, -y * 0.5);
    const fx = i === 0 ? x + 0.24 : x;
    return {
      edge: [
        [x, 0, lo],
        [x, 0, hi],
      ],
      floor: [
        [fx, y, lo + toe],
        [fx, y, hi - toe],
      ],
      back: [
        [x, y - 0.3, lo],
        [x, y - 0.3, hi],
      ],
      soffit: [
        [x, -0.3, lo],
        [x, -0.3, hi],
      ],
    };
  });
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    const strip = (field) => [a[field][0], a[field][1], b[field][1], b[field][0]];
    face(out, 'tile', strip('floor'), [0, 1, 0], i === rows.length - 1 ? c.deck : c.tile);
    face(out, 'paving', strip('back'), [0, -1, 0], c.band);
    for (const side of [0, 1]) {
      const wall = [a.edge[side], b.edge[side], b.floor[side], a.floor[side]];
      const back = [a.soffit[side], b.soffit[side], b.back[side], a.back[side]];
      if (i === rows.length - 1) {
        wall.splice(2, 1);
        back.splice(2, 1);
      }
      face(out, 'tile', wall, [0, 0, side ? -1 : 1], c.tile);
      face(out, 'paving', back, [0, 0, side ? 1 : -1], c.band);
    }
    if (b.floor[0][1] <= waterY) {
      const wet = (row) =>
        row.edge.map((edge, k) =>
          edge.map((v, axis) =>
            axis === 1 ? waterY : mix(v, row.floor[k][axis], waterY / row.floor[k][1]),
          ),
        );
      const [l0, h0] = wet(a),
        [l1, h1] = wet(b);
      const shallowness = Math.max(0, 1 + b.floor[0][1] / 1.4);
      face(
        out,
        'water',
        [l0, h0, h1, l1],
        [0, 1, 0],
        c.water.map((v, k) => mix(v, c.shallows[k], shallowness)),
      );
    }
  }
  const a = rows[0];
  face(out, 'tile', [...a.edge, a.floor[1], a.floor[0]], [1, 0, 0], c.tile);
  face(out, 'paving', [...a.soffit, a.back[1], a.back[0]], [-1, 0, 0], c.band);
}

function bridge(out, cx, cz, rails = true) {
  const stations = [
    [-5.8, 0.03],
    [-2.9, 1.16],
    [-1.6, 1.55],
    [0, 1.68],
    [1.6, 1.55],
    [2.9, 1.16],
    [5.8, 0.03],
  ];
  const profile = [...stations, ...stations.map(([x, y]) => [x, y - 0.22]).reverse()];
  plate(out, 'paving', verticalFrame([cx, 0, cz], [0, 0, -1]), profile, [], 2.5, c.white);
  if (!rails) return;
  for (const dz of [-1.19, 1.19]) {
    for (const [x, y] of stations)
      box(
        out,
        'finish',
        [cx + x - 0.055, y - 0.07, cz + dz - 0.055],
        [cx + x + 0.055, y + 0.99, cz + dz + 0.055],
        c.marine,
      );
    for (const height of [0.48, 1.02])
      beamPath(
        out,
        'finish',
        stations.map(([x, y]) => [cx + x, y + height, cz + dz]),
        0.085,
        0.085,
        c.marine,
      );
  }
}

function fountain(out, x, z, height, radius, tint) {
  const center = [x, z];
  lathe(
    out,
    'finish',
    [
      [0, -0.54],
      [0.24, -0.54],
      [0.19, 0.12],
      [0.15, height - 0.19],
      [radius * 0.67, height - 0.16],
      [radius, height - 0.035],
      [radius, height + 0.06],
      [radius * 0.82, height + 0.27],
      [radius * 0.44, height + 0.47],
      [0, height + 0.52],
    ],
    16,
    tint,
    { center },
  );
  // Each translucent ribbon has a closed, narrow cross section, folded over the cap's lip.
  for (let k = 0; k < 8; k++) {
    const levels = [];
    for (const t of [0, 0.25, 0.55, 1]) {
      const r = radius + 0.34 * t,
        y = height - 0.005 - (height + 0.16) * t * t;
      const a = (tau * k) / 8,
        w = ((0.32 + t * 0.12) * tau) / 8;
      const p = (rad, angle) => [x + rad * Math.cos(angle), y, z + rad * Math.sin(angle)];
      levels.push([p(r, a - w), p(r, a + w), p(r - 0.025, a + w), p(r - 0.025, a - w)]);
    }
    const angle = (tau * k) / 8,
      radial = [Math.cos(angle), 0, Math.sin(angle)];
    const tangent = [-radial[2], 0, radial[0]];
    face(out, 'spray', levels[0], [0, 1, 0], c.tile);
    for (let j = 1; j < levels.length; j++) {
      const dirs = [radial, tangent, radial.map((v) => -v), tangent.map((v) => -v)];
      for (let s = 0; s < 4; s++) {
        const next = (s + 1) % 4;
        face(
          out,
          'spray',
          [levels[j - 1][s], levels[j - 1][next], levels[j][next], levels[j][s]],
          dirs[s],
          c.tile,
        );
      }
    }
    face(out, 'spray', levels.at(-1), [0, -1, 0], c.tile);
  }
}

// Folded palm blades with a high midrib, tapered shoulders and a drooping, pointed end.
function palm(out, x, z, h, phase, base) {
  const cx = x + 0.55 * Math.cos(phase),
    cz = z + 0.55 * Math.sin(phase);
  const foot = [x, base - 0.04, z],
    bend = [x + 0.15, base + h * 0.48, z - 0.12],
    crown = [cx, base + h, cz];
  tube(out, 'paving', foot, bend, 0.19, c.trunk, 8);
  tube(out, 'paving', [bend[0], bend[1] - 0.12, bend[2]], crown, 0.155, c.trunk, 8);
  lathe(
    out,
    'paving',
    [
      [0, crown[1] - 0.38],
      [0.26, crown[1] - 0.29],
      [0.31, crown[1]],
      [0, crown[1] + 0.24],
    ],
    8,
    c.trunk,
    { center: [cx, cz] },
  );
  for (let i = 0; i < 7; i++) {
    const a = phase + (i * tau) / 7,
      upper = i % 2 === 1;
    const length = h * (upper ? 0.41 : 0.53);
    const dir = [Math.cos(a), Math.sin(a)],
      side = [-dir[1], dir[0]];
    const at = (t, w, rise) => [
      cx + dir[0] * length * t + side[0] * w,
      crown[1] + rise,
      cz + dir[1] * length * t + side[1] * w,
    ];
    let last;
    const bud = at(0, 0, 0);
    const bladeTint = upper ? c.leaf : c.palm;
    const up = [0, 1, 0],
      down = [0, -1, 0];
    for (const [t, w] of [
      [0.22, 0.35],
      [0.49, 0.59],
      [0.79, 0.32],
    ]) {
      const lift = length * (1.45 * t - (upper ? 1.36 : 1.87) * t * t);
      const width = (w * h) / 6;
      const row = [
        at(t, -width, lift - width * 0.28),
        at(t, 0, lift + width * 0.27),
        at(t, width, lift - width * 0.28),
      ];
      for (let k = 0; k < 3; k++) {
        const n = (k + 1) % 3;
        const pts = last ? [last[k], last[n], row[n], row[k]] : [bud, row[n], row[k]];
        face(out, 'paving', pts, k < 2 ? up : down, bladeTint);
      }
      last = row;
    }
    const tip = at(1, 0, length * (upper ? 0.08 : -0.42));
    for (let k = 0; k < 3; k++)
      face(out, 'paving', [last[k], last[(k + 1) % 3], tip], k < 2 ? up : down, bladeTint);
  }
}

const islandPalms = [
  [-32, -18, 6.3, 1],
  [-26, -15, 5.1, 4],
  [-29, -6, 7.3, 2],
  [-24, 4, 5.8, 5],
  [-32, 11, 6.7, 3],
  [-28, 17, 5.2, 0.7],
];

function planting(out) {
  for (const [x, z, h, p] of islandPalms) palm(out, x, z, h, p, 0);
  for (const [x, z, h, p] of [
    [-19, 27, 5.2, 1],
    [20, 26, 6.2, 3],
    [41, 7, 5.4, 4],
    [-3, -17, 5.9, 2],
  ]) {
    lathe(
      out,
      'paving',
      [
        [0, -0.05],
        [1.08, -0.05],
        [1.28, 0.44],
        [1.28, 0.55],
        [1.12, 0.55],
        [1.09, 0.46],
        [0, 0.46, 'paving', c.trunk],
      ],
      12,
      c.band,
      { center: [x, z] },
    );
    palm(out, x, z, h, p, 0.46);
  }
}

// Uniform Catmull-Rom interpolation in plan; the independent height profile descends throughout.
function flumePoint(route, t) {
  const s = Math.max(0, Math.min(1, t)) * (route.length - 1);
  const i = Math.min(route.length - 2, Math.floor(s)),
    u = s - i;
  return [0, 1].map((axis) => {
    const a = route[Math.max(0, i - 1)][axis],
      b = route[i][axis],
      d = route[i + 1][axis];
    const e = route[Math.min(route.length - 1, i + 2)][axis];
    return b + 0.5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (-a + 3 * b - 3 * d + e)));
  });
}
const flumes = [
  {
    tint: c.yellow,
    route: [
      [24.8, -26],
      [19, -26],
      [14, -30],
      [7, -28],
      [5, -22],
      [11, -17],
      [19, -18],
      [24, -16],
      [26, -10],
      [27, -6],
      [27, -2.8],
    ],
  },
  {
    tint: c.red,
    route: [
      [28, -22.8],
      [28, -19.6],
      [32, -17],
      [34, -14],
      [32, -11],
      [29, -9],
      [29.3, -6.5],
      [30, -4.8],
      [30, -2.6],
    ],
  },
  {
    tint: c.blue,
    route: [
      [31.2, -26],
      [36, -27],
      [41, -28.6],
      [44, -24],
      [43, -18],
      [39, -14],
      [35, -11],
      [34, -8],
      [33, -5.8],
      [33, -2.5],
    ],
  },
];
function flumePosition(route, t) {
  const [x, z] = flumePoint(route, t);
  const clamped = Math.max(0, Math.min(1, t));
  const drop = 1 - clamped * clamped * (3 - 2 * clamped);
  return [x, 0.41 + 14.06 * drop, z];
}

function slide(out, { tint, route }) {
  const length = 23,
    sides = 24,
    cut = length - 2;
  const position = (t) => flumePosition(route, t);
  const levels = [];
  for (let j = 0; j <= length; j++) {
    const t = j / length,
      center = position(t);
    const after = position(t + 0.0005),
      before = position(t - 0.0005);
    const forward = normalize(after.map((v, k) => v - before[k]));
    const side = normalize([forward[2], 0, -forward[0]]),
      up = cross(forward, side);
    const directions = Array.from({ length: sides }, (_, i) => {
      const a = (tau * i) / sides;
      return side.map((v, k) => v * Math.cos(a) + up[k] * Math.sin(a));
    });
    const ring = (r) => directions.map((dir) => center.map((v, k) => v + r * dir[k]));
    levels.push({ center, forward, outer: ring(0.48), inner: ring(0.425), directions });
    if (j > 1 && j < cut - 1 && j % 5 === 0) {
      const [x, y, z] = center;
      tube(out, 'finish', [x, -0.1, z], [x, y - 0.6, z], 0.13, c.white, 8);
      for (const sign of [-1, 1]) {
        beam(
          out,
          'finish',
          [x, y - 0.94, z],
          [x + side[0] * sign * 0.36, y - 0.26, z + side[2] * sign * 0.36],
          0.1,
          0.1,
          c.marine,
        );
      }
    }
  }
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides,
      last = i < sides / 2 ? cut : length;
    for (let j = 0; j < last; j++) {
      const a = levels[j],
        b = levels[j + 1];
      const n = a.directions[i].map(
        (v, axis) => v + a.directions[k][axis] + b.directions[i][axis] + b.directions[k][axis],
      );
      for (const [shell, dir] of [
        ['outer', n],
        ['inner', n.map((v) => -v)],
      ])
        face(out, 'finish', [a[shell][i], a[shell][k], b[shell][k], b[shell][i]], dir, tint);
    }
    for (const j of [0, last]) {
      const r = levels[j];
      face(
        out,
        'finish',
        [r.outer[i], r.outer[k], r.inner[k], r.inner[i]],
        r.forward.map((v) => v * (j ? 1 : -1)),
        tint,
      );
    }
  }
  for (let j = cut; j < length; j++) {
    const a = levels[j],
      b = levels[j + 1];
    for (const k of [0, sides / 2])
      face(out, 'finish', [a.inner[k], a.outer[k], b.outer[k], b.inner[k]], [0, 1, 0], tint);
  }
}

function towerRoof(out) {
  // A gull-wing sunshade leaves the launch mouths and structure visible at a distance.
  const roof = [
    [-30.15, 17.57],
    [-26.4, 16.82],
    [-22.0, 17.7],
    [-22.0, 17.49],
    [-26.4, 16.61],
    [-30.15, 17.36],
  ];
  sweep(out, 'finish', roof, 24.05, 31.95, c.marine);
}

function tower(out) {
  for (const x of [25.12, 30.88])
    for (const z of [-28.88, -23.12]) {
      box(out, 'paving', [x - 0.4, -0.12, z - 0.4], [x + 0.4, 0.29, z + 0.4], c.band);
      box(out, 'finish', [x - 0.15, 0.26, z - 0.15], [x + 0.15, 17.05, z + 0.15], c.white);
    }
  const sides = [
    [
      [25.12, -28.88],
      [30.88, -28.88],
    ],
    [
      [30.88, -28.88],
      [30.88, -23.12],
    ],
    [
      [30.88, -23.12],
      [25.12, -23.12],
    ],
    [
      [25.12, -23.12],
      [25.12, -28.88],
    ],
  ];
  for (const y of [7, 14]) {
    box(out, 'finish', [24.8, y - 0.29, -29.2], [31.2, y, -22.8], c.white);
    for (const [a, b] of sides) {
      const pt = (t, h) => [mix(a[0], b[0], t), h, mix(a[1], b[1], t)];
      for (const t of [0, 1])
        beam(out, 'finish', pt(t, y - 6.64), pt(0.5, y - 0.27), 0.13, 0.13, c.white);
      // Top deck has a clear launch at the center of each flume side. The rear serves the lift.
      const gap = y === 14 || (a[1] === -28.88 && b[1] === -28.88);
      for (const [start, end] of gap
        ? [
            [0, 0.36],
            [0.64, 1],
          ]
        : [[0, 1]]) {
        for (const h of [0.53, 1.05])
          beam(out, 'finish', pt(start, y + h), pt(end, y + h), 0.075, 0.075, c.marine);
        for (const t of [(start + end) / 2, end === 1 ? start : end])
          beam(out, 'finish', pt(t, y - 0.03), pt(t, y + 1.08), 0.065, 0.065, c.marine);
      }
    }
  }
  box(out, 'paving', [26.75, -0.05, -32], [29.25, 15.65, -29.09], c.coral);
  for (const y of [0, 7, 14]) {
    box(out, 'finish', [27.25, y + 0.02, -29.12], [28.75, y + 2.06, -29.03], c.marine);
    box(out, 'finish', [27.98, y + 0.02, -29.05], [28.02, y + 2.02, -29.0], c.white);
  }
  box(out, 'finish', [27.2, 0.02, -32.05], [28.8, 2.12, -31.98], c.marine);
  towerRoof(out);
  for (const x of [25.12, 30.88])
    beam(out, 'finish', [x, 16.82, -29.6], [x, 16.82, -22.4], 0.13, 0.19, c.white);
  for (const flume of flumes) slide(out, flume);
}

// The canopy is a single folded shell. Each stripe owns its section of soffit and valance.
function awning(out) {
  const profile = [
    [29.6, 4.04],
    [33.4, 3.29],
    [33.4, 2.96],
    [33.31, 2.96],
    [33.31, 3.2],
    [29.6, 3.95],
  ];
  const front = verticalFrame([0, 0, 33.32], [0, 0, 1]);
  const width = 0.8,
    count = 16;
  for (let i = 0; i < count; i++) {
    const start = (i - count / 2) * width;
    const tint = i % 2 ? c.white : c.coral;
    sweep(out, 'finish', profile, start, start + width, tint, { caps: false });
    // A short scallop beneath the straight hem.
    const mx = -start - width / 2;
    const outline = [
      [mx - 0.4, 2.97],
      [mx + 0.4, 2.97],
      [mx + 0.3, 2.89],
      [mx, 2.85],
      [mx - 0.3, 2.89],
    ];
    plate(out, 'finish', front, outline, [], 0.06, tint);
  }
  for (const sign of [-1, 1]) {
    const x = (sign * count * width) / 2;
    const triangles = earcut(profile.flat());
    for (let i = 0; i < triangles.length; i += 3) {
      const pts = triangles.slice(i, i + 3).map((k) => [x, profile[k][1], profile[k][0]]);
      face(out, 'finish', pts, [sign, 0, 0], sign < 0 ? c.coral : c.white);
    }
    box(
      out,
      'finish',
      [sign * 5.8 - 0.075, -0.04, 32.52],
      [sign * 5.8 + 0.075, 3.43, 32.67],
      c.white,
    );
  }
}

function changingHouse(out) {
  for (const sign of [-1, 1]) {
    const x0 = sign < 0 ? -15 : 3.1,
      x1 = sign < 0 ? -3.1 : 15;
    box(out, 'paving', [x0, -0.16, 23], [x1, 3.54, 31], c.coral);
    box(out, 'paving', [x0 - 0.2, 3.52, 22.8], [x1 + 0.2, 3.76, 31.2], c.white);
    box(out, 'finish', [x0 + 0.1, 3.75, 23.1], [x1 - 0.1, 3.86, 30.9], c.marine);
    for (const xx of [5.2, 8.1, 11.0, 13.8]) {
      const x = sign * xx;
      box(out, 'finish', [x - 0.77, 1.48, 30.98], [x + 0.77, 2.72, 31.05], c.marine);
      for (const y of [1.89, 2.27])
        box(out, 'paving', [x - 0.81, y, 31.03], [x + 0.81, y + 0.075, 31.13], c.white);
      // Changing cabins open toward the pool court.
      box(out, 'finish', [x - 0.49, 0.025, 22.94], [x + 0.49, 2.3, 23.02], c.marine);
      box(out, 'paving', [x - 0.59, 2.29, 22.8], [x + 0.59, 2.4, 23.05], c.white);
    }
    box(out, 'paving', [x0 - 0.04, 0.1, 30.96], [x1 + 0.04, 0.5, 31.1], c.band);
  }
  // Raised curved parapet over the passage, with a tiled sunrise medallion.
  const front = verticalFrame([0, 0, 29.7], [0, 0, 1]);
  const arch = [
    [-4.4, 3.59],
    [-4.4, 4.52],
    [-2.9, 4.78],
    [-1.6, 5.39],
    [0, 5.67],
    [1.6, 5.39],
    [2.9, 4.78],
    [4.4, 4.52],
    [4.4, 3.59],
    [2.7, 3.72],
    [1.5, 4.04],
    [0, 4.19],
    [-1.5, 4.04],
    [-2.7, 3.72],
  ];
  plate(out, 'paving', front, arch, [], 0.59, c.white);
  tube(out, 'finish', [0, 4.91, 29.98], [0, 4.91, 30.08], 0.5, c.marine, 20);
  tube(out, 'finish', [0, 4.95, 30.06], [0, 4.95, 30.1], 0.33, c.yellow, 16);
  for (const x of [-2.47, 0, 2.47]) {
    box(out, 'finish', [x - 0.17, -0.06, 28.98], [x + 0.17, 1.13, 29.89], c.marine);
    box(out, 'finish', [x - 0.2, 1.11, 28.94], [x + 0.2, 1.21, 29.93], c.white);
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3;
      tube(
        out,
        'finish',
        [x + 0.16, 0.79, 29.5],
        [x + 0.91, 0.79 + 0.41 * Math.cos(a), 29.5 + 0.41 * Math.sin(a)],
        0.038,
        c.white,
        6,
      );
    }
  }
  awning(out);
}

function perimeter(out) {
  // One continuous U with two short returns leaves an eleven-meter forecourt gate.
  const outline = [
    [-5.5, 35.65],
    [-47.65, 35.65],
    [-47.65, -35.65],
    [47.65, -35.65],
    [47.65, 35.65],
    [5.5, 35.65],
    [5.5, 35.3],
    [47.3, 35.3],
    [47.3, -35.3],
    [-47.3, -35.3],
    [-47.3, 35.3],
    [-5.5, 35.3],
  ];
  prism(out, 'paving', outline, -0.05, 0.78, c.band);
  for (const sign of [-1, 1])
    box(
      out,
      'paving',
      [sign * 5.55 - 0.3, -0.06, 35.13],
      [sign * 5.55 + 0.3, 1.06, 35.84],
      c.coral,
    );
}

function build(out) {
  deck(out);
  pools(out);
  beach(out);
  for (const [x, z] of bridges) bridge(out, x, z);
  fountain(out, 34.55, 15.6, 2.1, 0.96, c.red);
  fountain(out, 37.55, 16.4, 1.52, 0.77, c.yellow);
  planting(out);
  tower(out);
  changingHouse(out);
  perimeter(out);
}

export function buildWaterParkSkyline(out) {
  const site = rect(-48, -36, 48, 36);
  flat(out, 'paving', site, [lagoon, splash, kids, riverOuter], 0, 1, c.deck);
  sides(out, 'paving', site, site, -0.3, 0, 1, c.band);
  flat(out, 'paving', riverInner, [], 0, 1, c.grass);
  flat(out, 'water', riverOuter, [riverInner], waterY, 1, c.water);
  flat(out, 'water', lagoon, [], waterY, 1, c.water);
  flat(out, 'water', splash, [], waterY, 1, c.water);
  flat(out, 'water', kids, [], waterY, 1, c.shallows);
  for (const [x, z] of bridges) bridge(out, x, z, false);
  for (const i of [0, 2, 4]) {
    const [x, z, h, phase] = islandPalms[i];
    const crown = [x, h, z];
    tube(out, 'paving', [x, 0, z], crown, 0.17, c.trunk, 3);
    for (let blade = 0; blade < 5; blade++) {
      const a = phase + (blade * tau) / 5;
      const u = Math.cos(a),
        v = Math.sin(a);
      const left = [x + u - v * 0.48, h + 0.42, z + v + u * 0.48];
      const right = [x + u + v * 0.48, h + 0.42, z + v - u * 0.48];
      const tip = [x + 2.25 * u, h - 0.32, z + 2.25 * v];
      face(out, 'paving', [crown, left, right], [0, 1, 0], c.palm);
      face(out, 'paving', [left, tip, right], [0, 1, 0], c.leaf);
    }
  }

  box(out, 'paving', [-15, -0.16, 23], [-3.1, 3.54, 31], c.coral);
  box(out, 'paving', [3.1, -0.16, 23], [15, 3.54, 31], c.coral);
  box(out, 'paving', [-15.2, 3.52, 22.8], [15.2, 3.86, 31.2], c.marine);
  box(out, 'paving', [26.75, -0.05, -32], [29.25, 15.65, -29.09], c.coral);
  for (const x of [25.12, 30.88])
    for (const z of [-28.88, -23.12])
      box(out, 'finish', [x - 0.15, -0.05, z - 0.15], [x + 0.15, 17.05, z + 0.15], c.white);
  for (const y of [7, 14]) box(out, 'finish', [24.8, y - 0.29, -29.2], [31.2, y, -22.8], c.white);
  towerRoof(out);
  for (const { tint, route } of flumes) {
    const path = Array.from({ length: 13 }, (_, i) => flumePosition(route, i / 12));
    tubePath(out, 'finish', path, 0.48, tint, 5);
  }
}

function outlineText(points) {
  return points.map((p) => '(' + p.map((v) => Number(v.toFixed(3))).join(',') + ')').join(' ');
}

const skylineSurface = { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0 };

export const waterPark = {
  id: 'attraction_water_park',
  recipe: 'attraction-water-park-model.mjs',
  title: 'TourCo Palm Island Water Park',
  category: 'water-park',
  brief:
    'Three colored tube slides fan out from a gull-wing tower over a tiled catch pool. A coral changing pavilion opens onto a beach-entry lagoon, mushroom splash garden and palm-lined lazy river with two arched crossings.',
  origin:
    'The center of the paved site is at Y=0. The changing pavilion and entry face +Z. The deck is 0.30 m thick and the deepest basin soffit reaches Y=-1.85 m.',
  scaleBasis:
    '96 by 72 m grounds, 34.6 m beach-entry lagoon, 3 m lazy river around a roughly 140 m circuit, 10 by 8 m catch pool, 8 m wading pool and 30 by 8 m changing house. Launch and intermediate floors stand at 14 and 7 m.',
  palette,
  surfaces: {
    paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
    tile: { graph: 'tile_ceramic', slot: 'wall', roughness: 0.47, metallic: 0 },
    finish: { name: 'slide', slot: 'trim', roughness: 0.3, metallic: 0 },
    water: {
      name: 'water',
      slot: 'foundation',
      roughness: 0.32,
      metallic: 0,
      extras: { molenWater: true },
    },
    spray: {
      name: 'spray',
      slot: 'window',
      roughness: 0.4,
      metallic: 0,
      doubleSided: true,
      alphaMode: 'BLEND',
      baseColorFactor: [1, 1, 1, 0.35],
    },
  },
  maxRelief: 0.6,
  hostPlacement: {
    overrideSize: [96, 72],
    surface: 'paved',
    notes:
      'Terrain cuts in local (X,Z) meters at scale 1. Leisure pool: ' +
      outlineText(lagoon) +
      '. Lazy river: remove the annulus inside ' +
      outlineText(riverOuter) +
      ' and outside ' +
      outlineText(riverInner) +
      '. To use model groundCutout rings, divide the river into four adjoining strips, each joining eight segments of the outer and inner outlines. Retain island terrain. Splash pool: ' +
      outlineText(splash) +
      '. Kids pool: ' +
      outlineText(kids) +
      '. Clear terrain below the respective shells to Y=-1.86, -1.38, -1.78 and -0.78 m. Grade the host paving and island substrate just beneath the deck soffit at -0.30 m. Entrance centered at +Z.',
  },
  limits:
    'Static architecture and water. TourCo supplies the terrain cuts, lift behavior, riders, swimmers and deck furniture.',
  qaCameras: [
    { name: 'eye-30m', position: [-72, 1.7, 68], lookAt: [1, 4, 1] },
    { name: 'slide-tower', position: [23.3, 1.7, 0.8], lookAt: [27, 8.8, -24] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2, 0], reviewLod: 'skyline' },
  ],
  runtimeLodOverlay: {
    level: 'skyline',
    module: 'packages/worldgen/scripts/attraction-water-park-model.mjs',
    export: 'buildWaterParkSkyline',
    errorMeters: 5,
    surfaces: { paving: skylineSurface, finish: skylineSurface, water: skylineSurface },
    caps: { district: { triangles: 3900, errorMeters: 0.7, prune: true } },
  },
  mediumFiContext: {
    scale: 0.95,
    neighborStyle: 'molen.worldgen.generic.house',
    groundY: -0.025,
    groundOpening: JSON.stringify(lagoon),
    additionalGroundOpenings: JSON.stringify([splash, kids, ...riverCuts]),
  },
  build,
};
