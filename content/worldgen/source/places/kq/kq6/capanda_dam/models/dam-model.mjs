import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const controls = {
  anchor: [15.466341039, -9.795258874],
  heading: -1.118970338564,
  datum: 956,
  tailwater: -81,
  crestY: 5,
  foundationY: -105,
  wings: [
    [
      {
        x: -622.616,
        z: 98.855,
        width: 18,
        crest: 3.8,
        toe: 1.2406867229673253,
      },
      {
        x: -562.56,
        z: 78.521,
        width: 26,
        crest: 4,
        toe: -4.303547713824969,
      },
      {
        x: -422,
        z: 30.802,
        width: 34,
        crest: 4.2,
        toe: -18.451256792827962,
      },
      {
        x: -240.378,
        z: -27.386,
        width: 42,
        crest: 4.4,
        toe: -30.467350983698225,
      },
      {
        x: -166.342,
        z: -56.69,
        width: 50,
        crest: 4.6,
        toe: -26.80650696104817,
      },
      {
        x: -60.245,
        z: -95.686,
        width: 58,
        crest: 4.8,
        toe: -58.787523408814195,
      },
      {
        x: -39.271,
        z: -108.613,
        width: 66,
        crest: 5,
        toe: -68.9782725136015,
      },
    ],
    [
      {
        x: 80.148,
        z: -77.434,
        width: 66,
        crest: 5,
        toe: -56.044234221975785,
      },
      {
        x: 106.211,
        z: -63.42,
        width: 59.142857142857146,
        crest: 4.828571428571428,
        toe: -43.25377030870061,
      },
      {
        x: 163.612,
        z: -43.098,
        width: 52.285714285714285,
        crest: 4.6571428571428575,
        toe: -29.276977656041026,
      },
      {
        x: 220.53,
        z: -24.255,
        width: 45.42857142857143,
        crest: 4.485714285714286,
        toe: -25.173084534966847,
      },
      {
        x: 344.57,
        z: 12.191,
        width: 38.57142857142857,
        crest: 4.314285714285714,
        toe: -16.681938482168107,
      },
      {
        x: 470.166,
        z: 47.903,
        width: 31.714285714285715,
        crest: 4.142857142857143,
        toe: -15.298170045392112,
      },
      {
        x: 570.758,
        z: 78.944,
        width: 24.85714285714286,
        crest: 3.9714285714285715,
        toe: 0.219782914014786,
      },
      {
        x: 622.616,
        z: 97.149,
        width: 18,
        crest: 3.8,
        toe: 2.137243627901171,
      },
    ],
  ],
  gate: {
    start: -39.271,
    end: 80.148,
    toeStart: -22,
    toeEnd: 66,
    bays: 4,
    crestZ: [-108.613, -104.60034003696055, -77.434],
  },
  contactLocal: [-630, 108],
  contactElevation: 958.33489415625,
  plant: [
    [-217.67817, 176.56031],
    [-90.9846, 118.3462],
    [-71.56037, 158.51549],
    [-80.18671, 163.4864],
    [-76.9636, 168.97518],
    [-92.75653, 179.95248],
    [-132.46642, 193.71278],
    [-165.73386, 207.00213],
    [-198.23052, 218.70326],
  ],
  plantRoof: [7, 8, 0, 7, 0, 1, 7, 1, 2, 7, 2, 3, 7, 3, 4, 4, 5, 6, 4, 6, 7],
  spillwayAxis: [
    [25.07588, -104.6278],
    [19.23549, 2.42602],
  ],
  bridgeAxis: [
    [-15.41258, -89.93716],
    [10.12372, -89.31789],
    [35.84292, -84.35824],
    [60.30858, -74.12007],
    [79.89665, -64.6138],
  ],
  yard: [
    {
      x: -250,
      top: -27,
      foot: [-34.05131634375016, -29],
    },
    {
      x: -227.83333333333334,
      top: -28.233333333333334,
      foot: [-32.95592182161454, -30.233333333333334],
    },
    {
      x: -205.66666666666666,
      top: -29.46666666666667,
      foot: [-31.46666666666667, -31.46666666666667],
    },
    {
      x: -183.5,
      top: -30.7,
      foot: [-32.7, -32.7],
    },
    {
      x: -161.33333333333331,
      top: -31.933333333333334,
      foot: [-33.93333333333334, -34.597415125],
    },
    {
      x: -139.16666666666669,
      top: -33.166666666666664,
      foot: [-35.166666666666664, -40.8891663385416],
    },
    {
      x: -117,
      top: -34.4,
      foot: [-36.4, -45.96943360937507],
    },
  ],
  tailrace: [
    [-164.33386, 207.00213],
    [-152.92849999999999, 236.73883],
    [-152.60183999999998, 264.36941],
    [-163.15968999999998, 328.57982],
  ],
  apron: [
    [-165.73386, 207.00213],
    [-154.3285, 236.73883],
    [-154.00184, 264.36941],
    [-164.55969, 328.57982],
    [-174.55969, 328.57982],
    [-164.00184, 264.36941],
    [-164.3285, 236.73883],
    [-175.73386, 207.00213],
  ],
  apronRoof: [6, 7, 0, 6, 0, 1, 6, 1, 2, 2, 3, 4, 2, 4, 5, 2, 5, 6],
  scope:
    'Capanda Dam with both concrete wings, four deep spillway chutes, yellow crest machinery, switchyard, downstream generator hall and walled tailrace.',
  datumNote:
    'The underlying terrain has a low water-interior reading. This visual draft aligns the reservoir surface to the median mapped shoreline band and the crest to the nearby 958 m bank shoulders. The original heights remain available for review.',
};
const C = {
  wall: [0.46, 0.4, 0.34],
  joint: [0.34, 0.28, 0.23],
  lip: [0.55, 0.48, 0.39],
  road: [0.33, 0.34, 0.31],
  metal: [0.28, 0.3, 0.28],
  yellow: [0.83, 0.58, 0.12],
  roof: [0.64, 0.55, 0.4],
  glass: [0.17, 0.24, 0.26],
  dirt: [0.41, 0.29, 0.18],
};
export const damSurfaces = {
  far: { slot: 'wall', localRef: 'palette:#ffffff' },
  wall: { slot: 'wall', graph: 'concrete_boardformed' },
  joint: { slot: 'wall', graph: 'concrete_boardformed' },
  lip: { slot: 'wall', graph: 'concrete_boardformed' },
  road: { slot: 'foundation', graph: 'concrete_plain' },
  metal: { slot: 'door', graph: 'metal_painted' },
  yellow: { slot: 'door', graph: 'metal_painted' },
  roof: { slot: 'roof', graph: 'metal_standing_seam' },
  glass: { slot: 'window', graph: 'window_grid' },
  dirt: { slot: 'foundation', graph: 'gravel' },
};
const cfg = {
  skyline: {},
  district: { detail: true },
  street: { detail: true, near: true },
  closeup: { detail: true, near: true, fine: true },
  master: { detail: true, near: true, fine: true, master: true },
};
const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  sub = (a, b) => a.map((v, i) => v - b[i]);
function T(o, c, p, s, col, N) {
  p = p.map((p) => p.map(Math.fround));
  let n = cross(sub(p[1], p[0]), sub(p[2], p[0])),
    d = Math.hypot(...n);
  if (d < 1e-8) return;
  if (N && n.reduce((s, v, i) => s + v * N[i], 0) < 0) {
    p.reverse();
    n = n.map((v) => -v);
  }
  n = n.map((v) => v / d);
  o.addTriangle(
    c === cfg.skyline ? 'far' : s,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    col,
  );
}
function Q(o, c, p, s, col, N) {
  T(o, c, p.slice(0, 3), s, col, N);
  T(o, c, [p[0], p[2], p[3]], s, col, N);
}
const adapter = (o, c) => ({
  addTriangle: (s, r, p, n, uv, col) => T(o, c, p, s, col, n),
  addQuad: (s, r, p, n, uv, col) => Q(o, c, p, s, col, n),
  addConvexPolygon: (s, r, p, n, uv, col) => {
    for (let i = 1; i < p.length - 1; i++) T(o, c, [p[0], p[i], p[i + 1]], s, col, n);
  },
});
const { gate, crestY, tailwater, foundationY } = controls;
const lerp = (a, b, t) => a + (b - a) * t;
const quad = (o, c, p, s, n) => Q(o, c, p, s, C[s], n);
const tri = (o, c, p, s, n) => T(o, c, p, s, C[s], n);
const rod = (o, c, a, b, w, h, s = 'metal') => beam(adapter(o, c), s, a, b, w, h, C[s]);
function box(o, c, x, u, y, v, z, w, s) {
  const A = [x, y, z],
    B = [u, y, z],
    C = [u, y, w],
    D = [x, y, w],
    a = [x, v, z],
    b = [u, v, z],
    d = [u, v, w],
    e = [x, v, w];
  for (const [p, n] of [
    [
      [a, b, d, e],
      [0, 1, 0],
    ],
    [
      [A, B, b, a],
      [0, 0, -1],
    ],
    [
      [D, C, d, e],
      [0, 0, 1],
    ],
    [
      [A, D, e, a],
      [-1, 0, 0],
    ],
    [
      [B, C, d, b],
      [1, 0, 0],
    ],
  ])
    quad(o, c, p, s, n);
  if (c.near) quad(o, c, [A, B, C, D], s, [0, -1, 0]);
}

