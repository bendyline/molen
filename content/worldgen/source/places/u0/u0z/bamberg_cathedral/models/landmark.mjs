import {
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.93 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.87 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.76, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.87 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.24 },
};

const stone = rgb('b6a083');
const light = rgb('c9b69a');
const foot = rgb('9f917d');
const gray = rgb('646c72');
const green = rgb('83aca1');
const dark = rgb('465562');
const bronze = rgb('9b8660');
const door = rgb('564739');
const clock = rgb('403d40');
const gold = rgb('d8b566');
const slab = rgb('aa9e89');
const { east, south } = site.axes;
const at = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const mul = (color, value) => color.map((c) => Math.min(1, c * value));
const variance = (i, j = 0) => 0.89 + ((i * 23 + j * 17 + 403) % 22) / 100;
const rise = (u, y, width, height, type = 'round', field = 'glass') => ({
  u,
  y,
  width,
  height,
  type,
  field,
});
const face = (out, slot, f, l, r, y0, y1, d, col) =>
  quad4(out, slot, f.P(l, y0, d), f.P(r, y0, d), f.P(r, y1, d), f.P(l, y1, d), col);

function rectangles(x0, x1, z0, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
}

function bevel(x0, x1, z0, z1, t) {
  const x = (x1 - x0) * t;
  const z = (z1 - z0) * t;
  return [
    [x0, z0 + z],
    [x0, z1 - z],
    [x0 + x, z1],
    [x1 - x, z1],
    [x1, z1 - z],
    [x1, z0 + z],
    [x1 - x, z0],
    [x0 + x, z0],
  ];
}

function boxOf(part) {
  const x = part.ring.map((q) => q[0]),
    z = part.ring.map((q) => q[1]);
  return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
}

function frames(ring) {
  const r = outwardRing(ring).map(xz);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
}

function flat(out, f, l, r, lo, hi, seed) {
  if (hi - lo < 0.018 || r - l < 0.018) return;
  face(out, 'ashlar', f, l, r, lo, hi, 0, mul(stone, variance(seed)));
}

function archOutline(o, level) {
  const half = o.width / 2;
  const headRise = o.type === 'point' ? 1.48 * half : half;
  return {
    spring: o.y + o.height - headRise,
    path:
      o.type === 'point'
        ? pointedArch(half, headRise, level === 3 ? 5 : 2)
        : roundArch(half, level === 3 ? 10 : 4),
  };
}

function stoneArch(out, f, u, spring, path, depth, thick, seed) {
  const s = 1 + thick / Math.abs(path[0][0]);
  const pt = ([a, b], scale, z) => f.P(u + a * scale, spring + b * scale, z);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'carved',
      pt(a, 1, depth),
      pt(b, 1, depth),
      pt(b, s, depth + 0.045),
      pt(a, s, depth + 0.045),
      mul(light, variance(seed, i)),
    );
  }
}

function cutout(out, f, o, level, seed) {
  const { u, y, width, height, field } = o;
  const l = u - width / 2,
    r = u + width / 2;
  const { spring, path } = archOutline(o, level);
  const deep = field === 'wood' ? 0.75 : 0.34;
  const col = field === 'wood' ? door : field === 'glass' ? dark : mul(stone, 0.64);
  const paint = ([x, a], d) => f.P(u + x, spring + a, d);
  fan(
    out,
    field,
    [f.P(l, y, -deep), f.P(r, y, -deep), ...path.toReversed().map((p) => paint(p, -deep))],
    col,
  );
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'ashlar',
      paint(a, 0),
      paint(b, 0),
      f.P(u + b[0], y + height + 0.021),
      f.P(u + a[0], y + height + 0.021),
      mul(stone, variance(seed, i)),
    );
    quad4(out, 'carved', paint(a, -deep), paint(b, -deep), paint(b, 0), paint(a, 0), foot);
  }
  quad4(out, 'carved', f.P(l, y), f.P(l, y, -deep), f.P(l, spring, -deep), f.P(l, spring), foot);
  quad4(out, 'carved', f.P(r, y, -deep), f.P(r, y), f.P(r, spring), f.P(r, spring, -deep), foot);
  quad4(out, 'carved', f.P(l, y), f.P(r, y), f.P(r, y, -deep), f.P(l, y, -deep), light);
  if (level < 2) return;
  const thick = field === 'wood' ? 0.28 : 0.15;
  stoneArch(out, f, u, spring, path, 0.07, thick, seed);
  if (field === 'wood') {
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.1, b * 1.1]),
      0.17,
      0.18,
      seed + 3,
    );
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.23, b * 1.23]),
      0.27,
      0.15,
      seed + 5,
    );
  }
  if (level === 3) {
    for (const k of [l - thick, r]) {
      fbox(out, 'carved', f, k, k + thick, y - 0.04, spring, -0.04, 0.11, light);
    }
    if (field === 'glass' && width > 1.08) {
      face(out, 'bronze', f, u - 0.045, u + 0.045, y + 0.12, spring + 0.15, -deep + 0.02, foot);
      for (const a of [0.25, 0.54, 0.8]) {
        const h = mix(y, spring, a);
        face(out, 'bronze', f, l + 0.05, r - 0.05, h, h + 0.037, -deep + 0.02, foot);
      }
    }
    if (field === 'wood') {
      fbox(
        out,
        'wood',
        f,
        u - 0.026,
        u + 0.026,
        y + 0.03,
        spring + 0.1,
        -deep,
        -deep + 0.027,
        foot,
      );
      for (const i of [-1, 1]) {
        const handle = u + 0.2 * i;
        fbox(
          out,
          'bronze',
          f,
          handle - 0.045,
          handle + 0.045,
          y + 1.1,
          y + 1.22,
          -deep,
          -deep + 0.09,
          bronze,
        );
      }
    }
  }
}

