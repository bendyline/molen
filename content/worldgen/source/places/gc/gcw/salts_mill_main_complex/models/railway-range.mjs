import {
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  sash: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64 },
};
export const shade = {
  wall: rgb('b7a589'),
  darkStone: rgb('a19785'),
  trim: rgb('ccb99a'),
  shadow: rgb('858076'),
  slate: rgb('58595c'),
  glass: rgb('52636d'),
  sash: rgb('bcb5a2'),
};
const { across, toward } = plan;
export const point = ([u, v]) => [u * across[0] + v * toward[0], u * across[1] + v * toward[1]];
const railSide = plan.outlineUv.slice(0, 13).toReversed();
const x0 = railSide[0][0],
  x1 = railSide.at(-1)[0],
  pitch = (x1 - x0) / 60;
const courses = [
  { sill: 0.98, height: 4.37, head: 0.78, width: 1.56 },
  { sill: 6.26, height: 3.62, head: 0.24, width: 1.49 },
  { sill: 11.28, height: 3.59, head: 0.22, width: 1.48 },
  { sill: 16.41, height: 3.59, head: 0.16, width: 1.43 },
];

function panel(out, F, a, b, lo, hi, depth = 0) {
  if (b - a <= 0.001 || hi - lo <= 0.001) return;
  quad4(
    out,
    'wall',
    F.P(a, lo, depth),
    F.P(b, lo, depth),
    F.P(b, hi, depth),
    F.P(a, hi, depth),
    shade.wall,
  );
}

function heads({ center, width, sill, height, head }, steps) {
  const spring = sill + height - head,
    l = center - width / 2,
    r = center + width / 2;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const fraction = i / steps,
      x = 2 * fraction - 1;
    return [l + (r - l) * fraction, spring + head * Math.sqrt(Math.max(0, 1 - x * x))];
  });
}

export function buildBays(
  out,
  F,
  centers,
  lod,
  { base = -2.1, eave = 21.64, rows = courses, sparse = false, divided = false } = {},
) {
  if (lod < 2) {
    panel(out, F, 0, F.length, base, eave);
    for (const row of rows) {
      const bays = row.centers ?? centers;
      for (const [j, center] of bays.entries()) {
        if (lod === 0 && (sparse || j % 2 !== 0)) continue;
        const l = center - row.width / 2,
          r = center + row.width / 2,
          y = row.sill,
          t = y + row.height;
        quad4(
          out,
          'window',
          F.P(l, y, 0.011),
          F.P(r, y, 0.011),
          F.P(r, t, 0.011),
          F.P(l, t, 0.011),
          shade.glass,
        );
      }
    }
    return;
  }
  let previous = base;
  for (const row of rows) {
    const { sill: y, width, height } = row,
      top = y + height + 0.055;
    panel(out, F, 0, F.length, previous, y);
    let right = 0;
    for (const center of row.centers ?? centers) {
      const a = center - width / 2,
        b = center + width / 2;
      const profile = heads({ ...row, center }, lod === 2 ? 3 : 6);
      const hole = [[a, y], [b, y], ...profile.toReversed()];
      panel(out, F, right, a, y, top);
      for (let h = 0; h + 1 < profile.length; h++) {
        const [l, u] = profile[h],
          [r, v] = profile[h + 1];
        quad4(out, 'wall', F.P(l, u), F.P(r, v), F.P(r, top), F.P(l, top), shade.wall);
      }
      if (lod === 3)
        for (let h = 0; h < hole.length; h++) {
          const [l, u] = hole[h],
            [r, v] = hole[(h + 1) % hole.length];
          quad4(
            out,
            'ashlar',
            F.P(l, u),
            F.P(r, v),
            F.P(r, v, -0.25),
            F.P(l, u, -0.25),
            shade.shadow,
          );
        }
      fan(
        out,
        'window',
        hole.map(([x, z]) => F.P(x, z, lod === 3 ? -0.25 : -0.014)),
        shade.glass,
      );
      const mid = sillForSash(row);
      const depth = lod === 3 ? -0.235 : -0.006;
      quad4(
        out,
        'sash',
        F.P(center - 0.035, y + 0.07, depth),
        F.P(center + 0.035, y + 0.07, depth),
        F.P(center + 0.035, mid, depth),
        F.P(center - 0.035, mid, depth),
        shade.sash,
      );
      if (lod === 3) {
        const upper = y + height - row.head - 0.1;
        if (divided)
          quad4(
            out,
            'sash',
            F.P(center - 0.027, mid, -0.231),
            F.P(center + 0.027, mid, -0.231),
            F.P(center + 0.027, upper, -0.231),
            F.P(center - 0.027, upper, -0.231),
            shade.sash,
          );
        for (const crossbar of divided ? [y + height * 0.28, mid, y + height * 0.79] : [mid])
          quad4(
            out,
            'sash',
            F.P(a + 0.085, crossbar - 0.026, -0.229),
            F.P(b - 0.085, crossbar - 0.026, -0.229),
            F.P(b - 0.085, crossbar + 0.026, -0.229),
            F.P(a + 0.085, crossbar + 0.026, -0.229),
            shade.sash,
          );
      }
      right = b;
    }
    panel(out, F, right, F.length, y, top);
    previous = top;
  }
  panel(out, F, 0, F.length, previous, eave);
}

