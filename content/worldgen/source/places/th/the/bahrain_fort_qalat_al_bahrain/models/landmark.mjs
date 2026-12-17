import {
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  exposed: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
};
const { traces, gate, grade } = site;
const P = ([x, z], y) => [x, y, z];
const lerp = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const mix = (a, b, t) => a.map((c, i) => lerp(c, b[i], t));
const q = (i) => ((i * 31 + 21 + (i % 7) * 17) % 67) / 66;
const beige = rgb('b7a58b'),
  sand = rgb('c8ba9e'),
  brown = rgb('9b886d');
const worn = rgb('a7957a'),
  dark = rgb('7d6e58'),
  warm = rgb('b49a7a');

function ground(x, z) {
  const u = (x - grade.origin[0]) / grade.spacing,
    v = (z - grade.origin[1]) / grade.spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], u - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], u - i),
    v - j,
  );
}

function up(out, slot, a, b, c, d, color) {
  const direction = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const points = direction > 0 ? [a, b, c, d] : [d, c, b, a];
  tri(out, slot, points[0], points[1], points[2], color);
  tri(out, slot, points[0], points[2], points[3], color);
}

function side(out, slot, a, b, low0, low1, top0, top1, inside, color, aTop = a, bTop = b) {
  const f = wallFace(a, b),
    inward = f.normal[0] * (inside[0] - a[0]) + f.normal[1] * (inside[1] - a[1]);
  const r = [P(a, low0), P(b, low1), P(bTop, top1), P(aTop, top0)];
  quad4(out, slot, ...(inward < 0 ? r : r.toReversed()), color);
  return { f, sense: inward < 0 ? 1 : -1 };
}

function faceCourses(out, f, range, depth, level, seed, sense = 1, slope) {
  if (level < 2) return;
  const [ground, top] = range;
  const rows = level === 2 ? 4 : 8,
    step = level === 2 ? 2.0 : 1.42;
  for (let j = 0; j < rows; j++)
    for (let x = 0.11 + (j % 2) * 0.48, i = 0; x < f.length - 0.08; x += step, i++) {
      const k = q(seed + i + 13 * j);
      if (k < 0.36) continue;
      const b = Math.min(f.length - 0.04, x + step * (0.52 + 0.38 * k));
      if (b - x < 0.14) continue;
      const y = lerp(ground + 0.19, top - 0.26, (j + 0.47) / rows),
        h = 0.14 + 0.19 * k;
      const place = (u, y) => {
        const t = u / f.length;
        const low = slope && lerp(slope.lowA, slope.lowB, t);
        const high = slope && lerp(slope.topA, slope.topB, t);
        const bevel = slope && lerp(slope.setbackA, slope.setbackB, t);
        const offset = slope ? bevel * Math.max(0, Math.min(1, (y - low) / (high - low))) : 0;
        return f.P(u, y, sense * (depth + 0.025 + k * 0.042) + offset);
      };
      const points = [
        place(x, y),
        place(b, y + 0.011),
        place(b - 0.054, y + h),
        place(x + 0.018, y + h * 0.94),
      ];
      const stone = k > 0.8 ? mix(brown, beige, 0.35) : mix(beige, sand, k * 0.69);
      const color = mix(stone, k > 0.77 ? warm : worn, 0.23 + k * 0.31);
      const ordered = sense > 0 ? points : points.toReversed();
      tri(out, 'cut', ordered[0], ordered[1], ordered[2], color);
      tri(out, 'cut', ordered[0], ordered[2], ordered[3], color);
    }
}

const setback = (f, base, cap) =>
  (cap[0] - base[0]) * f.normal[0] + (cap[1] - base[1]) * f.normal[1];
