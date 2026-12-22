import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.88 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.77 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  plate: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const {
  axis,
  front,
  shape: { tower, spire, stair },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const prism = (out, slot, ring, a, b, c, options) =>
  extrude(out, slot, outwardRing(ring.map(X)), a, b, c, options);
const box = (out, slot, l, r, b, f, a, z, c, options) =>
  prism(out, slot, rect(l, r, b, f), a, z, c, options);
const Q = (out, slot, points, c) => quad4(out, slot, ...points.map((p) => P(...p)), c);
const face = (out, slot, f, points, c) => quad4(out, slot, ...points.map((p) => f.P(...p)), c);
const pale = rgb('e3ddc8'),
  weather = rgb('c5baa4'),
  masonry = rgb('a49a84'),
  cornice = rgb('cabfa8');
const wood = rgb('57483a'),
  dark = rgb('33302b'),
  tile = rgb('a35c41');
const roof = rgb('586d7d'),
  ridge = rgb('455763'),
  old = rgb('b49d62'),
  ornament = rgb('8c8062');
const dialBase = rgb('e2dfd0'),
  ink = rgb('3f4039');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const [eastKink, northeast, northwest, southwest, southeast] = tower.outline;
const floor = [northwest, northeast, southeast, southwest];
const frames = floor.map((p, i) => F(p, floor[(i + 1) % floor.length]));
const blend = (a, b, t) => a + (b - a) * t;
const placeAlong = (i, t) => {
  const a = floor[i],
    b = floor[(i + 1) % floor.length];
  return [blend(a[0], b[0], t), blend(a[1], b[1], t)];
};
const halfBell = 0.981;

function frieze(out, tier) {
  const { base, plinth, lowerTop } = tower;
  prism(out, 'stone', tower.outline, base, plinth, masonry, { top: false });
  prism(out, 'lime', tower.outline, plinth - 0.026, lowerTop, pale, { top: false });
  for (const [i, f] of frames.entries()) {
    const { length, P: q } = f;
    const bottom = 10.638,
      top = 11.67;
    fbox(
      out,
      'lime',
      f,
      0.025,
      length - 0.025,
      bottom,
      top,
      -0.019,
      0.029,
      tint(old, -0.047 + (i % 3) * 0.017),
    );
    if (tier > 0) {
      for (const [low, high, d] of [
        [11.694, 11.826, 0.061],
        [11.853, 12.007, 0.117],
        [12.032, 12.226, 0.183],
        [12.236, 12.397, 0.121],
      ])
        fbox(
          out,
          'trim',
          f,
          -d,
          length + d,
          low,
          high,
          -0.037,
          d,
          tint(cornice, ((i % 3) - 1) * 0.018),
        );
      const n = tier > 1 ? 7 : 5;
      for (let k = 0; k < n; k++) {
        const x = (length * (k + 0.5)) / n,
          y = 11.176 + (((k * 7 + i * 11) % 17) - 8) * 0.008,
          d = 0.032;
        if ((i + k) % 3 === 0) {
          fan(
            out,
            'lime',
            [
              [x - 0.3, y],
              [x - 0.142, y - 0.162],
              [x + 0.082, y - 0.132],
              [x + 0.29, y],
              [x + 0.117, y + 0.14],
              [x - 0.111, y + 0.158],
            ].map(([u, v]) => q(u, v, d)),
            ornament,
          );
        } else {
          beam(
            out,
            'lime',
            q(x - 0.19, y - 0.128, d),
            q(x + 0.19, y + 0.128, d),
            0.09,
            0.017,
            ornament,
          );
          beam(
            out,
            'lime',
            q(x - 0.19, y + 0.128, d + 0.002),
            q(x + 0.19, y - 0.128, d + 0.002),
            0.085,
            0.017,
            ornament,
          );
        }
      }
    }
    if (tier > 1 && i !== 0) {
      const x = length * (i % 2 ? 0.473 : 0.61);
      fbox(out, 'trim', f, x - 0.074, x + 0.074, 5.602, 6.17, -0.011, 0.021, weather);
      fbox(out, 'plate', f, x - 0.036, x + 0.036, 5.65, 6.118, 0.017, 0.029, dark);
    }
  }
  // The east curtain joint is built into the native shaft footprint.
  const q = F(northeast, eastKink),
    s = F(eastKink, southeast);
  for (const f of [q, s])
    if (tier > 0)
      fbox(
        out,
        'trim',
        f,
        0.02,
        f.length - 0.018,
        plinth - 0.077,
        plinth + 0.067,
        -0.012,
        0.043,
        weather,
      );
}

function bellArch(out, f, tier) {
  const x = f.length * 0.5,
    y = tower.bellArchBottom,
    spring = tower.bellArchSpring;
  const roofY = tower.eave;
  const L = x - halfBell,
    R = x + halfBell,
    depth = 0.659;
  for (const [a, b, lo, hi] of [
    [0, L, tower.bellStart, roofY],
    [R, f.length, tower.bellStart, roofY],
    [L, R, tower.bellStart, y],
  ]) {
    fbox(out, 'lime', f, a, b, lo, hi, -0.077, 0, pale);
  }
  face(
    out,
    'trim',
    f,
    [
      [L, y, 0],
      [R, y, 0],
      [R, y, -depth],
      [L, y, -depth],
    ],
    cornice,
  );
  face(
    out,
    'trim',
    f,
    [
      [L, y, -depth],
      [L, spring, -depth],
      [L, spring, 0],
      [L, y, 0],
    ],
    weather,
  );
  face(
    out,
    'trim',
    f,
    [
      [R, y, 0],
      [R, spring, 0],
      [R, spring, -depth],
      [R, y, -depth],
    ],
    weather,
  );
  const N = [7, 12, 18, 23][tier];
  const rim = (a, d, grow = 0) => [
    x + (halfBell + grow) * Math.cos(a),
    spring + (tower.bellArchTop - spring + grow) * Math.sin(a),
    d,
  ];
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (1 - i / N),
      b = Math.PI * (1 - (i + 1) / N);
    const A = rim(a, 0),
      B = rim(b, 0);
    face(out, 'lime', f, [A, B, [B[0], roofY, 0], [A[0], roofY, 0]], pale);
    face(out, 'trim', f, [B, A, rim(a, -depth), rim(b, -depth)], cornice);
    if (tier > 0)
      face(
        out,
        'trim',
        f,
        [rim(a, 0.047), rim(b, 0.047), rim(b, 0.047, 0.16), rim(a, 0.047, 0.16)],
        tint(cornice, ((i % 3) - 1) * 0.021),
      );
  }
  if (tier > 0) {
    for (const edge of [L, R])
      fbox(out, 'trim', f, edge - 0.081, edge + 0.081, y - 0.074, spring, -0.008, 0.067, cornice);
    fbox(out, 'trim', f, L - 0.244, R + 0.244, y - 0.158, y - 0.048, -0.035, 0.162, cornice);
    for (const t of [-0.67, -0.33, 0, 0.33, 0.67]) {
      fbox(
        out,
        'wood',
        f,
        x + t - 0.025,
        x + t + 0.025,
        y + 0.021,
        y + 0.462,
        -depth + 0.053,
        -depth + 0.117,
        dark,
      );
    }
    fbox(
      out,
      'wood',
      f,
      L + 0.031,
      R - 0.028,
      y + 0.406,
      y + 0.478,
      -depth + 0.041,
      -depth + 0.127,
      dark,
    );
    const cx = x,
      cy = y - 0.681;
    dial(out, f, cx, cy, 0.207, 0.014, ink, tier > 1 ? 18 : 12);
  }
}

