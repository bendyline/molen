import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.946 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.959 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.916 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.929 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.896 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.937 },
  ink: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.822 },
};
const { curtain, bastions, gate } = site.shape;
const lime = rgb('cbbea5'),
  dark = rgb('49392d'),
  rubble = rgb('9b9380'),
  beige = rgb('bbaa8c');
const tile = rgb('a06b54'),
  pale = rgb('d0c1a6'),
  wood = rgb('68513a'),
  red = rgb('946752');
const trim = rgb('b1a086'),
  inner = rgb('b5a17f'),
  shade = rgb('877961'),
  iron = rgb('36332e');
const tint = (c, d) => c.map((v) => Math.max(0, Math.min(1, v + d)));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const P = ([x, z], y) => [x, y, z];
const add = (a, b, d) => [a[0] + b[0] * d, a[1] + b[1] * d];
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const into = (a, b) => {
  const l = length(a, b);
  return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
};
const { track, grades } = curtain;
function solid(out, slot, ring, low, high, c, opts) {
  return extrude(out, slot, outwardRing(ring), low, high, c, opts);
}
function skin(out, slot, points, c) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i],
      q = points[(i + 1) % points.length];
    area += p[0] * q[2] - q[0] * p[2];
  }
  const facing = area > 0 ? [...points].reverse() : points;
  if (facing.length === 3) tri(out, slot, ...facing, c);
  else quad4(out, slot, ...facing, c);
}

const across = [gate.direction[1], -gate.direction[0]];
const Q = (u, y, v) => P(add(add(gate.position, across, u), gate.direction, v), y);
const hgate = gate.span * 0.5;
const trimAtStart = 3.855,
  trimAtEnd = 3.697;
const edges = track.map((A, i) => {
  const n = track.length,
    B = track[(i + 1) % n];
  const from = i === 0 ? trimAtStart / length(A, B) : 0,
    to = i === n - 1 ? 1 - trimAtEnd / length(A, B) : 1;
  const b = lerp2(A, B, to),
    a = lerp2(A, B, from);
  const start = into(track[(i + n - 1) % n], A),
    next = into(A, B),
    end = into(B, track[(i + 2) % n]);
  const miter = (a, b) => {
    const scale = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / scale, (a[1] + b[1]) / scale];
  };
  return {
    i,
    a,
    b,
    groundA: lerp(grades[i], grades[(i + 1) % n], from),
    groundB: lerp(grades[i], grades[(i + 1) % n], to),
    sideA: i === 0 ? next : miter(start, next),
    sideB: i === n - 1 ? next : miter(next, end),
  };
});

