import {
  fan,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  carved: { slot: 'trim', graph: 'brick_stack', roughness: 0.95 },
  tile: { slot: 'trim', graph: 'tile_glazed', roughness: 0.66 },
  deck: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.96 },
};
const body = rgb('c1996b'),
  shade = rgb('a27b52'),
  warm = rgb('bc8e5c'),
  gold = rgb('d3ae78'),
  cream = rgb('e3c492'),
  pale = rgb('d7b588'),
  umber = rgb('94704c'),
  blue = rgb('588d87'),
  glazed = rgb('659394'),
  faded = rgb('a4ada1');
const P = (a, y, r) => [r * Math.cos(a), y, r * Math.sin(a)];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const q = (n) => ((n * 53 + 11 + (n % 11) * 19) % 101) / 100;
const accessAngle = Math.atan2(site.accessDirection[1], site.accessDirection[0]);
const shaftRows = [
  [-0.32, 4.403],
  [0.15, 4.446],
  [1.14, 4.374],
  [4.98, 4.162],
  [8.4, 3.979],
  [12.4, 3.761],
  [16.8, 3.562],
  [19.5, 3.452],
  [25.4, 3.229],
  [29.7, 3.051],
  [32.5, 2.89],
  [33.5, 2.831],
  [35.27, 2.78],
];
const bands = [
  [1.27, 0.33, 'stagger'],
  [4.99, 0.28, 'line'],
  [5.99, 0.66, 'diagonal'],
  [9.93, 0.51, 'line'],
  [12.36, 0.66, 'diamond'],
  [15.45, 0.7, 'diagonal'],
  [19.4, 0.65, 'line'],
  [21.47, 0.72, 'diamond'],
  [24.24, 0.56, 'line'],
  [27.1, 0.84, 'diagonal'],
  [29.62, 0.72, 'diamond'],
  [31.2, 0.28, 'stagger'],
  [32.62, 0.54, 'herring'],
  [34.12, 0.38, 'glazed'],
];

function radius(y) {
  const next = shaftRows.findIndex((p) => p[0] >= y);
  if (next <= 0) return shaftRows[next < 0 ? shaftRows.length - 1 : next][1];
  const [a, r0] = shaftRows[next - 1],
    [b, r1] = shaftRows[next];
  return lerp(r0, r1, (y - a) / (b - a));
}

function ringShell(out, slot, a, b, y0, y1, r0, r1, n, colors) {
  const C = (i) =>
    colors.length === 1 ? colors[0] : mix(colors[0], colors[1], 0.09 + 0.21 * q(i));
  for (let j = 0; j < n; j++) {
    const t = lerp(a, b, j / n),
      p = lerp(a, b, (j + 1) / n);
    quad4(out, slot, P(p, y0, r0), P(t, y0, r0), P(t, y1, r1), P(p, y1, r1), C(j));
  }
}
function ring(out, slot, rows, n, start = accessAngle) {
  for (let i = 1; i < rows.length; i++) {
    const [y0, r0] = rows[i - 1],
      [y1, r1, c] = rows[i];
    ringShell(out, slot, start, start + 2 * Math.PI, y0, y1, r0, r1, n, [c ?? body, shade]);
  }
}