function wing(o, c, rows) {
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    const P = (p, v, y) => [p.x, y, p.z + v];
    quad(
      o,
      c,
      [P(a, 0, a.crest), P(b, 0, b.crest), P(b, 0, foundationY), P(a, 0, foundationY)],
      'wall',
      [0, 0, -1],
    );
    quad(
      o,
      c,
      [P(a, 0, a.crest), P(b, 0, b.crest), P(b, 11, b.crest), P(a, 11, a.crest)],
      'road',
      [0, 1, 0],
    );
    quad(
      o,
      c,
      [P(a, 11, a.crest), P(b, 11, b.crest), P(b, b.width, b.toe), P(a, a.width, a.toe)],
      'wall',
      [0, 1, 0.46],
    );
    quad(
      o,
      c,
      [
        P(a, a.width, a.toe),
        P(b, b.width, b.toe),
        P(b, b.width, foundationY),
        P(a, a.width, foundationY),
      ],
      'wall',
      [0, 0, 1],
    );
    if (!c.detail) continue;
    for (const z of [1.1, 9.6]) {
      rod(o, c, P(a, z, a.crest + 0.84), P(b, z, b.crest + 0.84), 0.105, 0.11);
    }
    const span = b.x - a.x,
      n = Math.max(1, Math.ceil(span / (c.fine ? 18 : 42)));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.16) / n,
        u = (j + 0.16 + (0.29 / span) * n) / n;
      const x = lerp(a.x, b.x, t),
        z = lerp(a.z, b.z, t),
        wide = lerp(a.width, b.width, t),
        top = lerp(a.crest, b.crest, t),
        foot = lerp(a.toe, b.toe, t);
      quad(
        o,
        c,
        [
          [x, top, z + 11.01],
          [lerp(a.x, b.x, u), top, z + 11.02],
          [x + 0.29, foot, z + wide + 0.02],
          [x, foot, z + wide + 0.01],
        ],
        'joint',
        [0, 1, 1],
      );
      for (const v of [1.1, 9.6]) rod(o, c, [x, top, z + v], [x, top + 0.87, z + v], 0.11, 0.11);
    }
  }
  const p = rows === controls.wings[0] ? rows[0] : rows.at(-1);
  const n = rows === controls.wings[0] ? -1 : 1;
  quad(
    o,
    c,
    [
      [p.x, p.crest, p.z],
      [p.x, p.crest, p.z + 11],
      [p.x, p.toe, p.z + p.width],
      [p.x, foundationY, p.z],
    ],
    'wall',
    [n, 0, 0],
  );
  tri(
    o,
    c,
    [
      [p.x, p.toe, p.z + p.width],
      [p.x, foundationY, p.z + p.width],
      [p.x, foundationY, p.z],
    ],
    'wall',
    [n, 0, 0],
  );
}
const rootZ = (u) =>
  u < 0.54
    ? lerp(gate.crestZ[0], gate.crestZ[1], u / 0.54)
    : lerp(gate.crestZ[1], gate.crestZ[2], (u - 0.54) / 0.46);
