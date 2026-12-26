/** Curved hip roofs, the stele pavilions, the drum tower and the glazed gateway of Dongyue Temple. */
import {
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const tint = {
  green: rgb('496e51'),
  ochre: rgb('ae7947'),
  grey: rgb('8b887c'),
  glazeEdge: rgb('b89757'),
  wood: rgb('a43e2e'),
  teal: rgb('246467'),
  stone: rgb('928f82'),
  brick: rgb('7e8482'),
  pale: rgb('b6ad99'),
  plaster: rgb('c8c3b7'),
  glaze: rgb('437049'),
  amber: rgb('a5713a'),
  relief: rgb('70602f'),
  slate: rgb('74786b'),
  bracket: rgb('5a6a55'),
  plaque: rgb('d8d3c4'),
  ball: rgb('c08a35'),
};
const mix = (a, b, t) => a + (b - a) * t;

/** `tile` names the colour of the roof field, `crest` of the main ridge, `edge` of eaves and hips. Below level 0 the slopes are straight. */
export function dongyueHipRoof(
  out,
  { width, depth, eave, rise, tile, crest = tile, edge = 'glazeEdge', gable = false },
  lod,
) {
  const sections = [1, 4, 7, 10][lod] ?? 1;
  const profile = [
    [0, 1, 1, 0.32],
    [0.24, 0.84, 0.78, 0.2],
    [0.61, 0.61, 0.43, 0.09],
    [0.96, 0.39, 0.052, 0],
  ];
  if (gable) {
    profile[1] = [0.29, 0.84, 0.73, 0.19];
    profile[2] = [0.62, 0.81, 0.43, 0.06];
    profile[3] = [0.96, 0.78, 0.052, 0];
  }
  if (lod < 0) profile.splice(1, 2);
  const ring = ([height, xScale, zScale, curl]) => {
    const x = (width * xScale) / 2,
      z = (depth * zScale) / 2;
    const square = [
      [-x, -z],
      [-x, z],
      [x, z],
      [x, -z],
    ];
    return square.flatMap((a, i) => {
      const b = square[(i + 1) % square.length];
      return Array.from({ length: sections }, (_, j) => {
        const t = j / sections,
          u = Math.abs(t * 2 - 1);
        const lift = curl * u * u * u * u;
        return [mix(a[0], b[0], t), eave + height * rise + lift, mix(a[1], b[1], t)];
      });
    });
  };
  const r = profile.map(ring);
  if (gable) {
    for (let band = 1; band < r.length; band++)
      for (let j = 0; j < r[band].length; j++) {
        const next = (j + 1) % r[band].length;
        const end = band > 1 && Math.floor(j / sections) % 2 === 0;
        face(
          out,
          end ? 'wall' : 'roof',
          [r[band - 1][j], r[band - 1][next], r[band][next], r[band][j]],
          end ? tint.wood : tint[tile],
        );
      }
  } else {
    loft(out, 'roof', r, tint[tile], { cap: false });
  }
  if (lod > 0)
    for (const [j, a] of r[0].entries()) {
      const next = r[0][(j + 1) % r[0].length];
      triangle(out, 'timber', [[0, eave - 0.02, 0], next, a], tint.wood);
    }
  const crown = r.at(-1);
  face(
    out,
    'roof',
    [crown[0], crown[sections], crown[2 * sections], crown[3 * sections]],
    tint[crest],
  );
  if (lod > 0) {
    beamPath(out, 'trim', r[0], 0.124, 0.097, tint[edge], true);
    const x = width * (gable ? 0.403 : 0.205);
    beamPath(
      out,
      'roof',
      [
        [-x - 0.18, eave + rise + 0.18, 0],
        [-x + 0.12, eave + rise, 0],
        [x - 0.12, eave + rise, 0],
        [x + 0.18, eave + rise + 0.18, 0],
      ],
      0.18,
      0.22,
      tint[crest],
    );
    if (lod > 1)
      for (let i = 0; i < 4; i++) {
        const from = r.map((a) => a[i * sections]);
        beamPath(out, 'trim', from, 0.11, 0.16, tint[edge]);
      }
  }
}

function lintel(out, x, y, z) {
  box(out, 'trim', [x - 0.295, y, z - 0.33], [x + 0.295, y + 0.28, z + 0.24], tint.teal);
  box(
    out,
    'trim',
    [x - 0.235, y + 0.23, z - 0.37],
    [x + 0.235, y + 0.38, z + 0.32],
    tint.glazeEdge,
  );
}

/** Detail of the tower roofs for each level of the model. */
const towerRoofs = [-1, 0, 1, 3];

/** One of the two pavilions over the imperial steles: red walls, posts and two ochre tiled roofs. */
export function dongyueStelePavilion(out, { width, depth, floor }, lod) {
  const half = width / 2,
    far = depth / 2;
  const firstFloor = floor + 0.58,
    firstEave = floor + 5.55,
    upperEave = floor + 9.03;
  const roofLod = towerRoofs[lod];
  box(out, 'stone', [-half, floor - 0.59, -far], [half, firstFloor, far], tint.stone);
  const pillars = [-half + 0.34, -half * 0.36, half * 0.36, half - 0.34];
  // Four red corner blocks carry the roofs; each side is open in the middle, and the stele stands inside.
  const beam = firstEave - 1.5;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const [x, z] = [i * half * 0.69, j * far * 0.69];
      box(
        out,
        'wall',
        [x - half * 0.31, firstFloor, z - far * 0.31],
        [x + half * 0.31, beam, z + far * 0.31],
        tint.wood,
      );
    }
  box(out, 'wall', [-half, beam, -far], [half, firstEave - 0.3, far], tint.pale);
  box(out, 'stone', [-0.8, firstFloor, -0.45], [0.8, beam, 0.45], tint.pale);
  for (const x of pillars)
    for (const s of [-1, 1])
      box(
        out,
        'timber',
        [x - 0.17, firstFloor, s * far - 0.19],
        [x + 0.17, firstEave - 0.12, s * far + 0.15],
        tint.wood,
      );
  box(
    out,
    'trim',
    [-half - 0.29, firstEave - 0.39, -far - 0.28],
    [half + 0.29, firstEave - 0.13, far + 0.27],
    tint.teal,
  );
  dongyueHipRoof(
    out,
    {
      width: width + 1.85,
      depth: depth + 1.77,
      eave: firstEave,
      rise: 2.11,
      tile: 'ochre',
      gable: true,
    },
    roofLod,
  );
  const hx = half * 0.68,
    hz = far * 0.68;
  box(out, 'wall', [-hx, firstEave + 1.08, -hz], [hx, upperEave - 0.24, hz], tint.wood);
  for (const sign of [-1, 1]) {
    box(
      out,
      'trim',
      [-hx - 0.1, upperEave - 0.43, sign * hz - 0.16],
      [hx + 0.1, upperEave - 0.15, sign * hz + 0.16],
      tint.teal,
    );
    if (lod > 2)
      for (const x of [-hx * 0.72, 0, hx * 0.72]) {
        lintel(out, x, upperEave - 0.59, sign * hz);
        lintel(out, x, firstEave - 0.62, sign * far);
      }
  }
  dongyueHipRoof(
    out,
    {
      width: 2 * hx + 1.82,
      depth: 2 * hz + 1.58,
      eave: upperEave,
      rise: 2.27,
      tile: 'ochre',
      gable: true,
    },
    roofLod,
  );
}

