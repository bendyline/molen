import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const rangeSurfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.93 },
  window: { slot: 'window', graph: 'window_grid', roughness: 0.77 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
};
const C = {
  brick: rgb('a68570'),
  base: rgb('a59d87'),
  pale: rgb('b6b4a4'),
  red: rgb('915e4b'),
  blue: rgb('728384'),
  glazing: rgb('586663'),
  wood: rgb('ab9e8c'),
};

export function lowRange(out, p, detail) {
  const { ring, foundation, grade: g, eave, rise, center, axis } = p;
  const h = g + eave,
    roof = p.roof === 'weathered-red' ? C.red : p.roof === 'weathered-blue' ? C.blue : C.pale;
  extrude(out, 'brick', ring, foundation, h, C.brick, { topSlot: 'roof', topColor: roof });
  const normal = [-axis[1], axis[0]];
  const project = (p, d) => p.reduce((s, x, i) => s + (x - center[i]) * d[i], 0);
  const u = ring.map((p) => project(p, axis)),
    v = ring.map((p) => project(p, normal));
  const [a, b] = [Math.min(...u), Math.max(...u)],
    [lo, hi] = [Math.min(...v), Math.max(...v)];
  const p3 = (t, k) => center.map((x, i) => x + t * axis[i] + k * normal[i]);
  if (ring.length < 6)
    gableRoof(
      out,
      'roof',
      p3(a, (lo + hi) * 0.5),
      p3(b, (lo + hi) * 0.5),
      hi - lo,
      h - 0.022,
      h + rise,
      roof,
      { overhang: detail ? 0.26 : 0.08, endSlot: 'brick', endColor: C.brick },
    );
  else extrude(out, 'roof', ring, h - 0.043, h + rise * 0.28, roof);
  if (!detail) return;
  const R = outwardRing(ring);
  for (const [i, p] of R.entries()) {
    const F = wallFace(p, R[(i + 1) % R.length]);
    if (F.length < 2.91) continue;
    const n = Math.max(1, Math.round(F.length / (detail > 1 ? 3.23 : 5.96)));
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n,
        w = Math.min(0.77, (F.length / n) * 0.31);
      const y = g + 0.59;
      quad4(
        out,
        'window',
        F.P(u - w, y, 0.025),
        F.P(u + w, y, 0.025),
        F.P(u + w, y + 1.35, 0.025),
        F.P(u - w, y + 1.35, 0.025),
        C.glazing,
      );
      if (detail > 1)
        fbox(
          out,
          'timber',
          F,
          u - w - 0.205,
          u - w - 0.105,
          g + 0.04,
          h - 0.076,
          0.015,
          0.12,
          C.wood,
        );
    }
  }
}
