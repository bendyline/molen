/** An eight-sided tower whose plan turns from square to near-diamond and back, with a ribbon on every edge. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  columns: { graph: 'metal_painted', slot: 'wall', metallic: 0.12, roughness: 0.5 },
  divisions: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.57 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.81 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wangchao planar glazing',
    slot: 'window',
    metallic: 0.18,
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

const lobbyTop = 13.4;
const roofTop = 280;
const foot = -1.2;
const champagne = [0.79, 0.75, 0.67];
const lightMetal = [0.62, 0.59, 0.52];
const grille = [0.095, 0.125, 0.165];
const joint = [0.12, 0.15, 0.19];
const glass = [0.225, 0.27, 0.36];
const crown = [0.19, 0.22, 0.27];
const stone = [0.48, 0.425, 0.335];
const sill = [0.245, 0.242, 0.23];
const scale = (color, amount) => color.map((channel) => channel * amount);
const mix = (a, b, t) => a * (1 - t) + b * t;

// Level, half breadth of the plan, half width of the four faces that keep the street axes. From 123 m up
// these are solved from an open photograph with a fitted camera. The foot is the mapped octagon of 47 by
// 49 m; the sweep between repeats the upper one, because other buildings hide it in the photograph.
const profile = [
  [0, 23.94, 16.2],
  [13, 24.5, 14.9],
  [26, 25.5, 11.6],
  [40, 26.6, 7.5],
  [56, 27.6, 3.4],
  [73, 27.9, 1.9],
  [90, 27.2, 5],
  [107, 25.4, 10.4],
  [123, 23, 15],
  [132, 21.4, 17.4],
  [141, 20.4, 17.6],
  [150, 20.4, 16.2],
  [162, 21.6, 13],
  [175, 23.1, 8.7],
  [189, 24.4, 4.6],
  [202, 24.8, 2.1],
  [213, 24.2, 1.7],
  [223, 22.9, 3.1],
  [237, 20.8, 5.9],
  [250, 18.7, 8.4],
  [264, 16.5, 11],
  [274, 14.9, 12.7],
  [280, 14.2, 13],
];
/** Breadth and face width on one level, and the small difference between both street axes at the foot. */
function plan(height) {
  const next = Math.max(
    1,
    profile.findIndex(([level]) => level >= height),
  );
  const before = profile[next - 1],
    after = profile[next];
  const width = after[0] - before[0],
    t = Math.max(0, Math.min(1, (height - before[0]) / width));
  const t2 = t * t,
    t3 = t2 * t;
  const [d, w] = [1, 2].map((axis) => {
    const slope = (i) => {
      const a = profile[Math.max(0, i - 1)],
        b = profile[Math.min(profile.length - 1, i + 1)];
      return (b[axis] - a[axis]) / (b[0] - a[0]);
    };
    return (
      (2 * t3 - 3 * t2 + 1) * before[axis] +
      (t3 - 2 * t2 + t) * slope(next - 1) * width +
      (-2 * t3 + 3 * t2) * after[axis] +
      (t3 - t2) * slope(next) * width
    );
  });
  const k = 0.0191 * Math.max(0, 1 - height / 141);
  return { dx: d * (1 - k), dz: d * (1 + k), wx: w * (1 - k), wz: w * (1 + k) };
}
/** The eight corners on one level, counterclockwise from the end of the +X face. */
function corners(height, out = 0) {
  const { dx, dz, wx, wz } = plan(height);
  const [a, b] = [dx + out, dz + out],
    c = out * 0.41;
  return [
    [a, wz + c],
    [wx + c, b],
    [-wx - c, b],
    [-a, wz + c],
    [-a, -wz - c],
    [-wx - c, -b],
    [wx + c, -b],
    [a, -wz - c],
  ];
}
const at = ([x, z], y) => [x, y, z];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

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

