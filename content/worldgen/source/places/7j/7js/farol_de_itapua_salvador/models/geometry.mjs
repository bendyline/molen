import {
  beam,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.92, metallic: 0 },
  red: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.02 },
  white: { graph: 'metal_painted', slot: 'wall', roughness: 0.73, metallic: 0.02 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.1 },
};

const red = [0.52, 0.06, 0.06];
const white = [0.86, 0.84, 0.77];
const iron = [0.25, 0.1, 0.09];
const glazing = [0.14, 0.24, 0.27];
const lens = [0.35, 0.5, 0.47];
const masonry = [0.7, 0.68, 0.61];
const tide = [0.3, 0.29, 0.26];

// The round masonry pier: its top carries the tower, its foot goes below the beach and below the sea.
const deck = 4.4;
const pierRadius = 3.7;
const foot = -6.2;
// The walkway ashore, along +Z.
const halfWidth = 1.15;
const shore = 36.4;
const arches = [
  [5.5, 11.9],
  [13.7, 20.1],
];
const archCrown = 2.65;
const rampTop = 26.5;

function ring(y, r, sides) {
  return Array.from({ length: sides }, (_, i) => {
    const t = (-2 * Math.PI * (i + 0.5)) / sides;
    return [r * Math.cos(t), y, r * Math.sin(t)];
  });
}

const drum = (out, material, lo, hi, r0, r1, sides, color) =>
  loft(out, material, [ring(lo, r0, sides), ring(hi, r1, sides)], color);

/** A solid walkway wall with open arches: top, both sides, soffits and the shore end. */
function walkway(out, steps) {
  const start = pierRadius - 0.6;
  const line = [[start, foot]];
  for (const [z0, z1] of arches) {
    line.push([z0, foot], [z0, 0]);
    for (let i = 1; i < steps; i++) {
      const t = Math.PI * (1 - i / steps);
      line.push([(z0 + z1) / 2 + ((z1 - z0) / 2) * Math.cos(t), archCrown * Math.sin(t)]);
    }
    line.push([z1, 0], [z1, foot]);
  }
  line.push([rampTop, foot], [shore, foot]);
  const top = (z) =>
    z <= rampTop ? deck : deck + ((0.25 - deck) * (z - rampTop)) / (shore - rampTop);
  const w = halfWidth;
  for (let i = 0; i + 1 < line.length; i++) {
    const [z0, y0] = line[i];
    const [z1, y1] = line[i + 1];
    if (z1 > z0) {
      quad(
        out,
        'concrete',
        [
          [w, y0, z1 > z0 ? z0 : z1],
          [w, top(z0), z0],
          [w, top(z1), z1],
          [w, y1, z1],
        ],
        [1, 0, 0],
        masonry,
      );
      quad(
        out,
        'concrete',
        [
          [-w, y0, z0],
          [-w, y1, z1],
          [-w, top(z1), z1],
          [-w, top(z0), z0],
        ],
        [-1, 0, 0],
        masonry,
      );
    }
    if (y0 === foot && y1 === foot) continue;
    const n = [0, -(z1 - z0), y1 - y0];
    const d = Math.hypot(...n);
    quad(
      out,
      'concrete',
      [
        [-w, y0, z0],
        [w, y0, z0],
        [w, y1, z1],
        [-w, y1, z1],
      ],
      n.map((v) => v / d),
      masonry,
    );
  }
  quad(
    out,
    'concrete',
    [
      [-w, deck, start],
      [-w, deck, rampTop],
      [w, deck, rampTop],
      [w, deck, start],
    ],
    [0, 1, 0],
    masonry,
  );
  const fall = [0, shore - rampTop, deck - 0.25];
  const f = Math.hypot(...fall);
  quad(
    out,
    'concrete',
    [
      [-w, deck, rampTop],
      [-w, 0.25, shore],
      [w, 0.25, shore],
      [w, deck, rampTop],
    ],
    fall.map((v) => v / f),
    masonry,
  );
  quad(
    out,
    'concrete',
    [
      [-w, foot, shore],
      [w, foot, shore],
      [w, 0.25, shore],
      [-w, 0.25, shore],
    ],
    [0, 0, 1],
    masonry,
  );
}

