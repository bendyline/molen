import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  weathered: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dressings: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  mortar: { slot: 'trim', graph: 'plaster_lime', roughness: 0.98 },
  boards: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'stone_sandstone_raw', roughness: 0.97 },
  fittings: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
};

const { axis, front, shape } = site;
const TAU = Math.PI * 2;
const pale = rgb('cfbba0');
const buff = rgb('b29d84');
const oldStone = rgb('a3927c');
const chalk = rgb('d1c3a8');
const brown = rgb('84735c');
const dark = rgb('4e4b43');
const tint = (color, s) => color.map((c) => Math.min(1, Math.max(0, c + s)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (points) => outwardRing(points.map(X));
const slab = (out, material, points, low, high, color, extra) =>
  extrude(out, material, ring(points), low, high, color, extra);
const face = (out, material, F, a, b, low, high, d, color) => {
  if (b - a > 0.00001 && high - low > 0.00001)
    quad4(out, material, F.P(a, low, d), F.P(b, low, d), F.P(b, high, d), F.P(a, high, d), color);
};

function stoneWall(out, tier) {
  const {
    wing: { outline, base, roof },
  } = shape;
  const map = ring(outline);
  for (const [index, p] of map.entries()) {
    const F = wallFace(p, map[(index + 1) % map.length]);
    const facing = F.normal.reduce((sum, n, i) => sum + n * axis[i], 0);
    const court = facing > 0.99 && F.length > 20;
    const shore = facing < -0.99 && F.length > 20;
    const openings = court
      ? [0.24, 0.49, 0.78].map((at, i) => ({
          at,
          w: i === 0 ? 1.05 : 0.78,
          low: i === 0 ? 0.43 : 0.16,
          high: 2.54,
          depth: 0.41,
          door: true,
        }))
      : shore
        ? [0.17, 0.31, 0.47, 0.64, 0.81].map((at, i) => ({
            at,
            w: i % 2 === 0 ? 0.55 : 0.4,
            low: 4.26 + (i % 2) * 0.2,
            high: 5.02,
            depth: 0.43,
          }))
        : [];
    const wallPaint = tint(pale, (index - 1.5) * 0.012);
    const wallSpan = (a, b) => {
      face(out, 'weathered', F, a, b, base, 0.76, 0, oldStone);
      face(out, 'rubble', F, a, b, 0.76, roof, 0, wallPaint);
    };
    let painted = 0;
    for (const { at, w, low, high, depth, door } of openings) {
      const c = F.length * at,
        a = c - w / 2,
        b = c + w / 2;
      wallSpan(painted, a);
      if (low > 0.76) {
        face(out, 'weathered', F, a, b, base, 0.76, 0, oldStone);
        face(out, 'rubble', F, a, b, 0.76, low, 0, wallPaint);
      } else face(out, 'weathered', F, a, b, base, low, 0, oldStone);
      face(out, 'rubble', F, a, b, high, roof, 0, wallPaint);
      const J = (u, y, d) => F.P(u, y, d);
      quad4(
        out,
        'dressings',
        J(a, high, -depth),
        J(a, high, 0),
        J(a, low, 0),
        J(a, low, -depth),
        buff,
      );
      quad4(
        out,
        'dressings',
        J(b, high, 0),
        J(b, high, -depth),
        J(b, low, -depth),
        J(b, low, 0),
        oldStone,
      );
      quad4(
        out,
        'dressings',
        J(a, low, 0),
        J(b, low, 0),
        J(b, low, -depth),
        J(a, low, -depth),
        chalk,
      );
      quad4(
        out,
        'dressings',
        J(a, high, -depth),
        J(b, high, -depth),
        J(b, high, 0),
        J(a, high, 0),
        oldStone,
      );
      face(out, door ? 'boards' : 'fittings', F, a, b, low, high, -depth, door ? brown : dark);
      if (tier > 0) {
        fbox(out, 'dressings', F, a - 0.1, b + 0.1, high, high + 0.132, -0.035, 0.028, buff);
        if (door) {
          fbox(
            out,
            'dressings',
            F,
            a - 0.034,
            b + 0.041,
            low - 0.096,
            low + 0.014,
            -0.34,
            0.096,
            chalk,
          );
          for (let j = 1; j < 5; j++) {
            const u = a + (w * j) / 5;
            face(
              out,
              'boards',
              F,
              u - 0.011,
              u + 0.012,
              low + 0.033,
              high - 0.051,
              -depth + 0.004,
              tint(brown, -0.11),
            );
          }
          for (const y of [low + 0.4, high - 0.43])
            fbox(
              out,
              'boards',
              F,
              a + 0.04,
              b - 0.04,
              y,
              y + 0.079,
              -depth,
              -depth + 0.028,
              tint(brown, -0.083),
            );
        }
      }
      painted = b;
    }
    wallSpan(painted, F.length);
    fbox(
      out,
      'dressings',
      F,
      0.003,
      F.length - 0.003,
      roof - 0.089,
      roof + 0.018,
      -0.06,
      0.016,
      buff,
    );
    if (tier > 1) {
      for (let k = 0; k < Math.floor(F.length / 0.57); k++) {
        const center = (k + 0.43) * 0.57;
        const height = 0.52 + ((k * 17 + index * 7) % 11) * 0.251;
        if (
          openings.some(
            (o) =>
              Math.abs(center - o.at * F.length) < o.w * 0.5 + 0.19 &&
              height > o.low - 0.15 &&
              height < o.high + 0.15,
          )
        )
          continue;
        const radius = 0.096 + ((k * 5) % 8) * 0.012,
          edge = 0.005 + ((k * 9) % 4) * 0.002;
        fan(
          out,
          'rubble',
          [
            [center - radius, height],
            [center - radius * 0.46, height - 0.07],
            [center + radius * 0.68, height - 0.066],
            [center + radius, height + 0.016],
            [center + 0.022, height + 0.062],
          ].map(([u, y]) => F.P(u, y, edge)),
          tint(buff, (((k * 13) % 9) - 4) * 0.019),
        );
      }
    }
  }
  slab(out, 'rubble', outline, roof - 0.146, roof - 0.037, pale, {
    topSlot: 'roof',
    topColor: tint(chalk, -0.045),
  });
}

function roundTower(out, tier) {
  const { tower: t } = shape;
  const n = [14, 30, 54, 74][tier];
  const windows = t.windows.map(([center, width, lo, hi]) => ({
    a: center - width / 2,
    b: center + width / 2,
    lo,
    hi,
  }));
  const angles = Array.from({ length: n + 1 }, (_, i) => (i * TAU) / n).filter((a) =>
    windows.every((w) => a <= w.a - 0.06 || a >= w.b + 0.06),
  );
  angles.push(...windows.flatMap((w) => [w.a, w.b]));
  angles.sort((a, b) => a - b);
  const baseR = t.radius,
    shoulder = t.base + 0.77;
  const outerR = (y) => baseR - (Math.max(0, y - shoulder) / (t.crown - shoulder)) * 0.54;
  const p = (a, y, r = outerR(y)) =>
    P(t.center[0] + r * Math.cos(a), y, t.center[1] + r * Math.sin(a));
  const join = (a, b, lo, hi, band, color, inset = 0) =>
    quad4(
      out,
      band,
      p(b, lo, outerR(lo) - inset),
      p(a, lo, outerR(lo) - inset),
      p(a, hi, outerR(hi) - inset),
      p(b, hi, outerR(hi) - inset),
      color,
    );
  for (const [i, a] of angles.slice(0, -1).entries()) {
    const b = angles[i + 1];
    const w = windows.find((w) => Math.abs(a - w.a) < 0.00001 && Math.abs(b - w.b) < 0.00001);
    const grain = (((i * 11) % 13) - 6) * 0.006;
    join(a, b, t.base - 0.53, shoulder, 'weathered', tint(oldStone, grain));
    if (w) {
      const { lo, hi } = w,
        r = 0.68;
      join(a, b, shoulder, lo, 'rubble', tint(pale, grain));
      join(a, b, hi, t.crown - 0.13, 'rubble', tint(pale, grain));
      join(a, b, lo, hi, 'fittings', dark, r);
      quad4(
        out,
        'dressings',
        p(a, hi),
        p(a, hi, outerR(hi) - r),
        p(a, lo, outerR(lo) - r),
        p(a, lo),
        buff,
      );
      quad4(
        out,
        'dressings',
        p(b, hi, outerR(hi) - r),
        p(b, hi),
        p(b, lo),
        p(b, lo, outerR(lo) - r),
        oldStone,
      );
      quad4(
        out,
        'dressings',
        p(b, lo),
        p(a, lo),
        p(a, lo, outerR(lo) - r),
        p(b, lo, outerR(lo) - r),
        chalk,
      );
      quad4(
        out,
        'dressings',
        p(b, hi, outerR(hi) - r),
        p(a, hi, outerR(hi) - r),
        p(a, hi),
        p(b, hi),
        oldStone,
      );
    } else {
      join(a, b, shoulder, t.crown - 0.13, 'rubble', tint(pale, grain));
      if (tier > 1) {
        for (let row = 0; row < 10; row++) {
          const y = shoulder + 0.35 + row * 0.56 + ((i * 7 + row * 3) % 7) * 0.052;
          join(
            a + (b - a) * 0.18,
            b - (b - a) * 0.19,
            y,
            y + 0.045 + ((i + row) % 5) * 0.012,
            'rubble',
            tint(pale, (((row * 13 + i * 3) % 9) - 5) * 0.012),
            -0.014,
          );
        }
      }
    }
    join(a, b, t.crown - 0.13, t.crown, 'dressings', tint(chalk, grain));
    const r = outerR(t.crown),
      rim = r - 0.48;
    quad4(
      out,
      'dressings',
      p(b, t.crown, r),
      p(a, t.crown, r),
      p(a, t.crown, rim),
      p(b, t.crown, rim),
      chalk,
    );
    quad4(
      out,
      'rubble',
      p(a, t.cover, rim),
      p(b, t.cover, rim),
      p(b, t.crown, rim),
      p(a, t.crown, rim),
      oldStone,
    );
  }
  const crown = angles
    .slice(0, -1)
    .map((a) => [
      t.center[0] + (outerR(t.crown) - 0.46) * Math.cos(a),
      t.center[1] + (outerR(t.crown) - 0.46) * Math.sin(a),
    ]);
  slab(out, 'weathered', crown, t.cover - 0.17, t.cover, chalk, {
    topSlot: 'roof',
    topColor: rgb('77726b'),
  });
  if (tier > 1) {
    const [u, v] = t.center,
      mid = t.cover + 0.09,
      pole = t.crown + 2.95;
    slab(
      out,
      'dressings',
      [
        [u - 0.29, v - 0.25],
        [u + 0.29, v - 0.25],
        [u + 0.29, v + 0.25],
        [u - 0.29, v + 0.25],
      ],
      t.cover,
      mid,
      chalk,
    );
    slab(
      out,
      'fittings',
      [
        [u - 0.019, v - 0.019],
        [u + 0.019, v - 0.019],
        [u + 0.019, v + 0.019],
        [u - 0.019, v + 0.019],
      ],
      mid,
      pole,
      rgb('a9aa9d'),
    );
    for (let j = 0; j < 10; j++) {
      const a = pole - 0.19 - j * 0.065,
        b = a - 0.065,
        za = v + 0.13 + (j % 2) * 0.07,
        zb = v + 0.13 + ((j + 1) % 2) * 0.07;
      const p = [P(u, a, v + 0.022), P(u, b, v + 0.022), P(u - 0.084, b, zb), P(u - 0.084, a, za)];
      const q = [p[3], p[2], P(u - 0.31, b, v + 0.87), P(u - 0.31, a, v + 0.87)];
      quad4(out, 'fittings', ...p, rgb('efecdf'));
      quad4(out, 'fittings', ...p.toReversed(), rgb('efecdf'));
      quad4(out, 'fittings', ...q, rgb('b53339'));
      quad4(out, 'fittings', ...q.toReversed(), rgb('b53339'));
    }
  }
}

function seawardSteps(out, tier) {
  const { stair: s } = shape;
  const n = 11,
    d = (s.to - s.from) / n;
  const rail = (u, y, v) => P(u, y, v);
  const inset = (u, v) => v + (u - s.from) * s.slope;
  for (let i = 0; i < n; i++) {
    const a = s.from + d * i,
      b = a + d,
      y = s.base + 0.194 * (i + 1);
    const footprint = [
      [a, inset(a, s.near)],
      [b, inset(b, s.near)],
      [b, inset(b, s.far)],
      [a, inset(a, s.far)],
    ];
    slab(out, 'weathered', footprint, s.base - 0.44, y, tint(oldStone, ((i % 5) - 2) * 0.014), {
      topSlot: 'dressings',
      topColor: chalk,
    });
    if (tier > 1)
      quad4(
        out,
        'mortar',
        rail(a + 0.012, y + 0.002, inset(a, s.near) + 0.055),
        rail(a + 0.012, y + 0.002, inset(a, s.far) - 0.055),
        rail(a + 0.064, y + 0.002, inset(a, s.far) - 0.07),
        rail(a + 0.064, y + 0.002, inset(a, s.near) + 0.07),
        pale,
      );
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  stoneWall(out, tier);
  roundTower(out, tier);
  seawardSteps(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
