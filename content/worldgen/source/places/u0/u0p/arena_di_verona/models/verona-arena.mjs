import {
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  walk: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.97 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
};
const C = {
  stone: rgb('cbbaa9'),
  sun: rgb('d5c5b6'),
  edge: rgb('b5a692'),
  shadow: rgb('7d6d5e'),
  deep: rgb('665b4e'),
  rose: rgb('bd9e8f'),
  patch: rgb('a77f6a'),
  relief: rgb('d0beac'),
  aisle: rgb('b9a796'),
  ivory: rgb('c8b7a5'),
  floor: rgb('cbb7a4'),
  step: rgb('cab9a8'),
  iron: rgb('535253'),
  sandy: rgb('c4b29b'),
};
const tau = Math.PI * 2,
  phase = (2.72 * Math.PI) / 180,
  levels = [8.72, 18.71],
  stepTop = 18.25;
const {
  axes: { u, v },
  radii,
  floorRadii,
  arenaY,
  ala,
} = site;
const xy = (a, r = radii) => [r[0] * Math.cos(a), r[1] * Math.sin(a)];
const plan = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const arc = (a, r = radii) => plan(xy(a, r));
const at = ([x, z], y) => [x, y, z];
const blend = (a, b, t) => a + (b - a) * t;
const pale = (t, k, range = 0.12) =>
  t.map((v) => v * (1 + range * ((Math.imul(k + 31, 0x3b9aca07) >>> 16) / 32767 - 1)));
const stoneRoll = (i, order) =>
  [C.stone, C.edge, C.rose, C.sun, C.ivory, C.stone][(i * 7 + order * 3) % 6];
