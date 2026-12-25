/**
 * Colombo Fort Clock Tower as it stands today: a brown rusticated base open on four sides, a
 * cream shaft with toothed brown quoins, louvred round-headed lights, four dials, a bracketed
 * cornice and the glazed lighthouse lantern under a gilded dome.
 *
 * Proportions come from the open photographs listed in reference-rights/open-review.md. The scale
 * rests on two published figures that agree with each other: the 29 m of the masonry tower and
 * the six-foot dial.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'stucco', slot: 'wall', roughness: 0.86, metallic: 0 },
  blocks: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  gilt: { graph: 'metal_painted', slot: 'roof', roughness: 0.46, metallic: 0.2 },
  louvre: { graph: 'metal_painted', slot: 'trim', roughness: 0.78, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.2, metallic: 0.15 },
  clock: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.7, metallic: 0 },
};

const plaster = rgb('e8dcc4');
const cream = rgb('e6ddc9');
const joint = rgb('d9cdb6');
const brown = rgb('925f50');
const quoin = rgb('9a6656');
const gilt = rgb('d2ab3c');
const louvre = rgb('3a2623');
const slat = rgb('593b34');
const glass = rgb('a9bcc2');
const lens = rgb('7d9298');
const white = rgb('f1ede0');
const black = rgb('23211e');

// Half widths of the square stages and the heights read off the photographs, in metres.
const BASE = 2.95;
const CHAMBER = 1.75;
const SHAFT = 2.82;
const SPRING = 3.02;
const OPEN = 0.86;
const BASE_TOP = 4.74;
const SHAFT_FOOT = 5.62;
const SHAFT_HEAD = 27.62;
const GALLERY = 29.05;
const TOP = 36.8;

const square = (r) => [
  [-r, r],
  [r, r],
  [r, -r],
  [-r, -r],
];
/** Facade k (0 front, then counterclockwise) of a centred square; u = 0 is the wall's middle. */
function side(r, k) {
  const s = square(r);
  const face = wallFace(s[k], s[(k + 1) % 4]);
  return { ...face, P: (u, y, d = 0) => face.P(u + r, y, d) };
}
const stage = (out, slot, r, y0, y1, color) => box(out, slot, [-r, y0, -r], [r, y1, r], color);

/** One wall of the open base: outer and inner face, the arch between them and its cream lining. */
function archedWall(out, k, detail) {
  const steps = [4, 8, 14][detail];
  const F = side(BASE, k);
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / steps;
    return [OPEN * Math.cos(a), SPRING + OPEN * Math.sin(a)];
  });
  const depth = BASE - CHAMBER;
  const wall = (half, d, inside) => {
    const face = (points, color, slot) => {
      const p = points.map(([u, y]) => F.P(u, y, d));
      quad4(out, slot, ...(inside ? p.reverse() : p), color);
    };
    const [slot, color] = inside ? ['plaster', cream] : ['blocks', brown];
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-half, -OPEN] : [OPEN, half];
      face(
        [
          [a, 0],
          [b, 0],
          [b, BASE_TOP],
          [a, BASE_TOP],
        ],
        color,
        slot,
      );
    }
    for (let i = 0; i < steps; i++) {
      const [p, q] = [arc[i], arc[i + 1]];
      face([p, q, [q[0], BASE_TOP], [p[0], BASE_TOP]], color, slot);
    }
  };
  wall(BASE, 0, false);
  wall(CHAMBER, -depth, true);
  // Jambs and vault, from the face of the surround through to the chamber.
  const path = [[-OPEN, 0], ...arc, [OPEN, 0]];
  for (let i = 0; i + 1 < path.length; i++) {
    const [p, q] = [path[i], path[i + 1]];
    quad4(
      out,
      'plaster',
      F.P(...p, 0.07),
      F.P(...p, -depth),
      F.P(...q, -depth),
      F.P(...q, 0.07),
      cream,
    );
  }
  // The surround: a flat ring, 0.5 m wide, standing 7 cm proud.
  const grow = (OPEN + 0.5) / OPEN;
  const outer = [
    [-OPEN * grow, 0],
    ...arc.map(([u, y]) => [u * grow, SPRING + (y - SPRING) * grow]),
    [OPEN * grow, 0],
  ];
  for (let i = 0; i + 1 < path.length; i++) {
    const [p, q, r, s] = [path[i], path[i + 1], outer[i + 1], outer[i]];
    quad4(out, 'trim', F.P(...p, 0.07), F.P(...q, 0.07), F.P(...r, 0.07), F.P(...s, 0.07), cream);
    if (detail > 0)
      quad4(out, 'trim', F.P(...s, 0.07), F.P(...r, 0.07), F.P(...r, 0), F.P(...s, 0), cream);
  }
  // The string course at the springing.
  for (const [a, b] of [
    [-BASE - 0.08, -OPEN * grow],
    [OPEN * grow, BASE + 0.08],
  ])
    fbox(out, 'trim', F, a, b, SPRING - 0.02, SPRING + 0.2, 0, 0.08, cream);
  if (detail === 0) return;
  // Painted joints of the rustication, 3 cm proud of the blocks.
  const line = (u0, u1, y0, y1) =>
    quad4(
      out,
      'clock',
      F.P(u0, y0, 0.03),
      F.P(u1, y0, 0.03),
      F.P(u1, y1, 0.03),
      F.P(u0, y1, 0.03),
      joint,
    );
  const w = 0.055;
  const edge = OPEN * grow;
  for (let i = 1; i <= 5; i++) {
    const y = 0.36 + i * 0.52;
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-BASE - 0.03, -edge] : [edge, BASE + 0.03];
      if (i < 5) line(a, b, y - w / 2, y + w / 2);
      if (detail === 2) {
        const u = s * (edge + (i % 2 ? 0.55 : 1.02));
        line(u - w / 2, u + w / 2, y - 0.52 + w / 2, y - w / 2);
      }
    }
  }
  if (detail < 2) return;
  for (const [i, y] of [3.72, 4.22].entries()) {
    const reach = Math.sqrt(2.02 ** 2 - (y - SPRING) ** 2);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-BASE - 0.03, -reach] : [reach, BASE + 0.03];
      line(a, b, y - w / 2, y + w / 2);
      const u = s * (i ? 2.42 : 2.2);
      line(u - w / 2, u + w / 2, y - 0.5 + w / 2, y - w / 2);
    }
  }
  for (let i = 1; i < 10; i++) {
    const a = (i * Math.PI) / 10;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const reach = Math.min(2.02, (BASE_TOP - SPRING) / s);
    const at = (r, t) => F.P(r * c - t * s, SPRING + r * s + t * c, 0.03);
    quad4(
      out,
      'clock',
      at(edge, w / 2),
      at(edge, -w / 2),
      at(reach, -w / 2),
      at(reach, w / 2),
      joint,
    );
  }
}

