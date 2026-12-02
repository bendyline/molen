import { readFileSync } from 'node:fs';
import {
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  grid = site.groundGrid;
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  panel: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 1 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  coping: { slot: 'trim', graph: 'concrete_plain', roughness: 0.95 },
};
const brick = rgb('a59690'),
  panel = rgb('697375'),
  gravel = rgb('aaa69c'),
  iron = rgb('4e5550'),
  coping = rgb('92918a');
const front = facade([-22.25, site.gate.centerZ], [0, -1]),
  back = facade([22.0, site.memorial.centerZ], [0, 1]);
// The existing semantic pedestrian surface is 0.38 m above bare DEM; the finish stays below its 0.428 m path.
const finish = 0.395;
function height(x, z) {
  const fx = Math.max(0, Math.min(grid.width - 1, (x - grid.origin[0]) / grid.step)),
    fz = Math.max(0, Math.min(grid.height - 1, (z - grid.origin[1]) / grid.step)),
    a = Math.min(grid.width - 2, Math.floor(fx)),
    b = Math.min(grid.height - 2, Math.floor(fz)),
    u = fx - a,
    v = fz - b,
    p = (x, z) => grid.values[z * grid.width + x];
  return (
    (p(a, b) * (1 - u) + p(a + 1, b) * u) * (1 - v) +
    (p(a, b + 1) * (1 - u) + p(a + 1, b + 1) * u) * v
  );
}
function clip(subject, ring = site.courtRing) {
  let p = subject;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      side = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]),
      out = [];
    for (let j = 0; j < p.length; j++) {
      const u = p[j],
        v = p[(j + 1) % p.length],
        su = side(u),
        sv = side(v);
      if (su >= 0) out.push(u);
      if (su < 0 !== sv < 0) {
        const t = su / (su - sv);
        out.push(u.map((n, k) => n + (v[k] - n) * t));
      }
    }
    p = out;
    if (!p.length) break;
  }
  return p;
}
function gravelTriangle(out, a, b, c) {
  const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2),
    center = a.map((v, i) => (v + b[i] + c[i]) / 3),
    ab = mid(a, b),
    bc = mid(b, c),
    ca = mid(c, a),
    u = b.map((v, i) => v - a[i]),
    v = c.map((v, i) => v - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    len = Math.hypot(...n),
    normal = n.map((v) => v / len);
  // Reuse the same gravel graph at a declared 0.25 m repeat: its 24 grains are about 10 mm across.
  for (const p of [
    [a, ab, center, ca],
    [b, bc, center, ab],
    [c, ca, center, bc],
  ])
    out.addQuad(
      'ground',
      'metric:uv',
      p,
      normal,
      p.map((v) => [v[0] * 8, v[2] * 8]),
      gravel,
    );
}
function ground(out, step) {
  for (let z = -20; z < -6; z += step)
    for (let x = -24; x < 24; x += step) {
      // Keep the fine finish behind the entry wall face; the untouched path covers the threshold.
      const polygon = clip(
        clip([
          [x, z],
          [x + step, z],
          [x + step, z + step],
          [x, z + step],
        ]),
        [
          [-22.24, -30],
          [30, -30],
          [30, 0],
          [-22.24, 0],
        ],
      );
      if (polygon.length < 3) continue;
      const p = polygon.map(([x, z]) => [x, height(x, z) + finish, z]);
      for (let i = 1; i < p.length - 1; i++) gravelTriangle(out, p[0], p[i + 1], p[i]);
    }
}
function leaf(out, z, tier) {
  const F = facade([-22.24, z], [1, 0]),
    base = height(-22.24, z) + finish + 0.08,
    top = base + 2.8,
    width = 2.6;
  for (const y of [base, base + 0.95, top])
    fbox(out, 'iron', F, 0, width, y, y + 0.065, -0.035, 0.035, iron);
  for (const u of [0, width])
    fbox(out, 'iron', F, u - 0.035, u + 0.035, base, top, -0.035, 0.035, iron);
  const bars = [3, 8, 14, 18][tier];
  for (let i = 1; i < bars; i++) {
    const u = (i * width) / bars;
    fbox(out, 'iron', F, u - 0.018, u + 0.018, base, top, -0.018, 0.018, iron);
  }
  if (tier > 1)
    for (const y of [base + 0.2, top - 0.2])
      fbox(out, 'iron', F, -0.07, 0.09, y, y + 0.12, -0.1, 0.1, iron);
}
function build(out, tier) {
  ground(out, [6, 4, 2.5, 1.5][tier]);
  // End walls sit within the mapped court; neither long side takes over a neighbouring block.
  const fu0 = site.gate.centerZ - -6.86,
    fu1 = site.gate.centerZ - -18.51,
    half = site.gate.width / 2;
  const gateBase = height(-22.25, site.gate.centerZ) + finish,
    gateTop = gateBase + site.gate.wallHeight,
    wallTop = height(22, site.memorial.centerZ) + finish + site.memorial.wallHeight;
  fbox(out, 'brick', front, fu0, -half, -0.6, gateTop, -0.26, 0, brick);
  fbox(out, 'brick', front, half, fu1, -0.6, gateTop, -0.26, 0, brick);
  fbox(
    out,
    'brick',
    front,
    -half,
    half,
    gateBase + site.gate.clearHeight,
    gateTop,
    -0.26,
    0,
    brick,
  );
  const bu0 = -18.7 - site.memorial.centerZ,
    bu1 = -6.86 - site.memorial.centerZ;
  fbox(out, 'brick', back, bu0, bu1, -0.3, wallTop, -0.38, 0, brick);
  if (tier > 0) {
    fbox(out, 'coping', front, fu0, fu1, gateTop, gateTop + 0.09, -0.29, 0.035, coping);
    fbox(out, 'coping', back, bu0, bu1, wallTop, wallTop + 0.09, -0.41, 0.035, coping);
  }
  // The reconstructed memorial panel stays cool and visibly darker than the weathered brick.
  const halfPanel = site.memorial.width / 2,
    base = height(22, site.memorial.centerZ) + finish + 0.04,
    top = base + site.memorial.height;
  fbox(out, 'panel', back, -halfPanel, halfPanel, base, top, 0.01, 0.13, panel);
  if (tier > 0) {
    const rows = tier === 1 ? 3 : 5,
      cols = tier === 1 ? 3 : 4;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const x0 = -halfPanel + (col * site.memorial.width) / cols + 0.012,
          x1 = -halfPanel + ((col + 1) * site.memorial.width) / cols - 0.012,
          y0 = base + (row * site.memorial.height) / rows + 0.012,
          y1 = base + ((row + 1) * site.memorial.height) / rows - 0.012;
        const shade = [0.97, 1.025, 1, 0.985][(col + row * 3) % 4];
        fbox(
          out,
          'panel',
          back,
          x0,
          x1,
          y0,
          y1,
          0.131,
          0.145 + (tier > 1 ? ((col * 3 + row) % 3) * 0.004 : 0),
          panel.map((v) => v * shade),
        );
      }
  }
  leaf(out, site.gate.centerZ - half, tier);
  leaf(out, site.gate.centerZ + half, tier);
  // The small flush service covers are part of the court surface, not additional obstacles.
  if (tier > 1)
    for (const [x, z, w, d] of [
      [-6.5, -14.5, 1.2, 0.8],
      [1.5, -14.2, 1, 0.75],
    ]) {
      const y = height(x, z) + finish + 0.01;
      quad4(
        out,
        'coping',
        [x - w / 2, y, z - d / 2],
        [x - w / 2, y, z + d / 2],
        [x + w / 2, y, z + d / 2],
        [x + w / 2, y, z - d / 2],
        coping,
      );
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