/** An arched opening on the plane z = 0 with a pale stone frame; `fill` closes it. */
function archedOpening(out, { x = 0, half, bottom, spring, fill, frame = 0 }, lod) {
  const steps = lod > 2 ? 10 : 5;
  const arc = (radius) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const turn = (Math.PI * i) / steps;
      return [x + radius * Math.cos(turn), spring + radius * Math.sin(turn)];
    });
  const inner = [[x - half, bottom], [x + half, bottom], ...arc(half)];
  const middle = [x, (bottom + spring) / 2, 0.03];
  for (const [i, [ax, ay]] of inner.entries()) {
    const [bx, by] = inner[(i + 1) % inner.length];
    triangle(out, 'recess', [middle, [ax, ay, 0.03], [bx, by, 0.03]], fill);
  }
  if (!frame) return;
  const outer = arc(half + frame);
  for (const [i, [ax, ay]] of arc(half).slice(1).entries()) {
    const [bx, by] = arc(half)[i];
    const [cx, cy] = outer[i];
    const [dx, dy] = outer[i + 1];
    face(
      out,
      'stone',
      [
        [bx, by, 0.05],
        [cx, cy, 0.05],
        [dx, dy, 0.05],
        [ax, ay, 0.05],
      ],
      tint.pale,
    );
  }
}

