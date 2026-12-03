import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  eaves: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  relief: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.98 },
};

const palette = {
  ochre: rgb('b68b50'),
  gray: rgb('676c67'),
  red: rgb('864b3f'),
  bronze: rgb('877754'),
  shaded: rgb('52443b'),
  underside: rgb('5d6154'),
  pale: rgb('aaa99c'),
  trim: rgb('b7b3a2'),
  wall: rgb('8b6960'),
  plaster: rgb('b2a79b'),
  green: rgb('68756b'),
  blue: rgb('536a6c'),
};
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const at =
  ({ center, along }) =>
  (u, y, v) => [
    center[0] + u * along[0] - v * along[1],
    y,
    center[1] + u * along[1] + v * along[0],
  ];
const rectangle = (p, a, b, u = 0, v = 0) =>
  [
    [-a, -b],
    [-a, b],
    [a, b],
    [a, -b],
  ].map(([x, z]) => xz(p(u + x, 0, v + z)));

function roof(out, p, width, depth, eave, rise, color, level, gable = false, exposed = false) {
  const w = width / 2,
    d = depth / 2;
  const curve =
    level === 0
      ? [
          [1, 1, 0],
          [gable ? 0.76 : 0.64, 0, 1],
        ]
      : [
          [1, 1, 0],
          [0.92, 0.72, 0.14],
          [0.85, 0.43, 0.39],
          [gable ? 0.79 : 0.7, 0.2, 0.73],
          [gable ? 0.79 : 0.62, 0, 1],
        ];
  const segs = exposed ? [1, 2, 5, 7][level] : 1;
  const ring = ([a, b, h]) => {
    const corners = [
      [-a, -b],
      [-a, b],
      [a, b],
      [a, -b],
    ];
    return corners.flatMap(([x, z], i) =>
      Array.from({ length: segs }, (_, j) => {
        const next = corners[(i + 1) % 4],
          t = j / segs;
        const u = mix(x, next[0], t),
          v = mix(z, next[1], t);
        const corner = b === 0 || segs === 1 ? 0 : (((u / a) * v) / b) ** 2;
        return p(u * w, eave + h * rise + corner * rise * 0.16 * (1 - h), v * d);
      }),
    );
  };
  const loops = curve.map(ring);
  for (let j = 1; j < loops.length; j++) {
    const outer = loops[j - 1],
      inner = loops[j];
    for (let i = 0; i < outer.length; i++) {
      const k = (i + 1) % outer.length;
      tri(out, 'roof', outer[i], outer[k], inner[k], color);
      if (inner[i][0] !== inner[k][0] || inner[i][2] !== inner[k][2])
        tri(out, 'roof', outer[i], inner[k], inner[i], color);
    }
  }
  if (!exposed || level === 0) return;
  const soffit = loops[0];
  const [cx, , cz] = p(0, eave, 0);
  const underside = ([x, , z]) => [mix(cx, x, 0.68), eave - 0.48, mix(cz, z, 0.68)];
  for (const [i, point] of soffit.entries()) {
    const next = soffit[(i + 1) % soffit.length];
    beam(out, 'roof', point, next, 0.12, 0.16, color);
    quad4(out, 'eaves', next, point, underside(point), underside(next), palette.underside);
  }
  beam(
    out,
    'roof',
    p(-w * 0.79, eave + rise + 0.15, 0),
    p(w * 0.79, eave + rise + 0.15, 0),
    0.24,
    0.15,
    color,
  );
  for (const side of [-1, 1]) {
    const tip = p(w * 0.79 * side, eave + rise + 0.38, 0);
    lathe(
      out,
      'roof',
      xz(tip),
      [
        [tip[1] - 0.34, 0.21, 0.23],
        [tip[1], 0.14, 0.18],
        [tip[1] + 0.22, 0.08, 0.1],
      ],
      6,
      color,
    );
  }
  if (level >= 2) {
    for (const v of [-1, 1]) {
      const count = level === 2 ? 17 : 25;
      for (let i = 1; i < count; i++) {
        const u = ((2 * i) / count - 1) * w;
        const lift = (u / w) ** 2 * rise * 0.16;
        const a = p(u * 0.98, eave + lift - 0.18, v * d * 0.976),
          b = p(u * 0.7, eave - 0.54, v * d * 0.7);
        beam(out, 'eaves', a, b, 0.12, 0.13, i % 4 === 0 ? palette.blue : palette.underside);
      }
    }
  }
}

