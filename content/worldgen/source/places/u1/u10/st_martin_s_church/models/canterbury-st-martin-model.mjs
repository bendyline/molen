import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.93 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: {
    slot: 'window',
    name: 'canterbury-recesses',
    localRef: 'palette:#ffffff',
    roughness: 0.62,
  },
};
const C = {
  rubble: rgb('8e8677'),
  tower: rgb('85837b'),
  lightRubble: rgb('9f9681'),
  mortar: rgb('a49b8a'),
  trim: rgb('b7a78a'),
  shadow: rgb('786d5d'),
  brick: rgb('9d674b'),
  brickLight: rgb('ae7659'),
  tile: rgb('966851'),
  tilePale: rgb('a6785e'),
  tileshade: rgb('8a5f49'),
  dark: rgb('45443c'),
  glass: rgb('66695e'),
  wood: rgb('625b4d'),
  iron: rgb('54534a'),
};
const xz = ([x, , z]) => [x, z];
const xyz = ([x, z], h) => [x, h, z];
const mid = (a, b) => a.map((x, i) => (x + b[i]) * 0.5);
const interpolate = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};
function panel(out, slot, f, a, b, lo, hi, d, tint) {
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), tint);
}
function sash(out, f, u, y, w, h, level) {
  if (level === 0) {
    panel(out, 'glass', f, u - w / 2, u + w / 2, y, y + h, 0.018, C.glass);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'pointed',
    rise: w * 0.87,
    d: 0.025,
    glassSlot: 'glass',
    glass: C.glass,
    frameSlot: 'stone',
    frame: C.trim,
    frameWidth: level >= 2 ? 0.11 : 0,
    frameDepth: 0.108,
    mullions: level === 3 && w > 0.75 ? 1 : 0,
    transoms: level === 3 ? 2 : 0,
    mullionColor: C.wood,
  });
}
function brickCourses(out, f, lo, hi, level, tower = false) {
  if (level < 1) return;
  for (let i = 0; i < (tower ? 5 : 17); i++) {
    const y = lo + ((hi - lo) * (i + 0.64)) / (tower ? 5 : 17);
    const n = level === 3 ? 5 : level === 2 ? 3 : 2;
    for (let j = 0; j < n; j++) {
      const run = f.length / n,
        k = (i * 7 + j * 3) % 9;
      if (k === 6 || k === 8) continue;
      const a = j * run + run * (0.03 + k * 0.016),
        b = a + run * (0.88 - k * 0.059);
      panel(
        out,
        'brick',
        f,
        a,
        b,
        y,
        y + (tower ? 0.069 : 0.114),
        0.009,
        k % 2 ? C.brick : C.brickLight,
      );
      if (level === 3 && k === 1)
        panel(out, 'brick', f, a + 0.04, b - 0.01, y + 0.136, y + 0.223, 0.012, C.brick);
    }
  }
}
function quoin(out, f, lo, hi, level) {
  if (level < 1) return;
  const n = Math.ceil((hi - lo) / (level === 1 ? 0.73 : 0.411));
  for (let i = 0; i < n; i++) {
    const a = lo + ((hi - lo) * i) / n + 0.031,
      b = lo + ((hi - lo) * (i + 1)) / n - 0.016,
      w = i % 2 ? 0.194 : 0.314;
    panel(out, 'stone', f, 0.006, w, a, b, 0.019, C.mortar);
    panel(out, 'stone', f, f.length - w, f.length - 0.006, a, b, 0.019, i % 3 ? C.trim : C.mortar);
  }
}
function cover(out, roof, level) {
  const { ring, eave, ridge, name, foot } = roof;
  const r = name === 'vestry' ? [...ring.slice(1), ring[0]] : ring;
  const [a, b, d, c] = r;
  const w = mid(a, b),
    e = mid(c, d);
  const t = name === 'chancel' ? C.lightRubble : C.rubble;
  extrude(out, 'rubble', r, foot, eave, t, { top: false });
  const front = wallFace(b, a),
    back = wallFace(c, d);
  for (const f of [front, back])
    tri(out, 'rubble', f.P(0, eave), f.P(f.length, eave), f.P(f.length * 0.5, ridge), t);
  const slopes = [
    [a, c, e, w],
    [d, b, w, e],
  ];
  const lip = eave - (ridge - eave) * 0.055;
  for (const [i, [p, q, h, k]] of slopes.entries()) {
    const outer = interpolate(p, k, -0.055),
      end = interpolate(q, h, -0.055);
    quad4(
      out,
      'tile',
      xyz(outer, lip),
      xyz(end, lip),
      xyz(h, ridge),
      xyz(k, ridge),
      i === 0 ? C.tilePale : C.tile,
    );
    if (level >= 1)
      beam(out, 'timber', xyz(outer, lip - 0.023), xyz(end, lip - 0.023), 0.083, 0.09, C.wood);
  }
  if (level >= 1)
    beam(out, 'tile', xyz(w, ridge + 0.072), xyz(e, ridge + 0.072), 0.153, 0.158, C.tileshade);
  for (const f of faces(r)) {
    const L = f.length;
    const side = Math.abs(f.normal[1]) > 0.7;
    const y = name === 'chancel' ? 1.09 : 1.22;
    if (name !== 'vestry') quoin(out, f, foot + 0.46, eave - 0.16, level);
    if (side && f.normal[1] > 0.3 && name !== 'vestry')
      brickCourses(out, f, foot + 0.29, eave - 0.15, level);
    if (name === 'nave' && side) {
      for (const q of f.normal[1] > 0 ? [0.3, 0.67] : [0.26, 0.65])
        sash(out, f, L * q, y, 1.34, 2.7, level);
      if (level >= 2 && f.normal[1] > 0) {
        const u = L * 0.86;
        fbox(out, 'rubble', f, u - 0.293, u + 0.293, foot, 3.33, -0.048, 0.36, C.lightRubble);
        fbox(out, 'stone', f, u - 0.34, u + 0.34, 3.27, 3.47, -0.035, 0.397, C.trim);
      }
    }
    if (name === 'chancel') {
      if (side && f.normal[1] > 0.3) {
        for (const q of [0.21, 0.62]) sash(out, f, L * q, 0.85, 0.78, 2.48, level);
        if (level >= 2)
          opening(out, f, L * 0.835, 0.15, 0.51, 1.49, {
            head: 'round',
            d: 0.019,
            glassSlot: 'rubble',
            glass: C.shadow,
            frameSlot: 'brick',
            frame: C.brick,
            frameWidth: 0.071,
            frameDepth: 0.082,
            mullions: 0,
          });
      } else if (f.normal[0] > 0.9) {
        sash(out, f, L * 0.5, 1.33, 2.17, 2.64, level);
      }
    }
    if (name === 'vestry' && level >= 1 && f.normal[1] < -0.4)
      sash(out, f, L * 0.51, 0.69, 1.02, 1.72, level);
  }
}