function base(out, detail) {
  // The foot goes 1.7 m into the sloping open terrain.
  stage(out, 'blocks', BASE + 0.1, -1.7, 0.04, brown);
  for (let k = 0; k < 4; k++) {
    archedWall(out, k, detail);
    const F = side(BASE, k);
    for (const [a, b] of [
      [-BASE - 0.1, -OPEN - 0.02],
      [OPEN + 0.02, BASE + 0.1],
    ])
      fbox(out, 'blocks', F, a, b, 0.04, 0.34, -0.02, 0.1, brown);
  }
  const c = CHAMBER;
  quad4(
    out,
    'plaster',
    [-c, BASE_TOP - 0.02, -c],
    [c, BASE_TOP - 0.02, -c],
    [c, BASE_TOP - 0.02, c],
    [-c, BASE_TOP - 0.02, c],
    cream,
  );
  // The iron stair that climbs through the chamber.
  if (detail > 0) beam(out, 'louvre', [-1.5, 0.1, -1.1], [1.5, 4.5, -1.1], 0.7, 0.16, black);
  stage(out, 'trim', BASE + 0.06, BASE_TOP, 5.12, cream);
  if (detail > 0) stage(out, 'trim', BASE + 0.18, 5.12, 5.34, cream);
  stage(out, 'trim', BASE + 0.32, detail > 0 ? 5.34 : 5.12, SHAFT_FOOT, cream);
}

function quoins(out, detail) {
  const teeth = [5, 10, 20][detail];
  const rise = (SHAFT_HEAD - SHAFT_FOOT) / teeth;
  for (let k = 0; k < 4; k++) {
    const F = side(SHAFT, k);
    for (const s of [-1, 1]) {
      const strip = (width, y0, y1) => {
        const [a, b] = s < 0 ? [-SHAFT - 0.04, -SHAFT + width] : [SHAFT - width, SHAFT + 0.04];
        if (detail === 2) fbox(out, 'blocks', F, a, b, y0, y1, 0, 0.04, quoin);
        else
          quad4(
            out,
            'blocks',
            F.P(a, y0, 0.04),
            F.P(b, y0, 0.04),
            F.P(b, y1, 0.04),
            F.P(a, y1, 0.04),
            quoin,
          );
      };
      const [narrow, wide] = [0.42, 0.78];
      for (let i = 0; i < teeth; i++) {
        const y = SHAFT_FOOT + i * rise;
        strip(wide, y, y + rise / 2);
        strip(narrow, y + rise / 2, y + rise);
      }
    }
  }
}

