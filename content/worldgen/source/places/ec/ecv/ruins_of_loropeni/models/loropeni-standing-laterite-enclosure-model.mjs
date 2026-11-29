import {
  abox,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  crest: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99 },
};

const C = {
  wall: [rgb('886650'), rgb('8f6a52'), rgb('8b6d57'), rgb('826951'), rgb('95755d')],
  rubble: [rgb('8a7256'), rgb('7e664d'), rgb('98765c')],
  crest: rgb('a08668'),
};

function wallRun(out, wall, detail) {
  const points = [];
  const grade = [];
  for (const [i, p] of wall.points.entries()) {
    const q = points.at(-1);
    if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.06) continue;
    points.push(p);
    grade.push(wall.grades[i]);
  }
  const last = points.length - 1;
  const faces = points.slice(0, last).map((p, i) => wallFace(p, points[i + 1]));
  const offsets = points.map((_, i) => {
    const a = faces[Math.max(i - 1, 0)].normal;
    const b = faces[Math.min(i, last - 1)].normal;
    const d = Math.max(0.65, 1 + a[0] * b[0] + a[1] * b[1]);
    return a.map((v, j) => (v + b[j]) / d);
  });
  const rings = [];
  const ring = (p, n, y, i) => {
    const weathering = (((wall.id % 137) + 13 * i) % 17) / 17;
    const crest = wall.height * (0.81 + 0.18 * weathering);
    const edge = (h, w) => [p[0] + w * n[0], y + h, p[1] + w * n[1]];
    return [
      edge(-0.57, wall.width * 0.64),
      edge(crest, wall.width * 0.43),
      edge(crest - 0.12, -wall.width * 0.41),
      edge(-0.57, -wall.width * 0.62),
    ];
  };
  for (const [i, p] of points.entries()) {
    rings.push(ring(p, offsets[i], grade[i], 2 * i));
    if (!detail || i === last) continue;
    const end = points[i + 1],
      f = faces[i],
      steps = Math.ceil(f.length / (detail === 1 ? 16 : 5.8));
    for (let j = 1; j < steps; j++) {
      const t = j / steps;
      const midpoint = p.map((v, axis) => v + (end[axis] - v) * t);
      rings.push(ring(midpoint, f.normal, grade[i] + (grade[i + 1] - grade[i]) * t, i * 73 + j));
      if (detail >= 2 && (j + wall.id) % 3 === 0) {
        const side = (j % 2 ? 1 : -1) * (wall.width * 0.67);
        const [x, y, z] = f.P(f.length * t, grade[i] + (grade[i + 1] - grade[i]) * t, side);
        abox(
          out,
          'rubble',
          [x - 0.3, y - 0.19, z - 0.24],
          [x + 0.31, y + 0.34, z + 0.25],
          C.rubble[(i + j) % 3],
        );
      }
    }
  }
  const panel = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  const side = wall.height > 2 ? 'wall' : 'rubble';
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i],
      color = C.wall[(i + wall.id) % C.wall.length];
    panel(side, a[0], b[0], b[1], a[1], color);
    panel('crest', a[1], b[1], b[2], a[2], C.crest);
    panel(side, b[3], a[3], a[2], b[2], color);
  }
  const a = rings[0],
    b = rings.at(-1),
    color = C.wall[wall.id % C.wall.length];
  panel(side, a[3], a[0], a[1], a[2], color);
  panel(side, b[0], b[3], b[2], b[1], color);
}

function build(out, detail) {
  for (const wall of site.walls) {
    if (detail || wall.height > 2) wallRun(out, wall, detail);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = buildStreet;
export const buildMaster = buildCloseup;
