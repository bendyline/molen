import {
  abox,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../palace-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  cliff: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  cutStone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 1 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  railing: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 1 },
};
const limestone = rgb('ba946a'),
  pale = rgb('ccae86'),
  eroded = rgb('a9845e'),
  floor = rgb('a6a095');
const warmSand = rgb('baa98f'),
  cream = rgb('d6c4a8'),
  scarlet = rgb('884836'),
  slate = rgb('767e7d');
const steel = rgb('817c69'),
  wood = rgb('927149');
const p = (v, y) => [v[0], y, v[1]];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const keyNumber = (key) => ((Math.imul(key + 193, 0x3c6ef35f) >>> 11) & 32767) / 32767;
const tone = (c, key, m = 0.11) => c.map((v) => v * (1 + m * (keyNumber(key) * 2 - 1)));
const rect = (o, s, F, a, b, y, h, d, e, c) => fbox(o, s, F, a, b, y, h, d, e, c);
const face = (o, s, F, a, b, y, h, d, c) =>
  quad4(o, s, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);
const point = (cx, cz, r, i, n) => [
  cx + r * Math.sin((i * 2 * Math.PI) / n),
  cz + r * Math.cos((i * 2 * Math.PI) / n),
];

function floorSlab(out, b, i, stage) {
  const { outline: ring, floor: y, footing, triangles } = b;
  const rock = outwardRing(ring);
  const C = [0, 1].map((i) => ring.reduce((s, p) => s + p[i], 0) / ring.length);
  for (const t of triangles) {
    const [a, b, c] = t.map((i) => p(ring[i], y));
    tri(out, i === 2 ? 'plaster' : 'earth', a, b, c, i === 2 ? floor : warmSand);
  }
  const bands = stage === 0 ? 1 : stage === 1 ? 2 : stage === 2 ? 3 : 5;
  const joint = stage === 0 ? 0.95 : 1.42;
  const rockPoint = (position, j) => {
    const index = ring.indexOf(position),
      support = footing[index];
    const bottom = Math.min(support.height - 0.33, y - joint - 0.45);
    const f = j / bands;
    const natural = mix(support.point, position, f);
    const variation = Math.sin(Math.PI * f) * (keyNumber(i * 349 + index * 183 + j * 415) - 0.5);
    return p(mix(natural, C, variation * 0.087), lerp(bottom, y - joint, f) + variation * 0.98);
  };
  for (const [j, a] of rock.entries()) {
    const b = rock[(j + 1) % rock.length],
      F = wallFace(a, b);
    face(out, 'rubble', F, 0, F.length, y - joint, y, 0, tone(limestone, 271 + i * 83 + j * 33));
    for (let k = 0; k < bands; k++) {
      const color = tone(
        mix(limestone, eroded, 0.14 + 0.34 * keyNumber(k * 391 + i * 277)),
        i * 3211 + j * 319 + k * 14,
        0.09,
      );
      const A = rockPoint(a, k),
        B = rockPoint(b, k),
        C = rockPoint(b, k + 1),
        D = rockPoint(a, k + 1);
      tri(out, 'cliff', A, B, C, color);
      tri(out, 'cliff', A, C, D, tone(color, j * 392 + k * 831, 0.025));
    }
    if (stage > 1) {
      const amount = Math.max(1, Math.ceil(F.length / 1.4));
      for (let s = 0; s < amount; s++) {
        const x = (F.length * (s + 0.15)) / amount,
          z = (F.length * (s + 0.83)) / amount;
        const h = y - joint + 0.18 + 0.16 * keyNumber(s + j * 31);
        face(out, 'cutStone', F, x, z, h, h + 0.071, 0.025, tone(eroded, 191 + j * 83 + s * 53));
      }
    }
  }
}