/** A row of louvred round-headed lights with cream shafts and hoods. */
function lights(out, F, count, y0, height, width, detail) {
  const pitch = width + 0.2;
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * pitch;
    if (detail < 2) {
      // Farther off: a cream hood with the dark louvres laid on it.
      const leaf = (w, h, d, slot, color) => {
        const spring = y0 + h - w / 2;
        const ring = [
          [-w / 2, y0],
          [w / 2, y0],
          [w / 2, spring],
          [w * 0.3, spring + w * 0.4],
          [-w * 0.3, spring + w * 0.4],
          [-w / 2, spring],
        ];
        const seen = detail === 0 ? [ring[0], ring[1], [w / 2, y0 + h], [-w / 2, y0 + h]] : ring;
        fan(
          out,
          slot,
          seen.map(([du, y]) => F.P(u + du, y, d)),
          color,
        );
      };
      if (detail > 0) leaf(width + 0.24, height + 0.12, 0.05, 'trim', cream);
      leaf(width, height, 0.1, 'louvre', louvre);
      continue;
    }
    opening(out, F, u, y0, width, height, {
      head: 'round',
      glassSlot: 'louvre',
      frameSlot: 'trim',
      glass: louvre,
      frame: cream,
      frameWidth: 0.1,
      frameDepth: 0.17,
      sill: false,
      transoms: 6,
      mullionColor: slat,
    });
    // Capitals where the hoods spring.
    for (const s of [-1, 1]) {
      const at = u + s * (width / 2 + 0.05);
      fbox(
        out,
        'trim',
        F,
        at - 0.1,
        at + 0.1,
        y0 + height - width / 2 - 0.16,
        y0 + height - width / 2,
        0,
        0.22,
        cream,
      );
    }
  }
}

function dial(out, F, detail) {
  const y = 21.55;
  const steps = [8, 14, 32][detail];
  const ring = (r, d) =>
    Array.from({ length: steps }, (_, i) => {
      const a = (i * 2 * Math.PI) / steps;
      return F.P(r * Math.cos(a), y + r * Math.sin(a), d);
    });
  const band = (r0, d0, r1, d1, slot, color) => {
    const [a, b] = [ring(r0, d0), ring(r1, d1)];
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      quad4(out, slot, a[i], a[j], b[j], b[i], color);
    }
  };
  if (detail > 0) {
    band(1.24, 0, 1.16, 0.12, 'trim', cream);
    band(1.16, 0.12, 0.98, 0.12, 'trim', cream);
    band(0.98, 0.12, 0.95, 0.04, 'trim', cream);
  }
  fan(out, 'clock', ring(0.96, 0.05), black);
  fan(out, 'clock', ring(0.86, 0.08), white);
  if (detail === 0) return;
  const mark = (a, r0, r1, width) => {
    const [c, s] = [Math.sin(a), Math.cos(a)];
    const p = (r, t) => F.P(r * c + t * s, y + r * s - t * c, 0.11);
    const t = width / 2;
    quad4(out, 'clock', p(r0, -t), p(r0, t), p(r1, t), p(r1, -t), black);
  };
  for (let i = 0; i < 12; i++) mark((i * Math.PI) / 6, 0.58, 0.8, detail === 2 ? 0.1 : 0.12);
  mark(-0.42, -0.14, 0.52, 0.09);
  mark(1.36, -0.18, 0.76, 0.06);
}

function crown(out, detail) {
  // Dentils, frieze and brackets are the same brown as the quoins; the cornice above is cream.
  stage(out, 'blocks', SHAFT + 0.14, SHAFT_HEAD, 28.0, brown);
  if (detail > 0)
    for (let k = 0; k < 4; k++) {
      const F = side(SHAFT, k);
      const teeth = 15;
      for (let i = 0; detail === 2 && i < teeth; i++) {
        const u = -SHAFT + ((i + 0.5) * 2 * SHAFT) / teeth;
        const h = SHAFT / teeth / 2;
        fbox(out, 'blocks', F, u - h, u + h, SHAFT_HEAD - 0.26, SHAFT_HEAD, 0, 0.12, brown, {
          bottom: true,
        });
      }
      const brackets = detail === 2 ? 8 : 5;
      for (let i = 0; i < brackets; i++) {
        const u = -SHAFT + 0.12 + (i * (2 * SHAFT - 0.24)) / (brackets - 1);
        fbox(out, 'blocks', F, u - 0.13, u + 0.13, 28.0, 28.42, 0, 0.6, brown, { bottom: true });
      }
    }
  stage(out, 'blocks', SHAFT + 0.05, 28.0, 28.42, brown);
  stage(out, 'trim', 3.52, 28.42, 28.72, cream);
  stage(out, 'trim', 3.68, 28.72, GALLERY, cream);
  const r = 2.72;
  for (let k = 0; k < 4; k++) {
    const F = side(r, k);
    if (detail === 0) {
      fbox(out, 'trim', F, -r, r, GALLERY, 30.2, -0.2, 0, cream);
      continue;
    }
    fbox(out, 'trim', F, -r, r, GALLERY, 29.24, -0.24, 0, cream);
    fbox(out, 'trim', F, -r, r, 30.02, 30.2, -0.26, 0.02, cream, { bottom: true });
    const count = detail === 2 ? 13 : 5;
    for (let i = 0; i < count; i++) {
      const u = -r + 0.62 + ((i + 0.5) * (2 * r - 1.24)) / count;
      tube(out, 'trim', F.P(u, 29.24, -0.12), F.P(u, 30.02, -0.12), 0.075, cream, 4);
    }
    const [x, z] = square(r - 0.18)[k];
    box(out, 'trim', [x - 0.27, GALLERY, z - 0.27], [x + 0.27, 30.3, z + 0.27], cream);
    box(out, 'trim', [x - 0.33, 30.3, z - 0.33], [x + 0.33, 30.42, z + 0.33], cream);
  }
}

