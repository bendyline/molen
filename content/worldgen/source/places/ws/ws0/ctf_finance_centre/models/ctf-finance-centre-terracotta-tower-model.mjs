import {
  beam,
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.36, metallic: 0.13 },
  ceramic: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.53 },
  champagne: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.31 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
};

const g = site.grade;
const glazing = ['657f8c', '6c8691', '617c8a', '69828f', '587684'].map(rgb);
const fin = rgb('b7b6a9');
const metal = rgb('b0a494');
const bronze = rgb('a99a7f');
const atriumGlass = rgb('829494');
const cap = rgb('939c9b');
const foundation = rgb('9d9e95');
const shade = rgb('566d77');
const mix = (a, b, t) => a + (b - a) * t;
const localEast = (x, z) =>
  (x - site.origin[0]) * site.axis[0] + (z - site.origin[1]) * site.axis[1];
const localSouth = (x, z) =>
  (x - site.origin[0]) * site.cross[0] + (z - site.origin[1]) * site.cross[1];
const diff = (a, b) => a.map((x, i) => x - b[i]);

function curtain(out, F, a, b, base, topA, topB, tint, columns) {
  const points = [F.P(a, base, 0), F.P(b, base, 0), F.P(b, topB, 0), F.P(a, topA, 0)];
  const normal = normalize(cross(diff(points[1], points[0]), diff(points[2], points[0])));
  out.addQuad(
    'glazing',
    'metric:uv',
    points,
    normal,
    [
      [0, base / 4.21],
      [columns, base / 4.21],
      [columns, topB / 4.21],
      [0, topA / 4.21],
    ],
    tint,
  );
}

function wall(out, part, kind, level, roofAt) {
  const ring = outwardRing(part.ring);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const L = F.length;
    if (L < 0.11) continue;
    const base = g + part.low;
    const highA = g + roofAt(a),
      highB = g + roofAt(b);
    const H = (u) => mix(highA, highB, u / L);
    const podium = kind === 'podium',
      pavilion = kind === 'pavilion';
    const tint = podium ? shade : pavilion ? atriumGlass : glazing[i % 5];
    const step = podium ? 2.82 : pavilion ? 3.52 : 3.27;
    const cells = Math.max(1, Math.round(L / step));
    curtain(out, F, 0, L, base, highA, highB, tint, cells);
    if (!level) continue;
    const n = Math.max(1, Math.round(L / (step * (level === 1 ? 2.3 : level === 2 ? 1.35 : 1))));
    const slot = podium ? 'champagne' : pavilion ? 'frame' : 'ceramic';
    for (let j = 0; j < n; j++) {
      const u = (L * (j + 0.47)) / n;
      const depth = podium ? 0.49 : pavilion ? 0.73 : 0.24;
      const width = podium ? 0.26 : pavilion ? 0.28 : 0.175;
      const y = H(u);
      const offset = depth * 0.33;
      if (level < 3) {
        quad4(
          out,
          slot,
          F.P(u - width * 0.5, base, offset),
          F.P(u + width * 0.5, base, offset),
          F.P(u + width * 0.5, y, offset),
          F.P(u - width * 0.5, y, offset),
          podium ? bronze : fin,
        );
      } else {
        beam(
          out,
          slot,
          F.P(u, base + 0.07, offset),
          F.P(u, y - 0.07, offset),
          width,
          depth,
          podium ? bronze : pavilion ? metal : fin,
        );
      }
      if (level >= 2 && pavilion) {
        const d0 = depth - 0.2,
          d1 = pavilion ? 1.37 : 0.91;
        const v = y - 0.21;
        quad4(
          out,
          'frame',
          F.P(u, base + 0.17, d0),
          F.P(u, base + 0.17, d1),
          F.P(u, v, d1),
          F.P(u, v, d0),
          metal,
        );
      }
    }
    if (kind === 'tower') continue;
    for (const h of [base + 0.27, base + 4.38, base + 8.49]) {
      if (h > Math.min(highA, highB) - 0.7) continue;
      quad4(
        out,
        'frame',
        F.P(0, h, 0.058),
        F.P(L, h, 0.058),
        F.P(L, h + 0.11, 0.058),
        F.P(0, h + 0.11, 0.058),
        metal,
      );
    }
  }
}

function roof(out, polygons, y) {
  for (const [ring, ...holes] of polygons) {
    const ok = out.addCap('roof', 'palette:#ffffff', ring, holes, y, [0, 1, 0], (p) => p, cap);
    if (!ok) throw Error('Untriangulated CTF Finance Centre roof');
  }
}

function base(out, level) {
  const podium = { low: 0.22, high: 14, ring: site.outline };
  extrude(out, 'stone', site.outline, site.foundation, g + 0.24, foundation);
  wall(out, podium, 'podium', level, () => podium.high);
  roof(out, [[podium.ring]], () => g + podium.high);
  const pavilion = site.atrium;
  const profile = ([x, z]) =>
    pavilion.high - 2.37 * Math.max(0, Math.min(1, (localSouth(x, z) + 97) / 56));
  wall(out, pavilion, 'pavilion', level, profile);
  roof(out, [[pavilion.ring]], (p) => g + profile(p));
}

function tower(out, level) {
  const c = site.crown;
  const ridge = ([x, z]) => {
    const progress = (localEast(x, z) - c.minU) / (c.maxU - c.minU);
    return mix(c.high, c.low, Math.max(0, Math.min(1, progress)));
  };
  for (const [i, part] of site.roofLevels.entries()) {
    const isCrown = i === site.roofLevels.length - 1;
    wall(out, part, 'tower', level, isCrown ? ridge : () => part.high);
    if (isCrown) {
      roof(out, [[part.ring]], (p) => g + ridge(p));
      continue;
    }
    const terraces = site.terraces[i];
    roof(out, terraces, () => g + part.high);
    if (!level) continue;
    for (const [ring] of terraces) {
      const b = outwardRing(ring);
      for (let j = 0; j < b.length; j++) {
        const F = wallFace(b[j], b[(j + 1) % b.length]);
        if (F.length < 0.8) continue;
        const floor = g + part.high;
        quad4(
          out,
          'ceramic',
          F.P(0, floor - 0.13, 0.047),
          F.P(F.length, floor - 0.13, 0.047),
          F.P(F.length, floor + 0.47, 0.047),
          F.P(0, floor + 0.47, 0.047),
          fin,
        );
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  base(mesh, level);
  tower(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
