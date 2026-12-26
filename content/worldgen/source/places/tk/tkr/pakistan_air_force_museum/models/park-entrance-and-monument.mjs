/** The stepped gate with its two propeller aircraft, and the ring of memorial pillars. */
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { disc, slab, solid } from './archives-gallery.mjs';

const palette = {
  cream: rgb('d2bd86'),
  oxide: rgb('8f4a37'),
  red: rgb('b03a30'),
  glass: rgb('3f4b4c'),
  paved: rgb('a39a8a'),
  camouflage: rgb('76877f'),
  steel: rgb('9aa3a0'),
  hub: rgb('a03a2c'),
  emblem: rgb('2f6f9a'),
  pillar: rgb('d8cda9'),
  plaque: rgb('c0b48f'),
  portrait: rgb('4a4236'),
  step: rgb('b0a186'),
  granite: rgb('20262f'),
  plinth: rgb('15181c'),
  gold: rgb('c8a44e'),
};

/** One aircraft on two posts, its nose up and turned toward the road. */
function aircraft(out, x, y, lod) {
  const nose = [0.69, 0.452, -0.567],
    wing = [-0.695, 0.397, -0.53],
    up = [-0.015, 0.791, 0.612];
  const at = (a, b, c) =>
    [0, 1, 2].map((i) => [x, y + 1.12, 0][i] + nose[i] * a + wing[i] * b + up[i] * c);
  const sides = lod > 2 ? 8 : 4;
  const ring = (a, radius) => disc(0, 0, radius, sides).map(([b, c]) => at(a, b, c));
  const hull = [
    [-1.35, 0.05],
    [-0.5, 0.16],
    [0.45, 0.22],
    [1.02, 0.2],
    [1.16, 0.06],
  ];
  for (let i = 1; i < hull.length; i++)
    solid(out, 'trim', ring(...hull[i - 1]), ring(...hull[i]), palette.camouflage);
  const plate = (outline, low, high) =>
    solid(
      out,
      'trim',
      outline.map(([a, b]) => at(a, b, low)),
      outline.map(([a, b]) => at(a, b, high)),
      palette.camouflage,
    );
  plate(
    [
      [0.66, 0],
      [0.56, -0.8],
      [0.34, -1.36],
      [0.16, -1.42],
      [0.06, -0.85],
      [0, 0],
      [0.06, 0.85],
      [0.16, 1.42],
      [0.34, 1.36],
      [0.56, 0.8],
    ],
    -0.13,
    -0.07,
  );
  plate(
    [
      [-0.92, 0],
      [-1.05, -0.46],
      [-1.26, -0.46],
      [-1.3, 0],
      [-1.26, 0.46],
      [-1.05, 0.46],
    ],
    0,
    0.04,
  );
  const fin = [
    [-0.92, 0.03],
    [-1.12, 0.42],
    [-1.32, 0.4],
    [-1.34, 0.02],
  ];
  solid(
    out,
    'trim',
    fin.map(([a, c]) => at(a, -0.02, c)),
    fin.map(([a, c]) => at(a, 0.02, c)),
    palette.camouflage,
  );
  if (lod > 2)
    for (let i = 0; i < 3; i++) {
      const t = 0.5 + (Math.PI * 2 * i) / 3,
        b = Math.cos(t),
        c = Math.sin(t);
      const blade = [
        [0.04, -0.04],
        [0.42, -0.03],
        [0.42, 0.03],
        [0.04, 0.04],
      ];
      const turn = (a) => blade.map(([l, w]) => at(a, b * l - c * w, c * l + b * w));
      solid(out, 'trim', turn(1.13), turn(1.16), palette.hub);
    }
  for (const [a, top] of [
    [0.42, 0.92],
    [-1.05, 0.55],
  ]) {
    const [px, , pz] = at(a, 0, 0);
    box(
      out,
      'trim',
      [px - 0.035, y - 0.05, pz - 0.035],
      [px + 0.035, y + top, pz + 0.035],
      palette.steel,
    );
  }
}

