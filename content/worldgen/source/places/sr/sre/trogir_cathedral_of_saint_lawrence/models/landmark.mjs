import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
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
  ashlar: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.84 },
  slate: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.72 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.61, metallic: 0.39 },
  flag: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.91 },
  shadow: { slot: 'window', name: 'Shaded openings', localRef: 'palette:#ffffff', roughness: 0.67 },
};

const light = rgb('d4c6aa');
const wall = rgb('c5b69c');
const recess = rgb('a79982');
const clay = rgb('b66d49');
const red = rgb('b56443');
const dark = rgb('645f50');
const slate = rgb('6e6d64');
const oak = rgb('665440');
const iron = rgb('827354');
const cream = rgb('ddd1b4');
const {
  plan,
  frame: { u, v },
} = site;
const xy = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const p = (x, y, z) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const F = (a, b) => wallFace(xy(...a), xy(...b));
const west = -18.77;
const east = 16.62;
const south = 10.88;
const north = -7.96;
const naveWest = -10.58;
const porchTop = 10.08;
const aisleEave = 9.22;
const naveEave = 14.6;
const naveRidge = 18.66;
const tx = -15.07;
const tz = 7.14;

function box(out, slot, a, b, lo, hi, n, s, color) {
  const f = F([a, s], [b, s]);
  fbox(out, slot, f, 0, f.length, lo, hi, n - s, 0, color, { bottom: true });
}

function panel(out, slot, f, a, b, low, high, d, color) {
  if (b - a < 1e-5 || high - low < 1e-5) return;
  quad4(out, slot, f.P(a, low, d), f.P(b, low, d), f.P(b, high, d), f.P(a, high, d), color);
}

function arch(center, width, low, top, point, level) {
  const r = width / 2;
  const rise = point ? r * 1.35 : r;
  const path = point ? pointedArch(r, rise, 3 + level) : roundArch(r, 5 + level * 2);
  return {
    a: center - r,
    b: center + r,
    low,
    top,
    head: path.map(([x, y]) => [center + x, top - rise + y]),
  };
}

function archWall(out, f, bottom, top, sections, thickness) {
  const front = (x, y, d) => f.P(x, y, d);
  const patch = (a, b, c, d) => {
    quad4(out, 'ashlar', front(...a, 0), front(...b, 0), front(...c, 0), front(...d, 0), wall);
    quad4(
      out,
      'ashlar',
      front(...d, -thickness),
      front(...c, -thickness),
      front(...b, -thickness),
      front(...a, -thickness),
      recess,
    );
  };
  const slab = (a, b, lo, hi) => {
    if (b - a < 1e-5 || hi - lo < 1e-5) return;
    patch([a, lo], [b, lo], [b, hi], [a, hi]);
  };
  let left = 0;
  for (const hole of sections) {
    slab(left, hole.a, bottom, top);
    slab(hole.a, hole.b, bottom, hole.low);
    const edge = [[hole.a, hole.low], ...hole.head, [hole.b, hole.low]];
    for (let i = 1; i < hole.head.length; i++) {
      const a = hole.head[i - 1],
        b = hole.head[i];
      if (b[0] - a[0] > 1e-6) patch(a, b, [b[0], top], [a[0], top]);
    }
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1],
        b = edge[i];
      quad4(
        out,
        'trim',
        front(...b, 0),
        front(...a, 0),
        front(...a, -thickness),
        front(...b, -thickness),
        recess,
      );
    }
    left = hole.b;
  }
  slab(left, f.length, bottom, top);
}

function molding(out, f, hole, width, depth, color, includeJambs = true, start = 0) {
  const { a, b, low, head } = hole;
  const cy = head[0][1];
  const midX = (a + b) * 0.5;
  const profile = head.map(([x, y]) => {
    const dx = x - midX,
      dy = y - cy,
      mag = Math.hypot(dx, dy);
    return [
      [x, y],
      [x + (dx / mag) * width, y + (dy / mag) * width],
    ];
  });
  for (let i = 1; i < profile.length; i++) {
    const [[a, y], [aa, ay]] = profile[i - 1],
      [[b, z], [bb, bz]] = profile[i];
    if (b - a < 1e-6) continue;
    quad4(
      out,
      'trim',
      f.P(a, y, depth),
      f.P(b, z, depth),
      f.P(bb, bz, depth),
      f.P(aa, ay, depth),
      color,
    );
    if (start !== null)
      quad4(
        out,
        'trim',
        f.P(b, z, depth),
        f.P(a, y, depth),
        f.P(a, y, start),
        f.P(b, z, start),
        color,
      );
  }
  if (!includeJambs) return;
  fbox(out, 'trim', f, a - width, a, low, cy, start ?? 0, depth, color);
  fbox(out, 'trim', f, b, b + width, low, cy, start ?? 0, depth, color);
}

