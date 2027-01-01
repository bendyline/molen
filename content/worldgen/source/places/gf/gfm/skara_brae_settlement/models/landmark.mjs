import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  // Plain: rammed earth browned the green, and the mound stood out olive in its meadow.
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.88 },
  hearth: { slot: 'foundation', graph: 'clay_fired', roughness: 0.96 },
  slab: { slot: 'trim', graph: 'stone_granite', roughness: 0.92 },
};

// The mown turf over the midden, in the meadow's own green as the World draws it in summer daylight.
const moss = rgb('465e42');
const mossSoft = rgb('40573d');
const soil = rgb('7d745b');
const bedding = rgb('a89b82');
const dressed = rgb('aca18c');
const redClay = rgb('916d50');
const capstone = rgb('a49b87');
const chalk = [
  rgb('a39882'),
  rgb('9b907c'),
  rgb('aca38e'),
  rgb('928978'),
  rgb('9b907a'),
  rgb('a69782'),
];
const { boundary, interiors, rooms, passages, cover } = site.scenePlan;
const seed = site.siteSurface;

function terrain(x, z) {
  const s = seed.step,
    [width, height] = seed.count;
  const cx = Math.max(0, Math.min(width - 1, (x - seed.origin[0]) / s));
  const cz = Math.max(0, Math.min(height - 1, (z - seed.origin[1]) / s));
  const i = Math.min(width - 2, Math.floor(cx)),
    j = Math.min(height - 2, Math.floor(cz));
  const u = cx - i,
    v = cz - j;
  const offset = j * width + i;
  return (
    (seed.y[offset] * (1 - u) + seed.y[offset + 1] * u) * (1 - v) +
    (seed.y[offset + width] * (1 - u) + seed.y[offset + width + 1] * u) * v
  );
}

function simplify(points, level) {
  if (level >= 2) return points;
  const area = level === 0 ? 0.24 : 0.093;
  const result = points.slice();
  while (result.length > (level === 0 ? 6 : 8)) {
    let id = -1,
      best = area;
    for (let i = 0; i < result.length; i++) {
      const a = result[(i + result.length - 1) % result.length],
        b = result[i],
        c = result[(i + 1) % result.length];
      const t = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
      if (t < best) {
        best = t;
        id = i;
      }
    }
    if (id < 0) break;
    result.splice(id, 1);
  }
  return result;
}

const excavation = [...rooms, ...passages].map((r) => ({
  ...r,
  floor: terrain(...r.center) + r.depthOffset - (rooms.includes(r) ? 0.5 : 0.16),
}));
const bands = [0.135, 0.277, 0.41, 0.557, 0.699, 0.845, 1.0];
const point = (p, y) => [p[0], y, p[1]];
const topY = (p) => terrain(...p) + 0.014;

function floorY(p) {
  let center = excavation[0],
    best = Infinity;
  for (const r of excavation) {
    const distance = Math.hypot(p[0] - r.center[0], p[1] - r.center[1]);
    if (distance < best) {
      center = r;
      best = distance;
    }
  }
  return Math.min(center.floor, topY(p) - 0.59);
}

function cap(out, slot, outline, holes, height, color) {
  if (!out.addCap(slot, 'palette:#ffffff', outline, holes, height, [0, 1, 0], (p) => p, color))
    throw new Error('Could not triangulate Skara Brae excavation surface');
}