function shaft(out, level) {
  const n = [12, 20, 32, 48][level];
  const corners = shaftRows.map(([y]) => y);
  const spans =
    level === 0
      ? [-0.32, 1.14, 12.4, 25.4, 35.27]
      : [...new Set([...corners, 6.76, 8.74])].sort((a, b) => a - b);
  for (let i = 1; i < spans.length; i++) {
    const a = spans[i - 1],
      b = spans[i],
      r0 = radius(a),
      r1 = radius(b);
    const c = mix(body, warm, q(i) * 0.28);
    const h = 0.147;
    if (level > 0)
      ringShell(out, 'brick', accessAngle + h, accessAngle + 2 * Math.PI - h, a, b, r0, r1, n - 1, [
        c,
        shade,
      ]);
    if (level > 0 && a >= 6.76 && b <= 8.74) {
      const cap = 0.218;
      ringShell(out, 'carved', accessAngle - h, accessAngle + h, a, b, r0 - cap, r1 - cap, 3, [
        umber,
      ]);
      const l = accessAngle - h,
        t = accessAngle + h;
      quad4(out, 'carved', P(l, a, r0 - cap), P(l, a, r0), P(l, b, r1), P(l, b, r1 - cap), shade);
      quad4(out, 'carved', P(t, a, r0), P(t, a, r0 - cap), P(t, b, r1 - cap), P(t, b, r1), shade);
      for (let j = 0; j < 3; j++) {
        const u = lerp(l, t, j / 3);
        const v = lerp(l, t, (j + 1) / 3);
        if (a === 6.76)
          quad4(out, 'deck', P(v, a, r0), P(u, a, r0), P(u, a, r0 - cap), P(v, a, r0 - cap), pale);
        if (b === 8.74)
          quad4(out, 'deck', P(u, b, r1), P(v, b, r1), P(v, b, r1 - cap), P(u, b, r1 - cap), warm);
      }
    } else if (level > 0)
      ringShell(out, 'brick', accessAngle - h, accessAngle + h, a, b, r0, r1, 3, [c, shade]);
    else
      ringShell(out, 'brick', accessAngle, accessAngle + 2 * Math.PI, a, b, r0, r1, n, [c, shade]);
  }
}

function decoratedBand(out, y, h, type, level, i) {
  if (level === 0 && i !== 13) return;
  const n = [12, 20, 28, 36][level];
  const r0 = radius(y) + 0.047,
    r1 = radius(y + h) + 0.042;
  const colored = type === 'glazed';
  const slot = colored ? 'tile' : 'carved';
  const c = colored ? blue : mix(gold, cream, 0.3 + 0.18 * q(i));
  ringShell(out, slot, 0, 2 * Math.PI, y, y + h, r0, r1, n, [c, colored ? glazed : shade]);
  if (level < 2) return;
  for (let j = 0; j < n; j++) {
    const t = (j * 2 * Math.PI) / n,
      p = ((j + 1) * 2 * Math.PI) / n,
      m = (t + p) * 0.5;
    const peak = lerp(y, y + h, 0.79),
      middle = lerp(y, y + h, 0.52),
      foot = lerp(y, y + h, 0.23);
    const near = (a, z) => P(a, z, radius(z) + 0.074);
    if (type === 'diamond' || type === 'glazed') {
      const c = type === 'glazed' ? faded : mix(umber, cream, q(j + 11 * i) * 0.33);
      tri(out, slot, near(t + 0.009, middle), near(m, peak), near(p - 0.008, middle), c);
      tri(
        out,
        slot,
        near(t + 0.009, middle),
        near(p - 0.008, middle),
        near(m, foot),
        mix(c, pale, 0.21),
      );
    } else if (type !== 'line') {
      const shift = (j + i) % 2 === 0 && type === 'herring' ? 0.11 : 0;
      const a = lerp(t, p, 0.1 + shift),
        b = lerp(t, p, 0.51 + shift),
        c = lerp(t, p, 0.68 + shift);
      const shade = mix(umber, warm, 0.28 + 0.21 * q(j));
      quad4(
        out,
        slot,
        near(c, foot),
        near(b, foot),
        near(a, peak),
        near(lerp(a, b, 0.43), peak),
        shade,
      );
    } else if (level === 3) {
      const u = lerp(t, p, 0.24),
        v = lerp(t, p, 0.72);
      quad4(
        out,
        slot,
        near(v, middle - 0.023),
        near(u, middle - 0.023),
        near(u, middle + 0.049),
        near(v, middle + 0.049),
        mix(pale, cream, 0.33 + q(i + j) * 0.21),
      );
    }
  }
}

