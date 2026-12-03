import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  cream: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_travertine', roughness: 0.91 },
  vault: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.6 },
  dark: { slot: 'door', localRef: 'deep-eave-shadow', roughness: 0.72 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
};
const C = {
  wall: rgb('d6cbbb'),
  pale: rgb('e2d5bf'),
  roof: [rgb('d6c9af'), rgb('e3d7be'), rgb('ded1b7')],
  gold: rgb('d3a44f'),
  trimGold: rgb('c9a26a'),
  shade: rgb('62645a'),
  base: rgb('afa28e'),
};
const white = 'palette:#ffffff';
const Y = site.grade;
const at = ([x, z], y) => [x, y, z];

function clean(ring) {
  const r = ring.filter(
    (p, i) => !i || Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1]) > 0.003,
  );
  if (r.length > 3 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.003) r.pop();
  return r;
}

function roof(out, w, eave, detail) {
  const dir = w.longV ? site.axis : site.cross;
  const project = (p) => dir.reduce((sum, d, i) => sum + d * (p[i] - site.origin[i]), 0);
  const profile = (x) => {
    const t = Math.min(1, Math.abs(((x - w.from) / (w.to - w.from)) * 2 - 1));
    return eave + w.rise * (1 - 0.86 * t * t - 0.14 * Math.pow(t, 4));
  };
  for (const slice of w.roof[detail]) {
    const a = profile(slice.x),
      b = profile(slice.y);
    const height = (p) =>
      a + (b - a) * Math.min(1, Math.max(0, (project(p) - slice.x) / (slice.y - slice.x)));
    for (const [outer, ...holes] of slice.polygons) {
      const shell = outwardRing(clean(outer));
      const area = Math.abs(
        shell.reduce((val, p, i) => {
          const q = shell[(i + 1) % shell.length];
          return val + p[0] * q[1] - p[1] * q[0];
        }, 0),
      );
      if (area < 0.045) continue;
      const color = C.roof[w.segment % C.roof.length];
      if (!out.addCap('vault', white, shell, holes.map(clean), height, [0, 1, 0], (p) => p, color))
        throw Error('Istana roof segment ' + w.segment);
      for (let i = 0; i < shell.length; i++) {
        const p = shell[i],
          q = shell[(i + 1) % shell.length];
        const x = project(p),
          y = project(q);
        if ([slice.x, slice.y].some((a) => Math.abs(a - x) < 0.003 && Math.abs(a - y) < 0.003))
          continue;
        const h = height(p),
          k = height(q);
        if (h > eave + 0.031) tri(out, 'cream', at(p, eave), at(q, eave), at(p, h), C.wall);
        if (k > eave + 0.031) tri(out, 'cream', at(q, eave), at(q, k), at(p, h), C.wall);
      }
    }
  }
}

function wing(out, w, detail) {
  const eave = Y + w.height,
    floor = Y + 0.14;
  const ring = outwardRing(clean(w.ring));
  extrude(out, 'foundation', ring, Math.min(w.base, floor - 0.52), floor, C.base);
  extrude(out, 'cream', ring, floor, eave, C.wall);
  roof(out, w, eave, detail);
  if (!detail) return;
  for (const [i, a] of ring.entries()) {
    const W = wallFace(a, ring[(i + 1) % ring.length]);
    if (W.length < 5.27) continue;
    fbox(out, 'stone', W, 0.015, W.length - 0.014, eave - 0.29, eave + 0.18, -0.24, 0.21, C.pale, {
      bottom: true,
    });
    const n = Math.floor(W.length / (detail > 1 ? 7.9 : 12.58)),
      step = W.length / n;
    for (let j = 0; j < n; j++) {
      const u = step * (j + 0.5);
      opening(out, W, u, floor + 2.1, step * 0.63, Math.min(4.47, w.height * 0.43), {
        d: 0.028,
        glassSlot: 'dark',
        glass: C.shade,
        frameSlot: 'stone',
        frame: C.pale,
        frameDepth: 0.13,
        frameWidth: detail === 3 ? 0.14 : 0,
        sill: detail === 3,
        mullions: detail > 1 ? 1 : 0,
      });
      if (detail > 1) {
        const x = step * j + 0.45;
        fbox(out, 'stone', W, x - 0.24, x + 0.24, floor + 0.73, eave - 0.22, -0.12, 0.31, C.pale);
      }
    }
  }
}

function dome(out, item, detail) {
  const { center, radius, base, crown } = item;
  const y = Y + base,
    peak = Y + crown,
    sides = [12, 18, 32, 44][detail];
  const capHeight = peak - (crown - base) * 0.55;
  const shape = (rows) => rows.map(([y, r]) => [y, radius * r, radius * r]);
  lathe(
    out,
    'cream',
    center,
    shape([
      [y - 2.73, 0.945],
      [capHeight - 0.53, 0.945],
      [capHeight, 0.981],
    ]),
    sides,
    C.wall,
  );
  const rows = [
    [0, 1],
    [0.19, 0.998],
    [0.35, 0.935],
    [0.52, 0.83],
    [0.66, 0.651],
    [0.81, 0.437],
    [0.93, 0.21],
    [0.97, 0.046],
  ];
  lathe(
    out,
    'gold',
    center,
    shape(
      rows
        .filter((_, i) => detail || i % 2 === 0 || i === rows.length - 1)
        .map(([t, r]) => [capHeight + t * (peak - capHeight), r]),
    ),
    sides,
    C.gold,
  );
  lathe(
    out,
    'gold',
    center,
    shape([
      [peak - 0.43, 0.051],
      [peak, 0.018],
    ]),
    7,
    C.trimGold,
  );
  if (detail) {
    const ring = outwardRing(
      Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6,
          r = radius * 0.947;
        return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
      }),
    );
    for (let i = 0; i < ring.length; i++) {
      const W = wallFace(ring[i], ring[(i + 1) % ring.length]);
      opening(
        out,
        W,
        W.length * 0.5,
        y + 0.5,
        W.length * 0.46,
        Math.min(4.11, capHeight - y - 1.03),
        {
          head: 'round',
          glassSlot: 'dark',
          glass: C.shade,
          frameSlot: 'stone',
          frame: C.pale,
          frameWidth: detail > 1 ? 0.086 : 0,
          frameDepth: 0.17,
          d: 0.052,
          sill: false,
        },
      );
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const w of site.wings) wing(out, w, detail);
  for (const d of site.domes) dome(out, d, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