function gallery(out, edge, tier) {
  const { a, b, sideA, sideB, groundA, groundB, i } = edge;
  const profile = (t, y, d) =>
    P(lerp2(add(a, sideA, d), add(b, sideB, d), t), lerp(groundA, groundB, t) + y);
  const f = profile;
  const panel = (slot, t0, t1, b, h, d, c) =>
    quad4(out, slot, f(t0, b, d), f(t1, b, d), f(t1, h, d), f(t0, h, d), c);
  const outer = curtain.outerLip,
    w = curtain.width,
    innerLip = curtain.innerLip;
  const masonry = tint(lime, (((i * 7) % 23) - 11) * 0.0041);
  const outerFace = (slot, b, h, d, c) =>
    quad4(out, slot, f(1, b, d), f(0, b, d), f(0, h, d), f(1, h, d), c);
  outerFace('stone', -1.019, 0.826, outer, rubble);
  outerFace('lime', 0.786, curtain.top - 0.081, outer, masonry);
  outerFace('brick', curtain.top - 0.202, curtain.top + 0.023, outer - 0.013, tint(red, -0.027));
  panel('stone', 0, 1, -0.811, 0.301, w, tint(rubble, -0.063));
  panel('lime', 0, 1, 3.346, 3.921, w, masonry);
  panel(
    'wood',
    0,
    1,
    3.879,
    curtain.innerEave + 0.034,
    w - 0.027,
    tint(dark, 0.014 + (i % 3) * 0.013),
  );
  skin(
    out,
    'tile',
    [
      f(0, curtain.top + 0.079, outer - 0.198),
      f(1, curtain.top + 0.079, outer - 0.198),
      f(1, curtain.innerEave, innerLip),
      f(0, curtain.innerEave, innerLip),
    ],
    tint(tile, (((i * 13) % 19) - 9) * 0.0047),
  );
  quad4(
    out,
    'wood',
    f(0, curtain.innerEave - 0.092, innerLip),
    f(1, curtain.innerEave - 0.092, innerLip),
    f(1, curtain.top - 0.024, outer - 0.167),
    f(0, curtain.top - 0.024, outer - 0.167),
    tint(dark, -0.021),
  );
  if (i === 0 || i === edges.length - 1) {
    const t = i === 0 ? 0 : 1,
      cap = [
        f(t, -0.878, outer),
        f(t, -0.878, w),
        f(t, curtain.innerEave, w),
        f(t, curtain.top, outer),
      ];
    if (i === 0) cap.reverse();
    quad4(out, 'lime', ...cap, masonry);
  }
  const physical = length(a, b),
    bays = Math.max(1, Math.round(physical / (tier === 0 ? 7.4 : 3.58)));
  const steps = [3, 5, 8, 11][tier];
  for (let j = 0; j < bays; j++) {
    const pitch = 1 / bays,
      l = j * pitch,
      r = (j + 1) * pitch,
      c = (l + r) / 2,
      half = pitch * 0.372,
      ready = 0.087;
    const bg = j === 0 && i % 6 === 4 ? wood : shade,
      back = j === 0 && i % 6 === 4 ? 'wood' : 'lime';
    const left = c - half,
      right = c + half,
      windowBase = 1.602,
      depth = 0.61;
    if (tier === 0) {
      panel('lime', l, r, ready, 3.348, w, masonry);
      const arch = Array.from({ length: 6 }, (_, k) => {
        const a = (k * Math.PI) / 5;
        return f(c + half * Math.cos(a), windowBase + 1.57 * Math.sin(a), w + 0.011);
      });
      fan(out, back, [f(left, ready, w + 0.011), f(right, ready, w + 0.011), ...arch], bg);
      continue;
    }
    panel('lime', l, left, ready, 3.348, w, masonry);
    panel('lime', right, r, ready, 3.348, w, masonry);
    panel(back, left, right, ready, 3.352, w - depth, bg);
    quad4(
      out,
      'lime',
      f(left, ready, w - depth),
      f(left, windowBase, w - depth),
      f(left, windowBase, w),
      f(left, ready, w),
      inner,
    );
    quad4(
      out,
      'lime',
      f(right, ready, w),
      f(right, windowBase, w),
      f(right, windowBase, w - depth),
      f(right, ready, w - depth),
      inner,
    );
    for (let k = 0; k < steps; k++) {
      const x = Math.PI * (1 - k / steps),
        y = Math.PI * (1 - (k + 1) / steps);
      const p = c + half * Math.cos(x),
        q = c + half * Math.cos(y),
        C = windowBase + 1.57 * Math.sin(x),
        D = windowBase + 1.57 * Math.sin(y);
      quad4(out, 'lime', f(p, C, w), f(q, D, w), f(q, 3.349, w), f(p, 3.349, w), masonry);
      quad4(out, 'trim', f(q, D, w), f(p, C, w), f(p, C, w - depth), f(q, D, w - depth), inner);
    }
    if (tier > 0) {
      const wPost = Math.min(0.14 / physical, pitch * 0.059);
      for (const k of [c - pitch * 0.08, c + pitch * 0.408]) {
        quad4(
          out,
          'wood',
          f(k - wPost, 3.858, w + 0.028),
          f(k + wPost, 3.858, w + 0.028),
          f(k + wPost, curtain.innerEave - 0.09, w + 0.028),
          f(k - wPost, curtain.innerEave - 0.09, w + 0.028),
          tint(wood, 0.064),
        );
      }
      if (back === 'wood') {
        for (let k = 1; k <= 4; k++) {
          const u = lerp(left, right, k * 0.2);
          quad4(
            out,
            'wood',
            f(u - 0.009, 0.119, w - depth + 0.012),
            f(u + 0.009, 0.119, w - depth + 0.012),
            f(u + 0.009, 2.561, w - depth + 0.012),
            f(u - 0.009, 2.561, w - depth + 0.012),
            tint(dark, -0.023),
          );
        }
      }
    }
  }
  if (tier > 0) {
    panel('wood', 0, 1, 4.056, 4.185, w + 0.051, wood);
    panel('wood', 0, 1, curtain.innerEave - 0.161, curtain.innerEave + 0.026, w + 0.052, dark);
    const steps = tier > 1 ? 4 : 2;
    for (let k = 1; k <= steps; k++) {
      const u = k / (steps + 1),
        fWidth = Math.min(0.048, 0.725 / physical);
      if ((i + k) % 5 === 0 && physical > 3.6)
        outerFace('stone', 0.912 + k * 0.341, 1.14 + k * 0.341, outer - 0.007, tint(rubble, 0.061));
      if ((i + k) % 3 === 0) {
        const a1 = f(u - fWidth, 3.971, outer - 0.016),
          b1 = f(u + fWidth, 3.971, outer - 0.016);
        quad4(
          out,
          'ink',
          b1,
          a1,
          f(u - fWidth, 4.422, outer - 0.016),
          f(u + fWidth, 4.422, outer - 0.016),
          iron,
        );
      }
    }
  }
}

