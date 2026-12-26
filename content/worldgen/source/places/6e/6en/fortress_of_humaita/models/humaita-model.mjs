/** The fortress of Humaita in 1867, from the plans of 1868 to 1871 laid on the present river. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  D = P.dimensions;
export const surfaces = {
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metallic: 0.12 },
};
const C = {
  earth: rgb('8f8560'),
  brick: rgb('b77f5c'),
  plaster: rgb('e2d7bb'),
  roof: rgb('88644d'),
  wood: rgb('5c5442'),
  metal: rgb('3b403b'),
};
function T(o, k, p) {
  p = p.map((v) => v.map(Math.fround));
  const n = normalFor(...p);
  if (!n.every(Number.isFinite)) throw Error('Bad triangle');
  o.addTriangle(
    k,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    C[k],
  );
}
function face(o, k, p, n) {
  if (n && normalFor(...p).reduce((v, x, i) => v + x * n[i], 0) < 0) p = p.slice().reverse();
  for (let i = 1; i < p.length - 1; i++) T(o, k, [p[0], p[i], p[i + 1]]);
}
function pose(o, center, y, heading = P.heading) {
  const c = Math.cos(heading),
    s = Math.sin(heading),
    v = (p) => [center[0] + c * p[0] + s * p[2], y + p[1], center[1] - s * p[0] + c * p[2]];
  return {
    addTriangle(k, r, p, _n, uv, color) {
      const q = p.map(v);
      o.addTriangle(k, r, q, normalFor(...q), uv, color);
    },
  };
}
function box(o, k, x, y, z, w, h, d, closed = true, bottom = closed) {
  const a = x - w / 2,
    b = x + w / 2,
    f = z - d / 2,
    g = z + d / 2,
    e = y + h;
  face(
    o,
    k,
    [
      [a, y, g],
      [b, y, g],
      [b, e, g],
      [a, e, g],
    ],
    [0, 0, 1],
  );
  face(
    o,
    k,
    [
      [a, y, f],
      [b, y, f],
      [b, e, f],
      [a, e, f],
    ],
    [0, 0, -1],
  );
  face(
    o,
    k,
    [
      [a, y, f],
      [a, y, g],
      [a, e, g],
      [a, e, f],
    ],
    [-1, 0, 0],
  );
  face(
    o,
    k,
    [
      [b, y, f],
      [b, y, g],
      [b, e, g],
      [b, e, f],
    ],
    [1, 0, 0],
  );
  if (closed) {
    face(
      o,
      k,
      [
        [a, e, f],
        [b, e, f],
        [b, e, g],
        [a, e, g],
      ],
      [0, 1, 0],
    );
  }
  if (bottom) {
    face(
      o,
      k,
      [
        [a, y, f],
        [b, y, f],
        [b, y, g],
        [a, y, g],
      ],
      [0, -1, 0],
    );
  }
}
function gable(o, x, z, w, d, y, h, k = 'roof') {
  face(
    o,
    'plaster',
    [
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x, y + h, z - d / 2],
    ],
    [0, 0, -1],
  );
  face(
    o,
    'plaster',
    [
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x, y + h, z + d / 2],
    ],
    [0, 0, 1],
  );
  for (const s of [-1, 1])
    face(
      o,
      k,
      [
        [x + (s * w) / 2, y, z - d / 2],
        [x + (s * w) / 2, y, z + d / 2],
        [x, y + h, z + d / 2],
        [x, y + h, z - d / 2],
      ],
      [0, 1, 0],
    );
}
function pyramid(o, k, x, z, w, d, y, h) {
  for (const [a, b] of [
    [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
    ],
    [
      [w / 2, -d / 2],
      [w / 2, d / 2],
    ],
    [
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ],
    [
      [-w / 2, d / 2],
      [-w / 2, -d / 2],
    ],
  ])
    face(
      o,
      k,
      [
        [x + a[0], y, z + a[1]],
        [x + b[0], y, z + b[1]],
        [x, y + h, z],
      ],
      [0, 1, 0],
    );
}
function tube(o, k, a, b, r, n = 6) {
  const d = b.map((x, i) => x - a[i]),
    l = Math.hypot(...d),
    v = d.map((x) => x / l),
    q = Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
    u = [v[1] * q[2] - v[2] * q[1], v[2] * q[0] - v[0] * q[2], v[0] * q[1] - v[1] * q[0]],
    ul = Math.hypot(...u);
  for (let i = 0; i < 3; i++) u[i] /= ul;
  const w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]],
    at = (p, t) => p.map((x, j) => x + r * (u[j] * Math.cos(t) + w[j] * Math.sin(t)));
  for (let i = 0; i < n; i++)
    face(o, k, [
      at(a, (i * 2 * Math.PI) / n),
      at(a, ((i + 1) * 2 * Math.PI) / n),
      at(b, ((i + 1) * 2 * Math.PI) / n),
      at(b, (i * 2 * Math.PI) / n),
    ]);
}
function archWall(
  o,
  k,
  {
    center = 0,
    width,
    height,
    spring,
    radius,
    front,
    back,
    bottom = 0,
    segments = 8,
    closed = false,
  },
) {
  const left = center - width / 2,
    right = center + width / 2,
    arc = Array.from({ length: segments + 1 }, (_, i) => {
      const t = Math.PI - (i * Math.PI) / segments;
      return [center + radius * Math.cos(t), bottom + spring + radius * Math.sin(t)];
    });
  for (const z of [front, back]) {
    const n = [0, 0, z === front ? -1 : 1];
    for (const [a, b] of [
      [left, center - radius],
      [center + radius, right],
    ])
      face(
        o,
        k,
        [
          [a, bottom, z],
          [b, bottom, z],
          [b, bottom + height, z],
          [a, bottom + height, z],
        ],
        n,
      );
    for (let i = 1; i < arc.length; i++) {
      const a = arc[i - 1],
        b = arc[i];
      face(
        o,
        k,
        [
          [a[0], a[1], z],
          [b[0], b[1], z],
          [b[0], bottom + height, z],
          [a[0], bottom + height, z],
        ],
        n,
      );
    }
  }
  face(
    o,
    k,
    [
      [center - radius, bottom, front],
      [center - radius, bottom + spring, front],
      [center - radius, bottom + spring, back],
      [center - radius, bottom, back],
    ],
    [1, 0, 0],
  );
  face(
    o,
    k,
    [
      [center + radius, bottom, front],
      [center + radius, bottom + spring, front],
      [center + radius, bottom + spring, back],
      [center + radius, bottom, back],
    ],
    [-1, 0, 0],
  );
  for (let i = 1; i < arc.length; i++) {
    const a = arc[i - 1],
      b = arc[i];
    face(
      o,
      k,
      [
        [a[0], a[1], front],
        [b[0], b[1], front],
        [b[0], b[1], back],
        [a[0], a[1], back],
      ],
      [0, -1, 0],
    );
  }
  if (closed)
    face(
      o,
      'brick',
      [
        [center - radius, bottom, back + 0.05],
        [center + radius, bottom, back + 0.05],
        ...arc
          .slice()
          .reverse()
          .map(([x, y]) => [x, y, back + 0.05]),
      ],
      [0, 0, -1],
    );
}
/** How far a level may leave the surveyed line, in plan and in height, and still drop a point. */
const LOOSE = [
  [60, 5],
  [28, 3.6],
  [6, 1.2],
  [0, 0],
];
/** The points of a trench line a level draws. Its foot goes down by what the dropped ground may
 * differ, so that no far level floats. */
