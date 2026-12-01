import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../kiva-plan.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94, doubleSided: true },
  coping: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.97, doubleSided: true },
  sand: { slot: 'foundation', graph: 'gravel', roughness: 1, doubleSided: true },
  wood: { slot: 'trim', graph: 'wood_log', roughness: 0.9, doubleSided: true },
  growth: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, doubleSided: true },
};
const palette = ['ad9c86', 'b09d8a', 'b0a295', 'baa990', 'ad9783', 'b6a189'].map(rgb);
const capTint = rgb('c5b69e');
const benchTint = rgb('ae9b83');
const duneTint = rgb('cbbba0');
const grassTints = ['737d4d', '98936a', '8c9263'].map(rgb);
const darkRecess = rgb('645441');
const tongue = rgb('756651');
const woodTint = rgb('756753');
const tau = 2 * Math.PI;
const [cx, cz] = plan.center;
const north = (plan.doorNorthDeg * Math.PI) / 180;
const inside = plan.radius - 0.88;
const outside = plan.radius - 0.15;
const floorY = -1.75;
const seatY = -1.15;
const seatRadius = inside - 0.62;
const south = north + Math.PI;
const wrap = (t) => ((t % tau) + tau) % tau;
const diff = (t, center) => Math.abs(wrap(t - center + Math.PI) - Math.PI);
const pick = (a, y) => palette[Math.floor(wrap(a) * 102.63 + 61.7 * (3 + y)) % palette.length];
const xy = (r, a) => [cx + r * Math.sin(a), cz - r * Math.cos(a)];
const pt = (r, a, y) => {
  const [x, z] = xy(r, a);
  return [x, y, z];
};
const roof = (a) =>
  0.85 + 0.12 * Math.sin(a * 5.2 + 0.8) + 0.09 * Math.sin(a * 13.1) + 0.1 * Math.cos(a * 21);
