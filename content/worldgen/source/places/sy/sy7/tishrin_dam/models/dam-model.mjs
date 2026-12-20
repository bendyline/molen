import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['edge', 'road'];
export const controls = {
  anchor: [38.184086288, 36.380875047],
  heading: -0.015370903072,
  datum: 326.550781,
  tailwater: -9.90771371874996,
  crestY: 6.8,
  foundation: -21.90771371874996,
  west: [
    {
      x: -855.251,
      deck: 119.10405663157454,
      outer: 127.10405663157454,
      toe: 143.10405663157454,
      crest: 6.861744890395067,
      upstream: 73.334,
      downstream: 5.141723855975181,
      contact: 5.220720196391312,
    },
    {
      x: -803,
      deck: 108.73857151556754,
      outer: 116.73857151556754,
      toe: 145.0820618137095,
      crest: 5.17375587731724,
      upstream: 65,
      downstream: 2.5663783972788337,
      contact: 1.3132550039062494,
    },
    {
      x: -689.687,
      deck: 87.61594591482168,
      outer: 95.61594591482168,
      toe: 131.5881327570199,
      crest: 6.8,
      upstream: 38.513000000000005,
      downstream: -0.3918357368399712,
      contact: -0.24591185988430198,
    },
    {
      x: -660.945,
      deck: 81.76809445348428,
      outer: 89.76809445348428,
      toe: 125.74028129568251,
      crest: 6.8,
      upstream: 31.28,
      downstream: -0.10809797751315964,
      contact: 0.5419135095140746,
    },
    {
      x: -627.134,
      deck: 66.93030787434377,
      outer: 74.93030787434377,
      toe: 103.2737981724857,
      crest: 6.8,
      upstream: 33.7,
      downstream: 1.186343354763062,
      contact: 2.316111393511733,
    },
    {
      x: -589,
      deck: 35.943148827621584,
      outer: 43.943148827621584,
      toe: 59.943148827621584,
      crest: 6.8,
      upstream: 12,
      downstream: 3.4540768042977787,
      contact: 3.4924422500000674,
    },
  ],
  east: [
    {
      x: -422.496,
      deck: -110.91201575076666,
      outer: -63.365714701156335,
      toe: -47.365714701156335,
      crest: 6.8,
      upstream: -143.147,
      downstream: -4.409975579053684,
      contact: -2.4972109336589483,
    },
    {
      x: -388.1,
      deck: -131.21850937362117,
      outer: -89.60007581000306,
      toe: -58.62196809445628,
      crest: 6.8,
      upstream: -163,
      downstream: -4.900183045748269,
      contact: 1.8378411246093833,
    },
    {
      x: -353.6,
      deck: -138.71966552087454,
      outer: -108.64293545876902,
      toe: -63.095283761142824,
      crest: 6.8,
      upstream: -176,
      downstream: -4.723246950883526,
      contact: 6.1499999999999995,
    },
    {
      x: -301.5,
      deck: -144.08903304680354,
      outer: -123.05724975617859,
      toe: -63.74603698980491,
      crest: 6.8,
      upstream: -186,
      downstream: -5.193013138906656,
      contact: 6.1499999999999995,
    },
    {
      x: -249.7,
      deck: -148.10913794111983,
      outer: -130.00246975882965,
      toe: -58.109112904069875,
      crest: 6.8,
      upstream: -197.863,
      downstream: -5.777081254164761,
      contact: 6.1499999999999995,
    },
    {
      x: -192.5,
      deck: -153.2160498397446,
      outer: -132.80461844317406,
      toe: -49.853742571919085,
      crest: 6.8,
      upstream: -199,
      downstream: -5.471597606100863,
      contact: 3.2205751757812777,
    },
    {
      x: -104.7,
      deck: -148.79713666573636,
      outer: -131.32619049867984,
      toe: -39.14404097678974,
      crest: 6.8,
      upstream: -196,
      downstream: -8.148743752759321,
      contact: -2.284257793749987,
    },
    {
      x: -59.715,
      deck: -143.32369374863956,
      outer: -125.44597063655758,
      toe: -26.110597910947348,
      crest: 6.8,
      upstream: -192.077,
      downstream: -8.986965317405497,
      contact: -1.942184111885581,
    },
    {
      x: 16.03,
      deck: -130.69980786504556,
      outer: -110.14993458118406,
      toe: -5.934510380704992,
      crest: 6.8,
      upstream: -175,
      downstream: -10.116465590601285,
      contact: -1.9371997738281266,
    },
    {
      x: 68.14,
      deck: -118.99964932980588,
      outer: -98.21096374569905,
      toe: 8.478225117907911,
      crest: 6.8,
      upstream: -158,
      downstream: -10.756909562929968,
      contact: -2.4243411510936994,
    },
    {
      x: 110.296,
      deck: -106.32742901292637,
      outer: -84.45898585339451,
      toe: 22.23020301021245,
      crest: 6.8,
      upstream: -151.61599999999999,
      downstream: -10.670575362467423,
      contact: -2.7337778096619445,
    },
    {
      x: 173.04,
      deck: -82.6279562184794,
      outer: -63.990865043195356,
      toe: 40.22455915728371,
      crest: 6.8,
      upstream: -121,
      downstream: -10.471388416218394,
      contact: -3.5366714359374782,
    },
    {
      x: 231.449,
      deck: -57.66995351337525,
      outer: -36.022642333084924,
      toe: 63.3127303925253,
      crest: 6.8,
      upstream: -100.517,
      downstream: -9.454423929723509,
      contact: -4.363014870096606,
    },
    {
      x: 279.33,
      deck: -33.77742020249747,
      outer: -12.446917863645702,
      toe: 79.7352316582444,
      crest: 6.8,
      upstream: -75,
      downstream: -8.689422646758691,
      contact: -3.922244357929685,
    },
    {
      x: 336.009,
      deck: -0.5347785492389603,
      outer: 10.753182214891783,
      toe: 93.70405808614676,
      crest: 6.8,
      upstream: -54.885999999999996,
      downstream: -6.79930941971819,
      contact: -1.6419703454802175,
    },
    {
      x: 388.389,
      deck: 16.949354828433524,
      outer: 24.99801449755595,
      toe: 96.89137135231573,
      crest: 6.8,
      upstream: -25.798000000000002,
      downstream: -5.561975451743455,
      contact: 0.9933277407718037,
    },
    {
      x: 592.475,
      deck: 56.192851117695575,
      outer: 64.19285111769557,
      toe: 123.50406388406927,
      crest: 6.8,
      upstream: 10.999000000000002,
      downstream: -9.458984501490113,
      contact: 6.1499999999999995,
    },
    {
      x: 719.097,
      deck: 83.52536275209283,
      outer: 91.52536275209283,
      toe: 137.07301444971904,
      crest: 6.8,
      upstream: 27.110999999999997,
      downstream: -3.0761412860435713,
      contact: 1.6614597535918278,
    },
    {
      x: 790.691,
      deck: 115.03812265378043,
      outer: 123.03812265378043,
      toe: 154.01623036932722,
      crest: 5.912860493228496,
      upstream: 57.739999999999995,
      downstream: 3.5712830649009333,
      contact: 2.3829866499090713,
    },
    {
      x: 860.806,
      deck: 158.73234023745476,
      outer: 166.73234023745476,
      toe: 182.73234023745476,
      crest: 12.623720829510077,
      upstream: 98.791,
      downstream: 11.973720829510077,
      contact: 8.315707026379869,
    },
  ],
  plant: {
    start: [-589, 43],
    end: [-421, -111],
    length: 227.90348834539589,
    U: [0.7371541402007414, -0.6757246285173463],
    D: [0.6757246285173463, 0.7371541402007414],
    bays: 6,
  },
  yard: {
    apronY: -5.307713718749961,
    farEdge: 99,
    pylonStations: [-46, -24, 10, 62, 117, 174],
    portalRows: 6,
  },
  scope:
    'Tishrin Dam’s curved embankment, west concrete section, six curved blue powerhouse roof bays, service galleries, switchyard and the crest road.',
  note: 'The native dam and crossing set the plan. The visible roof form and colors follow current photographs. The powerhouse has no standalone PMTiles building polygon, so its exact plan dimensions are approximate.',
};
const C = {
  wall: [0.45, 0.43, 0.39],
  edge: [0.69, 0.64, 0.54],
  dark: [0.23, 0.22, 0.19],
  road: [0.42, 0.41, 0.38],
  metal: [0.28, 0.31, 0.3],
  blue: [0.41, 0.63, 0.75],
  stone: [0.41, 0.34, 0.26],
  glass: [0.16, 0.24, 0.26],
  ceramic: [0.56, 0.46, 0.32],
};
export const damSurfaces = {
  far: { slot: 'wall', localRef: 'palette:#ffffff' },
  wall: { slot: 'wall', graph: 'concrete_boardformed' },
  edge: { slot: 'wall', graph: 'concrete_boardformed' },
  dark: { slot: 'wall', graph: 'concrete_boardformed' },
  road: { slot: 'foundation', graph: 'concrete_plain' },
  metal: { slot: 'door', graph: 'metal_painted' },
  blue: { slot: 'roof', graph: 'metal_standing_seam' },
  stone: { slot: 'foundation', graph: 'gravel' },
  glass: { slot: 'window', graph: 'window_grid' },
  ceramic: { slot: 'door', graph: 'metal_painted' },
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
const { plant, crestY, tailwater, foundation, yard } = controls;
const lerp = (a, b, t) => a + (b - a) * t;
const quad = (o, c, p, s, n) => Q(o, c, p, s, C[s], n);
const tri = (o, c, p, s, n) => T(o, c, p, s, C[s], n);
const rod = (o, c, a, b, w, h, s = 'metal') => beam(adapter(o, c), s, a, b, w, h, C[s]);
const P = (u, v, y) => [
  plant.start[0] + u * plant.U[0] + v * plant.D[0],
  y,
  plant.start[1] + u * plant.U[1] + v * plant.D[1],
];
function plantBox(o, c, u, w, v, z, y, h, s) {
  const a = P(u, v, y),
    b = P(w, v, y),
    d = P(u, z, y),
    e = P(w, z, y);
  const A = P(u, v, h),
    B = P(w, v, h),
    D = P(u, z, h),
    E = P(w, z, h),
    U = [plant.U[0], 0, plant.U[1]],
    V = [plant.D[0], 0, plant.D[1]];
  for (const [p, n] of [
    [
      [A, B, E, D],
      [0, 1, 0],
    ],
    [[a, b, B, A], V.map((v) => -v)],
    [[d, e, E, D], V],
    [[a, d, D, A], U.map((v) => -v)],
    [[b, e, E, B], U],
  ])
    quad(o, c, p, s, n);
  if (c.near) quad(o, c, [a, d, e, b], s, [0, -1, 0]);
}

function embankment(o, c, points) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      p = (q, z, y = 'crest') => [q.x, q[y], q[z]];
    quad(
      o,
      c,
      [p(a, 'upstream', 'contact'), p(b, 'upstream', 'contact'), p(b, 'deck'), p(a, 'deck')],
      'wall',
      [0, 1, -1],
    );
    const margin = (q) => Math.min(7.6, (q.outer - q.deck) * 0.46);
    const lane = (q, side) => [q.x, q.crest, side === 0 ? q.deck + margin(q) : q.outer - margin(q)];
    quad(o, c, [p(a, 'deck'), p(b, 'deck'), lane(b, 0), lane(a, 0)], 'road', [0, 1, 0]);
    quad(
      o,
      c,
      [lane(a, 0), lane(b, 0), lane(b, 1), lane(a, 1)],
      Math.min(a.outer - a.deck, b.outer - b.deck) > 16 ? 'stone' : 'road',
      [0, 1, 0],
    );
    quad(o, c, [lane(a, 1), lane(b, 1), p(b, 'outer'), p(a, 'outer')], 'road', [0, 1, 0]);
    quad(
      o,
      c,
      [p(a, 'outer'), p(b, 'outer'), p(b, 'toe', 'downstream'), p(a, 'toe', 'downstream')],
      'stone',
      [0, 1, 1],
    );
    quad(
      o,
      c,
      [
        p(a, 'toe', 'downstream'),
        p(b, 'toe', 'downstream'),
        [b.x, foundation, b.toe],
        [a.x, foundation, a.toe],
      ],
      'stone',
      [0, 0, 1],
    );
    if (!c.detail) continue;
    for (const v of ['deck', 'outer']) {
      rod(o, c, [a.x, a.crest + 0.7, a[v]], [b.x, b.crest + 0.7, b[v]], 0.18, 0.19, 'edge');
      const length = Math.hypot(b.x - a.x, b[v] - a[v]),
        n = Math.max(1, Math.round(length / (c.fine ? 12 : 31)));
      for (let j = 0; j < n; j++) {
        const t = (j + 0.2) / n,
          x = lerp(a.x, b.x, t),
          z = lerp(a[v], b[v], t),
          y = lerp(a.crest, b.crest, t);
        rod(o, c, [x, y, z], [x, y + 0.73, z], 0.15, 0.14, j % 2 ? 'blue' : 'edge');
        if (c.fine && v === 'outer' && j % 3 === 0) {
          rod(o, c, [x, y, z], [x, y + 5.2, z], 0.13, 0.13);
          rod(o, c, [x, y + 5.2, z], [x, y + 5.65, z - 1.65], 0.13, 0.1);
        }
      }
    }
  }
}