function stations(line, lod) {
  const [far, rise] = LOOSE[lod];
  if (!far) return line;
  const pick = (a, b) => {
    const [ax, az, ay] = line[a],
      dx = line[b][0] - ax,
      dz = line[b][1] - az,
      dy = line[b][2] - ay,
      l = Math.hypot(dx, dz) || 1;
    let worst = 1,
      at = -1;
    for (let i = a + 1; i < b; i++) {
      const x = line[i][0] - ax,
        z = line[i][1] - az,
        d = Math.max(
          Math.abs(x * dz - z * dx) / l / far,
          Math.abs(line[i][2] - ay - (dy * (x * dx + z * dz)) / l / l) / rise,
        );
      if (d > worst) {
        worst = d;
        at = i;
      }
    }
    return at < 0 ? [a] : [...pick(a, at), ...pick(at, b)];
  };
  return [...pick(0, line.length - 1), line.length - 1].map((i) => {
    const [x, z, y, low = y] = line[i];
    return [x, z, y, low - rise];
  });
}
/** Mitred offsets: positive is the side of the defenders. */
function miters(line) {
  const side = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz);
    return [-dz / l, dx / l];
  };
  return line.map((p, i) => {
    const a = side(line[Math.max(0, i - 1)], line[Math.max(1, i)]),
      b = i < line.length - 1 ? side(p, line[i + 1]) : a,
      m = [a[0] + b[0], a[1] + b[1]],
      l = Math.hypot(...m) || 1,
      n = [m[0] / l, m[1] / l],
      k = Math.min(1.8, 1 / Math.max(0.3, n[0] * a[0] + n[1] * a[1]));
    return [n[0] * k, n[1] * k];
  });
}
/** Earth parapet with a firing step inside. It stands on the ground and runs down into it. */
function parapet(o, line, lod) {
  const at = stations(line, lod),
    n = miters(at),
    h = D.parapetHeight,
    s = D.banquetteHeight,
    foot = (p) => p[3] - p[2] - 1.2,
    top = D.parapetTop,
    profile =
      lod === 0
        ? [[-1.4], [1.5, h], [5]]
        : lod === 1
          ? [[-1.4], [0, h], [top, h], [5]]
          : [[-1.4], [0, h], [top, h], [top + 0.5, s], [top + 0.5 + D.banquetteWidth, s], [5.1]],
    ring = (i) =>
      profile.map(([d, y]) => [
        at[i][0] + n[i][0] * d,
        at[i][2] + (y ?? foot(at[i])),
        at[i][1] + n[i][1] * d,
      ]);
  for (let i = 1; i < at.length; i++) {
    const a = ring(i - 1),
      b = ring(i);
    for (let j = 1; j < a.length; j++) {
      const p = [a[j - 1], b[j - 1], b[j], a[j]];
      // Outer slope, top, inner slopes: all of them look up or away from the middle of the bank.
      const up = normalFor(p[0], p[1], p[2])[1] < 0;
      face(o, 'earth', up ? p.reverse() : p);
    }
  }
  if (lod > 0)
    for (const [i, k] of [
      [0, 1],
      [at.length - 1, at.length - 2],
    ]) {
      const r = ring(i);
      face(o, 'earth', r, [at[i][0] - at[k][0], 0, at[i][1] - at[k][1]]);
    }
}
/** Frame of a segment: +x along it from a to b, +z to the right of that, so inland. */
function along(o, { a, b, floor }) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return {
    o: pose(o, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], floor, Math.atan2(-dz, dx)),
    l: Math.hypot(dx, dz),
  };
}
/** One long range: plastered walls, tiled gable roof along it, doors and windows on both sides. */
function range(out, q, lod) {
  const { o, l } = along(out, q),
    w = q.width,
    h = q.height,
    rise = w * 0.27,
    eave = lod >= 2 ? 0.7 : 0.3,
    roof = (w / 2 + eave) * (rise / (w / 2)),
    low = h + rise - roof;
  if (lod === 0) {
    for (const s of [-1, 1]) {
      face(
        o,
        'plaster',
        [
          [-l / 2, q.base - q.floor, (s * w) / 2],
          [l / 2, q.base - q.floor, (s * w) / 2],
          [l / 2, h, (s * w) / 2],
          [-l / 2, h, (s * w) / 2],
        ],
        [0, 0, s],
      );
      face(
        o,
        'roof',
        [
          [-l / 2, h, (s * w) / 2],
          [l / 2, h, (s * w) / 2],
          [l / 2, h + rise, 0],
          [-l / 2, h + rise, 0],
        ],
        [0, 1, 0],
      );
    }
    return;
  }
  if (lod === 1) box(o, 'plaster', 0, q.base - q.floor, 0, l, h + q.floor - q.base, w, false);
  else {
    box(o, 'plaster', 0, 0, 0, l, h, w, false);
    box(o, 'brick', 0, q.base - q.floor, 0, l + 0.1, 0.25 + q.floor - q.base, w + 0.1, false);
  }
  for (const s of [-1, 1]) {
    face(
      o,
      'plaster',
      [
        [(s * l) / 2, h, -w / 2],
        [(s * l) / 2, h, w / 2],
        [(s * l) / 2, h + rise, 0],
      ],
      [s, 0, 0],
    );
    face(
      o,
      'roof',
      [
        [-l / 2 - eave, low, s * (w / 2 + eave)],
        [l / 2 + eave, low, s * (w / 2 + eave)],
        [l / 2 + eave, h + rise + 0.05, 0],
        [-l / 2 - eave, h + rise + 0.05, 0],
      ],
      [0, 1, 0],
    );
  }
  if (lod < 2) return;
  const n = Math.max(2, Math.round(l / (lod === 2 ? 13 : 6.5)));
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const x = -l / 2 + ((i + 0.5) * l) / n,
        door = i % 3 === 1;
      if (lod === 2)
        face(
          o,
          'wood',
          [
            [x - 0.6, door ? 0.25 : 1.2, s * (w / 2 + 0.07)],
            [x + 0.6, door ? 0.25 : 1.2, s * (w / 2 + 0.07)],
            [x + 0.6, 2.5, s * (w / 2 + 0.07)],
            [x - 0.6, 2.5, s * (w / 2 + 0.07)],
          ],
          [0, 0, s],
        );
      else
        box(o, 'wood', x, door ? 0.25 : 1.2, s * (w / 2 + 0.01), 1.2, door ? 2.25 : 1.3, 0.12);
    }
}
function gun(o, x, y, z, lod) {
  box(o, 'wood', x, y, z, 1, 0.8, 2.4);
  tube(o, 'metal', [x, y + 1.15, z + 0.9], [x, y + 1.35, z - 2.1], 0.27, lod === 2 ? 5 : 8);
  if (lod === 3)
    for (const s of [-1, 1])
      tube(o, 'wood', [x + s * 0.55, y + 0.5, z - 0.6], [x + s * 0.75, y + 0.5, z - 0.6], 0.5, 8);
}
/** An open battery: earth floor, brick-faced parapet to the water, guns firing over it. */
function barbette(out, q, lod) {
  const { o, l } = along(out, q),
    down = q.base - q.floor,
    w = l + 6;
  if (lod > 0) box(o, 'earth', 0, down, 1, w, -down, 14, true, false);
  box(o, 'earth', 0, lod ? 0 : down, -5.2, w, lod ? 1.5 : 1.5 - down, 3.6, true, false);
  if (lod === 0) return;
  box(o, 'brick', 0, down, -7.2, w, 1.35 - down, 0.5, true, false);
  if (lod < 2) return;
  for (const s of [-1, 1]) box(o, 'earth', s * (w / 2 - 1.2), 0, 0.2, 2.4, 1.4, 7, true, false);
  for (let i = 0; i < q.guns; i++) {
    const x = ((i + 0.5) / q.guns - 0.5) * l;
    if (lod === 3) box(o, 'wood', x, 0, -0.6, 2.6, 0.18, 4.6, true, false);
    gun(o, x, 0.18, -1.6, lod);
  }
}
/** The Londres battery: a brick casemate with sixteen arched embrasures and earth on the roof. */
/** Far levels: an arched opening as a flat dark shape a little in front of a plain wall. */
function shade(o, k, { center, bottom, spring, radius, front }) {
  const top = bottom + spring;
  face(
    o,
    k,
    [
      [center - radius, bottom, front],
      [center + radius, bottom, front],
      [center + radius, top, front],
      [center, top + radius, front],
      [center - radius, top, front],
    ],
    [0, 0, -1],
  );
}
function casemate(out, q, lod) {
  const { o } = along(out, q),
    n = D.casemateBays,
    pitch = D.casematePitch,
    w = n * pitch + 2.4,
    d = D.casemateDepth,
    h = D.casemateHeight,
    sill = 1.6,
    down = q.base - q.floor;
  if (lod === 0) {
    box(o, 'brick', 0, down, 0, w, h - down, d, true, false);
    box(o, 'earth', 0, h, 0.6, w - 1.6, 1.1, d - 2.4, true, false);
    return;
  }
  if (lod === 1) {
    box(o, 'brick', 0, down, 0, w, h + 0.55 - down, d, true, false);
    box(o, 'earth', 0, h + 0.55, 0.6, w - 1.6, 1.1, d - 2.4, true, false);
    for (let i = 0; i < n; i++)
      shade(o, 'metal', {
        center: (i - (n - 1) / 2) * pitch,
        bottom: sill,
        spring: 1.7,
        radius: D.casemateArch / 2,
        front: -d / 2 - 0.08,
      });
    return;
  }
  box(o, 'brick', 0, down, 0, w, sill - down, d, true, false);
  for (let i = 0; i < n; i++)
    archWall(o, 'brick', {
      center: (i - (n - 1) / 2) * pitch,
      width: pitch,
      height: h - sill,
      bottom: sill,
      spring: 1.7,
      radius: D.casemateArch / 2,
      front: -d / 2,
      back: -d / 2 + 5,
      segments: lod === 2 ? 8 : 12,
    });
  // The chamber behind the arches is dark: one wall set at the back of the embrasures.
  face(
    o,
    'metal',
    [
      [-w / 2, sill, -d / 2 + 4.9],
      [w / 2, sill, -d / 2 + 4.9],
      [w / 2, h, -d / 2 + 4.9],
      [-w / 2, h, -d / 2 + 4.9],
    ],
    [0, 0, -1],
  );
  for (const s of [-1, 1]) box(o, 'brick', s * (w / 2 - 0.6), sill, 0, 1.2, h - sill, d, true, false);
  box(o, 'brick', 0, sill, d / 2 - 0.6, w - 2.4, h - sill, 1.2, true, false);
  box(o, 'brick', 0, h, 0, w + 0.5, 0.55, d + 0.5);
  box(o, 'earth', 0, h + 0.55, 0.6, w - 1.6, 1.1, d - 2.4, true, false);
  for (const x of [-w / 4, 0, w / 4]) {
    box(o, 'wood', x, 0.2, d / 2 + 0.02, 2, 2.6, 0.14);
  }
  tube(o, 'wood', [0, h + 1.6, 0], [0, h + 13, 0], 0.12, 6);
  for (let i = 0; i < n; i++)
    tube(
      o,
      'metal',
      [(i - (n - 1) / 2) * pitch, sill + 1.1, -d / 2 + 4],
      [(i - (n - 1) / 2) * pitch, sill + 1.2, -d / 2 + 0.6],
      0.28,
      lod === 2 ? 5 : 8,
    );
}
/** Belfry stage: four corner piers, an arched opening on each side, a cornice over it. */
function belfry(o, x, z, y, w, h, lod) {
  const p = w * 0.3,
    core = w * 0.34;
  if (lod < 2) {
    box(o, 'plaster', x, y, z, w, h, w, true, false);
    if (lod === 1) for (const s of [-1, 1]) {
      box(o, 'wood', x, y + h * 0.18, z + s * (w / 2 + 0.01), w * 0.34, h * 0.6, 0.1);
      box(o, 'wood', x + s * (w / 2 + 0.01), y + h * 0.18, z, 0.1, h * 0.6, w * 0.34);
    }
  } else {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        box(o, 'plaster', x + (sx * (w - p)) / 2, y, z + (sz * (w - p)) / 2, p, h, p, false);
    const turn = (k) => ({
      addTriangle(slot, ref, ps, _n, uv, col) {
        const c = Math.round(Math.cos((k * Math.PI) / 2)),
          s = Math.round(Math.sin((k * Math.PI) / 2)),
          t = ps.map(([a, b, d]) => [x + c * a + s * d, b, z - s * a + c * d]);
        o.addTriangle(slot, ref, t, normalFor(...t), uv, col);
      },
    });
    for (let k = 0; k < 4; k++)
      archWall(turn(k), 'plaster', {
        width: w - 2 * p + 0.02,
        height: h,
        bottom: y,
        spring: h * 0.62,
        radius: core / 2,
        front: -w / 2 + 0.12,
        back: -w / 2 + p * 0.8,
        segments: lod === 2 ? 6 : 10,
      });
  }
  box(o, 'plaster', x, y + h, z, w + 1, 0.7, w + 1);
}
/** Triangle over a bay, its sloping sides edged with a band. */
function pediment(o, x0, x1, y, rise, front, back) {
  const m = (x0 + x1) / 2;
  for (const [z, s] of [
    [front, -1],
    [back, 1],
  ])
    face(
      o,
      'plaster',
      [
        [x0, y, z],
        [x1, y, z],
        [m, y + rise, z],
      ],
      [0, 0, s],
    );
  for (const x of [x0, x1])
    face(
      o,
      'plaster',
      [
        [x, y, front],
        [x, y, back],
        [m, y + rise, back],
        [m, y + rise, front],
      ],
      [0, 1, 0],
    );
}
/** San Carlos: porch with three arches in front and two on each side, two corner towers, a taller
 * one behind the pediment, a nave between low flat aisles. The front faces -z here. */