const chutePoint = (u, t, y) => {
  const x = lerp(lerp(gate.start, gate.end, u), lerp(gate.toeStart, gate.toeEnd, u), t);
  return [x, y, lerp(rootZ(u) + 11, lerp(-3, 23.8, u), t)];
};
function spillway(o, c) {
  const n = gate.bays,
    sections = [
      [0, crestY - 18],
      [0.18, crestY - 28],
      [0.44, tailwater + 38],
      [0.71, tailwater + 14],
      [0.93, tailwater + 2.1],
      [1, tailwater + 4],
    ];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      mid = (a + b) / 2;
    const head = (u, y) => [lerp(gate.start, gate.end, u), y, rootZ(u)];
    quad(
      o,
      c,
      [head(a, crestY), head(b, crestY), chutePoint(b, 0, crestY), chutePoint(a, 0, crestY)],
      'road',
      [0, 1, 0],
    );
    quad(
      o,
      c,
      [head(a, crestY), head(b, crestY), head(b, foundationY), head(a, foundationY)],
      'wall',
      [0, 0, -1],
    );
    quad(
      o,
      c,
      [
        chutePoint(a, -0.02, crestY - 18),
        chutePoint(b, -0.02, crestY - 18),
        chutePoint(b, 0.08, crestY - 18),
        chutePoint(a, 0.08, crestY - 18),
      ],
      'joint',
      [0, 1, 0],
    );
    const m = chutePoint(mid, 0.018, crestY - 16),
      w = ((gate.end - gate.start) / n) * 0.79;
    box(
      o,
      c,
      m[0] - w / 2,
      m[0] + w / 2,
      crestY - 16,
      crestY - 3.4,
      m[2] - 0.7,
      m[2] + 1.5,
      'metal',
    );
    for (let j = 1; j < sections.length; j++) {
      const [t, y] = sections[j - 1],
        [v, h] = sections[j];
      quad(
        o,
        c,
        [chutePoint(a, t, y), chutePoint(b, t, y), chutePoint(b, v, h), chutePoint(a, v, h)],
        'wall',
        [0, 1, 0.51],
      );
    }
    const edge = chutePoint(a, 0, crestY);
    box(
      o,
      c,
      edge[0] - 1.7,
      edge[0] + 1.7,
      crestY - 24,
      crestY + 1,
      edge[2] - 4,
      edge[2] + 3.2,
      'lip',
    );
    if (c.near) {
      for (const y of [crestY - 14, crestY - 10.5, crestY - 6.5]) {
        rod(
          o,
          c,
          [m[0] - w / 2, y, m[2] + 1.55],
          [m[0] + w / 2, y, m[2] + 1.55],
          0.16,
          0.31,
          'metal',
        );
      }
    }
  }
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      w = i === 0 || i === n ? 0.021 : 0.014;
    for (let j = 1; j < sections.length; j++) {
      const [t, y] = sections[j - 1],
        [v, h] = sections[j];
      const A = chutePoint(u - w, t, y),
        B = chutePoint(u + w, t, y),
        D = chutePoint(u - w, v, h),
        E = chutePoint(u + w, v, h);
      const a = chutePoint(u - w, t, y + 6.6),
        b = chutePoint(u + w, t, y + 6.6),
        d = chutePoint(u - w, v, h + 6.6),
        e = chutePoint(u + w, v, h + 6.6);
      quad(o, c, [a, b, e, d], 'lip', [0, 1, 0]);
      quad(o, c, [A, D, d, a], 'wall', [-1, 0, 0]);
      quad(o, c, [B, E, e, b], 'wall', [1, 0, 0]);
      if (j === sections.length - 1) quad(o, c, [D, E, e, d], 'wall', [0, 0, 1]);
    }
  }
  for (const u of [0, 1]) {
    const p = chutePoint(u, 0, crestY);
    quad(
      o,
      c,
      [
        p,
        chutePoint(u, 1, tailwater + 4),
        chutePoint(u, 1, foundationY),
        [p[0], foundationY, p[2]],
      ],
      'wall',
      [u === 0 ? -1 : 1, 0, 0],
    );
    const wing = u === 0 ? controls.wings[0].at(-1) : controls.wings[1][0];
    const toe = [wing.x, wing.toe, wing.z + wing.width];
    const fall = chutePoint(u, 0.55, tailwater + 31);
    tri(o, c, [p, toe, fall], 'wall', [0, 1, 1]);
    tri(o, c, [toe, chutePoint(u, 1, tailwater + 4), fall], 'wall', [0, 1, 1]);
    quad(
      o,
      c,
      [
        toe,
        chutePoint(u, 1, tailwater + 4),
        chutePoint(u, 1, foundationY),
        [toe[0], foundationY, toe[2]],
      ],
      'wall',
      [u === 0 ? -1 : 1, 0, 0],
    );
  }
}