function roadTies(o, c) {
  for (const [q, u] of [
    [controls.west.at(-1), 6],
    [controls.east[0], plant.length - 5],
  ]) {
    const p = [q.x, q.crest, q.deck],
      r = [q.x, q.crest, Math.min(q.outer, q.deck + 9.4)];
    const a = P(u, -3, crestY + 0.31),
      b = P(u, 12, crestY + 0.31);
    quad(o, c, [p, a, b, r], 'road', [0, 1, 0]);
    for (const [x, y, n] of [
      [p, a, [0, 0, -1]],
      [r, b, [0, 0, 1]],
    ]) {
      quad(o, c, [x, y, [y[0], foundation, y[2]], [x[0], foundation, x[2]]], 'wall', n);
    }
  }
}

function powerhouse(o, c) {
  const W = plant.length,
    n = plant.bays,
    step = W / n,
    V = [plant.D[0], 0, plant.D[1]],
    U = [plant.U[0], 0, plant.U[1]];
  plantBox(o, c, 0, W, -1, 14, foundation, crestY, 'wall');
  plantBox(o, c, 1, W - 1, 15, 77, foundation, yard.apronY, 'wall');
  plantBox(o, c, -6, W + 6, -4, 15, crestY, crestY + 0.3, 'road');
  plantBox(o, c, 0, W, 16, 53, tailwater + 2.7, crestY + 2, 'dark');
  for (let k = 0; k < n; k++) {
    const u = k * step + 2,
      v = (k + 1) * step - 2;
    const rows = c.near ? 12 : c.detail ? 7 : 4;
    const roof = (t) => {
      const a = (t * Math.PI) / 2;
      return [17 + 36 * Math.sin(a), crestY + 2 + 9.6 * Math.cos(a)];
    };
    for (let i = 1; i <= rows; i++) {
      const [d, y] = roof((i - 1) / rows),
        [e, h] = roof(i / rows);
      quad(o, c, [P(u, d, y), P(v, d, y), P(v, e, h), P(u, e, h)], 'blue', [0, e - d, y - h]);
      for (const [a, s] of [
        [u, -1],
        [v, 1],
      ])
        quad(
          o,
          c,
          [P(a, d, crestY + 1.8), P(a, e, crestY + 1.8), P(a, e, h), P(a, d, y)],
          'wall',
          U.map((v) => v * s),
        );
      if (c.fine && i < rows) rod(o, c, P(u, d, y + 0.08), P(v, d, y + 0.08), 0.19, 0.18, 'blue');
      if (c.master)
        for (const seam of [u + 0.2, u + 5, middle(u, v), v - 5, v - 0.2]) {
          rod(o, c, P(seam, d, y + 0.13), P(seam, e, h + 0.13), 0.1, 0.12, 'blue');
        }
    }
    const m = (u + v) / 2;
    plantBox(o, c, u - 1, u + 0.6, 50, 60, tailwater + 2.7, crestY + 2.05, 'edge');
    plantBox(o, c, v - 0.6, v + 1, 50, 60, tailwater + 2.7, crestY + 2.05, 'edge');
    if (c.detail) {
      for (const y of [tailwater + 6.1, tailwater + 9.7, tailwater + 13.3]) {
        plantBox(o, c, u, v, 55.5, 59.9, y, y + 0.52, 'edge');
      }
      for (const a of [u + 3, m, v - 3]) {
        plantBox(o, c, a - 0.55, a + 0.55, 55.2, 59.3, tailwater + 2.8, crestY + 1.3, 'wall');
      }
      quad(
        o,
        c,
        [
          P(u + 1, 54, crestY - 1.2),
          P(v - 1, 54, crestY - 1.2),
          P(v - 1, 54, crestY + 0.48),
          P(u + 1, 54, crestY + 0.48),
        ],
        'glass',
        V,
      );
    }
    if (c.near) {
      plantBox(o, c, m - 4, m + 4, 65, 72, tailwater + 2.7, tailwater + 6.3, 'metal');
      for (const a of [m - 2.5, m, m + 2.5])
        rod(o, c, P(a, 68.3, tailwater + 6), P(a, 68.3, tailwater + 8.8), 0.18, 0.19);
    }
  }
  plantBox(o, c, -32, 4, 21, 65, foundation, crestY + 6.3, 'edge');
  if (c.near)
    for (const h of [tailwater + 7, tailwater + 11, tailwater + 15, tailwater + 19]) {
      plantBox(o, c, -30, -0.7, 64.92, 65.16, h, h + 1.18, 'glass');
      if (c.master)
        for (let u = -28; u < -1; u += 3)
          plantBox(o, c, u, u + 0.38, 65.14, 65.27, h, h + 1.18, 'wall');
    }
  plantBox(o, c, W - 21, W - 14, -9, -2, crestY, crestY + 21.7, 'edge');
  plantBox(o, c, W - 25, W - 10, -12, 2, crestY + 21, crestY + 25.6, 'edge');
  if (c.detail) plantBox(o, c, W - 24.8, W - 10.2, 2, 2.22, crestY + 22.3, crestY + 24.2, 'glass');
}