function patioReturns(out, stage) {
  for (const [i, outline] of plan.groundOpenings.entries()) {
    const b = plan.benches[i],
      base = b.floor - 0.06,
      r = outwardRing(outline).reverse();
    const height = (q) => Math.max(base, b.nativeGrade[outline.indexOf(q)] + 0.21);
    for (const [j, a] of r.entries()) {
      const n = r[(j + 1) % r.length],
        y = height(a),
        h = height(n);
      const color = tone(mix(limestone, eroded, 0.23), i * 435 + j * 27, 0.055);
      if (h > base + 0.019) tri(out, 'cliff', p(a, base), p(n, base), p(n, h), color);
      if (y > base + 0.019) tri(out, 'cliff', p(a, base), p(n, h), p(a, y), color);
      if (stage > 1 && Math.min(y, h) > base + 0.78) {
        const shade = tone(eroded, i * 33 + j * 43, 0.07);
        const F = wallFace(a, n);
        face(out, 'cliff', F, 0.018, F.length - 0.018, base + 0.31, base + 0.43, 0.016, shade);
      }
    }
  }
}

function ruinWall(out, a, b, y, high, width, stage, key) {
  const F = wallFace(a, b),
    n = stage === 0 ? 1 : stage === 1 ? 2 : Math.ceil(F.length / (stage === 2 ? 1.75 : 0.91));
  const h = F.length / n;
  for (let i = 0; i < n; i++) {
    const top = y + high * tone([1], i * 991 + key, stage < 1 ? 0 : 0.19)[0];
    rect(
      out,
      'rubble',
      F,
      i * h - 0.007,
      (i + 1) * h + 0.007,
      y - 0.014,
      top,
      -width / 2,
      width / 2,
      tone(pale, key + i * 58, 0.18),
    );
    if (stage > 1 && i % 3 !== 1) {
      const l = i * h + 0.08,
        r = (i + 1) * h - 0.08;
      face(
        out,
        'cutStone',
        F,
        l,
        r,
        top - 0.29,
        top - 0.22,
        width / 2 + 0.013,
        tone(eroded, i * 71 + key),
      );
    }
  }
}

function edgeRail(out, a, b, y, stage, key) {
  const F = wallFace(a, b);
  rect(out, 'railing', F, 0, F.length, y + 0.87, y + 0.918, -0.016, 0.025, tone(steel, key));
  if (stage > 1) {
    const n = Math.ceil(F.length / (stage === 2 ? 1.28 : 0.48));
    for (let j = 0; j < n; j++) {
      const x = (F.length * j) / n;
      rect(out, 'railing', F, x - 0.013, x + 0.026, y + 0.03, y + 0.894, -0.017, 0.026, steel);
    }
    if (stage === 3)
      rect(out, 'railing', F, 0, F.length, y + 0.21, y + 0.233, -0.012, 0.016, steel);
  }
}

function drum(out, q, y, h, r, stage, key) {
  const sides = [5, 7, 11, 16][stage];
  lathe(
    out,
    'cutStone',
    q,
    [
      [y, r * 1.22, r * 1.22],
      [y + 0.15, r * 1.22, r * 1.22],
      [y + 0.21, r, r],
    ],
    sides,
    tone(cream, key),
  );
  const cuts = stage === 3 ? Math.ceil(h / 0.43) : 1;
  for (let j = 0; j < cuts; j++) {
    const a = y + 0.205 + ((h - 0.21) * j) / cuts,
      b = y + 0.205 + ((h - 0.21) * (j + 1)) / cuts;
    const w = r * (0.99 - (0.11 * j) / cuts),
      v = w * (1 + 0.037 * (keyNumber(key + j) - 0.5));
    lathe(
      out,
      'cutStone',
      q,
      [
        [a, w, w],
        [b - 0.017, v, v],
      ],
      sides,
      tone(pale, j * 81 + key, 0.16),
    );
  }
  if (stage > 1)
    lathe(
      out,
      'rubble',
      q,
      [
        [y + h - 0.08, r * 0.85, r * 0.85],
        [y + h + 0.045, r * 0.64, r * 0.61],
      ],
      sides,
      tone(eroded, key + 17),
    );
}