function inset(out, f, center, bottom, width, top, point, level) {
  const shape = arch(center, width, bottom, top, point, level);
  const cap = [[shape.a, bottom], [shape.b, bottom], ...shape.head.toReversed()];
  for (let i = 1; i < cap.length - 1; i++) {
    const [a, b] = cap[i],
      [c, d] = cap[i + 1];
    if (Math.abs((a - shape.a) * (d - bottom) - (b - bottom) * (c - shape.a)) < 1e-6) continue;
    tri(
      out,
      'shadow',
      f.P(...cap[0], 0.036),
      f.P(...cap[i], 0.036),
      f.P(...cap[i + 1], 0.036),
      dark,
    );
  }
  if (level > 0) molding(out, f, shape, 0.1, 0.11, light);
  return shape;
}

function cylinder(out, slot, f, x, z, y0, y1, r0, r1, segments, color) {
  const pos = (r, y, i) =>
    f.P(
      x + Math.cos((i * Math.PI * 2) / segments) * r,
      y,
      z + Math.sin((i * Math.PI * 2) / segments) * r,
    );
  for (let i = 0; i < segments; i++) {
    quad4(out, slot, pos(r0, y0, i), pos(r1, y1, i), pos(r1, y1, i + 1), pos(r0, y0, i + 1), color);
    tri(out, slot, f.P(x, y1, z), pos(r1, y1, i + 1), pos(r1, y1, i), color);
  }
}

function oculus(out, f, x, y, r, level, petals = 12) {
  const n = [10, 16, 24, 32][level];
  const radial = (a, b, d) => f.P(x + Math.cos(a) * b, y + Math.sin(a) * b, d);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    tri(out, 'shadow', f.P(x, y, 0.038), radial(a, r, 0.038), radial(b, r, 0.038), dark);
    if (level < 1) continue;
    quad4(
      out,
      'trim',
      radial(a, r, 0.13),
      radial(a, r * 1.115, 0.13),
      radial(b, r * 1.115, 0.13),
      radial(b, r, 0.13),
      light,
    );
  }
  if (level < 1) return;
  const count = level === 1 ? Math.min(petals, 8) : petals;
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count;
    const circ = [
      radial(a, r * 0.14, 0.15),
      radial(a - 0.14, r * 0.64, 0.15),
      radial(a, r * 0.95, 0.15),
      radial(a + 0.14, r * 0.64, 0.15),
    ];
    if (level === 3) beamPath(out, 'trim', circ, Math.max(0.041, 0.052 * r), 0.075, cream, true);
    else
      quad4(
        out,
        'trim',
        radial(a - 0.036, r * 0.16, 0.15),
        radial(a - 0.036, r * 0.94, 0.15),
        radial(a + 0.036, r * 0.94, 0.15),
        radial(a + 0.036, r * 0.16, 0.15),
        cream,
      );
  }
}

function gable(out, a, b, n, s, y0, y1, level) {
  const c = (n + s) * 0.5;
  const a0 = a - 0.07,
    b1 = b + 0.09;
  quad4(out, 'roof', p(a0, y0, n), p(a0, y1, c), p(b1, y1, c), p(b1, y0, n), clay);
  quad4(out, 'roof', p(a0, y1, c), p(a0, y0, s), p(b1, y0, s), p(b1, y1, c), clay);
  tri(out, 'ashlar', p(a, y0, n), p(a, y0, s), p(a, y1, c), wall);
  tri(out, 'ashlar', p(b, y0, s), p(b, y0, n), p(b, y1, c), wall);
  if (level === 0) return;
  for (const edge of [n, s])
    beam(out, 'trim', p(a0, y0 - 0.08, edge), p(b1, y0 - 0.08, edge), 0.15, 0.24, light);
  beam(out, 'roof', p(a0, y1 + 0.047, c), p(b1, y1 + 0.047, c), 0.14, 0.15, red);
  for (const x of [a0, b1])
    for (const edge of [n, s])
      beam(out, 'trim', p(x, y0 - 0.09, edge), p(x, y1, c), 0.16, 0.18, light);
}