function serviceCrossing(o, c) {
  const a = controls.bridgeAxis,
    y = crestY + 0.22;
  for (let i = 1; i < a.length; i++) {
    const [x, z] = a[i - 1],
      [u, v] = a[i];
    const side = [-2.9, 2.9];
    quad(
      o,
      c,
      [
        [x, y, z + side[0]],
        [u, y, v + side[0]],
        [u, y, v + side[1]],
        [x, y, z + side[1]],
      ],
      'road',
      [0, 1, 0],
    );
    for (let k = 0; k < side.length; k++) {
      const s = side[k],
        sign = k === 0 ? -1 : 1;
      quad(
        o,
        c,
        [
          [x, y, z + s],
          [u, y, v + s],
          [u, y - 1.1, v + s],
          [x, y - 1.1, z + s],
        ],
        'lip',
        [0, 0, sign],
      );
      if (c.detail) {
        rod(o, c, [x, y + 0.8, z + s], [u, y + 0.8, v + s], 0.095, 0.095);
        rod(o, c, [x, y, z + s], [x, y + 0.8, z + s], 0.095, 0.095);
      }
    }
  }
}

function cranes(o, c) {
  const a = [-171, crestY - 0.2, -55],
    b = [18, crestY, -94];
  for (const [center, span, height] of [
    [a, 18, 12],
    [b, 11, 7.5],
  ]) {
    const [x, y, z] = center;
    for (const u of [x - span / 2, x + span / 2])
      for (const v of [z - 3.8, z + 3.8]) {
        rod(o, c, [u, y, v], [lerp(u, x, 0.1), y + height, v], 0.9, 0.9, 'yellow');
        if (c.detail)
          rod(o, c, [u, y + 2.1, v], [lerp(u, x, 0.22), y + height - 1.1, v], 0.23, 0.21, 'yellow');
      }
    box(
      o,
      c,
      x - span / 2 - 1.3,
      x + span / 2 + 1.3,
      y + height - 1,
      y + height + 1.7,
      z - 4.8,
      z + 4.8,
      'yellow',
    );
    if (c.near)
      box(o, c, x - 2.3, x + 2.4, y + height + 1.6, y + height + 3.6, z - 2.6, z + 2.6, 'yellow');
  }
}

