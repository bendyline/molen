import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from './curtain-wall-landmark-geometry.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.54 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.71 },
  pale: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
};
const C = {
  base: rgb('a09687'),
  brick: rgb('9b6e59'),
  limestone: rgb('c4b6a3'),
  granite: rgb('6c5b55'),
  glass: rgb('536573'),
  dark: rgb('455561'),
  darkFrame: rgb('6a7680'),
  bright: rgb('bec1bf'),
  copper: rgb('728979'),
  roof: rgb('8f9695'),
  tip: rgb('cad2cd'),
};
const at = ([x, z], y) => [x, y, z];

function envelope(out, ring, bottom, top, style, detail) {
  const brick = style === 'brick',
    granite = style === 'granite' || style === 'mechanical',
    silver = style.startsWith('silver');
  const cladding = brick ? 'brick' : 'granite';
  if (brick || granite)
    extrude(out, cladding, ring, bottom, top, brick ? C.brick : C.granite, {
      top: false,
      bottom: true,
    });
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]),
      l = f.length;
    if (l < 0.04) continue;
    const high = top - bottom,
      rows = Math.max(1, Math.round(high / (brick ? 3.82 : 4.2)));
    if (brick || granite) {
      if (l < (detail ? 1.8 : 5.16)) continue;
      const n = Math.max(1, Math.round(l / (detail > 1 ? (brick ? 3.21 : 2.78) : 6.7)));
      for (let b = 0; b < n; b++) {
        const u = (l * (b + 0.5)) / n;
        const width = Math.min(0.96, (l / n) * (granite ? 0.27 : 0.31));
        const t = brick ? C.glass : C.dark;
        glassWall(
          out,
          'glass',
          [
            f.P(u - width, bottom + 0.44, 0.023),
            f.P(u + width, bottom + 0.44, 0.023),
            f.P(u + width, top - 0.51, 0.023),
            f.P(u - width, top - 0.51, 0.023),
          ],
          width * 2.08,
          brick ? 3.82 : 4.2,
          t,
        );
        if (detail > 1 && granite && l > 2.4)
          fbox(
            out,
            'granite',
            f,
            u - width - 0.19,
            u - width + 0.041,
            bottom + 0.07,
            top - 0.22,
            -0.04,
            0.162,
            C.granite,
          );
      }
      if ((detail > 1 || (detail === 1 && high > 35)) && l > 2.27) {
        const tint = brick ? C.limestone : C.granite;
        const slot = brick ? 'pale' : 'granite';
        for (const h of [bottom + 0.42, top - 0.31])
          fbox(out, slot, f, 0.01, l - 0.01, h - 0.22, h + 0.14, -0.011, 0.196, tint);
      }
      continue;
    }
    const dark = style === 'dark' || style === 'dark-podium';
    glassWall(
      out,
      'glass',
      [f.P(0, bottom, 0), f.P(l, bottom, 0), f.P(l, top, 0), f.P(0, top, 0)],
      silver ? 1.75 : 2.49,
      3.91,
      dark ? C.dark : C.glass,
    );
    if (l < 2.91 || (!detail && dark)) continue;
    const n = Math.max(
      1,
      Math.floor(l / (silver ? [8.5, 3.12, 1.83, 1.36][detail] : [13.7, 8.11, 4.9, 2.41][detail])),
    );
    for (let k = 0; k < n; k++) {
      const u = (l * (k + 0.5)) / n,
        half = silver ? 0.112 : 0.065;
      fbox(
        out,
        'frame',
        f,
        u - half,
        u + half,
        bottom + 0.03,
        top - 0.02,
        -0.007,
        silver ? 0.22 : 0.115,
        silver ? C.bright : C.darkFrame,
      );
    }
    if (dark && detail > 1) {
      const stripe = detail === 2 ? 4 : 2;
      for (let k = 1; k < rows; k += stripe) {
        const y = bottom + (high * k) / rows;
        quad4(
          out,
          'frame',
          f.P(0.012, y, 0.028),
          f.P(l - 0.012, y, 0.028),
          f.P(l - 0.012, y + 0.115, 0.028),
          f.P(0.012, y + 0.115, 0.028),
          C.darkFrame,
        );
      }
    }
  }
}

function crown(out, part, ring, eave, top, detail) {
  const { center } = part;
  const sections = detail
    ? [
        [0, 1],
        [0.23, 0.8],
        [0.53, 0.53],
        [0.8, 0.255],
        [1, 0.025],
      ]
    : [
        [0, 1],
        [1, 0.025],
      ];
  const p = (q, h, r) =>
    at(
      q.map((x, i) => center[i] + (x - center[i]) * r),
      eave + (top - eave) * h,
    );
  const tint = part.style === 'tip' ? C.tip : C.copper;
  for (let k = 1; k < sections.length; k++) {
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const A = p(a, ...sections[k - 1]),
        B = p(b, ...sections[k - 1]),
        C = p(b, ...sections[k]),
        D = p(a, ...sections[k]);
      tri(out, 'roof', A, B, C, tint);
      tri(out, 'roof', A, C, D, tint);
    }
  }
  return ring.map((q) => q.map((x, i) => center[i] + (x - center[i]) * 0.025));
}

export function buildCladTower(output, site, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const g = site.grade;
  extrude(out, 'footing', site.outline, site.foundation, g + 0.71, C.base);
  for (const p of site.volume) {
    if (!detail && site.id === 'one_worldwide_plaza' && p.top <= 76 && p.id !== site.mapWay)
      continue;
    const top = g + p.top,
      bottom = g + Math.max(0.69, p.bottom),
      eave = top - p.peak;
    const ring = outwardRing(p.ring);
    if (p.style !== 'tip') envelope(out, ring, bottom, eave, p.style, detail);
    const cap = p.peak ? crown(out, p, ring, eave, top, detail) : ring;
    if (
      !out.addCap(
        'roof',
        'metric:uv',
        cap,
        [],
        () => top,
        [0, 1, 0],
        (q) => q,
        p.style === 'tip' ? C.tip : C.roof,
      )
    )
      throw new Error('Office tower cap could not be triangulated');
  }
}