function corbels(out, f, base, interval, level, span = [0, f.length]) {
  if (level < 2) return;
  if (level === 2 && interval > 0.75) interval *= 1.36;
  const n = Math.max(1, Math.round((span[1] - span[0]) / interval));
  const w = (span[1] - span[0]) / n;
  for (let i = 0; i < n; i++) {
    const x = span[0] + (i + 0.5) * w;
    const shape = arch(x, w * 0.83, base - 0.28, base + 0.14, false, level === 1 ? 0 : 1);
    molding(out, f, shape, w * 0.08, 0.18, cream, false, level === 2 ? null : 0);
    if (level === 3)
      fbox(
        out,
        'trim',
        f,
        x - w * 0.48,
        x - w * 0.37,
        base - 0.35,
        base - 0.11,
        0.005,
        0.19,
        light,
      );
  }
}

function nave(out, level) {
  const n = -3.88,
    s = 6.21;
  box(out, 'ashlar', naveWest, east, -0.47, aisleEave - 0.66, north, south, wall);
  box(
    out,
    'ashlar',
    naveWest,
    east,
    aisleEave - 0.67,
    aisleEave + 0.01,
    north + 0.48,
    south - 0.48,
    dark,
  );
  box(out, 'ashlar', naveWest, east, aisleEave - 0.15, naveEave, n, s, light);
  gable(out, naveWest, east, n - 0.16, s + 0.16, naveEave, naveRidge, level);
  const slopes = [
    [north, north - 0.14, n + 0.05],
    [south, south + 0.14, s - 0.05],
  ];
  for (const [edge, over, upper] of slopes) {
    const low = [p(naveWest, aisleEave, over), p(east, aisleEave, over)];
    const high = [p(naveWest, 11.92, upper), p(east, 11.92, upper)];
    const q = [low[0], high[0], high[1], low[1]];
    quad4(out, 'roof', ...(edge === north ? q : q.toReversed()), clay);
    tri(
      out,
      'ashlar',
      p(naveWest, aisleEave, over),
      p(naveWest, 11.92, upper),
      p(naveWest, aisleEave, upper),
      wall,
    );
    tri(
      out,
      'ashlar',
      p(east, aisleEave, upper),
      p(east, 11.92, upper),
      p(east, aisleEave, over),
      wall,
    );
    if (level > 0) beam(out, 'trim', low[0], low[1], 0.17, 0.21, light);
  }
  const naveFront = F([naveWest, n], [naveWest, s]);
  oculus(out, naveFront, (s - n) * 0.5, 13.63, 2.21, level);
  if (level > 0) oculus(out, naveFront, (s - n) * 0.5, 17.41, 0.44, level, 6);
  for (const [f, roofF] of [
    [F([naveWest, south], [east, south]), F([naveWest, s], [east, s])],
    [F([east, north], [naveWest, north]), F([east, n], [naveWest, n])],
  ]) {
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.57) * f.length) / 6;
      if (level > 1) fbox(out, 'trim', f, x - 0.13, x + 0.13, 0.43, 9.19, -0.13, 0.2, light);
      if (level > 0 || i % 2 === 0)
        inset(out, f, x + 1.05, 5.61, 0.48, 7.99, false, level < 3 ? 0 : 1);
      if (level > 0) inset(out, roofF, x + 0.16, 12.44, 0.44, 13.87, false, level === 3 ? 1 : 0);
    }
    corbels(out, f, 8.29, 1.01, level);
    if (level === 3) corbels(out, roofF, 14.12, 0.79, level);
  }
  if (level > 0) {
    const side = F([naveWest, south], [east, south]);
    const door = inset(out, side, 24.06, 0.37, 2.25, 4.81, false, level);
    molding(out, side, door, 0.27, 0.27, light);
    box(out, 'trim', 10.65, 15.56, 0.16, 0.38, 10.66, 11.02, light);
  }
  box(out, 'ashlar', -10.59, -4.0, 0, 8.25, -10.66, -7.99, light);
  gable(out, -10.59, -4.0, -10.75, -7.91, 8.25, 9.56, level);
}

