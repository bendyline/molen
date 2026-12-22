import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.97 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.56 },
};

const { center, axis, cross, grade } = site;
const stone = rgb('a7987d'),
  pale = rgb('b7a98c'),
  darkStone = rgb('83745d');
const putty = rgb('ae9c7f'),
  shadow = rgb('4c4b44'),
  wood = rgb('584a3e');
const clay = rgb('a47e61'),
  courtRed = rgb('ab826a'),
  metal = rgb('6a6757');
const h = (y) => grade + y;
const xy = (u, v) => center.map((q, i) => q + u * axis[i] + v * cross[i]);
const rect = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map((p) => xy(...p));
function faces(ring) {
  return ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
}

const courtRing = outwardRing(site.court);
const courtFaces = faces(courtRing);
const galleryRing = courtRing.map((a, i) => {
  const [x, z] = courtFaces[i].normal;
  const [u, v] = courtFaces[(i + courtRing.length - 1) % courtRing.length].normal;
  const factor = 2.65 / (1 + x * u + z * v);
  return [a[0] + (x + u) * factor, a[1] + (z + v) * factor];
});

function roof(out, [a, b, c, d], eave, rise, turn = false) {
  const x = (a + b) / 2,
    z = (c + d) / 2;
  gableRoof(
    out,
    'roof',
    turn ? xy(x, c) : xy(a, z),
    turn ? xy(x, d) : xy(b, z),
    turn ? b - a : d - c,
    h(eave),
    h(eave + rise),
    clay,
    { overhang: 0.09, endSlot: 'wall', endColor: stone },
  );
}

function crown(out, f, y, spacing, level) {
  const total = f.length,
    n = Math.max(2, Math.round(total / spacing));
  fbox(out, 'trim', f, 0, total, y - 0.32, y + 0.07, -0.36, 0.2, pale);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * total) / n,
      half = (total / n) * 0.3;
    if (level === 0) {
      const a = x - half,
        b = x + half;
      quad4(out, 'wall', f.P(a, y), f.P(b, y), f.P(b, y + 1.16), f.P(a, y + 1.16), stone);
      quad4(
        out,
        'wall',
        f.P(b, y, -0.3),
        f.P(a, y, -0.3),
        f.P(a, y + 1.16, -0.3),
        f.P(b, y + 1.16, -0.3),
        stone,
      );
      quad4(
        out,
        'trim',
        f.P(a, y + 1.16),
        f.P(b, y + 1.16),
        f.P(b, y + 1.16, -0.3),
        f.P(a, y + 1.16, -0.3),
        pale,
      );
      continue;
    }
    fbox(
      out,
      'wall',
      f,
      x - half,
      x + half,
      y + 0.07,
      y + 1.16,
      -0.36,
      0.13,
      i % 3 ? stone : putty,
    );
    if (level >= 2) {
      fbox(out, 'trim', f, x - half - 0.08, x + half + 0.08, y + 1.13, y + 1.28, -0.4, 0.2, pale);
      fbox(out, 'trim', f, x - 0.145, x + 0.145, y - 0.89, y - 0.31, -0.021, 0.22, putty);
    }
  }
}

function window(out, f, x, y, w, height, level, { door = false, paired = false } = {}) {
  opening(out, f, x, y, w, height, {
    head: paired ? 'pointed' : 'round',
    glassSlot: door ? 'timber' : 'glass',
    glass: door ? wood : shadow,
    frame: pale,
    frameWidth: level > 1 ? 0.14 : 0,
    frameDepth: 0.152,
    d: 0.042,
    sill: !door,
    mullions: paired && level >= 2 ? 1 : 0,
  });
  if (paired && level === 3) {
    for (const side of [-1, 1]) {
      const t = x + side * w * 0.22;
      beam(
        out,
        'frame',
        f.P(t, y + 0.07, 0.103),
        f.P(t, y + height * 0.6, 0.103),
        0.037,
        0.06,
        metal,
      );
    }
  }
}

