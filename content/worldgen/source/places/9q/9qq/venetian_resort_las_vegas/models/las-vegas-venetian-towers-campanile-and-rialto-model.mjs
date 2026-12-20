import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.92 },
  cream: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.61 },
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.93 },
  spire: { slot: 'roof', graph: 'metal_copper', roughness: 0.88 },
};
const y = site.grade;
const C = {
  wall: rgb('dfc7a6'),
  trim: rgb('ead7b9'),
  stone: rgb('b6a891'),
  brick: rgb('a2664e'),
  roof: rgb('a49c8c'),
  glass: rgb('67818b'),
  spire: rgb('778f81'),
};
function towers(out, detail) {
  for (const t of site.towers) {
    const rim = outwardRing(t.ring),
      top = y + t.height;
    extrude(out, 'pale', rim, y + 14.26, top, C.wall, { topSlot: 'roof', topColor: C.roof });
    for (const [i, p] of rim.entries()) {
      const W = wallFace(p, rim[(i + 1) % rim.length]);
      if (W.length < 3.21) continue;
      const n = detail === 0 ? 1 : Math.max(1, Math.min(17, Math.round(W.length / 5.7)));
      const base = y + 18.1,
        cap = top - 5.3;
      for (let j = 0; j < n; j++) {
        const a = ((j + 0.15) * W.length) / n,
          b = ((j + 0.85) * W.length) / n;
        glassWall(
          out,
          'glass',
          [W.P(a, base, 0.029), W.P(b, base, 0.029), W.P(b, cap, 0.029), W.P(a, cap, 0.029)],
          2.52,
          3.64,
          C.glass,
        );
        if (detail >= 2 && j + 1 < n)
          fbox(out, 'cream', W, b + 0.04, b + 0.37, base - 0.44, cap + 0.19, -0.13, 0.31, C.trim);
      }
    }
    if (detail) ribbon(out, 'cream', rim, top - 1.76, top - 0.16, C.trim, { offset: 0.27 });
  }
}
function bellTower(out, detail) {
  const ring = outwardRing(site.camp),
    base = y + 71.46,
    head = y + 82.35;
  extrude(out, 'brick', ring, site.foundation, base, C.brick);
  if (detail) ribbon(out, 'cream', ring, base - 1.62, base - 0.18, C.trim, { offset: 0.41 });
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 1.81) continue;
    openArcade(out, W, {
      bottom: base,
      top: head,
      spring: base + 5.28,
      count: Math.max(1, Math.round(W.length / 4.08)),
      openRatio: 0.36,
      depth: 1.14,
      steps: detail >= 2 ? 7 : 3,
      shallow: detail === 0,
      slot: 'cream',
      color: C.trim,
    });
  }
  extrude(out, 'cream', ring, head, head + 1.18, C.trim);
  const center = ring.reduce((p, q) => p.map((x, i) => x + q[i] / ring.length), [0, 0]);
  const side = wallFace(ring[1], ring[2]).along;
  const cross = [-side[1], side[0]];
  const rim = outwardRing(
    [
      [-6.68, -6.45],
      [6.68, -6.45],
      [6.68, 6.45],
      [-6.68, 6.45],
    ].map(([u, v]) => center.map((x, i) => x + u * side[i] + v * cross[i])),
  );
  const tip = [center[0], y + 96, center[1]];
  for (const [i, p] of rim.entries()) {
    const q = rim[(i + 1) % rim.length];
    tri(out, 'spire', [p[0], head + 1.18, p[1]], [q[0], head + 1.18, q[1]], tip, C.spire);
  }
}
function bridge(out, detail) {
  const { origin, axis, umin, umax } = site.bridgeFrame,
    ring = outwardRing(site.bridge);
  const nose = (p) => (p[0] - origin[0]) * axis[0] + (p[1] - origin[1]) * axis[1];
  const h = (p) => {
    const t = (nose(p) - umin) / (umax - umin);
    return Math.max(0, 4 * t * (1 - t));
  };
  const Y = (p) => y + 1.46 + 5.12 * h(p);
  if (!out.addCap('stone', 'metric:uv', ring, [], Y, [0, 1, 0], (p) => p, C.stone))
    throw new Error('Rialto walkway did not triangulate');
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      W = wallFace(p, q);
    const a = Y(p),
      b = Y(q),
      loA = y - 0.12 + 3.72 * h(p),
      loB = y - 0.12 + 3.72 * h(q);
    quad4(out, 'cream', W.P(0, loA), W.P(W.length, loB), W.P(W.length, b), W.P(0, a), C.trim);
    if (detail && W.length > 1) {
      quad4(
        out,
        'cream',
        W.P(0, a + 0.44, 0.063),
        W.P(W.length, b + 0.44, 0.063),
        W.P(W.length, b + 0.62, 0.063),
        W.P(0, a + 0.62, 0.063),
        C.trim,
      );
      for (let u = 0.36; u < W.length - 0.25; u += 0.77) {
        const hy = a + ((b - a) * u) / W.length;
        fbox(out, 'cream', W, u - 0.046, u + 0.046, hy, hy + 0.59, 0.02, 0.098, C.trim);
      }
    }
  }
}
function palace(out, detail) {
  const rim = outwardRing(site.palace),
    top = y + 19.68;
  extrude(out, 'pale', rim, y + 2.77, top, C.wall, { topSlot: 'roof', topColor: C.roof });
  for (const [i, p] of rim.entries()) {
    const W = wallFace(p, rim[(i + 1) % rim.length]);
    if (W.length < 7) continue;
    const count = Math.max(1, Math.round(W.length / 5.16));
    if (detail) {
      openArcade(out, W, {
        bottom: y + 0.14,
        top: y + 6.12,
        spring: y + 3.39,
        count,
        openRatio: 0.36,
        depth: 0.93,
        steps: detail >= 2 ? 7 : 3,
        shallow: detail === 1,
        slot: 'cream',
        color: C.trim,
      });
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) * W.length) / count;
        glassWall(
          out,
          'glass',
          [
            W.P(u - 0.83, y + 9.05, 0.037),
            W.P(u + 0.83, y + 9.05, 0.037),
            W.P(u + 0.83, y + 13.89, 0.037),
            W.P(u - 0.83, y + 13.89, 0.037),
          ],
          1.82,
          4.1,
          C.glass,
        );
      }
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'pale', site.outline, site.foundation, y + 16.4, C.wall, {
    holes: [site.court],
    topSlot: 'roof',
    topColor: C.roof,
  });
  towers(out, detail);
  bellTower(out, detail);
  bridge(out, detail);
  palace(out, detail);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