function wall(out, f, lo, hi, holes, level, seed) {
  if (level < 2) {
    flat(out, f, 0, f.length, lo, hi, seed);
    for (const o of holes) {
      const { spring, path } = archOutline(o, level);
      const d = 0.041;
      fan(
        out,
        o.field,
        [
          f.P(o.u - o.width / 2, o.y, d),
          f.P(o.u + o.width / 2, o.y, d),
          ...path.toReversed().map(([u, y]) => f.P(o.u + u, spring + y, d)),
        ],
        o.field === 'wood' ? door : o.field === 'glass' ? dark : mul(stone, 0.64),
      );
    }
    return;
  }
  const cuts = [
    ...new Set([0, f.length, ...holes.flatMap(({ u, width }) => [u - width / 2, u + width / 2])]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i];
    let bottom = lo;
    const apertures = holes
      .filter((h) => h.u - h.width / 2 < b - 0.002 && h.u + h.width / 2 > a + 0.002)
      .sort((a, b) => a.y - b.y);
    for (const o of apertures) {
      flat(out, f, a, b, bottom, o.y, seed);
      bottom = o.y + o.height + 0.021;
    }
    flat(out, f, a, b, bottom, hi, seed);
  }
  for (const o of holes) cutout(out, f, o, level, seed);
}

function band(out, f, y, h, d, level, color = light, l = 0, r = f.length) {
  if (level < 2) face(out, 'carved', f, l, r, y, y + h, Math.min(d, 0.055), color);
  else fbox(out, 'carved', f, l, r, y, y + h, -0.027, d, color);
}

function stoneBase(out, ring, hi, level, seed) {
  frames(ring).forEach((f, i) => {
    face(out, 'ashlar', f, 0, f.length, -4.05, hi, 0, mul(foot, variance(seed, i)));
    if (level > 0) band(out, f, hi - 0.18, 0.18, 0.14, level, foot);
  });
}

function top(out, slot, a, b, c, col) {
  const cross = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (cross < 0) tri(out, slot, a, b, c, col);
  else tri(out, slot, a, c, b, col);
}

function roofFace(out, slot, a, b, c, d, col) {
  top(out, slot, a, b, c, col);
  top(out, slot, a, c, d, col);
}

function gable(out, f, y, h, level) {
  const m = f.length / 2;
  tri(out, 'ashlar', f.P(0, y), f.P(f.length, y), f.P(m, y + h), light);
  if (level < 1) return;
  for (const [l, r, lo, hi] of [
    [0, m, y, y + h],
    [m, f.length, y + h, y],
  ]) {
    quad4(
      out,
      'carved',
      f.P(l, lo - 0.24, 0.13),
      f.P(r, hi - 0.24, 0.13),
      f.P(r, hi, 0.16),
      f.P(l, lo, 0.16),
      light,
    );
  }
}

