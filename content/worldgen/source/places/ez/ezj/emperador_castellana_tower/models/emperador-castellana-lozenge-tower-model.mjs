import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.37, metallic: 0.16 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.66, metallic: 0.24 },
  foundation: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.09 },
  flag: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
};

const F = facade(site.origin, site.axis);
const grade = site.grade;
const glazing = rgb('768a95');
const lobby = rgb('819298');
const concrete = rgb('a6a49a');
const roof = rgb('697372');
const trim = rgb('b8bcb9');
const red = rgb('a23830');
const gold = rgb('e3b343');

const directions = Array.from({ length: 48 }, (_, i) => {
  const angle = (i * Math.PI) / 24;
  return [Math.cos(angle), -Math.sin(angle)];
});

// The map repeats several floor plates in groups. Blend those jumps in the middle of
// the facade, keeping the surveyed lobby recesses and the lozenge at the roof intact.
const sections = site.sections.map((section, i, all) => {
  if (section.low <= 16 || i === all.length - 1) return section;
  const neighbors = all.slice(Math.max(2, i - 5), i + 6);
  const weights = neighbors.map((neighbor) =>
    Math.max(0.05, 1 - Math.abs(neighbor.low - section.low) / 23),
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const radii = section.radii.map(
    (_, j) =>
      neighbors.reduce((sum, neighbor, k) => sum + neighbor.radii[j] * weights[k], 0) / total,
  );
  return { ...section, radii };
});

function perimeter(radii, count) {
  return Array.from({ length: count }, (_, i) => {
    const index = (48 * i) / count;
    const radius = radii[index];
    const [u, v] = directions[index];
    const [x, , z] = F.P(u * radius, 0, v * radius);
    return [x, z];
  });
}

function curtain(out, bottom, top, h0, h1, columnCount, color) {
  const v0 = h0 / 4;
  const v1 = h1 / 4;
  for (let i = 0; i < bottom.length; i++) {
    const j = (i + 1) % bottom.length;
    const [x, z] = bottom[i],
      [bx, bz] = bottom[j];
    const [cx, cz] = top[j],
      [dx, dz] = top[i];
    const rise = h1 - h0;
    const u = (bx - x + (cx - dx)) * 0.5;
    const v = (bz - z + (cz - dz)) * 0.5;
    const n = normalize([-v * rise, v * (cx - bx) - u * (cz - bz), u * rise]);
    out.addQuad(
      'glazing',
      'metric:uv',
      [
        [x, grade + h0, z],
        [bx, grade + h0, bz],
        [cx, grade + h1, cz],
        [dx, grade + h1, dz],
      ],
      n,
      [
        [0, v0],
        [columnCount, v0],
        [columnCount, v1],
        [0, v1],
      ],
      color,
    );
  }
}

function lobbyWing(out, level) {
  const wing = outwardRing(site.wing.outline);
  const high = site.wing.height;
  const center = wing.reduce(
    ([a, b], [x, z]) => [a + x / wing.length, b + z / wing.length],
    [0, 0],
  );
  const fascia = wing.map((p) => p.map((x, i) => x + (x - center[i]) * 0.027));
  for (let i = 0; i < wing.length; i++) {
    const a = wing[i],
      b = wing[(i + 1) % wing.length];
    const W = wallFace(a, b);
    const columns = Math.max(0.16, W.length / 1.37);
    out.addQuad(
      'glazing',
      'metric:uv',
      [
        W.P(0, grade + 0.06),
        W.P(W.length, grade + 0.06),
        W.P(W.length, grade + high - 0.47),
        W.P(0, grade + high - 0.47),
      ],
      [W.normal[0], 0, W.normal[1]],
      [
        [0, 0],
        [columns, 0],
        [columns, 3],
        [0, 3],
      ],
      lobby,
    );
  }
  extrude(out, 'trim', fascia, grade + high - 0.47, grade + high + 0.02, trim, { bottom: true });
  if (level < 2) return;
  extrude(out, 'trim', fascia, grade + 4.67, grade + 4.82, trim);
  extrude(out, 'trim', fascia, grade + 9.94, grade + 10.14, trim);
}

function flagpole(out, level) {
  const [u, v] = site.flag;
  const [x, , z] = F.P(u, 0, v);
  lathe(
    out,
    'trim',
    [x, z],
    [
      [grade + site.roof, 0.106, 0.106],
      [grade + site.tip, 0.052, 0.052],
    ],
    8,
    trim,
  );
  if (level < 2) return;
  const flagPoint = (p, height) =>
    F.P(u + p, grade + site.tip + height, v + 0.17 * Math.sin(p * 2.1));
  const stripes = [
    [-1.68, -1.3, red],
    [-1.3, -0.545, gold],
    [-0.545, -0.16, red],
  ];
  for (const [low, high, color] of stripes) {
    for (let i = 0; i < 4; i++) {
      const a = 0.09 + 0.53 * i,
        b = a + 0.53;
      const A = flagPoint(a, low),
        B = flagPoint(b, low),
        C = flagPoint(b, high),
        D = flagPoint(a, high);
      quad4(out, 'flag', A, B, C, D, color);
      quad4(out, 'flag', D, C, B, A, color);
    }
  }
}

function build(out, level) {
  const model = withFootprintCaps(out);
  const count = [12, 16, 24, 48][level];
  const step = [8, 4, 2, 1][level];
  const rows = sections.filter(
    (s, i) => i % step === 0 || s.low === 16 || i === sections.length - 1,
  );
  const rings = rows.map((s) => perimeter(s.radii, count));
  const columns = 96 / count;
  extrude(model, 'foundation', site.outline, site.foundation, grade + 0.11, concrete);
  lobbyWing(model, level);
  for (let i = 0; i < rings.length - 1; i++) {
    curtain(
      model,
      rings[i],
      rings[i + 1],
      Math.max(0.105, rows[i].low),
      rows[i + 1].low,
      columns,
      rows[i].low < 16 ? lobby : glazing,
    );
  }
  const edge = rings.at(-1);
  curtain(model, edge, edge, rows.at(-1).low, site.roof - 0.24, columns, glazing);
  extrude(model, 'trim', edge, grade + site.roof - 0.24, grade + site.roof, trim, {
    topSlot: 'roof',
    topColor: roof,
  });
  flagpole(model, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