function panel(out, f, width, y, height, count, level, stone = false) {
  const body = stone ? 'relief' : 'wood',
    pale = stone ? palette.trim : palette.red;
  const bay = width / count,
    radius = stone ? 0.34 : 0.23;
  for (let i = 0; i <= count; i++) {
    const u = i * bay,
      center = xz(f.P(u, y));
    const profile =
      level === 3 || (level === 2 && stone)
        ? [
            [y, 0.46, 0.46],
            [y + 0.16, 0.46, 0.46],
            [y + 0.28, radius, radius],
            [y + height - 0.39, radius * 0.84, radius * 0.84],
            [y + height - 0.2, 0.36, 0.36],
            [y + height, 0.47, 0.47],
          ]
        : [
            [y, radius, radius],
            [y + height, radius, radius],
          ];
    lathe(out, body, center, profile, level === 3 ? 8 : 5, pale);
    if (stone && level >= 2)
      for (let j = 0; j < 9; j++) {
        const x = u + (j % 2 === 0 ? 0.11 : -0.11),
          h = y + 0.43 + (j * (height - 0.82)) / 9;
        const a = f.P(x - 0.15, h, 0.305),
          b = f.P(x + 0.18, h + 0.36, 0.31);
        beam(out, 'relief', a, b, 0.052, 0.065, palette.pale);
      }
    if (i === count || level < 2) continue;
    fbox(
      out,
      'eaves',
      f,
      u + 0.12,
      u + bay - 0.12,
      y + height - 0.63,
      y + height - 0.26,
      -0.1,
      0.12,
      i % 3 === 0 ? palette.blue : palette.green,
    );
  }
  fbox(
    out,
    'wood',
    f,
    -0.35,
    width + 0.35,
    y + height - 0.15,
    y + height + 0.24,
    -0.26,
    0.25,
    palette.shaded,
  );
}