function powerhouse(o, c) {
  const ring = controls.plant,
    base = tailwater - 11,
    roof = tailwater + 18;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    quad(
      o,
      c,
      [
        [x, base, z],
        [u, base, v],
        [u, roof, v],
        [x, roof, z],
      ],
      'lip',
      [v - z, 0, x - u],
    );
  }
  for (let i = 0; i < controls.plantRoof.length; i += 3) {
    const p = controls.plantRoof.slice(i, i + 3).map((i) => [ring[i][0], roof, ring[i][1]]);
    tri(o, c, p, 'roof', [0, 1, 0]);
  }
  const { apron, apronRoof, tailrace } = controls;
  for (let i = 0; i < apronRoof.length; i += 3) {
    const points = apronRoof
      .slice(i, i + 3)
      .map((i) => [apron[i][0], tailwater + 4.3, apron[i][1]]);
    tri(o, c, points, 'road', [0, 1, 0]);
  }
  // The deck and river wall share a solid apron. The ground cut exposes its uphill edge.
  for (let i = 0; i < apron.length; i++) {
    const [x, z] = apron[i];
    const [u, v] = apron[(i + 1) % apron.length];
    quad(
      o,
      c,
      [
        [x, foundationY, z],
        [u, foundationY, v],
        [u, tailwater + 4.3, v],
        [x, tailwater + 4.3, z],
      ],
      'wall',
      [v - z, 0, x - u],
    );
  }
  for (let i = 1; i < tailrace.length; i++) {
    const [x, z] = tailrace[i - 1],
      [u, v] = tailrace[i],
      n = [v - z, 0, x - u];
    const h = tailwater + 8 - i * 1.3;
    quad(
      o,
      c,
      [
        [x, foundationY, z],
        [u, foundationY, v],
        [u, h, v],
        [x, h, z],
      ],
      'wall',
      n,
    );
    quad(
      o,
      c,
      [
        [x, h, z],
        [u, h, v],
        [u - 2.4, h, v],
        [x - 2.4, h, z],
      ],
      'lip',
      [0, 1, 0],
    );
    quad(
      o,
      c,
      [
        [x - 2.4, tailwater + 4.2, z],
        [u - 2.4, tailwater + 4.2, v],
        [u - 2.4, h, v],
        [x - 2.4, h, z],
      ],
      'wall',
      n.map((v) => -v),
    );
  }
  if (!c.detail) return;
  for (const edge of [0, 5, 6, 7, 8]) {
    const a = ring[edge];
    const b = ring[(edge + 1) % ring.length];
    const n = [b[1] - a[1], a[0] - b[0]],
      d = Math.hypot(...n),
      P = (t, h) => [
        lerp(a[0], b[0], t) + (n[0] / d) * 0.27,
        h,
        lerp(a[1], b[1], t) + (n[1] / d) * 0.27,
      ];
    const count = Math.max(1, Math.floor(d / (c.near ? 9 : 18)));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.18) / count;
      const s = (i + 0.76) / count;
      quad(o, c, [P(t, roof - 6), P(s, roof - 6), P(s, roof - 3.1), P(t, roof - 3.1)], 'glass', [
        n[0],
        0,
        n[1],
      ]);
    }
  }
}