function refineTurf(out, rim, holes, level) {
  if (level === 0) {
    cap(out, 'turf', rim, holes, topY, moss);
    return;
  }
  const key = (p) => p.map((n) => Math.round(n * 1000)).join('/');
  const pair = (a, b) => [key(a), key(b)].sort().join(':');
  const edges = new Set(
    [rim, ...holes].flatMap((r) => r.map((p, i) => pair(p, r[(i + 1) % r.length]))),
  );
  const planar = (p) => [p[0], p[2]];
  const mean = (a, b, boundary) => {
    const point = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
    if (!boundary) point[1] = topY(planar(point));
    return point;
  };
  const face = (a, b, c, ab, bc, ca, depth) => {
    if (depth === 0) {
      tri(out, 'turf', a, b, c, moss);
      return;
    }
    const x = mean(a, b, ab),
      y = mean(b, c, bc),
      z = mean(c, a, ca);
    face(a, x, z, ab, false, ca, depth - 1);
    face(x, b, y, ab, bc, false, depth - 1);
    face(z, y, c, false, bc, ca, depth - 1);
    face(x, y, z, false, false, false, depth - 1);
  };
  const sink = withFootprintCaps({
    addTriangle(_slot, _ref, [a, b, c]) {
      const on = (a, b) => edges.has(pair(planar(a), planar(b)));
      face(a, b, c, on(a, b), on(b, c), on(c, a), level === 3 ? 2 : 1);
    },
  });
  cap(sink, 'turf', rim, holes, topY, moss);
}

function surround(out, holes, level) {
  const rim = outwardRing(boundary);
  refineTurf(out, rim, holes, level);
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length];
    const ya = topY(a),
      yb = topY(b);
    quad4(out, 'soil', point(a, ya - 0.36), point(b, yb - 0.36), point(b, yb), point(a, ya), soil);
  }
}

function dryWall(out, points, level) {
  const inner = outwardRing(points).reverse();
  for (let i = 0; i < inner.length; i++) {
    const a = inner[i],
      b = inner[(i + 1) % inner.length];
    const ea = topY(a),
      eb = topY(b),
      fa = floorY(a),
      fb = floorY(b);
    if (level === 0) {
      quad4(
        out,
        'wall',
        point(a, fa),
        point(b, fb),
        point(b, eb),
        point(a, ea),
        chalk[i % chalk.length],
      );
      continue;
    }
    const f = wallFace(a, b);
    const base = (x) => fa + ((fb - fa) * x) / f.length;
    const rim = (x) => ea + ((eb - ea) * x) / f.length;
    const count = Math.max(
      1,
      Math.ceil(f.length / (level === 1 ? 1.05 : level === 2 ? 0.66 : 0.55)),
    );
    const slices = level === 1 ? [0.53, 1] : level === 2 ? [0.265, 0.49, 0.745, 1] : bands;
    for (let s = 0; s < slices.length; s++) {
      const hi = slices[s],
        lo = s === 0 ? 0 : slices[s - 1];
      const elevation = (u, t) => base(u) + (rim(u) - base(u)) * t;
      for (let k = 0; k < count; k++) {
        const off = count > 1 && s % 2 !== 0 ? Math.min(0.13, count > 2 ? 0.09 : 0.05) : 0;
        const x = (f.length * k) / count + (k > 0 ? off : 0);
        const nx = (f.length * (k + 1)) / count + (k + 1 < count ? off : 0);
        const color = chalk[(i * 11 + k * 5 + s * 7) % chalk.length];
        const d = level > 1 && s < slices.length - 1 ? ((i + s + k) % 3) * 0.014 : 0;
        quad4(
          out,
          'wall',
          f.P(x, elevation(x, lo), d),
          f.P(nx, elevation(nx, lo), d),
          f.P(nx, elevation(nx, hi), d),
          f.P(x, elevation(x, hi), d),
          color,
        );
        if (level > 1 && d > 0) {
          quad4(
            out,
            'wall',
            f.P(x, elevation(x, lo), 0),
            f.P(x, elevation(x, lo), d),
            f.P(x, elevation(x, hi), d),
            f.P(x, elevation(x, hi), 0),
            color,
          );
          quad4(
            out,
            'wall',
            f.P(nx, elevation(nx, lo), d),
            f.P(nx, elevation(nx, lo), 0),
            f.P(nx, elevation(nx, hi), 0),
            f.P(nx, elevation(nx, hi), d),
            color,
          );
        }
      }
    }
  }
}

function slab(out, slot, f, u, z, y, width, depth, height, color) {
  fbox(
    out,
    slot,
    f,
    u - width * 0.5,
    u + width * 0.5,
    y,
    y + height,
    z - depth * 0.5,
    z + depth * 0.5,
    color,
  );
}

