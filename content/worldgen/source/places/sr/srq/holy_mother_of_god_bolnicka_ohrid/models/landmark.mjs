import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  slit: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const {
  axis,
  front,
  shape: { nave, lowSide, gable, apse },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rubble = rgb('ad9d86'),
  pale = rgb('b6a78e'),
  stone = rgb('9b8d7a'),
  brick = rgb('a3785f'),
  clay = rgb('a65c48'),
  strip = rgb('955444'),
  niche = rgb('9a8e79'),
  iron = rgb('565247'),
  dark = rgb('484239');
const shade = (c, n) => c.map((v) => Math.max(0, Math.min(1, v + n)));
const rect = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const ring = (out, slot, p, y0, y1, c, opts) =>
  extrude(out, slot, outwardRing(p.map(X)), y0, y1, c, opts);
const block = (out, slot, l, r, b, f, y0, y1, c, opts) =>
  ring(out, slot, rect(l, r, b, f), y0, y1, c, opts);
const q = (out, slot, p, c) => quad4(out, slot, ...p.map((a) => P(...a)), c);
const t = (out, slot, p, c) => tri(out, slot, ...p.map((a) => P(...a)), c);
const pane = (out, slot, f, a, b, y0, y1, d, c) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), c);
const archY = (x, r, s) => s + r * Math.sqrt(Math.max(0, 1 - (x / r) * (x / r)));

function fineCourses(out, f, y0, y1, tier) {
  if (tier === 0) return;
  const repeat = tier > 1 ? 0.352 : 0.667;
  for (let y = y0 + 0.259; y < y1 - 0.12; y += repeat) {
    const c = shade(brick, ((Math.round(y * 11) % 7) - 3) * 0.013);
    pane(out, 'brick', f, 0.061, f.length - 0.062, y, y + 0.035, 0.006, c);
  }
}

function smallSide(out, s, tier) {
  const { left: l, right: r, front: f, rear: b, low, high, outerAt } = s;
  const left = outerAt === 'left';
  const y0 = left ? low : high,
    y1 = left ? high : low;
  block(out, 'rubble', l, r, b, f, nave.base, low, rubble, { top: false });
  const bow = left ? [l, r] : [r, l];
  const inner = left ? r : l;
  block(out, 'rubble', inner - 0.088, inner + 0.084, b, f, low - 0.064, high + 0.012, rubble);
  block(out, 'stone', l, r, b, f, nave.base, -0.303, stone, { top: false });
  const outside = left ? F([l, f], [l, b]) : F([r, b], [r, f]);
  fineCourses(out, outside, 0.02, low, tier);
  for (const v of [b, f]) {
    const c = [
      [l, low - 0.046, v],
      [l, y0 + 0.014, v],
      [r, y1 + 0.014, v],
      [r, low - 0.046, v],
    ];
    q(out, 'rubble', v > 0 ? c : c.reverse(), pale);
  }
  const joins = left ? [l - 0.153, r + 0.103] : [l - 0.103, r + 0.153];
  q(
    out,
    'clay',
    [
      [joins[0], y0 + 0.018, b - 0.163],
      [joins[1], y1 + 0.018, b - 0.163],
      [joins[1], y1 + 0.018, f + 0.184],
      [joins[0], y0 + 0.018, f + 0.184],
    ],
    shade(clay, left ? 0.029 : -0.029),
  );
  if (tier > 0)
    beam(
      out,
      'clay',
      P(bow[0], low + 0.027, b - 0.154),
      P(bow[0], low + 0.027, f + 0.182),
      0.12,
      0.116,
      strip,
    );
}

