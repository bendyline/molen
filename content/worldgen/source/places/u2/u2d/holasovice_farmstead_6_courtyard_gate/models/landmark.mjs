/** The limewashed cart gate and pedestrian door between Holašovice's courtyard wings. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.97),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.91),
  metal: surface('trim', 'metal_painted', 0.88),
};
const t = palette({
  white: 'dedfd7',
  soft: 'd5d6cd',
  lime: 'c9cbc4',
  plinth: '858a8e',
  gold: 'b69c50',
  goldLight: 'c4ae68',
  earthen: '9f604c',
  dark: '44312b',
  deep: '3b2a24',
  timber: '604439',
  cut: '795948',
  black: '363332',
  cream: 'bd9d63',
  green: '345a42',
});
const {
  axes: { right, back },
  streetZ,
  z1 = streetZ + fit.thickness,
  left,
  min = fit.base,
  main,
  ped,
} = fit;
const rightEdge = fit.right;
const front = [0, 0, -1],
  rear = [0, 0, 1],
  up = [0, 1, 0];
const W = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(W), W(n), uv, c),
    ]),
  );
const low = (s) => s.mid - s.width / 2;
const high = (s) => s.mid + s.width / 2;
const opening = ({ mid, width, spring, rise }, i, n, trim = 0) => {
  const a = Math.PI * (1 - i / n);
  return [mid + (width / 2 + trim) * Math.cos(a), spring + (rise + trim) * Math.sin(a)];
};
const on = (p, z) => [p[0], p[1], z];
function plane(out, slot, trace, z, n, color) {
  const idx = earcut(trace.flat(), null, 2);
  for (let i = 0; i < idx.length; i += 3)
    face(
      out,
      slot,
      idx.slice(i, i + 3).map((j) => on(trace[j], z)),
      n,
      color,
    );
}
function topWall(out, lod) {
  const cuts = [
    { hole: main, n: [8, 12, 20, 26][lod] },
    { hole: ped, n: [6, 8, 12, 16][lod] },
  ];
  const trace = [[left, min]];
  for (const { hole, n } of cuts) {
    trace.push([low(hole), min]);
    const arc = Array.from({ length: n + 1 }, (_, i) => opening(hole, i, n));
    trace.push(...arc, [high(hole), min]);
  }
  trace.push(
    [rightEdge, min],
    [rightEdge, fit.top],
    [fit.stepX, fit.top],
    [fit.stepX, fit.lowerTop],
    [left, fit.lowerTop],
  );
  plane(out, 'plaster', trace, streetZ, front, t.white);
  plane(out, 'plaster', trace, z1, rear, t.soft);
  for (const [x, h, normal] of [
    [left, fit.lowerTop, [-1, 0, 0]],
    [rightEdge, fit.top, [1, 0, 0]],
  ]) {
    face(
      out,
      'plaster',
      [
        [x, min, streetZ],
        [x, min, z1],
        [x, h, z1],
        [x, h, streetZ],
      ],
      normal,
      t.soft,
    );
  }
  for (const [a, b, h] of [
    [left, fit.stepX, fit.lowerTop],
    [fit.stepX, rightEdge, fit.top],
  ]) {
    block(
      out,
      'plaster',
      a,
      h - 0.128,
      streetZ - 0.027,
      b - a,
      0.156,
      fit.thickness + 0.054,
      t.gold,
    );
    const forward = streetZ - 0.085,
      back = z1 + 0.068;
    face(
      out,
      'roof',
      [
        [a, h + 0.03, forward],
        [b, h + 0.03, forward],
        [b, h + 0.074, back],
        [a, h + 0.074, back],
      ],
      up,
      t.earthen,
    );
    if (lod > 0) {
      beam(out, 'roof', [a, h + 0.048, forward], [b, h + 0.048, forward], 0.087, 0.065, t.earthen);
    }
  }
  const x = fit.stepX;
  face(
    out,
    'plaster',
    [
      [x, fit.lowerTop, streetZ],
      [x, fit.lowerTop, z1],
      [x, fit.top, z1],
      [x, fit.top, streetZ],
    ],
    [-1, 0, 0],
    t.soft,
  );
  for (const [a, b] of [
    [left, low(main)],
    [high(main), low(ped)],
    [high(ped), rightEdge],
  ]) {
    const grade = (x) => mix(...fit.plinth, (x - left) / (rightEdge - left));
    for (const [z, n] of [
      [streetZ - 0.012, front],
      [z1 + 0.012, rear],
    ]) {
      face(
        out,
        'stone',
        [
          [a, min, z],
          [b, min, z],
          [b, grade(b) + 0.292, z],
          [a, grade(a) + 0.292, z],
        ],
        n,
        t.plinth,
      );
    }
  }
  for (const { hole, n } of cuts) arch(out, hole, n, lod);
}
function arch(out, hole, n, lod) {
  const arc = Array.from({ length: n + 1 }, (_, i) => opening(hole, i, n));
  for (const [a, b, normal] of [
    [[low(hole), min], arc[0], [1, 0, 0]],
    ...arc.slice(1).map((p, i) => [arc[i], p, [p[1] - arc[i][1], arc[i][0] - p[0], 0]]),
    [arc[n], [high(hole), min], [-1, 0, 0]],
  ]) {
    face(out, 'plaster', [on(a, streetZ), on(b, streetZ), on(b, z1), on(a, z1)], normal, t.lime);
  }
  const band = hole === main ? 0.122 : 0.083;
  for (let i = 0; i < n; i++) {
    const inner = [opening(hole, i, n, 0.015), opening(hole, i + 1, n, 0.015)];
    const rim = [opening(hole, i, n, band), opening(hole, i + 1, n, band)];
    const color = lod > 1 && i % 5 === 0 ? t.goldLight : t.gold;
    face(
      out,
      'plaster',
      [
        on(inner[0], streetZ - 0.03),
        on(inner[1], streetZ - 0.03),
        on(rim[1], streetZ - 0.04),
        on(rim[0], streetZ - 0.04),
      ],
      front,
      color,
    );
    if (lod > 1) {
      beam(
        out,
        'plaster',
        on(opening(hole, i, n, band - 0.013), streetZ - 0.045),
        on(opening(hole, i + 1, n, band - 0.013), streetZ - 0.045),
        0.033,
        0.041,
        t.goldLight,
      );
    }
  }
  if (hole === ped) {
    for (const x of [low(ped) - 0.064, high(ped) + 0.064])
      beam(
        out,
        'plaster',
        [x, 1.02, streetZ - 0.04],
        [x, ped.spring + 0.035, streetZ - 0.04],
        0.077,
        0.04,
        t.gold,
      );
  } else if (lod > 0) {
    for (const dir of [-1, 1]) {
      const x = hole.mid + dir * (hole.width / 2 + 0.16),
        y = hole.spring + 0.06;
      for (const a of [-1, 0, 1]) {
        beam(
          out,
          'plaster',
          [x, y, streetZ - 0.068],
          [x + dir * 0.11, y + 0.16 + a * 0.063, streetZ - 0.068],
          0.035,
          0.042,
          t.gold,
        );
      }
    }
  }
}
function sideDoor(out, lod) {
  const foot = fit.threshold,
    z = z1 - 0.17,
    pad = 0.035;
  const n = [7, 10, 14, 20][lod];
  const p = {
    ...ped,
    width: ped.width - 0.065,
    spring: ped.spring - 0.015,
    rise: ped.rise - 0.032,
  };
  const trace = [
    [low(p), foot],
    ...Array.from({ length: n + 1 }, (_, i) => opening(p, i, n)),
    [high(p), foot],
  ];
  plane(out, 'wood', trace, z, front, t.deep);
  plane(out, 'wood', trace, z + 0.046, rear, t.dark);
  block(
    out,
    'stone',
    low(ped) + 0.032,
    foot - 0.085,
    streetZ + pad,
    ped.width - 0.064,
    0.085,
    z1 - streetZ - pad * 2,
    t.plinth,
  );
  if (lod > 1) {
    for (let i = 1; i < 8; i++) {
      const x = mix(low(p), high(p), i / 8);
      const top =
        p.spring + p.rise * Math.sqrt(Math.max(0, 1 - Math.pow((x - p.mid) / (p.width / 2), 2)));
      beam(
        out,
        'wood',
        [x, foot + 0.03, z - 0.014],
        [x, top - 0.053, z - 0.012],
        0.014,
        0.019,
        i % 2 ? t.dark : t.deep,
      );
    }
    beam(
      out,
      'metal',
      [ped.mid + 0.29, 0.94, z - 0.028],
      [ped.mid + 0.2, 0.94, z - 0.051],
      0.038,
      0.044,
      t.black,
    );
  }
}
function leaves(out, lod) {
  const count = [6, 8, 11, 13][lod],
    mid = main.mid,
    len = main.width / 2 - 0.034;
  for (const sign of [-1, 1]) {
    const swing = ((sign === 1 ? 64 : 87) * Math.PI) / 180;
    const hinge = [mid + sign * (main.width / 2 - 0.056), z1 - 0.067];
    const point = (s, y, offset = 0) => [
      hinge[0] - sign * Math.cos(swing) * s + offset * Math.sin(swing),
      y,
      hinge[1] + Math.sin(swing) * s + offset * sign * Math.cos(swing),
    ];
    const normal = [-Math.sin(swing), 0, -sign * Math.cos(swing)];
    const bottom = 0.044,
      boardTop = 1.34;
    const crown = (s) =>
      main.spring +
      main.rise * Math.sqrt(Math.max(0, 1 - Math.pow(1 - s / (main.width / 2), 2))) -
      0.064;
    if (lod < 2) {
      const polygon = (offset) => [
        point(0, bottom, offset),
        point(len, bottom, offset),
        point(len, boardTop, offset),
        point(0, boardTop, offset),
      ];
      face(out, 'wood', polygon(-0.037), normal, t.dark);
      face(
        out,
        'wood',
        polygon(0.037),
        normal.map((v) => -v),
        t.timber,
      );
    } else {
      for (let i = 0; i < count; i++) {
        const a = (len * i) / count + 0.007,
          b = (len * (i + 1)) / count - 0.006;
        const color = i % 5 === 2 ? t.deep : i % 3 ? t.dark : t.timber;
        for (const [d, n] of [
          [-0.036, normal],
          [0.036, normal.map((v) => -v)],
        ]) {
          face(
            out,
            'wood',
            [
              point(a, bottom, d),
              point(b, bottom, d),
              point(b, boardTop, d),
              point(a, boardTop, d),
            ],
            n,
            color,
          );
        }
      }
    }
    for (let i = 0; i <= count; i++) {
      const s = (len * i) / count,
        y = i === 0 ? main.spring - 0.086 : crown(s);
      beam(
        out,
        'wood',
        point(s, i === 0 ? bottom : boardTop - 0.033),
        point(s, y),
        i === 0 ? 0.111 : 0.071,
        i === 0 ? 0.113 : 0.084,
        i % 4 === 1 ? t.cut : t.timber,
      );
      if (i > 0) {
        const last = (len * (i - 1)) / count;
        beam(
          out,
          'wood',
          point(last, crown(last) - 0.035),
          point(s, crown(s) - 0.035),
          0.083,
          0.092,
          t.timber,
        );
      }
    }
    beam(out, 'wood', point(0, boardTop), point(len, boardTop), 0.096, 0.112, t.timber);
    if (lod > 0) {
      beam(
        out,
        'wood',
        point(0.17, 0.3, 0.048),
        point(len - 0.076, 2.22, 0.04),
        0.097,
        0.059,
        t.timber,
      );
      for (const y of [0.41, 1.22, 1.91]) {
        beam(out, 'metal', point(-0.02, y), point(0.24, y), 0.041, 0.107, t.black);
      }
    }
    if (lod > 1 && sign === 1) {
      for (const [a, b, h, j, d, ink] of [
        [0.43, 1.37, 1.35, 1.72, -0.074, t.timber],
        [0.47, 1.33, 1.39, 1.68, -0.081, t.cream],
      ]) {
        face(
          out,
          'wood',
          [point(a, h, d), point(b, h, d), point(b, j, d), point(a, j, d)],
          normal,
          ink,
        );
      }
    }
  }
}
function wallDetails(out, lod) {
  const x = -2.35,
    z = streetZ - 0.03,
    y = 1.42;
  const shape = [
    [-0.18, 0.21],
    [0.18, 0.21],
    [0.179, -0.055],
    [0.118, -0.155],
    [0, -0.21],
    [-0.118, -0.155],
    [-0.177, -0.062],
  ];
  face(
    out,
    'metal',
    shape.map(([a, b]) => [x + a, y + b, z]),
    front,
    t.green,
  );
  if (lod > 1) {
    face(
      out,
      'metal',
      [
        [x - 0.16, y - 0.09, z - 0.012],
        [x + 0.14, y + 0.09, z - 0.012],
        [x + 0.136, y + 0.029, z - 0.014],
        [x - 0.103, y - 0.134, z - 0.014],
      ],
      front,
      t.black,
    );
    for (const x of [-2.47, 1.89, 2.4, 3.15, 3.92]) {
      const y = x === 3.15 ? 2.23 : 3.1;
      for (const a of [-1, 1]) {
        beam(
          out,
          'plaster',
          [x - 0.061, y - 0.054 * a, z],
          [x + 0.061, y + 0.054 * a, z],
          0.029,
          0.039,
          t.gold,
        );
      }
    }
  }
}
function build(out, lod) {
  const o = rotate(out);
  topWall(o, lod);
  sideDoor(o, lod);
  leaves(o, lod);
  wallDetails(o, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