function gatehouse(out, tier) {
  const { outer, rear, half, eave, ridge, ceiling, centerGrade, floorCorners } = gate;
  const lo = -rear,
    hi = outer,
    a = -hgate,
    b = hgate,
    base = centerGrade - 0.978;
  const h = centerGrade + eave,
    mid = centerGrade + 1.545;
  const spring = Math.max(1.14, ceiling - 1.545);
  const radius = half,
    top = (t) => mid + spring * Math.sin(t);
  const n = [5, 8, 12, 16][tier];
  const bounds = (z, flip) => {
    const D = (u, y) => Q(u, y, z);
    const panel = (l, r, y0, y1, c, slot = 'lime') => {
      const pts = [D(l, y0), D(r, y0), D(r, y1), D(l, y1)];
      if (flip) pts.reverse();
      quad4(out, slot, ...pts, c);
    };
    panel(a, -radius, base, centerGrade + 0.408, rubble, 'stone');
    panel(radius, b, base, centerGrade + 0.408, rubble, 'stone');
    panel(a, -radius, centerGrade + 0.408, h, pale);
    panel(radius, b, centerGrade + 0.408, h, pale);
    for (let j = 0; j < n; j++) {
      const t0 = Math.PI * (1 - j / n),
        t1 = Math.PI * (1 - (j + 1) / n);
      const x0 = radius * Math.cos(t0),
        x1 = radius * Math.cos(t1),
        y0 = top(t0),
        y1 = top(t1);
      const pts = [D(x0, y0), D(x1, y1), D(x1, h), D(x0, h)];
      if (flip) pts.reverse();
      quad4(out, 'lime', ...pts, pale);
      if (tier > 0) {
        const d = z + (flip ? -0.013 : 0.013),
          p = (u, y) => Q(u, y, d);
        const rr = radius + 0.204;
        const rim = [
          p(x0, y0),
          p(x1, y1),
          p(rr * Math.cos(t1), y1 + 0.217 * Math.sin(t1)),
          p(rr * Math.cos(t0), y0 + 0.217 * Math.sin(t0)),
        ];
        if (flip) rim.reverse();
        quad4(out, 'trim', ...rim, tint(trim, ((j % 4) - 1) * 0.031));
      }
    }
  };
  bounds(hi, false);
  bounds(lo, true);
  // The shell's inner cheeks retain the barrel profile without blocking the pedestrian crossing.
  quad4(out, 'lime', Q(a, base, lo), Q(a, base, hi), Q(a, h, hi), Q(a, h, lo), pale);
  quad4(out, 'lime', Q(b, base, hi), Q(b, base, lo), Q(b, h, lo), Q(b, h, hi), pale);
  quad4(
    out,
    'trim',
    Q(-half, base, hi),
    Q(-half, base, lo),
    Q(-half, mid, lo),
    Q(-half, mid, hi),
    beige,
  );
  quad4(
    out,
    'trim',
    Q(half, base, lo),
    Q(half, base, hi),
    Q(half, mid, hi),
    Q(half, mid, lo),
    beige,
  );
  for (let j = 0; j < n; j++) {
    const t0 = Math.PI * (1 - j / n),
      t1 = Math.PI * (1 - (j + 1) / n),
      l = radius * Math.cos(t0),
      r = radius * Math.cos(t1);
    quad4(
      out,
      'trim',
      Q(r, top(t1), hi),
      Q(l, top(t0), hi),
      Q(l, top(t0), lo),
      Q(r, top(t1), lo),
      tint(inner, ((j % 3) - 1) * 0.012),
    );
  }
  skin(
    out,
    'stone',
    [
      Q(-half, floorCorners[0] + 0.031, hi + 0.261),
      Q(half, floorCorners[1] + 0.031, hi + 0.261),
      Q(half, floorCorners[2] + 0.031, lo - 0.224),
      Q(-half, floorCorners[3] + 0.031, lo - 0.224),
    ],
    rubble,
  );
  const roofGable = (P0) => [P0[0], P0[2]];
  gableRoof(
    out,
    'tile',
    roofGable(Q(a, h, (hi + lo) * 0.5)),
    roofGable(Q(b, h, (hi + lo) * 0.5)),
    hi - lo,
    h,
    centerGrade + ridge,
    tile,
    { overhang: 0.381, endSlot: 'lime', endColor: pale },
  );
  if (tier > 0)
    for (const s of [-1, 1]) {
      const f = wallFace(
        roofGable(Q(s * (half + 0.095), 0, hi)),
        roofGable(Q(s * (hgate - 0.154), 0, hi)),
      );
      const ff =
        s === 1
          ? f
          : wallFace(
              roofGable(Q(s * (hgate - 0.154), 0, hi)),
              roofGable(Q(s * (half + 0.095), 0, hi)),
            );
      opening(out, ff, ff.length * 0.516, centerGrade + 3.946, 0.351, 0.889, {
        head: 'round',
        d: 0.018,
        frameWidth: 0.045,
        frameSlot: 'trim',
        frame: trim,
        glassSlot: 'ink',
        glass: dark,
        sill: false,
      });
      const A = roofGable(Q(s * (half - 0.082), 0, hi - 0.61)),
        B = roofGable(Q(s * (half - 0.082), 0, hi - 1.914));
      const d = wallFace(A, B),
        e = s === -1 ? d : wallFace(B, A);
      fbox(
        out,
        'wood',
        e,
        0,
        e.length,
        centerGrade + 0.195,
        mid + 0.114,
        -0.03,
        0.019,
        tint(wood, -0.039),
      );
      if (tier > 1)
        for (let j = 1; j < 8; j++) {
          const u = (e.length * j) / 8;
          fbox(
            out,
            'wood',
            e,
            u - 0.013,
            u + 0.017,
            centerGrade + 0.206,
            mid + 0.103,
            0.017,
            0.032,
            tint(wood, -0.082 + (j % 3) * 0.012),
          );
        }
    }
}

