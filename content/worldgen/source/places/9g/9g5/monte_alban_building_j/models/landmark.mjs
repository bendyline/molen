import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { carvePanels } from './carved-slabs.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  step: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  slab: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  gate: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};

const masonry = [0.464, 0.444, 0.358];
const crown = [0.544, 0.51, 0.405];
const stone = [0.625, 0.581, 0.454];
const dirt = [0.444, 0.428, 0.322];
const grass = [0.426, 0.446, 0.304];
const ref = 'palette:#ffffff';
const mix = (a, b, t) => a + (b - a) * t;
const span = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const rgb = (color, factor) => color.map((n) => n * factor);
const uneven = (n) => ((n * 49 + 77 + (n % 7) * 159) % 113) / 112;
const baseFront = site.stairFace[0][1];
const stairMiddle = (site.stairFace[0][0] + site.stairFace[1][0]) / 2;
const stairLeft = stairMiddle - site.stairHalfWidth;
const stairRight = stairMiddle + site.stairHalfWidth;
const top = site.stairRise;
const next = (ring, i) => ring[(i + 1) % ring.length];

function oriented(out) {
  const map = ([x, y, z]) => [
    x * site.frame.u[0] + z * site.frame.v[0],
    y,
    x * site.frame.u[1] + z * site.frame.v[1],
  ];
  return {
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(map), map(normal), uv, color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(map), map(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(map), map(normal), uv, color);
    },
  };
}

const pointedWall = new Set([4, 5, 6]);

function projected(y, ratio) {
  const front = baseFront + (site.stairRun * y) / top + 0.27;
  return site.siteRing.map(([u, v], i) => {
    // One side of the pointed rear retains a taller, near-continuous battered wall.
    const k = pointedWall.has(i) ? 0.958 - 0.011 * y : ratio;
    return [-0.2 + (u + 0.2) * k, y, Math.max(front, 5.0 + (v - 5) * k)];
  });
}
function cap(out, slot, ring, y, color) {
  for (let i = 0; i < ring.length; i++)
    out.addTriangle(
      slot,
      ref,
      [[-0.23, y, 6], ring[i], next(ring, i)],
      [0, 1, 0],
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      color,
    );
}

function faceFor(i, low, high) {
  const a = low[i],
    b = next(low, i),
    c = high[i],
    d = next(high, i);
  const normal = normalFor(a, c, b);
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const at = (t, y, inset = 0) => {
    const v = (y - a[1]) / (c[1] - a[1]);
    return span(span(a, b, t), span(c, d, t), v).map((q, k) => q + inset * normal[k]);
  };
  return { normal, length, base: a[1], top: c[1], at };
}

function base(out, level) {
  const ground = site.siteRing.map(([x, z], i) => [x, site.skirtDepths[i], z]);
  const y0 = 0.045,
    y1 = 0.61;
  const foot = site.siteRing.map(([x, z]) => [x, y0, z]);
  const plinth = site.siteRing.map(([x, z]) => [-0.2 + (x + 0.2) * 0.994, y1, 5 + (z - 5) * 0.994]);
  for (const [i, a] of ground.entries()) {
    const b = next(ground, i),
      c = next(foot, i),
      d = foot[i];
    const n = normalFor(a, d, b);
    quad(out, 'soil', [a, b, c, d], n, rgb(dirt, 0.92 + 0.18 * uneven(i + 31)));
    const w = faceFor(i, foot, plinth);
    const band = (p, q, color, tag) =>
      quad(out, tag, [w.at(0, p), w.at(1, p), w.at(1, q), w.at(0, q)], w.normal, color);
    if (level === 0) {
      band(y0, y1, masonry, 'rubble');
      continue;
    }
    band(y0, 0.47, rgb(masonry, 0.96 + 0.11 * uneven(i + 39)), 'rubble');
    band(0.47, 0.58, rgb(stone, 0.89 + 0.12 * uneven(i + 25)), 'step');
    band(0.58, y1, rgb(crown, 1.07), 'slab');
  }
  cap(out, 'soil', plinth, y1, grass);
}

function brokenSpalls(out, w, i, level) {
  const rows = level === 3 ? 3 : 2;
  const count = Math.ceil(w.length / (level === 3 ? 1.06 : 1.74));
  for (let row = 0; row < rows; row++) {
    for (let j = 0; j < count; j++) {
      const k = 33 * i + 97 * j + 57 * row;
      if (uneven(k) < 0.44) continue;
      const width = (0.36 + 0.49 * uneven(k + 13)) / w.length;
      const t = (j + 0.41 + 0.2 * uneven(k + 7)) / count;
      const y = ((w.top - w.base) * (row + 0.73 + 0.22 * uneven(k + 12))) / (rows + 0.1) + w.base;
      const h = 0.085 + 0.15 * uneven(k + 16);
      if (y + h > w.top - 0.05 || t + width > 1 || t - width < 0) continue;
      const d = 0.013 + 0.021 * uneven(k + 9);
      const patch = [
        w.at(t - width * 0.54, y, d),
        w.at(t + width * 0.52, y - 0.027, d),
        w.at(t + width * 0.47, y + h, d + 0.012),
        w.at(t - width * 0.44, y + h + 0.03, d + 0.015),
      ];
      quad(out, 'slab', patch, w.normal, rgb(crown, 0.77 + 0.46 * uneven(k + 15)));
    }
  }
}