const upperAt = (a) => Math.max(roof(a), diff(a, north) < 0.124 ? 1.1 : 0.79);
const stock = (x, z) => {
  const { origin, resolution: n, values } = plan.stock;
  const u = x - origin[0];
  const v = z - origin[1];
  const i = Math.floor(u);
  const j = Math.floor(v);
  const r = u - i;
  const s = v - j;
  const k = j * n + i;
  return (
    (1 - s) * (values[k] * (1 - r) + values[k + 1] * r) +
    s * (values[k + n] * (1 - r) + values[k + n + 1] * r)
  );
};
const ring = (n, radius) => Array.from({ length: n }, (_, i) => xy(radius, (i * tau) / n));
function cap(out, slot, outline, holes, surface, colorFor) {
  const buffer = new MeshBufferBuilder();
  buffer.addCap(
    'foundation',
    'palette:#ffffff',
    outline,
    holes,
    () => 0,
    [0, 1, 0],
    () => [0, 0],
    [1, 1, 1],
  );
  const { indices, positions } = buffer.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const points = [0, 1, 2].map((j) => {
      const k = 3 * indices[i + j];
      return [positions[k], surface(positions[k], positions[k + 2]), positions[k + 2]];
    });
    tri(out, slot, ...points, colorFor(points));
  }
}
function face(out, slot, r, a, b, bottom, topA, topB, color, inner = true) {
  const vertices = [pt(r, a, bottom), pt(r, b, bottom), pt(r, b, topB), pt(r, a, topA)];
  const vScale = slot === 'masonry' ? 1.8 : 1;
  const uv = [
    [r * a, bottom * vScale],
    [r * b, bottom * vScale],
    [r * b, topB * vScale],
    [r * a, topA * vScale],
  ];
  const m = (a + b) / 2;
  const sign = inner ? -1 : 1;
  const normal = [sign * Math.sin(m), 0, -sign * Math.cos(m)];
  out.addQuad(
    slot,
    'metric:uv',
    inner ? vertices : vertices.reverse(),
    normal,
    inner ? uv : uv.reverse(),
    color,
  );
}
function lid(out, slot, a, b, r0, r1, ya, yb, color) {
  quad4(out, slot, pt(r0, a, ya), pt(r0, b, yb), pt(r1, b, yb), pt(r1, a, ya), color);
}
function jamb(out, a, lo, hi, r0, r1, reverse = false) {
  const vertices = [pt(r0, a, lo), pt(r1, a, lo), pt(r1, a, hi), pt(r0, a, hi)];
  quad4(out, 'masonry', ...(reverse ? vertices.reverse() : vertices), tongue);
}
function extrude(out, slot, points, base, top, color) {
  const signedArea = points.reduce((area, [x, z], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return area + x * v - z * u;
  }, 0);
  const ring = signedArea > 0 ? points : points.slice().reverse();
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring[(i + 1) % ring.length];
    quad4(out, slot, [u, base, v], [x, base, z], [x, top, z], [u, top, v], color);
  }
  cap(
    out,
    slot,
    ring,
    [],
    () => top,
    () => color,
  );
}
function stairs(out, angle, count, depth, firstRadius, y0, rise, width) {
  const [dx, dz] = [Math.sin(angle), -Math.cos(angle)];
  const [rx, rz] = [-dz, dx];
  const p = (l, w) => [cx + dx * l + rx * w, cz + dz * l + rz * w];
  for (let i = 0; i < count; i++) {
    const at = firstRadius + i * depth;
    extrude(
      out,
      'coping',
      [p(at, -width / 2), p(at + depth, -width / 2), p(at + depth, width / 2), p(at, width / 2)],
      y0 - 0.12,
      y0 + rise * (i + 1),
      i % 2 ? capTint : benchTint,
    );
  }
}
function lowWall(out, a, b, thickness, top, color) {
  const vx = b[0] - a[0],
    vz = b[1] - a[1];
  const length = Math.hypot(vx, vz);
  const x = (vz * thickness) / length / 2,
    z = (-vx * thickness) / length / 2;
  const y = Math.min(stock(...a), stock(...b)) - 0.24;
  extrude(
    out,
    'masonry',
    [
      [a[0] + x, a[1] + z],
      [b[0] + x, b[1] + z],
      [b[0] - x, b[1] - z],
      [a[0] - x, a[1] - z],
    ],
    y,
    Math.max(stock(...a), stock(...b)) + top,
    color,
  );
}
function vestibule(out, points, angle, detail) {
  const [a, b, c, d] = points;
  const inset = (p, q) => [p[0] * 0.94 + q[0] * 0.06, p[1] * 0.94 + q[1] * 0.06];
  const a1 = inset(a, d),
    d1 = inset(d, a);
  const b1 = inset(b, c),
    c1 = inset(c, b);
  const northern = angle === north;
  lowWall(out, a1, b1, 0.5, northern ? 0.56 : 0.26, palette[2]);
  lowWall(out, d1, c1, 0.5, northern ? 0.51 : 0.3, palette[0]);
  const span = (f) => [b1[0] + f * (c1[0] - b1[0]), b1[1] + f * (c1[1] - b1[1])];
  lowWall(out, b1, span(0.33), 0.36, 0.19, palette[3]);
  lowWall(out, span(0.66), c1, 0.36, 0.25, palette[4]);
  if (detail >= 2 && northern) {
    const [u, v] = [span(0.33), span(0.66)];
    const y = Math.max(stock(...u), stock(...v));
    for (const p of [u, v])
      beam(out, 'wood', [p[0], y - 0.11, p[1]], [p[0], y + 0.79, p[1]], 0.11, 0.1, woodTint);
    for (const h of [0.29, 0.65])
      beam(out, 'wood', [u[0], y + h, u[1]], [v[0], y + h, v[1]], 0.08, 0.075, woodTint);
  }
}
function tufts(out, detail) {
  const count = detail === 3 ? 48 : 22;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + 0.39;
    const r = 6 + (i % 11) * 0.22;
    const [x, z] = xy(r, a);
    const size = 0.13 + (0.13 * (i % 5)) / 4;
    const height = 0.08 + (0.13 * (i % 7)) / 6;
    for (let j = 0; j < 5; j++) {
      const az = a + j * 1.25664;
      const dx = Math.sin(az) * size,
        dz = Math.cos(az) * size;
      tri(
        out,
        'growth',
        [x - 0.12 * dz, floorY, z + 0.12 * dx],
        [x + 0.12 * dz, floorY, z - 0.12 * dx],
        [x + dx, floorY + height, z + dz],
        grassTints[(i + j) % 3],
      );
    }
  }
}
function build(out, detail) {
  const sideCount = [32, 54, 82, 104][detail];
  const cuts = new Set(Array.from({ length: sideCount }, (_, i) => (i * tau) / sideCount));
  cuts.add(tau);
  const add = (a, d) => {
    cuts.add(wrap(a - d));
    cuts.add(wrap(a + d));
  };
  const doors = [
    { a: north, narrow: 0.036, wide: 0.089, base: -1.43, head: 0.66, step: -0.37 },
    { a: south, narrow: 0.039, wide: 0.069, base: -1.48, head: 0.72, step: -0.59 },
  ];
  for (const door of doors) {
    add(door.a, door.narrow);
    add(door.a, door.wide);
  }
  const niches = [];
  const totalNiches = [0, 16, 28, 28][detail];
  for (let i = 0; i < totalNiches; i++) {
    const a = wrap(north + 0.025 + ((i + 0.5) * tau) / totalNiches);
    if (doors.some((d) => diff(a, d.a) < 0.113)) continue;
    const large = i % 5 === 1 || i % 5 === 4;
    const ni = {
      a,
      w: large ? 0.0185 : 0.0124,
      low: large ? -0.98 : -0.77,
      high: large ? -0.58 : -0.56,
      r: inside + (large ? 0.34 : 0.24),
    };
    niches.push(ni);
    add(a, ni.w);
  }
  const windowAngle = north + 0.26;
  if (detail >= 1) add(windowAngle, 0.036);
  const div = [...cuts].sort((a, b) => a - b);
  const collar = ring(sideCount, outside - 0.29);
  cap(out, 'sand', plan.outline, [collar], stock, () => duneTint);
  cap(
    out,
    'sand',
    ring(sideCount, seatRadius + 0.05),
    [],
    () => floorY,
    () => duneTint,
  );
  if (detail >= 2) tufts(out, detail);
  for (let i = 0; i < div.length - 1; i++) {
    const a = div[i],
      b = div[i + 1],
      m = (a + b) / 2;
    const door = doors.find((d) => diff(m, d.a) < d.wide);
    const narrow = door && diff(m, door.a) < door.narrow;
    const ni = niches.find((n) => diff(m, n.a) < n.w);
    const window = detail >= 1 && diff(m, windowAngle) < 0.036;
    const topA = upperAt(a),
      topB = upperAt(b);
    const stone = pick(m, 0.6);
    lid(out, 'coping', a, b, inside, outside, topA, topB, capTint);
    const intervals = door
      ? [
          [floorY, narrow ? door.base : door.step],
          [door.head, undefined],
        ]
      : window
        ? [
            [floorY, -0.23],
            [0.42, undefined],
          ]
        : [[floorY, undefined]];
    for (const [bottom, top] of intervals) {
      face(out, 'masonry', outside, a, b, bottom, top ?? topA, top ?? topB, stone, false);
      if (!ni) {
        face(out, 'masonry', inside, a, b, bottom, top ?? topA, top ?? topB, stone);
      } else {
        face(out, 'masonry', inside, a, b, bottom, ni.low, ni.low, stone);
        face(out, 'masonry', ni.r, a, b, ni.low, ni.high, ni.high, darkRecess);
        face(out, 'masonry', inside, a, b, ni.high, top ?? topA, top ?? topB, stone);
        lid(out, 'coping', a, b, inside, ni.r, ni.low, ni.low, benchTint);
        lid(out, 'masonry', b, a, inside, ni.r, ni.high, ni.high, tongue);
      }
    }
    if (door || window) {
      const floor = door ? (narrow ? door.base : door.step) : -0.23;
      const head = door?.head ?? 0.42;
      lid(out, 'coping', a, b, inside, outside, floor, floor, benchTint);
      lid(
        out,
        door ? 'wood' : 'masonry',
        b,
        a,
        inside,
        outside,
        head,
        head,
        door ? woodTint : stone,
      );
    }
    // The annular stone bench remains interrupted by both stair passages.
    if (narrow) {
      lid(out, 'sand', a, b, seatRadius, inside, floorY, floorY, duneTint);
      continue;
    }
    face(out, 'masonry', seatRadius, a, b, floorY, seatY, seatY, benchTint);
    lid(out, 'coping', a, b, seatRadius, inside, seatY, seatY, pick(m, -0.45));
  }
  for (const d of doors) {
    jamb(out, d.a - d.narrow, d.base, d.step, inside, outside);
    jamb(out, d.a + d.narrow, d.base, d.step, inside, outside, true);
    jamb(out, d.a - d.wide, d.step, d.head, inside, outside);
    jamb(out, d.a + d.wide, d.step, d.head, inside, outside, true);
    stairs(out, d.a, detail === 0 ? 3 : 4, 0.44, 8.69, -1.73, 0.17, 0.67);
    const [a, b] = [
      pt(inside - 0.09, d.a - d.wide - 0.012, d.head + 0.025),
      pt(inside - 0.09, d.a + d.wide + 0.012, d.head + 0.025),
    ];
    beam(out, 'wood', a, b, 0.21, 0.21, woodTint);
  }
  for (const n of niches) {
    jamb(out, n.a - n.w, n.low, n.high, inside, n.r);
    jamb(out, n.a + n.w, n.low, n.high, inside, n.r, true);
  }
  if (detail >= 1) {
    jamb(out, windowAngle - 0.036, -0.23, 0.42, inside, outside);
    jamb(out, windowAngle + 0.036, -0.23, 0.42, inside, outside, true);
  }
  vestibule(out, plan.northVestibule, north, detail);
  vestibule(out, plan.southVestibule, south, detail);
  // Trace the visible raised masonry boxes and central hearth in the floor.
  for (const x of [-2.24, 2.24]) {
    const [left, right] = [cx + x - 0.47, cx + x + 0.47];
    for (const [a, b] of [
      [left, left + 0.19],
      [right - 0.19, right],
    ]) {
      const z0 = cz - 2.3,
        z1 = cz + 2.26;
      extrude(
        out,
        'masonry',
        [
          [a, z0],
          [b, z0],
          [b, z1],
          [a, z1],
        ],
        floorY - 0.015,
        floorY + 0.29,
        benchTint,
      );
    }
    for (const z of [cz - 2.31, cz + 2.07]) {
      extrude(
        out,
        'masonry',
        [
          [left, z],
          [right, z],
          [right, z + 0.19],
          [left, z + 0.19],
        ],
        floorY - 0.015,
        floorY + 0.28,
        palette[1],
      );
    }
  }
  if (detail >= 1) {
    const close = (u, v, r) =>
      Array.from({ length: 10 }, (_, i) => [
        cx + u + Math.sin((i * tau) / 10) * r,
        cz + v + Math.cos((i * tau) / 10) * r,
      ]);
    cap(
      out,
      'coping',
      close(0, -0.63, 0.77),
      [close(0, -0.63, 0.55)],
      () => floorY + 0.11,
      () => capTint,
    );
    for (const p of [
      [-3.25, -3.3],
      [3.25, -3.3],
      [-3.25, 3.4],
      [3.25, 3.4],
    ]) {
      cap(
        out,
        'coping',
        close(...p, 0.52),
        [close(...p, 0.29)],
        () => floorY + 0.13,
        () => benchTint,
      );
    }
  }
  if (detail >= 2) {
    for (let i = 0; i < sideCount; i++) {
      const a = (i * tau) / sideCount,
        b = a + (detail === 3 ? 0.055 : 0.044);
      const m = (a + b) / 2;
      if (doors.some((d) => diff(m, d.a) < 0.135)) continue;
      const y = Math.min(upperAt(a), upperAt(b)) - 0.105;
      face(out, 'coping', inside - 0.025, a, b, y, y + 0.085, y + 0.096, pick(a, y));
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
