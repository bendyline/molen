import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  grass: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
  soil: surface('foundation', 'gravel', 1),
  facade: surface('wall', 'stone_limestone_raw', 0.92),
  concrete: surface('trim', 'concrete_plain', 0.98),
  metal: surface('door', 'metal_painted', 0.81, 0.2),
  paving: surface('foundation', 'stone_granite', 0.94),
};

const tones = palette({
  meadow: '628343',
  darkGrass: '4d743b',
  straw: '938b5a',
  dryGrass: '7f7b4a',
  cutEarth: 'be9e76',
  bankShade: '977b59',
  trim: 'cfc5af',
  limestone: 'd7ceb9',
  streak: 'b6aa93',
  pave: 'cdc5b5',
  seam: 'a5a093',
  vent: 'a39f91',
  ventLight: 'b9b3a5',
  metal: 'b8b9af',
  cap: 'b4bbba',
  door: '494b42',
  iron: '383c38',
});
const up = [0, 1, 0];
const forward = [site.facing[0], 0, site.facing[1]];
const lateral = [site.across[0], 0, site.across[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const diff = (a, b) => [a[0] - b[0], a[1] - b[1]];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const tint = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const at = ([x, z], y) => [x, y, z];
const toWorld = (u, v) => [
  u * site.across[0] + v * site.facing[0],
  u * site.across[1] + v * site.facing[1],
];
const toPortal = ([x, z]) => [
  x * site.across[0] + z * site.across[1],
  x * site.facing[0] + z * site.facing[1],
];
const point = (u, y, v) => at(toWorld(u, v), y);

const n = site.localGrade.resolution;
const grade = floorSampler({
  origin: [site.localGrade.origin, site.localGrade.origin],
  stepMeters: site.localGrade.step,
  modelDatumElevationMeters: 0,
  heightsMeters: Array.from({ length: n }, (_, i) =>
    site.localGrade.values.slice(i * n, (i + 1) * n),
  ),
});
const rays = site.toe.map((p) => diff(p, site.apex));
const toeEdges = rays.map((a, i) => [a, diff(rays[(i + 1) % rays.length], a)]);

function baseRadius(p) {
  const ray = diff(p, site.apex);
  if (Math.hypot(...ray) < 1e-6) return 0;
  let edge = Infinity;
  for (const [a, delta] of toeEdges) {
    const div = cross(ray, delta);
    if (Math.abs(div) < 1e-7) continue;
    const hit = cross(a, delta) / div;
    const segment = cross(a, ray) / div;
    if (hit > 0 && segment >= -1e-6 && segment <= 1.000001) edge = Math.min(edge, hit);
  }
  return 1 / edge;
}

function landHeight(p) {
  const [x, z] = p;
  const [u, v] = toPortal(p);
  const r = baseRadius(p);
  const core = Math.max(0, 1 - r * r);
  const broad = site.moundHeightM * Math.pow(core, 1.13);
  const natural =
    broad + 0.16 * core * Math.sin(x * 0.36 + z * 0.21) * Math.sin(z * 0.24 - x * 0.31);
  const head =
    Math.max(0, 1 - Math.abs(v + 0.29) / 1.88) *
    Math.max(0, Math.min(1, (3.2 - Math.abs(u)) / 0.63));
  return grade(p) + 0.014 + mix(natural, 3.11, head);
}

function groundTone([x, z]) {
  const broad =
    (0.5 + 0.5 * Math.sin(x * 0.095 - z * 0.18)) * (0.67 + 0.29 * Math.sin(x * 0.18 + z * 0.058));
  const patch = 0.5 + 0.25 * Math.sin(x * 0.45 + z * 0.59) + 0.2 * Math.sin(z * 0.51 - x * 0.38);
  const green = tint(tones.darkGrass, tones.meadow, 0.34 + 0.55 * patch);
  const dry = tint(tones.dryGrass, tones.straw, 0.37 + 0.46 * patch);
  return tint(green, dry, Math.max(0, Math.min(0.76, broad * 0.76)));
}

function moundNormal([x, z], detail) {
  const d = detail > 1 ? 0.68 : 1.7;
  const riseAcross = (landHeight([x - d, z]) - landHeight([x + d, z])) / (2 * d);
  const riseAlong = (landHeight([x, z - d]) - landHeight([x, z + d])) / (2 * d);
  const length = Math.hypot(riseAcross, 1, riseAlong);
  return [riseAcross / length, 1 / length, riseAlong / length];
}

function panel(out, slot, a, b, c, d, normal, color) {
  face(out, slot, [a, b, c], normal, color);
  face(out, slot, [a, c, d], normal, color);
}

function triangles(points, subdivide, render) {
  const indices = earcut(points.flat(), null, 2);
  const refine = (a, b, c, level) => {
    if (level === 0) {
      render(a, b, c);
      return;
    }
    const ab = between(a, b, 0.5);
    const bc = between(b, c, 0.5);
    const ca = between(c, a, 0.5);
    refine(a, ab, ca, level - 1);
    refine(ab, b, bc, level - 1);
    refine(ca, bc, c, level - 1);
    refine(ab, bc, ca, level - 1);
  };
  for (let i = 0; i < indices.length; i += 3) {
    refine(points[indices[i]], points[indices[i + 1]], points[indices[i + 2]], subdivide);
  }
}

function clipAt(points, axis, edge, sign) {
  const out = [];
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length];
    const aIn = sign * (a[axis] - edge) >= 0;
    const bIn = sign * (b[axis] - edge) >= 0;
    if (aIn) out.push(a);
    if (aIn !== bIn) out.push(between(a, b, (edge - a[axis]) / (b[axis] - a[axis])));
  }
  return out;
}