/** The drum tower beside the street: a brick base with a door on its west side, a red storey and green trimmed roofs. */
export function dongyueDrumTower(out, { width, depth, floor }, lod) {
  const roof = (w, d, eave, rise, level = lod) =>
    dongyueHipRoof(
      transform(out, 0, [0, floor, 0]),
      { width: w, depth: d, eave, rise, tile: 'grey', crest: 'green', edge: 'green', gable: lod > 0 },
      towerRoofs[level],
    );
  const block = (slot, w, d, low, high, color) =>
    box(out, slot, [-w / 2, floor + low, -d / 2], [w / 2, floor + high, d / 2], color);
  // The mapped outline is taken as the edge of the lowest roof.
  const [w, d] = [width - 0.9, depth - 0.9];
  const [storeyWidth, storeyDepth] = [w - 1.5, d - 1.5];
  block('stone', w + 0.12, d + 0.12, -0.6, 0.95, tint.pale);
  block('wall', w, d, 0.95, 4, tint.brick);
  roof(width, depth, 3.95, 1.6, lod === 2 ? 1 : lod);
  block('wall', storeyWidth, storeyDepth, 4, 6.05, tint.wood);
  block('trim', storeyWidth + 0.1, storeyDepth + 0.1, 6.05, 6.55, tint.teal);
  roof(storeyWidth + 1.9, storeyDepth + 1.9, 6.45, 1.8);
  block('trim', storeyWidth * 0.68, storeyDepth * 0.68, 7.1, 8.25, tint.teal);
  roof(storeyWidth * 0.68 + 1.8, storeyDepth * 0.68 + 1.8, 8.15, 1.9);
  if (lod < 2) return;
  const west = transform(out, -Math.PI / 2, [-w / 2 - 0.06, floor, 0]);
  archedOpening(
    west,
    { half: 0.85, bottom: 0.5, spring: 1.75, fill: tint.wood, frame: 0.35 },
    lod,
  );
  for (const [turn, away] of [
    [0, storeyDepth / 2],
    [Math.PI / 2, storeyWidth / 2],
    [Math.PI, storeyDepth / 2],
    [-Math.PI / 2, storeyWidth / 2],
  ])
    archedOpening(
      transform(out, turn, [Math.sin(turn) * away, floor, Math.cos(turn) * away]),
      { half: 0.5, bottom: 4.6, spring: 5.2, fill: tint.relief },
      lod,
    );
}

/** One arch per bay: middle, half width and height of the crown, read from the photograph of 2012. */
const portals = [
  { x: -6.35, half: 1.75, crown: 3.2, plaster: 4.45 },
  { x: 0, half: 1.95, crown: 4.3, plaster: 5 },
  { x: 6.35, half: 1.75, crown: 3.2, plaster: 4.45 },
];

/** The plastered foot of the gateway, with three round arches cut through it. */
function portalWall(out, half, deep, foot, lod) {
  const segments = [3, 4, 8, 12][lod];
  const limits = [-half, -3.4, 3.4, half];
  for (const [i, { x, half: w, crown, plaster }] of portals.entries()) {
    const [left, right] = [limits[i], limits[i + 1]];
    const spring = crown - w;
    const arc = Array.from({ length: segments + 1 }, (_, k) => {
      const turn = Math.PI * (1 - k / segments);
      return [x + w * Math.cos(turn), spring + w * Math.sin(turn)];
    });
    const outline = [[x - w, foot], ...arc, [x + w, foot]];
    for (const side of [-1, 1]) {
      const z = side * deep;
      const panel = (points) =>
        face(
          out,
          'wall',
          (side > 0 ? points : [...points].reverse()).map(([a, b]) => [a, b, z]),
          tint.plaster,
        );
      panel([
        [left, foot],
        [x - w, foot],
        [x - w, plaster],
        [left, plaster],
      ]);
      panel([
        [x + w, foot],
        [right, foot],
        [right, plaster],
        [x + w, plaster],
      ]);
      for (const [k, b] of arc.slice(1).entries()) {
        const a = arc[k];
        panel([a, b, [b[0], plaster], [a[0], plaster]]);
      }
    }
    for (const [k, b] of outline.slice(1).entries()) {
      const a = outline[k];
      face(
        out,
        'wall',
        [
          [a[0], a[1], deep],
          [a[0], a[1], -deep],
          [b[0], b[1], -deep],
          [b[0], b[1], deep],
        ],
        tint.plaster,
      );
    }
  }
}