function apses(out, level) {
  for (const [start, end, top] of [
    [14, 21, 9.18],
    [21, 28, 12.48],
    [28, 34, 9.45],
  ]) {
    const poly = plan.slice(start, end + 1);
    const ring = outwardRing(poly.map(([x, z]) => xy(x, z)));
    extrude(out, 'ashlar', ring, -0.62, top, wall, { top: true });
    const crown = poly.map(([x, z], i) =>
      i === 0 || i === poly.length - 1 ? [x, z] : [x + 0.13, z],
    );
    extrude(
      out,
      'trim',
      outwardRing(crown.map(([x, z]) => xy(x, z))),
      top - 0.26,
      top + 0.08,
      cream,
    );
    const a = poly[0],
      b = poly.at(-1);
    const hood = p(
      Math.min(a[0], b[0]) - 0.25,
      top + (top > 10 ? 2.62 : 1.82),
      (a[1] + b[1]) * 0.5,
    );
    for (let i = 1; i < poly.length; i++) {
      const [x, z] = crown[i - 1],
        [xx, zz] = crown[i];
      const q0 = p(x, top + 0.08, z),
        q1 = p(xx, top + 0.08, zz);
      tri(out, 'roof', q0, q1, hood, clay);
      if (level === 0) continue;
      const f = F(poly[i - 1], poly[i]);
      if (i === Math.floor(poly.length / 2))
        inset(out, f, f.length * 0.51, top - 4.5, 0.68, top - 1.63, false, level);
      if (level === 3) corbels(out, f, top - 0.62, 0.52, level);
      if (level > 1)
        beam(out, 'trim', p(x, top - 0.22, z), p(x, top - 4.59, z), 0.105, 0.136, light);
    }
  }
}

function figure(out, f, x, d, y, h, level, slot = 'trim', tint = light) {
  const count = level === 3 ? 7 : 5;
  cylinder(out, slot, f, x, d, y, y + h * 0.61, h * 0.159, h * 0.116, count, tint);
  cylinder(out, slot, f, x + 0.019, d, y + h * 0.6, y + h * 0.79, h * 0.11, h * 0.093, count, tint);
  cylinder(
    out,
    slot,
    f,
    x + 0.019,
    d,
    y + h * 0.77,
    y + h * 0.94,
    h * 0.087,
    h * 0.071,
    count,
    tint,
  );
  cylinder(out, slot, f, x + 0.019, d, y + h * 0.94, y + h, h * 0.071, h * 0.019, count, tint);
  if (level > 1)
    beam(
      out,
      slot,
      f.P(x + 0.04, y + h * 0.67, d + 0.09),
      f.P(x + h * 0.143, y + h * 0.42, d + 0.17),
      h * 0.058,
      h * 0.059,
      tint,
    );
}

function portal(out, f, level) {
  const c = f.length * 0.5;
  if (level === 0) {
    panel(out, 'shadow', f, c - 1.33, c + 1.33, 0.34, 4.48, 0.034, dark);
    return;
  }
  panel(out, 'timber', f, c - 1.25, c + 1.25, 0.39, 4.34, 0.042, oak);
  const tympanum = roundArch(1.56, 9 + level * 2);
  for (let i = 1; i < tympanum.length; i++)
    tri(
      out,
      'trim',
      f.P(c, 4.32, 0.19),
      f.P(c + tympanum[i][0], 4.32 + tympanum[i][1], 0.19),
      f.P(c + tympanum[i - 1][0], 4.32 + tympanum[i - 1][1], 0.19),
      light,
    );
  for (const [r, w, d, tint] of [
    [1.54, 0.19, 0.26, slate],
    [1.76, 0.27, 0.34, cream],
    [2.04, 0.26, 0.46, light],
  ]) {
    const a = arch(c, 2 * r, 0.45, 4.33 + r, false, level);
    molding(out, f, a, w, d, tint, true, 0.035);
  }
  for (const sign of [-1, 1]) {
    const flank = c + sign * 2.52;
    fbox(out, 'slate', f, flank - 0.38, flank + 0.38, 0.25, 0.69, 0.18, 0.86, slate);
    fbox(out, 'trim', f, flank - 0.38, flank + 0.38, 0.69, 0.86, 0.19, 0.84, cream);
    if (level > 1) {
      cylinder(out, 'trim', f, flank, 0.58, 0.84, 1.28, 0.25, 0.18, 6, light);
      cylinder(out, 'trim', f, flank - 0.06 * sign, 0.82, 1.02, 1.47, 0.188, 0.13, 6, cream);
      beam(
        out,
        'trim',
        f.P(flank - 0.1, 0.88, 0.69),
        f.P(flank - 0.11, 1.07, 0.95),
        0.126,
        0.127,
        cream,
      );
      figure(out, f, flank, 0.58, 1.47, 1.68, level, 'trim', cream);
      for (let i = 0; i < 3; i++)
        figure(out, f, c + sign * 2.1, 0.42, 1.09 + 0.89 * i, 0.64, level);
    }
  }
  if (level > 1)
    for (let i = 0; i < 5; i++)
      figure(out, f, c - 0.91 + i * 0.43, 0.27, 4.47, 0.36 + 0.04 * (i % 2), level);
  if (level > 1) figure(out, f, c, 0.54, 6.72, 0.9, level);
}