function westDoor(out, f, foot, head, level) {
  const u = f.length * 0.5,
    y = site.tower.doorBase;
  const r = 0.91,
    spring = y + 1.83;
  const ring = pointedArch(r, 1.04, [2, 4, 6, 9][level]).map(([a, b]) => [u + a, spring + b]);
  panel(out, 'rubble', f, 0, u - r, foot, head, 0, C.tower);
  panel(out, 'rubble', f, u + r, f.length, foot, head, 0, C.tower);
  panel(out, 'rubble', f, u - r, u + r, foot, y, 0, C.tower);
  const p = f.P;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [c, d] = ring[i];
    quad4(out, 'rubble', p(a, b), p(c, d), p(c, head), p(a, head), C.tower);
    quad4(out, 'stone', p(c, d), p(a, b), p(a, b, -0.52), p(c, d, -0.52), C.shadow);
    tri(out, 'timber', p(u, spring, -0.522), p(c, d, -0.522), p(a, b, -0.522), C.dark);
    if (level >= 1) {
      const k = (a - u) * 1.17 + u,
        q = (c - u) * 1.17 + u;
      quad4(
        out,
        'stone',
        p(a, b, 0.04),
        p(c, d, 0.04),
        p(q, spring + (d - spring) * 1.16, 0.062),
        p(k, spring + (b - spring) * 1.16, 0.062),
        i % 4 ? C.trim : C.shadow,
      );
    }
  }
  for (const [x, sign] of [
    [u - r, -1],
    [u + r, 1],
  ]) {
    const a = [p(x, y, -0.52), p(x, y), p(x, spring), p(x, spring, -0.52)];
    quad4(out, 'stone', ...(sign < 0 ? a.reverse() : a), C.shadow);
    if (level >= 1)
      panel(
        out,
        'stone',
        f,
        Math.min(x, x + sign * 0.17),
        Math.max(x, x + sign * 0.17),
        y,
        spring,
        0.037,
        C.trim,
      );
  }
  panel(out, 'timber', f, u - r, u + r, y, spring, -0.522, C.dark);
  if (level >= 2) {
    for (const q of [-0.61, -0.29, 0.035, 0.36, 0.66])
      panel(
        out,
        'timber',
        f,
        u + q - 0.016,
        u + q + 0.016,
        y + 0.05,
        spring + 0.03,
        -0.515,
        C.wood,
      );
    fbox(out, 'stone', f, u - r, u + r, y - 0.21, y, -0.52, 0.32, C.trim);
  }
}

