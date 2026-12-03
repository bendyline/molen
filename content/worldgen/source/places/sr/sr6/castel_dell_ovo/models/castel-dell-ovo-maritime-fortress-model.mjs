import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  tuff: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  coping: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  niche: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.99 },
};

const g = site.grade;
const rock = ['80725f', '8a7760', '998468', '8f795c', '847668'].map(rgb);
const wall = ['ae956e', 'b9a07c', 'a98f68', 'b39a74', 'b4a280'].map(rgb);
const sill = rgb('bca886');
const paving = rgb('a89578');
const tile = rgb('9d5742');
const niche = rgb('353027');
const lengthwise = ([x, z]) =>
  (x - site.origin[0]) * site.axis[0] + (z - site.origin[1]) * site.axis[1];

function topEdges(out, outline, h, level, seed, isSeam = () => false) {
  const ring = outwardRing(outline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const L = F.length;
    if (L < 0.48 || isSeam(a, b)) continue;
    fbox(out, 'tuff', F, 0, L, h - 0.08, h + 0.85, -0.63, -0.007, wall[(i + seed) % 5]);
    if (level >= 2) {
      fbox(out, 'coping', F, 0, L, h + 0.85, h + 0.984, -0.72, 0.035, sill);
    }
  }
}

function seawardFooting(out, level) {
  extrude(out, 'rock', site.outline, site.foundation, g + 0.31, rock[1], {
    topSlot: 'paving',
    topColor: paving,
  });
  for (const { ring } of site.sections.slice(1)) {
    extrude(out, 'rock', ring, g + 0.25, g + 2.2, rock[1], { top: false });
  }
  for (const ring of site.gate.jambs)
    extrude(out, 'rock', ring, g + 0.25, g + 2.2, rock[1], { top: false });
  if (!level) return;
  const ring = outwardRing(site.outline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    if (F.length < 1.42) continue;
    const sea = site.cross[0] * F.normal[0] + site.cross[1] * F.normal[1] > 0.24;
    const n = Math.max(1, Math.ceil(F.length / (level === 3 ? 4.3 : 8.3)));
    const ledge = (j) => (sea ? 0.64 + 0.51 * Math.sin(i + j * 1.468) : 0.19);
    const height = (j) => g + (sea ? 3.43 + 1.28 * Math.sin(i * 1.86 + j * 0.83) : 0.6);
    for (let j = 0; j < n; j++) {
      const a = (F.length * j) / n,
        b = (F.length * (j + 1)) / n;
      const A = F.P(a, site.foundation, ledge(j) + 0.42);
      const B = F.P(b, site.foundation, ledge(j + 1) + 0.42);
      const C = F.P(b, height(j + 1), ledge(j + 1));
      const D = F.P(a, height(j), ledge(j));
      tri(out, 'rock', A, B, C, rock[(i + j) % 5]);
      tri(out, 'rock', A, C, D, rock[(i + j + 1) % 5]);
      quad4(
        out,
        'rock',
        D,
        C,
        F.P(b, height(j + 1) - 0.63, -0.03),
        F.P(a, height(j) - 0.63, -0.03),
        rock[(i + j + 1) % 5],
      );
    }
  }
}

function portal(out, level) {
  const { front, back, span, opening: height, jambs } = site.gate;
  const F = facade(front, site.cross);
  const half = span * 0.5;
  const crown = g + height;
  const spring = crown - half;
  const d = Math.hypot(front[0] - back[0], front[1] - back[1]);
  for (const ring of jambs) extrude(out, 'tuff', ring, g + 2.16, crown, wall[0], { top: false });
  const arch = roundArch(half, [5, 8, 12, 16][level]);
  for (let i = 1; i < arch.length; i++) {
    const [a, h] = arch[i - 1],
      [b, H] = arch[i];
    const A = F.P(a, spring + h, 0),
      B = F.P(b, spring + H, 0);
    const C = F.P(b, spring + H, -d),
      D = F.P(a, spring + h, -d);
    quad4(out, 'tuff', A, B, F.P(b, crown + 0.045, 0), F.P(a, crown + 0.045, 0), wall[i % 5]);
    quad4(out, 'tuff', D, C, B, A, rock[i % 5]);
    if (level < 2) continue;
    const raised = half + 0.29;
    const scale = raised / half;
    quad4(
      out,
      'coping',
      F.P(a, spring + h, 0.085),
      F.P(b, spring + H, 0.085),
      F.P(b * scale, spring + H * scale, 0.085),
      F.P(a * scale, spring + h * scale, 0.085),
      wall[i % 5],
    );
  }
  if (level >= 2) {
    for (const s of [-1, 1]) {
      const c = s * (half + 0.13);
      fbox(out, 'coping', F, c - 0.12, c + 0.12, g + 0.3, spring, -0.12, 0.1, sill);
    }
  }
}