const middle = (a, b) => (a + b) / 2;
function tailrace(o, c) {
  const W = plant.length,
    far = yard.farEdge,
    step = W / yard.portalRows,
    y = yard.apronY;
  plantBox(o, c, -35, W, 77, far, tailwater + 2.1, y, 'edge');
  for (let i = 0; i <= yard.portalRows; i++) {
    const u = i * step;
    plantBox(o, c, u - 1.6, u + 1.6, 80, far, foundation, tailwater + 2.1, 'wall');
    if (i === yard.portalRows) break;
    plantBox(o, c, u + 1.6, u + step - 1.6, 81, 83, foundation, tailwater + 2.1, 'dark');
    if (c.near)
      for (const v of [u + 5, u + step - 5]) {
        rod(o, c, P(v, far - 0.9, y), P(v, far - 0.9, y + 1.35), 0.17, 0.17, 'metal');
      }
  }
  plantBox(o, c, -35, -1.6, 77, far, foundation, y, 'wall');
  plantBox(o, c, W - 1.6, W + 2.6, 76, far, foundation, y, 'wall');
  plantBox(o, c, -52, -34, 67, 82, foundation, y, 'wall');
  if (c.detail) rod(o, c, P(-34, far - 1, y + 1.2), P(W - 1, far - 1, y + 1.2), 0.15, 0.15);
}

