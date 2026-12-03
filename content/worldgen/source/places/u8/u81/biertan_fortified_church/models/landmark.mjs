import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  roughStone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.63 },
};
const {
  axis,
  front,
  shape: { nave, choir, turrets, buttresses, entry },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const warm = rgb('b39b7d'),
  side = rgb('ac9479'),
  light = rgb('c9b498'),
  trim = rgb('d3c7af'),
  base = rgb('968d7d'),
  tiles = rgb('83574b'),
  tileDark = rgb('68493e'),
  wood = rgb('4c3b31'),
  iron = rgb('574e43'),
  glass = rgb('4e5150'),
  night = rgb('42403b');
const tone = (c, s) => c.map((a) => Math.min(1, Math.max(0, a + s)));
const e = (out, s, ring, y0, y1, c, params) =>
  extrude(out, s, outwardRing(ring.map(X)), y0, y1, c, params);
const box = (out, s, l, r, b, f, y0, y1, c, params) =>
  e(
    out,
    s,
    [
      [l, b],
      [r, b],
      [r, f],
      [l, f],
    ],
    y0,
    y1,
    c,
    params,
  );
const roofQuad = (out, a, b, c, d, color) => {
  const q = [a, b, c, d].map((p) => P(...p));
  const sum = q.reduce((total, p, i) => {
    const next = q[(i + 1) % q.length];
    return total + p[0] * next[2] - next[0] * p[2];
  }, 0);
  if (sum > 0) q.reverse();
  quad4(out, 'tile', ...q, color);
};
const profile = (out, slot, u, v, layers, n, c) =>
  lathe(
    out,
    slot,
    X([u, v]),
    layers.map(([y, r]) => [y, r, r]),
    n,
    c,
    { rotation: Math.atan2(axis[1], axis[0]) + Math.PI / n },
  );

function shell(out, tier) {
  const { left: l, right: r, back: b, front: f, foundation: y, plinth: p, eaves: h, ridge } = nave;
  box(out, 'roughStone', l - 0.074, r + 0.069, b - 0.067, f + 0.066, y, p, base);
  box(out, 'wall', l, r, b, f, p - 0.028, h, warm, { top: false });
  if (tier > 0) {
    box(out, 'trim', l - 0.077, r + 0.078, b - 0.066, f + 0.066, p - 0.057, p + 0.06, trim, {
      top: false,
    });
    box(out, 'trim', l - 0.098, r + 0.093, b - 0.095, f + 0.093, h - 0.19, h - 0.045, light, {
      top: false,
    });
  }
  gableRoof(out, 'tile', X([(l + r) * 0.5, b]), X([(l + r) * 0.5, f]), r - l, h, ridge, tiles, {
    overhang: 0.227,
    endSlot: 'wall',
    endColor: side,
  });
  const rs = choir.ring;
  e(out, 'roughStone', rs, y, choir.base, base);
  e(out, 'wall', rs, choir.base - 0.023, choir.eaves, warm);
  const kneeV = choir.topEnd;
  const m = (rs[0][0] + rs[5][0]) * 0.5;
  const first = [m, choir.ridge, b + 0.085],
    rear = [m, choir.ridge - 0.44, kneeV + 0.755];
  const yF = choir.eaves - 0.079;
  const outer = rs.map(([u, v]) => [
    u + (u > m ? 0.105 : -0.105),
    yF,
    v + (v < kneeV ? -0.172 : 0.104),
  ]);
  roofQuad(out, outer[0], outer[1], rear, first, tone(tiles, -0.03));
  roofQuad(out, outer[4], outer[5], first, rear, tiles);
  for (let i = 1; i < 4; i++) {
    const a = P(...outer[i]),
      b = P(...outer[i + 1]),
      c = P(...rear),
      q = [a, b, c];
    if ((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]) > 0) q.reverse();
    tri(out, 'tile', ...q, tone(tiles, 0.01 * (i - 2)));
  }
  if (tier > 0) {
    const mid = (l + r) * 0.5;
    beam(
      out,
      'tile',
      P(mid, ridge + 0.04, b - 0.221),
      P(mid, ridge + 0.04, f + 0.221),
      0.137,
      0.162,
      tileDark,
    );
    beam(
      out,
      'tile',
      P(rear[0], rear[1] + 0.04, rear[2]),
      P(first[0], first[1] + 0.04, first[2]),
      0.137,
      0.162,
      tileDark,
    );
    for (const [u, v] of [
      [l, nave.front],
      [r, nave.front],
      [l, nave.back],
      [r, nave.back],
    ]) {
      beam(
        out,
        'tile',
        P(u, h - 0.09, v),
        P((l + r) * 0.5, ridge + 0.027, v),
        0.105,
        0.072,
        tileDark,
      );
    }
  }
}