function pitchedRoof(out, box, eave, peak, transverse, level) {
  const [x0, x1, z0, z1] = box;
  const [a, b, c, d] = [
    [x0 - 0.35, z0 - 0.38],
    [x0 - 0.35, z1 + 0.38],
    [x1 + 0.35, z1 + 0.38],
    [x1 + 0.35, z0 - 0.38],
  ];
  const p = ([x, z]) => at(x, eave, z);
  if (transverse) {
    const middle = (x0 + x1) / 2;
    const t = at(middle, peak, z0 - 0.38),
      q = at(middle, peak, z1 + 0.38);
    roofFace(out, 'slate', p(a), p(b), q, t, mul(gray, 1.05));
    roofFace(out, 'slate', p(c), p(d), t, q, gray);
  } else {
    const middle = (z0 + z1) / 2;
    const t = at(x0 - 0.35, peak, middle),
      q = at(x1 + 0.35, peak, middle);
    roofFace(out, 'slate', p(d), p(a), t, q, mul(gray, 1.05));
    roofFace(out, 'slate', p(b), p(c), q, t, gray);
  }
  const faces = frames(rectangles(...box));
  for (const i of transverse ? [1, 3] : [0, 2]) gable(out, faces[i], eave, peak - eave, level);
  const span = transverse ? x1 - x0 : z1 - z0;
  const overhang = transverse ? 0.35 : 0.38;
  const enclosure = eave + ((peak - eave) * overhang) / (span / 2 + overhang) + 0.008;
  for (const i of transverse ? [0, 2] : [1, 3]) {
    const f = faces[i];
    face(out, 'ashlar', f, 0, f.length, eave, enclosure, 0, stone);
  }
}

function buttress(out, f, u, y0, height, width, d, level, seed) {
  const l = u - width / 2,
    r = u + width / 2;
  fbox(out, 'ashlar', f, l, r, y0, y0 + height * 0.58, -0.08, d, mul(stone, variance(seed)));
  fbox(
    out,
    'ashlar',
    f,
    l + 0.1,
    r - 0.1,
    y0 + height * 0.58,
    y0 + height - 0.62,
    -0.065,
    d * 0.63,
    mul(stone, variance(seed + 1)),
  );
  const y = y0 + height - 0.62;
  tri(
    out,
    'carved',
    f.P(l + 0.1, y, d * 0.63),
    f.P(r - 0.1, y, d * 0.63),
    f.P(u, y + 0.61, d * 0.6),
    light,
  );
  if (level === 3)
    band(out, f, y0 + height * 0.55, 0.24, d + 0.07, level, light, l - 0.08, r + 0.08);
}

function bays(f, offset, step, fn) {
  const arr = [];
  for (let x = offset; x < f.length - offset + 0.01; x += step) arr.push(fn(x));
  return arr;
}

function churchBody(out, level) {
  const nave = boxOf(site.parts.find((part) => part.id === 35184877758799));
  const transept = boxOf(site.parts.find((part) => part.id === 35184877758798));
  const sideAisle = boxOf(site.parts.find((part) => part.id === 35184877758800));
  const runs = [nave, transept, sideAisle];
  runs.forEach((box, i) => {
    const base = i === 2 ? -0.35 : 0,
      topY = [24.55, 23.03, 14.65][i];
    const ring = rectangles(...box);
    if (i > 0) stoneBase(out, ring, base, level, i);
    frames(ring).forEach((f, j) => {
      const long = j % 2 === 1;
      const holes = [];
      if (level > 0 && i === 0 && long) {
        for (const x of bays(f, 17.6, level === 1 ? 12.1 : 7.95, (n) => n)) {
          holes.push(rise(x, 19.37, 1.43, 3.98));
        }
      }
      if (level > 0 && i === 1 && long) {
        for (const x of [f.length * 0.27, f.length * 0.73])
          holes.push(rise(x, 12.9, 1.6, 7.0, 'point'));
        if (j === 1) holes.push(rise(f.length / 2, -0.18, 3.0, 6.6, 'point', 'wood'));
      }
      if (level > 0 && i === 2 && long) {
        for (const x of bays(f, 4.8, 7.85, (n) => n)) {
          const northPortal = j === 3 && x > 19 && x < 31;
          if (!northPortal) holes.push(rise(x, 7.55, 1.83, 4.9, 'point'));
        }
      }
      wall(out, f, base, topY, holes, level, 9 + 5 * i + j);
      if (i === 2 && long) face(out, 'ashlar', f, 0, f.length, topY, topY + 0.26, 0, stone);
      band(out, f, topY - 0.48, 0.38, 0.31, level);
      if (level >= 2 && i > 0 && long) {
        for (const x of bays(f, 1.26, i === 1 ? f.length - 2.54 : 7.84, (n) => n)) {
          if (i === 2 && j === 3 && x > 19 && x < 31) continue;
          buttress(out, f, x, base, topY - 1.6, 1.05, i === 1 ? 0.48 : 0.68, level, Math.round(x));
        }
      }
    });
    if (i < 2) {
      pitchedRoof(out, box, topY, i === 0 ? 32.42 : 32.73, i === 1, level);
    } else {
      const [x0, x1, z0, z1] = box;
      const [n, s] = [nave[2] + 0.1, nave[3] - 0.1];
      roofFace(
        out,
        'slate',
        at(x0, topY, z0 - 0.2),
        at(x1, topY, z0 - 0.2),
        at(x1, 20.3, n),
        at(x0, 20.3, n),
        gray,
      );
      roofFace(
        out,
        'slate',
        at(x1, topY, z1 + 0.2),
        at(x0, topY, z1 + 0.2),
        at(x0, 20.3, s),
        at(x1, 20.3, s),
        mul(gray, 1.1),
      );
    }
  });
}

