import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
};
const colors = {
  stone: ['9a896e', 'a49a81', 'a1967c', '8c806c'].map(rgb),
  cap: rgb('aa9d7e'),
  roof: rgb('a5ada9'),
  red: rgb('986a60'),
  seam: rgb('c3c4b9'),
  post: rgb('655e4e'),
};

function footing(out, segment, level, i) {
  const { a, b, width, height, root } = segment;
  const F = wallFace(a, b),
    half = width / 2,
    L = F.length;
  const capY = (u) => root[0] + ((root[1] - root[0]) * u) / L + height;
  const pt = (u, h, d) => F.P(u, capY(u) + h, d);
  const low = -height - 0.34;
  const color = colors.stone[i % colors.stone.length];
  const A = pt(0, low, half),
    B = pt(L, low, half),
    C = pt(L, 0, half),
    D = pt(0, 0, half);
  const a0 = pt(0, low, -half),
    b0 = pt(L, low, -half),
    c0 = pt(L, 0, -half),
    d0 = pt(0, 0, -half);
  quad4(out, 'rubble', A, B, C, D, color);
  quad4(out, 'rubble', b0, a0, d0, c0, color);
  quad4(out, 'rubble', a0, A, D, d0, color);
  quad4(out, 'rubble', B, b0, c0, C, color);
  quad4(out, 'cap', D, C, c0, d0, colors.cap);
  if (level < 2) return;
  const pieces = Math.max(1, Math.round(L / (level === 2 ? 1.8 : 1.12)));
  const at = (u, y, d) => F.P(u, capY(u) + y, d);
  for (let j = 0; j < pieces; j++) {
    const x0 = ((j + 0.1) * L) / pieces,
      x1 = ((j + 0.89) * L) / pieces;
    const y = -(0.07 + ((i * 3 + j * 7) % 5) * 0.011);
    const depth = half + 0.032 + ((i + j) % 4) * 0.012;
    quad4(
      out,
      'rubble',
      at(x0, y, depth),
      at(x1, y, depth),
      at(x1, 0.044, depth),
      at(x0, 0.044, depth),
      colors.stone[(i + j + 1) % 4],
    );
  }
}

function shelter(out, { ring, grade, heights, type, height }, level) {
  const top = grade + height;
  const center = ring.reduce(
    ([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length],
    [0, 0],
  );
  const polygon = outwardRing(ring);
  const roofY = (p) =>
    top + (type === 'large' ? (p[0] - center[0]) * 0.038 - (p[1] - center[1]) * 0.02 : 0);
  const finish = type === 'large' ? colors.roof : colors.red;
  const peak = [center[0], top + (type === 'large' ? 0 : 0.68), center[1]];
  for (const [i, a] of polygon.entries()) {
    const b = polygon[(i + 1) % polygon.length];
    const A = [a[0], roofY(a), a[1]],
      B = [b[0], roofY(b), b[1]];
    tri(out, 'metal', A, B, peak, finish);
    tri(
      out,
      'metal',
      [A[0], A[1] - 0.06, A[2]],
      [peak[0], peak[1] - 0.06, peak[2]],
      [B[0], B[1] - 0.06, B[2]],
      finish,
    );
    quad4(out, 'metal', [A[0], A[1] - 0.12, A[2]], [B[0], B[1] - 0.12, B[2]], B, A, colors.seam);
    const F = wallFace(a, b);
    const num = level >= 2 && type === 'large' ? Math.max(1, Math.round(F.length / 5.1)) : 1;
    for (let k = 0; k < num; k++) {
      const s = k / num,
        u = F.length * s + 0.18,
        p = F.P(u, 0, -0.18);
      const ground = heights[ring.indexOf(a)] * (1 - s) + heights[ring.indexOf(b)] * s;
      const postHeight = roofY([p[0], p[2]]);
      const radius = type === 'large' ? 0.087 : 0.078;
      abox(
        out,
        'timber',
        [p[0] - radius, Math.min(ground - 0.26, grade - 0.15), p[2] - radius],
        [p[0] + radius, postHeight, p[2] + radius],
        colors.post,
        { bottom: false },
      );
    }
    if (level >= 1 && type === 'hip') {
      const axis = roofY(a);
      fbox(out, 'metal', F, 0, F.length, axis - 0.18, axis - 0.076, -0.07, 0.051, colors.seam);
    }
  }
}

function draw(out, level) {
  for (const [i, wall] of site.walls.entries()) {
    if (level === 0 && wall.height < 0.72) continue;
    footing(out, wall, level, i);
  }
  for (const roof of site.shelters) shelter(out, roof, level);
}
export const buildSkyline = outward((out) => draw(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => draw(out, 1), { grade: -5 });
export const buildStreet = outward((out) => draw(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => draw(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