function moundPatch(points, spacing, render) {
  triangles(points, 0, (...triangle) => {
    const bounds = [0, 1].map((i) => {
      const ages = triangle.map((p) => p[i] / spacing);
      return [Math.floor(Math.min(...ages)), Math.ceil(Math.max(...ages))];
    });
    for (let z = bounds[1][0]; z < bounds[1][1]; z++) {
      const row = clipAt(clipAt(triangle, 1, z * spacing, 1), 1, (z + 1) * spacing, -1);
      for (let x = bounds[0][0]; x < bounds[0][1]; x++) {
        const cell = clipAt(clipAt(row, 0, x * spacing, 1), 0, (x + 1) * spacing, -1);
        for (let i = 1; i < cell.length - 1; i++) {
          const [a, b, c] = [cell[0], cell[i], cell[i + 1]];
          if (Math.abs(cross(diff(b, a), diff(c, a))) > 0.00001) render(a, b, c);
        }
      }
    }
  });
}

function gridCuts(a, b, spacing) {
  const steps = new Set([0, 1]);
  for (const i of [0, 1]) {
    const first = Math.ceil(Math.min(a[i], b[i]) / spacing);
    const end = Math.ceil(Math.max(a[i], b[i]) / spacing);
    for (let step = first; step < end; step++) {
      const t = (step * spacing - a[i]) / (b[i] - a[i]);
      if (t > 0.00001 && t < 0.99999) steps.add(t);
    }
  }
  return Array.from(steps)
    .sort((a, b) => a - b)
    .filter((v, i, values) => !i || v - values[i - 1] > 0.00001);
}

function mound(out, detail) {
  const spacing = [7.4, 3.4, 1.74, 0.86][detail];
  const crown = (p) => at(p, landHeight(p));
  const topOutline = site.outline.map((p, i) => {
    if (i < site.mouthStart || i >= site.mouthEnd) return p;
    const [u, v] = toPortal(p);
    if (Math.abs(u) < 2.7 || v < 0) return p;
    const spread = Math.sin(Math.min(1, v / 9.5) * Math.PI * 0.86);
    return toWorld(u + (u < 0 ? -1.4 : 0.68) * spread, v);
  });
  moundPatch(topOutline, spacing, (a, b, c) => {
    const center = a.map((value, i) => (value + b[i] + c[i]) / 3);
    out.addConvexPolygon(
      'grass',
      'palette:#ffffff',
      [crown(a), crown(b), crown(c)],
      moundNormal(center, detail),
      ([x, , z]) => [x, z],
      groundTone(center),
    );
  });
  const mouthEdge = (h) => h >= site.mouthStart - 1 && h < site.mouthEnd;
  for (const [i, a] of site.outline.entries()) {
    const b = site.outline[(i + 1) % site.outline.length];
    const aTop = topOutline[i];
    const bTop = topOutline[(i + 1) % topOutline.length];
    const outward = [b[1] - a[1], 0, a[0] - b[0]];
    const exposed = mouthEdge(i);
    const split = gridCuts(aTop, bTop, spacing);
    for (let j = 0; j < split.length - 1; j++) {
      const p = between(a, b, split[j]);
      const q = between(a, b, split[j + 1]);
      const tP = between(aTop, bTop, split[j]);
      const tQ = between(aTop, bTop, split[j + 1]);
      const middle = between(p, q, 0.5);
      const [u, v] = toPortal(middle);
      const topP = landHeight(tP),
        topQ = landHeight(tQ);
      const bottomP = grade(p) - 0.065,
        bottomQ = grade(q) - 0.065;
      if (!exposed || (u < -3.8 && v > 1.05)) {
        panel(
          out,
          'grass',
          at(p, bottomP),
          at(q, bottomQ),
          at(tQ, topQ),
          at(tP, topP),
          outward,
          groundTone(middle),
        );
      } else {
        const mixTone = 0.27 + 0.18 * Math.sin(u * 4.1) + 0.12 * Math.sin(v * 3.7);
        const shoulderP = between(p, tP, 0.92);
        const shoulderQ = between(q, tQ, 0.92);
        panel(
          out,
          'soil',
          at(p, bottomP),
          at(q, bottomQ),
          at(shoulderQ, topQ - 0.18),
          at(shoulderP, topP - 0.18),
          outward,
          tint(tones.cutEarth, tones.bankShade, mixTone),
        );
        panel(
          out,
          'grass',
          at(shoulderP, topP - 0.18),
          at(shoulderQ, topQ - 0.18),
          at(tQ, topQ),
          at(tP, topP),
          outward,
          groundTone(middle),
        );
      }
    }
  }
}