function towerStairs(out, f, m, isNorth, level) {
  const n = isNorth ? 9 : 12,
    depth = isNorth ? 3.37 : 4.07,
    floor = isNorth ? -1.85 : -2.56;
  const steps = level < 2 ? 3 : n;
  for (let i = 0; i < steps; i++) {
    const lower = depth * (1 - i / steps);
    const upper = depth * (1 - (i + 1) / steps);
    const stairY = mix(floor, -0.09, (i + 1) / steps);
    fbox(
      out,
      'carved',
      f,
      m - 2.03,
      m + 2.03,
      floor - 0.27,
      stairY,
      upper,
      lower,
      mul(slab, variance(i, n)),
    );
  }
  if (level >= 2) {
    for (const direction of [-1, 1]) {
      const side = m + direction * 2.17;
      for (let i = 0; i < 5; i++) {
        fbox(
          out,
          'ashlar',
          f,
          side - 0.13,
          side + 0.13,
          floor - 0.24,
          mix(floor + 0.55, 0.53, (i + 1) / 5),
          (depth * (4 - i)) / 5,
          (depth * (5 - i)) / 5,
          foot,
        );
      }
    }
  }
}

function carvedPortal(out, f, center, doorWidth, y, h, level, seed) {
  if (level < 2) return;
  for (const s of [-1, 1]) {
    for (let i = 0; i < (level === 3 ? 4 : 2); i++) {
      const x = center + s * (doorWidth / 2 + 0.2 + i * 0.23);
      const depth = 0.22 + i * 0.12;
      const hh = h - doorWidth * 0.53 + 0.26;
      fbox(
        out,
        'carved',
        f,
        x - 0.076,
        x + 0.076,
        y,
        y + hh,
        depth - 0.15,
        depth,
        mul(light, variance(i, seed)),
      );
      band(out, f, y + hh - 0.01, 0.18, depth + 0.07, level, light, x - 0.12, x + 0.12);
    }
  }
}

function eastClock(out, f, level) {
  const center = f.length / 2;
  const pos = [center, 21.05];
  const ring = (radius, d) =>
    Array.from({ length: level === 3 ? 24 : 12 }, (_, i) => {
      const theta = (Math.PI * 2 * i) / (level === 3 ? 24 : 12);
      return f.P(pos[0] + Math.cos(theta) * radius, pos[1] + Math.sin(theta) * radius, d);
    });
  fan(out, 'bronze', ring(1.86, 0.2), bronze);
  fan(out, 'glass', ring(1.67, 0.225), clock);
  if (level < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const u = center + 1.36 * Math.cos(a),
      y = pos[1] + 1.36 * Math.sin(a);
    face(out, 'bronze', f, u - 0.043, u + 0.043, y - 0.052, y + 0.052, 0.24, gold);
  }
  tri(
    out,
    'bronze',
    f.P(center - 0.06, pos[1] - 0.08, 0.25),
    f.P(center + 0.064, pos[1] - 0.078, 0.25),
    f.P(center + 0.26, pos[1] + 1.19, 0.25),
    gold,
  );
  tri(
    out,
    'bronze',
    f.P(center + 0.035, pos[1] + 0.05, 0.25),
    f.P(center - 0.63, pos[1] + 0.34, 0.25),
    f.P(center - 0.014, pos[1] - 0.07, 0.25),
    gold,
  );
}