const tauAt = (i, n) => (i * tau) / n;
const insetR = (distance) => radii.map((r) => r - distance);
function grade(a) {
  const f = ((((a / tau) % 1) + 1) % 1) * 72,
    i = Math.floor(f);
  return blend(site.rim[i % 72].grade, site.rim[(i + 1) % 72].grade, f - i);
}
function plane(out, slot, F, a, b, y0, y1, d, c) {
  if (b - a < 0.003 || y1 - y0 < 0.003) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function ringBand(out, face, bottom, top, stage, tint) {
  if (stage < 3) plane(out, 'ashlar', face, 0, face.length, bottom, top, 0.073, tint);
  else {
    fbox(out, 'ashlar', face, 0, face.length, bottom, bottom + 0.125, -0.01, 0.211, tint);
    plane(out, 'ashlar', face, 0, face.length, bottom + 0.125, top, 0.078, tint);
  }
}
function opening(
  out,
  F,
  { bottom, top, width, depth, spring, segments, stage, order, i, solid, sloped },
) {
  const c = F.length * 0.5,
    radius = width * 0.5,
    left = c - radius,
    right = c + radius;
  const stone = pale(stoneRoll(i, order), i * 417 + order * 9, 0.14);
  const recess = pale(C.shadow, i * 751 + order * 13);
  const arch = roundArch(radius, segments).map(([x, y]) => [c + x, spring + y]);
  if (solid) {
    // Dark recessed arch silhouette at the far tier.
    plane(out, 'limestone', F, 0, F.length, bottom, top, 0, stone);
    plane(out, 'limestone', F, left, right, bottom + 0.019, spring, 0.019, recess);
    for (let j = 1; j + 1 < arch.length; j++)
      tri(
        out,
        'limestone',
        F.P(...arch[0], 0.019),
        F.P(...arch[j + 1], 0.019),
        F.P(...arch[j], 0.019),
        recess,
      );
    return;
  }
  plane(out, 'limestone', F, 0, left, bottom, top, 0, stone);
  plane(out, 'limestone', F, right, F.length, bottom, top, 0, stone);
  for (const [x, flip] of [
    [left, false],
    [right, true],
  ]) {
    const p = [
      F.P(x, bottom, 0),
      F.P(x, bottom, -depth),
      F.P(x, spring, -depth),
      F.P(x, spring, 0),
    ];
    quad4(out, 'limestone', ...(flip ? p.reverse() : p), pale(C.shadow, i * 541, 0.11));
  }
  if (stage >= 2) {
    const leftBack = [
      F.P(left, bottom, -depth),
      F.P(0, bottom, -depth),
      F.P(0, top, -depth),
      F.P(left, top, -depth),
    ];
    quad4(out, 'limestone', ...leftBack, C.shadow);
    const rightBack = [
      F.P(F.length, bottom, -depth),
      F.P(right, bottom, -depth),
      F.P(right, top, -depth),
      F.P(F.length, top, -depth),
    ];
    quad4(out, 'limestone', ...rightBack, C.shadow);
  }
  const outerEdge = ([x, y]) => [
    c + ((x - c) * (radius + 0.31)) / radius,
    spring + ((y - spring) * (radius + 0.31)) / radius,
  ];
  for (let j = 1; j < arch.length; j++) {
    const a = arch[j - 1],
      b = arch[j],
      col = pale(stone, i * 331 + j * 97 + order * 11, 0.105);
    quad4(out, 'limestone', F.P(...a), F.P(...b), F.P(b[0], top), F.P(a[0], top), col);
    quad4(
      out,
      'limestone',
      F.P(...b),
      F.P(...a),
      F.P(...a, -depth),
      F.P(...b, -depth),
      pale(recess, i * 541 + j * 47, 0.17),
    );
    if (stage >= 2) {
      quad4(
        out,
        'limestone',
        F.P(...b, -depth),
        F.P(...a, -depth),
        F.P(a[0], top, -depth),
        F.P(b[0], top, -depth),
        C.shadow,
      );
      quad4(
        out,
        'ashlar',
        F.P(...a, 0.037),
        F.P(...b, 0.037),
        F.P(...outerEdge(b), 0.063),
        F.P(...outerEdge(a), 0.063),
        pale(j === Math.ceil(segments / 2) ? C.sun : C.stone, i * 971 + j * 317 + order * 11, 0.15),
      );
    }
  }
  if (sloped && stage >= 1) {
    const down = bottom + 0.045,
      up = down - 0.065;
    quad4(
      out,
      'walk',
      F.P(left, down, 0.06),
      F.P(right, down, 0.06),
      F.P(right, up, -depth),
      F.P(left, up, -depth),
      C.aisle,
    );
  }
}
function arcade(out, stage) {
  const bays = stage === 0 ? 36 : 72,
    depth = 4.54;
  const eps = stage === 3 ? 0.013 : 0,
    split = levels[0],
    cap = levels[1];
  for (let i = 0; i < bays; i++) {
    const a = phase + tauAt(i, bays),
      h = Math.PI / bays;
    const F = wallFace(arc(a + h), arc(a - h));
    const y = grade(a) - 0.055,
      base = Math.min(y, grade(a - h) - 0.12, grade(a + h) - 0.12);
    const far = stage === 0,
      lowerWidth = F.length * (far ? 0.69 : 0.711),
      upperWidth = lowerWidth * 0.92;
    const n = stage === 1 ? 3 : stage === 2 ? 5 : 10;
    opening(out, F, {
      bottom: base,
      top: split - 0.14,
      width: lowerWidth,
      depth,
      segments: far ? 2 : n,
      stage,
      order: 0,
      i,
      solid: far,
      spring: split - lowerWidth * 0.5 - 0.58,
      sloped: true,
    });
    const visibleTop = cap - 0.68 + eps * (((i * 37) % 7) - 3);
    opening(out, F, {
      bottom: split + 0.96,
      top: visibleTop,
      width: upperWidth,
      depth,
      segments: far ? 2 : stage === 1 ? 3 : n,
      stage,
      order: 1,
      i,
      solid: stage <= 1,
      spring: visibleTop - upperWidth * 0.5 - 1.15,
    });
    ringBand(out, F, split - 0.14, split + 0.96, stage, pale(C.ivory, i * 449, 0.12));
    ringBand(out, F, visibleTop, cap + 0.11, stage, pale(C.edge, i * 217, 0.15));
    quad4(
      out,
      'limestone',
      F.P(0, cap + 0.071, 0),
      F.P(F.length, cap + 0.071, 0),
      F.P(F.length, 18.37, -depth - 0.66),
      F.P(0, 18.37, -depth - 0.66),
      C.relief,
    );
    if (stage < 2) continue;
    const soffit = split - 0.154;
    if (stage === 3) {
      fbox(
        out,
        'limestone',
        F,
        0,
        F.length,
        soffit - 0.12,
        split + 0.961,
        -depth - 0.51,
        0.019,
        pale(C.ivory, i * 167, 0.048),
        { bottom: true },
      );
    }
    const outwardRing = radii.map((r) => r + 0.085);
    const innerRing = insetR(5.11);
    quad4(
      out,
      'limestone',
      at(arc(a + h, outwardRing), soffit),
      at(arc(a + h, innerRing), soffit),
      at(arc(a - h, innerRing), soffit),
      at(arc(a - h, outwardRing), soffit),
      C.relief,
    );
    quad4(
      out,
      'limestone',
      F.P(F.length, 18.045, -depth - 0.66),
      F.P(0, 18.045, -depth - 0.66),
      F.P(0, 18.374, -depth - 0.66),
      F.P(F.length, 18.374, -depth - 0.66),
      C.edge,
    );
    if (stage === 3) {
      const x = F.length * 0.106;
      fbox(
        out,
        'ashlar',
        F,
        x - 0.216,
        x + 0.216,
        split + 0.32,
        cap - 0.79,
        0.035,
        0.23,
        pale(C.rose, i * 67),
      );
      const b = Math.max(base + 0.39, Math.min(3.81, split - 4.15));
      fbox(
        out,
        'ashlar',
        F,
        x - 0.168,
        x + 0.168,
        b,
        split - 0.14,
        0.012,
        0.178,
        pale(C.ivory, i * 769, 0.12),
      );
      for (let j = 0; j < 7; j++) {
        const k = base + 0.55 + j * 0.64;
        if (k > split - 1.86) break;
        plane(
          out,
          'limestone',
          F,
          0.038,
          lowerWidth * 0.1 + 0.27,
          k,
          k + 0.026,
          0.187,
          pale(C.shadow, i * 61 + j * 163),
        );
      }
      if (i % 4 === 3)
        plane(
          out,
          'brick',
          F,
          F.length * 0.36,
          F.length * 0.65,
          cap - 0.638,
          cap - 0.39,
          0.021,
          pale(C.patch, i * 445, 0.18),
        );
    }
    const g0 = grade(a + h) + 0.013,
      g1 = grade(a - h) + 0.013;
    const outer0 = arc(a + h),
      outer1 = arc(a - h),
      inner0 = arc(a + h, insetR(6.06)),
      inner1 = arc(a - h, insetR(6.06));
    quad4(
      out,
      'walk',
      at(outer0, g0),
      at(outer1, g1),
      at(inner1, g1 + 0.023),
      at(inner0, g0 + 0.023),
      pale(C.aisle, i * 205),
    );
  }
}
function caveaPoint(a, t) {
  const [l, s] = floorRadii;
  const r = [blend(l + 0.88, radii[0] - 4.63, t), blend(s + 0.88, radii[1] - 4.63, t)];
  return arc(a, r);
}
function benchY(t) {
  return arenaY + 1.85 + 11.09 * t + 4.91 * t * t;
}
function cavea(out, stage) {
  const columns = [24, 36, 56, 88][stage],
    rows = [2, 6, 20, 44][stage],
    ground = floorRadii;
  for (let j = 0; j < columns; j++) {
    const a = tauAt(j, columns),
      b = tauAt(j + 1, columns);
    const p = arc(a, ground),
      q = arc(b, ground);
    tri(out, 'ground', [0, arenaY, 0], at(q, arenaY), at(p, arenaY), C.sandy);
    quad4(
      out,
      'ashlar',
      at(p, arenaY),
      at(q, arenaY),
      at(q, arenaY + 1.12),
      at(p, arenaY + 1.12),
      C.edge,
    );
    if (stage >= 1) {
      const innerA = caveaPoint(a, 0),
        innerB = caveaPoint(b, 0);
      quad4(
        out,
        'walk',
        at(p, arenaY + 1.12),
        at(q, arenaY + 1.12),
        at(innerB, benchY(0)),
        at(innerA, benchY(0)),
        C.step,
      );
      const outerA = arc(a, insetR(4.38)),
        outerB = arc(b, insetR(4.38));
      quad4(
        out,
        'walk',
        at(caveaPoint(a, 1), stepTop),
        at(caveaPoint(b, 1), stepTop),
        at(outerB, 18.39),
        at(outerA, 18.39),
        C.edge,
      );
    }
    for (let row = 0; row < rows; row++) {
      const t = row / rows,
        T = (row + 1) / rows,
        lo = benchY(t),
        hi = benchY(T);
      const A = caveaPoint(a, t),
        B = caveaPoint(b, t),
        D = caveaPoint(a, T),
        E = caveaPoint(b, T);
      const aisle = stage > 1 && j % Math.round(columns / 9) === 2;
      const frontY = stage === 0 ? lo : hi - (aisle ? 0.09 : 0);
      const landingY = stage === 0 ? hi : frontY;
      const tone = pale(
        aisle ? C.edge : row % 8 === 4 ? C.ivory : C.step,
        row * 233 + j * 803,
        0.19,
      );
      quad4(out, 'walk', at(A, frontY), at(B, frontY), at(E, landingY), at(D, landingY), tone);
      if (aisle && stage >= 2) {
        quad4(out, 'ashlar', at(D, hi), at(A, hi), at(A, frontY), at(D, frontY), C.edge);
        quad4(out, 'ashlar', at(B, hi), at(E, hi), at(E, frontY), at(B, frontY), C.edge);
      }
      if (stage > 0)
        quad4(
          out,
          'ashlar',
          at(A, lo - (aisle && row > 0 ? 0.09 : 0)),
          at(B, lo - (aisle && row > 0 ? 0.09 : 0)),
          at(B, frontY),
          at(A, frontY),
          pale(C.edge, row * 173 + j * 61, 0.19),
        );
    }
  }
}
function aisleBackdrop(out, stage) {
  if (stage < 2) return;
  const n = stage === 3 ? 72 : 36,
    r = insetR(7.12),
    depth = 1.65;
  for (let i = 0; i < n; i++) {
    const a = phase + tauAt(i, n),
      span = Math.PI / n;
    const F = wallFace(arc(a + span, r), arc(a - span, r)),
      Fout = wallFace(arc(a + span, insetR(4.48)), arc(a - span, insetR(4.48)));
    const y = grade(a) + 0.06,
      cap = levels[0] - 0.11;
    if (i % (n / 4) === 1 || i % (n / 4) === 2) continue;
    if (stage === 3) {
      opening(out, F, {
        bottom: y - 0.11,
        top: cap,
        width: F.length * 0.72,
        depth,
        segments: 5,
        stage: 2,
        order: 0,
        i,
        solid: false,
        spring: cap - F.length * 0.36 - 0.99,
        sloped: true,
      });
    } else
      plane(out, 'limestone', F, 0, F.length, y - 0.12, cap, -0.027, pale(C.deep, i * 317, 0.15));
    quad4(
      out,
      'limestone',
      Fout.P(0, cap, 0),
      Fout.P(Fout.length, cap, 0),
      F.P(F.length, cap, -0.02),
      F.P(0, cap, -0.02),
      C.shadow,
    );
  }
}
function wing(out, stage) {
  const [a, b] = ala.angles,
    span = (b - a) / 4,
    depth = 2.42;
  const maxima = [10.39, 20.66, ala.height];
  const bounds = [];
  for (let i = 0; i <= 4; i++) bounds.push(a + i * span);
  for (let i = 0; i < 4; i++) {
    const t = bounds[i],
      q = bounds[i + 1],
      F = wallFace(arc(q, ala.outer), arc(t, ala.outer));
    const floor = grade((t + q) * 0.5) - 0.48;
    for (let j = 0; j < 3; j++) {
      const top = maxima[j] - (j === 2 ? (stage === 3 ? [0.23, 0.06, 0.1, 0.57][i] : 0.17) : 0),
        base = j === 0 ? floor : maxima[j - 1] + 0.38;
      const width = F.length * (j === 0 ? 0.745 : 0.701);
      opening(out, F, {
        bottom: base,
        top: top - 0.82,
        width,
        depth,
        segments: [3, 4, 7, 11][stage],
        stage,
        order: j,
        i: i + 190,
        solid: stage === 0,
        spring: top - width * 0.5 - 1.05,
        sloped: j === 0,
      });
      if (stage > 1)
        fbox(
          out,
          'ashlar',
          F,
          0,
          F.length,
          top - 0.86,
          top + 0.014,
          -depth,
          0.059,
          pale(C.relief, i * 214 + j * 89),
          { bottom: true },
        );
      else ringBand(out, F, top - 0.82, top + 0.014, stage, pale(C.relief, i * 214 + j * 89));
      quad4(
        out,
        'limestone',
        F.P(0, top, 0),
        F.P(F.length, top, 0),
        F.P(F.length, top - 0.018, -depth),
        F.P(0, top - 0.018, -depth),
        C.edge,
      );
      if (j > 0) {
        const sill = maxima[j - 1];
        if (stage > 1)
          fbox(out, 'limestone', F, 0, F.length, sill - 0.08, base + 0.025, -depth, 0.018, C.edge, {
            bottom: true,
          });
        else plane(out, 'limestone', F, 0, F.length, sill - 0.02, base, 0.018, C.rose);
      }
      if (stage < 2) continue;
      for (const x of [0.4, F.length - 0.4]) {
        fbox(
          out,
          'ashlar',
          F,
          x - 0.21,
          x + 0.21,
          base,
          top - 1.03,
          0.04,
          0.43,
          pale(C.rose, j * 51 + i * 637),
        );
        fbox(out, 'ashlar', F, x - 0.29, x + 0.29, top - 1.11, top - 0.81, 0.048, 0.58, C.sun);
      }
      if (stage === 3)
        for (let j = 0; j < 8; j++) {
          const y = base + 0.4 + j * 0.84;
          if (y > top - 1.11) break;
          plane(
            out,
            'ashlar',
            F,
            0.019,
            0.37,
            y,
            y + 0.031,
            0.475,
            pale(C.edge, i * 437 + j * 131),
          );
        }
    }
    if (i === 0 || i === 3) {
      const u = i === 0 ? F.length : 0,
        x = i === 0 ? 0.1 : -0.1;
      const F2 = wallFace(
        [F.P(u, 0, 0)[0], F.P(u, 0, 0)[2]],
        [F.P(u, 0, -depth)[0], F.P(u, 0, -depth)[2]],
      );
      fbox(
        out,
        'limestone',
        F2,
        0,
        F2.length,
        floor,
        maxima[2] - 0.57,
        Math.min(0, x),
        Math.max(0, x),
        C.edge,
      );
    }
  }
}
function rimRail(out, stage) {
  if (stage < 2) return;
  const n = stage === 2 ? 36 : 72,
    h = 18.63,
    r = insetR(4.65);
  for (let i = 0; i < n; i++) {
    const F = wallFace(arc(tauAt(i + 1, n), r), arc(tauAt(i, n), r));
    plane(out, 'iron', F, 0, F.length, h + 0.53, h + 0.583, 0, C.iron);
    if (stage === 3)
      fbox(out, 'iron', F, 0.012, 0.072, h + 0.031, h + 0.568, -0.026, 0.032, C.iron);
  }
}
function build(out, stage) {
  arcade(out, stage);
  cavea(out, stage);
  aisleBackdrop(out, stage);
  wing(out, stage);
  rimRail(out, stage);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['ground'], grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['ground'], grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['ground'], grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['ground'], grade: -4, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