function collar(out, level, top = false) {
  const n = [12, 24, 40, 64][level];
  const rows = top
    ? [
        [41.62, 3.58],
        [41.86, 3.64, warm],
        [42.11, 3.63, cream],
        [42.2, 3.73, pale],
        [42.42, 3.74, gold],
        [42.53, 3.83, cream],
        [42.77, 3.83, gold],
        [42.91, 3.99, pale],
        [43.07, 3.95, gold],
        [43.23, 3.87, body],
      ]
    : [
        [35.206, 2.787],
        [35.46, 2.81, pale],
        [35.75, 2.89, gold],
        [36.18, 2.96, warm],
        [36.61, 3.13, pale],
        [37.0, 3.18, gold],
        [37.42, 3.32, cream],
        [37.86, 3.39, gold],
        [38.09, 3.54, cream],
        [38.39, 3.57, pale],
        [38.74, 3.64, gold],
        [38.87, 3.63, cream],
      ];
  const subset =
    level === 0
      ? rows.filter((_, i) => i === 0 || i % 3 === 0 || i === rows.length - 1)
      : level === 1
        ? rows.filter((_, i) => i === 0 || i % 2 === 0 || i === rows.length - 1)
        : rows;
  ring(out, 'carved', subset, n);
  if (level < 2) return;
  const layers = top
    ? [
        [42.24, 42.49, 3.79],
        [42.56, 42.86, 3.9],
      ]
    : [
        [36.21, 36.57, 3.109],
        [36.71, 37.03, 3.26],
        [37.43, 37.82, 3.455],
      ];
  for (const [i, [lo, hi, R]] of layers.entries()) {
    const count = level === 3 ? 48 : 32;
    for (let j = 0; j < count; j++) {
      const a = ((j + (i % 2) * 0.5) / count) * 2 * Math.PI,
        b = a + ((2 * Math.PI) / count) * 0.64,
        m = (a + b) * 0.5;
      const c = mix(cream, pale, q(i * 71 + j) * 0.37);
      tri(out, 'carved', P(b, lo, R - 0.14), P(a, lo, R - 0.14), P(m, hi, R), c);
      tri(
        out,
        'carved',
        P(b, lo, R - 0.14),
        P(m, hi, R),
        P(m, lerp(lo, hi, 0.59), R - 0.044),
        mix(gold, warm, 0.39),
      );
    }
  }
}