function staircaseTurret(out, t, tier) {
  const { ring, u, v, wallTop, galleryTop, peak, outside } = t;
  e(out, 'roughStone', ring, nave.foundation, nave.plinth, base);
  e(out, 'wall', ring, nave.plinth - 0.047, wallTop, light);
  const mean = ring.reduce(
    (a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length],
    [0, 0],
  );
  const enlarge = (rad) =>
    ring.map(([x, y]) => [mean[0] + (x - mean[0]) * rad, mean[1] + (y - mean[1]) * rad]);
  e(out, 'wood', enlarge(1.055), wallTop - 0.067, wallTop + 0.269, wood);
  e(out, 'wood', enlarge(1.066), galleryTop - 0.234, galleryTop + 0.043, tone(wood, 0.025));
  const n = 8;
  const roofCenter = u + outside * 0.971;
  profile(
    out,
    'tile',
    roofCenter,
    v,
    [
      [galleryTop - 0.109, 2.352],
      [galleryTop + 0.458, 1.951],
      [peak - 0.394, 0.233],
      [peak, 0],
    ],
    n,
    tier === 0 ? tiles : tileDark,
  );
  if (tier === 0) return;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (Math.abs((a[0] + b[0]) * 0.5) < 12.115) continue;
    const A = enlarge(1.028)[i],
      B = enlarge(1.028)[(i + 1) % ring.length];
    beam(
      out,
      'wood',
      P(A[0], wallTop + 0.203, A[1]),
      P(A[0], galleryTop - 0.109, A[1]),
      0.163,
      0.153,
      wood,
    );
    if (tier > 1) {
      beam(
        out,
        'wood',
        P(A[0], wallTop + 0.218, A[1]),
        P(B[0], wallTop + 0.699, B[1]),
        0.093,
        0.12,
        wood,
      );
      beam(
        out,
        'wood',
        P(B[0], wallTop + 0.219, B[1]),
        P(A[0], wallTop + 0.698, A[1]),
        0.093,
        0.12,
        wood,
      );
    }
    const f = F(a, b);
    for (const yy of [4.835, 8.51, 11.249]) {
      if (tier === 1 && yy !== 8.51) continue;
      if (Math.abs(a[1] - b[1]) < 0.58) continue;
      const cx = f.length * 0.51;
      const slot = outside > 0 ? 'glass' : 'wood';
      opening(out, f, cx, yy, 0.319, 0.915, {
        head: 'flat',
        frameSlot: 'trim',
        glassSlot: slot,
        glass: night,
        frame: side,
        frameWidth: 0.056,
        frameDepth: 0.069,
        sill: false,
      });
    }
  }
  profile(
    out,
    'iron',
    roofCenter,
    v,
    [
      [peak - 0.11, 0.05],
      [peak + 0.123, 0.105],
      [peak + 0.211, 0.063],
      [peak + 0.46, 0],
    ],
    6,
    iron,
  );
}

function pier(out, f, u, h, width, depth, tier) {
  const foot = nave.plinth - 0.199;
  const bands =
    tier === 0
      ? [
          [foot, width, depth],
          [h, width * 0.643, depth * 0.51],
        ]
      : [
          [foot, width, depth],
          [foot + 0.329, width, depth],
          [foot + 0.505, width * 0.842, depth * 0.83],
          [h * 0.487, width * 0.825, depth * 0.816],
          [h * 0.518, width * 0.673, depth * 0.61],
          [h - 0.34, width * 0.641, depth * 0.573],
          [h, width * 0.63, depth * 0.24],
        ];
  const points = ([y, w, d]) => [
    f.P(u - w * 0.5, y, -0.04),
    f.P(u + w * 0.5, y, -0.04),
    f.P(u + w * 0.5, y, d),
    f.P(u - w * 0.5, y, d),
  ];
  for (let j = 1; j < bands.length; j++) {
    const a = points(bands[j - 1]),
      b = points(bands[j]);
    for (const k of [1, 2, 3]) {
      const n = (k + 1) % 4;
      quad4(out, 'trim', a[n], a[k], b[k], b[n], tone(light, ((k + j) % 3) * 0.022));
    }
    if (j === bands.length - 1) quad4(out, 'trim', ...b, light);
  }
}

function west(out, tier) {
  const f = F([nave.right, nave.front], [nave.left, nave.front]);
  for (const q of [0.187, 0.813]) pier(out, f, f.length * q, 8.49, 1.011, 0.353, tier);
  if (tier === 0) return;
  for (const [q, y] of [
    [0.443, 15.083],
    [0.553, 15.076],
    [0.497, 19.122],
  ]) {
    opening(out, f, f.length * q, y, 0.326, 1.13, {
      head: 'pointed',
      rise: 0.329,
      glass: night,
      frame: side,
      frameSlot: 'trim',
      frameWidth: 0.072,
      frameDepth: 0.06,
      sill: false,
    });
  }
}