function porch(out, level) {
  const f = F([west, -6.4], [west, south]);
  const side = F([west, south], [naveWest, south]);
  const westDoor = arch(f.length * 0.49, 4.16, 0.24, 6.66, false, level);
  const sideDoor = arch(side.length * 0.51, 4.58, 0.22, 6.23, false, level);
  archWall(out, f, -0.38, porchTop, [westDoor], 0.77);
  archWall(out, side, -0.38, porchTop, [sideDoor], 0.77);
  const portalWall = F([naveWest, -6.4], [naveWest, south]);
  portal(out, portalWall, level);
  molding(out, f, westDoor, 0.21, 0.17, light);
  molding(out, side, sideDoor, 0.25, 0.24, light);
  box(out, 'trim', west - 0.04, naveWest + 0.02, -0.62, 0.29, -6.39, south + 0.02, light);
  box(
    out,
    'trim',
    west - 0.17,
    naveWest + 0.17,
    porchTop - 0.2,
    porchTop + 0.22,
    -6.56,
    south + 0.17,
    light,
  );
  box(out, 'ashlar', west, naveWest, 0.21, 8.79, -10.7, -6.39, wall);
  gable(out, west, naveWest, -10.79, -6.36, 8.78, 9.58, level);
  const bapt = F([west, -10.69], [west, -6.4]);
  oculus(out, bapt, bapt.length * 0.49, 6.62, 1.16, level, 10);
  if (level === 0) return;
  for (const fw of [f, side]) {
    for (const bx of [0.25, fw.length * 0.23, fw.length * 0.77, fw.length - 0.24])
      cylinder(out, 'trim', fw, bx, 0.12, 0.39, 9.52, 0.125, 0.107, level > 1 ? 7 : 5, light);
    fbox(
      out,
      'trim',
      fw,
      -0.09,
      fw.length + 0.09,
      porchTop + 0.98,
      porchTop + 1.11,
      -0.09,
      0.24,
      light,
    );
    fbox(
      out,
      'trim',
      fw,
      -0.09,
      fw.length + 0.09,
      porchTop + 0.27,
      porchTop + 0.38,
      -0.09,
      0.24,
      light,
    );
    const posts = Math.ceil(fw.length / (level === 1 ? 0.91 : level === 2 ? 0.44 : 0.33));
    for (let i = 0; i <= posts; i++) {
      const u = (i * fw.length) / posts;
      fbox(
        out,
        'trim',
        fw,
        u - 0.074,
        u + 0.074,
        porchTop + 0.36,
        porchTop + 0.98,
        -0.04,
        0.14,
        cream,
      );
    }
    corbels(out, fw, 9.49, 0.76, level);
  }
  if (level > 1) {
    for (const [door, face] of [
      [westDoor, f],
      [sideDoor, side],
    ]) {
      beam(
        out,
        'iron',
        face.P(door.a, 0.39, -0.42),
        face.P(door.b, 0.39, -0.42),
        0.07,
        0.075,
        iron,
      );
      for (let i = 0; i <= 16; i++) {
        const u = door.a + ((door.b - door.a) * i) / 16;
        beam(out, 'iron', face.P(u, 0.4, -0.42), face.P(u, 1.61, -0.42), 0.035, 0.042, iron);
      }
    }
  }
}