const lanternAngle = accessAngle + 0.093;
function lantern(out, level) {
  const sectors = 16,
    r = 3.58,
    inside = 3.093,
    y0 = 38.85,
    y1 = 41.667,
    spring = 40.442;
  const aW = 0.407,
    steps = [1, 2, 4, 6][level];
  for (let i = 0; i < sectors; i++) {
    const mid = lanternAngle + (i * Math.PI) / 8,
      a = mid - Math.PI / 16,
      b = mid + Math.PI / 16;
    const path = roundArch(aW, steps * 2).map(([x, y]) => [mid + x / r, spring + y * 1.33]);
    const left = path[0][0],
      right = path.at(-1)[0];
    for (const [l, h] of [
      [a, left],
      [right, b],
    ]) {
      ringShell(out, 'brick', l, h, y0, y1, r, r, level === 0 ? 1 : 2, [pale, warm]);
      // The same pier wall opens into the central rotunda.
      if (level > 0)
        quad4(
          out,
          'carved',
          P(l, y0, inside),
          P(h, y0, inside),
          P(h, y1, inside),
          P(l, y1, inside),
          warm,
        );
    }
    ringShell(out, 'carved', left, right, y0, y0 + 0.31, r, r, level === 0 ? 1 : 2, [pale, shade]);
    for (let j = 1; j < path.length; j++) {
      const [a, y] = path[j - 1],
        [b, z] = path[j];
      quad4(out, 'brick', P(b, z, r), P(a, y, r), P(a, y1, r), P(b, y1, r), pale);
      if (level > 0)
        quad4(
          out,
          'carved',
          P(a, y, inside),
          P(b, z, inside),
          P(b, y1, inside),
          P(a, y1, inside),
          warm,
        );
      if (level > 0)
        quad4(
          out,
          'carved',
          P(a, y, r),
          P(b, z, r),
          P(b, z, inside),
          P(a, y, inside),
          mix(umber, cream, 0.29),
        );
      if (level > 0)
        quad4(
          out,
          'carved',
          P(b, z, r + 0.011),
          P(a, y, r + 0.011),
          P(a, y + 0.102, r + 0.017),
          P(b, z + 0.103, r + 0.017),
          cream,
        );
    }
    if (level > 0)
      quad4(
        out,
        'deck',
        P(right, y0 + 0.31, r),
        P(left, y0 + 0.31, r),
        P(left, y0 + 0.31, inside),
        P(right, y0 + 0.31, inside),
        gold,
      );
    if (level > 0)
      quad4(
        out,
        'carved',
        P(left, y0 + 0.31, inside),
        P(left, y0 + 0.31, r),
        P(left, spring, r),
        P(left, spring, inside),
        pale,
      );
    if (level > 0)
      quad4(
        out,
        'carved',
        P(right, y0 + 0.31, r),
        P(right, y0 + 0.31, inside),
        P(right, spring, inside),
        P(right, spring, r),
        pale,
      );
    if (level >= 2) {
      const trim = 0.017;
      for (const [l, h] of [
        [left - 0.019, left],
        [right, right + 0.019],
      ]) {
        ringShell(out, 'carved', l, h, y0 + 0.34, spring, r + trim, r + trim, 1, [cream]);
        ringShell(
          out,
          'carved',
          l - 0.012,
          h + 0.012,
          y0 + 0.305,
          y0 + 0.405,
          r + trim + 0.02,
          r + trim + 0.02,
          1,
          [gold],
        );
      }
      ringShell(out, 'carved', a, b, y0 + 0.13, y0 + 0.215, r + 0.023, r + 0.023, 2, [gold, shade]);
    }
  }
  // Floor and roof protect the hollow arcade; its sixteen openings stay clear.
  const n = [16, 24, 36, 48][level];
  const circ = (y, R) => Array.from({ length: n }, (_, i) => P((-2 * Math.PI * i) / n, y, R));
  fan(out, 'deck', circ(y0 + 0.02, inside - 0.025), warm);
  fan(out, 'deck', circ(y1 - 0.031, inside - 0.025).toReversed(), shade);
}

function crest(out, level) {
  const n = [12, 16, 28, 36][level];
  const roof = [
    [43.169, 3.9],
    [43.46, 3.681, warm],
    [43.71, 3.292, gold],
    [44.02, 2.586, pale],
    [44.34, 1.82, pale],
    [44.55, 1.12, body],
    [44.67, 0.594, gold],
  ];
  ring(out, 'deck', level === 0 ? roof.filter((_, i) => i % 2 === 0) : roof, n);
  const finial = [
    [44.66, 0.56],
    [44.89, 0.62, pale],
    [45.08, 0.49, pale],
    [45.39, 0.38, gold],
    [45.58, 0.15, cream],
    [45.62, 0.066, gold],
  ];
  const points = level === 0 ? finial.filter((_, i) => i === 0 || i === 1 || i % 2 !== 0) : finial;
  const capSides = Math.max(9, n - 6);
  ring(out, 'carved', points, capSides);
  fan(
    out,
    'carved',
    Array.from({ length: capSides }, (_, i) =>
      P(accessAngle - (2 * Math.PI * i) / capSides, 45.62, 0.066),
    ),
    gold,
  );
}
function build(out, level) {
  shaft(out, level);
  bands.forEach(([y, h, k], i) => {
    decoratedBand(out, y, h, k, level, i);
  });
  collar(out, level);
  lantern(out, level);
  collar(out, level, true);
  crest(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
