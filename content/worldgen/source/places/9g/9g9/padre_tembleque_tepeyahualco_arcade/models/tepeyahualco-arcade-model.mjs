import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  aqueductBuilders,
  surfaces,
} from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
const arcade = aqueductBuilders(site);

const masonry = rgb('a59177');
const shade = rgb('8f8476');
const dressed = rgb('b8a591');
const adobe = rgb('a38a68');
const plaster = rgb('e4ded2');
const niche = rgb('8fa6b0');

/**
 * What stands under the arches of the ravine, after a photograph from the railway: the low arch across the
 * main bay with a small white shrine on it, and the rest of the adobe wall on which the arches were built.
 */
function ravine(out, tier) {
  const { P } = facade(site.north, site.axis);
  const main = site.bays[site.mainArch];
  const [a, b] = [main.center - main.clearWidth / 2 - 0.3, main.center + main.clearWidth / 2 + 0.3];
  const [d, top, foot] = [site.deckWidth / 2 - 0.08, 1.35, Math.min(...site.pierBases)];
  const [half, crown] = [6.6, -0.85];
  const steps = tier === 0 ? 2 : tier === 1 ? 6 : 12;
  const ring = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / steps);
    return [main.center + half * Math.cos(t), crown - half + half * Math.sin(t)];
  });
  const side = (points, slot, color, v = d) => {
    for (const s of [1, -1]) {
      const at = points.map(([u, y]) => P(u, y, s * v));
      quad4(out, slot, ...(s < 0 ? at.reverse() : at), color);
    }
  };
  side([[a, foot], [ring[0][0], foot], [ring[0][0], top], [a, top]], 'rubble', masonry);
  side([[ring[steps][0], foot], [b, foot], [b, top], [ring[steps][0], top]], 'rubble', masonry);
  for (let i = 0; i < steps; i++) {
    const [p, q] = [ring[i], ring[i + 1]];
    side([p, q, [q[0], top], [p[0], top]], 'rubble', masonry);
    quad4(out, 'ashlar', P(...q, d), P(...p, d), P(...p, -d), P(...q, -d), shade);
    if (tier === 2) {
      const wide = ([u, y]) => [
        main.center + (u - main.center) * 1.1,
        crown - half + (y - crown + half) * 1.1,
      ];
      side([p, q, wide(q), wide(p)], 'ashlar', dressed, d + 0.05);
    }
  }
  for (const [u, s] of [[ring[0][0], 1], [ring[steps][0], -1]]) {
    const wall = [P(u, foot, d), P(u, foot, -d), P(u, crown - half, -d), P(u, crown - half, d)];
    quad4(out, 'ashlar', ...(s < 0 ? wall.reverse() : wall), shade);
  }
  quad4(out, 'rubble', P(a, top, d), P(b, top, d), P(b, top, -d), P(a, top, -d), shade);
  const frame = facade(site.north, site.axis);
  if (tier === 2) fbox(out, 'ashlar', frame, a + 0.3, b - 0.3, top - 0.1, top + 0.08, -d - 0.12, d + 0.12, dressed);

  // The shrine: white, with a blue niche to the east and a small gabled roof.
  const [u0, u1, eaves, peak, z] = [main.center - 1.5, main.center + 1.5, 4.5, 6, 0.75];
  if (tier === 0) fbox(out, 'ashlar', frame, u0, u1, top, 5.3, -z, z, plaster);
  else {
    fbox(out, 'ashlar', frame, u0, u1, top, eaves, -z, z, plaster);
    tri(out, 'ashlar', P(u0, eaves, z), P(u1, eaves, z), P(main.center, peak, z), plaster);
    tri(out, 'ashlar', P(u1, eaves, -z), P(u0, eaves, -z), P(main.center, peak, -z), plaster);
    const [m, e] = [main.center, 0.22];
    for (const s of [-1, 1]) {
      const low = m + s * 1.75;
      for (const lift of [0, 0.16]) {
        const roof = [P(low, eaves - 0.2 + lift, z + e), P(low, eaves - 0.2 + lift, -z - e), P(m, peak + 0.05 + lift, -z - e), P(m, peak + 0.05 + lift, z + e)];
        quad4(out, 'rubble', ...(s * (lift ? 1 : -1) < 0 ? roof.reverse() : roof), shade);
      }
    }
    if (tier === 2) {
      const f = [[-0.8, 0.5], [0.8, 0.5], [0.8, 2], [0.45, 2.6], [-0.45, 2.6], [-0.8, 2]].map(([u, y]) =>
        P(m - u, top + y, -z - 0.03),
      );
      quad4(out, 'ashlar', f[0], f[1], f[2], f[5], niche);
      quad4(out, 'ashlar', f[5], f[2], f[3], f[4], niche);
    }
  }

  // The adobe wall in the bay north of the main arch, on a stone foot, with a ragged top.
  const bay = site.bays[site.mainArch - 1];
  const [l, r] = [bay.center - bay.clearWidth / 2 - 0.3, bay.center + bay.clearWidth / 2 + 0.3];
  const rag = tier === 0 ? [-1.2, -2.2] : [0.2, -1.5, -2.6, -2.1, -2, -1.9];
  const seat = bay.grade + 3.4;
  const w = 0.55;
  side([[l, foot], [r, foot], [r, seat - 1.6], [l, seat]], 'rubble', masonry, w + 0.15);
  quad4(out, 'rubble', P(l, seat, w + 0.15), P(r, seat - 1.6, w + 0.15), P(r, seat - 1.6, -w - 0.15), P(l, seat, -w - 0.15), masonry);
  for (let i = 1; i < rag.length; i++) {
    const at = (k) => l + ((r - l) * k) / (rag.length - 1);
    const low = (k) => seat - (1.6 * k) / (rag.length - 1);
    const [p, q] = [[at(i - 1), rag[i - 1]], [at(i), rag[i]]];
    side([[p[0], low(i - 1)], [q[0], low(i)], q, p], 'channel', adobe, w);
    quad4(out, 'channel', P(...p, w), P(...q, w), P(...q, -w), P(...p, -w), adobe);
  }
}
/** The second stone band of the tall piers, where the arches spring. */
function bands(out) {
  const frame = facade(site.north, site.axis);
  for (let i = 1; i < site.pierBases.length - 1; i++) {
    if (site.pierBases[i] > -5) continue;
    const [before, after] = [site.bays[i - 1], site.bays[i]];
    const y = Math.max(before.spring, after.spring);
    const [a, b] = [before.center + before.clearWidth / 2, after.center - after.clearWidth / 2];
    const v = site.deckWidth / 2 + 0.1;
    fbox(out, 'ashlar', frame, a - 0.12, b + 0.12, y - 0.22, y, -v, v, dressed);
  }
}
const withRavine = (build, tier) => (out) => {
  build(out);
  ravine(out, tier);
  if (tier === 2) bands(out);
};
export const buildDistrict = withRavine(arcade.buildDistrict, 1);
export const buildStreet = withRavine(arcade.buildStreet, 2);
export const buildCloseup = withRavine(arcade.buildCloseup, 2);
export const buildMaster = withRavine(arcade.buildMaster, 2);