function hall(out, mesh, b, level) {
  const p = at(b),
    w = b.width,
    d = b.depth,
    y = b.grade;
  const podium = rectangle(p, w * 0.505, d * 0.52);
  extrude(mesh, 'stone', podium, y - 1.6, y + 2.48, palette.pale);
  extrude(mesh, 'wood', rectangle(p, w * 0.4, d * 0.338, 0, -0.6), y + 2.47, y + 10.2, palette.red);
  extrude(
    mesh,
    'eaves',
    rectangle(p, w * 0.407, d * 0.339, 0, -0.64),
    y + 9.27,
    y + 16.1,
    palette.underside,
  );
  roof(out, p, w * 1.055, d * 1.095, y + 9.15, 5.22, palette.ochre, level, true, true);
  roof(out, p, w * 0.913, d * 0.79, y + 15.94, b.height - 15.94, palette.ochre, level, true, true);
  const front = wallFace(xz(p(-w * 0.48, 0, d * 0.475)), xz(p(w * 0.48, 0, d * 0.475)));
  if (level >= 1) {
    panel(out, front, front.length, y + 2.48, 6.22, 9, level, true);
    const bays = 9;
    for (let i = 0; i < bays; i++) {
      const x = ((i + 0.5 - bays * 0.5) * w * 0.8) / bays;
      const f = wallFace(xz(p(x - 1.49, 0, d * 0.338 - 0.6)), xz(p(x + 1.49, 0, d * 0.338 - 0.6)));
      fbox(out, 'wood', f, 0, f.length, y + 2.5, y + 6.57, 0, 0.045, palette.shaded);
      if (level >= 2)
        for (const u of [0.54, 1.48, 2.41])
          fbox(out, 'eaves', f, u - 0.045, u + 0.045, y + 2.5, y + 6.41, 0.045, 0.12, palette.red);
    }
  }
  const steps = [1, 5, 10, 10][level];
  for (let i = 0; i < steps; i++) {
    const a = (2.48 * (i + 1)) / steps,
      v = d * 0.52 + (steps === 1 ? 2.75 : 5.5 * (1 - i / steps));
    for (const u of [-8.3, 8.3])
      extrude(
        mesh,
        'stone',
        rectangle(p, 3.5, 0.45 + 2.75 / steps, u, v),
        y - 1,
        y + a,
        palette.pale,
      );
  }
  if (level < 2) return;
  for (const sign of [-1, 1]) {
    const f = wallFace(xz(p(sign * 12.4, 0, d * 0.523)), xz(p(sign * 25.85, 0, d * 0.523)));
    for (let i = 0; i < 9; i++) {
      const u = (i * f.length) / 8;
      fbox(out, 'relief', f, u - 0.15, u + 0.15, y + 2.45, y + 3.58, -0.04, 0.28, palette.trim);
    }
    fbox(out, 'stone', f, 0, f.length, y + 3.27, y + 3.49, 0.025, 0.27, palette.trim);
    for (const u of [-11.87, -4.73, 4.73, 11.87].filter((u) => Math.sign(u) === sign))
      beam(
        out,
        'stone',
        p(u, y + 3.43, d * 0.51),
        p(u, y + 1.18, d * 0.54 + 5.5),
        0.24,
        0.24,
        palette.pale,
      );
  }
  const plaque = wallFace(xz(p(-1.22, 0, d * 0.344 - 0.64)), xz(p(1.22, 0, d * 0.344 - 0.64)));
  fbox(out, 'eaves', plaque, 0, plaque.length, y + 13.12, y + 15.15, -0.065, 0.15, palette.bronze);
  fbox(
    out,
    'eaves',
    plaque,
    0.13,
    plaque.length - 0.13,
    y + 13.26,
    y + 15.01,
    0.15,
    0.203,
    palette.blue,
  );
}

function wings(out, mesh, b, level) {
  extrude(mesh, 'wood', b.ring, b.grade - 1.1, b.grade + 3.92, palette.red);
  const axis = site.buildings.find((row) => row.id === site.hallId).along;
  const east = b.kind === 'eastWing';
  const parts = east
    ? [
        [[61.68, 10.32], 151.3, 10.61],
        [[58.75, -70.11], 10.4, 20.59],
        [[51.42, 90.49], 9.1, 26.1],
      ]
    : [
        [[-7.9, 8.87], 150.8, 10.41],
        [[0.34, -71.51], 10.38, 21.05],
        [[-3.02, 88.71], 9.05, 24.63],
      ];
  for (const [center, width, depth] of parts) {
    const along = width > depth ? [-axis[1], axis[0]] : axis;
    const [w, d] = width > depth ? [width, depth] : [depth, width];
    roof(
      out,
      at({ center, along }),
      w + 0.67,
      d + 0.76,
      b.grade + 3.8,
      b.height - 3.8,
      palette.gray,
      level,
      true,
    );
  }
}

