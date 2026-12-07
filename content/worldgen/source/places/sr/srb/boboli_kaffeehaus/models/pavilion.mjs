import {
  arch,
  areaSign,
  at,
  cap,
  closed,
  edge,
  face,
  opening,
  pairs,
  palette,
  panel,
  ring,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stucco: surface('wall', 'plaster_lime'),
  limestone: surface('trim', 'stone_limestone_raw'),
  copper: surface('roof', 'metal_copper', 0.76, 0.08),
  iron: surface('trim', 'metal_painted'),
  shade: surface('trim', 'wood_plain'),
};

const colors = palette({
  stucco: '8eab85',
  lime: 'c4bd9b',
  stone: 'ada58b',
  atrium: '849b7e',
  copper: '80ac9d',
  seam: '567e70',
  ridge: 'a28e61',
  rail: '353c35',
  glass: '53655a',
  shutter: '4d695d',
  louvre: '657a68',
});
const { local: footprint, footingHeights } = site;
const sign = areaSign(footprint);
const faces = (outline) => {
  const order = areaSign(outline);
  return pairs(closed(outline)).map(([a, b]) => edge(a, b, order));
};
const scale = (outline, amount) => outline.map(([x, z]) => [x * amount, z * amount]);
const circle = (r, count, rotation = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count + rotation;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
const cornerGrade = new Map(footprint.map((p, i) => [p, footingHeights[i]]));
const raised = (p) => cornerGrade.get(p) + 0.19;

function foundations(out) {
  for (const [i, [a, b]] of pairs(closed(footprint)).entries()) {
    const wall = edge(a, b, sign);
    face(
      out,
      'limestone',
      [
        at(a, footingHeights[i] - 0.6),
        at(b, cornerGrade.get(b) - 0.6),
        at(b, raised(b)),
        at(a, raised(a)),
      ],
      wall.normal,
      colors.stone,
    );
  }
  shell(out, footprint, raised, 5.13, { wall: 'stucco', color: colors.stucco });
}

function fascia(out, outline, low, upper) {
  shell(out, scale(outline, 1.018), () => low, upper - 0.095, {
    wall: 'limestone',
    color: colors.stone,
  });
  shell(out, scale(outline, 1.035), () => upper - 0.095, upper, {
    wall: 'limestone',
    color: colors.lime,
  });
}

function rail(out, outline, y, h, tier) {
  for (const [span, [a, b]] of pairs(closed(outline)).entries()) {
    beam(out, 'iron', at(a, y + h), at(b, y + h), 0.044, 0.043, colors.rail);
    if (tier > 1)
      beam(out, 'iron', at(a, y + 0.075), at(b, y + 0.075), 0.029, 0.028, colors.rail);
    const posts =
      tier === 0
        ? span % 2 === 0
          ? 1
          : 0
        : Math.ceil(
            Math.hypot(b[0] - a[0], b[1] - a[1]) /
              (tier === 1 ? 0.68 : tier === 2 ? 0.36 : 0.2),
          );
    for (let i = 0; i < posts; i++) {
      const t = i / posts;
      const p = a.map((axis, k) => axis + (b[k] - axis) * t);
      const size = i === 0 ? 0.044 : 0.024;
      beam(out, 'iron', at(p, y + 0.02), at(p, y + h), size, size, colors.rail);
    }
  }
}

function shutter(out, w, low, high, width, tier, pediment = false) {
  const c = w.length / 2;
  opening(
    out,
    w,
    c - width / 2,
    c + width / 2,
    low,
    high,
    'limestone',
    colors.shutter,
    'shade',
    colors.lime,
    tier,
    0.022,
  );
  if (tier > 1)
    for (let i = 1; i <= 7; i++) {
      const y = low + ((high - low) * i) / 8;
      panel(
        out,
        'shade',
        w,
        c - width / 2 + 0.025,
        c + width / 2 - 0.025,
        y,
        y + 0.021,
        0.043,
        colors.louvre,
      );
    }
  if (pediment && tier > 0)
    arch(
      out,
      w,
      c,
      high + 0.012,
      high + 0.09,
      width * 0.57,
      0.19,
      0.083,
      tier,
      { inner: colors.stone, trim: colors.lime, width: 0.078 },
      { inner: 'limestone', trim: 'limestone' },
    );
}

function lowerDetails(out, tier) {
  for (const [i, w] of faces(footprint).entries()) {
    const a = footingHeights[i],
      b = footingHeights[(i + 1) % footingHeights.length],
      spot = (a + b) / 2;
    if (tier > 0) {
      face(
        out,
        'limestone',
        [
          w.p(0.036, a + 0.17, 0.012),
          w.p(0.175, a + 0.17, 0.012),
          w.p(0.175, 4.98, 0.012),
          w.p(0.036, 4.98, 0.012),
        ],
        w.normal,
        colors.lime,
      );
      if (w.length > 1.18)
        panel(out, 'limestone', w, 0.172, w.length - 0.08, 4.82, 4.97, 0.014, colors.lime);
    }
    if ([3, 9, 10].includes(i))
      shutter(out, w, spot + 0.18, spot + 1.97, Math.min(0.85, w.length * 0.59), tier, i === 3);
    if ([2, 5, 9, 10].includes(i) && w.length > 1.32) {
      opening(
        out,
        w,
        w.length * 0.29,
        w.length * 0.71,
        3.21,
        4.32,
        'limestone',
        colors.glass,
        'shade',
        colors.lime,
        tier,
        0.018,
      );
      if (tier > 1)
        panel(
          out,
          'shade',
          w,
          w.length * 0.29,
          w.length * 0.71,
          3.73,
          3.765,
          0.057,
          colors.rail,
        );
    }
  }
}

function upper(out, tier) {
  const deck = scale(footprint, 0.76);
  const landing = scale(footprint, 0.68);
  shell(out, landing, () => 5.13, 6.77, {
    wall: 'stucco',
    color: colors.atrium,
  });
  if (tier > 0) {
    for (const [i, wall] of faces(landing).entries()) {
      if (![2, 3, 9, 10].includes(i)) continue;
      shutter(out, wall, 5.3, 6.46, Math.min(0.65, wall.length * 0.58), tier);
    }
  }
  fascia(out, deck, 6.76, 6.98);
  rail(out, scale(deck, 1.016), 6.98, 0.7, tier);
  const drum = circle(1.85, 10, Math.PI / 10);
  shell(out, drum, () => 6.98, 8.93, { wall: 'stucco', color: colors.atrium });
  for (const w of faces(drum)) {
    arch(
      out,
      w,
      w.length / 2,
      7.1,
      8.48,
      w.length * 0.35,
      0.36,
      0.018,
      tier,
      { inner: colors.glass, trim: colors.lime, width: 0.072 },
      { inner: 'shade', trim: 'limestone' },
    );
    if (tier > 1) {
      panel(out, 'iron', w, w.length * 0.482, w.length * 0.518, 7.14, 8.55, 0.09, colors.rail);
      panel(out, 'iron', w, w.length * 0.178, w.length * 0.822, 8.02, 8.05, 0.085, colors.rail);
    }
  }
}

const roof = [
  [8.89, 1.88],
  [9.12, 1.92],
  [9.42, 1.8],
  [9.68, 1.59],
  [9.92, 1.26],
  [10.06, 0.82],
  [10.17, 0.44],
  [10.35, 0.22],
  [10.48, 0.14],
];
function crown(out, tier) {
  const profile = tier === 0 ? [roof[0], roof[2], roof[4], roof[6], roof[8]] : roof;
  ring(out, 'copper', [0, 0], profile, [10, 20, 30, 40][tier], colors.copper);
  cap(out, 'copper', circle(0.14, 10), 10.48, colors.copper);
  if (tier > 0)
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10;
      const path = roof
        .slice(2)
        .map(([y, r]) => [
          (r + 0.019) * Math.cos(angle),
          y + 0.024,
          (r + 0.019) * Math.sin(angle),
        ]);
      beamPath(out, 'copper', path, 0.034, 0.027, i % 3 === 0 ? colors.ridge : colors.seam);
    }
  ring(
    out,
    'copper',
    [0, 0],
    [
      [10.47, 0.18],
      [10.53, 0.18],
      [10.63, 0.08],
      [10.72, 0.034],
    ],
    tier === 0 ? 5 : 10,
    colors.seam,
  );
  beam(out, 'iron', [0, 10.69, 0], [0, 11.17, 0], 0.024, 0.024, colors.rail);
  face(
    out,
    'copper',
    [
      [0, 11.13, 0],
      [0.51, 11.09, 0.02],
      [0.43, 10.93, 0.02],
      [0, 10.98, 0],
    ],
    [0, 0, 1],
    colors.seam,
  );
  face(
    out,
    'copper',
    [
      [0, 11.13, -0.005],
      [0.51, 11.09, 0.015],
      [0.43, 10.93, 0.015],
      [0, 10.98, -0.005],
    ],
    [0, 0, -1],
    colors.seam,
  );
}

function build(out, tier) {
  foundations(out);
  lowerDetails(out, tier);
  fascia(out, footprint, 4.98, 5.24);
  rail(out, scale(footprint, 1.021), 5.24, 0.79, tier);
  upper(out, tier);
  crown(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