function towerBody(out, mesh, level) {
  const ring = outwardRing(site.tower);
  extrude(mesh, 'wall', ring, site.base, h(44.08), stone);
  for (const f of faces(ring)) {
    const w = f.length;
    for (const [a, b] of [
      [0, w * 0.327],
      [w * 0.677, w],
    ])
      fbox(out, 'wall', f, a, b, h(44), h(55.67), -1.07, 0.001, stone);
    const left = w * 0.327,
      right = w * 0.677,
      mid = (left + right) / 2,
      half = (right - left) / 2;
    fbox(out, 'wall', f, left, right, h(52.08), h(55.64), -1.06, 0, stone);
    const arch = roundArch(half, level === 0 ? 4 : level === 1 ? 5 : 9);
    for (let i = 0; i < arch.length - 1; i++) {
      const [x, y] = arch[i],
        [X, Y] = arch[i + 1],
        spring = h(50.55);
      quad4(
        out,
        'trim',
        f.P(mid + x, spring + y),
        f.P(mid + X, spring + Y),
        f.P(mid + X, h(52.12)),
        f.P(mid + x, h(52.12)),
        pale,
      );
      if (level >= 1)
        quad4(
          out,
          'trim',
          f.P(mid + X, spring + Y),
          f.P(mid + x, spring + y),
          f.P(mid + x, spring + y, -1.02),
          f.P(mid + X, spring + Y, -1.02),
          darkStone,
        );
    }
    crown(out, f, h(55.72), level === 0 ? 2.86 : 2.31, level);
    if (level >= 1) {
      fbox(out, 'trim', f, 0, w, h(43.83), h(44.18), -0.08, 0.13, pale);
      for (const y of [29.73, 37.52]) window(out, f, w * 0.51, h(y), 0.48, 1.46, level);
    }
  }
  extrude(mesh, 'roof', ring, h(53.86), h(54.06), darkStone);
}

function palace(out, mesh, level) {
  const holes = [site.court, site.lightwell];
  const lower = level === 0 ? site.base : h(7.34);
  if (level >= 1)
    extrude(mesh, 'wall', site.outline, site.base, lower, darkStone, {
      holes: [galleryRing, site.lightwell],
      top: false,
    });
  extrude(mesh, 'wall', site.outline, lower, h(21.52), stone, {
    holes,
    topSlot: 'roof',
    topColor: clay,
  });
  extrude(mesh, 'wall', site.hall, h(21.48), h(26.92), putty, { topSlot: 'roof', topColor: clay });
  roof(out, [-21.85, -5.15, -8.2, 22.1], 26.93, 2.28, true);
  roof(out, [-11.3, 40.8, 16.15, 22.01], 21.56, 1.91);
  roof(out, [-1.0, 40.6, -13.34, -5.19], 21.54, 2.1);
  roof(out, [34.3, 41.65, -12.55, 22.34], 21.54, 2.28, true);
  for (const f of faces(outwardRing(site.outline))) {
    if (f.length < 3.3) continue;
    const [x, , z] = f.P(f.length * 0.5, 0),
      u = (x - center[0]) * axis[0] + (z - center[1]) * axis[1];
    const upper = u < -4.2 ? 26.97 : 21.57;
    crown(out, f, h(upper), level === 0 ? 3.24 : 2.82, level);
    if (level === 0) continue;
    for (const y of [7.06, 15.67, upper - 1.02])
      fbox(out, 'trim', f, 0, f.length, h(y), h(y + 0.26), -0.036, 0.117, putty);
    const bays = Math.max(1, Math.round(f.length / (u < -6 ? 6.94 : 6.16)));
    for (let i = 0; i < bays; i++) {
      const t = (f.length * (i + 0.5)) / bays;
      window(out, f, t, h(9.03), 1.46, 2.64, level, { paired: true });
      if (u < -5) window(out, f, t, h(17.62), 1.46, 3.18, level, { paired: true });
      else if (i % 2 === 0) window(out, f, t, h(16.33), 0.95, 1.94, level);
      if (level >= 2)
        window(out, f, t, h(0.7), i === Math.floor(bays / 2) && u < -6 ? 2.26 : 0.9, 3.29, level, {
          door: true,
        });
    }
  }
}