function pavilion(out, mesh, b, level) {
  const p = at(b),
    y = b.grade,
    w = b.width,
    d = b.depth;
  const gate = b.kind === 'gate',
    stele = b.kind === 'stele' || b.kind === 'pavilion';
  const eave = y + b.height * (gate ? 0.62 : 0.57),
    top = y + b.height;
  if (level === 0 && b.kind !== 'library' && b.kind !== 'pavilion') {
    extrude(mesh, 'wood', rectangle(p, w * 0.47, d * 0.45), y - 1.17, eave, palette.red);
    roof(out, p, w * 1.1, d * 1.14, eave, top - eave, palette[b.roof], level);
    return;
  }
  if (gate) {
    for (const direction of [-1, 1])
      extrude(
        mesh,
        'wood',
        rectangle(p, w * 0.155, d * 0.435, direction * w * 0.31),
        y - 0.86,
        eave,
        palette.red,
      );
    extrude(
      mesh,
      'eaves',
      rectangle(p, w * 0.47, d * 0.46),
      eave - 0.83,
      eave + 0.12,
      palette.underside,
    );
  } else if (stele) {
    extrude(mesh, 'stone', b.ring, y - 1.03, y + 0.69, palette.pale);
    extrude(mesh, 'wood', rectangle(p, w * 0.369, d * 0.378), y + 0.69, eave, palette.shaded);
  } else {
    extrude(mesh, 'wood', b.ring, y - 1.22, eave, palette.red);
    if (level >= 1) extrude(mesh, 'stone', b.ring, y - 0.97, y + 0.5, palette.pale);
  }
  const double = b.kind === 'library' || b.kind === 'tower' || b.kind === 'pavilion';
  if (double) {
    const split = top - b.height * 0.29;
    extrude(
      mesh,
      'wood',
      rectangle(p, w * 0.339, d * 0.329),
      eave - 0.1,
      split + 0.08,
      palette.shaded,
    );
    roof(out, p, w * 1.13, d * 1.14, eave, split - eave + 0.54, palette[b.roof], level, true);
    roof(
      out,
      p,
      w * 0.8,
      d * 0.79,
      split,
      top - split,
      palette[b.roof],
      level,
      true,
      b.kind === 'library',
    );
  } else
    roof(
      out,
      p,
      w * 1.1,
      d * 1.14,
      eave,
      top - eave,
      palette[b.roof],
      level === 1 && stele ? 0 : level,
      true,
      b.id === 343721337,
    );
  if (level < 2 || !['gate', 'library', 'pavilion', 'shrine', 'stele'].includes(b.kind)) return;
  const f = wallFace(xz(p(-w * 0.432, 0, d * 0.44)), xz(p(w * 0.432, 0, d * 0.44)));
  panel(
    out,
    f,
    f.length,
    y + 0.62,
    eave - y - 0.85,
    b.kind === 'library' ? 5 : gate ? 4 : 2,
    level,
  );
}

function walls(out, level) {
  for (const w of site.walls)
    for (const [i, a] of w.path.slice(0, -1).entries()) {
      const b = w.path[i + 1],
        f = wallFace(a.slice(0, 2), b.slice(0, 2));
      if (f.length < 0.15) continue;
      const bottom = Math.min(a[2], b[2]) - 1.18,
        h0 = a[2] + 3.22,
        h1 = b[2] + 3.22,
        l = f.length;
      quad4(
        out,
        'wall',
        f.P(0, bottom, 0.47),
        f.P(l, bottom, 0.47),
        f.P(l, h1, 0.47),
        f.P(0, h0, 0.47),
        palette.wall,
      );
      quad4(
        out,
        'wall',
        f.P(l, bottom, -0.47),
        f.P(0, bottom, -0.47),
        f.P(0, h0, -0.47),
        f.P(l, h1, -0.47),
        palette.wall,
      );
      if (level === 0) {
        quad4(
          out,
          'roof',
          f.P(0, h0, 0.59),
          f.P(l, h1, 0.59),
          f.P(l, h1, -0.59),
          f.P(0, h0, -0.59),
          palette.gray,
        );
        continue;
      }
      quad4(
        out,
        'roof',
        f.P(0, h0, 0.59),
        f.P(l, h1, 0.59),
        f.P(l, h1 + 0.27, 0),
        f.P(0, h0 + 0.27, 0),
        palette.gray,
      );
      quad4(
        out,
        'roof',
        f.P(l, h1, -0.59),
        f.P(0, h0, -0.59),
        f.P(0, h0 + 0.27, 0),
        f.P(l, h1 + 0.27, 0),
        palette.gray,
      );
      if (level >= 2)
        for (const [u, y] of [
          [0, h0],
          [l, h1],
        ])
          fbox(out, 'wall', f, u - 0.22, u + 0.22, y - 3.48, y, -0.53, 0.53, palette.plaster);
    }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const b of site.buildings) {
    if (b.kind === 'hall') hall(out, mesh, b, level);
    else if (b.kind === 'eastWing' || b.kind === 'westWing') wings(out, mesh, b, level);
    else pavilion(out, mesh, b, level);
  }
  walls(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