/** The glazed gateway of 1607: three arches in a plastered wall, tiled panels, and seven roofs in three heights. */
export function dongyuePaifang(out, { widthMeters, riseMeters, depthMeters, wallMeters }, lod) {
  const half = widthMeters / 2,
    deep = wallMeters / 2,
    foot = -1.1;
  const [side, high] = [6.4, 7.15];
  let low = 4.45;
  if (lod > 0) portalWall(out, half - 0.3, deep, foot, lod);
  else {
    low = 3.6;
    for (const [a, b] of [
      [8.1, half - 0.3],
      [1.95, 4.6],
    ])
      for (const [left, right] of [
        [a, b],
        [-b, -a],
      ])
        box(out, 'wall', [left, foot, -deep], [right, low, deep], tint.plaster);
  }
  // Tiled wall over the arches, with one row of relief panels.
  box(out, 'trim', [-half + 0.3, low, -deep - 0.04], [half - 0.3, side, deep + 0.04], tint.glaze);
  box(out, 'trim', [-4.5, side, -deep], [4.5, high, deep], tint.amber);
  // Four stone posts stand before the wall.
  const posts = [
    [-half + 0.27, 6.5],
    [-3.4, 4.9],
    [3.4, 4.9],
    [half - 0.27, 6.5],
  ];
  for (const [x, top] of lod > 0 ? posts : [])
    box(
      out,
      'stone',
      [x - 0.27, foot, -deep - 0.16],
      [x + 0.27, top, deep + 0.16],
      tint.pale,
    );
  const roof = (x, width, eave, rise, share = 1) => {
    const [w, d] = [width / 2 - 0.42, (depthMeters * share) / 2 - 0.5];
    if (lod > 0)
      box(out, 'trim', [x - w, eave - 0.62, -d], [x + w, eave + 0.05, d], tint.bracket);
    dongyueHipRoof(
      transform(out, 0, [x, 0, 0]),
      { width, depth: depthMeters * share, eave, rise, tile: 'slate', crest: 'green', edge: 'green' },
      Math.max(-1, lod - (share < 1 ? 2 : 1)),
    );
  };
  /** A raised block with ochre frame and glazed fields on both faces. */
  const block = (x, w, bottom, top, fields) => {
    const d = deep * 0.84;
    box(out, 'trim', [x - w, bottom, -d], [x + w, top, d], tint.amber);
    if (lod < 1) return;
    for (const [from, to, y0, y1, color, lift = 0.03] of fields)
      for (const front of [-1, 1]) {
        const z = front * (d + lift);
        const field = [
          [x + from, y0, z],
          [x + to, y0, z],
          [x + to, y1, z],
          [x + from, y1, z],
        ];
        face(out, 'trim', front > 0 ? field : field.reverse(), color);
      }
  };
  for (const hand of [-1, 1]) {
    block(hand * 6.35, 1.9, side, 9.45, [
      [-1.4, -0.75, 6.55, 8.55, tint.relief],
      [-0.46, 0.46, 6.55, 8.55, tint.relief],
      [0.75, 1.4, 6.55, 8.55, tint.relief],
      [-1.4, 1.4, 8.72, 9.05, tint.glaze],
    ]);
    roof(hand * 6.35, 4.9, 9.95, 1.45);
    roof(hand * 3.25, 2.75, 7.95, 1.35, 0.84);
    roof(hand * 9.25, 2.55, 7.35, 1.3, 0.84);
  }
  block(0, 2, high, 10.5, [
    [-1.62, 1.62, 7.2, 9.7, tint.glaze],
    [-1.55, 1.55, 7.6, 8.7, tint.plaque, 0.05],
  ]);
  roof(0, 5.8, 10.95, riseMeters - 0.42 - 10.95);
  if (lod < 2) return;
  for (const front of [-1, 1]) {
    const strip = (x0, x1, y0, y1, color, lift = 0) => {
      const at = front * (deep + 0.06 + lift);
      const points = [
        [x0, y0, at],
        [x1, y0, at],
        [x1, y1, at],
        [x0, y1, at],
      ];
      face(out, 'trim', front > 0 ? points : points.reverse(), color);
    };
    for (const { x } of portals) {
      const y = x ? 5.05 : 5.62;
      strip(x - 2.95, x + 2.95, y, y + 0.66, tint.amber);
      const count = lod > 2 ? 9 : 4;
      for (let i = 0; i < count; i++) {
        const middle = x + ((i + 0.5) / count - 0.5) * 5.8;
        const reach = (lod > 2 ? 0.42 : 0.6) / 2;
        strip(middle - reach, middle + reach, y + 0.09, y + 0.57, tint.relief, 0.015);
      }
    }
  }
  for (const x of [-6.35, 0, 6.35]) {
    const y = x ? 11.45 : riseMeters - 0.42;
    loft(
      out,
      'trim',
      [
        [0, 0.12],
        [0.16, 0.23],
        [0.42, 0.03],
      ].map(([up, r]) => radialRing(y + up, r, r, lod > 2 ? 8 : 5, [x, 0])),
      tint.ball,
    );
  }
}