function oculus(out, f, y, radius, level) {
  const m = f.length / 2;
  const points = (r, d) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      return f.P(m + r * Math.cos(a), y + r * Math.sin(a), d);
    });
  fan(out, 'carved', points(radius + 0.14, 0.04), light);
  fan(out, 'glass', points(radius, 0.061), dark);
  if (level < 3) return;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    tri(
      out,
      'carved',
      f.P(m, y, 0.075),
      f.P(m + radius * Math.cos(a - 0.053), y + radius * Math.sin(a - 0.053), 0.075),
      f.P(m + radius * Math.cos(a + 0.053), y + radius * Math.sin(a + 0.053), 0.075),
      light,
    );
  }
}

function eastTower(out, box, level, north) {
  const ring = rectangles(...box);
  stoneBase(out, ring, -0.16, level, north ? 43 : 18);
  frames(ring).forEach((f, i) => {
    const m = f.length / 2;
    const holes = [];
    if (level >= 1) {
      if (i === 2) {
        holes.push(rise(m, -0.14, 2.83, 5.22, 'round', 'wood'));
        if (level < 2) holes.push(rise(m, 10.65, 1.66, 2.1));
      } else if (level >= 2) {
        holes.push(rise(m, 8.85, 1.52, 3.14));
      }
      const stages = level < 3 ? [26.4, 42.1, 48.38] : [20.5, 26.4, 33.12, 42.1, 48.38];
      for (const y of stages) {
        if (north && (i === 2 || i === 3) && y === 20.5) continue;
        const count = y < 40 ? 2 : 3,
          span = y < 40 ? 1.73 : 1.69;
        for (let j = 0; j < count; j++) {
          const u = m + span * (j - (count - 1) / 2);
          holes.push(rise(u, y, y < 40 ? 1.19 : 1.18, y < 40 ? 3.13 : 4.06));
        }
      }
    }
    wall(out, f, -0.16, 53.76, holes, level, i + 6);
    if (north && (i === 2 || i === 3) && level >= 1) eastClock(out, f, level);
    for (const y of [7.25, 16.2, 24.82, 32.03, 39.75, 47.12, 53.38]) {
      if (level === 0 && y !== 16.2 && y !== 39.75 && y !== 53.38) continue;
      band(out, f, y, y === 53.38 ? 0.48 : 0.24, y >= 39 ? 0.25 : 0.15, level);
    }
    if (i === 2) {
      towerStairs(out, f, m, north, level);
      carvedPortal(out, f, m, 2.83, -0.14, 5.22, level, i);
      if (level >= 2) oculus(out, f, 10.65, 0.83, level);
    }
  });
}