function facadeWindows(out, ring, ceilings, level, seed, isSeam = () => false) {
  if (!level) return;
  const points = outwardRing(ring);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const F = wallFace(a, b);
    if (F.length < 2.09 || isSeam(a, b)) continue;
    const n = Math.max(1, Math.round(F.length / [0, 7.6, 5.62, 4.3][level]));
    for (const [row, y] of ceilings.entries()) {
      for (let j = 0; j < n; j++) {
        if ((i + j * 3 + row + seed) % 7 === 0) continue;
        const width = 0.43 + ((j + i * 2 + row) % 5) * 0.18;
        const z = ((j + 0.44 + ((i + row + seed) % 4) * 0.038) * F.length) / n;
        const y0 = y + ((j + i * 2) % 7) * 0.071;
        const height = width * (1.43 + ((j + seed) % 3) * 0.17);
        opening(out, F, z, y0, width, height, {
          head: level === 3 && (i + j + seed) % 6 === 2 ? 'round' : 'flat',
          glassSlot: 'niche',
          frameSlot: 'coping',
          glass: niche,
          frame: wall[(i + seed) % 5],
          frameWidth: level === 1 ? 0 : 0.115,
          frameDepth: 0.081,
          d: 0.011,
          sill: level >= 2,
        });
      }
    }
  }
}

function battlement(out, section, level, seed) {
  const { ring, h, a, b } = section;
  extrude(out, 'tuff', ring, g + (seed ? 2.16 : site.gate.opening), g + h, wall[seed % 5], {
    topSlot: 'paving',
    topColor: paving,
  });
  if (!level) return;
  const seam = (p, q) =>
    [a, b].some(
      (cut) => Math.abs(lengthwise(p) - cut) < 0.002 && Math.abs(lengthwise(q) - cut) < 0.002,
    );
  topEdges(out, ring, g + h, level, seed, seam);
  const rows = [g + h - 4.1];
  if (level >= 2 && h > 15) rows.push(g + h - 7.8);
  if (level >= 3 && h > 21) rows.push(g + 5.8);
  facadeWindows(out, ring, rows, level, seed, seam);
}

function room(out, p, level, seed) {
  const wallTop = g + p.top - (p.roof === 'gable' ? 1.88 : 0);
  extrude(out, 'tuff', p.ring, g + p.base, wallTop, wall[(seed + 1) % 5], {
    topSlot: p.roof === 'gable' ? 'paving' : 'tile',
    topColor: p.roof === 'gable' ? paving : tile,
    holes: p.holes ?? [],
  });
  if (p.roof === 'gable') {
    const [a, b] = p.ridge;
    gableRoof(out, 'tile', a, b, p.width, wallTop, g + p.top, tile, {
      overhang: 0.16,
      endSlot: 'tuff',
      endColor: wall[(seed + 1) % 5],
    });
  } else if (level) {
    topEdges(out, p.ring, wallTop - 0.28, level, seed);
    for (const hole of p.holes ?? []) topEdges(out, hole, wallTop - 0.38, level, seed + 1);
  }
  if (level >= 2) facadeWindows(out, p.ring, [wallTop - 1.76], level, seed + 2);
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  seawardFooting(mesh, level);
  portal(mesh, level);
  for (const [i, p] of site.sections.entries()) battlement(mesh, p, level, i);
  for (const [i, p] of site.rooms.entries()) room(mesh, p, level, i);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
