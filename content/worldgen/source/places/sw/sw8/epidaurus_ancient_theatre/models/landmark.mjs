/** Open theatre with two stepped seating fans, a circular orchestra and extant stage walls. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  seats: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  treads: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  grade: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
};

const color = Object.fromEntries(
  Object.entries({
    seat: 'b2ada6',
    riser: 'a7a29a',
    aisle: '9d968a',
    coping: 'b0a695',
    wall: 'a89d87',
    sand: 'bcaa8d',
    forecourt: 'a79779',
    shoulder: '858465',
    ground: '717451',
    altar: 'a59780',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const { orchestra, bowl } = site;
const [cx, cz] = orchestra.center;
const sin = Math.sin(bowl.orientationRadians),
  cos = Math.cos(bowl.orientationRadians);
const pi = Math.PI;
const left = (bowl.leftDegrees * pi) / 180,
  right = (bowl.rightDegrees * pi) / 180;
const up = [0, 1, 0];
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, f) => c.map((v) => v * f);
const blend = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const cross = ([x, z], [u, v]) => x * v - z * u;
const local = ([x, z]) => [(x - cx) * sin - (z - cz) * cos, (x - cx) * cos + (z - cz) * sin];
const world = ([x, y, z]) => [cx + x * sin + z * cos, y, cz - x * cos + z * sin];
const radial = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const towardOrchestra = (a) => [-Math.sin(a), 0, -Math.cos(a)];

function triangle(out, slot, c, points, axis) {
  const p = points.map((v) => world(v).map(Math.fround));
  const n = normalFor(...p);
  if (Math.hypot(...n) < 0.9) return;
  const w = [axis[0] * sin + axis[2] * cos, axis[1], -axis[0] * cos + axis[2] * sin];
  if (n[0] * w[0] + n[1] * w[1] + n[2] * w[2] < 0) p.reverse();
  out.addTriangle(slot, '', p, normalFor(...p), undefined, c);
}

function quad(out, slot, c, a, b, d, e, normal = up) {
  triangle(out, slot, c, [a, b, d], normal);
  triangle(out, slot, c, [a, d, e], normal);
}

const perimeter = site.perimeter.map(({ point, height }) => ({ p: local(point), height }));
const edges = perimeter.map((a, i) => {
  const b = perimeter[(i + 1) % perimeter.length];
  return { a, b, delta: [b.p[0] - a.p[0], b.p[1] - a.p[1]] };
});
const perimeterAngles = perimeter.map(({ p }) => Math.atan2(p[0], p[1]));
const edgeSamples = new Map();

function edgeAt(a) {
  const sample = edgeSamples.get(a);
  if (sample) return sample;
  const ray = [Math.sin(a), Math.cos(a)];
  let closest = { r: Infinity };
  for (const { a: start, b: end, delta } of edges) {
    const denominator = cross(ray, delta);
    if (Math.abs(denominator) < 1e-8) continue;
    const t = cross(start.p, ray) / denominator,
      r = cross(start.p, delta) / denominator;
    if (r > 0 && r < closest.r && t >= -1e-8 && t <= 1 + 1e-8) {
      closest = { r, y: mix(start.height, end.height, t) };
    }
  }
  if (!Number.isFinite(closest.r)) throw new Error(`Theatre perimeter missing at ${a}`);
  edgeSamples.set(a, closest);
  return closest;
}

function circleAt(a, { x, z, radius }) {
  const projection = x * Math.sin(a) + z * Math.cos(a);
  return projection + Math.sqrt(radius * radius - x * x - z * z + projection * projection);
}

const collar = 0.64;
const inner = orchestra.walkwayRadius + collar;
const profiles = [
  { ...bowl.lower, start: () => inner, end: (a) => bowlRadii(a).passage },
  {
    ...bowl.upper,
    start: (a) => bowlRadii(a).passage + bowl.passageWidth,
    end: (a) => bowlRadii(a).crest,
  },
];

function bowlRadii(a) {
  const edge = edgeAt(a).r;
  const crest = Math.min(circleAt(a, bowl.upper.crestCircle), edge - 0.65);
  const passage = Math.min(circleAt(a, bowl.lower.passageCircle) - 0.91, crest - 4.7);
  if (passage < inner + 3) throw new Error(`Seating runs cross the native edge at ${a}`);
  return { passage, crest };
}

function angularGrid(tier) {
  const steps = [12, 32, 33, 66][tier];
  const angles = Array.from({ length: steps + 1 }, (_, i) => mix(left, right, i / steps));
  if (tier >= 2)
    for (const [index, profile] of profiles.entries()) {
      const width = bowl.aisleWidth / (index === 0 ? 51 : 86);
      for (let s = 1; s < profile.sectors; s++) {
        const center = mix(left, right, s / profile.sectors);
        angles.push(center - width, center + width);
      }
    }
  return angles.sort((a, b) => a - b).filter((a, i, sorted) => i === 0 || a - sorted[i - 1] > 1e-6);
}

function seatRows(profile, index, tier) {
  return (index === 0 ? [3, 11, 20, profile.rows] : [2, 8, 13, profile.rows])[tier];
}

function isAisle(a, profile, index) {
  const spacing = (right - left) / profile.sectors;
  const section = Math.round((a - left) / spacing);
  return (
    section > 0 &&
    section < profile.sectors &&
    Math.abs(a - left - section * spacing) < bowl.aisleWidth / (index === 0 ? 51 : 86)
  );
}

function band(out, slot, c, a, b, r0, r1, y0, y1, normal = up) {
  const r = (x, t) => (typeof x === 'function' ? x(t) : x);
  quad(
    out,
    slot,
    c,
    radial(a, r(r0, a), r(y0, a)),
    radial(b, r(r0, b), r(y0, b)),
    radial(b, r(r1, b), r(y1, b)),
    radial(a, r(r1, a), r(y1, a)),
    normal,
  );
}

function seating(out, a, b, tier) {
  const mid = (a + b) / 2;
  for (const [index, profile] of profiles.entries()) {
    const rows = seatRows(profile, index, tier);
    const aisle = tier >= 2 && isAisle(mid, profile, index);
    const slot = aisle ? 'treads' : 'seats';
    for (let j = 0; j < rows; j++) {
      const t = j / rows,
        next = (j + 1) / rows;
      const radius = (f) => (angle) => mix(profile.start(angle), profile.end(angle), f);
      const low = mix(profile.startHeight, profile.endHeight, t);
      const high = mix(profile.startHeight, profile.endHeight, next);
      const r0 = radius(t),
        r1 = radius(next),
        inward = towardOrchestra(mid);
      if (aisle && tier === 3) {
        const half = radius(mix(t, next, 0.5)),
          rise = mix(low, high, 0.5);
        band(out, slot, color.riser, a, b, r0, r0, low, rise, inward);
        band(out, slot, color.aisle, a, b, r0, half, rise, rise);
        band(out, slot, color.riser, a, b, half, half, rise, high, inward);
        band(out, slot, color.aisle, a, b, half, r1, high, high);
        for (const boundary of [a, b]) {
          const other = boundary === a ? a - 2e-6 : b + 2e-6;
          if (isAisle(other, profile, index)) continue;
          const n = [Math.cos(boundary), 0, -Math.sin(boundary)].map(
            (v) => v * (boundary === a ? 1 : -1),
          );
          quad(
            out,
            'seats',
            color.riser,
            radial(boundary, r0(boundary), rise),
            radial(boundary, half(boundary), rise),
            radial(boundary, half(boundary), high),
            radial(boundary, r0(boundary), high),
            n,
          );
        }
      } else {
        const paint = aisle
          ? color.aisle
          : tint(
              color.seat,
              0.94 +
                0.12 * Math.cos(j * 2.3 + Math.floor(mid * 21) * 1.19) * Math.sin(mid * 12 + 2),
            );
        band(out, slot, color.riser, a, b, r0, r0, low, high, inward);
        band(out, slot, paint, a, b, r0, r1, high, high);
      }
    }
  }
  const [lower, upper] = profiles;
  band(out, 'treads', color.coping, a, b, lower.end, upper.start, lower.endHeight, lower.endHeight);
  band(
    out,
    'wall',
    color.riser,
    a,
    b,
    upper.start,
    upper.start,
    lower.endHeight,
    upper.startHeight,
    towardOrchestra(mid),
  );
}

const edgeRadius = (a) => edgeAt(a).r;
const edgeGrade = (a) => edgeAt(a).y + 0.035;
const forecourtMiddle = (a) => Math.max(orchestra.walkwayRadius + 0.2, edgeRadius(a) - 4.5);
const forecourtGrade = (a) => Math.max(-2.5, Math.min(0.24, edgeGrade(a) * 0.26));
const crest = profiles[1].end;
const outside = (a) => Math.min(edgeRadius(a) - 0.26, crest(a) + 1.15);
const shoulder = (a) => mix(outside(a), edgeRadius(a), 0.45);
const shoulderGrade = (a) => mix(bowl.upper.endHeight - 0.38, edgeGrade(a), 0.48);

function outerGround(out, a, b, innerRadius, innerHeight, c) {
  const stops = [
    a,
    ...perimeterAngles.filter((x) => x > a + 1e-6 && x < b - 1e-6).sort((u, v) => u - v),
    b,
  ];
  const p = radial(a, innerRadius(a), innerHeight(a)),
    q = radial(b, innerRadius(b), innerHeight(b));
  const onInner = (angle) => p.map((v, i) => mix(v, q[i], (angle - a) / (b - a)));
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1],
      to = stops[i];
    quad(
      out,
      'grade',
      c,
      onInner(from),
      onInner(to),
      radial(to, edgeRadius(to), edgeGrade(to)),
      radial(from, edgeRadius(from), edgeGrade(from)),
    );
  }
}

function ground(out, a, b, seatingSide, tier) {
  const mid = (a + b) / 2;
  const sandColor = tint(color.sand, 0.99 + 0.014 * Math.cos(mid * 17));
  triangle(
    out,
    'grade',
    sandColor,
    [[0, 0, 0], radial(a, orchestra.radius, 0), radial(b, orchestra.radius, 0)],
    up,
  );
  band(out, 'treads', color.coping, a, b, orchestra.radius, orchestra.walkwayRadius, 0, 0.075);
  if (seatingSide) {
    band(
      out,
      'treads',
      color.aisle,
      a,
      b,
      orchestra.walkwayRadius,
      inner,
      0.075,
      bowl.lower.startHeight,
    );
    const height = profiles[1].endHeight;
    const shade = tint(color.ground, 0.96 + 0.055 * Math.cos(mid * 9));
    if (tier === 0) outerGround(out, a, b, crest, () => height, shade);
    else {
      band(out, 'treads', color.coping, a, b, crest, outside, height, height - 0.38);
      band(out, 'grade', color.shoulder, a, b, outside, shoulder, height - 0.38, shoulderGrade);
      outerGround(out, a, b, shoulder, shoulderGrade, shade);
    }
    // The end wings retain earth below the seating. Carry the graded bed below each wall toe.
    if (mid - left < 0.28 || right - mid < 0.24) {
      outerGround(out, a, b, profiles[1].start, (angle) => edgeGrade(angle) - 0.62, color.shoulder);
    }
  } else {
    const paint = blend(color.forecourt, color.shoulder, 0.22 * (1 + Math.sin(8 * mid)));
    if (tier === 0)
      outerGround(
        out,
        a,
        b,
        () => orchestra.walkwayRadius,
        () => 0.075,
        paint,
      );
    else {
      band(
        out,
        'grade',
        paint,
        a,
        b,
        orchestra.walkwayRadius,
        forecourtMiddle,
        0.075,
        forecourtGrade,
      );
      outerGround(out, a, b, forecourtMiddle, forecourtGrade, color.shoulder);
    }
  }
}

function side(out, a, direction, tier) {
  const normal = [Math.cos(a) * direction, 0, -Math.sin(a) * direction];
  const line = [
    [orchestra.walkwayRadius, 0.075],
    [inner, bowl.lower.startHeight],
  ];
  for (const [index, profile] of profiles.entries()) {
    if (index === 1) line.push([profile.start(a), bowl.lower.endHeight]);
    const rows = seatRows(profile, index, tier);
    for (let i = 0; i < rows; i++) {
      const t = i / rows,
        next = (i + 1) / rows;
      const top = mix(profile.startHeight, profile.endHeight, next);
      line.push(
        [mix(profile.start(a), profile.end(a), t), top],
        [mix(profile.start(a), profile.end(a), next), top],
      );
    }
  }
  if (tier > 0)
    line.push([outside(a), bowl.upper.endHeight - 0.38], [shoulder(a), shoulderGrade(a)]);
  line.push([edgeRadius(a), edgeGrade(a)]);
  const foot = (r) =>
    tier === 0
      ? mix(
          0.075,
          edgeGrade(a),
          (r - orchestra.walkwayRadius) / (edgeRadius(a) - orchestra.walkwayRadius),
        )
      : r <= forecourtMiddle(a)
        ? mix(
            0.075,
            forecourtGrade(a),
            (r - orchestra.walkwayRadius) / (forecourtMiddle(a) - orchestra.walkwayRadius),
          )
        : mix(
            forecourtGrade(a),
            edgeGrade(a),
            (r - forecourtMiddle(a)) / (edgeRadius(a) - forecourtMiddle(a)),
          );
  for (let i = 1; i < line.length; i++) {
    const [[r0, h0], [r1, h1]] = [line[i - 1], line[i]];
    if (r1 <= r0 + 1e-4) continue;
    const cuts = [r0, ...[forecourtMiddle(a)].filter((r) => r > r0 && r < r1), r1];
    const segments = cuts.length - 1;
    for (let j = 0; j < segments; j++) {
      const r = cuts[j],
        s = cuts[j + 1],
        from = (r - r0) / (r1 - r0),
        to = (s - r0) / (r1 - r0);
      const h = mix(h0, h1, from),
        k = mix(h0, h1, to);
      quad(
        out,
        'wall',
        tint(color.wall, 0.92 + 0.11 * Math.sin(1.4 * (j + i))),
        radial(a, r, foot(r)),
        radial(a, s, foot(s)),
        radial(a, s, k),
        radial(a, r, h),
        normal,
      );
    }
  }
}

function block(out, x, z, length, width, base, height, c) {
  const a = x - length / 2,
    b = x + length / 2,
    d = z - width / 2,
    e = z + width / 2;
  const top = base + height;
  const p = [
    [a, base, d],
    [b, base, d],
    [b, base, e],
    [a, base, e],
  ];
  const q = p.map(([u, , v]) => [u, top, v]);
  quad(out, 'treads', c, ...q);
  for (const [i, n] of [
    [0, [0, 0, -1]],
    [1, [1, 0, 0]],
    [2, [0, 0, 1]],
    [3, [-1, 0, 0]],
  ]) {
    const j = (i + 1) % 4;
    quad(out, 'treads', c, p[i], p[j], q[j], q[i], n);
  }
}

function remains(out, tier) {
  const lines = [
    [-9.6, -17.1, 17.3, 0.92, 0.72],
    [9.1, -17.1, 16.1, 0.93, 0.63],
    [-15.25, -13.7, 8.7, 0.92, 0.51],
    [15.7, -13.5, 8.4, 0.91, 0.41],
    [-19.2, -15.6, 0.9, 3.22, 0.72],
    [19.7, -15.4, 0.92, 4.5, 0.62],
    [-10.85, -15.05, 0.86, 3.45, 0.51],
    [11.06, -15, 0.88, 3.55, 0.56],
    [-7.3, -19.05, 5.2, 0.89, 0.35],
    [4.7, -18.98, 5.7, 0.76, 0.31],
  ];
  for (const [i, [x, z, length, width, height]] of lines.entries()) {
    if (tier === 0 && i > 1) break;
    const n =
      tier < 2 ? 1 : Math.max(1, Math.round(Math.max(length, width) / (tier === 2 ? 1.55 : 0.86)));
    for (let j = 0; j < n; j++) {
      const alongX = length > width,
        offset = (j + 0.5) / n - 0.5;
      const tx = x + (alongX ? length * offset : 0),
        tz = z + (alongX ? 0 : width * offset);
      const a = Math.atan2(tx, tz),
        r = Math.hypot(tx, tz);
      if (r > edgeRadius(a) - 0.55 || r < orchestra.walkwayRadius + 0.45) continue;
      const l = alongX ? length / n - 0.035 : length,
        w = alongX ? width : width / n - 0.035;
      const innerEdge = forecourtMiddle(a);
      const y =
        tier === 0
          ? mix(
              0.075,
              edgeGrade(a),
              (r - orchestra.walkwayRadius) / (edgeRadius(a) - orchestra.walkwayRadius),
            )
          : r <= innerEdge
            ? mix(
                0.075,
                forecourtGrade(a),
                (r - orchestra.walkwayRadius) / (innerEdge - orchestra.walkwayRadius),
              )
            : mix(forecourtGrade(a), edgeGrade(a), (r - innerEdge) / (edgeRadius(a) - innerEdge));
      const mottling = 0.97 + 0.14 * Math.sin(i * 3.2 + j * 1.41);
      block(out, tx, tz, l, w, y - 0.22, height * mottling + 0.27, tint(color.wall, mottling));
    }
  }
  block(out, 0, 0, 0.72, 0.75, 0, 0.15, color.altar);
}

export function buildModel(out, level) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[level];
  if (tier === undefined) throw new Error(`Unknown Epidaurus level ${level}`);
  const fan = angularGrid(tier);
  const exterior = [
    -pi,
    left,
    right,
    pi,
    ...Array.from({ length: [18, 30, 47, 65][tier] }, (_, i) =>
      mix(-pi, pi, i / [18, 30, 47, 65][tier]),
    ),
    ...perimeterAngles.filter((_, i) => tier > 0 || i % 3 === 0),
  ]
    .filter((a) => a <= left || a >= right)
    .sort((a, b) => a - b);
  // Share the fan angles at the inner edge. The outer graded collar also uses the exact
  // sampled polygon vertices so the terrain cut rejoins the original ground full-width.
  const outline = [...fan, ...exterior]
    .sort((a, b) => a - b)
    .filter((a, i, all) => i === 0 || a - all[i - 1] > 1e-6);
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1],
      b = outline[i],
      mid = (a + b) / 2;
    const inside = mid > left && mid < right;
    ground(out, a, b, inside, tier);
    if (inside) seating(out, a, b, tier);
  }
  side(out, left, -1, tier);
  side(out, right, 1, tier);
  remains(out, tier);
}

export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
export const buildStreet = (out) => buildModel(out, 'street');
export const buildCloseup = (out) => buildModel(out, 'closeup');
export const buildMaster = (out) => buildModel(out, 'master');