function westTower(out, box, level) {
  const lower = rectangles(...box);
  stoneBase(out, lower, -0.06, level, 5);
  frames(lower).forEach((f, i) => {
    const m = f.length / 2;
    const holes = level === 0 ? [] : [rise(m, 18.16, 1.54, 6.14, 'point')];
    if (level >= 2) holes.push(rise(m, 8.36, 1.15, 3.74, 'point'));
    wall(out, f, -0.06, 31.72, holes, level, i + 32);
    for (const y of [11.6, 26.2, 31.28]) band(out, f, y, 0.3, 0.29, level);
  });
  const upper = bevel(...box, 0.22);
  for (let i = 0; i < 4; i++) {
    const a = upper[(2 * i + 7) % 8],
      b = upper[i * 2],
      [u, v] = lower[i];
    top(out, 'ashlar', at(a[0], 31.72, a[1]), at(u, 31.72, v), at(b[0], 31.72, b[1]), stone);
  }
  frames(upper).forEach((f, i) => {
    const m = f.length / 2,
      w = Math.min(1.13, f.length * 0.215);
    const holes = [];
    if (level >= 1 && i % 2 === 0) {
      for (const y of [33.73, 40.31, 47.18]) {
        if (level < 2 && y < 40) continue;
        for (const s of [-1, 1])
          holes.push(rise(m + s * w * 0.63, y, w, y < 41 ? 4.95 : 4.08, 'point'));
      }
    }
    if (level >= 2 && i % 2 === 1) {
      for (const y of [34.25, 41.8, 47.75])
        holes.push(rise(m, y, Math.min(0.74, f.length * 0.42), 3.21, 'point'));
    }
    wall(out, f, 31.72, 53.22, holes, level, i + 31);
    for (const y of [32.1, 39.23, 46.65, 52.88]) {
      if (level === 0 && y !== 52.88) continue;
      band(out, f, y, 0.28, 0.2, level);
    }
    if (level >= 2 && i % 2 === 1) {
      // Laon-type open corner galleries sit proud of the beveled belfry walls.
      for (const y of [33.03, 40.54, 46.89]) {
        const g = Math.min(f.length * 0.47, 1.23),
          depth = 0.78,
          columns = level === 3 ? 3 : 2;
        band(out, f, y, 0.23, depth, level, light, m - g, m + g);
        band(out, f, y + 3.47, 0.22, depth, level, light, m - g, m + g);
        for (let j = 0; j < columns; j++) {
          const a = m + mix(-g + 0.12, g - 0.12, j / (columns - 1));
          fbox(
            out,
            'carved',
            f,
            a - 0.074,
            a + 0.074,
            y + 0.22,
            y + 3.47,
            depth - 0.2,
            depth,
            light,
          );
          if (level === 3) {
            for (const h of [y + 0.28, y + 3.19])
              band(out, f, h, 0.17, depth + 0.04, level, foot, a - 0.11, a + 0.11);
          }
        }
      }
    }
  });
}

function spire(out, box, level, eastern) {
  const [x0, x1, z0, z1] = box;
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2,
    dx = (x1 - x0) / 2,
    dz = (z1 - z0) / 2;
  const lower = eastern ? 53.76 : 53.22;
  const apex = eastern ? 75.09 : 73.27;
  const planar = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
    [1, 0],
    [1, -1],
    [0, -1],
  ];
  const base = planar.map(([a, b], i) =>
    at(x + a * dx * 1.03, lower + (i % 2) * (eastern ? 3.11 : 2.27), z + b * dz * 1.03),
  );
  for (const [i, f] of frames(rectangles(...box)).entries()) {
    gable(out, f, lower - 0.007, eastern ? 3.06 : 2.21, level > 2 ? 2 : 0);
    if (level >= 2 && eastern) {
      const m = f.length / 2;
      fan(
        out,
        'glass',
        [
          f.P(m - 0.28, lower + 0.43, 0.022),
          f.P(m + 0.28, lower + 0.43, 0.022),
          f.P(m + 0.16, lower + 1.26, 0.022),
          f.P(m - 0.16, lower + 1.26, 0.022),
        ],
        dark,
      );
    }
  }
  const roof =
    level === 0
      ? [
          [0.68, 0.29],
          [0.25, 0.69],
        ]
      : [
          [0.79, 0.26],
          [0.56, 0.4],
          [0.347, 0.6],
          [0.168, 0.8],
          [0.062, 0.947],
        ];
  let prev = base;
  for (const [radius, h] of roof) {
    const ring = planar.map(([a, b], i) => {
      const n = i % 2 ? 1.17 : 0.83;
      return at(x + a * dx * radius * n, mix(lower, apex, h), z + b * dz * radius * n);
    });
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      roofFace(out, 'copper', prev[i], prev[j], ring[j], ring[i], mul(green, variance(i, 2)));
      if (level === 3) {
        const section = (r, t) => r[i].map((v, k) => mix(v, r[j][k], t) + (k === 1 ? 0.023 : 0));
        roofFace(
          out,
          'copper',
          section(prev, 0.506),
          section(prev, 0.529),
          section(ring, 0.531),
          section(ring, 0.504),
          mul(green, 1.2),
        );
      }
    }
    prev = ring;
  }
  const tip = at(x, apex, z);
  for (let i = 0; i < 8; i++)
    top(out, 'copper', prev[i], prev[(i + 1) % 8], tip, mul(green, variance(i, 2)));
  if (level >= 1) {
    const f = wallFace(xz([x - 1, z]), xz([x + 1, z]));
    const y = eastern ? 76 : 74;
    fbox(out, 'bronze', f, 0.951, 1.049, apex - 0.17, y, -0.045, 0.045, bronze);
    fbox(out, 'bronze', f, 0.66, 1.34, y - 0.29, y - 0.2, -0.036, 0.036, bronze);
  } else {
    const f = wallFace(xz([x - 1, z]), xz([x + 1, z]));
    face(out, 'bronze', f, 0.957, 1.043, apex, eastern ? 76 : 74, 0, bronze);
  }
}

