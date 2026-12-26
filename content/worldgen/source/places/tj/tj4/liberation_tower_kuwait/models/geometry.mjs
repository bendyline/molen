/** Liberation Tower: a shaft of four pale piers, a strutted disc, dark ring platforms and a stepped mast. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.7, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.12,
    name: 'Dark window glass',
  },
};

const cream = rgb('e4ddcf');
const creamLow = rgb('dfd8c9');
const white = rgb('efeae0');
const groove = rgb('d6cfc2');
const roofMean = rgb('e2dcd1');
const strip = rgb('46535b');
const stripSide = rgb('b9b2a5');
const teal = rgb('3e5f60');
const under = rgb('6a6157');
const ring = rgb('59524a');
const ringTop = rgb('6d665d');
const drum = rgb('7a7062');
const bronze = rgb('9b8a6b');
const bronzeMean = rgb('96866a');
const bronzeDark = rgb('83745a');
const slotDark = rgb('3c3a38');
const mast = rgb('e6e2d8');
const mastRing = rgb('cdc7ba');

const RAD = Math.PI / 180;
const FOOT = -4;
const at = (deg, r, y) => [r * Math.sin(deg * RAD), y, r * Math.cos(deg * RAD)];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function tri(out, slot, a, b, c, toward, tint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) < 1e-6) return;
  let p = [a, b, c];
  let n = normalFor(a, b, c);
  if (dot(n, toward) < 0) {
    p = [a, c, b];
    n = normalFor(a, c, b);
  }
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    n,
    p.map((q) => [
      (Math.abs(n[0]) > Math.abs(n[2]) ? q[2] : q[0]) / 3,
      (Math.abs(n[1]) > 0.8 ? q[2] : q[1]) / 3,
    ]),
    tint,
  );
}
function four(out, slot, a, b, c, d, toward, tint) {
  tri(out, slot, a, b, c, toward, tint);
  tri(out, slot, a, c, d, toward, tint);
}

/** Surface of revolution from rows of [height, radius]. */
function turn(out, slot, rows, steps, tint, start = 0, dip = 0) {
  for (let i = 0; i < steps; i++) {
    const a = start + (360 * i) / steps;
    const b = a + 360 / steps;
    const m = (a + b) / 2;
    const cut = (k) => (k % 2 ? dip : 0);
    for (let j = 1; j < rows.length; j++) {
      const [y0, r0] = rows[j - 1];
      const [y1, r1] = rows[j];
      const n = [Math.sin(m * RAD) * (y1 - y0), r0 - r1, Math.cos(m * RAD) * (y1 - y0)];
      four(
        out,
        slot,
        at(a, Math.max(0, r0 - cut(i)), y0),
        at(b, Math.max(0, r0 - cut(i + 1)), y0),
        at(b, Math.max(0, r1 - cut(i + 1)), y1),
        at(a, Math.max(0, r1 - cut(i)), y1),
        n,
        typeof tint === 'function' ? tint(j, i) : tint,
      );
    }
  }
}