function rampart(out, outer, inner, lift, level, seed) {
  for (let i = 1; i < outer.length; i++) {
    const a = outer[i - 1],
      b = outer[i],
      d = inner[i - 1],
      c = inner[i];
    const lowA = ground(...a) - 0.32,
      lowB = ground(...b) - 0.32;
    const innerA = ground(...d) - 0.47,
      innerB = ground(...c) - 0.47;
    const crestA =
      Math.max(ground(...a), ground(...d)) + lerp(lift[0], lift[1], (i - 1) / (outer.length - 1));
    const crestB =
      Math.max(ground(...b), ground(...c)) + lerp(lift[0], lift[1], i / (outer.length - 1));
    const sa = between(a, d, 0.15),
      sb = between(b, c, 0.15);
    const slopeHeightA = lerp(lowA, crestA, 0.53),
      slopeHeightB = lerp(lowB, crestB, 0.53);
    if (level > 0) {
      const aStep = between(a, sa, 0.46),
        bStep = between(b, sb, 0.46);
      side(
        out,
        'exposed',
        a,
        b,
        lowA,
        lowB,
        slopeHeightA,
        slopeHeightB,
        d,
        mix(brown, beige, 0.61),
        aStep,
        bStep,
      );
      const { f, sense } = side(
        out,
        'wall',
        aStep,
        bStep,
        slopeHeightA,
        slopeHeightB,
        crestA,
        crestB,
        d,
        mix(beige, worn, 0.18 + q(i + seed) * 0.25),
        sa,
        sb,
      );
      if (level > 1)
        faceCourses(
          out,
          f,
          [Math.min(slopeHeightA, slopeHeightB) + 0.08, Math.min(crestA, crestB) - 0.08],
          0,
          level,
          i + seed,
          sense,
          {
            lowA: slopeHeightA,
            lowB: slopeHeightB,
            topA: crestA,
            topB: crestB,
            setbackA: setback(f, aStep, sa),
            setbackB: setback(f, bStep, sb),
          },
        );
    } else side(out, 'wall', a, b, lowA, lowB, crestA, crestB, d, beige, sa, sb);
    side(out, 'exposed', c, d, innerB, innerA, crestB, crestA, sa, worn);
    up(
      out,
      'paving',
      P(sa, crestA),
      P(sb, crestB),
      P(c, crestB),
      P(d, crestA),
      mix(beige, sand, 0.23 + q(i + seed) * 0.29),
    );
    if (i === 1) quad4(out, 'wall', P(d, innerA), P(a, lowA), P(sa, crestA), P(d, crestA), worn);
    if (i === outer.length - 1)
      quad4(out, 'wall', P(b, lowB), P(c, innerB), P(c, crestB), P(sb, crestB), worn);
    if (level > 0) {
      const f = wallFace(sa, sb);
      if (f.length > 0.6) {
        const y = Math.min(crestA, crestB);
        const d0 = between(sa, d, 0.07),
          d1 = between(sb, c, 0.07);
        side(
          out,
          'wall',
          sa,
          sb,
          crestA - 0.04,
          crestB - 0.04,
          crestA + 0.49,
          crestB + 0.49,
          d,
          worn,
        );
        side(
          out,
          'wall',
          d1,
          d0,
          crestB - 0.06,
          crestA - 0.06,
          crestB + 0.49,
          crestA + 0.49,
          sa,
          beige,
        );
        up(
          out,
          'cut',
          P(sa, crestA + 0.49),
          P(sb, crestB + 0.49),
          P(d1, crestB + 0.49),
          P(d0, crestA + 0.49),
          sand,
        );
        if (level > 1 && f.length > 2 && y > -3.0)
          faceCourses(out, f, [y - 0.22, y + 0.49], 0, level, seed + 31 + i, 1);
      }
    }
  }
}