export function buildPublicEntrance(
  out,
  { center, heading, floor, width, depth, wallHeight },
  lod,
) {
  const r = transform(out, heading, [center[0], floor, center[1]]);
  const w = width / 2,
    d = depth / 2;
  const crown = wallHeight;
  box(r, 'stone', [-w - 0.7, -3, -d - 1.2], [w + 0.7, 0.02, d + 1.2], palette.paved);
  // Layered terracotta edge that leans out over a cream beam or booth.
  const edge = (left, right, deep, top, rise) => {
    const steps = lod > 1 ? 3 : 1;
    for (let i = 0; i < steps; i++) {
      const lean = lod > 1 ? 0.08 + 0.07 * i : 0.18;
      box(
        r,
        'trim',
        [left - lean, top - rise + (rise * i) / steps, -deep - lean],
        [right + lean, top - rise + (rise * (i + 1)) / steps, deep + lean],
        palette.oxide,
      );
    }
  };
  for (const s of [-1, 1]) {
    const range = (a, b) => [s * a, s * b].toSorted((p, q) => p - q);
    const [left, right] = range(w - 2.8, w);
    box(r, 'wall', [left, 0, -d], [right, crown - 1.38, d], palette.cream);
    edge(left, right, d, crown - 0.93, 0.45);
    if (lod > 0)
      box(r, 'trim', [left - 0.03, 0, -d - 0.03], [right + 0.03, 0.2, d + 0.03], palette.oxide);
    if (lod > 0)
      for (const z of [-d, d]) {
        const x = s * (w - 1.15);
        box(r, 'trim', [x - 0.5, 1, z - 0.03], [x + 0.5, 2.05, z + 0.03], palette.glass);
      }
    const beam = range(3.3, 7.1);
    box(r, 'wall', [beam[0], crown - 1.43, -0.75], [beam[1], crown - 0.9, 0.75], palette.cream);
    edge(...beam, 0.75, crown - 0.46, 0.45);
    for (const [x, half] of [
      [3.02, 0.22],
      [4.24, 0.18],
    ])
      for (const z of lod > 0 ? [-0.52, 0.52] : [0])
        box(
          r,
          'wall',
          [s * x - half, 0, z - (lod > 0 ? 0.22 : 0.7)],
          [s * x + half, crown - 1.38, z + (lod > 0 ? 0.22 : 0.7)],
          palette.cream,
        );
    if (lod > 1) {
      for (const [a, b] of [
        [0.06, 2.78],
        [4.45, w - 2.82],
      ]) {
        const [x0, x1] = range(a, b);
        for (const y of [0.15, 1.05, 2.05])
          box(r, 'trim', [x0, y, -0.03], [x1, y + 0.06, 0.03], palette.red);
        const bars = lod > 2 ? 16 : 8;
        for (let i = 0; i <= bars; i++) {
          const x = x0 + ((x1 - x0) * i) / bars;
          box(r, 'trim', [x - 0.018, 0.1, -0.02], [x + 0.018, 2.12, 0.02], palette.red);
        }
      }
    }
  }
  box(r, 'wall', [-3.28, crown - 1.4, -0.85], [3.28, crown - 0.2, 0.85], palette.cream);
  edge(-3.28, 3.28, 0.85, crown, 0.24);
  if (lod > 0) {
    slab(r, 'trim', disc(0, crown - 0.75, 0.33, 14), 0.84, 0.9, palette.emblem);
    aircraft(r, 1.55, crown, lod);
    aircraft(r, -1.75, crown, lod);
  }
}

/** Upper edge of a granite blade, rising in a curve from its low side to its high side. */
const blade = (left, right, low, high, base, steps) => [
  [left, base],
  [right, base],
  ...Array.from({ length: steps + 1 }, (_, i) => {
    const t = 1 - i / steps;
    return [left + (right - left) * t, low + (high - low) * (1 - (1 - t) * (1 - t))];
  }),
];