function ledges(out, level) {
  const profiles = [
    [0.59, 0.947],
    [1.93, 0.936],
    [2.05, 0.9],
    [3.49, 0.884],
    [3.6, 0.821],
    [5.46, 0.782],
  ];
  const ring = profiles.map(([h, k]) => projected(h, k));
  const slabFaces = [];
  for (let lev = 0; lev < ring.length - 1; lev++) {
    const low = ring[lev],
      high = ring[lev + 1],
      lip = lev % 2 === 1;
    for (const [i, a] of low.entries()) {
      const b = next(low, i),
        c = next(high, i),
        d = high[i],
        w = faceFor(i, low, high);
      const continuous = pointedWall.has(i) && pointedWall.has((i + 1) % low.length);
      const course = lip && !continuous;
      const color = rgb(course ? stone : masonry, 0.88 + 0.26 * uneven(lev * 9 + i + 58));
      quad(out, course ? 'step' : 'rubble', [a, b, c, d], w.normal, color);
      if (lip) continue;
      if (level >= 2) brokenSpalls(out, w, i + lev * 11, level);
      if (lev === 2 && [0, 3, 4, 5, 7].includes(i)) slabFaces.push(w);
      if (lev === 4 && level >= 2 && i === 4) slabFaces.push(w);
    }
  }
  cap(out, 'soil', ring.at(-1), top, rgb(grass, 1.04));
  if (level >= 1) {
    const upper = ring.at(-1);
    for (const i of [3, 4, 5, 7, 12]) {
      const a = upper[i],
        b = next(upper, i);
      const n = level === 1 ? 2 : Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.92);
      for (let j = 0; j < n; j++) {
        const seed = 31 * i + 79 * j;
        if (uneven(seed) < 0.29) continue;
        const left = span(a, b, (j + 0.071) / n),
          right = span(a, b, (j + 0.856) / n);
        const inset = (p) => span(p, [-0.2, top, 5], 0.03 + 0.012 * uneven(seed + 9));
        const c = inset(right),
          d = inset(left);
        const raise = (p) => [p[0], top + 0.06 + 0.13 * uneven(seed + 3), p[2]];
        quad(
          out,
          'slab',
          [raise(left), raise(right), raise(c), raise(d)],
          [0, 1, 0],
          rgb(crown, 0.85 + 0.21 * uneven(seed + 16)),
        );
        const w = faceFor(0, [left, right], [raise(left), raise(right)]);
        quad(out, 'rubble', [left, right, raise(right), raise(left)], w.normal, masonry);
      }
    }
  }
  carvePanels(out, slabFaces, level);
}

function stair(out, level) {
  const steps = level === 0 ? 11 : 22;
  const z0 = baseFront + 0.035,
    z1 = z0 + site.stairRun;
  for (let i = 0; i < steps; i++) {
    const y = (top * (i + 1)) / steps;
    const za = mix(z0, z1, i / steps),
      zb = mix(z0, z1, (i + 1) / steps);
    const wall = (top * i) / steps;
    const stones = [1, 2, 5, 9][level];
    const bound = (j) =>
      j === 0
        ? stairLeft
        : j === stones
          ? stairRight
          : mix(stairLeft, stairRight, (j + (uneven(i * 13 + j * 19) - 0.5) * 0.47) / stones);
    for (let j = 0; j < stones; j++) {
      const x = bound(j),
        r = bound(j + 1);
      const v = 36 * i + j * 17;
      const tone = rgb(stone, 0.75 + 0.31 * uneven(v + 31));
      const k = level === 3 ? 0.011 : 0;
      quad(
        out,
        'step',
        [
          [x, wall, za],
          [r, wall, za],
          [r, y - k, za],
          [x, y - k, za],
        ],
        [0, 0, -1],
        rgb(tone, 0.86),
      );
      if (k > 0)
        quad(
          out,
          'slab',
          [
            [x, y - k, za],
            [r, y - k, za],
            [r, y, za + 0.019],
            [x, y, za + 0.019],
          ],
          [0, 0.82, -0.57],
          tone,
        );
      quad(
        out,
        'step',
        [
          [x, y, za + (k > 0 ? 0.019 : 0)],
          [r, y, za + (k > 0 ? 0.019 : 0)],
          [r, y, zb],
          [x, y, zb],
        ],
        [0, 1, 0],
        tone,
      );
    }
  }
  for (const s of [-1, 1]) {
    const edge = s < 0 ? stairLeft : stairRight;
    const x0 = s < 0 ? site.stairFace[0][0] : site.stairFace[1][0];
    const tall = top - 0.025,
      front = baseFront + 0.14,
      rear = z1 + 0.07;
    const pad = s * 0.46;
    const points = [
      [x0, 0.09, front],
      [edge, 0.09, front],
      [edge + s * 0.08, tall, rear],
      [x0 - pad, tall, rear],
    ];
    const n = normalFor(...points);
    quad(out, 'rubble', points, n[1] > 0 ? n : n.map((q) => -q), rgb(masonry, 1.09));
    quad(
      out,
      'slab',
      [
        [edge, 0.07, front],
        [edge + s * 0.18, 0.074, front],
        [edge + s * 0.26, tall + 0.06, rear],
        [edge + s * 0.08, tall + 0.06, rear],
      ],
      [0, 0.82, -0.57],
      stone,
    );
  }
}