function bastion(out, poly, index, level) {
  const center = [0, 0];
  for (const p of poly) for (let i = 0; i < 2; i++) center[i] += p[i] / poly.length;
  const inset = poly.map((p) => between(p, center, 0.12));
  const height = ground(...center) + [6.35, 7.09, 4.75][index];
  for (let i = 0; i < poly.length; i++) {
    const k = (i + 1) % poly.length;
    const a = poly[i],
      b = poly[k],
      p = inset[i],
      q2 = inset[k];
    const lowA = ground(...a) - 0.55,
      lowB = ground(...b) - 0.55;
    const { f, sense } = side(
      out,
      'wall',
      a,
      b,
      lowA,
      lowB,
      height,
      height,
      center,
      mix(beige, worn, q(i + index) * 0.48),
      p,
      q2,
    );
    if (level > 1)
      faceCourses(
        out,
        f,
        [Math.max(lowA, lowB) + 0.06, height - 0.12],
        0,
        level,
        i + 17 * index,
        sense,
        {
          lowA,
          lowB,
          topA: height,
          topB: height,
          setbackA: setback(f, a, p),
          setbackB: setback(f, b, q2),
        },
      );
    if (level > 0) {
      const back0 = between(p, center, 0.14),
        back1 = between(q2, center, 0.14);
      side(
        out,
        'cut',
        p,
        q2,
        height - 0.09,
        height - 0.09,
        height + 0.53,
        height + 0.53,
        center,
        worn,
      );
      side(
        out,
        'cut',
        back1,
        back0,
        height - 0.07,
        height - 0.07,
        height + 0.53,
        height + 0.53,
        p,
        beige,
      );
      up(
        out,
        'paving',
        P(p, height + 0.54),
        P(q2, height + 0.54),
        P(back1, height + 0.54),
        P(back0, height + 0.54),
        sand,
      );
    }
  }
  const ring = inset.map((p) => P(p, height));
  const [a, b, c] = ring;
  const normal = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  fan(out, 'paving', normal > 0 ? ring : ring.toReversed(), mix(sand, beige, 0.35));
}

function portal(out, f, s, level) {
  const { span, depth, base, spring, half, crown } = s;
  const center = s.center ?? span * 0.5,
    d = depth * 0.5;
  const lo = center - half,
    hi = center + half;
  fbox(out, 'wall', f, 0, lo, base, crown, -d, d, beige);
  fbox(out, 'wall', f, hi, span, base, crown, -d, d, mix(beige, brown, 0.21));
  const segments = [4, 8, 12, 16][level];
  const arch = roundArch(half, segments).map(([x, y]) => [center + x, spring + y * 0.81]);
  const rim = roundArch(half + 0.23, segments).map(([x, y]) => [center + x, spring + y * 0.81]);
  for (let i = 1; i < arch.length; i++) {
    const [a, y] = arch[i - 1],
      [b, z] = arch[i];
    quad4(out, 'wall', f.P(a, y, d), f.P(b, z, d), f.P(b, crown, d), f.P(a, crown, d), beige);
    quad4(out, 'wall', f.P(b, z, -d), f.P(a, y, -d), f.P(a, crown, -d), f.P(b, crown, -d), worn);
    quad4(
      out,
      'exposed',
      f.P(b, z, d),
      f.P(a, y, d),
      f.P(a, y, -d),
      f.P(b, z, -d),
      mix(worn, dark, 0.42 + q(i) * 0.32),
    );
    if (level > 0) {
      const section = [arch[i - 1], arch[i], rim[i], rim[i - 1]];
      quad4(
        out,
        'cut',
        ...section.map(([x, y]) => f.P(x, y, d + 0.04)),
        mix(sand, worn, 0.23 + 0.14 * q(i)),
      );
    }
  }
  quad4(
    out,
    'paving',
    f.P(lo, crown, d),
    f.P(hi, crown, d),
    f.P(hi, crown, -d),
    f.P(lo, crown, -d),
    sand,
  );
  if (level > 0) {
    for (const [u, v] of [
      [0.04, lo - 0.1],
      [hi + 0.1, span - 0.04],
    ]) {
      fbox(out, 'cut', f, u, v, crown - 0.31, crown - 0.14, d - 0.13, d + 0.21, sand, {
        bottom: true,
      });
      fbox(out, 'exposed', f, u, v, base, base + 0.43, d - 0.11, d + 0.1, worn);
    }
  }
}

