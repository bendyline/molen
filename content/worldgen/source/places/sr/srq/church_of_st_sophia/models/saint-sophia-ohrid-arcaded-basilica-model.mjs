import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  grille: { slot: 'window', graph: 'terracotta_screen', roughness: 0.94, doubleSided: true },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85, metallic: 0.15 },
};

const g = site.grade;
const west = facade(site.origin, site.cross);
const east = facade(site.origin, site.axis);
const at = (u, v) => {
  const [x, , z] = east.P(u, 0, v);
  return [x, z];
};
const p3 = ([x, z], y) => [x, y, z];
const stone = rgb('a69983');
const base = rgb('9a8e78');
const course = rgb('a27660');
const warm = rgb('b49379');
const pale = rgb('b4aa95');
const tile = rgb('a45b44');
const shadow = rgb('403b33');
const blind = rgb('8a7460');

function rect(u0, u1, v0, v1) {
  return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
}

function column(out, F, u, y, spring, depth, width, level) {
  const [x, , z] = F.P(u, 0, depth);
  if (!level) {
    fbox(
      out,
      'ashlar',
      F,
      u - width * 0.5,
      u + width * 0.5,
      y,
      spring,
      depth - width * 0.5,
      depth + width * 0.5,
      pale,
    );
    return;
  }
  const r = width / 2;
  lathe(
    out,
    'ashlar',
    [x, z],
    [
      [y, r, r],
      [y + 0.15, r, r],
      [y + 0.27, r * 0.77, r * 0.77],
      [spring - 0.22, r * 0.69, r * 0.69],
      [spring - 0.06, r * 1.05, r * 1.05],
      [spring, r * 1.05, r * 1.05],
    ],
    level >= 2 ? 10 : 6,
    pale,
    { capTop: false },
  );
}

function arcade(out, F, openings, floor, spring, top, width, depth, level) {
  const half = width * 0.5;
  const edge = openings[0] - half;
  const far = openings.at(-1) + half;
  fbox(out, 'stone', F, edge - 0.13, far + 0.13, spring + half + 0.015, top, -depth, 0, stone);
  let previous = edge - 0.13;
  for (const u of openings) {
    const a = u - half;
    if (a - previous > 0.335) {
      fbox(out, 'stone', F, previous, a, floor, spring + half + 0.017, -depth, 0, stone);
    } else if (previous > edge) {
      column(
        out,
        F,
        (a + previous) * 0.5,
        floor,
        spring + 0.06,
        -depth * 0.53,
        Math.max(0.285, a - previous + 0.07),
        level,
      );
      fbox(out, 'brick', F, previous, a, spring - 0.06, spring + half + 0.017, -depth, 0, course);
    }
    previous = u + half;
    const arch = roundArch(half, [3, 6, 10, 14][level]);
    for (let j = 1; j < arch.length; j++) {
      const [[a, h], [b, H]] = arch.slice(j - 1, j + 1);
      const A = F.P(u + a, spring + h, 0),
        B = F.P(u + b, spring + H, 0);
      const C = F.P(u + b, spring + H, -depth),
        D = F.P(u + a, spring + h, -depth);
      const fill = spring + half + 0.025;
      quad4(out, 'brick', A, B, F.P(u + b, fill, 0), F.P(u + a, fill, 0), warm);
      quad4(out, 'ashlar', D, C, B, A, pale);
      if (level)
        quad4(out, 'stone', C, D, F.P(u + a, fill, -depth), F.P(u + b, fill, -depth), stone);
      if (level < 2) continue;
      const scale = (half + 0.12) / half;
      quad4(
        out,
        'brick',
        F.P(u + a, spring + h, 0.036),
        F.P(u + b, spring + H, 0.036),
        F.P(u + b * scale, spring + H * scale, 0.037),
        F.P(u + a * scale, spring + h * scale, 0.037),
        course,
      );
    }
  }
}

function decorativeArch(out, F, u, y, width, height, level, which) {
  const pane = which === 'screen' ? 'grille' : 'shadow';
  opening(out, F, u, y, width, height, {
    head: 'round',
    glassSlot: pane,
    frameSlot: 'brick',
    glass: which === 'blind' ? blind : shadow,
    frame: course,
    frameWidth: level >= 2 ? 0.12 : 0,
    frameDepth: 0.094,
    sill: false,
    d: which === 'screen' ? 0.047 : 0.013,
  });
}

