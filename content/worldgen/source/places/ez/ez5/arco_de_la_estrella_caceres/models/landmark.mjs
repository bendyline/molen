import { readFileSync } from 'node:fs';
import {
  at,
  block,
  cap,
  closed,
  face,
  mix,
  pairs,
  palette,
  ring,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.93),
  rock: surface('trim', 'stone_granite', 0.91),
  stone: surface('trim', 'stone_ashlar', 0.88),
  carved: surface('trim', 'stone_sandstone', 0.9),
  iron: surface('trim', 'metal_painted', 0.69, 0.31),
  glass: surface('trim', 'glass_frit_triangular', 0.48, 0.13),
};
const C = palette({
  rough: 'a89a86',
  pale: 'c1b29b',
  granite: 'abaaa0',
  ochre: '9f8264',
  soot: '736a5a',
  slab: 'b8af9d',
  boulder: '8a8275',
  silver: 'a8a79e',
  amber: 'aa9674',
  moss: '91917c',
  dent: '8d7e69',
  light: 'c7bca7',
  skin: 'b3a186',
  seam: '6d6557',
  bronze: '726955',
  iron: '41433e',
  glass: 'a4a6a0',
  paleGlass: 'bfcacf',
  olive: '828e86',
});
const {
  axis: [U, V],
  outline,
  depth,
} = JSON.parse(readFileSync(new URL('../estrella-plan.json', import.meta.url), 'utf8'));
const geo = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const frame = (out) => ({
  addTriangle(k, r, p, n, u, c) {
    out.addTriangle(k, r, p.map(geo), geo(n), u, c);
  },
  addQuad(k, r, p, n, u, c) {
    out.addQuad(k, r, p.map(geo), geo(n), u, c);
  },
  addConvexPolygon(k, r, p, n, u, c) {
    out.addConvexPolygon(k, r, p.map(geo), geo(n), u, c);
  },
});
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const grit = (a, b, c = 0) =>
  ((((1471 * a + 947 * b + 887 * c + 141 * a * b + 381) % 1267) + 1267) % 1267) / 1267;
const left = outline[0][0],
  right = outline[1][0],
  deck = 4.97;