function tailraceBank(o, c) {
  // The narrow mapped spur separates the powerhouse outflow from the spillway channel.
  // Stations follow both edges of the retained river polygon within its local map precision.
  const stations = [
    [-92.76, -66.65, 179.95, -65],
    [-91.24, -72.57, 197.04, -72],
    [-96.67, -83.2, 227.77, -77],
    [-115.22, -102.5, 283.52, -79.4],
    [-120.96, -113.68, 309.51, -80.4],
    [-118.69, -118.64, 312.9, -80.75],
  ];
  for (let i = 1; i < stations.length; i++) {
    const [left, right, z, y] = stations[i - 1];
    const [nextLeft, nextRight, nextZ, nextY] = stations[i];
    quad(
      o,
      c,
      [
        [left, y, z],
        [right, y, z],
        [nextRight, nextY, nextZ],
        [nextLeft, nextY, nextZ],
      ],
      'dirt',
      [0, 1, 0],
    );
    for (const [x, u, sign] of [
      [left, nextLeft, -1],
      [right, nextRight, 1],
    ]) {
      quad(
        o,
        c,
        [
          [x, y, z],
          [u, nextY, nextZ],
          [u, foundationY, nextZ],
          [x, foundationY, z],
        ],
        'dirt',
        [sign, 0, 0],
      );
    }
  }
  const [left, right, z, y] = stations.at(-1);
  quad(
    o,
    c,
    [
      [left, y, z],
      [right, y, z],
      [right, foundationY, z],
      [left, foundationY, z],
    ],
    'dirt',
    [0, 0, 1],
  );

  // The uncut slope rises above the apron. Feather its exposed edge back to the native grade.
  const apronBank = [
    [-175.73386, 207.00213, -75.234],
    [-164.3285, 236.73883, -75.202],
    [-164.1652, 250.5541, -72.086],
    [-164.00184, 264.36941, -69.592],
    [-166.6413, 280.422, -67.579],
    [-169.2808, 296.4746, -68.959],
    [-171.9202, 312.5272, -72.751],
    [-174.55969, 328.57982, -77.129],
  ];
  const deck = tailwater + 4.3;
  for (let i = 1; i < apronBank.length; i++) {
    const [x, z, y] = apronBank[i - 1];
    const [u, v, h] = apronBank[i];
    quad(
      o,
      c,
      [
        [x + 0.16, deck + 0.007, z],
        [u + 0.16, deck + 0.007, v],
        [u - 6, h - 0.12, v],
        [x - 6, y - 0.12, z],
      ],
      'dirt',
      [0, 1, 0],
    );
  }
}