function tower(out, level) {
  const { ring, foot, parapet, crenel } = site.tower;
  for (const f of faces(ring)) {
    const L = f.length,
      west = f.normal[0] < -0.9;
    if (west) westDoor(out, f, foot, parapet, level);
    else panel(out, 'rubble', f, 0, L, foot, parapet, 0, C.tower);
    if (Math.abs(f.normal[0]) > 0.9 || level >= 1) sash(out, f, L * 0.5, 8.48, 0.6, 1.46, level);
    if (west) sash(out, f, L * 0.5, 2.99, 0.78, 1.97, level);
    brickCourses(out, f, 2.23, 8.55, level, true);
    quoin(out, f, foot + 0.36, parapet - 0.05, level);
    for (const [a, b] of [
      [0, L * 0.43],
      [L * 0.57, L],
    ]) {
      fbox(out, 'rubble', f, a, b, parapet - 0.18, crenel, -0.23, 0.036, C.tower);
      if (level >= 1)
        fbox(out, 'stone', f, a, b, crenel - 0.07, crenel + 0.095, -0.28, 0.083, C.trim);
    }
    if (level >= 1) {
      for (const u of [0.11, L - 0.11]) {
        const lo = west ? foot + 0.06 : foot + 0.29,
          hi = west ? 3.01 : 2.52;
        fbox(out, 'rubble', f, u - 0.17, u + 0.17, lo, hi, -0.062, 0.32, C.lightRubble);
        fbox(out, 'stone', f, u - 0.19, u + 0.19, hi - 0.12, hi, -0.055, 0.35, C.trim);
      }
    }
  }
  const roof = ring.map((p) =>
    interpolate(mid(mid(ring[0], ring[2]), mid(ring[1], ring[3])), p, 0.98),
  );
  if (
    !out.addCap(
      'tile',
      'palette:#ffffff',
      roof,
      [],
      () => parapet - 0.31,
      [0, 1, 0],
      (p) => p,
      C.tileshade,
    )
  )
    throw new Error('Could not triangulate tower roof');
  if (level >= 2) {
    const p = mid(ring[0], ring[2]);
    beam(out, 'metal', xyz(p, parapet - 0.35), xyz(p, crenel + 0.68), 0.048, 0.048, C.iron);
    beam(
      out,
      'metal',
      [p[0] - 0.23, crenel + 0.44, p[1]],
      [p[0] + 0.35, crenel + 0.44, p[1]],
      0.034,
      0.033,
      C.iron,
    );
  }
}

function approach(out, level) {
  const r = site.tower.ring,
    f = wallFace(r[1], r[0]),
    u = f.length * 0.5;
  const { width, height, last } = site.approach;
  const n = [2, 3, 6, 9][level];
  const w = width * 0.5;
  for (let i = 0; i < n; i++) {
    const y = height + ((last - height) * i) / n,
      top = height + ((last - height) * (i + 1)) / n;
    fbox(out, 'stone', f, u - w, u + w, y - 0.135, top, -0.017, 5.51 - (i * 5.4) / n, C.mortar);
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  for (const roof of site.roofs) cover(out, roof, level);
  tower(out, level);
  approach(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
