import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  rough: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  mortar: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
};
const {
  axis,
  front,
  shape: { chapel, portal },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const stone = rgb('b0a189'),
  foundation = rgb('9c8f78'),
  pale = rgb('cbbca1'),
  lime = rgb('c2b090'),
  trim = rgb('a98e73'),
  tile = rgb('8e5a46'),
  tileOld = rgb('885745'),
  wood = rgb('534438'),
  shadow = rgb('46413a'),
  glass = rgb('4a4c48');
const tint = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const close = (out, s, ring, y0, y1, c, o) =>
  extrude(out, s, outwardRing(ring.map(X)), y0, y1, c, o);
const west = [chapel.westRight, chapel.front],
  westLeft = [chapel.westLeft, chapel.front];
const east = [chapel.apseRight, chapel.spring],
  eastLeft = [chapel.apseLeft, chapel.spring];
const C = (chapel.apseLeft + chapel.apseRight) * 0.5;
const R = (chapel.apseRight - chapel.apseLeft) * 0.5;
const crest = [(chapel.westLeft + chapel.westRight) * 0.5, chapel.ridge, chapel.front];
const v0 = [C, chapel.ridge - 0.345, chapel.spring];
const arc = (n, du, dv) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [C + (R + du) * Math.cos(a), chapel.spring - (chapel.depth + dv) * Math.sin(a)];
  });
const capRoof = (out, points, c) => {
  const p = points.map((q) => P(...q));
  if (
    p.reduce((n, a, i) => {
      const b = p[(i + 1) % p.length];
      return n + a[0] * b[2] - a[2] * b[0];
    }, 0) > 0
  )
    p.reverse();
  if (p.length === 3) tri(out, 'roof', ...p, c);
  else quad4(out, 'roof', ...p, c);
};

function shell(out, tier) {
  const n = [6, 10, 16, 24][tier];
  const footprint = [west, westLeft, ...arc(n, 0, 0)];
  close(out, 'rough', footprint, chapel.base, chapel.groundFloor, foundation);
  close(out, 'wall', footprint, chapel.groundFloor - 0.034, chapel.eave, stone, { top: false });
  const [y, f] = [chapel.eave - 0.172, chapel.front + 0.171];
  const gableCorners = [
    [chapel.westRight, chapel.eave, chapel.front],
    [chapel.westLeft, chapel.eave, chapel.front],
  ];
  tri(out, 'wall', P(...gableCorners[0]), P(...gableCorners[1]), P(...crest), tint(stone, 0.026));
  const c = [crest[0], crest[1], f],
    d = v0;
  const o = arc(n, 0.148, 0.157).map(([u, v]) => [u, y, v]);
  const a = [chapel.westLeft - 0.153, y, f],
    b = [chapel.westRight + 0.165, y, f];
  capRoof(out, [a, o[0], d, c], tileOld);
  capRoof(out, [o.at(-1), b, c, d], tile);
  for (let i = 1; i < o.length; i++)
    capRoof(out, [o[i - 1], o[i], d], tint(tileOld, (((i * 7) % 11) - 5) * 0.007));
  const vergeF = F(west, westLeft);
  if (tier > 0) {
    beam(out, 'roof', P(...c), P(...d), 0.125, 0.142, tileOld);
    for (const p of [a, b]) beam(out, 'wood', P(...p), P(...c), 0.108, 0.091, tint(wood, 0.031));
    fbox(
      out,
      'mortar',
      vergeF,
      0.041,
      vergeF.length - 0.034,
      chapel.eave - 0.179,
      chapel.eave - 0.075,
      -0.006,
      0.034,
      lime,
    );
  }
  if (tier > 1) {
    for (const [j, f] of [vergeF, F(westLeft, eastLeft), F(east, west)].entries()) {
      const p = y - 0.054;
      for (const q of [0.055, 0.134, 0.267, 0.439, 0.594, 0.715, 0.821, 0.937]) {
        const u = f.length * q;
        fbox(
          out,
          'trim',
          f,
          u - 0.079,
          u + 0.079,
          p - 0.212,
          p,
          0.017,
          0.066,
          tint(trim, (j - 1) * 0.013),
        );
      }
      stain(out, f, j, tier);
    }
  }
  const scope = [west, westLeft, ...arc(n, 0, 0)];
  if (tier > 0) {
    const left = F(scope[1], scope[2]);
    const right = F(scope.at(-1), scope[0]);
    for (const [j, q] of [left, right].entries()) {
      slit(out, q, q.length * (j === 0 ? 0.483 : 0.614), 3.094, 1.211, 0.418, tier);
      if (tier > 1) slit(out, q, q.length * (j === 0 ? 0.763 : 0.203), 2.862, 1.136, 0.499, tier);
    }
    for (const t of [0.22, 0.55, 0.81]) {
      const i = 2 + Math.floor(n * t);
      const frame = F(scope[i], scope[i + 1]);
      slit(out, frame, frame.length * 0.52, 2.407, 1.097, 0.397, tier);
    }
  }
}