const sillForSash = (row) => row.sill + row.height * 0.61;
export function railwayFront(out, lod) {
  for (let i = 0; i < railSide.length - 1; i++) {
    const a = railSide[i],
      b = railSide[i + 1],
      F = wallFace(point(a), point(b));
    const span = b[0] - a[0];
    const centers =
      span > 0.5
        ? Array.from({ length: 60 }, (_, j) => x0 + (j + 0.5) * pitch)
            .filter((x) => x > a[0] + 0.84 && x < b[0] - 0.84)
            .map((x) => ((x - a[0]) / span) * F.length)
        : [];
    const isProjecting = plan.railwayElevation.towerSpans.some(
      ([l, r]) => a[0] >= l - 0.08 && b[0] <= r + 0.08 && span > 1,
    );
    const bays =
      isProjecting && span > 2.25
        ? [
            {
              ...courses[0],
              width: Math.min(2.84, F.length * 0.71),
              head: 1.09,
              centers: [F.length * 0.5],
            },
            ...courses.slice(1, -1),
            { ...courses.at(-1), head: 0.7 },
          ]
        : courses;
    buildBays(out, F, centers, lod, { rows: bays, divided: true });
    for (const { sill } of courses) {
      if (lod === 0) continue;
      if (lod === 1)
        quad4(
          out,
          'ashlar',
          F.P(0, sill - 0.15, 0.013),
          F.P(F.length, sill - 0.15, 0.013),
          F.P(F.length, sill - 0.026, 0.013),
          F.P(0, sill - 0.026, 0.013),
          shade.trim,
        );
      else fbox(out, 'ashlar', F, 0, F.length, sill - 0.16, sill - 0.026, 0, 0.15, shade.trim);
    }
    if (lod < 2)
      quad4(
        out,
        'ashlar',
        F.P(0, 21.36, 0.016),
        F.P(F.length, 21.36, 0.016),
        F.P(F.length, 22.02, 0.016),
        F.P(0, 22.02, 0.016),
        shade.trim,
      );
    else {
      fbox(out, 'ashlar', F, 0, F.length, 21.36, 21.65, 0.002, 0.26, shade.trim);
      fbox(out, 'ashlar', F, 0, F.length, 21.65, 22.02, 0.001, 0.48, shade.trim);
    }
    if (lod > 1 && span > 1)
      for (let u = 0.7; u < F.length - 0.3; u += lod === 2 ? 2.8 : 1.35)
        fbox(out, 'ashlar', F, u - 0.115, u + 0.115, 21.08, 21.43, 0.04, 0.32, shade.darkStone);
    if (isProjecting && lod > 1) {
      for (const end of [0.18, F.length - 0.18]) {
        fbox(out, 'ashlar', F, end - 0.15, end + 0.15, 0.04, 21.36, 0.004, 0.094, shade.trim);
        if (lod === 3)
          for (let y = 0.24, j = 0; y < 20.89; y += 0.42, j++) {
            const reach = j % 2 === 0 ? 0.24 : 0.37;
            fbox(
              out,
              'ashlar',
              F,
              Math.max(0.012, end - reach),
              Math.min(F.length - 0.012, end + reach),
              y,
              y + 0.36,
              0.084,
              0.156,
              shade.darkStone,
            );
          }
      }
    }
  }
}