function lighthouse(out, detail) {
  const sides = [14, 24, 32][detail];
  drum(out, 'concrete', foot, 0.75, pierRadius + 0.05, pierRadius + 0.05, sides, tide);
  drum(out, 'concrete', 0.74, deck, pierRadius, pierRadius, sides, masonry);
  walkway(out, [6, 10, 14][detail]);
  // Bands measured from the open photographs, scaled to the published 21 m tower.
  const at = (y) => deck + y;
  const profile = [
    [0, 2.1, 'red'],
    [0.6, 2.07, 'white'],
    [5.4, 1.9, 'red'],
    [9.65, 1.75, 'white'],
    [14.7, 1.58],
  ];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, r0, material] = profile[i];
    const [y1, r1] = profile[i + 1];
    drum(
      out,
      material,
      at(y0) - (i ? 0 : 0.05),
      at(y1),
      r0,
      r1,
      sides,
      material === 'red' ? red : white,
    );
  }
  // Gallery, red watch room, lantern with its lens, dome, ball and rod.
  drum(out, 'white', at(14.55), at(14.72), 2.26, 2.3, sides, white);
  drum(out, 'red', at(14.7), at(17.1), 1.45, 1.42, sides, red);
  drum(out, 'white', at(17.08), at(17.3), 1.74, 1.74, sides, white);
  if (detail) {
    drum(out, 'glass', at(17.28), at(18.35), 0.42, 0.36, 8, lens);
    for (let i = 0; i < 10; i++) {
      const p = (r, y) => [
        r * Math.cos((i / 10) * Math.PI * 2),
        y,
        r * Math.sin((i / 10) * Math.PI * 2),
      ];
      beam(out, 'white', p(1.4, at(17.25)), p(1.36, at(19.0)), 0.1, 0.1, white);
    }
  } else drum(out, 'glass', at(17.28), at(19.0), 1.36, 1.34, 10, glazing);
  drum(out, 'white', at(18.95), at(19.12), 1.52, 1.5, [10, 20, 20][detail], white);
  const dome = [
    [19.1, 1.42],
    [19.55, 1.28],
    [19.95, 0.92],
    [20.2, 0.4],
    [20.42, 0.16],
  ];
  loft(
    out,
    'red',
    dome.map(([y, r]) => ring(at(y), r, [10, 16, 24][detail])),
    red,
  );
  if (detail) sphere(out, 'red', [0, at(20.7), 0], [0.3, 0.3, 0.3], red, 10, 6);
  else drum(out, 'red', at(20.4), at(21), 0.26, 0.2, 6, red);
  tube(out, 'iron', [0, at(20.95), 0], [0, at(22), 0], 0.045, iron, detail ? 6 : 3);

  const posts = [8, 12, 16][detail];
  for (let i = 0; i < posts; i++) {
    const p = (k, r, y) => [
      r * Math.cos((k / posts) * Math.PI * 2),
      y,
      r * Math.sin((k / posts) * Math.PI * 2),
    ];
    beam(out, 'iron', p(i, 2.22, at(14.7)), p(i, 2.22, at(15.75)), 0.06, 0.06, iron);
    beam(out, 'iron', p(i, 2.22, at(15.75)), p(i + 1, 2.22, at(15.75)), 0.08, 0.08, iron);
    if (detail === 2) {
      beam(out, 'iron', p(i, 2.22, at(14.75)), p(i + 1, 2.22, at(15.72)), 0.035, 0.035, iron);
      beam(out, 'iron', p(i + 1, 2.22, at(14.75)), p(i, 2.22, at(15.72)), 0.035, 0.035, iron);
    }
  }
  if (!detail) return;
  for (let i = 0; i < 8; i++) {
    const p = (r, y) => [
      r * Math.cos(((i + 0.5) / 8) * Math.PI * 2),
      y,
      r * Math.sin(((i + 0.5) / 8) * Math.PI * 2),
    ];
    beam(out, 'white', p(1.56, at(13.75)), p(2.16, at(14.56)), 0.12, 0.14, white);
  }
  // The door house faces the walkway; four windows climb the shaft.
  box(out, 'white', [-0.75, deck - 0.02, 1.7], [0.75, at(2.1), 2.5], white);
  box(out, 'iron', [-0.45, deck + 0.02, 2.46], [0.45, at(1.8), 2.54], iron);
  const window = (dir, y, r) => {
    const across = [dir[1], -dir[0]];
    const lay = (u, v, h, material, color) => {
      const corner = (s, k) => [dir[0] * k + across[0] * u * s, dir[1] * k + across[1] * u * s];
      const [a, b] = [corner(-1, v), corner(1, r - 0.3)];
      const lo = [Math.min(a[0], b[0]), at(y - h), Math.min(a[1], b[1])];
      const hi = [Math.max(a[0], b[0]), at(y + h), Math.max(a[1], b[1])];
      box(out, material, lo, hi, color);
    };
    lay(0.42, r + 0.06, 0.62, 'white', white);
    lay(0.3, r + 0.1, 0.5, 'glass', glazing);
  };
  window([1, 0], 4.75, 1.93);
  window([-1, 0], 4.75, 1.93);
  window([0, -1], 8.85, 1.78);
  window([0, 1], 13.1, 1.64);
}

export const buildSkyline = (out) => lighthouse(out, 0);
export const buildDistrict = (out) => lighthouse(out, 1);
export const buildMaster = (out) => lighthouse(out, 2);