function choir(out, part, level) {
  const ring = outwardRing(part.ring);
  const eastern = part.mid[0] > 0;
  const bottom = 0.07,
    topY = eastern ? 24.38 : 24.85;
  stoneBase(out, ring, bottom, level, eastern ? 12 : 16);
  frames(ring).forEach((f, i) => {
    const j = (i + 1) % ring.length,
      x = (ring[i][0] + ring[j][0]) / 2;
    const exterior = eastern ? x > 42.5 : x < -42.0;
    const m = f.length / 2;
    const openings = [];
    if (level >= 1 && exterior) {
      const width = Math.min(f.length * 0.53, eastern ? 1.98 : 2.47);
      openings.push(
        rise(m, eastern ? 9.62 : 7.46, width, eastern ? 9.9 : 13.45, eastern ? 'round' : 'point'),
      );
      if (eastern && level >= 2) {
        for (const s of [-0.29, 0, 0.29])
          openings.push(rise(m + s * f.length, 21.4, f.length * 0.21, 1.75, 'round', 'ashlar'));
      }
      if (level === 3 && !eastern) {
        for (const s of [-0.23, 0.23])
          openings.push(rise(m + s * f.length, 4.22, 0.59, 2.12, 'point'));
      }
    }
    wall(out, f, bottom, topY, openings, level, i + 25);
    if (exterior) {
      for (const y of level === 0 ? [20.54, topY - 0.35] : [5.98, 8.6, 20.54, topY - 0.35]) {
        band(out, f, y, 0.24, 0.21, level, light);
      }
      if (level >= 2) {
        for (const u of [0.17, f.length - 0.17]) {
          buttress(
            out,
            f,
            u,
            bottom,
            eastern ? 20.46 : 22.46,
            0.53,
            eastern ? 0.21 : 0.36,
            level,
            i,
          );
        }
      }
    }
  });
  const x = eastern ? 42.57 : -42.23,
    z = part.mid[1];
  const peak = at(x, eastern ? 27.51 : 27.23, z);
  for (let i = 0; i < ring.length; i++) {
    const A = ([u, v]) => at(x + (u - x) * 1.034, topY, z + (v - z) * 1.04);
    top(out, 'slate', A(ring[i]), A(ring[(i + 1) % ring.length]), peak, mul(gray, variance(i, 17)));
  }
}

function porch(out, part, level, isGate) {
  const box = boxOf(part),
    ring = rectangles(...box);
  const topY = isGate ? 12.42 : 7.24,
    bottom = -0.23;
  stoneBase(out, ring, bottom, level, 64);
  for (const [i, f] of frames(ring).entries()) {
    const m = f.length / 2,
      holes = [];
    if (level >= 1 && i === 3) {
      holes.push(rise(m, bottom, isGate ? 3.25 : 1.38, isGate ? 6.81 : 3.14, 'round', 'wood'));
      if (isGate) holes.push(rise(m, 8.11, 1.02, 2.64));
    }
    wall(out, f, bottom, topY, holes, level, 70 + i);
    band(out, f, topY - 0.35, 0.35, 0.17, level);
    if (isGate && i === 3) {
      carvedPortal(out, f, m, 3.25, bottom, 6.81, level, 3);
      if (level >= 2) band(out, f, 0.02, 0.18, 0.48, level, light, m - 1.96, m + 1.96);
    }
  }
  pitchedRoof(out, box, topY, isGate ? 13.9 : 8.12, isGate, level);
}

function build(out, level) {
  churchBody(out, level);
  for (const choirPart of site.choirParts) choir(out, choirPart, level);
  for (const part of site.towerParts) {
    const box = boxOf(part),
      eastern = part.type === 'romanesque';
    if (eastern) eastTower(out, box, level, part.mid[1] < 0);
    else westTower(out, box, level);
    spire(out, box, level, eastern);
  }
  porch(
    out,
    site.parts.find((p) => p.id === 35184877844230),
    level,
    true,
  );
  porch(
    out,
    site.parts.find((p) => p.id === 35184878189718),
    level,
    false,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