function lantern(out, detail) {
  const sides = [8, 16, 24][detail];
  const c = [0, 0];
  const R = 2.12;
  const [foot, head] = [29.95, 33.1];
  lathe(
    out,
    'gilt',
    c,
    [
      [GALLERY, 2.02, 2.02],
      [29.8, 2.02, 2.02],
      [foot, R + 0.06, R + 0.06],
    ],
    sides,
    gilt,
  );
  lathe(
    out,
    'glass',
    c,
    [
      [foot, R, R],
      [head, R, R],
    ],
    sides,
    glass,
    { capTop: false },
  );
  if (detail > 0) {
    // Two families of gilded bars crossing in tall diamonds, and the lens seen between them.
    const bars = detail === 2 ? 12 : 8;
    const turn = (2 * Math.PI) / 6;
    const pieces = 4;
    const at = (a, t) => {
      const angle = a + turn * t;
      return [
        (R + 0.04) * Math.cos(angle),
        foot + (head - foot) * Math.abs(t),
        (R + 0.04) * Math.sin(angle),
      ];
    };
    for (let i = 0; i < bars; i++) {
      const a = (i * 2 * Math.PI) / bars;
      for (const s of [-1, 1])
        for (let j = 0; j < pieces; j++)
          beam(
            out,
            'gilt',
            at(a, (s * j) / pieces),
            at(a, (s * (j + 1)) / pieces),
            0.06,
            0.06,
            gilt,
          );
    }
    lathe(
      out,
      'glass',
      c,
      [
        [30.6, R + 0.012, R + 0.012],
        [32.0, R + 0.012, R + 0.012],
      ],
      sides,
      lens,
      { capTop: false },
    );
  }
  const dome =
    detail === 0
      ? [
          [head, 2.38],
          [34.1, 1.95],
          [34.85, 0.9],
          [35.0, 0.3],
        ]
      : [
          [head, 2.38],
          [33.28, 2.4],
          [33.75, 2.2],
          [34.2, 1.82],
          [34.55, 1.34],
          [34.8, 0.76],
          [34.92, 0.34],
          [35.12, 0.2],
          [35.2, 0.32],
          [35.42, 0.42],
          [35.64, 0.34],
          [35.8, 0.12],
        ];
  lathe(
    out,
    'gilt',
    c,
    dome.map(([y, r]) => [y, r, r]),
    sides,
    gilt,
    { capBottom: true },
  );
  tube(out, 'gilt', [0, detail === 0 ? 34.9 : 35.7, 0], [0, TOP - 0.02, 0], 0.05, gilt, 4);
  // The arrow vane.
  box(out, 'gilt', [-0.72, 36.38, -0.03], [0.66, 36.46, 0.03], gilt);
  box(out, 'gilt', [0.2, 36.24, -0.035], [0.9, TOP - 0.2, 0.035], gilt);
  box(out, 'gilt', [-0.04, TOP - 0.1, -0.04], [0.04, TOP, 0.04], gilt);
}

function build(out, detail) {
  base(out, detail);
  stage(out, 'plaster', SHAFT, SHAFT_FOOT - 0.02, SHAFT_HEAD, plaster);
  quoins(out, detail);
  for (let k = 0; k < 4; k++) {
    const F = side(SHAFT, k);
    lights(out, F, 2, 8.9, 2.2, 0.62, detail);
    lights(out, F, 2, 14.45, 2.25, 0.62, detail);
    lights(out, F, 4, 24.4, 2.2, 0.5, detail);
    dial(out, F, detail);
  }
  crown(out, detail);
  lantern(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures. Their mean colors keep it as dark as the near levels.
const FAR = {
  plaster: [0.83, 0.79, 0.72],
  blocks: [0.72, 0.72, 0.72],
  trim: [0.77, 0.73, 0.65],
  gilt: [0.91, 0.91, 0.91],
  louvre: [0.91, 0.91, 0.91],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