function upper(out, stage) {
  const b = plan.benches[0],
    y = b.floor;
  const front = b.outline.slice(0, b.frontCount);
  for (let i = 1; i < front.length; i++) {
    ruinWall(out, front[i - 1], front[i], y - 0.06, 0.46, 0.6, stage, 553 + i * 61);
    if (stage > 0) edgeRail(out, front[i - 1], front[i], y + 0.4, stage, i);
  }
  const walls = [
    [[-21.1, 26.0], [-6.2, 29.4], 1.33],
    [[-21.1, 26.0], [-22.4, 29.63], 1.63],
    [[-9.6, 28.6], [-10.2, 32.19], 1.17],
    [[-16.55, 27.05], [-17.05, 30.6], 1.24],
    [[-4.45, 32.5], [-16.46, 30.47], 1.63],
    [[-17.3, 24.9], [-8.9, 26.45], 0.64],
    [[-19.04, 20.8], [-20.76, 24.76], 0.91],
    [[-5.13, 23.85], [-2.65, 25.2], 1.05],
  ];
  walls.forEach(([a, b, h], i) => {
    ruinWall(out, a, b, y, h, 0.53, stage, 2231 + i * 441);
  });
  if (stage === 0) return;
  drum(out, [-13.1, 21.0], y, 1.12, 0.38, stage, 71);
  drum(out, [-6.5, 22.7], y, 1.33, 0.37, stage, 172);
  const n = stage === 1 ? 8 : stage === 2 ? 11 : 18;
  const cp = plan.upperCenter;
  for (let i = 0; i < n; i++) {
    const a = -1.04 + (i * 2.02) / n,
      b = -1.04 + ((i + 1) * 2.02) / n;
    const at = (t, r, h) => [cp[0] + Math.sin(t) * r, y + h, cp[1] - Math.cos(t) * r];
    const shade = tone(wood, 529 + i * 71, 0.14);
    quad4(
      out,
      'timber',
      at(a, 6.31, 2.47),
      at(b, 6.31, 2.47),
      at(b, 4.8, 2.47),
      at(a, 4.8, 2.47),
      shade,
    );
    quad4(
      out,
      'timber',
      at(a, 4.8, 2.43),
      at(b, 4.8, 2.43),
      at(b, 6.31, 2.43),
      at(a, 6.31, 2.43),
      shade,
    );
    if (i % 3 === 0) {
      const [x, , z] = at(a, 5.86, 0);
      abox(out, 'railing', [x - 0.025, y, z - 0.025], [x + 0.025, y + 2.49, z + 0.025], steel, {
        bottom: false,
      });
    }
  }
}

function middle(out, stage) {
  const { floor: y } = plan.benches[1],
    [x, z] = plan.middleCenter;
  const n = [14, 19, 25, 34][stage];
  for (let i = 0; i < n; i++) {
    if (i / n > 0.76 && i / n < 0.92) continue;
    const j = i + 1;
    const outer = (a) => point(x, z, 6.69, a, n),
      inner = (a) => point(x, z, 4.43, a, n);
    const A = outer(i),
      B = outer(j),
      C = inner(i),
      D = inner(j);
    ruinWall(out, A, B, y, 0.84 + 0.32 * keyNumber(i * 78 + 191), 0.67, stage, 799 + i * 24);
    if (stage > 0) {
      ruinWall(out, C, D, y, 0.34 + 0.33 * keyNumber(i * 73 + 59), 0.5, stage, 201 + i * 298);
      if (i % 3 === 0) {
        const F = wallFace(A, B);
        rect(
          out,
          'cutStone',
          F,
          0.08,
          F.length - 0.08,
          y + 0.02,
          y + 0.23,
          -0.49,
          -0.37,
          tone(cream, i * 829),
        );
      }
    }
  }
}

function panel(out, F, a, b, y, height, stage, key) {
  const w = b - a,
    h = y + height;
  rect(out, 'rubble', F, a, b, y, h, -0.56, 0.0, tone(pale, key));
  if (stage === 0) return;
  const c = [scarlet, slate, cream][key % 3];
  face(out, 'plaster', F, a + 0.033, b - 0.041, y + 0.065, h - 0.09, 0.023, tone(c, key, 0.1));
  if (stage < 2) return;
  face(out, 'plaster', F, a + 0.048, b - 0.048, y + 0.084, y + 0.11, 0.032, cream);
  face(out, 'plaster', F, a + 0.048, b - 0.048, h - 0.165, h - 0.137, 0.032, cream);
  if (key % 3 === 1) {
    const x = (a + b) / 2,
      g = lerp(y, h, 0.48);
    quad4(
      out,
      'plaster',
      F.P(x - w * 0.42, g, 0.045),
      F.P(x, y + 0.18, 0.045),
      F.P(x + w * 0.42, g, 0.045),
      F.P(x, h - 0.17, 0.045),
      tone(warmSand, key),
    );
  }
  if (stage === 3) {
    for (const u of [a + 0.067, b - 0.086])
      face(out, 'plaster', F, u, u + 0.018, y + 0.092, h - 0.146, 0.032, cream);
  }
}