function lancet(out, f, c, bottom, w, h, tier) {
  opening(out, f, c, bottom, w, h, {
    head: 'pointed',
    rise: w * 0.655,
    glass,
    frameSlot: 'trim',
    frame: trim,
    frameWidth: tier === 1 ? 0.158 : 0.233,
    frameDepth: 0.127,
    d: 0.067,
    mullions: tier > 1 ? 1 : 0,
    mullionColor: trim,
  });
  if (tier < 2) return;
  const spring = bottom + h - w * 0.655;
  const a = f.P(c - w * 0.253, spring, 0.156),
    b = f.P(c, spring + w * 0.463, 0.155),
    d = f.P(c + w * 0.253, spring, 0.156);
  beam(out, 'trim', a, b, 0.043, 0.045, trim);
  beam(out, 'trim', b, d, 0.043, 0.045, trim);
  for (const du of [-w * 0.25, 0, w * 0.25]) {
    beam(
      out,
      'trim',
      f.P(c + du, bottom + 0.078, 0.151),
      f.P(c + du, spring + (du === 0 ? 0.34 : 0.025), 0.151),
      0.056,
      0.045,
      trim,
    );
  }
  if (tier === 3) {
    for (const py of [bottom + 0.613, bottom + 1.248, bottom + 1.844]) {
      beam(
        out,
        'iron',
        f.P(c - w * 0.439, py, 0.157),
        f.P(c + w * 0.439, py, 0.157),
        0.023,
        0.025,
        iron,
      );
    }
  }
}

function frontage(out, tier) {
  const south = F([nave.left, nave.front], [nave.left, nave.back]);
  const north = F([nave.right, nave.back], [nave.right, nave.front]);
  for (const v of buttresses.naveV) {
    pier(out, south, nave.front - v, 11.787, 1.107, 0.403, tier);
    pier(out, north, v - nave.back, 11.339, 0.939, 0.362, tier);
  }
  if (tier > 0) {
    for (const v of [-5.219, 1.436, 7.044, 15.639]) {
      const hide = v === 7.044;
      lancet(
        out,
        south,
        nave.front - v,
        hide ? 5.244 : 4.703,
        hide ? 1.647 : 1.679,
        hide ? 5.48 : 5.039,
        tier,
      );
    }
    for (const v of [-5.109, 1.583, 7.116, 15.503]) {
      lancet(out, north, v - nave.back, 4.834, 1.68, 5.112, tier);
    }
  }
  const x = nave.front - entry.v;
  const z = entry.sill;
  opening(out, south, x, z, 1.989, entry.head - z, {
    head: 'pointed',
    rise: 0.762,
    glass: bark(),
    glassSlot: 'wood',
    frameSlot: 'trim',
    frame: trim,
    frameWidth: tier === 0 ? 0.142 : 0.238,
    frameDepth: 0.253,
    d: 0.089,
    sill: false,
    mullions: tier > 1 ? 2 : 0,
    mullionColor: wood,
  });
  for (const [end, high] of [
    [0.811, z],
    [1.036, z - 0.103],
    [1.195, z - 0.212],
  ]) {
    fbox(out, 'trim', south, x - 1.495, x + 1.44, nave.foundation, high, -0.031, end, trim);
  }
  const top = entry.canopyRoof,
    tail = top - 0.407;
  const roof = [
    south.P(x - 1.827, top, -0.031),
    south.P(x + 1.819, top, -0.031),
    south.P(x + 1.819, tail, 1.186),
    south.P(x - 1.827, tail, 1.186),
  ];
  quad4(out, 'tile', ...roof, tiles);
  quad4(
    out,
    'wood',
    ...roof
      .slice()
      .reverse()
      .map(([a, b, c]) => [a, b - 0.051, c]),
    wood,
  );
  if (tier > 1) {
    for (const p of [0.215, 1.416]) {
      const u = x - p;
      beam(
        out,
        'wood',
        south.P(u, tail - 0.059, 1.18),
        south.P(u, tail - 0.684, 0.011),
        0.087,
        0.112,
        wood,
      );
    }
  }
}
const bark = () => tone(wood, -0.019);

function choirStone(out, tier) {
  const ring = choir.ring;
  for (const i of buttresses.choirSegments) {
    const f = F(ring[i], ring[i + 1]);
    const c = f.length * 0.54;
    pier(out, f, c + 0.985, choir.eaves - 0.723, 0.747, 0.361, tier);
    if (tier > 0) lancet(out, f, c - 0.69, 4.196, 1.511, 5.483, tier);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  shell(out, tier);
  for (const t of turrets) staircaseTurret(out, t, tier);
  west(out, tier);
  frontage(out, tier);
  choirStone(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