function gatehouse(out, level) {
  const [x, z] = gate.center,
    [a, b] = gate.tangent;
  const span = 14.12,
    depth = 4.55;
  const c = [x - gate.forward[0] * depth * 0.51, z - gate.forward[1] * depth * 0.51];
  const f = wallFace(
    [c[0] - a * span * 0.5, c[1] - b * span * 0.5],
    [c[0] + a * span * 0.5, c[1] + b * span * 0.5],
  );
  const floor = ground(x, z) + 0.3;
  const crown = floor + 6.0;
  portal(
    out,
    f,
    { span, depth, base: floor - 0.64, spring: floor + 2.35, half: 1.62, crown },
    level,
  );
  if (level > 0) {
    for (const t of [0.52, span - 0.59]) {
      fbox(
        out,
        'wall',
        f,
        t - 0.41,
        t + 0.41,
        floor - 0.44,
        crown - 0.36,
        depth * 0.49,
        depth * 0.5 + 0.46,
        worn,
      );
    }
    const p = span * 0.5;
    const remnant = [
      [p - 4.6, 0.28],
      [p - 4.49, 0.91],
      [p - 3.28, 1.15],
      [p - 2.1, 1.43],
      [p - 0.5, 0.91],
      [p - 0.31, 0.31],
    ];
    const d0 = depth * 0.5 - 0.97,
      d1 = depth * 0.5 - 0.18;
    for (let i = 1; i < remnant.length; i++) {
      const [a, ah] = remnant[i - 1],
        [b, bh] = remnant[i];
      const c = mix(beige, warm, q(i) * 0.37);
      quad4(
        out,
        'wall',
        f.P(a, crown - 0.06, d1),
        f.P(b, crown - 0.06, d1),
        f.P(b, crown + bh, d1),
        f.P(a, crown + ah, d1),
        c,
      );
      quad4(
        out,
        'exposed',
        f.P(b, crown - 0.06, d0),
        f.P(a, crown - 0.06, d0),
        f.P(a, crown + ah, d0),
        f.P(b, crown + bh, d0),
        c,
      );
      quad4(
        out,
        'cut',
        f.P(a, crown + ah, d1),
        f.P(b, crown + bh, d1),
        f.P(b, crown + bh, d0),
        f.P(a, crown + ah, d0),
        mix(c, sand, 0.4),
      );
    }
    for (const [u, v, seed] of [
      [0, p - 1.85, 17],
      [p + 1.85, span, 64],
    ]) {
      const a = f.P(u, 0, d1),
        b = f.P(v, 0, d1);
      const pier = wallFace([a[0], a[2]], [b[0], b[2]]);
      faceCourses(out, pier, [floor - 0.31, crown - 0.31], depth * 0.5 - d1, level, seed);
    }
    fbox(
      out,
      'paving',
      f,
      p - 1.7,
      p + 1.7,
      floor - 0.21,
      floor + 0.012,
      -depth * 0.51,
      depth * 0.49,
      sand,
    );
  }
}

function lowWall(out, a, b, heights, width, level, seed) {
  const f = wallFace(a, b),
    d = width * 0.5;
  const n = level === 0 ? 1 : level === 1 ? 2 : 5;
  for (let i = 1; i <= n; i++) {
    const j = (i - 1) / n,
      k = i / n;
    const p = between(a, b, j),
      q2 = between(a, b, k);
    const ga = ground(...p),
      gb = ground(...q2);
    const h0 = ga + lerp(...heights, j) + (i === 1 ? 0 : (q(seed + i - 1) - 0.49) * 0.26);
    const h1 = gb + lerp(...heights, k) + (i === n ? 0 : (q(seed + i) - 0.49) * 0.26);
    const o0 = f.P(j * f.length, ga - 0.23, d),
      o1 = f.P(k * f.length, gb - 0.23, d);
    const v0 = f.P(j * f.length, h0, d),
      v1 = f.P(k * f.length, h1, d);
    const i0 = f.P(j * f.length, ga - 0.23, -d),
      i1 = f.P(k * f.length, gb - 0.23, -d);
    const u0 = f.P(j * f.length, h0, -d),
      u1 = f.P(k * f.length, h1, -d);
    const c = mix(brown, beige, 0.48 + q(i + seed) * 0.47);
    quad4(out, 'exposed', o0, o1, v1, v0, c);
    quad4(out, 'wall', i1, i0, u0, u1, c);
    up(out, 'cut', v0, v1, u1, u0, mix(sand, c, 0.46));
    if (i === 1) quad4(out, 'wall', i0, o0, v0, u0, c);
    if (i === n) quad4(out, 'wall', o1, i1, u1, v1, c);
  }
}

