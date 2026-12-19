import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  terracotta: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  roofing: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
};

const rubble = rgb('9a9586'),
  pale = rgb('aaa290'),
  shadow = rgb('7f7c6c'),
  tile = rgb('956b58'),
  wood = rgb('7a604b');
const wet = rgb('878779'),
  oldBrick = rgb('9f7f69'),
  gold = rgb('a9a18a');
const tint = [rubble, pale, shadow, wet];

function cutCourse(out, mesh, row, level, height, material = 'rubble') {
  const { ring, foot, grade, id } = row;
  const r =
    level === 0 && ring.length > 16 && id !== 928642880 ? ring.filter((_, i) => i % 3 === 0) : ring;
  const boundary = outwardRing(r);
  const top = (p) =>
    grade +
    height +
    (Math.sin(p[0] * 0.77 + p[1] * 1.23 + (id % 71)) * 0.52 +
      0.33 * Math.cos(p[1] * 0.64 + p[0] * 0.36)) *
      Math.min(height * 0.31, 0.39);
  for (const [i, a] of boundary.entries()) {
    const b = boundary[(i + 1) % boundary.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.03) continue;
    quad4(
      out,
      material,
      [a[0], foot, a[1]],
      [b[0], foot, b[1]],
      [b[0], top(b), b[1]],
      [a[0], top(a), a[1]],
      material === 'rubble' ? tint[(i + id) % 4] : oldBrick,
    );
  }
  if (!mesh.addCap('paving', 'palette:#ffffff', boundary, [], top, [0, 1, 0], (q) => q, pale)) {
    extrude(mesh, material, boundary, foot, grade + height - 0.17, shadow, {
      topSlot: 'paving',
      topColor: pale,
    });
  }
}

function arcade(out, row, level) {
  const f = wallFace(row.ring[0], row.ring[3]),
    w = f.length,
    base = row.grade + 0.1;
  const active = [0.075 * w, 0.486 * w],
    thick = 0.83;
  fbox(out, 'rubble', f, 0, active[0], row.foot, base + 0.89, -thick, 0.04, rubble);
  fbox(out, 'rubble', f, active[1], w, row.foot, base + 0.67, -thick, 0.04, shadow);
  const bays = 4,
    step = (active[1] - active[0]) / bays;
  for (let i = 0; i <= bays; i++) {
    const x = active[0] + i * step,
      half = i === 0 || i === bays ? 0.6 : 0.41;
    fbox(
      out,
      'rubble',
      f,
      x - half,
      x + half,
      row.foot,
      base + 4.85 - 0.29 * (i === bays),
      -thick,
      0.05,
      rubble,
    );
    if (i === bays) continue;
    const mid = x + step * 0.5,
      r = step * 0.5 - 0.49,
      spring = base + 2.52;
    const arch = roundArch(r, [4, 6, 8, 10][level]);
    for (let j = 0; j < arch.length - 1; j++) {
      const [a, y] = arch[j],
        [b, z] = arch[j + 1];
      const top = Math.max(
        spring + r + 0.21,
        base + 4.99 - 0.09 * i + 0.14 * Math.cos(i * 2.7 + j * 0.84),
      );
      quad4(
        out,
        'rubble',
        f.P(mid + a, spring + y),
        f.P(mid + b, spring + z),
        f.P(mid + b, top),
        f.P(mid + a, top),
        rubble,
      );
      quad4(
        out,
        'rubble',
        f.P(mid + b, spring + z, -thick),
        f.P(mid + a, spring + y, -thick),
        f.P(mid + a, top, -thick),
        f.P(mid + b, top, -thick),
        shadow,
      );
      quad4(
        out,
        'trim',
        f.P(mid + b, spring + z),
        f.P(mid + a, spring + y),
        f.P(mid + a, spring + y, -thick),
        f.P(mid + b, spring + z, -thick),
        pale,
      );
      quad4(
        out,
        'paving',
        f.P(mid + a, top, -thick),
        f.P(mid + b, top, -thick),
        f.P(mid + b, top),
        f.P(mid + a, top),
        gold,
      );
    }
    if (level >= 2)
      fbox(out, 'trim', f, x - 0.29, x + 0.29, base + 2.18, base + 2.48, -0.14, 0.18, pale);
  }
}

function shelter(out, row, level) {
  const f = wallFace(row.ring[0], row.ring[1]),
    w = f.length,
    base = row.grade;
  const far = -3.73;
  const [x, , z] = f.P(0, 0, far * 0.5),
    [X, , Z] = f.P(w, 0, far * 0.5);
  gableRoof(out, 'roofing', [x, z], [X, Z], Math.abs(far), base + 2.42, base + 3.22, tile, {
    overhang: 0.145,
  });
  for (let i = 0; i <= [4, 6, 8, 8][level]; i++) {
    const u = (w * i) / [4, 6, 8, 8][level];
    for (const d of [-0.19, far + 0.17])
      fbox(
        out,
        'timber',
        f,
        u - 0.08,
        u + 0.08,
        base - 0.29,
        base + 2.46,
        d - 0.104,
        d + 0.104,
        wood,
      );
  }
  if (level >= 2) {
    const u = w * 0.5;
    beam(
      out,
      'timber',
      f.P(u, base + 2.19, -0.18),
      f.P(u, base + 2.19, far + 0.16),
      0.18,
      0.18,
      wood,
    );
  }
}

function boundary(out, { path }) {
  for (const [i, a] of path.slice(0, -1).entries()) {
    const b = path[i + 1],
      f = wallFace(a.slice(0, 2), b.slice(0, 2)),
      w = f.length;
    if (w < 0.22) continue;
    const p = (u, y, d) => f.P(u, y, d),
      high = a[2] + 1.38,
      top = b[2] + 1.38;
    quad4(
      out,
      'rubble',
      p(0, a[2] - 0.33, 0.23),
      p(w, b[2] - 0.33, 0.23),
      p(w, top, 0.21),
      p(0, high, 0.21),
      rubble,
    );
    quad4(
      out,
      'rubble',
      p(w, b[2] - 0.33, -0.23),
      p(0, a[2] - 0.33, -0.23),
      p(0, high, -0.21),
      p(w, top, -0.21),
      shadow,
    );
    quad4(
      out,
      'paving',
      p(0, high, 0.21),
      p(w, top, 0.21),
      p(w, top, -0.21),
      p(0, high, -0.21),
      pale,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const row of site.ruins) {
    switch (row.kind) {
      case 'arcade':
        arcade(out, row, level);
        break;
      case 'shelter':
        shelter(out, row, level);
        break;
      case 'tower':
        cutCourse(out, mesh, row, level, 7.72);
        break;
      case 'pancras':
        cutCourse(out, mesh, row, level, 1.9, 'terracotta');
        break;
      case 'wall':
        cutCourse(out, mesh, row, level, row.id === 928642895 ? 1.16 : 0.81);
        break;
      case 'pier':
        if (level > 0 || row.id % 3 !== 0)
          cutCourse(out, mesh, row, level, 0.48 + 0.085 * (row.id % 4));
        break;
    }
  }
  for (const w of site.walls) boundary(out, w);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
