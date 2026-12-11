import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  face,
  edge,
  cap,
  areaSign,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
const parts = JSON.parse(readFileSync(new URL('../map-parts.json', import.meta.url)));
// Mapped circles at the east ends are low balconies; straight wing end walls sit behind them in the daylight panorama.
parts['662836147'] = [
  [-26.45, -9.6],
  [-15.4, -9.35],
  [-16.0, 22.0],
  [-26.15, 21.8],
];
parts['662836117'] = [
  [6.1, -8.8],
  [15.4, -8.85],
  [14.55, 22.0],
  [5.4, 22.0],
];
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.5 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'local:muskau-glazing', roughness: 0.23, metallic: 0.12 },
};
const C = {
  wall: rgb('c06d6b'),
  trim: rgb('e5ddc5'),
  roof: rgb('613d40'),
  metal: rgb('667477'),
  door: rgb('343b3f'),
  glass: rgb('53636b'),
};
const B = -0.85;
let detail = 3;
function line(out, role, a, b, width, color = C[role]) {
  if (detail >= 3) {
    beam(out, role, a, b, width, width, color);
    return;
  }
  const v = b.map((q, i) => q - a[i]),
    L = Math.hypot(...v),
    u = v.map((q) => q / L),
    seed = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    cross = (p, q) => [
      p[1] * q[2] - p[2] * q[1],
      p[2] * q[0] - p[0] * q[2],
      p[0] * q[1] - p[1] * q[0],
    ],
    s = cross(u, seed),
    len = Math.hypot(...s),
    w = s.map((q) => ((q / len) * width) / 2),
    t = cross(u, w);
  for (const n of [w, t]) {
    const q = (p, k) => p.map((v, i) => v + n[i] * k);
    face(out, role, [q(a, -1), q(b, -1), q(b, 1), q(a, 1)], cross(u, n), color);
  }
}
function flatFrame(out, E, u, y, w, h, d) {
  const panel = (a, b, lo, hi, dep, color, role = 'trim') =>
    face(
      out,
      role,
      [E.p(a, lo, dep), E.p(b, lo, dep), E.p(b, hi, dep), E.p(a, hi, dep)],
      E.normal,
      color,
    );
  panel(u - w / 2 - 0.15, u + w / 2 + 0.15, y - 0.13, y + h + 0.15, 0.045, C.trim);
  panel(u - w / 2, u + w / 2, y, y + h, 0.052, C.glass, 'glass');
  if (d >= 2) {
    panel(u - 0.035, u + 0.035, y, y + h, 0.068, C.trim);
    for (let k = 1; k <= 3; k++)
      panel(u - w / 2, u + w / 2, y + (h * k) / 4 - 0.028, y + (h * k) / 4 + 0.028, 0.068, C.trim);
  }
  if (d >= 3) {
    line(
      out,
      'trim',
      E.p(u - w / 2 - 0.2, y - 0.15, 0.12),
      E.p(u + w / 2 + 0.2, y - 0.15, 0.12),
      0.15,
    );
    line(
      out,
      'trim',
      E.p(u - w / 2 - 0.18, y + h + 0.2, 0.12),
      E.p(u + w / 2 + 0.18, y + h + 0.2, 0.12),
      0.14,
    );
  }
}
function shell(
  out,
  id,
  H,
  d,
  { windows = true, levels = [2.0, 6.9, 11.7], spacing = 3.9, shortWindows = false } = {},
) {
  let ring = parts[id];
  if (areaSign(ring) < 0) ring = ring.toReversed();
  for (let i = 0; i < ring.length; i++) {
    const E = edge(ring[i], ring[(i + 1) % ring.length]),
      count =
        windows && E.length > (shortWindows ? 1.15 : 3) && (!shortWindows || i % 2 === 0)
          ? Math.max(1, Math.floor(E.length / spacing))
          : 0,
      opens = [];
    for (let j = 0; j < count; j++)
      for (const y of levels)
        if (
          y + 2.1 < H - 0.35 &&
          !(
            id === '662836133' &&
            y < 3 &&
            E.p(((j + 0.5) * E.length) / count, y)[2] > -12 &&
            E.p(((j + 0.5) * E.length) / count, y)[0] > -9 &&
            E.p(((j + 0.5) * E.length) / count, y)[0] < 0
          )
        )
          opens.push({
            u: ((j + 0.5) * E.length) / count,
            y,
            w: Math.min(1.42, (E.length / count) * 0.44),
            h: y < 3 ? 2.35 : 2.05,
          });
    if (d >= 3 && opens.length) {
      const rect = [
          [0, B],
          [E.length, B],
          [E.length, H],
          [0, H],
        ],
        holes = opens.map((o) => [
          [o.u - o.w / 2, o.y],
          [o.u + o.w / 2, o.y],
          [o.u + o.w / 2, o.y + o.h],
          [o.u - o.w / 2, o.y + o.h],
        ]),
        pts = [...rect, ...holes.flat()],
        starts = holes.map((_, j) => 4 + j * 4),
        idx = earcut(pts.flat(), starts);
      for (let t = 0; t < idx.length; t += 3)
        face(
          out,
          'wall',
          idx.slice(t, t + 3).map((k) => E.p(...pts[k])),
          E.normal,
          C.wall,
        );
      for (const o of opens) {
        const q = [
          [o.u - o.w / 2, o.y],
          [o.u + o.w / 2, o.y],
          [o.u + o.w / 2, o.y + o.h],
          [o.u - o.w / 2, o.y + o.h],
        ];
        face(
          out,
          'glass',
          q.map((p) => E.p(...p, -0.13)),
          E.normal,
          C.glass,
        );
        for (let k = 0; k < 4; k++) {
          const a = q[k],
            b = q[(k + 1) % 4];
          face(
            out,
            'trim',
            [E.p(...a), E.p(...b), E.p(...b, -0.13), E.p(...a, -0.13)],
            E.normal,
            C.trim,
          );
          line(out, 'trim', E.p(...a, 0.06), E.p(...b, 0.06), 0.16);
        }
        line(out, 'trim', E.p(o.u, o.y, -0.06), E.p(o.u, o.y + o.h, -0.06), 0.06);
        for (let k = 1; k <= 3; k++)
          line(
            out,
            'trim',
            E.p(o.u - o.w / 2, o.y + (o.h * k) / 4, -0.06),
            E.p(o.u + o.w / 2, o.y + (o.h * k) / 4, -0.06),
            0.055,
          );
      }
    } else {
      face(
        out,
        'wall',
        [E.p(0, B), E.p(E.length, B), E.p(E.length, H), E.p(0, H)],
        E.normal,
        C.wall,
      );
      if (d) for (const o of opens) flatFrame(out, E, o.u, o.y, o.w, o.h, d);
    }
    if (d >= 1) {
      for (const y of [...levels.filter((y) => y > 3).map((y) => y - 0.85), H - 0.15]) {
        const width = y > H - 0.3 ? 0.27 : 0.17;
        if (d === 1)
          face(
            out,
            'trim',
            [
              E.p(0, y - width / 2, 0.045),
              E.p(E.length, y - width / 2, 0.045),
              E.p(E.length, y + width / 2, 0.045),
              E.p(0, y + width / 2, 0.045),
            ],
            E.normal,
            C.trim,
          );
        else line(out, 'trim', E.p(0, y, 0.045), E.p(E.length, y, 0.045), width);
      }
    }
  }
  cap(out, 'wall', ring, H, C.wall);
  return ring;
}
function roof(out, x0, x1, z0, z1, y, r, axis = 'x') {
  const ridge =
      axis === 'x'
        ? [
            [x0, r, (z0 + z1) / 2],
            [x1, r, (z0 + z1) / 2],
          ]
        : [
            [(x0 + x1) / 2, r, z0],
            [(x0 + x1) / 2, r, z1],
          ],
    q = [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ];
  if (axis === 'x') {
    face(out, 'roof', [q[0], q[1], ridge[1], ridge[0]], [0, 1, -1], C.roof);
    face(out, 'roof', [q[2], q[3], ridge[0], ridge[1]], [0, 1, 1], C.roof);
    for (const [a, b, t, n] of [
      [q[3], q[0], ridge[0], [-1, 0, 0]],
      [q[1], q[2], ridge[1], [1, 0, 0]],
    ])
      face(out, 'wall', [a, b, t], n, C.wall);
  } else {
    face(out, 'roof', [q[0], q[3], ridge[1], ridge[0]], [-1, 1, 0], C.roof);
    face(out, 'roof', [q[2], q[1], ridge[0], ridge[1]], [1, 1, 0], C.roof);
    for (const [a, b, t, n] of [
      [q[0], q[1], ridge[0], [0, 0, -1]],
      [q[2], q[3], ridge[1], [0, 0, 1]],
    ])
      face(out, 'wall', [a, b, t], n, C.wall);
  }
}
function lathe(out, role, x, z, profile, n, color = C[role]) {
  for (let j = 0; j < profile.length - 1; j++)
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * Math.PI) / n,
        b = ((k + 1) * 2 * Math.PI) / n,
        [y, r] = profile[j],
        [Y, R] = profile[j + 1];
      face(
        out,
        role,
        [
          [x + r * Math.cos(a), y, z + r * Math.sin(a)],
          [x + r * Math.cos(b), y, z + r * Math.sin(b)],
          [x + R * Math.cos(b), Y, z + R * Math.sin(b)],
          [x + R * Math.cos(a), Y, z + R * Math.sin(a)],
        ],
        [Math.cos((a + b) / 2), r - R, Math.sin((a + b) / 2)],
        color,
      );
    }
}
function pinnacle(out, x, y, z, d) {
  if (d < 2) {
    line(out, 'trim', [x, y, z], [x, y + 1.45, z], 0.22);
    return;
  }
  lathe(
    out,
    'trim',
    x,
    z,
    d === 2
      ? [
          [y, 0.22],
          [y + 0.25, 0.28],
          [y + 0.65, 0.13],
          [y + 1.45, 0.035],
        ]
      : [
          [y, 0.2],
          [y + 0.22, 0.3],
          [y + 0.5, 0.12],
          [y + 0.7, 0.24],
          [y + 1.1, 0.07],
          [y + 1.45, 0.035],
        ],
    4,
  );
}
function gable(out, a, b, y, h, d, columns = 2, slope = null) {
  const E = edge(a, b),
    L = E.length,
    profile =
      d <= 1
        ? [
            [0, y],
            [L, y],
            [L, y + 2],
            [L * 0.72, y + 2],
            [L * 0.5, y + h],
            [L * 0.28, y + 2],
            [0, y + 2],
          ]
        : [
            [0, y],
            [L, y],
            [L, y + 2.3],
            [L * 0.86, y + 2.3],
            [L * 0.86, y + 3.2],
            [L * 0.7, y + 3.2],
            [L * 0.7, y + 4.0],
            [L * 0.59, y + 4.0],
            [L * 0.5, y + h],
            [L * 0.41, y + 4.0],
            [L * 0.3, y + 4.0],
            [L * 0.3, y + 3.2],
            [L * 0.14, y + 3.2],
            [L * 0.14, y + 2.3],
            [0, y + 2.3],
          ];
  const idx = earcut(profile.flat());
  for (let k = 0; k < idx.length; k += 3)
    face(
      out,
      'trim',
      idx.slice(k, k + 3).map((i) => E.p(...profile[i], 0.16)),
      E.normal,
      C.trim,
    );
  if (!d) return;
  // Each dormer is a closed exterior projection joined to the sloping roof,
  // rather than a detached ornate sheet casting broken grazing shadows.
  for (let j = 0; j < profile.length; j++) {
    const a = profile[j],
      b = profile[(j + 1) % profile.length],
      depth = (p) => (slope ? -(p[1] - y) / slope - 0.22 : -0.28);
    face(
      out,
      slope ? 'roof' : 'trim',
      [E.p(...a, 0.16), E.p(...b, 0.16), E.p(...b, depth(b)), E.p(...a, depth(a))],
      [0, 1, 0],
      slope ? C.roof : C.trim,
    );
  }
  for (let j = 0; j < columns; j++)
    flatFrame(
      out,
      { ...E, p: (u, v, dep = 0) => E.p(u, v, dep + 0.18) },
      (L * (j + 0.5)) / columns,
      y + 0.3,
      Math.min(1.3, L / columns - 0.4),
      1.7,
      Math.min(2, d),
    );
  for (const t of d === 1 ? [0.5] : [0, 0.14, 0.3, 0.5, 0.7, 0.86, 1]) {
    const ht = t === 0.5 ? h : t === 0.3 || t === 0.7 ? 4 : t === 0.14 || t === 0.86 ? 3.2 : 2.3,
      p = E.p(L * t, y + ht, 0.2);
    pinnacle(out, ...p, d);
  }
  for (const yy of [y + 2.5, y + 3.7])
    line(out, 'trim', E.p(L * 0.2, yy, 0.25), E.p(L * 0.8, yy, 0.25), 0.12);
  if (d >= 2) {
    for (const t of [0.25, 0.5, 0.75]) {
      const p = E.p(L * t, y + 3.05, 0.23);
      lathe(
        out,
        'trim',
        p[0],
        p[2],
        [
          [p[1], 0.2],
          [p[1] + 0.12, 0.2],
        ],
        8,
      );
    }
  }
}
function tower(out, id, x, z, r, H, tall, d) {
  shell(out, id, H, d, { spacing: 3.5, shortWindows: true, levels: [2, 6.9, 11.7, 16.5, 21.3] });
  const n = [6, 8, 16, 32][d];
  lathe(
    out,
    'trim',
    x,
    z,
    [
      [H - 0.2, r + 0.12],
      [H + 0.12, r + 0.12],
    ],
    n,
  );
  const rise = tall ? 8.4 : 6.6,
    profile = tall
      ? [
          [H, r],
          [H + 1.0, r * 1.01],
          [H + 2.3, r * 0.96],
          [H + 3.8, r * 0.83],
          [H + 5.2, r * 0.65],
          [H + 6.3, r * 0.43],
          [H + 7.2, r * 0.29],
          [H + rise, 0.95],
        ]
      : [
          [H, r],
          [H + 0.7, r * 1.03],
          [H + 1.6, r * 0.96],
          [H + 2.8, r * 0.8],
          [H + 4.0, r * 0.49],
          [H + 5.1, r * 0.22],
          [H + rise, 0.66],
        ];
  lathe(out, 'roof', x, z, profile, n);
  const top = H + rise,
    rr = tall ? 0.96 : 0.65,
    lantern = tall ? 3.0 : 2.4;
  lathe(
    out,
    'metal',
    x,
    z,
    [
      [top, rr * 1.3],
      [top + 0.2, rr * 1.3],
      [top + 0.35, rr],
    ],
    n,
  );
  for (let k = 0; k < (d ? 8 : 4); k++) {
    const a = (k * 2 * Math.PI) / (d ? 8 : 4),
      xx = x + rr * Math.cos(a),
      zz = z + rr * Math.sin(a);
    beam(out, 'metal', [xx, top + 0.2, zz], [xx, top + lantern, zz], 0.16, 0.16, C.metal);
  }
  if (tall) {
    const stage = top + lantern + 1.8;
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [top + lantern, rr * 1.3],
        [top + lantern + 0.3, rr * 1.3],
        [stage, 0.55],
      ],
      n,
    );
    if (d < 3) line(out, 'metal', [x, stage, z], [x, stage + 2.5, z], 0.65);
    if (d)
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3,
          xx = x + 0.5 * Math.cos(a),
          zz = z + 0.5 * Math.sin(a);
        if (d >= 2) beam(out, 'metal', [xx, stage, zz], [xx, stage + 2.5, zz], 0.22, 0.22, C.metal);
        else line(out, 'metal', [xx, stage, zz], [xx, stage + 2.5, zz], 0.22);
      }
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [stage + 2.5, 0.7],
        [stage + 3.9, 0.12],
      ],
      n,
    );
    line(out, 'metal', [x, stage + 3.9, z], [x, stage + 6.0, z], 0.08);
  } else {
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [top + lantern, rr * 1.3],
        [top + lantern + 0.3, rr * 1.3],
        [top + lantern + 1.6, 0.14],
        [top + lantern + 2.0, 0.08],
      ],
      n,
    );
    line(out, 'metal', [x, top + lantern + 1.8, z], [x, top + lantern + 3.7, z], 0.07);
  }
  if (d) {
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2,
        E = edge(
          [
            x + (r + 0.09) * Math.cos(a) - 0.75 * Math.sin(a),
            z + (r + 0.09) * Math.sin(a) + 0.75 * Math.cos(a),
          ],
          [
            x + (r + 0.09) * Math.cos(a) + 0.75 * Math.sin(a),
            z + (r + 0.09) * Math.sin(a) - 0.75 * Math.cos(a),
          ],
        );
      gable(
        out,
        E.p(0, 0).filter((_, i) => i !== 1),
        E.p(E.length, 0).filter((_, i) => i !== 1),
        H - 0.1,
        3.9,
        d,
        1,
      );
    }
  }
}
function terrace(out, id, x, z, r, d) {
  shell(out, id, 1.2, d, { windows: false, levels: [] });
  const n = [6, 8, 16, 32][d];
  lathe(
    out,
    'trim',
    x,
    z,
    [
      [1.15, r + 0.1],
      [1.38, r + 0.1],
    ],
    n,
  );
  if (d) {
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * Math.PI) / n,
        b = ((k + 1) * 2 * Math.PI) / n;
      line(
        out,
        'metal',
        [x + r * Math.cos(a), 1.38, z + r * Math.sin(a)],
        [x + r * Math.cos(a), 2.43, z + r * Math.sin(a)],
        0.05,
      );
      line(
        out,
        'metal',
        [x + r * Math.cos(a), 2.43, z + r * Math.sin(a)],
        [x + r * Math.cos(b), 2.43, z + r * Math.sin(b)],
        0.05,
      );
    }
  }
}
function porch(out, d) {
  const x0 = -8.45,
    x1 = -0.8,
    z0 = -9.15,
    z1 = -2.75,
    Y = 1.0,
    H = 4.6;
  box(out, 'trim', [x0, Y - 0.35, z0], [x1, Y, z1], C.trim);
  for (let k = 0; k < (d ? 3 : 1); k++)
    box(
      out,
      'trim',
      [x0 - 0.15, B, z1 + 0.25 * k],
      [x1 + 0.15, Y - 0.18 * k, z1 + 0.25 * (k + 1)],
      C.trim,
    );
  for (const x of [x0 + 0.35, x1 - 0.35])
    for (const z of [z0 + 0.35, z1 - 0.35]) {
      box(out, 'trim', [x - 0.28, Y, z - 0.28], [x + 0.28, H, z + 0.28], C.trim);
      if (d) box(out, 'trim', [x - 0.4, H - 0.3, z - 0.4], [x + 0.4, H + 0.1, z + 0.4], C.trim);
    }
  box(out, 'trim', [x0 - 0.18, H, z0], [x1 + 0.18, H + 0.55, z1 + 0.18], C.trim);
  box(out, 'metal', [x0 - 0.05, H + 0.56, z0], [x1 + 0.05, H + 0.66, z1 + 0.05], C.metal);
  if (d) {
    for (let k = 0; k <= 14; k++) {
      const x = x0 + ((x1 - x0) * k) / 14;
      line(out, 'trim', [x, H + 0.55, z1], [x, H + 1.35, z1], 0.1);
    }
    line(out, 'trim', [x0, H + 1.4, z1], [x1, H + 1.4, z1], 0.2);
  }
  face(
    out,
    'door',
    [
      [x0 + 2, 1.0, z0 + 0.02],
      [x1 - 2, 1.0, z0 + 0.02],
      [x1 - 2, 3.7, z0 + 0.02],
      [x0 + 2, 3.7, z0 + 0.02],
    ],
    [0, 0, 1],
    C.door,
  );
}
function westernBalcony(out, d) {
  if (!d) {
    shell(out, '526775353', 6.2, d, { levels: [], windows: false });
    return;
  }
  const a = [-10.02, -28.52],
    b = [-1.25, -28.22],
    E = edge(a, b),
    L = E.length,
    H = 6.2,
    n = d >= 2 ? 10 : 5;
  const holes = [
    { u: L / 2, y: 0.15, w: 2.7, h: 2.9 },
    ...[0.18, 0.5, 0.82].map((t) => ({ u: L * t, y: 3.65, w: 2.28, h: 2.05 })),
  ];
  const arc = (o) => [
    [o.u - o.w / 2, o.y],
    [o.u + o.w / 2, o.y],
    ...Array.from({ length: n + 1 }, (_, k) => {
      const t = (k * Math.PI) / n;
      return [o.u + (o.w / 2) * Math.cos(t), o.y + o.h - o.w / 2 + (o.w / 2) * Math.sin(t)];
    }),
  ];
  const outer = [
      [0, B],
      [L, B],
      [L, H],
      [0, H],
    ],
    rings = holes.map(arc),
    pts = [...outer, ...rings.flat()],
    idx = earcut(
      pts.flat(),
      rings.map((_, i) => 4 + rings.slice(0, i).reduce((n, r) => n + r.length, 0)),
    );
  for (let k = 0; k < idx.length; k += 3)
    face(
      out,
      'trim',
      idx.slice(k, k + 3).map((i) => E.p(...pts[i])),
      E.normal,
      C.trim,
    );
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      face(
        out,
        'trim',
        [E.p(...ring[i]), E.p(...ring[j]), E.p(...ring[j], -0.4), E.p(...ring[i], -0.4)],
        E.normal,
        C.trim,
      );
    }
  for (const u of [0, L])
    face(
      out,
      'wall',
      [E.p(u, B), E.p(u, H), E.p(u, H, -3.2), E.p(u, B, -3.2)],
      [u ? 1 : -1, 0, 0],
      C.wall,
    );
  face(out, 'trim', [E.p(0, H), E.p(L, H), E.p(L, H, -3.2), E.p(0, H, -3.2)], [0, 1, 0], C.trim);
  face(
    out,
    'door',
    [
      E.p(L / 2 - 1.3, 0.05, -3.0),
      E.p(L / 2 + 1.3, 0.05, -3.0),
      E.p(L / 2 + 1.3, 2.9, -3.0),
      E.p(L / 2 - 1.3, 2.9, -3.0),
    ],
    E.normal,
    C.door,
  );
  for (let k = 0; k <= 12; k++)
    line(out, 'metal', E.p((L * k) / 12, H, 0.03), E.p((L * k) / 12, H + 1.0, 0.03), 0.055);
  line(out, 'metal', E.p(0, H + 1, 0.03), E.p(L, H + 1, 0.03), 0.06);
}
function build(out, d) {
  detail = d;
  shell(out, '662836133', 17.7, d);
  shell(out, '662836147', 12.8, d, { levels: [1.8, 7.1], spacing: 3.6 });
  shell(out, '662836117', 12.8, d, { levels: [1.8, 7.1], spacing: 3.6 });
  shell(out, '662836129', 10.7, d, { levels: [1.2, 5.7], spacing: 4.2 });
  roof(out, -27, 19, -24.7, -9.35, 17.7, 26.1);
  roof(out, -26.5, -15.2, -9.5, 22.0, 12.8, 20.3, 'z');
  roof(out, 5.55, 15.25, -9, 22.0, 12.8, 20.3, 'z');
  roof(out, 18.8, 31.4, -21.1, 2.0, 10.7, 17.3, 'z');
  tower(out, '165628049', -26.9, -25.48, 4.78, 25.9, true, d);
  tower(out, '662836115', 16.1, -24.0, 4.4, 21.8, false, d);
  terrace(out, '662836118', -25.7, 24.8, 5.55, d);
  terrace(out, '526775356', 11.7, 25.1, 3.9, d);
  terrace(out, '526775355', 20.65, 4.7, 2.2, d);
  // Photo-visible central western balcony, not a moat or surrounding terrace fill.
  westernBalcony(out, d);
  porch(out, d);
  for (const sign of [-1, 1]) {
    const z = sign === -1 ? -24.76 : -9.22;
    for (const [x, w, h] of [
      [-16.7, 4.2, 5.0],
      [-5.4, 7.6, 7.7],
      [6.0, 4.0, 5.0],
    ])
      gable(
        out,
        sign < 0 ? [x - w / 2, z] : [x + w / 2, z],
        sign < 0 ? [x + w / 2, z] : [x - w / 2, z],
        17.7,
        h,
        d,
        w > 5 ? 3 : 2,
        1.1,
      );
  }
  for (const [x0, x1, z] of [
    [-26.15, -16.0, 21.85],
    [5.4, 14.55, 22.0],
    [18.8, 31.4, 2.0],
  ])
    gable(out, [x1, z], [x0, z], x0 > 18 ? 10.7 : 12.8, x0 > 18 ? 6.6 : 7.5, d, 3);
  if (d) {
    gable(out, [19.6, -21.15], [31.4, -21.15], 10.7, 6.6, d, 3);
    const E = edge([-22, -24.78], [11.7, -24.78]);
    line(out, 'trim', E.p(0, 18.6, 0.16), E.p(E.length, 18.6, 0.16), 0.19);
    if (d >= 2)
      for (let j = 0; j <= 40; j++) {
        const u = (j * E.length) / 40;
        if ([-16.7, -5.4, 6.0].some((x, k) => Math.abs(u - 22 - x) < [2.3, 4, 2.3][k])) continue;
        line(out, 'trim', E.p(u, 17.8, 0.14), E.p(u, 18.6, 0.14), 0.12);
      }
  }
  if (d >= 2) {
    for (const x of [-23, -14, 2, 11, 18]) {
      box(out, 'trim', [x - 0.42, 23.3, -17.7], [x + 0.42, 28, -16.9], C.trim);
      box(out, 'trim', [x - 0.57, 27.8, -17.85], [x + 0.57, 28.15, -16.75], C.trim);
    }
    for (const x of [-20.85, 10.45])
      for (const z of [-2, 10, 20]) {
        box(out, 'trim', [x - 0.28, 18.8, z - 0.35], [x + 0.28, 22.6, z + 0.35], C.trim);
        pinnacle(out, x, 22.6, z, d);
      }
    for (const [a, b, y] of [
      [[-26.5, 22.0], [-26.5, -9.5], 12.8],
      [[-15.2, -9.5], [-15.2, 22.0], 12.8],
      [[5.6, 22.0], [5.6, -9], 12.8],
      [[15.2, -9], [15.2, 22.0], 12.8],
    ]) {
      const E = edge(a, b);
      for (const u of [7, 19, 29])
        if (u < E.length - 2)
          gable(
            out,
            [E.p(u - 1.1, 0)[0], E.p(u - 1.1, 0)[2]],
            [E.p(u + 1.1, 0)[0], E.p(u + 1.1, 0)[2]],
            y,
            4.6,
            d,
            1,
            1.5,
          );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