function towerFaces(size) {
  const a = tx - size * 0.5,
    b = tx + size * 0.5,
    n = tz - size * 0.5,
    s = tz + size * 0.5;
  return [F([a, n], [a, s]), F([a, s], [b, s]), F([b, s], [b, n]), F([b, n], [a, n])];
}

function towerBox(out, slot, size, lo, hi, color) {
  box(out, slot, tx - size * 0.5, tx + size * 0.5, lo, hi, tz - size * 0.5, tz + size * 0.5, color);
}

function balconyFlag(out, level) {
  const z = south + 0.025;
  beam(out, 'iron', p(-17.49, 11.0, z), p(-18.12, 13.71, z + 0.62), 0.045, 0.045, iron);
  const point = (u, v, offset = 0) =>
    p(
      -18.06 + u * 0.91 + v * 0.29,
      13.43 - 2.01 * v - 0.3 * u,
      z + 0.61 - 0.34 * v + Math.sin(2.58 * u) * 0.1 + offset,
    );
  const patch = (a, b, n, s, tint, offset) => {
    const face = [
      point(a, n, offset),
      point(a, s, offset),
      point(b, s, offset),
      point(b, n, offset),
    ];
    quad4(out, 'flag', ...face, tint);
    quad4(out, 'flag', ...face.toReversed(), tint);
  };
  [rgb('c04348'), rgb('dfded4'), rgb('415f93')].forEach((tint, i) => {
    patch(0, 1, i / 3, (i + 1) / 3, tint, 0);
  });
  if (level === 3)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        const tint = (i + j) % 2 === 0 ? rgb('b54040') : rgb('e4ded4');
        patch(0.34 + i * 0.058, 0.4 + i * 0.058, 0.41 + j * 0.045, 0.456 + j * 0.045, tint, 0.013);
      }
}

function towerTier(out, level, index, size, bottom, top) {
  const faces = towerFaces(size);
  const solid = level === 0 || (level === 1 && index === 0);
  if (solid) {
    towerBox(out, 'ashlar', size, bottom, top, wall);
  }
  for (const f of faces) {
    const width = index === 2 ? 0.77 : index === 1 ? 1.53 : 1.17;
    const centres = index === 2 ? [0.216, 0.363, 0.635, 0.783] : [0.287, 0.717];
    const low = bottom + (index === 0 ? 1.56 : index === 1 ? 1.32 : 1.45);
    const high = top - (index === 1 ? 1.63 : index === 2 ? 1.88 : 3.76);
    const holes = centres.map((fraction) =>
      arch(fraction * f.length, width, low, high, index !== 2, Math.max(0, level - 1)),
    );
    if (solid) {
      for (const h of holes) panel(out, 'shadow', f, h.a, h.b, low, high, 0.036, dark);
      continue;
    }
    archWall(out, f, bottom, top, holes, index === 0 ? 0.54 : 0.48);
    for (const hole of holes) {
      if (level > 1)
        molding(out, f, hole, index === 0 ? 0.14 : 0.13, 0.22, cream, true, level === 2 ? null : 0);
      if (index < 2) {
        const u = (hole.a + hole.b) * 0.5;
        cylinder(
          out,
          'trim',
          f,
          u,
          0.116,
          low,
          high - width * 0.66,
          0.068,
          0.056,
          level > 1 ? 6 : 4,
          cream,
        );
      }
      if (index === 1 && level > 1) {
        const mid = (hole.a + hole.b) * 0.5;
        for (let i = 0; i < (level === 3 ? 3 : 2); i++) {
          const y = high - 1.01 - 0.52 * i;
          const q = [
            f.P(mid - 0.5, y, 0.11),
            f.P(mid, y + 0.47, 0.11),
            f.P(mid + 0.5, y, 0.11),
            f.P(mid, y - 0.46, 0.11),
          ];
          beamPath(out, 'trim', q, level === 3 ? 0.064 : 0.075, 0.09, cream, true);
        }
      }
      if (index === 2 && level > 1)
        oculus(out, f, (hole.a + hole.b) * 0.5, high + 0.42, 0.138, level === 3 ? 1 : 0, 4);
    }
    if (level === 1) continue;
    for (const x of [0.16, f.length * 0.49, f.length - 0.16]) {
      cylinder(
        out,
        'trim',
        f,
        x,
        0.07,
        bottom + 0.5,
        top - (index === 0 ? 1.65 : 0.83),
        0.132,
        0.104,
        level === 3 ? 8 : 5,
        light,
      );
      fbox(out, 'trim', f, x - 0.19, x + 0.19, bottom + 0.24, bottom + 0.54, -0.03, 0.25, cream);
      fbox(
        out,
        'trim',
        f,
        x - 0.16,
        x + 0.16,
        top - (index === 0 ? 1.69 : 0.9),
        top - (index === 0 ? 1.47 : 0.68),
        -0.04,
        0.24,
        cream,
      );
    }
    if (index < 2 && level > 1)
      for (let j = 0; j < (index === 0 ? 4 : 6); j++) {
        const count = index === 0 ? 4 : 6,
          w = f.length / count;
        const center = (j + 0.5) * w;
        const h = arch(center, w * 0.8, top - 1.61, top - 0.68, true, 1);
        molding(out, f, h, 0.1, 0.21, cream, false, level === 2 ? null : 0);
      }
  }
  for (const [grow, a, b] of [
    [0.33, -0.26, 0.04],
    [0.68, 0.036, 0.202],
    [0.4, 0.198, 0.338],
  ])
    towerBox(out, 'trim', size + grow, top + a, top + b, light);
}

