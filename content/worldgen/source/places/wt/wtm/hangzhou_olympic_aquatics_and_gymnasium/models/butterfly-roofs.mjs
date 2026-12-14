/** The continuous aluminum shell and public terrace of the two Olympic halls. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, profile, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'roof', metallic: 0.32, roughness: 0.56 },
  hem: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.63 },
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  warm: { graph: 'metal_painted', slot: 'wall', metallic: 0.18, roughness: 0.66 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed arena curtain wall',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.24,
  },
  planted: { localRef: 'palette:#ffffff', slot: 'foundation', metallic: 0, roughness: 0.94 },
};

const silver = [0.64, 0.7, 0.72];
const edge = [0.49, 0.55, 0.56];
const limestone = [0.77, 0.73, 0.66];
const wall = [0.6, 0.58, 0.52];
const umber = [0.53, 0.27, 0.15];
const glazing = [0.12, 0.23, 0.27];
const leaf = [0.3, 0.38, 0.23];
const terraceLevel = 8;
const tint = (rgb, f) => rgb.map((c) => c * f);
const mix = (a, b, t) => a * (1 - t) + b * t;

// Longitudinal stations read with the public plan upright, towards the Qijia River.
// Each row gives x, both eaves, crown z and height, and both eave heights.
const stations = [
  [-235, -6, 5, 0, 13, 11, 10.5],
  [-226, -43, 14, -11, 19, 12.5, 9.6],
  [-209, -76, 24, -23, 23.9, 14.3, 8.9],
  [-183, -93, 34, -31, 29.7, 13.3, 8.8],
  [-154, -98, 44, -33, 32.7, 9.4, 8.9],
  [-122, -96, 51, -29, 35, 8.8, 8.9],
  [-91, -86, 63, -22, 33, 9.0, 9.0],
  [-68, -73, 66, -12, 28.9, 9.3, 9.0],
  [-45, -53, 69, 0, 24.4, 9.6, 9.1],
  [-28, -29, 73, 11, 20.6, 10.3, 9.2],
  [-14, -14, 75, 25, 19.2, 10.8, 9.3],
  [0, -11, 75, 31, 18.7, 11, 9.3],
  [13, -22, 75, 25, 20, 10.7, 9.3],
  [36, -54, 73, 12, 25.4, 10.1, 9],
  [65, -77, 69, -4, 33, 9.4, 9],
  [90, -87, 64, -16, 40, 8.9, 8.9],
  [121, -95, 58, -28, 45, 8.8, 8.9],
  [151, -96, 50, -32, 43.6, 9.3, 9.0],
  [174, -94, 41, -33, 38.4, 11.5, 9.1],
  [193, -84, 32, -30, 33.1, 14.2, 9.3],
  [208, -65, 24, -19, 27.8, 14.3, 9.7],
  [220, -40, 17, -10, 22.2, 13.3, 10.1],
  [231, -10, 9, 0, 14.6, 11.4, 10.9],
];

const openings = [
  { x: 0.9, z: 22.6, rx: 7.6, rz: 4.8 },
  { x: -2.6, z: 46.0, rx: 19.2, rz: 8.1 },
];
const portal = (x) => (x > -220 && x < -167) || (x > 171 && x < 224);
function portalWidth(x) {
  if (!portal(x)) return 0;
  const center = x < 0 ? -193.5 : 197.5;
  return 0.07 + 4.8 * Math.cos(((x - center) * Math.PI) / 53);
}

function panel(out, key, points, toward, color) {
  const normal = normalFor(...points.slice(0, 3));
  const ordered =
    normal.reduce((sum, v, axis) => sum + v * toward[axis], 0) >= 0
      ? points
      : [points[0], ...points.slice(1).reverse()];
  const facing = normalFor(...ordered.slice(0, 3));
  if (ordered.length === 3) {
    out.addTriangle(
      key,
      'palette:#ffffff',
      ordered,
      facing,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
    return;
  }
  quad(out, key, ordered, facing, color);
}

function section(x) {
  const right = stations.findIndex(([end]) => x <= end);
  if (right <= 0) return stations[right === 0 ? 0 : stations.length - 1].slice(1);
  const a = stations[right - 1];
  const b = stations[right];
  const t = (x - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, i) => mix(v, b[i + 1], t));
}

function roof(x, z, profile, drop = 0) {
  const [north, south, ridge, height, northEave, southEave] = profile;
  const beforeRidge = z < ridge;
  const crown = Math.min(4.5, 0.12 * Math.min(ridge - north, south - ridge));
  const slope = (beforeRidge ? ridge - north : south - ridge) - crown;
  const u = Math.min(1, Math.max(0, Math.abs(z - ridge) - crown) / slope);
  const eave = beforeRidge ? northEave : southEave;
  const rise = Math.pow(1 - u * u, 0.79);
  return [x, mix(eave, height, rise) - drop, z];
}

function holeEdge(hole, x) {
  return hole.rz * Math.sqrt(Math.max(0, 1 - Math.pow((x - hole.x) / hole.rx, 2)));
}

function roofBands(out, a, b, divisions, openingsOn, fine) {
  const middle = (a.x + b.x) / 2;
  const active = openingsOn
    ? openings
        .filter(({ x, rx }) => Math.abs(middle - x) < rx)
        .map((hole) => ({
          a: holeEdge(hole, a.x),
          b: holeEdge(hole, b.x),
          center: hole.z,
        }))
    : [];
  const splits = (station, side) => [
    station.profile[0],
    ...active.flatMap((h) => [h.center - h[side], h.center + h[side]]),
    station.profile[1],
  ];
  const left = splits(a, 'a');
  const right = splits(b, 'b');
  const portWidth = Math.min(portalWidth(a.x), portalWidth(b.x));
  if (portWidth > 0.05) {
    const za = left[0] + portalWidth(a.x);
    const zb = right[0] + portalWidth(b.x);
    panel(
      out,
      'warm',
      [
        roof(a.x, left[0], a.profile),
        roof(b.x, right[0], b.profile),
        roof(b.x, zb, b.profile),
        roof(a.x, za, a.profile),
      ],
      [0, 1, 0],
      umber,
    );
    left[0] = za;
    right[0] = zb;
  }
  for (let strip = 0; strip < left.length - 1; strip += 2) {
    const width = (left[strip + 1] - left[strip] + right[strip + 1] - right[strip]) / 2;
    const rows = Math.max(2, Math.round((divisions * width) / (a.profile[1] - a.profile[0])));
    for (let j = 0; j < rows; j++) {
      const t = j / rows;
      const next = (j + 1) / rows;
      const at = (station, values, u) =>
        roof(station.x, mix(values[strip], values[strip + 1], u), station.profile);
      const p = at(a, left, t);
      const q = at(b, right, t);
      const r = at(b, right, next);
      const s = at(a, left, next);
      if (fine) {
        const tone = (j + (Math.floor(middle * 0.13) % 4) + 4) % 4;
        panel(out, 'metal', [p, q, r], [0, 1, 0], tint(silver, 0.979 + tone * 0.008));
        panel(out, 'metal', [p, r, s], [0, 1, 0], tint(silver, 0.937 + tone * 0.014));
      } else {
        panel(out, 'metal', [p, q, r, s], [0, 1, 0], silver);
      }
    }
  }
  for (const aperture of active) {
    for (const direction of [-1, 1]) {
      const za = aperture.center + direction * aperture.a;
      const zb = aperture.center + direction * aperture.b;
      panel(
        out,
        'warm',
        [
          roof(a.x, za, a.profile),
          roof(b.x, zb, b.profile),
          roof(b.x, zb, b.profile, 1.4),
          roof(a.x, za, a.profile, 1.4),
        ],
        [0, 0, -direction],
        umber,
      );
    }
    const za = aperture.center - aperture.a;
    const zb = aperture.center - aperture.b;
    const pa = roof(a.x, aperture.center, a.profile, 2.7);
    const pb = roof(b.x, aperture.center, b.profile, 2.7);
    const lower = (p, z) => [p[0], p[1], z];
    if (aperture.a > 0.04 && aperture.b > 0.04) {
      panel(
        out,
        'glass',
        [
          lower(pa, za),
          lower(pb, zb),
          lower(pb, aperture.center + aperture.b),
          lower(pa, aperture.center + aperture.a),
        ],
        [0, 1, 0],
        glazing,
      );
    }
  }
}

function shellEdge(out, a, b, north, detailed) {
  const side = north ? -1 : 1;
  const za = a.profile[north ? 0 : 1];
  const zb = b.profile[north ? 0 : 1];
  const pa = roof(a.x, za, a.profile);
  const pb = roof(b.x, zb, b.profile);
  const setback = north && portal((a.x + b.x) / 2) ? 5.8 : 2.4;
  const drop = (p, meters) => [p[0], p[1] - meters, p[2]];
  const back = (p, y) => [p[0], Math.max(terraceLevel + 0.12, y), p[2] - setback * side];
  const hemA = drop(pa, 0.56);
  const hemB = drop(pb, 0.56);
  const wallA = back(pa, Math.max(terraceLevel + 0.24, pa[1] - 0.9));
  const wallB = back(pb, Math.max(terraceLevel + 0.24, pb[1] - 0.9));
  const baseA = back(pa, terraceLevel + 0.11);
  const baseB = back(pb, terraceLevel + 0.11);
  panel(out, 'hem', [pa, pb, hemB, hemA], [0, 0, side], edge);
  panel(out, 'hem', [hemA, hemB, wallB, wallA], [0, -1, 0], tint(edge, 0.77));
  panel(out, 'glass', [baseA, baseB, wallB, wallA], [0, 0, side], glazing);
  if (setback > 5) {
    panel(
      out,
      'warm',
      [
        [pa[0], wallA[1], wallA[2]],
        [pb[0], wallB[1], wallB[2]],
        [pb[0], wallB[1] + 0.85, wallB[2]],
        [pa[0], wallA[1] + 0.85, wallA[2]],
      ],
      [0, 0, side],
      umber,
    );
  }
  if (detailed && wallB[1] - terraceLevel > 1.4) {
    const bar = (p, q, t, y) => [mix(p[0], q[0], t), y, mix(p[2], q[2], t) + side * 0.055];
    panel(
      out,
      'hem',
      [
        bar(baseA, baseB, 0.2, baseA[1]),
        bar(baseA, baseB, 0.23, baseB[1]),
        bar(wallA, wallB, 0.23, mix(wallA[1], wallB[1], 0.23)),
        bar(wallA, wallB, 0.2, mix(wallA[1], wallB[1], 0.2)),
      ],
      [0, 0, side],
      edge,
    );
  }
}

function shell(out, tier) {
  const interval = [29, 13, 6.6][tier];
  const sections = new Set(stations.map(([x]) => x));
  for (let i = 1; i < stations.length; i++) {
    const from = stations[i - 1][0];
    const to = stations[i][0];
    const slices = Math.ceil((to - from) / interval);
    for (let j = 1; j < slices; j++) sections.add(mix(from, to, j / slices));
  }
  if (tier) {
    for (const { x, rx } of openings) {
      const sides = tier === 2 ? 16 : 8;
      for (let i = 0; i <= sides; i++) sections.add(x - rx * Math.cos((Math.PI * i) / sides));
    }
  }
  const profiles = [...sections].sort((a, b) => a - b).map((x) => ({ x, profile: section(x) }));
  for (let i = 1; i < profiles.length; i++) {
    const a = profiles[i - 1];
    const b = profiles[i];
    if (b.x - a.x < 0.006) continue;
    roofBands(out, a, b, [6, 11, 30][tier], tier > 0, tier === 2);
    shellEdge(out, a, b, false, tier > 0);
    shellEdge(out, a, b, true, tier > 0);
  }
  for (const [index, direction] of [
    [0, -1],
    [profiles.length - 1, 1],
  ]) {
    const { x, profile } = profiles[index];
    const [n, s, , , lower, upper] = profile;
    panel(
      out,
      'glass',
      [
        [x, terraceLevel + 0.08, n],
        [x, terraceLevel + 0.08, s],
        [x, upper, s],
        [x, lower, n],
      ],
      [direction, 0, 0],
      glazing,
    );
    const sections = tier ? 10 : 6;
    for (let i = 0; i < sections; i++) {
      const a = mix(n, s, i / sections);
      const b = mix(n, s, (i + 1) / sections);
      panel(
        out,
        'hem',
        [
          [x, mix(lower, upper, i / sections) - 0.06, a],
          [x, mix(lower, upper, (i + 1) / sections) - 0.06, b],
          roof(x, b, profile),
          roof(x, a, profile),
        ],
        [direction, 0, 0],
        edge,
      );
    }
  }
}

// Opposite ledges on the same public plaza, with the outer wings facing the canal.
const deckSections = [
  [-267, 12, 49],
  [-250, -67, 76],
  [-230, -114, 77],
  [-203, -116, 81],
  [-148, -107, 118],
  [-110, -103, 130],
  [-75, -102, 140],
  [-33, -98, 151],
  [7, -98, 154],
  [42, -100, 156],
  [80, -103, 151],
  [126, -107, 142],
  [173, -112, 129],
  [216, -115, 117],
  [252, -103, 105],
  [278, -37, 97],
  [312, -15, 83],
  [345, -5, 68],
  [358, 3, 40],
];

function deck(out, tier) {
  for (let i = 1; i < deckSections.length; i++) {
    const [x0, n0, s0] = deckSections[i - 1];
    const [x1, n1, s1] = deckSections[i];
    const y = terraceLevel;
    panel(
      out,
      'footing',
      [
        [x0, y, n0],
        [x1, y, n1],
        [x1, y, s1],
        [x0, y, s0],
      ],
      [0, 1, 0],
      tint(limestone, i % 3 === 0 ? 0.985 : 1),
    );
    for (const [a, b, dir] of [
      [n0, n1, -1],
      [s0, s1, 1],
    ]) {
      panel(
        out,
        'footing',
        [
          [x0, 0, a],
          [x1, 0, b],
          [x1, y, b],
          [x0, y, a],
        ],
        [0, 0, dir],
        wall,
      );
    }
  }
  for (const [i, direction] of [
    [0, -1],
    [deckSections.length - 1, 1],
  ]) {
    const [x, n, s] = deckSections[i];
    panel(
      out,
      'footing',
      [
        [x, 0, n],
        [x, 0, s],
        [x, 8, s],
        [x, 8, n],
      ],
      [direction, 0, 0],
      wall,
    );
  }
  const steps = [4, 22, 32][tier];
  const stairs = (x0, x1, z0, z1, ground) => {
    const toward = z1 > z0 ? -1 : 1;
    for (let i = 0; i < steps; i++) {
      const y0 = mix(ground, terraceLevel, i / steps);
      const y1 = mix(ground, terraceLevel, (i + 1) / steps);
      const a = mix(z0, z1, i / steps);
      const b = mix(z0, z1, (i + 1) / steps);
      panel(
        out,
        'footing',
        [
          [x0, y1, a],
          [x1, y1, a],
          [x1, y1, b],
          [x0, y1, b],
        ],
        [0, 1, 0],
        tint(limestone, i % 4 === 0 ? 0.9 : 0.98),
      );
      panel(
        out,
        'footing',
        [
          [x0, y0, a],
          [x1, y0, a],
          [x1, y1, a],
          [x0, y1, a],
        ],
        [0, 0, toward],
        wall,
      );
      for (const [x, sign] of [
        [x0, -1],
        [x1, 1],
      ]) {
        panel(
          out,
          'footing',
          [
            [x, 0, a],
            [x, 0, b],
            [x, y1, b],
            [x, y1, a],
          ],
          [sign, 0, 0],
          wall,
        );
      }
    }
  };
  stairs(-121, -28, -151, -102, 0.7);
  stairs(16, 127, -156, -109, 0.8);
  stairs(18, 51, 182, 154, 0.34);
  stairs(-226, -207, -138, -114, 2.4);
  if (tier) {
    const approach = [
      [-24, 0.7, -152],
      [13, 0.73, -152],
      [16, 8, -98],
      [-27, 8, -98],
    ];
    panel(out, 'footing', approach, [0, 1, 0], tint(limestone, 0.88));
    for (const [ia, ib, side] of [
      [0, 3, -1],
      [1, 2, 1],
    ]) {
      const lower = approach[ia];
      const upper = approach[ib];
      panel(
        out,
        'footing',
        [[lower[0], 0, lower[2]], [upper[0], 0, upper[2]], upper, lower],
        [side, 0, 0],
        wall,
      );
    }
  }
  box(out, 'footing', [-121, 7.63, -102], [-28, 8.015, -97], limestone);
  box(out, 'footing', [16, 7.63, -109], [127, 8.015, -98], limestone);
  box(out, 'footing', [18, 7.63, 153], [51, 8.015, 155], limestone);
  if (!tier) return;
  for (const [a, b, z] of [
    [-211, -170, 61],
    [-146, -109, 81],
    [-69, -28, 99],
    [66, 111, 99],
    [143, 201, 88],
    [230, 267, 68],
    [265, 300, 50],
  ]) {
    const radius = (b - a) / 2;
    island(out, [(a + b) / 2, z], [radius, 4.5], 12);
  }
  for (const [center, size] of [
    [
      [-6, -43],
      [12, 15],
    ],
    [
      [17, -52],
      [6, 7],
    ],
    [
      [-234, 44],
      [12, 9],
    ],
    [
      [284, -6],
      [11, 7],
    ],
    [
      [308, 31],
      [13, 8],
    ],
  ]) {
    island(out, center, size, 16);
  }
  if (tier === 2) {
    for (const [x, z, scale] of [
      [-12, -43, 1],
      [-2, -37, 0.84],
      [-6, -51, 0.85],
      [18, -53, 0.56],
    ]) {
      const y = (height) => 8.32 + height * scale;
      box(
        out,
        'planted',
        [x - 0.18, y(0), z - 0.18],
        [x + 0.18, y(3.65), z + 0.18],
        [0.23, 0.18, 0.11],
      );
      profile(
        out,
        [
          [y(2.5), 2.2 * scale, 2.1 * scale],
          [y(4.2), 4.3 * scale, 4.0 * scale, 'planted', tint(leaf, 0.9)],
          [y(6.6), 3.3 * scale, 3.2 * scale, 'planted', leaf],
          [y(8.1), 1.0 * scale, 0.9 * scale, 'planted', tint(leaf, 1.14)],
        ],
        9,
        [x, z],
      );
    }
  }
}

function island(out, [x, z], [rx, rz], sides) {
  const point = (i, height) => {
    const a = (2 * Math.PI * i) / sides;
    return [x + rx * Math.cos(a), height, z + rz * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const p = point(i, 8.32);
    const q = point(i + 1, 8.32);
    panel(out, 'planted', [[x, 8.32, z], p, q], [0, 1, 0], tint(leaf, 0.94 + (i % 3) * 0.04));
    panel(out, 'footing', [p, q, point(i + 1, 8), point(i, 8)], [p[0] - x, 0, p[2] - z], wall);
  }
}

function build(out, tier) {
  shell(out, tier);
  deck(out, tier);
  if (tier) {
    box(out, 'glass', [-66, 8, 50], [66, 11.1, 62], glazing);
    box(out, 'hem', [-67, 11.1, 49.5], [67, 11.34, 63.4], edge);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
