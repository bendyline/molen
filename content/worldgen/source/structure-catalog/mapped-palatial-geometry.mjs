import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.89 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.73 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
};
const C = {
  ivory: rgb('cfccbc'),
  ochre: rgb('c9aa6b'),
  pink: rgb('c88f81'),
  trim: rgb('dfd6c2'),
  jade: rgb('748e73'),
  roof: rgb('b4b4a6'),
  green: rgb('788571'),
  stone: rgb('a8a18f'),
  glass: rgb('55676a'),
  wood: rgb('615344'),
};
const styles = {
  beylerbeyi_palace: {
    wall: C.ivory,
    roof: C.roof,
    band: 1.34,
    bay: 3.4,
    window: 1.43,
    floors: [
      [1.56, 2.8],
      [5.15, 3.34],
      [9.46, 2.72],
    ],
    head: 'round',
  },
  kadriorg_palace: {
    wall: C.pink,
    roof: C.jade,
    band: 1.25,
    bay: 3.14,
    window: 1.34,
    floors: [
      [1.63, 2.18],
      [4.86, 3.14],
      [8.47, 1.59],
    ],
    head: 'tudor',
  },
  kremlin_armoury: {
    wall: C.ochre,
    roof: C.green,
    band: 2.48,
    bay: 4.03,
    window: 1.89,
    floors: [
      [3.22, 3.7],
      [8.58, 7.72],
    ],
    head: 'round',
  },
};
const xyz = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];

function capRoof(out, r, g, color) {
  const { u, v, mid, hip, origin, axis, cross, top, peak } = r;
  const height = (p) => {
    const x = (p[0] - origin[0]) * axis[0] + (p[1] - origin[1]) * axis[1];
    const z = (p[0] - origin[0]) * cross[0] + (p[1] - origin[1]) * cross[1];
    const side = 1 - Math.abs(z - mid) / ((v[1] - v[0]) * 0.5);
    const end = Math.min((x - u[0]) / hip, (u[1] - x) / hip);
    return g + top + Math.max(0, Math.min(1, side, end)) * (peak - top);
  };
  for (const [ring, ...holes] of r.cells) {
    if (!out.addCap('roof', 'metric:uv', ring, holes, height, [0, 1, 0], (p) => p, color))
      throw new Error('Palace roof could not be triangulated');
  }
  const ring = outwardRing(r.outline);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const a = xyz(p, g + top),
      b = xyz(q, g + top),
      c = xyz(q, height(q)),
      d = xyz(p, height(p));
    tri(out, 'wall', a, b, c, color);
    tri(out, 'wall', a, c, d, color);
  }
}

function walls(out, outline, foundation, grade, eave, style, detail, small = false) {
  const ring = outwardRing(outline),
    band = small ? 0.69 : style.band;
  extrude(out, 'base', ring, foundation, grade + band, C.stone);
  extrude(out, 'wall', ring, grade + band - 0.03, eave, style.wall, { top: false });
  for (const [i, p] of ring.entries()) {
    const w = wallFace(p, ring[(i + 1) % ring.length]);
    if (w.length < (detail ? 1.87 : 3.23)) continue;
    const span = detail ? style.bay : style.bay * 1.58;
    const n = Math.max(1, Math.round(w.length / span));
    if (detail) {
      fbox(out, 'trim', w, 0.01, w.length - 0.01, eave - 0.56, eave - 0.17, -0.039, 0.29, C.trim);
      fbox(
        out,
        'trim',
        w,
        0.01,
        w.length - 0.01,
        grade + band - 0.12,
        grade + band + 0.08,
        -0.026,
        0.19,
        C.trim,
      );
    }
    const rows = small
      ? [
          [1.22, 2.12],
          [3.97, 1.27],
        ]
      : style.floors;
    for (let k = 0; k < n; k++) {
      const u = (w.length * (k + 0.5)) / n;
      for (const [floor, [y, h]] of rows.entries()) {
        if (eave - grade - y < h + 0.13 || (!detail && floor === 2)) continue;
        const width = Math.min(style.window, (w.length / n) * 0.6);
        opening(out, w, u, grade + y, width, h, {
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          d: 0.025,
          head: detail ? style.head : 'flat',
          frameWidth: detail === 3 || (detail === 2 && floor > 0) ? 0.143 : 0,
          frameDepth: 0.13,
          sill: detail > 1,
          mullions: detail === 3 ? 1 : 0,
        });
      }
      if (detail) {
        const x = (w.length * k) / n;
        fbox(
          out,
          'trim',
          w,
          Math.max(0, x - 0.067),
          Math.min(w.length, x + 0.225),
          grade + band + 0.07,
          eave - 0.24,
          -0.025,
          0.122,
          C.trim,
        );
      }
    }
  }
}

function entry(out, site, detail) {
  const { grade: g, front, axis } = site;
  const f = facade(front, axis);
  const isKadriorg = site.id === 'kadriorg_palace';
  const width = isKadriorg ? 4.29 : 5.11;
  for (let i = 0; i < 5; i++)
    fbox(
      out,
      'base',
      f,
      -width,
      width,
      g - 0.24,
      g + 0.25 * (i + 1),
      -0.14,
      3.19 - 0.51 * i,
      C.stone,
    );
  if (!detail) return;
  opening(out, f, 0, g + 1.28, isKadriorg ? 2.36 : 2.87, 3.59, {
    d: 0.039,
    head: 'round',
    glassSlot: 'wood',
    glass: C.wood,
    frameSlot: 'trim',
    frame: C.trim,
    frameWidth: 0.21,
    frameDepth: 0.14,
    sill: false,
  });
  if (isKadriorg) {
    for (const u of [-3.73, -1.24, 1.24, 3.73])
      fbox(out, 'trim', f, u - 0.16, u + 0.16, g + 1.25, g + 4.31, 1.73, 2.04, C.trim);
    fbox(out, 'trim', f, -width, width, g + 4.26, g + 4.76, -0.21, 2.22, C.trim);
  }
}

export function buildMappedPalace(output, site, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const style = styles[site.id],
    g = site.grade;
  walls(out, site.outline, site.foundation, g, g + site.roofs[0].top, style, detail);
  for (const p of site.ranges)
    walls(out, p.ring, p.foundation, p.grade, p.grade + 6.13, style, detail, true);
  for (const roof of site.roofs) capRoof(out, roof, g, style.roof);
  if (site.id !== 'kremlin_armoury') entry(out, site, detail);
}