function furnished(out, level) {
  if (level === 0) return;
  for (const [i, r] of rooms.entries()) {
    if (!r.hearth) continue;
    const h = r.hearth;
    const dx = i % 2 === 0 ? 0.81 : 0.66,
      dz = Math.sqrt(1 - dx * dx);
    const f = wallFace(h, [h[0] + dx, h[1] + dz]);
    const y = floorY(h) + 0.025;
    const side = i < 5 ? 1.36 : 1.0;
    slab(out, 'hearth', f, 0, 0, y, side, side * 0.9, 0.07, redClay);
    if (level === 1) continue;
    for (const j of [-1, 1]) {
      slab(out, 'slab', f, j * side * 0.51, 0, y, side * 0.07, side * 0.94, 0.18, capstone);
      slab(out, 'slab', f, 0, j * side * 0.49, y, side * 0.95, side * 0.09, 0.16, dressed);
    }
    if (i > 4) continue;
    const t = i % 2 > 0 ? -1 : 1;
    const x = 1.11,
      z = t * 1.55;
    const v = f.P(x, 0, z);
    const bed = floorY([v[0], v[2]]) + 0.041;
    slab(out, 'paving', f, x, z, bed, 1.16, 0.82, 0.092, bedding);
    slab(out, 'slab', f, x - 0.68, z, bed, 0.16, 0.88, 0.42, dressed);
    slab(out, 'slab', f, x + 0.68, z, bed, 0.16, 0.88, 0.42, dressed);
    slab(out, 'slab', f, x, z + t * 0.47, bed, 1.42, 0.13, 0.52, capstone);
    const bx = -1.55,
      bz = t * -0.67;
    const qp = f.P(bx, 0, bz);
    const by = floorY([qp[0], qp[2]]) + 0.024;
    for (const sign of [-1, 1])
      slab(out, 'slab', f, bx + sign * 0.46, bz, by, 0.19, 0.62, 0.58, dressed);
    slab(out, 'slab', f, bx, bz, by + 0.44, 1.16, 0.69, 0.13, capstone);
    if (level === 3) {
      slab(out, 'slab', f, bx, bz - 0.15, by + 0.77, 1.08, 0.45, 0.09, dressed);
      slab(out, 'slab', f, bx - 0.55, bz - 0.17, by + 0.56, 0.11, 0.46, 0.29, capstone);
      slab(out, 'slab', f, bx + 0.51, bz - 0.17, by + 0.56, 0.11, 0.46, 0.29, capstone);
      for (let j = 0; j < 4; j++) {
        const x = 0.47 + j * 0.31,
          z = -side * 0.75;
        const stone = f.P(x, 0, z);
        const height = floorY([stone[0], stone[2]]) + 0.037;
        slab(out, 'paving', f, x, z, height, 0.19 + j * 0.045, 0.17 + j * 0.023, 0.11, dressed);
      }
    }
  }
}

function covered(out, level) {
  const ring = outwardRing(simplify(cover.outline, level));
  const [x, z] = cover.center;
  const crownY = terrain(x, z) + 0.48;
  const ledge = ring.map((p) => [x + (p[0] - x) * 0.76, z + (p[1] - z) * 0.76]);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const a = ring[i],
      b = ring[j],
      c = ledge[j],
      d = ledge[i];
    const y0 = topY(a),
      y1 = topY(b),
      y2 = crownY - 0.16;
    quad4(
      out,
      'turf',
      point(a, y0),
      point(b, y1),
      point(c, y2),
      point(d, y2),
      i % 4 === 0 ? mossSoft : moss,
    );
    tri(out, 'turf', point(d, y2), point(c, y2), [x, crownY, z], moss);
    if (level > 0)
      beam(out, 'slab', point(a, y0 + 0.09), point(b, y1 + 0.09), 0.113, 0.083, capstone);
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const holes = interiors.map((r) => simplify(r, level));
  surround(out, holes, level);
  for (const shape of holes) {
    cap(out, 'paving', outwardRing(shape), [], floorY, bedding);
    dryWall(out, shape, level);
  }
  covered(out, level);
  furnished(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