const line = (rows) => (y) => {
  if (y <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (y <= rows[i][0]) {
      const [a, ra] = rows[i - 1];
      const [b, rb] = rows[i];
      return ra + ((rb - ra) * (y - a)) / (b - a);
    }
  return rows.at(-1)[1];
};

// Outlines [height, radius]: 372 m to the tip and 150 m to the deck in the disc set the scale.
const SHAFT = [
  [FOOT, 12],
  [0, 12],
  [20, 10.9],
  [60, 9.4],
  [100, 8.2],
  [139.4, 7.5],
];
const shaft = line(SHAFT);
const HALF = 9.5; // half width of a glass strip, degrees at the top of the shaft

/** Four curved piers with a recessed glass strip between each two. */
function piers(out, detail) {
  const step = [140, 24, 12, 4.6][detail];
  const parts = [3, 4, 6, 10][detail];
  const ys = detail ? [FOOT, 0] : [FOOT];
  for (const [y] of detail ? [] : SHAFT.slice(2, 4)) ys.push(y);
  if (detail) for (let y = step; y < 138; y += step) ys.push(y);
  ys.push(139.4);
  const half = (y) => (HALF * 7.6) / shaft(y);
  for (let j = 1; j < ys.length; j++) {
    const [y0, y1] = [ys[j - 1], ys[j]];
    const tint = detail >= 3 && j % 2 ? creamLow : cream;
    for (let q = 0; q < 4; q++) {
      const c = 90 * q;
      const p = (k, y) => at(c + half(y) + ((90 - 2 * half(y)) * k) / parts, shaft(y), y);
      for (let k = 0; k < parts; k++) {
        const m = (c + 9 + (72 * (k + 0.5)) / parts) * RAD;
        const n = [Math.sin(m), 0, Math.cos(m)];
        four(out, 'wall', p(k, y0), p(k + 1, y0), p(k + 1, y1), p(k, y1), n, tint);
      }
      const deep = detail >= 2 ? 0.75 : 0;
      const g = (s, y) => at(c + s * half(y), shaft(y) - deep, y);
      const n = [Math.sin(c * RAD), 0, Math.cos(c * RAD)];
      if (y1 > 0) {
        four(out, 'glass', g(-1, y0), g(1, y0), g(1, y1), g(-1, y1), n, strip);
        if (detail >= 3) {
          const w = (s, y) => {
            const e = g(s, y);
            return [e[0] + n[0] * 0.06, y, e[2] + n[2] * 0.06];
          };
          four(out, 'metal', w(-1, y1 - 0.35), w(1, y1 - 0.35), w(1, y1), w(-1, y1), n, ringTop);
        }
      } else four(out, 'wall', g(-1, y0), g(1, y0), g(1, y1), g(-1, y1), n, creamLow);
      if (deep)
        for (const s of [-1, 1]) {
          const o = (y) => at(c + s * half(y), shaft(y), y);
          const side = [-s * Math.cos(c * RAD), 0, s * Math.sin(c * RAD)];
          four(out, 'wall', o(y0), g(s, y0), g(s, y1), o(y1), side, stripSide);
        }
    }
  }
}

/**
 * A strut or rib in a vertical plane: edge lists its outer edge [radius, height], depth its thickness
 * towards the tower, and near and far the distances of its two sides from the plane of the azimuth.
 */
function strut(out, slot, azimuth, edge, depth, near, far, tint) {
  const u = [Math.sin(azimuth * RAD), 0, Math.cos(azimuth * RAD)];
  const v = [Math.cos(azimuth * RAD), 0, -Math.sin(azimuth * RAD)];
  const put = ([r, y], s) => [u[0] * r + v[0] * s, y, u[2] * r + v[2] * s];
  const inner = edge.map(([r, y], i) => {
    const a = edge[Math.max(0, i - 1)];
    const b = edge[Math.min(edge.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [r - ((b[1] - a[1]) / l) * depth, y + ((b[0] - a[0]) / l) * depth];
  });
  const last = edge.length - 1;
  for (let i = 1; i <= last; i++) {
    const [a, b, c, d] = [edge[i - 1], edge[i], inner[i], inner[i - 1]];
    const n = [u[0] * (b[1] - a[1]), a[0] - b[0], u[2] * (b[1] - a[1])];
    const [n0, n1, f0, f1] = [near[i - 1], near[i], far[i - 1], far[i]];
    four(out, slot, put(a, n0), put(a, f0), put(b, f1), put(b, n1), n, tint);
    four(
      out,
      slot,
      put(d, n0),
      put(d, f0),
      put(c, f1),
      put(c, n1),
      n.map((k) => -k),
      tint,
    );
    const s = Math.sign(f1 - n1);
    four(
      out,
      slot,
      put(a, n0),
      put(b, n1),
      put(c, n1),
      put(d, n0),
      v.map((k) => -k * s),
      tint,
    );
    four(
      out,
      slot,
      put(a, f0),
      put(b, f1),
      put(c, f1),
      put(d, f0),
      v.map((k) => k * s),
      tint,
    );
  }
  four(
    out,
    slot,
    put(edge[last], near[last]),
    put(edge[last], far[last]),
    put(inner[last], far[last]),
    put(inner[last], near[last]),
    [u[0], 0.3, u[2]],
    tint,
  );
}

/** The public disc: dark cone on four pairs of struts, a teal window band and a ribbed white roof. */
function disc(out, detail) {
  const steps = [12, 24, 40, 60][detail];
  turn(
    out,
    'metal',
    [
      [137.4, 7.2],
      [145.3, 20.2],
    ],
    steps,
    under,
  );
  turn(
    out,
    'glass',
    detail
      ? [
          [145.3, 20.2],
          [148, 21],
          [151, 21.4],
        ]
      : [
          [145.3, 20.2],
          [151, 21.4],
        ],
    steps,
    teal,
  );
  if (detail >= 3)
    for (const y of [146.3, 148])
      turn(
        out,
        'metal',
        [
          [
            y - 0.1,
            line([
              [145.3, 20.2],
              [148, 21],
              [151, 21.4],
            ])(y - 0.1) + 0.05,
          ],
          [
            y + 0.1,
            line([
              [145.3, 20.2],
              [148, 21],
              [151, 21.4],
            ])(y + 0.1) + 0.05,
          ],
        ],
        steps,
        ring,
      );
  turn(
    out,
    'wall',
    [
      [151, 21.4],
      [151, 21.9],
    ],
    detail >= 2 ? 90 : steps,
    groove,
    0,
    0,
  );
  const roof = detail
    ? [
        [151, 21.9],
        [152.4, 21.8],
        [153.5, 20.3],
        [155.2, 14.2],
        [156.6, 9.2],
        [158.2, 6.9],
        [160, 6.3],
      ]
    : [
        [151, 21.9],
        [152.4, 21.8],
        [155.2, 14.2],
        [160, 6.3],
      ];
  if (detail >= 2) {
    turn(out, 'wall', roof.slice(0, 4), 90, (_, i) => (i % 2 ? groove : white));
    turn(out, 'wall', roof.slice(3), 90, cream);
  } else turn(out, 'wall', roof, steps, roofMean);
  const edge =
    detail >= 2
      ? [
          [7.3, 135.4],
          [8.3, 137.2],
          [10.4, 138.8],
          [21.3, 144.6],
        ]
      : [
          [7.4, 136],
          [21.3, 144.6],
        ];
  const wide = detail >= 2 ? [4.2, 3.6, 2.9, 2.6] : [3.6, 2.6];
  for (let q = 0; q < 4; q++)
    for (const s of [-1, 1])
      strut(
        out,
        'wall',
        90 * q,
        edge,
        1.5,
        edge.map(() => 1.25 * s),
        wide.map((w) => w * s),
        white,
      );
}

/** Neck and the dark cone with twelve white ribs. */
function neck(out, detail) {
  const steps = [10, 16, 24, 48][detail];
  turn(
    out,
    'wall',
    [
      [160, 6.3],
      [169.6, 6.3],
    ],
    steps,
    cream,
  );
  if (detail >= 2)
    for (let i = 0; i < 12; i++)
      for (const y of [161.4, 165.4]) {
        const p = (s, h) => at(30 * i + s * 1.7, 6.36, h);
        const n = [Math.sin(30 * i * RAD), 0, Math.cos(30 * i * RAD)];
        four(out, 'glass', p(-1, y), p(1, y), p(1, y + 2.6), p(-1, y + 2.6), n, slotDark);
      }
  turn(
    out,
    'metal',
    detail
      ? [
          [169.6, 6.3],
          [172, 8.3],
          [174.6, 11.4],
          [177, 13.8],
          [178.6, 14.6],
        ]
      : [
          [169.6, 6.3],
          [178.6, 14.6],
        ],
    steps,
    detail ? under : rgb('8a8278'),
  );
  if (!detail) return;
  const edge =
    detail >= 2
      ? [
          [6.5, 167.4],
          [7.3, 169.6],
          [9.4, 171.9],
          [12.6, 174.8],
          [14.6, 176.6],
          [15.2, 178.5],
        ]
      : [
          [6.6, 168],
          [14.8, 177],
        ];
  const w = detail >= 2 ? [0.95, 0.7, 0.5, 0.42, 0.42, 0.42] : [0.7, 0.45];
  for (let i = 0; i < 12; i++)
    strut(
      out,
      'wall',
      15 + 30 * i,
      edge,
      1.3,
      w.map((x) => -x),
      w,
      white,
    );
}

/** Round platform: bowl underside, edge and top. */
function platform(out, slot, y, r, inner, drop, edge, steps, tint, topTint) {
  turn(
    out,
    slot,
    [
      [y - drop, inner],
      [y, r],
    ],
    steps,
    tint,
  );
  turn(
    out,
    slot,
    [
      [y, r],
      [y + edge, r],
      [y + edge, inner - 0.2],
    ],
    steps,
    (j) => (j === 1 ? tint : topTint),
  );
}

/** White microwave dish: a shallow drum standing on a platform. */
function dish(out, t, r, y, size, sides) {
  const c = at(t, r, y);
  const n = [Math.sin(t * RAD), 0, Math.cos(t * RAD)];
  const e = [Math.cos(t * RAD), 0, -Math.sin(t * RAD)];
  const p = (k, d) => {
    const a = (2 * Math.PI * k) / sides;
    const x = Math.cos(a) * size;
    return [c[0] + e[0] * x + n[0] * d, c[1] + Math.sin(a) * size, c[2] + e[2] * x + n[2] * d];
  };
  for (let k = 0; k < sides; k++) {
    if (k && k < sides - 1) tri(out, 'metal', p(0, 0.6), p(k, 0.6), p(k + 1, 0.6), n, white);
    const a = (2 * Math.PI * (k + 0.5)) / sides;
    const side = [e[0] * Math.cos(a), Math.sin(a), e[2] * Math.cos(a)];
    four(out, 'metal', p(k, -1.4), p(k + 1, -1.4), p(k + 1, 0.6), p(k, 0.6), side, mastRing);
  }
}

/** Ring platforms with the equipment drum, and the bronze cylinder above them. */
function pod(out, detail) {
  const steps = [12, 24, 36, 60][detail];
  const rows = [
    [179, 19.5],
    [185, 17.9],
    [191, 19.6],
  ];
  for (const [y, r] of rows) platform(out, 'metal', y, r, 14.7, 1.3, 0.8, steps, ring, ringTop);
  turn(
    out,
    'metal',
    [
      [178.6, 14.6],
      [191.8, 14.6],
    ],
    steps,
    drum,
  );
  if (detail >= 2)
    for (const [k, y] of [
      [0, 182.3],
      [1, 188.3],
    ])
      for (let i = 0; i < 14; i++)
        dish(
          out,
          (360 * (i + k / 2)) / 14 + 5 * Math.sin(7 * i + k),
          16,
          y - 0.5 * ((i * 5) % 3),
          0.75 + 0.2 * ((i * 3) % 2),
          detail >= 3 ? 8 : 6,
        );
  if (detail >= 3)
    for (const [y, r] of rows)
      for (let i = 0; i < 40; i++) {
        // Railing posts.
        const p = (s, h) => at(9 * i + s * 0.2, r - 0.15, h);
        const n = [Math.sin(9 * i * RAD), 0, Math.cos(9 * i * RAD)];
        const [a, b, c, d] = [p(-1, y + 0.8), p(1, y + 0.8), p(1, y + 2), p(-1, y + 2)];
        four(out, 'metal', a, b, c, d, n, ring);
        four(
          out,
          'metal',
          a,
          b,
          c,
          d,
          n.map((v) => -v),
          ring,
        );
      }
  turn(
    out,
    'metal',
    detail >= 2
      ? [
          [191.8, 15.1],
          [206.3, 15.1],
          [207, 14.6],
          [207.2, 5.6],
        ]
      : [
          [191.8, 15.1],
          [207, 15.1],
          [207.2, 5.6],
        ],
    steps,
    (j) => (j === 1 ? (detail >= 2 ? bronze : bronzeMean) : bronzeDark),
  );
  turn(
    out,
    'metal',
    [
      [191.8, 14.5],
      [191.8, 15.1],
    ],
    steps,
    ring,
  );
  if (detail >= 2)
    for (let i = 0; i < 24; i++)
      for (const [y, h, w] of [
        [193.4, 0.9, 1.3],
        [199.2, 1.3, 1.3],
      ]) {
        const p = (s, k) => at(15 * i + 4 + s * w, 15.16, k);
        const n = [Math.sin((15 * i + 4) * RAD), 0, Math.cos((15 * i + 4) * RAD)];
        four(out, 'glass', p(-1, y), p(1, y), p(1, y + h), p(-1, y + h), n, slotDark);
      }
}

/** Small drum, three dishes and the mast in four steps. */
function spire(out, detail) {
  const steps = [6, 12, 20, 32][detail];
  turn(
    out,
    'metal',
    [
      [207.1, 5.8],
      [215, 5.8],
    ],
    steps,
    bronzeDark,
  );
  platform(out, 'metal', 216, 8.5, 5.7, 1.4, 0.7, steps, ring, ringTop);
  turn(
    out,
    'wall',
    [
      [216.6, 4.3],
      [235, 4.1],
      [240, 3.8],
      [272, 2.95],
    ],
    steps,
    mast,
  );
  for (const y of [225, 234]) platform(out, 'wall', y, 8, 4.1, 1.5, 0.45, steps, groove, creamLow);
  turn(
    out,
    'metal',
    [
      [272, 2.7],
      [309, 2.2],
    ],
    steps,
    mast,
  );
  turn(
    out,
    'metal',
    [
      [309, 1.95],
      [340, 1.55],
    ],
    steps,
    mast,
  );
  turn(
    out,
    'metal',
    [
      [340, 1.35],
      [371.2, 0.95],
    ],
    steps,
    mast,
  );
  for (const [y, r, h] of [
    [271.6, 3.5, 0.9],
    [308.6, 2.8, 0.9],
    [339.6, 2.1, 0.8],
    [371.2, 1.25, 0.8],
  ])
    turn(
      out,
      'metal',
      [
        [y, y > 371 ? 0 : r - 1],
        [y, r],
        [y + h, r],
        [y + h, y > 371 ? 0 : r - 1.2],
      ],
      steps,
      mastRing,
    );
  if (detail >= 3)
    for (const [y0, y1, r0, r1] of [
      [240, 270, 3.8, 3],
      [274, 307, 2.67, 2.23],
      [311, 338, 1.92, 1.58],
    ])
      for (let y = y0 + 5; y < y1 - 2; y += 5.4) {
        const r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0) + 0.05;
        turn(
          out,
          'metal',
          [
            [y, r],
            [y + 0.25, r],
          ],
          steps,
          mastRing,
        );
      }
}

function build(out, detail) {
  piers(out, detail);
  disc(out, detail);
  neck(out, detail);
  pod(out, detail);
  spire(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