function switchyard(o, c) {
  const { yard } = controls;
  const grade = (x) =>
    lerp(yard[0].top, yard.at(-1).top, (x - yard[0].x) / (yard.at(-1).x - yard[0].x));
  for (let i = 1; i < yard.length; i++) {
    const a = yard[i - 1],
      b = yard[i];
    quad(
      o,
      c,
      [
        [a.x, a.top, -2],
        [b.x, b.top, -2],
        [b.x, b.top, 52],
        [a.x, a.top, 52],
      ],
      'dirt',
      [0, 1, 0],
    );
    for (const [k, z, sign] of [
      [0, -2, -1],
      [1, 52, 1],
    ]) {
      quad(
        o,
        c,
        [
          [a.x, a.top, z],
          [b.x, b.top, z],
          [b.x, b.foot[k], z],
          [a.x, a.foot[k], z],
        ],
        'wall',
        [0, 0, sign],
      );
    }
  }
  for (const [q, sign] of [
    [yard[0], -1],
    [yard.at(-1), 1],
  ]) {
    quad(
      o,
      c,
      [
        [q.x, q.top, -2],
        [q.x, q.top, 52],
        [q.x, q.foot[1], 52],
        [q.x, q.foot[0], -2],
      ],
      'wall',
      [sign, 0, 0],
    );
  }
  const cabin = grade(-227);
  box(o, c, -235, -219, cabin - 0.6, cabin + 4, 38, 49, 'roof');
  if (!c.detail) return;
  for (let row = 0; row < (c.near ? 4 : 2); row++) {
    const z = 8 + row * (c.near ? 10 : 24);
    for (let i = 0; i < (c.fine ? 8 : 5); i++) {
      const x = -236 + i * (c.fine ? 14 : 23);
      const y = grade(x);
      rod(o, c, [x, y, z], [x, y + 5.5, z], 0.24, 0.24);
      rod(o, c, [x - 1.8, y + 5.35, z], [x + 1.8, y + 5.35, z], 0.16, 0.17);
      if (c.near) box(o, c, x - 0.82, x + 0.82, y + 0.02, y + 1.58, z - 1, z + 1, 'metal');
      if (c.master && i > 0)
        rod(o, c, [x - 14, grade(x - 14) + 5.7, z], [x, y + 5.7, z], 0.03, 0.03);
    }
  }
}
export function buildDamLevel(o, level = 'master') {
  const c = cfg[level];
  if (!c) throw Error('Unknown Capanda tier ' + level);
  for (const rows of controls.wings) wing(o, c, rows);
  spillway(o, c);
  serviceCrossing(o, c);
  powerhouse(o, c);
  tailraceBank(o, c);
  cranes(o, c);
  switchyard(o, c);
}
export const buildDamSkyline = outward((o) => buildDamLevel(o, 'skyline'), { ground: ['road'], grade: -73 });
export const buildDamDistrict = outward((o) => buildDamLevel(o, 'district'), { ground: ['road'], grade: -73 });
export const buildDamStreet = outward((o) => buildDamLevel(o, 'street'), { ground: ['road'], grade: -73 });
export const buildDamCloseup = outward((o) => buildDamLevel(o, 'closeup'), { ground: ['road'], grade: -73 });