export function buildMartyrsMonument(
  out,
  { center, heading, floor, pillars, radius, spread, wallHeight, crown, steps, platformRadius },
  lod,
) {
  const r = transform(out, heading, [center[0], floor, center[1]]);
  const round = [12, 18, 40, 56][lod];
  const drum = (size, low, high, slot, color) =>
    solid(
      r,
      slot,
      disc(0, 0, size, round).map(([x, z]) => [x, low, z]),
      disc(0, 0, size, round).map(([x, z]) => [x, high, z]),
      color,
    );
  for (let i = 0; i < (lod > 1 ? steps : 1); i++)
    drum(platformRadius + 0.4 * i, -1.6, -0.15 * i, 'stone', palette.step);
  // The pillars stand on an open ring behind the stele, and a curved beam joins them.
  const seat = (angle, out_, side = 0) => [
    Math.sin(angle) * out_ + Math.cos(angle) * side,
    Math.cos(angle) * out_ - Math.sin(angle) * side,
  ];
  const block = (angle, half, low, high, slot, color, near = -half, far = half) => {
    const ring = [
      [near, -half],
      [near, half],
      [far, half],
      [far, -half],
    ].map(([a, b]) => seat(angle, radius + a, b));
    solid(
      r,
      slot,
      ring.map(([x, z]) => [x, low, z]),
      ring.map(([x, z]) => [x, high, z]),
      color,
    );
  };
  for (let i = 0; i < pillars; i++) {
    const angle = -spread + (2 * spread * i) / (pillars - 1);
    const half = i === 0 || i === pillars - 1 ? 0.76 : 0.66;
    block(angle, half, 0, wallHeight - 0.62, 'wall', palette.pillar);
    if (lod > 1) block(angle, half + 0.12, 0, 0.85, 'wall', palette.pillar);
    if (lod > 1) {
      block(angle, half + 0.08, wallHeight - 0.82, wallHeight - 0.62, 'wall', palette.pillar);
      const inner = -half - 0.03;
      block(angle, half - 0.12, 1.1, 3.55, 'trim', palette.plaque, inner, inner + 0.06);
      if (lod > 2)
        for (const side of [-0.24, 0.24]) {
          const [x, z] = seat(angle, radius - half - 0.05, side);
          box(r, 'trim', [x - 0.12, 3.75, z - 0.12], [x + 0.12, 4.15, z + 0.12], palette.portrait);
        }
    }
  }
  const parts = [6, 9, 18, 27][lod],
    reach = spread + 0.85 / radius;
  const arc = (near, far, low, high) => {
    for (let i = 0; i < parts; i++) {
      const [a, b] = [i, i + 1].map((k) => -reach + (2 * reach * k) / parts);
      const ring = [seat(a, near), seat(a, far), seat(b, far), seat(b, near)];
      solid(
        r,
        'wall',
        ring.map(([x, z]) => [x, low, z]),
        ring.map(([x, z]) => [x, high, z]),
        palette.pillar,
      );
    }
  };
  arc(radius - 0.74, radius + 0.74, wallHeight - 0.64, wallHeight - (lod > 1 ? 0.16 : 0));
  if (lod > 1) arc(radius - 0.88, radius + 0.88, wallHeight - 0.18, wallHeight);
  for (let i = 0; i < (lod > 1 ? 3 : 1); i++)
    drum(4.75 - 0.4 * i, -0.1, 0.17 * (lod > 1 ? i + 1 : 3), 'stone', palette.plinth);
  const curve = lod > 1 ? 6 : 2;
  slab(
    r,
    'trim',
    blade(-1.1, 1.1, crown - 1.05, crown, 0.45, curve).map(([x, y]) => [-x, y]),
    -0.35,
    0.35,
    palette.granite,
  );
  for (const [s, low, high] of [
    [1, 3.5, 4.3],
    [-1, 5.1, 5.9],
  ]) {
    const wing = transform(r, s * -0.7, [s * 1.0, 0, 0.1]);
    slab(wing, 'trim', blade(s * 1.35, 0, low, high, 0.45, curve), -0.3, 0.3, palette.granite);
  }
  if (lod > 1) {
    slab(r, 'trim', disc(0, crown - 1.55, 0.42, 10), -0.4, -0.33, palette.gold);
    const lines = lod > 2 ? 7 : 4;
    for (let i = 0; i < lines; i++) {
      const y = 1.6 + (3.2 * i) / (lines - 1),
        half = i % 2 ? 0.5 : 0.75;
      box(r, 'trim', [-half, y, -0.38], [half, y + 0.12, -0.34], palette.gold);
    }
  }
}
