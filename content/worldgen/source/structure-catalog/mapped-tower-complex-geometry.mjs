import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall, glazedLoft } from './curtain-wall-landmark-geometry.mjs';

export const towerComplexSurfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.51 },
  panel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.71 },
  concrete: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.69 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.87 },
};
const C = {
  glass: [rgb('58717b'), rgb('667e87'), rgb('71868b')],
  steel: rgb('c3c5bc'),
  sail: rgb('a7b7bd'),
  tip: rgb('55616b'),
  concrete: rgb('aba598'),
  roof: rgb('9a9c93'),
  pale: rgb('d3d4ca'),
};

function building(out, site, part, detail, index) {
  const { ring, center, top } = part;
  const y = site.grade;
  const colours = index === 0 ? C.glass : [C.glass[2], C.glass[1]];
  const levels = [[y - 0.66], [y + top - 3.45], [y + top - 3.06], [y + top]];
  const outline = glazedLoft(
    out,
    ring,
    center,
    levels,
    {
      slot: 'glass',
      frame: 'trim',
      colors: colours,
      frameColor: C.pale,
      bay: index === 0 ? 2.42 : 2.2,
      floor: index === 0 ? 4.28 : 4.01,
    },
    detail,
  );
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      outline,
      [],
      () => y + top,
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw new Error('The mapped tower roof did not triangulate');
  if (detail)
    for (const [i, p] of outline.entries()) {
      const W = wallFace(p, outline[(i + 1) % outline.length]);
      if (W.length < 3.05) continue;
      const quarters = index === 0 && W.length > 12 ? [0.1, 0.48, 0.9] : [0.17, 0.84];
      for (const u of quarters) {
        const a = W.length * u;
        fbox(out, 'panel', W, a - 0.22, a + 0.22, y + 27.03, y + top - 0.08, 0, 0.22, C.steel);
      }
    }
}

function sail(out, site, part, detail, index) {
  const { ring, center, top, bottom } = part;
  const outline = outwardRing(ring);
  const dir = site.axis.map((v) => v * (index === 0 ? 1 : -1));
  const inside = Math.max(
    ...ring.map((p) => p.reduce((s, v, i) => s + (v - center[i]) * dir[i], 0)),
  );
  // The inner spine stays close to the bridge attachments as the outside walls taper.
  const peak = center.map((v, i) => v + dir[i] * inside * 0.99 + site.cross[i] * 2.8);
  const frames =
    detail > 1
      ? [
          [bottom, 1],
          [45, 0.87],
          [80, 0.71],
          [118, 0.58],
          [151, 0.43],
          [184, 0.29],
          [209, 0.15],
          [top, 0.021],
        ]
      : detail === 1
        ? [
            [bottom, 1],
            [70, 0.77],
            [132, 0.51],
            [188, 0.27],
            [top, 0.021],
          ]
        : [
            [bottom, 1],
            [102, 0.62],
            [188, 0.27],
            [top, 0.021],
          ];
  const pt = (p, [h, s]) => [
    peak[0] + (p[0] - peak[0]) * s,
    site.grade + h,
    peak[1] + (p[1] - peak[1]) * s,
  ];
  for (let j = 1; j < frames.length; j++) {
    const from = frames[j - 1],
      to = frames[j];
    for (const [i, p] of outline.entries()) {
      const q = outline[(i + 1) % outline.length],
        W = wallFace(p, q);
      if (W.length < 0.12) continue;
      const a = pt(p, from),
        b = pt(q, from),
        c = pt(q, to),
        d = pt(p, to);
      if (to[0] === top && from[0] > 184) {
        tri(out, 'panel', a, b, c, C.tip);
        tri(out, 'panel', a, c, d, C.tip);
      } else {
        glassWall(out, 'glass', [a, b, c, d], 2.45, 3.67, C.sail);
      }
      if (detail < 2) continue;
      const rows = Math.floor((to[0] - from[0]) / 7.34);
      const shift = [W.normal[0] * 0.042, 0.015, W.normal[1] * 0.042];
      for (let k = 1; k <= rows; k++) {
        const t = k / (rows + 0.12);
        const mix = (ab, cd) => ab.map((v, i) => v + (cd[i] - v) * t + shift[i]);
        const l = mix(a, d),
          r = mix(b, c);
        const L = [l[0], l[1] + 0.16, l[2]],
          R = [r[0], r[1] + 0.16, r[2]];
        tri(out, 'trim', l, r, R, C.pale);
        tri(out, 'trim', l, R, L, C.pale);
      }
    }
  }
  const cap = outline.map((p) => {
    const [x, , z] = pt(p, frames.at(-1));
    return [x, z];
  });
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      cap,
      [],
      () => site.grade + top,
      [0, 1, 0],
      (p) => p,
      C.tip,
    )
  )
    throw new Error('The sail tip did not triangulate');
}

function turbines(out, site, detail) {
  const H = site.grade;
  for (const [i, b] of site.bridges.entries()) {
    const frame = facade(site.origin, site.axis);
    const [a, z] = b.span;
    const h = H + b.start + 3.12;
    fbox(
      out,
      'trim',
      frame,
      a - 0.85,
      z + 0.85,
      h - 0.94,
      h + 0.94,
      b.v - 1.07,
      b.v + 0.98,
      C.steel,
    );
    if (detail) {
      fbox(
        out,
        'concrete',
        frame,
        a - 0.3,
        z + 0.3,
        h - 0.37,
        h + 0.37,
        b.v - 0.89,
        b.v - 0.28,
        C.concrete,
      );
    }
    const u = (a + z) * 0.5;
    const depth = b.v + 2.58;
    fbox(out, 'panel', frame, u - 1.05, u + 1.05, h + 0.04, h + 1.76, b.v + 0.18, depth, C.pale);
    const P = (a, h0, v) => frame.P(u + a, h + 1.1 + h0, v);
    for (let blade = 0; blade < 3; blade++) {
      const angle = (blade * Math.PI * 2) / 3 + 0.41 + i * 0.22;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const at = (r, w, d) => P(r * c - w * s, r * s + w * c, d);
      const points = [
        at(0.68, -0.76, depth + 0.04),
        at(7.5, -0.54, depth + 0.12),
        at(14.7, -0.08, depth + 0.31),
        at(14.21, 0.17, depth + 0.29),
        at(5.05, 0.99, depth + 0.12),
        at(0.71, 0.76, depth),
      ];
      const center = points[0];
      for (let j = 1; j < points.length - 1; j++) {
        tri(out, 'trim', center, points[j], points[j + 1], C.pale);
        tri(out, 'trim', center, points[j + 1], points[j], C.pale);
      }
    }
  }
}

export function buildMappedTowerComplex(output, site, detail) {
  const out = withFootprintCaps(output);
  for (const p of site.docks)
    extrude(out, 'concrete', p.ring, site.foundation, site.grade + p.height, C.concrete, {
      topSlot: 'roof',
      topColor: C.roof,
    });
  for (const [i, part] of site.towers.entries()) {
    if (site.sails) sail(out, site, part, detail, i);
    else building(out, site, part, detail, i);
  }
  if (site.sails) turbines(out, site, detail);
}