function innerRuins(out, level) {
  const traces2 = [
    ...traces.northRooms,
    ...traces.smallEasternRooms,
    traces.internalCrossing,
    ...(level === 0 ? traces.courtRooms.slice(0, 12) : traces.courtRooms),
  ];
  for (const [i, p] of traces2.entries()) {
    const pitch = level === 0 ? 2 : 1;
    for (let j = pitch; j < p.length; j += pitch) {
      const a = p[j - pitch],
        b = p[j],
        spacing = j % 3 === 0 ? 0.18 : 0.061;
      const k = between(a, b, spacing),
        end = between(a, b, 1 - spacing);
      const h =
        i >= 5
          ? [0.53 + q(i * 9 + j) * 1.66, 0.46 + q(i * 7 + j + 12) * 1.57]
          : [1.72 + q(i * 9 + j) * 1.73, 1.3 + q(i * 7 + j + 12) * 1.94];
      lowWall(out, k, end, h, level === 0 ? 0.78 : 1.02, level, i * 6 + j);
    }
  }
  if (level > 0) {
    for (const [a, b] of traces.stairLines) {
      const f = wallFace(a, b);
      const g = Math.min(ground(...a), ground(...b)) - 0.14;
      const count = level === 1 ? 4 : 8;
      for (let i = 0; i < count; i++)
        fbox(
          out,
          'paving',
          f,
          (f.length * i) / count,
          (f.length * (i + 1)) / count,
          g,
          g + 0.3 + (1.44 * (i + 1)) / count,
          -0.96,
          0.96,
          mix(worn, sand, 0.3 + q(i) * 0.32),
        );
    }
    // A few restored arches remain open above the internal approach, when its trace is available.
    const nodes = traces.eastGate;
    for (let i = 2; i <= 5 && i < nodes.length; i++) {
      const a = nodes[i - 1],
        b = nodes[i],
        f = wallFace(a, b);
      const base = ground(...between(a, b, 0.5)) - 0.33;
      const alongBridge =
        (gate.center[0] - a[0]) * f.normal[0] + (gate.center[1] - a[1]) * f.normal[1];
      const direction = gate.forward[0] * f.normal[0] + gate.forward[1] * f.normal[1];
      const aligned = gate.center.map((x, j) => x - (gate.forward[j] * alongBridge) / direction);
      const center =
        i === 2
          ? (aligned[0] - a[0]) * f.along[0] + (aligned[1] - a[1]) * f.along[1]
          : f.length * 0.5;
      const half = i === 2 ? 2.11 : Math.min(1.47, f.length * 0.22);
      portal(
        out,
        f,
        { span: f.length, center, depth: 1.06, base, spring: base + 2.61, half, crown: base + 4.7 },
        level,
      );
    }
  }
}

function build(out, level) {
  const { west, westWalk, north, northWalk, eastOuter, eastWalk, south, southWalk } = traces;
  rampart(out, west, westWalk, [5.99, 5.66], level, 11);
  rampart(out, north, northWalk, [6.46, 4.49], level, 23);
  rampart(out, eastOuter, eastWalk, [4.41, 1.05], level, 39);
  rampart(out, south, southWalk, [4.92, 2.89], level, 52);
  for (const [i, poly] of traces.bastions.entries()) bastion(out, poly, i, level);
  gatehouse(out, level);
  innerRuins(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