function tower(out, level) {
  towerTier(out, level, 0, 7.17, porchTop + 0.09, 20.17);
  towerTier(out, level, 1, 6.82, 20.5, 31.36);
  towerTier(out, level, 2, 6.58, 31.68, 38.02);
  towerBox(out, 'ashlar', 6.31, 38.33, 40.04, wall);
  if (level >= 2) {
    beam(out, 'timber', p(tx - 2.87, 36.48, tz), p(tx + 2.87, 36.48, tz), 0.25, 0.27, oak);
    for (const shift of [-1.12, 1.12]) {
      const y = 33.37 + (shift > 0 ? 0.48 : 0);
      const size = shift > 0 ? 0.78 : 0.92;
      const sections = [
        [0, 1],
        [0.17, 0.94],
        [0.55, 0.63],
        [1.45, 0.47],
        [1.87, 0.29],
      ];
      lathe(
        out,
        'iron',
        xy(tx + shift, tz),
        sections.map(([up, radius]) => [y + up * size, radius * size, radius * size]),
        level === 2 ? 8 : 12,
        iron,
        { capBottom: true },
      );
      beam(
        out,
        'iron',
        p(tx + shift, y + size * 1.8, tz),
        p(tx + shift, 36.39, tz),
        0.1,
        0.1,
        iron,
      );
    }
  }
  const k = 3.08;
  const ends = [
    [tx - k, tz - k],
    [tx - k, tz + k],
    [tx + k, tz + k],
    [tx + k, tz - k],
  ];
  const summit = p(tx, 46.48, tz);
  for (let i = 0; i < 4; i++) {
    const [x, z] = ends[i],
      [xx, zz] = ends[(i + 1) % 4];
    tri(out, 'roof', p(x, 40.03, z), p(xx, 40.03, zz), summit, red);
    if (level > 0) {
      beam(out, 'trim', p(x, 40.0, z), summit, 0.108, 0.113, cream);
      const f = F([x - 0.1, z], [x + 0.1, z]);
      if (level > 1) figure(out, f, 0.1, 0, 40.02, 1.26, level);
    }
  }
  const fin = F([tx - 0.1, tz], [tx + 0.1, tz]);
  cylinder(out, 'iron', fin, 0.1, 0, 46.42, 46.68, 0.065, 0.11, level > 1 ? 8 : 6, iron);
  cylinder(out, 'iron', fin, 0.1, 0, 46.66, 46.89, 0.117, 0.042, level > 1 ? 8 : 6, iron);
  if (level >= 2) {
    beam(out, 'iron', p(tx, 46.85, tz), p(tx, 47.39, tz), 0.026, 0.026, iron);
    balconyFlag(out, level);
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  extrude(out, 'slate', outwardRing(plan.map(([x, z]) => xy(x, z))), -0.96, 0.07, recess);
  nave(out, level);
  apses(out, level);
  porch(out, level);
  tower(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