function blindNiche(out, tier) {
  const {
    left,
    right,
    front: f,
    rear: b,
    bottom,
    eave,
    ridge,
    nicheCenter: c,
    nicheRadius: r,
    nicheSpring: s,
    nicheBottom: y,
    nicheDepth: d,
  } = gable;
  const face = F([left, f], [left, b]),
    mid = f - c,
    a = mid - r,
    z = mid + r;
  const planeDepth = 0.193;
  block(out, 'rubble', left + 0.184, right, b, f, bottom, eave, shade(rubble, -0.029), {
    top: false,
  });
  for (const [l, h] of [
    [0, a],
    [z, face.length],
  ]) {
    fbox(out, 'rubble', face, l, h, bottom, eave, -planeDepth, 0, rubble, { bottom: true });
  }
  fbox(out, 'rubble', face, a, z, bottom, y, -planeDepth, 0, rubble, { bottom: true });
  pane(out, 'stone', face, a, z, y, s, -d + 0.027, niche);
  const count = [7, 10, 16, 22][tier];
  for (let i = 0; i < count; i++) {
    const x = a + ((z - a) * i) / count,
      j = a + ((z - a) * (i + 1)) / count;
    const h0 = archY(x - mid, r, s),
      h1 = archY(j - mid, r, s);
    quad4(out, 'rubble', face.P(x, h0), face.P(j, h1), face.P(j, eave), face.P(x, eave), rubble);
    quad4(
      out,
      'stone',
      face.P(j, h1),
      face.P(x, h0),
      face.P(x, h0, -d + 0.019),
      face.P(j, h1, -d + 0.019),
      shade(pale, -0.066),
    );
    tri(
      out,
      'stone',
      face.P(mid, s, -d + 0.027),
      face.P(j, h1, -d + 0.027),
      face.P(x, h0, -d + 0.027),
      niche,
    );
  }
  quad4(
    out,
    'stone',
    face.P(a, y, -d + 0.021),
    face.P(a, y),
    face.P(a, s),
    face.P(a, s, -d + 0.021),
    shade(pale, -0.1),
  );
  quad4(
    out,
    'stone',
    face.P(z, y),
    face.P(z, y, -d + 0.021),
    face.P(z, s, -d + 0.021),
    face.P(z, s),
    shade(pale, -0.113),
  );
  if (tier > 0) {
    for (const x of [a, z])
      fbox(
        out,
        'stone',
        face,
        x - (x === a ? 0.162 : 0),
        x + (x === z ? 0.162 : 0),
        y,
        s,
        -0.016,
        0.086,
        pale,
        { bottom: true },
      );
    for (let i = 0; i < count; i++) {
      const alpha = (Math.PI * i) / count,
        beta = (Math.PI * (i + 1)) / count;
      const g = (a, k) => face.P(mid + Math.cos(a) * (r + k), s + Math.sin(a) * (r + k), 0.094);
      quad4(
        out,
        'brick',
        g(beta, 0),
        g(alpha, 0),
        g(alpha, 0.165),
        g(beta, 0.165),
        shade(brick, ((i % 5) - 2) * 0.016),
      );
    }
    for (const [x, j] of [
      [0.04, a - 0.145],
      [z + 0.146, face.length - 0.04],
    ]) {
      for (const y of [bottom + 0.391, bottom + 0.783, bottom + 1.175, eave - 0.215])
        pane(out, 'brick', face, x, j, y, y + 0.035, 0.007, brick);
    }
  }
  gableRoof(
    out,
    'clay',
    X([left, (b + f) * 0.5]),
    X([right, (b + f) * 0.5]),
    f - b,
    eave,
    ridge,
    shade(clay, -0.046),
    { overhang: 0.124, endSlot: 'rubble', endColor: rubble },
  );
  const crest = P(left - 0.081, ridge, (b + f) * 0.5);
  beam(out, 'iron', crest, P(left - 0.081, ridge + 0.444, (b + f) * 0.5), 0.036, 0.034, iron);
  beam(
    out,
    'iron',
    P(left - 0.081, ridge + 0.292, (b + f) * 0.5 - 0.157),
    P(left - 0.081, ridge + 0.292, (b + f) * 0.5 + 0.157),
    0.032,
    0.032,
    iron,
  );
}

function apseEnd(out, tier) {
  const { center, back, radius, bump, base, top, ridge } = apse;
  const count = [6, 9, 13, 17][tier];
  const p = Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * i) / count;
    return [center + Math.cos(a) * radius, back - bump * Math.sin(a)];
  });
  ring(
    out,
    'rubble',
    [...p, [center - radius, back + 0.17], [center + radius, back + 0.17]],
    base,
    top,
    rubble,
    { top: false },
  );
  for (let i = 0; i < count; i++) {
    const a = p[i],
      b = p[i + 1];
    const c = shade(clay, ((i % 5) - 2) * 0.013);
    t(
      out,
      'clay',
      [
        [b[0], top, b[1]],
        [a[0], top, a[1]],
        [center, ridge, back + 0.083],
      ],
      c,
    );
    if (tier > 0) fineCourses(out, F(b, a), 0.247, top, tier);
  }
}

function naveBody(out, tier) {
  const { left: l, right: r, front: f, rear: b, base, eave, ridge } = nave;
  block(out, 'rubble', l, r, b, f, base, eave, rubble, { top: false });
  gableRoof(out, 'clay', X([(l + r) * 0.5, b]), X([(l + r) * 0.5, f]), r - l, eave, ridge, clay, {
    overhang: 0.174,
    endSlot: 'rubble',
    endColor: pale,
  });
  for (const side of lowSide) smallSide(out, side, tier);
  apseEnd(out, tier);
  const end = F([r, f], [l, f]),
    w = end.length * 0.5;
  if (tier > 0) {
    const k = 0.098;
    pane(out, 'slit', end, w - k, w + k, 1.624, 2.207, 0.021, dark);
    pane(out, 'stone', end, w - k - 0.053, w + k + 0.059, 1.571, 1.636, 0.044, pale);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  naveBody(out, tier);
  blindNiche(out, tier);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