/** Crown of the arches along the arcade: even in the valley, a little higher at both ends. */
const crownLine = [0, 4, 63, site.bays.length - 1].map((i) => {
  const { center, spring, rise } = site.bays[i];
  return [center, spring + rise * 0.94];
});
crownLine[0][0] = 0;
crownLine.at(-1)[0] = site.span;
function crown(u) {
  let i = 1;
  while (i < crownLine.length - 1 && u > crownLine[i][0]) i++;
  const [[a, h], [b, k]] = [crownLine[i - 1], crownLine[i]];
  return h + ((k - h) * (u - a)) / (b - a);
}

/**
 * From afar, inside 1,000 triangles for 68 bays: straight-sided arches of three pieces with the
 * sides of the piers. All crowns share one long underside. The shared skyline level leaves the pier
 * sides and undersides out, and one saw through the piers. The haunches have no underside; the
 * stone is two-sided there (spec.json).
 */
export function buildSkyline(out) {
  const { P } = facade(site.north, site.axis);
  const d = site.deckWidth / 2;
  const top = (u) => site.deckStart + site.deckSlope * u;
  /** A face on both sides of the arcade, from [distance, height] corners. */
  const both = (corners, color, spread = 0) => {
    for (const v of [d, -d]) {
      const at = corners.map(([u, y, low]) => P(u, y, v + (low ? Math.sign(v) * spread : 0)));
      quad4(out, 'rubble', ...(v < 0 ? at.reverse() : at), color);
    }
  };
  site.pierBases.forEach((base, i) => {
    const [before, after] = [site.bays[i - 1], site.bays[i]];
    const left = before ? before.center + before.clearWidth / 2 : 0;
    const right = after ? after.center - after.clearWidth / 2 : site.span;
    const [a, b] = [left - (before ? 0.26 : 0), right + (after ? 0.26 : 0)];
    const springs = [before, after].filter(Boolean).map(({ spring }) => spring);
    const spring = Math.min(...springs);
    const inner = before ? left - before.clearWidth / 4 : 0;
    const outer = after ? right + after.clearWidth / 4 : site.span;
    const [low, high] = [
      [a, base, true],
      [b, base, true],
    ];
    both([low, high, [right, spring], [left, spring]], masonry, 0.2);
    both([[left, spring], [right, spring], [outer, crown(outer)], [inner, crown(inner)]], masonry);
    const wide = d + 0.2;
    quad4(out, 'rubble', P(a, base, -wide), P(a, base, wide), P(left, spring, d), P(left, spring, -d), shade);
    quad4(out, 'rubble', P(b, base, wide), P(b, base, -wide), P(right, spring, -d), P(right, spring, d), shade);
  });
  for (let i = 1; i < crownLine.length; i++) {
    const [[a, h], [b, k]] = [crownLine[i - 1], crownLine[i]];
    both([[a, h], [b, k], [b, top(b) - 0.2], [a, top(a) - 0.2]], masonry);
    quad4(out, 'rubble', P(b, k, d), P(a, h, d), P(a, h, -d), P(b, k, -d), shade);
  }
  const v = d + 0.036;
  const [t0, t1, e] = [top(0), top(site.span), site.span];
  quad4(out, 'ashlar', P(0, t0 - 0.32, v), P(e, t1 - 0.32, v), P(e, t1, v), P(0, t0, v), dressed);
  quad4(out, 'ashlar', P(e, t1 - 0.32, -v), P(0, t0 - 0.32, -v), P(0, t0, -v), P(e, t1, -v), dressed);
  quad4(out, 'ashlar', P(0, t0, v), P(e, t1, v), P(e, t1, -v), P(0, t0, -v), dressed);
  ravine(out, 0);
}