function slit(out, f, u, y, h, w, tier) {
  opening(out, f, u, y, w, h, {
    head: 'round',
    glass,
    frame: trim,
    frameSlot: 'trim',
    frameWidth: 0.075,
    frameDepth: 0.055,
    d: 0.041,
    sill: false,
    mullions: tier > 1 ? 1 : 0,
    mullionColor: wood,
  });
}

function stain(out, f, j, tier) {
  const strokes = [
    [0.041, 0.621, 0.299, 0.585],
    [0.296, 1.165, 0.191, 0.315],
    [0.664, 0.697, 0.449, 0.815],
    [0.883, 2.031, 0.195, 0.418],
  ];
  for (const [i, [position, y, w, h]] of strokes.entries()) {
    if (tier === 2 && i % 2 === 1) continue;
    const u = f.length * (j === 1 ? 1 - position : position),
      lean = i % 2 === 0 ? 0.19 : -0.22;
    const points = [
      [u - w * 0.91, y],
      [u + w * 0.77, y + 0.032],
      [u + w * 0.92, y + h * 0.581],
      [u + w * lean, y + h],
      [u - w * 0.74, y + h * 0.731],
    ];
    fan(
      out,
      'mortar',
      points.map(([x, y]) => f.P(Math.max(0.017, Math.min(f.length - 0.017, x)), y, 0.007)),
      tint(lime, (i - 1) * 0.011),
    );
  }
}

function door(out, tier) {
  const f = F(west, westLeft),
    u = chapel.westRight - portal.center;
  const y = portal.base;
  opening(out, f, u, y + 0.045, 1.447, portal.archHeight - y - 0.045, {
    head: 'round',
    glass: shadow,
    glassSlot: 'wood',
    frameSlot: 'trim',
    frame: pale,
    frameWidth: tier === 0 ? 0.128 : 0.191,
    frameDepth: 0.127,
    d: 0.079,
    sill: false,
    mullions: tier > 1 ? 2 : 0,
    mullionColor: wood,
  });
  const risers = [
    [portal.thresholdDepth, y - 0.213],
    [0.477, y - 0.089],
    [0.251, y + 0.013],
  ];
  for (const [d, h] of risers)
    fbox(out, 'trim', f, u - 1.02, u + 1.115, h - 0.583, h, -0.046, d, pale);
  if (tier > 0) {
    opening(out, f, u - 0.038, 3.042, 0.741, 1.603, {
      head: 'round',
      glass,
      glassSlot: 'glass',
      frame: trim,
      frameSlot: 'trim',
      frameWidth: 0.098,
      frameDepth: 0.071,
      d: 0.047,
      sill: false,
    });
    opening(out, f, u + 1.794, 3.137, 0.783, 0.869, {
      glass: wood,
      glassSlot: 'wood',
      frame: trim,
      frameSlot: 'trim',
      frameWidth: 0.103,
      frameDepth: 0.053,
      d: 0.04,
      sill: false,
    });
    opening(out, f, f.length * 0.49, 7.349, 0.226, 0.609, {
      glass: shadow,
      glassSlot: 'glass',
      frame: trim,
      frameSlot: 'trim',
      frameWidth: 0.047,
      frameDepth: 0.051,
      d: 0.028,
      sill: false,
    });
    if (tier > 1) {
      fbox(out, 'wood', f, u - 0.063, u - 0.009, 3.161, 4.489, 0.055, 0.075, wood);
      fbox(out, 'wood', f, u - 0.333, u + 0.256, 3.789, 3.839, 0.053, 0.071, wood);
      for (const y0 of [3.486, 3.746])
        fbox(out, 'wood', f, u + 1.491, u + 2.09, y0, y0 + 0.041, 0.058, 0.077, shadow);
    }
    if (tier === 3)
      for (const [dx, y0] of [
        [-0.452, 0.721],
        [0.423, 1.053],
        [-0.449, 1.474],
      ]) {
        fbox(out, 'wood', f, u + dx - 0.115, u + dx + 0.115, y0, y0 + 0.047, 0.077, 0.093, wood);
      }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  shell(out, tier);
  door(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