function church(out, lod) {
  const q = P.church,
    o = pose(out, q.at, q.floor, q.heading),
    w = D.churchWidth,
    front = -4.5,
    depth = 9,
    back = front + D.churchLength,
    body = 10.6,
    t = 5.2,
    down = q.base - q.floor,
    nave = 9.4,
    zc = (front + depth + back) / 2,
    len = back - front - depth;
  box(o, 'brick', 0, down, (front + back) / 2, w + 0.6, -down, back - front + 0.6, true, false);
  // Porch: a two-storey block, open arches below, plain wall with a cornice above.
  if (lod < 2) {
    box(o, 'plaster', 0, 0, front + depth / 2, w, body, depth, true, false);
    if (lod === 1) {
      const side = (s) => ({
        addTriangle(slot, ref, ps, _n, uv, col) {
          const r = ps.map(([a, b, c]) => [s * (w / 2 + front - c), b, a]);
          o.addTriangle(slot, ref, r, normalFor(...r), uv, col);
        },
      });
      for (let i = -1; i < 2; i++)
        shade(o, 'wood', {
          center: (i * w) / 3,
          bottom: 0,
          spring: 4.2,
          radius: 1.4,
          front: front - 0.08,
        });
      for (const s of [-1, 1])
        for (const z of [-1.1, 2.6])
          shade(side(s), 'wood', {
            center: z,
            bottom: 0,
            spring: 4.2,
            radius: 1.25,
            front: front - 0.08,
          });
    }
  } else {
    const seg = lod === 2 ? 8 : 12,
      pitch = w / 3,
      wall = 1.5;
    for (let i = 0; i < 3; i++)
      archWall(o, 'plaster', {
        center: (i - 1) * pitch,
        width: pitch,
        height: body,
        spring: 4.2,
        radius: 1.4,
        front,
        back: front + wall,
        segments: seg,
      });
    const flank = (s) => ({
      addTriangle(slot, ref, ps, _n, uv, col) {
        const r = ps.map(([a, b, c]) => [s * (w / 2 + front - c), b, a]);
        o.addTriangle(slot, ref, r, normalFor(...r), uv, col);
      },
    });
    for (const s of [-1, 1])
      for (const z of [0, 1])
        archWall(flank(s), 'plaster', {
          center: front + wall + (z + 0.5) * ((depth - wall) / 2),
          width: (depth - wall) / 2,
          height: body,
          spring: 4.2,
          radius: 1.25,
          front,
          back: front + wall,
          segments: seg,
        });
    box(o, 'plaster', 0, 0, front + depth - 0.4, w - 3, body, 0.8, false);
    box(o, 'wood', 0, 0, front + depth - 0.82, 2.6, 4.4, 0.12);
    face(
      o,
      'plaster',
      [
        [-w / 2, 6.6, front],
        [w / 2, 6.6, front],
        [w / 2, 6.6, front + depth],
        [-w / 2, 6.6, front + depth],
      ],
      [0, -1, 0],
    );
    for (const s of [-1, 1])
      for (const z of [0, 1])
        box(
          o,
          'wood',
          s * (w / 2 + 0.01),
          7.3,
          front + 1.5 + (z + 0.5) * 3.75,
          0.1,
          1.9,
          1.3,
        );
    if (lod >= 2) {
      for (const x of [-w / 2 + 0.45, -pitch / 2, pitch / 2, w / 2 - 0.45])
        box(o, 'plaster', x, 0, front - 0.12, 0.7, body - 1.1, 0.4);
      box(o, 'plaster', 0, 6.05, front - 0.06, w + 0.24, 0.35, 0.3);
    }
  }
  box(o, 'plaster', 0, body - 1.1, front + depth / 2, w + 0.5, 0.35, depth + 0.5, lod > 0);
  box(o, 'plaster', 0, body, front + depth / 2, w + 1, 0.55, depth + 1);
  const y = body + 0.55;
  pediment(o, -w / 2 + t, w / 2 - t, y, 1.7, front, front + 2.2);
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - t / 2),
      z = front + t / 2;
    box(o, 'plaster', x, y, z, t, 1.5, t, false);
    belfry(o, x, z, y + 1.5, t - 0.5, 6, lod);
    pyramid(o, 'roof', x, z, t + 0.2, t + 0.2, y + 8.2, D.churchSideTower - y - 8.2);
  }
  const ct = D.churchCentralTowerWidth,
    cz = front + depth - ct / 2;
  box(o, 'plaster', 0, y, cz, ct + 0.4, 7.4, ct + 0.4, false);
  box(o, 'plaster', 0, y + 7.4, cz, ct + 1, 0.5, ct + 1);
  belfry(o, 0, cz, y + 7.9, ct, 5.6, lod);
  pyramid(o, 'roof', 0, cz, ct + 0.7, ct + 0.7, y + 14.2, D.churchCentralTower - y - 14.2);
  if (lod >= 2)
    for (const [x, z, h] of [
      [0, cz, D.churchCentralTower],
      [-(w - t) / 2, front + t / 2, D.churchSideTower],
      [(w - t) / 2, front + t / 2, D.churchSideTower],
    ]) {
      box(o, 'metal', x, h - 0.2, z, 0.14, 1.8, 0.14);
      box(o, 'metal', x, h + 0.75, z, 0.95, 0.14, 0.14);
    }
  // Nave with a tiled gable roof between aisles with flat roofs.
  box(o, 'plaster', 0, 0, zc, nave, 8.4, len, false);
  gable(o, 0, zc, nave + 1, len + 0.4, 8.4, 2.9);
  for (const s of [-1, 1]) {
    const aw = (w - nave) / 2;
    if (lod < 2) box(o, 'plaster', s * (nave / 2 + aw / 2), 0, zc, aw, 5, len, true, false);
    else {
      const n = 9,
        x = s * (w / 2 - 0.35);
      for (let i = 0; i <= n; i++)
        box(o, 'plaster', x, 0, zc - len / 2 + 0.5 + (i * (len - 1)) / n, 0.7, 4.3, 0.7, false);
      box(o, 'plaster', s * (nave / 2 + aw / 2), 4.3, zc, aw + 0.3, 0.7, len + 0.3);
      for (let i = 0; i < 4; i++) {
        const z = zc - len / 2 + ((i + 0.5) * len) / 4;
        box(o, 'wood', s * (nave / 2 + 0.01), 5.9, z, 0.12, 1.7, 1.5);
        box(o, 'wood', s * (nave / 2 + 0.01), 0.1, z, 0.12, 2.8, 1.5);
      }
    }
  }
}
/** Lookout on four posts with a railed floor and a thatched cap. */
function lookout(out, q, lod, h) {
  const o = pose(out, q.at, q.floor, 0),
    s = 2.1,
    down = q.base - q.floor;
  if (lod === 0) return;
  if (lod === 1) {
    // Four thin posts would not show: one narrow shaft holds the platform.
    box(o, 'wood', 0, down, 0, 2.2, h - 3.1 - down, 2.2, false);
    pyramid(o, 'wood', 0, 0, 6.2, 6.2, h - 3.1, 5);
    return;
  }
  for (const x of [-s, s])
    for (const z of [-s, s]) box(o, 'wood', x, down, z, 0.32, h - down, 0.32, false);
  box(o, 'wood', 0, h - 3.1, 0, 5.6, 0.25, 5.6);
  pyramid(o, 'wood', 0, 0, 6.6, 6.6, h, 2.1);
  if (lod < 2) return;
  for (const k of [-1, 1]) {
    box(o, 'wood', 0, h - 1.9, k * 2.65, 5.4, 0.12, 0.12);
    box(o, 'wood', k * 2.65, h - 1.9, 0, 0.12, 0.12, 5.4);
    for (let j = 0; j < 2; j++) {
      const a = (j * (h - 3.4)) / 2,
        b = ((j + 1) * (h - 3.4)) / 2;
      tube(o, 'wood', [-s, a, k * s], [s, b, k * s], 0.1, 4);
      tube(o, 'wood', [k * s, a, s], [k * s, b, -s], 0.1, 4);
    }
  }
  for (const x of [-0.35, 0.35])
    tube(o, 'wood', [x, 0, s + 1.6], [x, h - 2.9, s + 0.3], 0.07, 4);
}
/** Paso Pucu: four thick earth traverses round a yard of thatched huts with a tall lookout. */
function headquarters(out, lod) {
  const q = P.headquarters,
    o = pose(out, q.at, q.floor, 0),
    [l, w, h] = D.headquartersTraverse,
    down = q.base - q.floor;
  for (const s of [-1, 1])
    for (const turn of [false, true]) {
      const lx = turn ? w : l,
        lz = turn ? l : w,
        x = turn ? s * 26 : 0,
        z = turn ? 0 : s * 26;
      if (lod === 0) box(o, 'earth', x, down, z, lx, h - down, lz, true, false);
      else {
        const k = 2.6,
          ring = (g, y) => [
            [x - lx / 2 + g, y, z - lz / 2 + g],
            [x + lx / 2 - g, y, z - lz / 2 + g],
            [x + lx / 2 - g, y, z + lz / 2 - g],
            [x - lx / 2 + g, y, z + lz / 2 - g],
          ],
          a = ring(0, down),
          b = ring(k, h);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4,
            m = [a[i], a[j], b[j], b[i]];
          face(o, 'earth', m, [a[i][0] + a[j][0] - 2 * x, 0, a[i][2] + a[j][2] - 2 * z]);
        }
        face(o, 'earth', b, [0, 1, 0]);
      }
    }
  if (lod === 0) return;
  for (const [x, z] of [
    [-12, -10],
    [2, -11],
    [-11, 6],
    [3, 9],
    [14, 9],
  ]) {
    box(o, 'wood', x, down, z, 8, 2.8 - down, 5.4, false);
    gable(o, x, z, 9, 6.4, 2.8, 2.2, 'wood');
  }
  lookout(out, { at: [q.at[0] + 14, q.at[1] - 2], floor: q.floor, base: q.base }, lod, D.headquartersTowerHeight);
}
/** The boom: three strands from the brick windlass house to the far bank. */
function boom(out, lod) {
  const q = P.chainHouse,
    o = pose(out, q.at, q.floor, 0),
    line = P.chain;
  if (lod > 0) {
    box(o, 'brick', 0, q.base - q.floor, 0, 8, 3.4 + q.floor - q.base, 9, false);
    gable(o, 0, 0, 8.8, 9.8, 3.4, 2.1);
  }
  if (lod < 2) return;
  for (const s of [-0.7, 0, 0.7])
    for (let i = 1; i < line.length; i++)
      tube(
        out,
        'metal',
        [line[i - 1][0] + s, line[i - 1][2], line[i - 1][1]],
        [line[i][0] + s, line[i][2], line[i][1]],
        0.14,
        4,
      );
}
export function buildHumaita(o, _frame, lod = 3) {
  for (const l of P.lines) parapet(o, l.points, lod);
  for (const q of P.ranges) if (lod > 0 || Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) > 78) range(o, q, lod);
  for (const q of P.batteries) (q.kind === 'casemate' ? casemate : barbette)(o, q, lod);
  if (lod > 0)
    for (const q of P.outworks)
      barbette(o, { ...q, a: [q.at[0] - 12, q.at[1]], b: [q.at[0] + 12, q.at[1]], guns: 3 }, lod);
  for (const q of P.watchtowers) lookout(o, q, lod, D.watchtowerHeight);
  church(o, lod);
  headquarters(o, lod);
  boom(o, lod);
}
const repair = { ground: ['earth'], grade: -14 };
export const humaitaSkyline = outward((o) => buildHumaita(o, null, 0), {
    ...repair,
    maxTriangles: 1000,
  }),
  humaitaDistrict = outward((o) => buildHumaita(o, null, 1), { ...repair, maxTriangles: 4000 }),
  humaitaStreet = outward((o) => buildHumaita(o, null, 2), { ...repair, maxTriangles: 16000 }),
  humaitaCloseup = outward((o) => buildHumaita(o, null, 3), repair);
