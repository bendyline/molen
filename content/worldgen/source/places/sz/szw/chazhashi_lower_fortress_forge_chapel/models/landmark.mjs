import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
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
  stone: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.971 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.951 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.947 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.938 },
  dark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.955 },
};
const {
  axis,
  front,
  shape: { chapel, door, eastWindow },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const l = -2.827,
  r = 2.827,
  b = -2.727,
  f = 2.727,
  outline = [
    [l, b],
    [r, b],
    [r, f],
    [l, f],
  ];
const frames = outline.map(([u, v], i) => wallFace(X([u, v]), X(outline[(i + 1) % 4])));
const tint = (c, d) => c.map((v) => Math.max(0, Math.min(1, v + d)));
const stone = rgb('756759'),
  shale = rgb('555956'),
  pale = rgb('998673'),
  rust = rgb('826751');
const slate = rgb('54534e'),
  trim = rgb('a2865c'),
  wood = rgb('76604b'),
  dark = rgb('382f2a');
const q = (out, slot, face, pts, c) => quad4(out, slot, ...pts.map((a) => face.P(...a)), c);
const field = (out, slot, face, l, r, y, h, d, c) =>
  q(
    out,
    slot,
    face,
    [
      [l, y, d],
      [r, y, d],
      [r, h, d],
      [l, h, d],
    ],
    c,
  );

function pierWall(out, frame, opening, tier, baseColor) {
  const x = opening.x,
    L = x - opening.width / 2,
    R = x + opening.width / 2,
    y = opening.base,
    h = opening.top,
    d = opening.depth;
  const { base, eave } = chapel;
  const panel = (a, b, y, h) => field(out, 'stone', frame, a, b, y, h, 0, baseColor);
  panel(0, L, base, eave);
  panel(R, frame.length, base, eave);
  panel(L, R, base, y);
  panel(L, R, h, eave);
  field(out, opening.isDoor ? 'wood' : 'dark', frame, L, R, y, h, -d, opening.isDoor ? wood : dark);
  q(
    out,
    'stone',
    frame,
    [
      [L, y, -d],
      [L, h, -d],
      [L, h, 0],
      [L, y, 0],
    ],
    shale,
  );
  q(
    out,
    'stone',
    frame,
    [
      [R, y, 0],
      [R, h, 0],
      [R, h, -d],
      [R, y, -d],
    ],
    shale,
  );
  q(
    out,
    'trim',
    frame,
    [
      [L, y, 0],
      [R, y, 0],
      [R, y, -d],
      [L, y, -d],
    ],
    pale,
  );
  q(
    out,
    'stone',
    frame,
    [
      [R, h, 0],
      [L, h, 0],
      [L, h, -d],
      [R, h, -d],
    ],
    shale,
  );
  if (opening.isDoor) {
    const lbl = x - 1.127,
      rbl = x + 1.146;
    fbox(out, 'trim', frame, lbl, rbl, h - 0.038, h + 0.322, -0.051, 0.113, trim);
    if (tier > 0) {
      q(
        out,
        'trim',
        frame,
        [
          [lbl + 0.127, h + 0.313, 0.125],
          [rbl - 0.082, h + 0.282, 0.125],
          [rbl - 0.046, h + 0.361, 0.113],
          [lbl + 0.139, h + 0.401, 0.098],
        ],
        tint(trim, 0.056),
      );
      for (const k of [-1, 1]) {
        const t = k === -1 ? L - 0.107 : R + 0.012;
        fbox(
          out,
          'stone',
          frame,
          t,
          t + 0.096,
          y - 0.028,
          h + 0.052,
          -0.038,
          0.066,
          tint(stone, 0.033),
        );
      }
      const n = tier > 1 ? 8 : 5;
      for (let i = 1; i < n; i++) {
        const s = L + (opening.width * i) / n;
        fbox(
          out,
          'wood',
          frame,
          s - 0.012,
          s + 0.016,
          y + 0.018,
          h - 0.081,
          -d + 0.01,
          -d + 0.032,
          tint(wood, ((i % 5) - 2) * 0.047),
        );
      }
      for (const k of [0.227, 0.813]) {
        fbox(
          out,
          'wood',
          frame,
          R - 0.152,
          R - 0.039,
          y + (h - y) * k,
          y + (h - y) * k + 0.071,
          -d + 0.006,
          -d + 0.051,
          tint(wood, -0.075),
        );
      }
      if (tier > 1)
        fbox(
          out,
          'dark',
          frame,
          x + 0.246,
          x + 0.297,
          y + 0.928,
          y + 0.972,
          -d + 0.054,
          -d + 0.076,
          dark,
        );
    }
  } else if (tier > 0) {
    fbox(out, 'trim', frame, L - 0.139, R + 0.126, y - 0.071, y + 0.031, -0.071, 0.116, pale);
    fbox(
      out,
      'stone',
      frame,
      L - 0.069,
      R + 0.065,
      h - 0.014,
      h + 0.093,
      -0.05,
      0.068,
      tint(shale, -0.039),
    );
  }
}
function fragments(out, f, side, opening, tier) {
  if (tier === 0) return;
  const rows = [0, 10, 19, 22][tier],
    stones = [0, 7, 11, 14][tier],
    materials = [stone, shale, pale, rust, tint(stone, -0.069), tint(shale, 0.049)];
  for (let j = 0; j < rows; j++)
    for (let k = 0; k < stones; k++) {
      const l = f.length * (0.012 + (0.919 * ((k * 21 + j * 33 + side * 14) % 89)) / 89),
        w = 0.073 + (0.458 * ((j * 137 + k * 37) % 61)) / 61;
      const y = -0.953 + (3.463 * (j + 0.163)) / rows + 0.028 * ((j + k) % 4);
      const r = Math.min(l + w, f.length - 0.006),
        h = 0.042 + (0.109 * ((j * 15 + k * 17 + side * 3) % 37)) / 37;
      if (r - l < 0.035 || y + h > chapel.eave - 0.029) continue;
      if (
        opening &&
        r > opening.x - opening.width * 0.61 &&
        l < opening.x + opening.width * 0.61 &&
        y < opening.top + 0.022 &&
        y + h > opening.base - 0.042
      )
        continue;
      if (
        opening?.isDoor &&
        Math.abs(l - opening.x) < 1.23 &&
        y + h > opening.top - 0.075 &&
        y < opening.top + 0.398
      )
        continue;
      const c = tint(
        materials[(k * 7 + j * 3 + side) % materials.length],
        (((j * 13 + k * 11) % 31) - 15) * 0.00314,
      );
      const d = 0.014 + ((j * 7 + k * 11) % 29) * 0.00165;
      q(
        out,
        'stone',
        f,
        [
          [l, y, d],
          [r, y + 0.019, d],
          [r - w * 0.071, y + h, d],
          [l + w * 0.143, y + h * 0.894, d],
        ],
        c,
      );
      if (tier > 1 && (k + j) % 8 === 0)
        q(
          out,
          'stone',
          f,
          [
            [l, y, 0.008],
            [r, y + 0.019, 0.008],
            [r, y + 0.019, d],
            [l, y, d],
          ],
          tint(c, -0.114),
        );
    }
}
function roof(out, tier) {
  const { eave, ridge } = chapel;
  const x0 = l - 0.167,
    x1 = r + 0.188,
    z0 = b - 0.189,
    z1 = f + 0.145;
  const height = (x) => ridge - ((ridge - eave) * Math.abs(x - 0.056)) / 2.793;
  for (const [i, side] of [
    [0, x0],
    [1, x1],
  ]) {
    const points = [
      P(side, height(side), z0),
      P(0.056, ridge, z0),
      P(0.056, ridge - 0.017, z1),
      P(side, height(side) - 0.017, z1),
    ];
    if (i === 1) points.reverse();
    quad4(out, 'slate', ...points, tint(slate, (i - 0.5) * 0.057));
    const underside = points.map(([x, y, z]) => [x, y - 0.099, z]);
    quad4(out, 'stone', ...underside.slice().reverse(), tint(shale, -0.091));
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      if (k === 1) continue;
      quad4(out, 'slate', underside[k], underside[n], points[n], points[k], tint(slate, 0.021));
    }
  }
  tri(
    out,
    'stone',
    P(l, eave - 0.025, b),
    P(r, eave - 0.025, b),
    P(0.056, ridge - 0.049, b),
    stone,
  );
  tri(
    out,
    'stone',
    P(r, eave - 0.025, f),
    P(l, eave - 0.025, f),
    P(0.056, ridge - 0.05, f),
    tint(stone, -0.014),
  );
  if (tier > 0) {
    for (const [i, x] of [
      -2.492, -2.159, -1.768, -1.133, -0.682, 0.431, 0.872, 1.428, 1.744, 2.154, 2.531,
    ].entries()) {
      for (const [j, v] of [-2.314, -1.731, -1.046, -0.408, 0.317, 0.972, 1.748, 2.215].entries()) {
        if (tier === 1 && (i + j) % 3 !== 0) continue;
        const u = x + 0.081 * ((j * 11 + i) % 3),
          w = 0.332 + (0.213 * ((i * j + 19) % 7)) / 7,
          d = 0.286 + (0.242 * ((i * 17 + j) % 13)) / 13;
        if ((u < 0.056 && u + w > 0.056) || u + w > r + 0.096) continue;
        const points = [
          [u, v],
          [u + w, v + 0.021],
          [u + w * 0.871, v + d],
          [u + w * 0.179, v + d * 0.819],
        ].map(([x, z]) => P(x, height(x) + 0.028 - (0.017 * (z - z0)) / (z1 - z0), z));
        quad4(out, 'slate', ...points, tint(slate, (((i * 7 + j * 3) % 17) - 8) * 0.0059));
        if (tier > 1) {
          const low = points.map(([x, y, z]) => [x, y - 0.06, z]);
          quad4(out, 'slate', low[0], low[1], points[1], points[0], tint(slate, -0.052));
        }
      }
    }
  }
}
function build(sink, tier) {
  const out = withFootprintCaps(sink),
    { base, eave } = chapel;
  const openings = [
    {
      x: door.u - l,
      width: door.width,
      base: door.threshold,
      top: door.head,
      depth: door.depth,
      isDoor: true,
    },
    null,
    {
      x: r - eastWindow.u,
      width: eastWindow.width,
      base: eastWindow.base,
      top: eastWindow.base + eastWindow.height,
      depth: eastWindow.depth,
    },
    null,
  ];
  for (const [i, f] of frames.entries()) {
    const o = openings[i],
      color = tint(stone, (i - 1) * 0.022);
    if (o) pierWall(out, f, o, tier, color);
    else field(out, 'stone', f, 0, f.length, base, eave, 0, color);
    fragments(out, f, i, o, tier);
  }
  const step = [
    [door.u - 0.676, b - 0.265],
    [door.u + 0.68, b - 0.265],
    [door.u + 0.68, b + 0.087],
    [door.u - 0.676, b + 0.087],
  ];
  extrude(
    out,
    'stone',
    outwardRing(step.map(X)),
    door.threshold - 0.352,
    door.threshold,
    tint(stone, -0.034),
  );
  roof(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