function curtainWall(out, tier) {
  const floors = [12, 31, 62][tier];
  const share = 0.13;
  const mean = glass.map((v, i) => mix(v, grille[i], share));
  for (let floor = 0; floor < floors; floor++) {
    const base = mix(lobbyTop, roofTop, floor / floors),
      ceiling = mix(lobbyTop, roofTop, (floor + 1) / floors),
      line = mix(base, ceiling, share);
    const low = corners(base),
      top = corners(ceiling),
      mid = corners(line, 0.05),
      sole = corners(base, 0.05),
      // The glass runs on behind the dark grilles above and below, so that no slit stays open.
      under = corners(line - 0.25),
      upTo = Math.min(roofTop, ceiling + 0.25),
      over = corners(upTo);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        outward = [low[i][0] + low[j][0], 0, low[i][1] + low[j][1]];
      const tone = 0.97 + 0.03 * ((floor * 3 + i) % 3);
      if (tier === 0) {
        face(
          out,
          'glass',
          [at(low[i], base), at(low[j], base), at(top[j], ceiling), at(top[i], ceiling)],
          outward,
          mean,
        );
        continue;
      }
      face(
        out,
        'glass',
        [
          at(under[i], line - 0.25),
          at(under[j], line - 0.25),
          at(over[j], upTo),
          at(over[i], upTo),
        ],
        outward,
        scale(glass, tone),
      );
      face(
        out,
        'divisions',
        [at(sole[i], base), at(sole[j], base), at(mid[j], line), at(mid[i], line)],
        outward,
        grille,
      );
      if (tier < 2) continue;
      // Joints of the glazing at a steady three metres.
      const length = Math.hypot(low[i][0] - low[j][0], low[i][1] - low[j][1]);
      const g = corners(line, 0.03),
        h = corners(ceiling, 0.03);
      const upper = Math.hypot(top[i][0] - top[j][0], top[i][1] - top[j][1]);
      for (let k = Math.ceil((1.4 - length / 2) / 3); k * 3 < length / 2 - 1.2; k++) {
        if (Math.abs(k * 3) > upper / 2 - 0.6) continue;
        const p = (row, y, wide, s) => at(between(row[i], row[j], 0.5 + (k * 3 + s) / wide), y);
        face(
          out,
          'divisions',
          [
            p(g, line, length, -0.05),
            p(g, line, length, 0.05),
            p(h, ceiling, upper, 0.05),
            p(h, ceiling, upper, -0.05),
          ],
          outward,
          joint,
        );
      }
    }
  }
  // Roof one metre below the upper edge of the glass.
  const rim = corners(roofTop),
    inner = corners(roofTop, -0.45),
    deck = roofTop - 1.1;
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const outward = [rim[i][0] + rim[j][0], 0, rim[i][1] + rim[j][1]];
    face(out, 'roof', [[0, deck, 0], at(inner[i], deck), at(inner[j], deck)], [0, 1, 0], crown);
    face(
      out,
      'divisions',
      [at(rim[i], roofTop), at(rim[j], roofTop), at(inner[j], roofTop), at(inner[i], roofTop)],
      [0, 1, 0],
      lightMetal,
    );
    if (tier)
      face(
        out,
        'divisions',
        [at(inner[i], deck), at(inner[j], deck), at(inner[j], roofTop), at(inner[i], roofTop)],
        outward.map((v) => -v),
        lightMetal,
      );
  }
}

/** Glazed foot of the tower with its dark base course. */
function lobby(out, tier) {
  const low = corners(0.12),
    top = corners(lobbyTop + 0.25),
    sole = corners(0.12, 0.06),
    earth = corners(0, 0.06);
  const walled = glass.map((v, i) => mix(v, stone[i], 0.4));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      outward = [low[i][0] + low[j][0], 0, low[i][1] + low[j][1]];
    face(
      out,
      tier === 2 ? 'lobby' : 'glass',
      [
        at(low[i], 0.12),
        at(low[j], 0.12),
        at(top[j], lobbyTop + 0.25),
        at(top[i], lobbyTop + 0.25),
      ],
      outward,
      tier === 2 ? [0.4, 0.49, 0.58] : walled,
    );
    face(
      out,
      'plinth',
      [at(earth[i], foot), at(earth[j], foot), at(sole[j], 0.12), at(sole[i], 0.12)],
      outward,
      sill,
    );
    face(out, 'plinth', [at(sole[i], 0.12), at(sole[j], 0.12), [0, 0.12, 0]], [0, 1, 0], sill);
    if (tier < 2) continue;
    const length = Math.hypot(low[i][0] - low[j][0], low[i][1] - low[j][1]),
      count = Math.max(2, Math.round(length / 3.4));
    const g = corners(0.12, 0.05),
      h = corners(lobbyTop, 0.05);
    for (let k = 1; k < count; k++) {
      const p = (row, y, s) => at(between(row[i], row[j], k / count + s / length), y);
      face(
        out,
        'divisions',
        [p(g, 0.12, -0.07), p(g, 0.12, 0.07), p(h, lobbyTop, 0.07), p(h, lobbyTop, -0.07)],
        outward,
        joint,
      );
    }
  }
}

/** The eight ribbons: they lie on the corners of the plan from the ground to the roof. */
function megaColumns(out, tier) {
  const intervals = [14, 34, 62][tier];
  for (let i = 0; i < 8; i++) {
    const before = (i + 7) % 8,
      after = (i + 1) % 8;
    const section = (height) => {
      const ring = corners(Math.min(height, roofTop)),
        [x, z] = ring[i];
      const unit = (a, b) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      };
      const back = unit(ring[i], ring[before]),
        ahead = unit(ring[i], ring[after]);
      const l = Math.hypot(back[0] + ahead[0], back[1] + ahead[1]);
      const n = [-(back[0] + ahead[0]) / l, -(back[1] + ahead[1]) / l];
      const foot = Math.max(0, 1 - height / 46),
        half = 0.78 + 0.62 * foot,
        proud = 0.62 + 0.35 * foot;
      const leg = (u, w, r) => [x + u[0] * w + n[0] * r, z + u[1] * w + n[1] * r];
      return [
        leg(back, half, -0.12),
        leg(back, half, proud),
        leg(ahead, half, proud),
        leg(ahead, half, -0.12),
      ].map((p) => at(p, height));
    };
    const levels = [
      foot,
      ...Array.from({ length: intervals + 1 }, (_, j) => ((roofTop + 0.12) * j) / intervals),
    ];
    for (let j = 1; j < levels.length; j++) {
      const a = section(Math.max(0, levels[j - 1])),
        b = section(levels[j]);
      for (const p of a) p[1] = levels[j - 1];
      const mid = a[1].map((v, k) => (v + a[2][k]) / 2),
        core = a[0].map((v, k) => (v + a[3][k]) / 2);
      const outward = [mid[0] - core[0], 0, mid[2] - core[2]],
        aside = [a[2][0] - a[1][0], 0, a[2][2] - a[1][2]];
      face(out, 'columns', [a[1], a[2], b[2], b[1]], outward, champagne);
      face(
        out,
        'columns',
        [a[0], a[1], b[1], b[0]],
        aside.map((v) => -v),
        scale(champagne, 0.86),
      );
      face(out, 'columns', [a[2], a[3], b[3], b[2]], aside, scale(champagne, 0.86));
      if (j === levels.length - 1)
        face(out, 'columns', [b[0], b[1], b[2], b[3]], [0, 1, 0], champagne);
    }
  }
}