function court(out, mesh, level) {
  extrude(mesh, 'paving', level === 0 ? site.court : galleryRing, site.base, h(0.025), courtRed);
  extrude(mesh, 'paving', site.lightwell, site.base, h(0.08), courtRed);
  if (level === 0) return;
  for (const [i, a] of courtRing.entries()) {
    const j = (i + 1) % courtRing.length;
    const p = ([x, z]) => [x, h(7.34), z];
    quad4(out, 'wall', p(a), p(courtRing[j]), p(galleryRing[j]), p(galleryRing[i]), darkStone);
  }
  for (const f of faces([...courtRing].reverse())) {
    const w = f.length;
    for (let i = 0; i <= 3; i++) {
      const x = (w * i) / 3;
      fbox(
        out,
        'wall',
        f,
        Math.max(0, x - 0.255),
        Math.min(w, x + 0.255),
        h(3.25),
        h(7.34),
        0.98,
        1.466,
        stone,
      );
    }
    for (let i = 0; i < 3; i++) {
      const u = (w * (i + 0.5)) / 3,
        half = w / 6 - 0.24,
        spring = h(3.25);
      const arch = roundArch(half, level === 3 ? 9 : level === 2 ? 7 : 4);
      const [x, , z] = f.P((w * i) / 3 + 0.11, 0, 1.47);
      tower(mesh, 'trim', [x, z], 0.39, level >= 2 ? 8 : 4, h(0.15), spring, pale);
      for (let j = 0; j < arch.length - 1; j++) {
        const [p, q] = arch[j],
          [r, s] = arch[j + 1];
        quad4(
          out,
          'wall',
          f.P(u + p, spring + q, 1.46),
          f.P(u + r, spring + s, 1.46),
          f.P(u + r, h(7.34), 1.46),
          f.P(u + p, h(7.34), 1.46),
          stone,
        );
        if (level >= 1)
          quad4(
            out,
            'trim',
            f.P(u + r, spring + s, 1.46),
            f.P(u + p, spring + q, 1.46),
            f.P(u + p, spring + q, 1.02),
            f.P(u + r, spring + s, 1.02),
            pale,
          );
      }
      if (level >= 1) window(out, f, u, h(11.22), 1.86, 3.59, level, { paired: true });
    }
    if (level >= 1) fbox(out, 'trim', f, 0, w, h(7.21), h(7.55), -0.081, 1.53, pale);
  }
  const steps = [5, 10, 19, 22][level],
    stair = wallFace(xy(16.15, 4.91), xy(14.62, 13.61));
  const tread = stair.length / steps;
  for (let i = 0; i < steps; i++)
    fbox(
      out,
      'trim',
      stair,
      i * tread,
      (i + 1) * tread,
      h(0.05),
      h(0.29 + ((i + 1) * 6.27) / steps),
      -0.92,
      0.82,
      pale,
    );
  beam(
    out,
    'wall',
    stair.P(0, h(1.04), 0.88),
    stair.P(stair.length, h(7.29), 0.88),
    0.25,
    0.42,
    stone,
  );
  const center = xy(6.08, 5.06);
  tower(mesh, 'trim', center, 1.39, 8, h(0), h(0.3), darkStone);
  tower(mesh, 'wall', center, 1.11, 8, h(0.3), h(1.09), wood);
  tower(mesh, 'trim', center, 1.16, 8, h(1.09), h(1.23), stone);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  palace(out, mesh, level);
  towerBody(out, mesh, level);
  court(out, mesh, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