function gallery(out, level) {
  const { low, high, depth, towers } = site.gallery;
  const nave = high - 6.44;
  const facet = low + 6.44;
  const middle = (nave + facet) * 0.5;
  const width = nave - facet;
  const top = g + 11.76;
  const floor = g + 0.22;
  const stoneCourt = rect(0.014, depth, low, high);
  extrude(out, 'stone', stoneCourt, site.foundation, floor, stone, {
    topSlot: 'ashlar',
    topColor: base,
  });
  // The loggias terminate at the basilica wall. Their fronts remain open.
  fbox(out, 'stone', west, facet, nave, floor, top, -depth, -depth + 0.62, rgb('6d6255'));
  for (const [left, right] of [
    [low, facet],
    [nave, high],
  ]) {
    fbox(out, 'stone', west, left, right, floor - 0.01, top, -depth, 0, stone);
    if (level) {
      decorativeArch(out, west, (left + right) * 0.5, g + 6.12, 3.81, 3.31, level, 'blind');
      for (const off of [-0.61, 0.61]) {
        decorativeArch(
          out,
          west,
          (left + right) * 0.5 + off,
          g + 6.34,
          0.83,
          1.83,
          level,
          'screen',
        );
      }
      if (left < 0)
        decorativeArch(out, west, (left + right) * 0.5, floor, 1.53, 2.91, level, 'screen');
    }
  }
  const lower = Array.from({ length: 8 }, (_, i) => facet + (width * (i + 0.5)) / 8);
  arcade(out, west, lower, floor, g + 2.35, g + 3.98, width / 8 - 0.38, 1.14, level);
  fbox(out, 'stone', west, facet, nave, g + 3.98, g + 6.51, -1.16, 0, stone);
  fbox(out, 'ashlar', west, facet, nave, g + 6.31, g + 6.53, -depth, 0.086, pale, {
    bottom: level > 0,
  });
  const upper = Array.from({ length: 4 }, (_, i) => {
    const q = facet + (width * (i + 0.5)) / 4;
    return [q - 1.28, q, q + 1.28];
  }).flat();
  arcade(out, west, upper, g + 6.53, g + 9.42, g + 10.83, 1.12, 0.83, level);
  fbox(out, 'stone', west, facet, facet + 0.92, floor, g + 3.98, -1.12, -0.028, stone);
  fbox(out, 'stone', west, nave - 0.92, nave, floor, g + 3.98, -1.12, -0.028, stone);
  // End pilasters close the edges of the arcade walls against the square tower bases.
  fbox(out, 'stone', west, facet, upper[0] - 0.57, g + 6.53, g + 10.83, -0.85, -0.002, stone);
  fbox(out, 'stone', west, upper.at(-1) + 0.57, nave, g + 6.53, g + 10.83, -0.85, -0.002, stone);
  fbox(out, 'stone', west, low, high, g + 10.83, top, -depth, 0.005, stone, {
    bottom: level > 0,
  });
  if (level)
    fbox(out, 'brick', west, low, high, top - 0.31, top - 0.087, -depth - 0.05, 0.14, course);
  gableRoof(out, 'tile', at(depth * 0.5, low), at(depth * 0.5, high), depth, top, g + 13.33, tile, {
    overhang: 0.32,
    endSlot: 'stone',
    endColor: stone,
  });
  if (level >= 2) {
    const n = level === 3 ? 18 : 14;
    for (let i = 0; i < n; i++) {
      const u = middle - width * 0.5 + (width * (i + 0.5)) / n;
      decorativeArch(out, west, u, g + 4.51, 0.78, 1.23, level, 'blind');
    }
  }
  for (const c of towers) tower(out, c, level);
}

function tower(out, c, level) {
  const rotation = Math.PI / 8 + Math.atan2(site.axis[1], site.axis[0]);
  const ring = (r) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = rotation + (i * Math.PI) / 4;
      return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    });
  const walls = ring(3.3);
  extrude(out, 'stone', walls, g + 11.34, g + 16.41, stone, { top: false });
  lathe(
    out,
    'tile',
    c,
    [
      [g + 16.4, 3.5, 3.5],
      [g + 17.47, 0.13, 0.13],
      [g + 17.52, 0, 0],
    ],
    8,
    tile,
    { rotation },
  );
  const C = facade(c, site.cross);
  fbox(out, 'iron', C, -0.056, 0.056, g + 17.39, g + 18.31, -0.055, 0.055, shadow, {
    bottom: true,
  });
  fbox(out, 'iron', C, -0.287, 0.287, g + 17.91, g + 18.02, -0.055, 0.055, shadow, {
    bottom: true,
  });
  if (!level) return;
  const ordered = outwardRing(walls);
  for (let i = 0; i < ordered.length; i++) {
    const F = wallFace(ordered[i], ordered[(i + 1) % ordered.length]);
    ornamentalPanel(out, F, g + 13.56, g + 16.36, i, level);
  }
}