function wallFace(out, slot, poly, faceAt, color) {
  const p = poly.map(([u, y]) => point(u, y, faceAt));
  if (p.length === 4) panel(out, slot, p[0], p[1], p[2], p[3], forward, color);
  else face(out, slot, p, forward, color);
}

function box(out, slot, u, y, v, w, h, d, color) {
  const a = u - w / 2,
    b = u + w / 2,
    c = v - d / 2,
    e = v + d / 2;
  const lo = y - h / 2,
    hi = y + h / 2;
  panel(
    out,
    slot,
    point(a, lo, e),
    point(b, lo, e),
    point(b, hi, e),
    point(a, hi, e),
    forward,
    color,
  );
  panel(
    out,
    slot,
    point(b, lo, c),
    point(a, lo, c),
    point(a, hi, c),
    point(b, hi, c),
    forward.map((v) => -v),
    color,
  );
  panel(
    out,
    slot,
    point(b, lo, e),
    point(b, lo, c),
    point(b, hi, c),
    point(b, hi, e),
    lateral,
    color,
  );
  panel(
    out,
    slot,
    point(a, lo, c),
    point(a, lo, e),
    point(a, hi, e),
    point(a, hi, c),
    lateral.map((v) => -v),
    color,
  );
  panel(out, slot, point(a, hi, c), point(b, hi, c), point(b, hi, e), point(a, hi, e), up, color);
}

function motif(out, a, b, w, v, color) {
  const length = Math.hypot(...diff(a, b));
  const dx = ((b[1] - a[1]) * w) / (length * 2);
  const dy = ((a[0] - b[0]) * w) / (length * 2);
  wallFace(
    out,
    'metal',
    [
      [a[0] + dx, a[1] + dy],
      [b[0] + dx, b[1] + dy],
      [b[0] - dx, b[1] - dy],
      [a[0] - dx, a[1] - dy],
    ],
    v,
    color,
  );
}