const outer = { z: -depth * 0.5, c: 0.302, r: 2.71, spring: 2.07, h: 1.66, top: 5.58, dir: -1 };
const inner = { z: depth * 0.5, c: -0.192, r: 2.58, spring: 2.3, h: 1.55, top: 5.32, dir: 1 };
const arched = (p, u, dx = 0, dy = 0) => [
  p.c + (p.r + dx) * Math.cos(u),
  p.spring + (p.h + dy) * Math.sin(u),
  p.z,
];
const Y = -1.93;
function wallQuad(out, slot, l, r, b0, b1, t0, t1, z, dir, color) {
  face(
    out,
    slot,
    [
      [l, b0, z],
      [r, b1, z],
      [r, t1, z],
      [l, t0, z],
    ],
    [0, 0, dir],
    color,
  );
}
function shaft(out, l, r, y0, y1, z0, z1, slot, color) {
  block(out, slot, l, y0, z0, r - l, y1 - y0, z1 - z0, color);
}
function merlon(out, x, z, y, w, d, h, lod, i) {
  const gray = shade(C.rough, i % 3 === 0 ? C.soot : C.slab, 0.25 + grit(i, 11) * 0.3);
  shaft(out, x - w * 0.5, x + w * 0.5, y, y + h, z, z + d, 'wall', gray);
  const step = 0.075 + grit(i, 2) * 0.055;
  shaft(
    out,
    x - w * 0.5 - 0.027,
    x + w * 0.5 + 0.026,
    y + h - 0.016,
    y + h + step,
    z - 0.023,
    z + d + 0.026,
    'rock',
    shade(gray, C.pale, 0.34),
  );
  if (lod > 1) {
    const rr = w * 0.42;
    face(
      out,
      'rock',
      [
        [x - w * 0.37, y + h + step, z + 0.02],
        [x + rr, y + h + step, z + 0.04],
        [x + w * 0.4, y + h + step + 0.014, z + d * 0.58],
        [x - w * 0.32, y + h + step + 0.02, z + d * 0.73],
      ],
      up,
      shade(gray, C.moss, 0.31),
    );
  }
}
function archWalls(out, lod) {
  const n = [8, 12, 20, 28][lod];
  for (const q of [outer, inner]) {
    wallQuad(out, 'wall', left, q.c - q.r, Y, Y, q.top, q.top, q.z, q.dir, C.rough);
    wallQuad(out, 'wall', q.c + q.r, right, Y, Y, q.top, q.top, q.z, q.dir, C.rough);
    for (let k = 0; k < n; k++) {
      const a = arched(q, (Math.PI * k) / n),
        b = arched(q, (Math.PI * (k + 1)) / n);
      wallQuad(out, 'wall', b[0], a[0], b[1], a[1], q.top, q.top, q.z, q.dir, C.rough);
    }
    const steps = [7, 11, 16, 21][lod];
    for (let k = 0; k < steps; k++) {
      const a = (k * Math.PI) / steps + 0.009,
        b = ((k + 1) * Math.PI) / steps - 0.009;
      const at = (u, dx, dy, z) => {
        const p = arched(q, u, dx, dy);
        p[2] += q.dir * z;
        return p;
      };
      const vari = shade(C.pale, k % 4 === 0 ? C.granite : C.ochre, grit(k, 22, q.dir) * 0.31);
      face(
        out,
        'stone',
        [at(a, 0, 0, 0.058), at(a, 0.62, 0.5, 0.089), at(b, 0.62, 0.5, 0.083), at(b, 0, 0, 0.058)],
        [0, 0, q.dir],
        vari,
      );
      if (lod > 1)
        face(
          out,
          'carved',
          [
            at(a, 0, 0, 0.035),
            at(a, 0.16, 0.118, 0.107),
            at(b, 0.16, 0.118, 0.106),
            at(b, 0, 0, 0.035),
          ],
          [0, 0, q.dir],
          shade(vari, C.light, 0.31),
        );
    }
    for (const d of [-1, 1]) {
      const x = q.c + d * q.r,
        w = 0.64;
      const [l, r] = [Math.min(x, x + d * w), Math.max(x, x + d * w)];
      const step = lod < 2 ? 0.7 : 0.42;
      for (let i = 0; i < Math.ceil((q.spring - Y) / step); i++) {
        const y0 = Y + i * step,
          y1 = Math.min(q.spring, y0 + step - 0.019);
        if (y1 - y0 < 0.04) continue;
        const reach = grit(i, d, 17) * 0.12;
        wallQuad(
          out,
          'stone',
          l + reach * 0.16,
          r - reach * 0.16,
          y0,
          y0,
          y1,
          y1,
          q.z + q.dir * 0.084,
          q.dir,
          shade(C.pale, i % 4 === 0 ? C.ochre : C.granite, grit(i, d, 9) * 0.43),
        );
      }
    }
    if (lod > 0) masonry(out, q, lod);
  }
  for (let j = 0; j < 4; j++) {
    const a = mix(outer.z, inner.z, j / 4),
      b = mix(outer.z, inner.z, (j + 1) / 4);
    const Q = (z, angle) =>
      arched(
        {
          z,
          c: mix(outer.c, inner.c, (z - outer.z) / depth),
          r: mix(outer.r, inner.r, (z - outer.z) / depth),
          spring: mix(outer.spring, inner.spring, (z - outer.z) / depth),
          h: mix(outer.h, inner.h, (z - outer.z) / depth),
        },
        angle,
      );
    for (let k = 0; k < n; k++) {
      const u = (k * Math.PI) / n,
        v = ((k + 1) * Math.PI) / n;
      face(
        out,
        'stone',
        [Q(a, u), Q(a, v), Q(b, v), Q(b, u)],
        [0, -1, 0],
        shade(C.slab, k % 3 === 1 ? C.dent : C.soot, 0.3 + grit(j, k, 5) * 0.38),
      );
    }
    for (const [angle, normal] of [
      [0, [-1, 0, 0]],
      [Math.PI, [1, 0, 0]],
    ]) {
      const A = Q(a, angle),
        B = Q(b, angle);
      face(
        out,
        'stone',
        [[A[0], Y, A[2]], [B[0], Y, B[2]], B, A],
        normal,
        shade(C.slab, C.dent, 0.28),
      );
    }
  }
  face(
    out,
    'wall',
    [
      [left, Y, outer.z],
      [left, Y, inner.z],
      [left, inner.top, inner.z],
      [left, outer.top, outer.z],
    ],
    [-1, 0, 0],
    C.rough,
  );
  face(
    out,
    'wall',
    [
      [right, Y, outer.z],
      [right, Y, inner.z],
      [right, inner.top, inner.z],
      [right, outer.top, outer.z],
    ],
    [1, 0, 0],
    C.rough,
  );
  cap(
    out,
    'stone',
    [
      [left, outer.z],
      [right, outer.z],
      [right, inner.z],
      [left, inner.z],
    ],
    deck,
    C.slab,
  );
  shaft(out, left, right, deck, outer.top, outer.z, outer.z + 0.48, 'wall', C.rough);
  shaft(out, left, right, deck, inner.top, inner.z - 0.33, inner.z, 'wall', C.rough);
  shaft(
    out,
    left,
    right,
    outer.top - 0.033,
    outer.top + 0.036,
    outer.z - 0.042,
    outer.z + 0.52,
    'rock',
    C.slab,
  );
  shaft(
    out,
    left,
    right,
    inner.top - 0.015,
    inner.top + 0.057,
    inner.z - 0.36,
    inner.z + 0.036,
    'rock',
    C.slab,
  );
  const marks = [-4.72, -3.19, -1.66, 0.03, 1.62, 3.14, 4.74];
  for (const [i, x] of marks.entries()) {
    const w = 0.47 + 0.19 * grit(i, 8);
    merlon(out, x, outer.z + 0.025, outer.top, w, 0.47, 0.55 + 0.16 * grit(i, 3), lod, i);
  }
  for (const x of [left + 0.24, right - 0.29])
    shaft(out, x - 0.25, x + 0.25, deck, 5.74, outer.z + 0.31, inner.z - 0.18, 'rock', C.rough);
}
function masonry(out, q, lod) {
  const step = lod === 1 ? 0.7 : lod === 2 ? 0.41 : 0.25,
    wide = lod === 1 ? 0.85 : lod === 2 ? 0.51 : 0.37;
  const hues = [C.ochre, C.granite, C.boulder, C.amber, C.silver, C.moss, C.soot, C.pale];
  function clear(a, b, y0) {
    if (b <= q.c - q.r - 0.65 || a >= q.c + q.r + 0.65) return true;
    if (y0 < q.spring - 0.03) return false;
    const x = Math.min(Math.abs(a - q.c), Math.abs(b - q.c));
    const dist = a <= q.c && b >= q.c ? 0 : x;
    const root = Math.sqrt(Math.max(0, 1 - Math.pow(dist / (q.r + 0.67), 2)));
    return y0 > q.spring + (q.h + 0.54) * root + 0.036;
  }
  for (let j = 0; j < Math.ceil((q.top - Y) / step); j++) {
    for (let i = 0; i < Math.ceil((right - left) / wide); i++) {
      const a = left + (i + (j % 2) * 0.35 + (grit(i, j, 8) - 0.5) * 0.22) * wide + 0.022;
      const b = Math.min(right - 0.016, a + wide * (0.83 + 0.16 * grit(i, j, 19)));
      const y0 = Y + j * step + step * 0.06 * grit(i, j, 13),
        yt = y0 + step * (0.7 + 0.28 * grit(i, j, 34));
      if (
        b - a < 0.07 ||
        yt >= q.top - 0.043 ||
        grit(i, j, 9) < (lod === 1 ? 0.57 : 0.15) ||
        !clear(a, b, y0)
      )
        continue;
      const d = q.z + q.dir * (0.009 + 0.032 * grit(i, j, 6));
      const w = b - a,
        t = yt - y0;
      const k = Math.floor(grit(i, j, 5) * hues.length);
      const color = shade(C.rough, hues[k], 0.51 + 0.32 * grit(i, j, 21));
      face(
        out,
        'rock',
        [
          [a, y0 + t * 0.18, d],
          [a + w * 0.29, y0, d],
          [b - w * 0.056, y0 + t * 0.127, d],
          [b, y0 + t * 0.63, d],
          [b - w * 0.15, yt, d],
          [a + w * 0.15, yt - t * 0.105, d],
        ],
        [0, 0, q.dir],
        color,
      );
    }
  }
}
function exteriorShield(out, lod) {
  const z = outer.z - 0.115,
    y = 4.57,
    x = outer.c - 0.2;
  shaft(out, x - 0.66, x + 0.66, y - 0.27, y + 1.11, z - 0.09, z + 0.12, 'carved', C.pale);
  const rim = [
    [x - 0.44, y + 0.7, z - 0.14],
    [x + 0.43, y + 0.7, z - 0.14],
    [x + 0.4, y + 0.04, z - 0.14],
    [x + 0.22, y - 0.15, z - 0.145],
    [x, y - 0.26, z - 0.145],
    [x - 0.26, y - 0.13, z - 0.145],
    [x - 0.42, y + 0.08, z - 0.144],
  ];
  face(out, 'carved', rim, [0, 0, -1], C.slab);
  shaft(out, x - 0.67, x + 0.67, y + 1.04, y + 1.16, z - 0.16, z + 0.08, 'stone', C.slab);
  if (lod < 1) return;
  tubePath(out, 'carved', closed(rim), 0.045, C.dent, lod === 1 ? 4 : 6);
  for (const dx of [-0.23, 0.23])
    for (const dy of [0.17, 0.43]) {
      const xx = x + dx,
        yy = y + dy;
      shaft(
        out,
        xx - 0.15,
        xx + 0.15,
        yy - 0.072,
        yy + 0.081,
        z - 0.15,
        z - 0.11,
        'carved',
        shade(C.pale, C.dent, 0.39),
      );
    }
  shaft(out, x - 0.42, x + 0.42, y + 0.77, y + 0.93, z - 0.176, z - 0.095, 'carved', C.light);
}
const sx = -0.03,
  sy = 4.29,
  sz = inner.z + 0.09,
  sh = 2.6;