function ornamentalPanel(out, F, y, eave, i, level) {
  fbox(out, 'brick', F, 0, F.length, eave - 0.125, eave + 0.032, -0.09, 0.081, course);
  if (level === 1 && i % 2) return;
  decorativeArch(out, F, F.length * 0.5, y, F.length * 0.64, 2.41, level, 'blind');
  if (!(i % 2)) decorativeArch(out, F, F.length * 0.5, y + 0.04, 0.64, 1.72, level, 'screen');
}

function northAisle(out, level) {
  const { begin, end, outer, inner, bases, eave, top } = site.aisle;
  const n = bases.length - 1;
  const side = wallFace(at(end, outer), at(begin, outer));
  const L = side.length;
  const depth = inner - outer;
  for (let i = 0; i < n; i++) {
    const y = bases[n - i];
    const v = bases[n - i - 1];
    const a = (L * i) / n,
      b = (L * (i + 1)) / n;
    const A = side.P(a, y, 0.005),
      B = side.P(b, v, 0.005);
    const C = side.P(b, v, -depth - 0.02),
      D = side.P(a, y, -depth - 0.02);
    quad4(out, 'ashlar', A, B, C, D, pale);
    quad4(out, 'stone', side.P(a, site.foundation, 0), side.P(b, site.foundation, 0), B, A, stone);
    if (i > 0 && (level || i % 2 === 0)) column(out, side, a, y, g + eave, -0.28, 0.53, level);
  }
  for (const a of [0, L - 0.77]) {
    fbox(out, 'stone', side, a, a + 0.77, site.foundation, g + eave, -depth, 0, stone);
  }
  fbox(out, 'stone', side, 0, L, g + eave - 0.06, g + eave + 0.2, -0.5, 0.092, stone);
  const d0 = 0.25,
    d1 = -depth - 0.095;
  quad4(
    out,
    'tile',
    side.P(-0.21, g + eave + 0.13, d0),
    side.P(L + 0.21, g + eave + 0.13, d0),
    side.P(L + 0.21, g + top + 0.11, d1),
    side.P(-0.21, g + top + 0.11, d1),
    tile,
  );
  tri(out, 'stone', side.P(0, g + eave, 0), side.P(0, g + eave, d1), side.P(0, g + top, d1), stone);
}

function apse(out, p, level) {
  if (p.eave > 7.29) extrude(out, 'stone', p.curve, g + 7.285, g + p.eave, stone, { top: false });
  const ring = outwardRing(p.curve);
  // The folded roof drains to the curved terracotta eaves.
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) continue;
    tri(out, 'tile', p3(a, g + p.eave), p3(b, g + p.eave), p3(p.center, g + p.ridge), tile);
    if (level >= 2) {
      const F = wallFace(a, b);
      fbox(out, 'brick', F, 0, F.length, g + p.eave - 0.22, g + p.eave, -0.07, 0.038, course);
      if (F.length > 1.1 && i % 2 === 1) {
        decorativeArch(out, F, F.length * 0.49, p.base + 2.02, 0.79, 1.91, level, 'screen');
      }
    }
  }
}

function basilica(out, level) {
  const n = site.nave;
  extrude(out, 'stone', site.eastWall, site.foundation, g + 7.29, stone);
  extrude(
    out,
    'stone',
    rect(n.begin, n.end, n.center - n.half, n.center + n.half),
    g + 7.28,
    g + n.eave,
    stone,
  );
  gableRoof(
    out,
    'tile',
    at(n.begin, n.center),
    at(n.end, n.center),
    n.half * 2,
    g + n.eave,
    g + n.ridge,
    tile,
    {
      overhang: 0.29,
      endSlot: 'stone',
      endColor: warm,
    },
  );
  const south = wallFace(at(n.begin, 10.76), at(n.end, 10.76));
  quad4(
    out,
    'tile',
    south.P(-0.12, g + 7.29, 0.22),
    south.P(south.length + 0.2, g + 7.29, 0.22),
    south.P(south.length + 0.2, g + 8.88, -4.8),
    south.P(-0.12, g + 8.88, -4.8),
    tile,
  );
  northAisle(out, level);
  for (const p of site.apses) apse(out, p, level);
  if (!level) return;
  const clerestory = wallFace(at(n.begin, n.center + n.half), at(n.end, n.center + n.half));
  for (let i = 1; i < 7; i++) {
    decorativeArch(
      out,
      clerestory,
      (clerestory.length * i) / 7,
      g + 9.04,
      0.66,
      1.23,
      level,
      'screen',
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  gallery(mesh, level);
  basilica(mesh, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