function portal(out, detail) {
  const top = 3.12,
    floor = 0.049,
    behind = -0.44,
    front = 0.035;
  const doorHeight = 2.265,
    doorWidth = 1.98;
  const width = (y) => mix(1.62, 2.44, y / top);
  const steps =
    detail > 0 ? [floor, 0.53, 1.06, 1.57, doorHeight, 2.69, top] : [floor, doorHeight, top];
  const w = doorWidth / 2;
  for (const [i, low] of steps.slice(0, -1).entries()) {
    const high = steps[i + 1];
    const gl = tint(tones.limestone, tones.trim, 0.21 + 0.14 * Math.sin(i * 2.45));
    if (low < doorHeight) {
      wallFace(
        out,
        'facade',
        [
          [-width(low), low],
          [-w, low],
          [-w, high],
          [-width(high), high],
        ],
        front,
        gl,
      );
      wallFace(
        out,
        'facade',
        [
          [w, low],
          [width(low), low],
          [width(high), high],
          [w, high],
        ],
        front,
        gl,
      );
    } else {
      wallFace(
        out,
        'facade',
        [
          [-width(low), low],
          [width(low), low],
          [width(high), high],
          [-width(high), high],
        ],
        front,
        gl,
      );
    }
    if (detail > 1 && i > 0) {
      const jointT = 0.012;
      const start = low >= doorHeight ? -width(low) : w;
      wallFace(
        out,
        'facade',
        [
          [start, low],
          [width(low), low],
          [width(low + jointT), low + jointT],
          [start, low + jointT],
        ],
        front + 0.002,
        tones.streak,
      );
      if (low < doorHeight)
        wallFace(
          out,
          'facade',
          [
            [-width(low), low],
            [-w, low],
            [-w, low + jointT],
            [-width(low + jointT), low + jointT],
          ],
          front + 0.002,
          tones.streak,
        );
    }
  }
  for (const sign of [-1, 1]) {
    const normal = lateral.map((value) => value * sign);
    panel(
      out,
      'concrete',
      point(sign * width(floor), floor, behind),
      point(sign * width(floor), floor, front),
      point(sign * width(top), top, front),
      point(sign * width(top), top, behind),
      normal,
      tones.trim,
    );
    panel(
      out,
      'facade',
      point(sign * w, floor, -0.2),
      point(sign * w, floor, front),
      point(sign * w, doorHeight, front),
      point(sign * w, doorHeight, -0.2),
      normal.map((v) => -v),
      tones.streak,
    );
  }
  panel(
    out,
    'concrete',
    point(-2.44, top, behind),
    point(2.44, top, behind),
    point(2.44, top, front),
    point(-2.44, top, front),
    up,
    tones.ventLight,
  );
  panel(
    out,
    'concrete',
    point(-w, doorHeight, -0.2),
    point(w, doorHeight, -0.2),
    point(w, doorHeight, front),
    point(-w, doorHeight, front),
    [0, -1, 0],
    tones.vent,
  );
  box(out, 'metal', 0, top + 0.039, -0.15, 5.07, 0.065, 0.56, tones.cap);
  wallFace(
    out,
    'metal',
    [
      [-w, floor],
      [w, floor],
      [w, doorHeight],
      [-w, doorHeight],
    ],
    -0.201,
    tones.door,
  );
  const start = -0.93,
    leafWidth = 0.6;
  for (let i = 0; i < 3; i++) {
    const u = start + leafWidth * (i + 0.5) + 0.03 * i;
    const l = u - 0.255,
      r = u + 0.255,
      v = -0.181,
      end = 2.23;
    for (const [a, b] of [
      [
        [l, 0.081],
        [l, end],
      ],
      [
        [r, 0.081],
        [r, end],
      ],
      [
        [l, 0.091],
        [r, 0.091],
      ],
      [
        [l, end],
        [r, end],
      ],
    ]) {
      motif(out, a, b, detail > 0 ? 0.049 : 0.066, v, tones.metal);
    }
    if (detail > 0) {
      const cy = 1.53;
      const diamond = [
        [u - 0.204, cy],
        [u, cy + 0.18],
        [u + 0.204, cy],
        [u, cy - 0.18],
      ];
      for (const [j, p] of diamond.entries())
        motif(out, p, diamond[(j + 1) % diamond.length], 0.043, v + 0.001, tones.metal);
      if (detail > 2) box(out, 'metal', u + 0.112, 1.1, -0.15, 0.034, 0.211, 0.063, tones.iron);
    }
  }
  for (const u of [-1.47, 1.48]) box(out, 'metal', u, 0.281, 0.13, 0.134, 0.46, 0.135, tones.iron);
}

function apronHeight(p) {
  const v = toPortal(p)[1];
  return grade(p) + mix(0.046, 0.419, Math.max(0, Math.min(1, (v - 0.35) / 6.5)));
}

function apron(out, detail) {
  const crown = (p) => at(p, apronHeight(p));
  triangles(site.apron, detail ? 1 : 0, (a, b, c) =>
    face(out, 'paving', [crown(a), crown(b), crown(c)], up, tones.pave),
  );
  for (const [i, a] of site.apron.entries()) {
    const b = site.apron[(i + 1) % site.apron.length];
    const normal = [b[1] - a[1], 0, a[0] - b[0]];
    panel(
      out,
      'paving',
      at(a, grade(a) - 0.045),
      at(b, grade(b) - 0.045),
      crown(b),
      crown(a),
      normal,
      tones.streak,
    );
  }
}

function vents(out, detail) {
  for (const { id, center, width, length, height } of site.vents) {
    const [u, v] = toPortal(center);
    const base = landHeight(center);
    if (detail > 0)
      box(out, 'concrete', u, base - 0.087, v, width + 0.18, 0.51, length + 0.18, tones.ventLight);
    box(
      out,
      'concrete',
      u,
      base + (height - 0.34) / 2,
      v,
      width,
      height + 0.34,
      length,
      tones.vent,
    );
    if (detail > 0)
      box(
        out,
        'concrete',
        u,
        base + height + 0.026,
        v,
        width + 0.05,
        0.068,
        length + 0.05,
        tones.ventLight,
      );
    if (detail > 1 && id === 'upper-vent') {
      box(out, 'metal', u, base + height * 0.66, v + length * 0.5, 0.54, 0.146, 0.016, tones.iron);
      for (const t of [0.62, 0.68, 0.74])
        box(out, 'metal', u, base + height * t, v + length * 0.515, 0.48, 0.013, 0.02, tones.vent);
    }
  }
}

function build(out, detail) {
  mound(out, detail);
  portal(out, detail);
  apron(out, detail);
  vents(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