function aedicule(out, lod) {
  const width = 2.38,
    top = sy + sh,
    base = sy + 0.16,
    b = sy + 0.22;
  const p = (x, y, d = 0) => [sx + x, y, sz + d];
  const r = 0.86,
    spring = sy + 1.52,
    crown = 0.72;
  const arch = (a, xoff = 0, yoff = 0, d = 0) =>
    p((r + xoff) * Math.cos(a), spring + (crown + yoff) * Math.sin(a), d);
  const n = [6, 10, 14, 20][lod];
  const wallLeft = sx - width * 0.5,
    wallRight = sx + width * 0.5;
  shaft(out, wallLeft, wallRight, sy - 0.1, base, inner.z - 0.19, sz + 0.31, 'stone', C.granite);
  shaft(out, wallLeft, sx - r, base, top, sz - 0.08, sz + 0.2, 'stone', C.slab);
  shaft(out, sx + r, wallRight, base, top, sz - 0.08, sz + 0.2, 'stone', C.slab);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const P = arch(a),
      Q = arch(b);
    face(
      out,
      'carved',
      [P, Q, p(Q[0] - sx, top, 0.135), p(P[0] - sx, top, 0.135)],
      [0, 0, 1],
      C.pale,
    );
    face(out, 'stone', [P, Q, arch(b, 0, 0, -0.34), arch(a, 0, 0, -0.34)], [0, -1, 0], C.dent);
    face(
      out,
      'stone',
      [
        arch(a, 0.112, 0.139, 0.225),
        arch(b, 0.112, 0.139, 0.225),
        arch(b, 0, 0, 0.195),
        arch(a, 0, 0, 0.195),
      ],
      [0, 0, 1],
      shade(C.slab, C.light, grit(i, 5) * 0.48),
    );
  }
  shaft(out, sx - r, sx + r, b, top, sz - 0.37, sz - 0.32, 'carved', C.soot);
  for (const d of [-1, 1]) {
    const x = sx + d * 1.0;
    const plinth = sy + 0.45;
    shaft(out, x - 0.2, x + 0.2, base, plinth, sz + 0.06, sz + 0.31, 'stone', C.slab);
    shaft(
      out,
      x - 0.123,
      x + 0.123,
      plinth,
      top - 0.15,
      sz + 0.07,
      sz + 0.282,
      'carved',
      C.granite,
    );
    shaft(
      out,
      x - 0.194,
      x + 0.194,
      top - 0.2,
      top - 0.051,
      sz + 0.07,
      sz + 0.369,
      'stone',
      C.slab,
    );
    const s = sx + d * 1.54;
    if (lod === 0) continue;
    const spiral = Array.from({ length: lod < 3 ? 12 : 23 }, (_, i) => {
      const u = i / (lod < 3 ? 11 : 22),
        a = 1.24 * u * 2 * Math.PI;
      const r = 0.285 - u * 0.258;
      return [s + d * r * Math.cos(a), sy + 0.635 + r * Math.sin(a), sz + 0.189];
    });
    tubePath(out, 'carved', spiral, 0.046, C.light, lod === 1 ? 4 : 6);
  }
  shaft(
    out,
    wallLeft - 0.14,
    wallRight + 0.14,
    top - 0.132,
    top + 0.071,
    sz - 0.12,
    sz + 0.28,
    'stone',
    C.slab,
  );
  const triangle = [
    p(-1.22, top + 0.069, 0.27),
    p(1.22, top + 0.069, 0.27),
    p(0, top + 0.645, 0.27),
  ];
  face(out, 'carved', triangle, [0, 0, 1], C.pale);
  borderRoof(out, triangle, sz + 0.34, lod);
  const centre = top + 0.612;
  shaft(
    out,
    sx - 0.085,
    sx + 0.085,
    centre,
    centre + 0.64,
    sz + 0.029,
    sz + 0.223,
    'carved',
    C.granite,
  );
  shaft(
    out,
    sx - 0.383,
    sx + 0.383,
    centre + 0.335,
    centre + 0.478,
    sz + 0.027,
    sz + 0.224,
    'carved',
    C.granite,
  );
  if (lod > 0) {
    for (const x of [sx - 0.891, sx + 0.892])
      ring(
        out,
        'carved',
        [x, sz + 0.079],
        [
          [top + 0.36, 0.145],
          [top + 0.44, 0.18],
          [top + 0.59, 0.135],
          [top + 0.71, 0.079],
          [top + 0.753, 0.023],
        ],
        lod === 1 ? 5 : 8,
        C.granite,
      );
  }
  figure(out, lod);
  estrella(out, lod);
}
function borderRoof(out, tri, z, lod) {
  const [a, b, c] = tri;
  for (const p of [a, b]) {
    const line = [p, c].map(([x, y]) => [x, y + 0.052, z]);
    tube(out, 'stone', line[0], line[1], 0.077, C.granite, lod === 0 ? 4 : 6);
  }
  face(
    out,
    'carved',
    [
      [a[0], a[1], a[2]],
      a.map((x, i) => (i === 2 ? x - 0.53 : x)),
      c.map((x, i) => (i === 2 ? x - 0.53 : x)),
      c,
    ],
    [-1, 0.82, 0],
    C.pale,
  );
  face(
    out,
    'carved',
    [
      [b[0], b[1], b[2]],
      b.map((x, i) => (i === 2 ? x - 0.53 : x)),
      c.map((x, i) => (i === 2 ? x - 0.53 : x)),
      c,
    ],
    [1, 0.82, 0],
    C.pale,
  );
}
function figure(out, lod) {
  const Y = sy + 0.26,
    Z = sz + 0.028;
  shaft(out, sx - 0.41, sx + 0.41, Y, Y + 0.21, Z - 0.12, Z + 0.23, 'carved', C.slab);
  shaft(out, sx - 0.34, sx + 0.34, Y + 0.2, Y + 0.28, Z - 0.12, Z + 0.216, 'stone', C.pale);
  const x = sx - 0.086,
    n = [6, 8, 10, 14][lod];
  const robe = [
    [Y + 0.27, 0.249],
    [Y + 0.4, 0.23],
    [Y + 0.56, 0.248],
    [Y + 0.77, 0.223],
    [Y + 0.96, 0.207],
    [Y + 1.12, 0.169],
    [Y + 1.32, 0.175],
    [Y + 1.45, 0.155],
    [Y + 1.47, 0.107],
  ];
  ring(out, 'carved', [x, Z], robe, n, C.skin);
  ring(
    out,
    'carved',
    [x - 0.006, Z + 0.02],
    [
      [Y + 1.42, 0.083],
      [Y + 1.52, 0.094],
      [Y + 1.64, 0.106],
      [Y + 1.74, 0.079],
      [Y + 1.763, 0.02],
    ],
    n,
    C.skin,
  );
  if (lod === 0) return;
  tube(
    out,
    'carved',
    [x - 0.123, Y + 1.37, Z + 0.027],
    [x - 0.283, Y + 0.981, Z + 0.13],
    0.076,
    C.skin,
    n,
  );
  tube(
    out,
    'carved',
    [x + 0.087, Y + 1.35, Z + 0.036],
    [x + 0.352, Y + 1.281, Z + 0.145],
    0.082,
    C.skin,
    n,
  );
  ring(
    out,
    'carved',
    [x + 0.274, Z + 0.105],
    [
      [Y + 1.198, 0.077],
      [Y + 1.28, 0.113],
      [Y + 1.432, 0.1],
      [Y + 1.53, 0.066],
      [Y + 1.595, 0.021],
    ],
    n,
    C.skin,
  );
  if (lod < 2) return;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * Math.PI;
    const line = robe
      .slice(1, 7)
      .map(([y, r], j) => [
        x + (r + 0.002 + grit(i, j) * 0.014) * Math.cos(a + grit(i, j) * 0.15),
        y,
        Z + (r + 0.007) * Math.sin(a),
      ]);
    tubePath(
      out,
      'carved',
      line,
      0.012 + 0.009 * grit(i, 1),
      shade(C.skin, C.dent, 0.42),
      lod === 2 ? 4 : 5,
    );
  }
}
function estrella(out, lod) {
  const x = sx - 1.41,
    y = sy + 1.48,
    z = sz + 0.6;
  const n = lod === 0 ? 6 : 8;
  const shape = Array.from({ length: n * 2 }, (_, i) => {
    const angle = (i * Math.PI) / n + 0.08;
    const radius = i % 2 === 0 ? 0.392 : 0.178;
    return [
      x + radius * Math.cos(angle),
      y + radius * Math.sin(angle),
      z + (i % 2 === 0 ? 0.034 : 0),
    ];
  });
  const hi = [x, y, z + 0.238],
    lo = [x, y, z - 0.195];
  for (const [[a, b], i] of pairs(closed(shape)).map((p, i) => [p, i])) {
    face(
      out,
      'glass',
      [hi, a, b],
      [0, 0, 1],
      shade(C.glass, i % 3 === 0 ? C.paleGlass : C.olive, 0.5),
    );
    face(
      out,
      'glass',
      [lo, a, b],
      [0, 0, -1],
      shade(C.glass, i % 3 === 0 ? C.paleGlass : C.olive, 0.5),
    );
    if (lod === 0) continue;
    tube(out, 'iron', a, b, 0.012, C.iron, 4);
    if (i % 2 === 0) {
      tube(out, 'iron', hi, a, 0.014, C.iron, 4);
      tube(out, 'iron', lo, a, 0.014, C.iron, 4);
    }
  }
  const P = [x, y - 0.4, z],
    Q = [x, y - 0.81, z - 0.25],
    R = [x, y - 0.87, sz + 0.006];
  tubePath(out, 'iron', [P, Q, R], 0.025, C.iron, lod === 0 ? 4 : 6);
}
function build(raw, lod) {
  const out = frame(raw);
  archWalls(out, lod);
  exteriorShield(out, lod);
  aedicule(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