function entrance(out, quarter, detailed) {
  const angle = (Math.PI / 2) * quarter;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const outward = [-s, 0, c];
  const { dx, dz } = plan(0);
  const edge = quarter % 2 === 0 ? dz : dx;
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
    const p = location(a, 1.5);
    const q = location(b, 1.5);
    face(out, 'columns', [p, q, location(innerB, 1.5), location(innerA, 1.5)], outward, lightMetal);
    face(
      out,
      'columns',
      [p, q, location(b, -0.44), location(a, -0.44)],
      [c * (a[0] + b[0]), 8, s * (a[0] + b[0])],
      scale(champagne, 0.8),
    );
    // Inner side of the frame.
    face(
      out,
      'columns',
      [location(innerA, 1.5), location(innerB, 1.5), location(innerB, 0.4), location(innerA, 0.4)],
      [-c * (a[0] + b[0]), i > 4 && i < 8 ? -8 : -1, -s * (a[0] + b[0])],
      scale(champagne, 0.6),
    );
    face(
      out,
      'glass',
      [location([0, 0.12], 0.41), location(innerA, 0.41), location(innerB, 0.41)],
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
  // Low step before the doors.
  panel('plinth', -7.7, 7.7, foot, 0.13, 1.55, sill);
  face(
    out,
    'plinth',
    [
      location([-7.7, 0.13], 1.55),
      location([7.7, 0.13], 1.55),
      location([7.7, 0.13], -0.3),
      location([-7.7, 0.13], -0.3),
    ],
    [0, 1, 0],
    sill,
  );
  for (const x of [-7.7, 7.7])
    face(
      out,
      'plinth',
      [
        location([x, foot], 1.55),
        location([x, foot], -0.3),
        location([x, 0.13], -0.3),
        location([x, 0.13], 1.55),
      ],
      [c * x, 0, s * x],
      sill,
    );
  panel('glass', -2.8, 2.8, 0.16, 3.68, 0.46, scale(glass, 0.67));
  if (!detailed) return;
  for (const center of [-3.4, 3.4]) {
    for (let i = 0; i < 6; i++) {
      const a = -1.35 + (i * 2.7) / 6;
      const b = a + 2.7 / 6;
      const pa = 0.46 + 0.8 * Math.sqrt(1 - (a / 1.35) * (a / 1.35));
      const pb = 0.46 + 0.8 * Math.sqrt(1 - (b / 1.35) * (b / 1.35));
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
    }
  }
  panel('divisions', -0.05, 0.05, 0.15, 3.71, 0.5, lightMetal);
}

/** Travertine core and ceiling behind the clear glass of the lobby. */
function visibleLobbyCore(out) {
  const rings = [
    [0.1, 0.46],
    [5.8, 0.48],
    [9.65, 0.57],
    [lobbyTop - 0.15, 0.71],
  ].map(([height, share]) => [height, corners(0).map(([x, z]) => [x * share, z * share])]);
  const rim = corners(lobbyTop - 0.15, -0.15);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const outward = [rim[i][0] + rim[j][0], 0, rim[i][1] + rim[j][1]];
    for (let k = 1; k < rings.length; k++) {
      const [y0, a] = rings[k - 1],
        [y1, b] = rings[k];
      face(
        out,
        'plinth',
        [at(a[i], y0), at(a[j], y0), at(b[j], y1), at(b[i], y1)],
        outward,
        scale(stone, 0.91 + 0.07 * k),
      );
    }
    const [y, last] = rings.at(-1);
    face(
      out,
      'plinth',
      [at(last[i], y), at(last[j], y), at(rim[j], y), at(rim[i], y)],
      [0, -1, 0],
      scale(stone, 0.66),
    );
  }
}

function build(out, tier) {
  curtainWall(out, tier);
  lobby(out, tier);
  megaColumns(out, tier);
  if (tier === 2) visibleLobbyCore(out);
  if (tier === 0) return;
  for (let side = 0; side < 4; side++) entrance(out, side, tier === 2);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
