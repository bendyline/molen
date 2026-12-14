/** The paired champagne aluminum ribbons, two expanding floor-plate zones, and glazed public lobby. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  columns: { graph: 'metal_painted', slot: 'wall', metallic: 0.23, roughness: 0.55 },
  divisions: { graph: 'metal_painted', slot: 'trim', metallic: 0.25, roughness: 0.57 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.81 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wangchao planar glazing',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.28,
  },
  lobby: {
    localRef: 'palette:#edf5ff',
    name: 'Wangchao clear lobby glazing',
    slot: 'window',
    metallic: 0.15,
    roughness: 0.23,
    alphaMode: 'BLEND',
    baseColorFactor: [0.94, 0.98, 1, 0.39],
  },
};

const tau = 2 * Math.PI;
const lobbyTop = 12.6;
const roofTop = 280;
const champagne = [0.73, 0.65, 0.53];
const lightMetal = [0.64, 0.6, 0.51];
const vent = [0.15, 0.16, 0.17];
const glass = [0.175, 0.235, 0.345];
const crown = [0.19, 0.22, 0.27];
const stone = [0.48, 0.425, 0.335];
const sill = [0.245, 0.242, 0.23];
const scale = (color, amount) => color.map((channel) => channel * amount);

// The completed elevation has two outward sweeps. The lobby encloses the measured 47 × 49 m footprint.
const profiles = [
  [0, 22.95, 23.75, 0.46],
  [13, 23, 23.8, 0.45],
  [38, 25.5, 26.3, 0.29],
  [66, 27.5, 28.4, 0.095],
  [85, 27.6, 28.5, 0.038],
  [106, 25.3, 26.1, 0.245],
  [128, 21.9, 22.6, 0.488],
  [144, 20.2, 20.9, 0.62],
  [161, 20.8, 21.5, 0.405],
  [184, 22.4, 23.1, 0.168],
  [203, 23.7, 24.5, 0.037],
  [218, 23.5, 24.2, 0.102],
  [241, 21.4, 22.1, 0.252],
  [263, 18.0, 18.6, 0.455],
  [280, 15.0, 15.55, 0.64],
];

function dimensions(height) {
  const next = profiles.findIndex(([level]) => level >= height);
  if (next <= 0) return profiles[next === 0 ? 0 : profiles.length - 1].slice(1);
  const before = profiles[next - 1];
  const after = profiles[next];
  const width = after[0] - before[0];
  const t = (height - before[0]) / width;
  const t2 = t * t;
  const t3 = t2 * t;
  return before.slice(1).map((value, index) => {
    const axis = index + 1;
    const prev = profiles[next - 2];
    const following = profiles[next + 1];
    const delta = (after[axis] - value) / width;
    const slope = (a, b) => (a * b > 0 ? (2 * a * b) / (a + b) : 0);
    const start = prev ? slope((value - prev[axis]) / (before[0] - prev[0]), delta) : delta;
    const end = following
      ? slope(delta, (following[axis] - after[axis]) / (following[0] - after[0]))
      : delta;
    return (
      (2 * t3 - 3 * t2 + 1) * value +
      (t3 - 2 * t2 + t) * start * width +
      (-2 * t3 + 3 * t2) * after[axis] +
      (t3 - t2) * end * width
    );
  });
}

function radial(angle, height, expansion = 0) {
  const [x, z] = dimensions(height);
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return [
    Math.sign(cosine) * Math.sqrt(Math.abs(cosine)) * (x + expansion),
    height,
    Math.sign(sine) * Math.sqrt(Math.abs(sine)) * (z + expansion),
  ];
}

function face(out, group, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const aligned = normal.reduce((sum, axis, i) => sum + axis * direction[i], 0) >= 0;
  const wound = aligned ? points : [...points].reverse();
  if (wound.length === 3) {
    out.addTriangle(
      group,
      'palette:#ffffff',
      wound,
      normalFor(...wound),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else {
    quad(out, group, wound, normalFor(...wound.slice(0, 3)), color);
  }
}

function curtainWall(out, sides, floors, detail) {
  const reflect = [1.07, 0.93, 0.83, 1.14];
  for (let i = 0; i < sides; i++) {
    const a = (tau * i) / sides;
    const b = (tau * (i + 1)) / sides;
    const middle = (a + b) / 2;
    const mullionWidth = 0.004 * Math.max(0.006, Math.sqrt(Math.abs(Math.sin(2 * a))));
    const outward = [Math.cos(middle), 0, Math.sin(middle)];
    const quadrant = Math.floor((middle + Math.PI / 4) / (Math.PI / 2)) % 4;
    const [x, , z] = radial(middle, 0);
    const tangential = quadrant % 2 === 0 ? z : x;
    const throughGlass = Math.max(0.14, 0.58 - Math.abs(tangential) / 47);
    const lobbyGlass = glass.map(
      (channel, j) => channel * (1 - throughGlass) + stone[j] * throughGlass,
    );
    face(
      out,
      detail ? 'lobby' : 'glass',
      [radial(a, 0.12), radial(b, 0.12), radial(b, lobbyTop), radial(a, lobbyTop)],
      outward,
      detail ? [0.4, 0.49, 0.58] : lobbyGlass,
    );
    if (detail) {
      face(
        out,
        'divisions',
        [
          radial(a, 0.13, 0.1),
          radial(a + mullionWidth, 0.13, 0.1),
          radial(a + mullionWidth, lobbyTop, 0.1),
          radial(a, lobbyTop, 0.1),
        ],
        outward,
        vent,
      );
    }

    for (let floor = 0; floor < floors; floor++) {
      const base = lobbyTop + ((roofTop - lobbyTop) * floor) / floors;
      const ceiling = lobbyTop + ((roofTop - lobbyTop) * (floor + 1)) / floors;
      const mid = base + (ceiling - base) * (detail ? 0.075 : 0.065);
      const skyLobby = (base >= 97 && base <= 104) || (base >= 186 && base <= 194);
      const color = scale(
        glass,
        reflect[quadrant] * (0.92 + ((i * 3 + floor) % 5) * 0.032) * (skyLobby ? 0.84 : 1),
      );
      face(
        out,
        'glass',
        [radial(a, mid), radial(b, mid), radial(b, ceiling), radial(a, ceiling)],
        outward,
        color,
      );
      face(
        out,
        'divisions',
        [
          radial(a, base, 0.03),
          radial(b, base, 0.03),
          radial(b, mid, 0.035),
          radial(a, mid, 0.035),
        ],
        outward,
        scale(lightMetal, skyLobby ? 0.68 : 0.67 + 0.053 * Math.abs(Math.cos(middle))),
      );
      if (detail && i % 2 === 0) {
        face(
          out,
          'divisions',
          [
            radial(a, mid, 0.12),
            radial(a + mullionWidth, mid, 0.12),
            radial(a + mullionWidth, ceiling, 0.12),
            radial(a, ceiling, 0.12),
          ],
          outward,
          vent,
        );
      }
    }
    face(
      out,
      'plinth',
      [radial(a, 0), radial(b, 0), radial(b, 0.12), radial(a, 0.12)],
      outward,
      sill,
    );
    face(
      out,
      'roof',
      [[0, roofTop - 0.68, 0], radial(a, roofTop, -0.4), radial(b, roofTop, -0.4)],
      [0, 1, 0],
      crown,
    );
    face(
      out,
      'divisions',
      [radial(a, roofTop, -0.4), radial(b, roofTop, -0.4), radial(b, roofTop), radial(a, roofTop)],
      [0, 1, 0],
      lightMetal,
    );
  }
}

function megaColumns(out, intervals, detail) {
  for (let i = 0; i < 8; i++) {
    const corner = Math.PI / 4 + (Math.PI / 2) * Math.floor(i / 2);
    const side = i % 2 ? 1 : -1;
    const section = (height) => {
      const [, , gap] = dimensions(height);
      const angle = corner + side * gap;
      const width = 0.033 + 0.034 * Math.max(0, 1 - height / 42);
      const stand = 0.52 + 0.4 * Math.max(0, 1 - height / 47);
      return [
        radial(angle - side * (width + 0.04), height, -0.11),
        radial(angle - side * (width + 0.014), height, stand * 0.65),
        radial(angle - side * width, height, stand),
        radial(angle + side * width, height, stand),
        radial(angle + side * width, height, -0.06),
      ];
    };
    for (let j = 0; j < intervals; j++) {
      const low = (roofTop * j) / intervals;
      const high = (roofTop * (j + 1)) / intervals;
      const a = section(low);
      const b = section(high);
      const outward = [Math.cos(corner), 0, Math.sin(corner)];
      face(out, 'columns', [a[2], a[3], b[3], b[2]], outward, champagne);
      face(
        out,
        'columns',
        [a[3], a[4], b[4], b[3]],
        [-side * Math.sin(corner), 0, side * Math.cos(corner)],
        scale(champagne, 0.83),
      );
      if (detail) {
        face(
          out,
          'columns',
          [a[1], a[2], b[2], b[1]],
          [side * Math.sin(corner), 0, -side * Math.cos(corner)],
          lightMetal,
        );
        face(out, 'divisions', [a[0], a[1], b[1], b[0]], outward, vent);
      }
    }
  }
}

function entrance(out, quarter, detailed) {
  const angle = (Math.PI / 2) * quarter;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const outward = [-s, 0, c];
  const edge = quarter % 2 === 0 ? 23.75 : 22.95;
  const portal = [
    [-7.6, 0.12],
    [-7.6, 2.58],
    [-7.33, 3.57],
    [-6.62, 4.18],
    [-5.57, 4.55],
    [-3.64, 4.74],
    [3.64, 4.74],
    [5.57, 4.55],
    [6.62, 4.18],
    [7.33, 3.57],
    [7.6, 2.58],
    [7.6, 0.12],
  ];
  const location = ([x, y], extension) => [
    c * x - s * (edge + extension),
    y,
    s * x + c * (edge + extension),
  ];
  const recess = ([x, y]) => [x * 0.92, 0.12 + (y - 0.12) * 0.88];
  for (let i = 1; i < portal.length; i++) {
    const a = portal[i - 1];
    const b = portal[i];
    const innerA = recess(a);
    const innerB = recess(b);
    const p = location(a, 1.3);
    const q = location(b, 1.3);
    face(out, 'columns', [p, q, location(innerB, 1.3), location(innerA, 1.3)], outward, lightMetal);
    face(
      out,
      'columns',
      [p, q, location(b, -0.44), location(a, -0.44)],
      [c * (a[0] + b[0]), 8, s * (a[0] + b[0])],
      scale(champagne, 0.77),
    );
    face(
      out,
      'glass',
      [location([0, 0.12], 0.21), location(innerA, 0.21), location(innerB, 0.21)],
      outward,
      scale(stone, i < 5 || i > 7 ? 0.72 : 0.62),
    );
  }
  const panel = (key, x0, x1, y0, y1, projection, color) =>
    face(
      out,
      key,
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => location(p, projection)),
      outward,
      color,
    );
  panel('plinth', -7.65, 7.65, 0.015, 0.14, 1.25, sill);
  panel('glass', -2.8, 2.8, 0.16, 3.68, 0.24, scale(glass, 0.67));
  if (!detailed) return;
  for (const center of [-3.4, 3.4]) {
    for (let i = 0; i < 6; i++) {
      const a = -1.35 + (i * 2.7) / 6;
      const b = a + 2.7 / 6;
      const pa = 0.28 + 0.88 * Math.sqrt(1 - (a / 1.35) * (a / 1.35));
      const pb = 0.28 + 0.88 * Math.sqrt(1 - (b / 1.35) * (b / 1.35));
      face(
        out,
        'glass',
        [
          location([center + a, 0.14], pa),
          location([center + b, 0.14], pb),
          location([center + b, 3.75], pb),
          location([center + a, 3.75], pa),
        ],
        outward,
        scale(stone, 0.36 + (i % 3) * 0.16),
      );
      panel('divisions', center + a, center + a + 0.06, 0.14, 3.75, pa + 0.026, vent);
    }
  }
  panel('divisions', -0.028, 0.028, 0.15, 3.71, 0.28, lightMetal);
}

function visibleLobbyCore(out) {
  const rings = [
    [0.1, 10.8, 11.6],
    [5.8, 11.2, 12],
    [9.65, 13.45, 14.2],
    [12.5, 16.9, 17.55],
  ];
  const sides = 16;
  function point([height, rx, rz], angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [
      Math.sign(c) * Math.sqrt(Math.abs(c)) * rx,
      height,
      Math.sign(s) * Math.sqrt(Math.abs(s)) * rz,
    ];
  }
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides;
    const b = ((i + 1) * tau) / sides;
    const outward = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    for (let j = 1; j < rings.length; j++) {
      face(
        out,
        'plinth',
        [point(rings[j - 1], a), point(rings[j - 1], b), point(rings[j], b), point(rings[j], a)],
        outward,
        scale(stone, 0.91 + 0.07 * j),
      );
    }
    face(
      out,
      'plinth',
      [
        point(rings.at(-1), a),
        point(rings.at(-1), b),
        radial(b, 12.48, -0.15),
        radial(a, 12.48, -0.15),
      ],
      [0, -1, 0],
      scale(stone, 0.66),
    );
    face(
      out,
      'plinth',
      [[0, 0.095, 0], radial(a, 0.095, -0.1), radial(b, 0.095, -0.1)],
      [0, 1, 0],
      sill,
    );
  }
}

function build(out, mode) {
  curtainWall(out, [16, 20, 44][mode], [8, 24, 52][mode], mode === 2);
  megaColumns(out, [11, 28, 52][mode], mode === 2);
  box(out, 'plinth', [-16, 0, -16], [16, 0.11, 16], sill);
  if (mode === 2) visibleLobbyCore(out);
  if (mode === 0) return;
  for (let side = 0; side < 4; side++) entrance(out, side, mode === 2);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