function lower(out, stage) {
  const b = plan.benches[2],
    y = b.floor;
  const walls = [
    [[-3.17, -22.51], [8.72, -23.52], 0.86],
    [[8.72, -23.52], [8.94, -27.65], 1.15],
    [[-3.29, -25.53], [-2.08, -29.62], 0.83],
    [[-1.85, -29.73], [-1.68, -34.77], 0.68],
    [[-1.62, -34.77], [5.96, -34.54], 0.72],
    [[5.96, -34.54], [6.07, -28.35], 0.62],
  ];
  for (const [i, [a, b, h]] of walls.entries()) {
    if (i > 1) {
      ruinWall(out, a, b, y, h, 0.53, stage, i * 722);
      continue;
    }
    const n = stage === 0 ? 1 : Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3);
    const F = wallFace(b, a);
    for (let k = 0; k < n; k++)
      panel(
        out,
        F,
        (k * F.length) / n + 0.013,
        ((k + 1) * F.length) / n - 0.009,
        y,
        h,
        stage,
        i * 103 + k,
      );
  }
  const columns = [
    [-1.8, -23.09, 2.61],
    [0.98, -23.28, 3.69],
    [3.26, -23.57, 3.44],
    [5.74, -23.78, 2.16],
    [8.05, -24.09, 3.81],
    [8.44, -26.4, 2.37],
    [5.64, -31.74, 0.72],
    [3.82, -33.93, 1.32],
    [-0.88, -33.89, 1.12],
    [-1.65, -30.38, 0.54],
  ];
  for (const [i, [x, z, h]] of columns.entries()) {
    if (stage === 0 && i > 5) break;
    const a = [x, z],
      r = i < 6 ? 0.48 : 0.33;
    abox(
      out,
      'cutStone',
      [x - r * 1.09, y - 0.016, z - r * 1.11],
      [x + r * 1.09, y + 0.44, z + r * 1.11],
      tone(cream, 317 + i * 81),
      { bottom: false },
    );
    drum(out, a, y + 0.42, h, r, stage, 310 + i * 241);
    if (stage > 1 && i < 6) {
      const E = [x + 0.08, z + 0.1],
        Q = [x + 0.55, z + 0.158];
      ruinWall(out, E, Q, y + 0.61, h * 0.81, 0.37, Math.min(stage, 2), 61 + i * 216);
      const count = stage === 2 ? 3 : 7;
      for (let j = 0; j < count; j++) {
        const a = Math.PI * (1.1 + (0.84 * j) / count),
          b = a + 0.022;
        const p = (t, Y, R) => [x + Math.cos(t) * R, Y, z + Math.sin(t) * R];
        quad4(
          out,
          'plaster',
          p(b, y + 0.63, r),
          p(a, y + 0.63, r),
          p(a, y + 0.56 + h * 0.72, r * 0.944),
          p(b, y + 0.56 + h * 0.72, r * 0.944),
          tone(cream, 41 + i * 367 + j * 118),
        );
      }
    }
  }
  if (stage > 0) {
    const r = b.outline;
    for (const [i, a] of r.entries()) {
      if (i === 0 || i === 8) continue;
      edgeRail(out, a, r[(i + 1) % r.length], y + 0.28, stage, 951 + i * 81);
    }
  }
}

function build(out, stage) {
  for (const [i, [a, b, c]] of plan.cliffFaces[stage].entries()) {
    tri(out, 'cliff', a, b, c, tone(mix(limestone, eroded, 0.32), i * 67, 0.047));
  }
  plan.benches.forEach((b, i) => {
    floorSlab(out, b, i, stage);
  });
  patioReturns(out, stage);
  upper(out, stage);
  middle(out, stage);
  lower(out, stage);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['cliff', 'earth'], grade: -34, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['cliff', 'earth'], grade: -34 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['cliff', 'earth'], grade: -34 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['cliff', 'earth'], grade: -34 });
export const buildMaster = buildCloseup;
