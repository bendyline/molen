import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildTimberHalls, timberSurfaces } from './hiraizumi-timber-and-garden-geometry.mjs';

export const surfaces = {
  ...timberSurfaces,
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.87 },
  patina: { slot: 'trim', graph: 'metal_painted', roughness: 0.65 },
};
const gray = rgb('acb0ae');
const warmer = rgb('9d5743');
const red = rgb('ab614a');
const wood = rgb('6d5745');
const slate = rgb('677178');
const pale = rgb('a7a092');
const bronze = rgb('858260');
const dark = rgb('575655');
const xyz = ([x, z], y) => [x, y, z];
const plan = ([x, , z]) => [x, z];
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));

function enclosure(out, s, detail) {
  extrude(out, 'steel', s.ring, s.foundation, s.eaves, gray, { top: false });
  const height = ([x, z]) => {
    const v = (x - s.center[0]) * s.cross[0] + (z - s.center[1]) * s.cross[1];
    return s.eaves + s.rise * Math.max(0, 1 - Math.abs(v - s.ridge) / s.span);
  };
  for (const ring of s.panels) {
    if (!out.addCap('steel', '', outwardRing(ring), [], height, [0, 1, 0], (p) => p, slate))
      throw Error('Conservation roof cannot be triangulated');
    for (const f of faces(ring)) {
      const a = f.origin,
        b = plan(f.P(f.length, 0)),
        y = height(a),
        z = height(b);
      if (Math.min(y, z) > s.eaves + s.rise - 0.005) continue;
      if (y > s.eaves + 0.005 && z > s.eaves + 0.005)
        quad4(out, 'steel', xyz(a, s.eaves), xyz(b, s.eaves), xyz(b, z), xyz(a, y), gray);
      else if (y > s.eaves + 0.005)
        tri(out, 'steel', xyz(a, s.eaves), xyz(b, s.eaves), xyz(a, y), gray);
      else if (z > s.eaves + 0.005)
        tri(out, 'steel', xyz(a, s.eaves), xyz(b, s.eaves), xyz(b, z), gray);
    }
  }
  if (!detail) return;
  for (const f of faces(s.ring)) {
    if (f.length < 3.8) continue;
    fbox(
      out,
      'steel',
      f,
      0.04,
      f.length - 0.04,
      s.eaves - 0.2,
      s.eaves + 0.02,
      -0.025,
      0.075,
      slate,
    );
    const n = Math.max(1, Math.floor(f.length / (detail > 1 ? 3.2 : 6.4)));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * f.length) / n;
      fbox(
        out,
        'steel',
        f,
        u - 0.033,
        u + 0.033,
        s.grade + 0.52,
        s.eaves - 0.13,
        0.01,
        0.078,
        slate,
      );
      if (i % 3 === 0)
        fbox(out, 'dark', f, u - 0.37, u + 0.42, s.eaves - 2.21, s.eaves - 1.28, 0.01, 0.059, dark);
    }
  }
}

function climbers(out, deck, detail) {
  const tint = deck.red ? red : wood;
  if (deck.openFloor)
    extrude(out, 'wood', deck.ring, deck.y - 0.18, deck.y, tint, { bottom: true });
  const posts = detail ? deck.posts : deck.posts.filter((_, i) => i % 3 !== 1);
  for (const p of posts) {
    const f = facade(p.at, [1, 0]);
    fbox(out, 'wood', f, -p.width, p.width, p.ground, deck.y, -p.width, p.width, tint);
  }
  for (const f of faces(deck.ring)) {
    if (f.length < 1) continue;
    fbox(out, 'wood', f, 0, f.length, deck.y - 0.27, deck.y + 0.03, -0.02, 0.11, tint);
    if (detail) {
      fbox(out, 'trim', f, 0, f.length, deck.y + 0.72, deck.y + 0.855, -0.015, 0.083, tint);
      if (detail > 1)
        fbox(out, 'trim', f, 0, f.length, deck.y + 0.32, deck.y + 0.406, -0.015, 0.061, tint);
      const n = Math.max(2, Math.floor(f.length / 1.48));
      for (let i = 0; i <= n; i++) {
        const u = (f.length * i) / n;
        fbox(out, 'wood', f, u - 0.067, u + 0.067, deck.y + 0.0, deck.y + 0.83, -0.01, 0.117, tint);
      }
    }
  }
}

function finial(out, f, detail) {
  const { at, y, h } = f,
    n = detail > 1 ? 10 : 6;
  lathe(
    out,
    'patina',
    at,
    [
      [y, 0.29, 0.29],
      [y + h * 0.11, 0.29, 0.29],
      [y + h * 0.15, 0.105, 0.105],
      [y + h, 0.033, 0.033],
    ],
    n,
    bronze,
  );
  for (let j = 0; j < (detail > 1 ? 9 : 5); j++) {
    const t = 0.2 + j * (detail > 1 ? 0.063 : 0.126),
      u = y + h * t,
      r = 0.218 * (1 - 0.64 * t);
    lathe(
      out,
      'patina',
      at,
      [
        [u, r * 0.6, r * 0.6],
        [u + 0.064, r, r],
        [u + 0.14, r * 0.61, r * 0.61],
      ],
      n,
      bronze,
    );
  }
}

export function buildHiei(target, s, detail) {
  buildTimberHalls(target, { halls: s.halls }, detail);
  const out = withFootprintCaps(target);
  for (const shell of s.shells) enclosure(out, shell, detail);
  for (const d of s.decks) climbers(out, d, detail);
  for (const f of s.finials) finial(out, f, detail);
  for (const wall of s.walls) {
    const f = wallFace(wall.a, wall.b),
      y = wall.y;
    fbox(out, 'stone', f, 0, f.length, y - 0.33, y + 0.2, -0.26, 0.24, pale);
    fbox(out, 'wood', f, 0, f.length, y + 0.154, y + wall.height, -0.195, 0.193, wood);
    fbox(
      out,
      'roof',
      f,
      -0.025,
      f.length + 0.025,
      y + wall.height - 0.07,
      y + wall.height + 0.11,
      -0.31,
      0.29,
      slate,
    );
  }
  if (s.stairs) {
    const { a, b, y, z, width } = s.stairs,
      f = wallFace(a, b);
    const n = detail > 1 ? 18 : detail ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.78) / n,
        top = y + (z - y) * t;
      fbox(
        out,
        'stone',
        f,
        (f.length * i) / n,
        (f.length * (i + 1)) / n,
        top - 0.89,
        top,
        -width * 0.5,
        width * 0.5,
        pale,
      );
    }
  }
  for (const a of s.accents ?? []) {
    const f = wallFace(a.a, a.b);
    fbox(out, 'trim', f, 0, f.length, a.base, a.top, -0.07, 0.11, warmer);
  }
}