function bastion(out, bastion, i, tier) {
  const { anchor, bearing, width, depth, grade, height, rise } = bastion;
  const theta = (bearing * Math.PI) / 180,
    along = [Math.cos(theta), Math.sin(theta)],
    outward = [Math.sin(theta), -Math.cos(theta)];
  const at = (u, y, d) => P(add(add(anchor, along, u), outward, d), y);
  const uv = (u, d) => {
    const [x, , z] = at(u, 0, d);
    return [x, z];
  };
  const w = width * 0.5,
    deep = depth * 0.5,
    base = grade - 0.928,
    eave = grade + height;
  const ring = [uv(-w, -deep), uv(w, -deep), uv(w, deep), uv(-w, deep)];
  solid(out, 'stone', ring, base, grade + 0.589, rubble, { top: false });
  solid(out, 'lime', ring, grade + 0.57, eave - 0.024, tint(lime, 0.054 - i * 0.027), {
    top: false,
  });
  gableRoof(
    out,
    'tile',
    uv(0.01, deep),
    uv(0.01, -deep),
    width,
    eave,
    eave + rise,
    tint(tile, -0.016 * i),
    { overhang: 0.288, endSlot: 'lime', endColor: pale },
  );
  if (tier > 0) {
    const front = wallFace(ring[3], ring[2]);
    for (const k of [0.263, 0.697]) {
      opening(out, front, front.length * k, grade + height * 0.575, 0.146, 0.821, {
        head: 'round',
        d: 0.021,
        frameWidth: 0.031,
        frameSlot: 'trim',
        frame: trim,
        glassSlot: 'ink',
        glass: iron,
        sill: false,
      });
    }
    const dx = 0.29 + i * 0.025;
    for (const s of [-1, 1]) {
      const tan = wallFace(uv(s * (w - 0.18), deep + 0.021), uv(s * (w - 0.57), deep + 0.022));
      if (tier > 1)
        fbox(
          out,
          'brick',
          tan,
          0,
          dx,
          grade + 1.29,
          grade + 1.844,
          -0.035,
          0.015,
          tint(red, -0.071),
        );
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const edge of edges) gallery(out, edge, tier);
  gatehouse(out, tier);
  for (const [i, b] of bastions.entries()) bastion(out, b, i, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