function summit(out, level) {
  const z = baseFront + site.stairRun + 0.48;
  // The surviving piers and low rooms leave the summit open.
  const ruins = [
    [-8.04, -4.15, z, z + 2.13, 0.99],
    [1.04, 4.49, z + 0.19, z + 2.06, 1.1],
    [-7.02, -1.51, z + 4.62, z + 5.42, 0.55],
    [1.52, 4.66, z + 4.88, z + 5.52, 0.49],
    [-5.9, -4.73, z + 6.28, z + 10.76, 0.53],
    [3.31, 4.19, z + 6.91, z + 9.68, 0.45],
    [-2.58, 4.31, z + 10.16, z + 10.84, 0.38],
  ];
  for (const [i, [x0, x1, z0, z1, h]] of ruins.entries()) {
    if (level === 0 && i > 1) break;
    box(
      out,
      'rubble',
      [x0, top - 0.09, z0],
      [x1, top + h, z1],
      rgb(masonry, 0.94 + 0.12 * uneven(i + 13)),
    );
    if (level === 0) continue;
    const count = Math.ceil((x1 - x0) / (level === 3 ? 0.63 : 1.17));
    for (let k = 0; k < count; k++) {
      const t0 = k / count,
        t1 = (k + 1) / count,
        y = top + h;
      const wiggle = 0.07 + 0.18 * uneven(i * 85 + k * 14);
      const u = mix(x0, x1, t0) + 0.016,
        v = mix(x0, x1, t1) - 0.024;
      box(
        out,
        'rubble',
        [u, y - 0.033, z0 + 0.07],
        [v, y + wiggle, z0 + Math.min(0.47, (z1 - z0) * 0.65)],
        rgb(crown, 0.79 + 0.29 * uneven(i * 413 + k * 17 + 9)),
      );
    }
  }
  if (level >= 2)
    for (let k = 0; k < 33; k++) {
      const s = k % 2 === 0 ? -1 : 1;
      const x = 1.2 + s * (0.45 + 3.91 * uneven(k + 3)),
        z = 4.8 + 5.6 * uneven(k + 47);
      const d = 0.15 + 0.39 * uneven(k + 15);
      box(
        out,
        'slab',
        [x - d / 2, top - 0.021, z - d / 2],
        [x + d / 2, top + d * 0.39, z + d * 0.47],
        rgb(stone, 0.81 + 0.26 * uneven(k + 23)),
      );
    }
}

function chamber(out, level) {
  if (level < 2) return;
  const a = projected(0.62, 0.947),
    b = projected(1.93, 0.936);
  const face = faceFor(4, a, b),
    point = (t, y, d) => face.at(t, y, d);
  const center = 0.62,
    w = 0.62 / face.length,
    floor = 0.73,
    lintel = 1.67;
  const arch = [
    point(center - w, floor, 0.023),
    point(center + w, floor, 0.023),
    point(center + w, lintel, 0.023),
    point(center - w, lintel, 0.023),
  ];
  quad(out, 'gate', arch, face.normal, [0.179, 0.172, 0.147]);
  for (let i = 0; i < 7; i++) {
    const t = center - w + i * ((2 * w) / 6);
    const u = t - 0.007,
      v = t + 0.007;
    quad(
      out,
      'gate',
      [
        point(u, floor, 0.04),
        point(v, floor, 0.04),
        point(v, lintel, 0.04),
        point(u, lintel, 0.04),
      ],
      face.normal,
      [0.311, 0.292, 0.234],
    );
  }
}

function build(out, level) {
  const geo = oriented(out);
  base(geo, level);
  ledges(geo, level);
  stair(geo, level);
  summit(geo, level);
  chamber(geo, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['soil'], grade: -6 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['soil'], grade: -6 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['soil'], grade: -6 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['soil'], grade: -6 });
export const buildMaster = buildCloseup;
