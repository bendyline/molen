import {
  abox,
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.96 },
  soil: { slot: 'trim', graph: 'gravel', roughness: 0.99 },
};
const palette = Object.fromEntries(
  Object.entries({
    rubble: 'd6d0c8',
    ashlar: 'ccc4b7',
    brick: '9f8a7e',
    soil: 'a2967e',
    packed: 'ada28d',
    foundation: 'c0b8ad',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const { cavea, shell, auditoriumCutout } = fit;
const at = (radius, angle, y) => [
  cavea.centerX + radius * Math.cos(angle),
  y,
  radius * Math.sin(angle),
];
const mix = (a, b, t) => a + (b - a) * t;
const variance = (base, seed, magnitude = 0.19) => {
  const k = 1 + (((seed * 31 + 13) % 67) / 66 - 0.5) * magnitude;
  return base.map((c) => Math.min(1, c * k));
};

function curvedStone(
  out,
  slot,
  ra,
  rb,
  lo,
  hi,
  start,
  end,
  segments,
  tint,
  edgeNicks = 0,
  seed = 0,
) {
  for (let i = 0; i < segments; i++) {
    const a = mix(start, end, i / segments),
      b = mix(start, end, (i + 1) / segments);
    const ya = hi + edgeNicks * Math.sin((seed + i) * 1.78);
    const yb = hi + edgeNicks * Math.sin((seed + i + 1) * 1.78);
    const chippedA = edgeNicks * 1.45 * Math.sin((seed + i) * 0.93);
    const chippedB = edgeNicks * 1.45 * Math.sin((seed + i + 1) * 0.93);
    const i0 = at(ra, a, lo),
      i1 = at(ra, b, lo),
      o0 = at(rb, a, lo),
      o1 = at(rb, b, lo);
    const it0 = at(ra + chippedA, a, ya),
      it1 = at(ra + chippedB, b, yb),
      ot0 = at(rb, a, ya),
      ot1 = at(rb, b, yb);
    const tone = edgeNicks ? variance(tint, seed + i, 0.2) : tint;
    quad4(out, slot, o1, o0, ot0, ot1, tone);
    quad4(out, slot, i0, i1, it1, it0, tone);
    quad4(out, slot, ot0, it0, it1, ot1, tone);
    if (i === 0) quad4(out, slot, o0, i0, it0, ot0, tone);
    if (i === segments - 1) quad4(out, slot, i1, o1, ot1, it1, tone);
  }
}

function masonry(out, x0, x1, z0, z1, lo, hi, detail, seed) {
  const length = Math.max(x1 - x0, z1 - z0);
  const alongX = x1 - x0 > z1 - z0;
  if (detail === 0 || length < 1.1) {
    abox(out, 'rubble', [x0, lo, z0], [x1, hi, z1], variance(palette.rubble, seed));
    return;
  }
  const stride = [3.2, 2.55, 1.38, 0.88][detail];
  const sections = Math.ceil(length / stride);
  for (let i = 0; i < sections; i++) {
    const a = i / sections,
      b = (i + 1) / sections;
    const index = seed + i;
    const crown = hi + Math.sin(index * 2.13) * (0.12 + detail * 0.013);
    const from = alongX ? [mix(x0, x1, a), lo, z0] : [x0, lo, mix(z0, z1, a)];
    const to = alongX ? [mix(x0, x1, b), crown, z1] : [x1, crown, mix(z0, z1, b)];
    abox(out, 'rubble', from, to, variance(palette.rubble, index));
    if (detail > 1 && index % 5 < 2) {
      const stoneX = alongX ? mix(from[0], to[0], 0.39) : (x0 + x1) / 2;
      const stoneZ = alongX ? (z0 + z1) / 2 : mix(from[2], to[2], 0.47);
      const dx = alongX ? Math.min(0.38, (to[0] - from[0]) * 0.29) : (x1 - x0) * 0.32;
      const dz = alongX ? (z1 - z0) * 0.35 : Math.min(0.42, (to[2] - from[2]) * 0.32);
      const tint = variance(index % 4 === 0 ? palette.ashlar : palette.rubble, index, 0.23);
      const slot = index % 4 === 0 ? 'ashlar' : 'rubble';
      const base = [
        [stoneX - dx, crown - 0.045, stoneZ - dz * 0.82],
        [stoneX + dx * 0.81, crown - 0.045, stoneZ - dz],
        [stoneX + dx, crown - 0.045, stoneZ + dz * 0.72],
        [stoneX - dx * 0.86, crown - 0.045, stoneZ + dz],
      ];
      const top = base.map(([x, y, z], j) => [
        mix(stoneX, x, 0.73 + j * 0.04),
        y + 0.14 + ((index + j * 3) % 5) * 0.035,
        mix(stoneZ, z, 0.82),
      ]);
      for (let j = 0; j < 4; j++) {
        const next = (j + 1) % 4;
        quad4(out, slot, base[next], base[j], top[j], top[next], tint);
      }
      quad4(out, slot, top[3], top[2], top[1], top[0], tint);
    }
  }
}

function outerRuin(out, detail) {
  for (const [i, wall] of shell.survivingWalls.entries()) masonry(out, ...wall, detail, 21 + i * 7);
  if (detail === 0) return;
  for (const [i, [x, z, width, depth, height]] of shell.reuseBlocks.entries()) {
    const oldTop = 0.28 + 0.034 * x + (z < 0 ? 0.03 : 0.13);
    abox(
      out,
      'ashlar',
      [x - width / 2, oldTop - 0.24, z - depth / 2],
      [x + width / 2, oldTop + height, z + depth / 2],
      variance(palette.ashlar, 13 + i * 11),
    );
  }
}

function remainsOfStage(out, detail) {
  const { stage } = fit;
  abox(
    out,
    'soil',
    [stage.x0, -1.14, -stage.half],
    [stage.x1, stage.top, stage.half],
    palette.packed,
  );
  for (const [i, [a, b, rise]] of stage.wallSections.entries()) {
    masonry(out, stage.x0, stage.x0 + 0.94, a, b, -1.36, stage.top + rise, detail, 42 + i);
  }
  for (const [i, [a, b]] of stage.frontSections.entries()) {
    abox(
      out,
      'brick',
      [stage.x1 - 0.29, -1.1, a],
      [stage.x1 + 0.023, stage.top + 0.052, b],
      variance(palette.brick, 32 + i, 0.12),
    );
  }
  for (const side of [-6.8, 0, 6.6]) {
    for (const k of detail === 0 ? [2] : [0, 1, 2]) {
      const x = stage.x1 + (2 - k) * 0.28;
      const y = cavea.floor + (k + 1) * 0.215;
      abox(
        out,
        k < 1 ? 'rubble' : 'ashlar',
        [x - 0.13, -1.12, side - 0.58],
        [x + 0.17, y, side + 0.58],
        variance(palette.ashlar, 36 + k),
      );
    }
  }
}

function orchestra(out, detail) {
  const outline =
    detail === 0
      ? auditoriumCutout.filter((_, i) => i % 2 === 0 || i === auditoriumCutout.length - 1)
      : auditoriumCutout;
  extrude(out, 'rubble', outline, cavea.floor - 0.36, cavea.floor, palette.foundation, {
    top: false,
  });
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    tri(
      out,
      'soil',
      [cavea.centerX, cavea.floor, 0],
      [b[0], cavea.floor, b[1]],
      [a[0], cavea.floor, a[1]],
      variance(palette.soil, i, 0.08),
    );
    const top = (p) =>
      Math.max(cavea.floor + 0.026, fit.cutoutGrades[auditoriumCutout.indexOf(p)] + 0.014);
    const ya = top(a),
      yb = top(b);
    if (ya <= cavea.floor + 0.024 && yb <= cavea.floor + 0.024) continue;
    quad4(
      out,
      'rubble',
      [a[0], cavea.floor - 0.025, a[1]],
      [b[0], cavea.floor - 0.025, b[1]],
      [b[0], yb, b[1]],
      [a[0], ya, a[1]],
      palette.foundation,
    );
  }
  const first = 5.28,
    last = 5.66;
  for (const [i, [start, end]] of [
    [-1.52, -1.11],
    [-1.03, -0.49],
    [-0.3, 0.31],
    [0.43, 1.04],
    [1.21, 1.5],
  ].entries()) {
    curvedStone(
      out,
      'ashlar',
      first,
      last,
      cavea.floor - 0.032,
      cavea.floor + 0.2,
      start,
      end,
      2 + detail,
      palette.ashlar,
      detail * 0.012,
      i * 3,
    );
  }
  if (detail < 2) return;
  // Fine loose gravel and traces of vegetation cover the documented buried mosaic.
  for (let i = 0; i < 38; i++) {
    const angle = -1.52 + (((i * 27) % 39) / 39) * 3.03;
    const r = (((i * 613) % 1201) / 1201) * 4.84 + 0.19;
    const [x, , z] = at(r, angle, cavea.floor);
    const d = 0.061 + (i % 7) * 0.025;
    tri(
      out,
      'soil',
      [x - d, cavea.floor + 0.008, z - d * 0.7],
      [x, cavea.floor + 0.008, z + d],
      [x + d, cavea.floor + 0.008, z - d],
      variance(palette.soil, i, 0.085),
    );
  }
}

function seating(out, detail) {
  const stride = detail === 0 ? 2 : 1;
  for (const [row, y] of cavea.rowTops.entries()) {
    if (row % stride !== 0) continue;
    const inner = cavea.firstRow + row * cavea.tread;
    const width = Math.min(stride, cavea.rowTops.length - row) * cavea.tread;
    const outer = inner + width + 0.007;
    const angleStart = Math.asin(0.55 / inner);
    const angleStop = Math.asin(Math.min(0.9998, cavea.halfWidth / outer));
    const count = [3, 8, 14, 22][detail];
    const nick = detail > 1 ? 0.015 + row * 0.004 : 0;
    const lower = row === 0 ? cavea.floor - 0.055 : cavea.rowTops[row - stride] - 0.078;
    for (const s of [-1, 1]) {
      const a = s < 0 ? -angleStop : angleStart,
        b = s < 0 ? -angleStart : angleStop;
      curvedStone(
        out,
        'rubble',
        inner,
        outer,
        lower,
        y,
        a,
        b,
        count,
        palette.rubble,
        nick,
        row * 9 + (s + 1) * 7,
      );
      if (detail < 2) continue;
      for (const [i, t] of [0.15, 0.45, 0.64, 0.88].entries()) {
        if ((i + row + s + 1) % 3 === 0) continue;
        const start = mix(a, b, t);
        curvedStone(
          out,
          'brick',
          inner - 0.018,
          inner + 0.047,
          lower + 0.041,
          Math.min(y - 0.047, lower + 0.14),
          start,
          Math.min(b, start + 0.065 + (i % 2) * 0.05),
          2,
          palette.brick,
          nick * 0.16,
          row * 31 + i,
        );
      }
    }
    const topHalf = (lower + y) / 2;
    const x = cavea.centerX + inner;
    if (detail > 0)
      abox(
        out,
        'ashlar',
        [x, lower, -0.55],
        [x + width * 0.52, topHalf, 0.55],
        variance(palette.foundation, row),
      );
    const begin = x + (detail > 0 ? width * 0.52 : 0);
    abox(
      out,
      'rubble',
      [begin, lower, -0.55],
      [x + width + 0.014, y, 0.55],
      variance(palette.rubble, row + 7),
    );
  }
  // Short curved backing only where the low corridor wall survives beyond the worn rows.
  for (const [i, [a, b, y]] of [
    [-1.21, -0.63, 1.53],
    [-0.56, -0.2, 1.63],
    [0.23, 0.48, 1.44],
    [0.55, 1.18, 1.43],
  ].entries()) {
    const r = cavea.firstRow + cavea.tread * cavea.rowTops.length + 0.2;
    const adjusted = Math.asin(cavea.halfWidth / (r + 0.69));
    curvedStone(
      out,
      'rubble',
      r,
      r + 0.69,
      -0.35,
      y,
      Math.max(-adjusted, a),
      Math.min(adjusted, b),
      detail + 2,
      palette.rubble,
      detail * 0.018,
      i * 24,
    );
  }
}

function hall(out, detail) {
  for (const [i, [z, begin, stop, top]] of fit.eastPartitions.entries()) {
    const width = i % 2 === 0 ? 0.61 : 0.86;
    masonry(out, begin, stop, z - width / 2, z + width / 2, -0.42, top, detail, 53 + i * 8);
  }
  for (const [i, [x, z, w, d, y]] of fit.fragments.entries()) {
    if (detail === 0 || (detail === 1 && i % 3 !== 0)) continue;
    abox(
      out,
      i % 3 === 0 ? 'ashlar' : 'rubble',
      [x - w / 2, y - 0.13, z - d / 2],
      [x + w / 2, y + 0.16 + (i % 4) * 0.068, z + d / 2],
      variance(palette.ashlar, 6 + i, 0.27),
    );
  }
}

function build(out, detail) {
  remainsOfStage(out, detail);
  orchestra(out, detail);
  seating(out, detail);
  hall(out, detail);
  outerRuin(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