function dial(out, f, x, y, r, d, c, n) {
  fan(
    out,
    'plate',
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      return f.P(x + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    c,
  );
}

function clock(out, f, tier) {
  const x = f.length * 0.5,
    y = tower.clockY,
    r = 0.737,
    n = [13, 21, 35, 50][tier];
  if (tier > 0) dial(out, f, x, y, r + 0.127, 0.103, cornice, n);
  dial(out, f, x, y, r + 0.067, 0.112, ink, n);
  dial(out, f, x, y, r + 0.021, 0.119, dialBase, n);
  const P = (u, v) => f.P(x + u, y + v, 0.138);
  const radial = (a, r) => P(Math.sin(a) * r, Math.cos(a) * r);
  for (let i = 0; i < (tier > 1 ? 48 : tier > 0 ? 12 : 0); i++) {
    const n = tier > 1 ? 48 : 12,
      a = (i * Math.PI * 2) / n,
      quarter = i % (n / 4) === 0,
      hour = i % (n / 12) === 0;
    beam(
      out,
      'plate',
      radial(a, quarter ? 0.54 : hour ? 0.637 : 0.693),
      radial(a, 0.714),
      quarter ? 0.037 : hour ? 0.022 : 0.012,
      0.012,
      ink,
    );
  }
  const hours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  if (tier > 1)
    for (const h of hours) {
      const nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      const word = nums[h],
        theta = (h * Math.PI) / 6;
      const ux = Math.sin(theta) * 0.53,
        uy = Math.cos(theta) * 0.53;
      for (const [i, g] of [...word].entries()) {
        const u = ux + (i - (word.length - 1) * 0.5) * 0.074;
        const v = uy - 0.062;
        const stroke = (a, b, c, d) =>
          beam(out, 'plate', P(u + a, v + b), P(u + c, v + d), 0.014, 0.013, ink);
        if (g === 'I') stroke(0, 0, 0, 0.133);
        if (g === 'V') {
          stroke(-0.033, 0.133, 0, 0);
          stroke(0, 0, 0.033, 0.133);
        }
        if (g === 'X') {
          stroke(-0.033, 0, 0.033, 0.133);
          stroke(0.033, 0, -0.033, 0.133);
        }
      }
    }
  beam(out, 'plate', P(0, 0), radial(Math.PI * 1.685, 0.322), 0.052, 0.022, ink);
  beam(out, 'plate', P(0, 0), radial(Math.PI * 0.326, 0.499), 0.036, 0.024, ink);
  if (tier > 0) dial(out, f, x, y, 0.055, 0.158, ink, 12);
}

function bells(out, tier) {
  if (tier < 1) return;
  beam(out, 'wood', P(-3.044, 17.144, 0.175), P(2.88, 17.144, 0.175), 0.312, 0.268, wood);
  box(out, 'wood', -0.086, 0.093, -1.173, 1.248, 14.44, 17.858, dark);
  box(out, 'wood', -0.693, 0.676, -0.829, -0.704, 14.422, 17.862, dark);

  for (const [x, v, s] of [
    [-0.813, 0.221, 1.0],
    [0.758, 0.166, 0.77],
  ]) {
    const profile = [
      [0.13, 17.01],
      [0.291, 16.747],
      [0.314, 16.449],
      [0.382, 16.065],
      [0.591, 15.741],
    ].map(([r, y]) => [r * s, 17 - (17 - y) * s]);
    const N = tier > 1 ? 18 : 12;
    const p = ([r, y], i) => [
      x + r * Math.cos((i * Math.PI * 2) / N),
      y,
      v + r * Math.sin((i * Math.PI * 2) / N),
    ];
    for (let i = 1; i < profile.length; i++)
      for (let j = 0; j < N; j++)
        Q(
          out,
          'slate',
          [p(profile[i - 1], j + 1), p(profile[i - 1], j), p(profile[i], j), p(profile[i], j + 1)],
          tint(roof, -0.159),
        );
  }
}

function baroqueRoof(out, tier) {
  const pitch = [4, 11, 15, 21][tier],
    peak = tower.pediment;
  const eave = (t) => {
    const x = (t - 0.5) * 3.12;
    return tower.eave + (peak - tower.eave) * Math.sqrt(Math.max(0, 1 - x * x));
  };
  const circle = (i, t, r, y) => {
    const [x, z] = placeAlong(i, t),
      len = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    const radians = Math.PI / 4;
    const delta = angle - Math.round(angle / radians) * radians;
    const r0 = y === spire.attic ? (r * Math.cos(Math.PI / 8)) / Math.cos(delta) : r;
    return [(r0 * x) / len, y, (r0 * z) / len];
  };
  const miter = (i, t, y, d) => {
    const f = frames[i],
      point = f.P(t * f.length, y, d);
    if (t === 0 || t === 1) {
      const normal = frames[(i + (t === 0 ? 3 : 1)) % 4].normal;
      point[0] += normal[0] * d;
      point[2] += normal[1] * d;
    }
    return point;
  };
  for (const [i, f] of frames.entries()) {
    clock(out, f, tier);
    for (let j = 0; j < pitch; j++) {
      const a = j / pitch,
        b = (j + 1) / pitch,
        ay = eave(a),
        by = eave(b);
      const u = a * f.length,
        v = b * f.length;
      const A = f.P(u, tower.eave, 0),
        B = f.P(v, tower.eave, 0);
      if (ay > tower.eave + 0.006 && by > tower.eave + 0.006)
        quad4(out, 'lime', A, B, f.P(v, by, 0), f.P(u, ay, 0), pale);
      else if (ay > tower.eave + 0.006) tri(out, 'lime', A, B, f.P(u, ay, 0), pale);
      else if (by > tower.eave + 0.006) tri(out, 'lime', A, B, f.P(v, by, 0), pale);
      for (const [h, d, c] of [
        [0.115, 0.179, weather],
        [0.111, 0.284, cornice],
        [0.046, 0.337, pale],
      ]) {
        quad4(
          out,
          'trim',
          miter(i, a, ay + h - 0.102, d),
          miter(i, b, by + h - 0.102, d),
          miter(i, b, by + h, d),
          miter(i, a, ay + h, d),
          c,
        );
      }
      const a0 = miter(i, a, ay + 0.123, 0.391),
        b0 = miter(i, b, by + 0.123, 0.391);
      const a1 = P(...circle(i, a, 2.38, spire.shoulder)),
        b1 = P(...circle(i, b, 2.38, spire.shoulder));
      const a2 = P(...circle(i, a, 1.63, spire.attic)),
        b2 = P(...circle(i, b, 1.63, spire.attic));
      quad4(out, 'slate', a0, b0, b1, a1, tint(roof, ((i % 3) - 1) * 0.016));
      quad4(out, 'slate', a1, b1, b2, a2, tint(roof, ((i % 3) - 1) * 0.027));
      if (tier > 1 && j % 2 === 0) {
        beam(out, 'slate', a0, a1, 0.024, 0.041, tint(ridge, 0.025));
        beam(out, 'slate', a1, a2, 0.023, 0.04, ridge);
      }
    }
  }
}

function spireCrown(out, tier) {
  const sides = 8;
  const section = (r, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (Math.PI * (i + 0.5)) / 4;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
  const rows = [
    [1.63, spire.attic],
    [1.287, spire.drumBase],
    [1.49, spire.drumBase + 0.289],
    [1.271, spire.drumTop],
    [0.166, spire.apex],
  ];
  prism(
    out,
    'slate',
    section(1.651, spire.attic).map(([x, , z]) => [x, z]),
    spire.attic - 0.062,
    spire.attic + 0.006,
    ridge,
  );
  for (let j = 1; j < rows.length; j++) {
    const A = section(...rows[j - 1]),
      B = section(...rows[j]);
    for (let s = 0; s < sides; s++) {
      const k = (s + 1) % sides,
        c = tint(roof, ((s % 4) - 1) * 0.019 - j * 0.011);
      Q(out, 'slate', [A[s], A[k], B[k], B[s]], c);
      if (tier > 0) {
        const f = F([A[s][0], A[s][2]], [A[k][0], A[k][2]]);
        if (j === 3) {
          fbox(
            out,
            'slate',
            f,
            0.24,
            f.length - 0.225,
            spire.drumBase + 0.54,
            spire.drumTop - 0.28,
            -0.13,
            0.024,
            ridge,
          );
          fbox(
            out,
            'slate',
            f,
            0.29,
            f.length - 0.275,
            spire.drumBase + 0.619,
            spire.drumTop - 0.346,
            -0.085,
            0.042,
            tint(roof, -0.061),
          );
        }
        if (j === 4) beam(out, 'slate', P(...A[s]), P(...B[s]), 0.045, 0.041, ridge);
      }
    }
  }
  box(out, 'slate', -0.101, 0.101, -0.1, 0.1, spire.apex - 0.046, spire.apex + 0.14, ridge);
  if (tier > 0) {
    beam(
      out,
      'slate',
      P(0, spire.apex + 0.112, 0),
      P(0, spire.apex + 1.276, 0),
      0.05,
      0.053,
      ridge,
    );
    const r = tier > 1 ? 0.154 : 0.116;
    box(out, 'trim', -r, r, -r, r, spire.apex + 0.518, spire.apex + 0.768, tint(old, -0.031));
    beam(
      out,
      'slate',
      P(-0.251, spire.apex + 1.124, 0),
      P(0.231, spire.apex + 1.124, 0),
      0.035,
      0.036,
      ridge,
    );
  }
}

function stairShelter(out, tier) {
  const { uStart, uEnd, vNear, vFar, bottom, upper } = stair;
  const count = [5, 14, 19, 22][tier],
    step = (uEnd - uStart) / count;
  for (let i = 0; i < count; i++) {
    const u = uStart + i * step,
      y = blend(bottom, upper, i / count);
    box(
      out,
      'wood',
      u,
      u + step + 0.018,
      vFar + 0.131,
      vNear - 0.14,
      y - 0.142,
      y + 0.025,
      tint(wood, ((i * 7) % 9) * 0.009),
    );
  }
  box(
    out,
    'wood',
    uEnd - 0.106,
    uEnd + 0.329,
    vFar + 0.052,
    vNear - 0.061,
    upper - 0.194,
    upper,
    wood,
  );
  const legs = [0, 0.441, 1.0],
    side = (y, t) => blend(bottom + y, upper + y, t);
  for (const v of [vNear - 0.089, vFar + 0.104]) {
    beam(out, 'wood', P(uStart, bottom - 0.205, v), P(uEnd, upper - 0.279, v), 0.241, 0.23, dark);
    beam(out, 'wood', P(uStart, bottom + 1.038, v), P(uEnd, upper + 1.037, v), 0.094, 0.116, wood);
    for (const t of legs) {
      const u = blend(uStart, uEnd, t);
      beam(
        out,
        'wood',
        P(u, t === 0 ? bottom - 0.751 : side(-0.46, t), v),
        P(u, side(2.097, t), v),
        0.184,
        0.163,
        dark,
      );
    }
    if (tier > 0)
      for (const t of [0.142, 0.25, 0.358, 0.527, 0.679, 0.815, 0.925]) {
        const x = blend(uStart, uEnd, t);
        beam(out, 'wood', P(x, side(0.143, t), v), P(x, side(1.08, t), v), 0.063, 0.066, wood);
      }
  }
  const y = (t) => side(2.115, t),
    ridgeY = (t) => side(2.901, t),
    v = (vFar + vNear) * 0.5;
  const L = [uStart - 0.192, y(0), vFar - 0.21],
    R = [uStart - 0.192, y(0), vNear + 0.232],
    C = [uStart - 0.193, ridgeY(0), v];
  const S = [uEnd + 0.439, y(1), vFar - 0.21],
    T = [uEnd + 0.439, y(1), vNear + 0.232],
    D = [uEnd + 0.439, ridgeY(1), v];
  Q(out, 'tile', [L, S, D, C], tint(tile, -0.037));
  Q(out, 'tile', [T, R, C, D], tile);
  const beneath = ([u, y, v]) => [u, y - 0.073, v];
  Q(out, 'wood', [C, D, S, L].map(beneath), wood);
  Q(out, 'wood', [D, C, R, T].map(beneath), wood);
  Q(out, 'wood', [L, S, beneath(S), beneath(L)], dark);
  Q(out, 'wood', [T, R, beneath(R), beneath(T)], dark);
  tri(out, 'wood', P(...T), P(...S), P(...D), dark);
  if (tier > 0) {
    const u = blend(uStart, uEnd, 0.704),
      end = uEnd + 0.226;
    const lower = side(0.004, 0.704),
      upperShelter = upper + 2.093;
    const boards = F([u, vFar + 0.089], [end, vFar + 0.089]);
    const A = [u, lower, vFar + 0.089],
      B = [end, upper - 0.036, vFar + 0.089];
    const C = [end, upperShelter, vFar + 0.089],
      D = [u, side(2.045, 0.704), vFar + 0.089];
    Q(out, 'wood', [A, B, C, D], tint(wood, -0.099));
    Q(out, 'wood', [D, C, B, A], dark);
    if (tier > 1) {
      for (let j = 1; j < 10; j++) {
        const t = j / 10;
        const bx = boards.length * t,
          y = blend(lower, upper - 0.036, t);
        fbox(
          out,
          'wood',
          boards,
          bx - 0.019,
          bx + 0.024,
          y + 0.027,
          y + 1.987,
          -0.038,
          0.041,
          tint(wood, ((j % 4) - 1) * 0.013),
        );
      }
    }
  }
  if (tier > 0) beam(out, 'tile', P(...C), P(...D), 0.108, 0.104, tint(tile, -0.047));
  const d0 = uEnd - 1.161,
    d1 = uEnd + 0.365;
  const rear = (u) =>
    blend(northwest[1], northeast[1], (u - northwest[0]) / (northeast[0] - northwest[0]));
  const door = F([d0, rear(d0)], [d1, rear(d1)]);
  fbox(
    out,
    'trim',
    door,
    0.069,
    door.length - 0.069,
    upper + 0.026,
    upper + 2.163,
    -0.046,
    0.075,
    weather,
  );
  fbox(
    out,
    'wood',
    door,
    0.162,
    door.length - 0.162,
    upper + 0.067,
    upper + 2.019,
    0.068,
    0.091,
    dark,
  );
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  frieze(out, tier);
  for (const f of frames) bellArch(out, f, tier);
  bells(out, tier);
  baroqueRoof(out, tier);
  spireCrown(out, tier);
  stairShelter(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