const root = 'content/worldgen/source/places/6e/6en/fortress_of_humaita',
  londres = P.batteries.find((q) => q.id === 'londres'),
  mid = [(londres.a[0] + londres.b[0]) / 2, (londres.a[1] + londres.b[1]) / 2],
  core = [-700, 2, 350],
  coreFrom = [-1900, 900, -1900];
export const humaitaModel = {
  id: 'fortress_of_humaita',
  key: 'fortress_of_humaita',
  cell: '6e/6en',
  title: 'Fortress of Humaita, Paraguay (1867)',
  wikidataId: 'Q5404163',
  category: 'palace-castle-fort',
  recipe: 'humaita-model.mjs',
  progressLedger: 'qualla-002.PROGRESS.md',
  surfaces,
  build: outward(buildHumaita, repair),
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'historical-proposal',
  orientationPolicy: 'approximate-visualization',
  groundContactBasis: P.sectionBasis,
  brief: P.geometryBasis,
  appearance: {
    kind: 'historical',
    representedDate: '1867-09-05',
    validFrom: '1867-03-01',
    validUntil: '1868-02-18',
    currentWorldEligible: false,
  },
  camera: coreFrom,
  lookAt: core,
  mediumFiContext: {
    scale: 45,
    groundY: -3,
    far: 40000,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
    water: { path: 'native-water.json' },
  },
  embeddedCanonicalGraphs: [
    'earth_rammed',
    'brick',
    'plaster_lime',
    'tile_ceramic',
    'wood_weatherboard',
    'metal_painted',
  ],
  qaCameras: [
    { name: 'whole-system-from-the-south', position: [-1500, 9000, 19500], lookAt: [-3600, 0, 5200] },
    { name: 'riverfront-and-camp-from-over-the-river', position: coreFrom, lookAt: core },
    {
      name: 'londres-casemate-from-the-river',
      position: [mid[0] + 25, 9, mid[1] - 118],
      lookAt: [mid[0] + 2, 6, mid[1]],
    },
    { name: 'san-carlos-front-and-north-side', position: [-46, 13, -24], lookAt: [6, 11, 0] },
    { name: 'cadena-battery-and-chain', position: [-585, 26, -150], lookAt: [-690, -1, 20] },
    { name: 'trench-line-at-the-south-east', position: [640, 9, 960], lookAt: [712, -1, 985] },
    { name: 'paso-pucu-headquarters', position: [-2300, 34, 8010], lookAt: [-2361, 6, 7938] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `fortress-core-${reviewLod}`,
    position: coreFrom,
    lookAt: core,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/humaita-model.mjs`,
    level: 'skyline',
    export: 'humaitaSkyline',
    errorMeters: 12,
    surfaces,
    authoredLevels: {
      district: { export: 'humaitaDistrict', errorMeters: 5, surfaces },
      street: { export: 'humaitaStreet', errorMeters: 1, surfaces },
      closeup: { export: 'humaitaCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [...Object.values(P.registration), P.sectionBasis, ...P.limits],
  sourceLicense:
    'Original authored geometry under repository license. Plans and views used are in the public domain (Jourdan 1871, Brazilian second corps 1868, Thompson 1869, Agostini 1867, photographs of 1868); photographs of the ruin are CC BY-SA; map data from OpenStreetMap (ODbL). No photograph is baked into the model.',
};