function switchyard(o, c) {
  if (!c.detail) return;
  const y = yard.apronY;
  for (const u of [15, 49, 85, 123, 158, 195]) {
    plantBox(o, c, u - 4.5, u + 4.5, 83, 90, y, y + 2.65, 'metal');
    if (!c.near) continue;
    for (const k of [-2.4, 0, 2.4]) {
      rod(o, c, P(u + k, 87, y + 2.65), P(u + k, 87, y + 5.15), 0.23, 0.25, 'ceramic');
      if (c.master)
        for (let h = y + 3; h < y + 5.1; h += 0.34)
          rod(o, c, P(u + k, 87, h), P(u + k, 87, h + 0.075), 0.61, 0.61, 'ceramic');
    }
    if (c.fine)
      for (let k = -3.5; k < 3.6; k += 1)
        plantBox(o, c, u + k, u + k + 0.19, 89.8, 90.32, y + 0.25, y + 2.5, 'metal');
  }
  const stations = c.near ? yard.pylonStations : yard.pylonStations.slice(0, 4);
  for (const [i, u] of stations.entries()) {
    const v = i < 2 ? 73 : 93,
      h = i < 2 ? 31 : 19;
    const at = (a, b, t) => P(u + a, v + b, y + t);
    const foot = i < 2 ? 3.9 : 2.35,
      cap = i < 2 ? 1.1 : 0.68;
    for (const [a, b] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      rod(o, c, at(a * foot, b * foot, 0), at(a * cap, b * cap, h), 0.19, 0.22);
    }
    const sections = c.fine ? 6 : c.near ? 4 : 2;
    for (let j = 0; j < sections; j++) {
      const f = j / sections,
        g = (j + 1) / sections,
        a = lerp(foot, cap, f),
        b = lerp(foot, cap, g);
      for (const [dx, dz, ex, ez] of [
        [-1, -1, 1, -1],
        [1, -1, 1, 1],
        [1, 1, -1, 1],
        [-1, 1, -1, -1],
      ]) {
        rod(o, c, at(dx * a, dz * a, h * f), at(ex * b, ez * b, h * g), 0.13, 0.14);
        if (c.fine) rod(o, c, at(ex * a, ez * a, h * f), at(dx * b, dz * b, h * g), 0.105, 0.105);
      }
    }
    for (const t of i < 2 ? [0.64, 0.79, 0.94] : [0.88]) {
      const w = i < 2 ? 7.7 : 4.2;
      rod(o, c, at(-w, 0, h * t), at(w, 0, h * t), 0.21, 0.24);
      if (c.fine)
        for (const a of [-w, w]) {
          rod(o, c, at(a, 0, h * t), at(0, 0, h * t - 2), 0.12, 0.12);
          rod(o, c, at(a, 0, h * t), at(a, 0, h * t - 1.05), 0.12, 0.14, 'ceramic');
        }
    }
  }
}

export function buildDamLevel(o, level = 'master') {
  const c = cfg[level];
  if (!c) throw Error('Unknown Tishrin tier ' + level);
  embankment(o, c, controls.west);
  embankment(o, c, controls.east);
  powerhouse(o, c);
  roadTies(o, c);
  tailrace(o, c);
  switchyard(o, c);
}
export const buildDamSkyline = layered(outward((o) => buildDamLevel(o, 'skyline'), { ground: ['road'], grade: -17, maxTriangles: 1000 }), { over: LAYERS });
export const buildDamDistrict = layered(outward((o) => buildDamLevel(o, 'district'), { ground: ['road'], grade: -17, maxTriangles: 4000 }), { over: LAYERS });
export const buildDamStreet = layered(outward((o) => buildDamLevel(o, 'street'), { ground: ['road'], grade: -17 }), { over: LAYERS });
export const buildDamCloseup = layered(outward((o) => buildDamLevel(o, 'closeup'), { ground: ['road'], grade: -17 }), { over: LAYERS });
