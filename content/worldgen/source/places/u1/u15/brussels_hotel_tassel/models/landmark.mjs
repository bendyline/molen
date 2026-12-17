import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.82 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};
const { local, front, foundation, u, v } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const C = Object.fromEntries(
  Object.entries({
    ashlar: 'c2b7a2',
    trim: 'd0c2a7',
    warmAshlar: 'c7b79f',
    brick: '9c735b',
    brickDark: '806755',
    slate: '4b5151',
    zinc: '727b79',
    leader: '6e7b66',
    iron: '596554',
    dark: '444c4a',
    oak: '694732',
    oakEdge: '523931',
    glass: '465359',
    glassWarm: '777773',
    blue: '596e72',
    sill: '686e6b',
  }).map(([k, color]) => [k, rgb(color)]),
);
const { center, z: street } = front;
const half = (front.xMax - front.xMin) / 2;
const F = facade([center, street], [-1, 0]);
const bodyTop = 14.28;
const glassTop = 10.19,
  glassBottom = 6.48;
const bowHalf = 1.76;
const bowRim = 0.103;
const bow = (x) => bowRim + 0.605 * (1 - (x / bowHalf) ** 2);
const profile = [-bowHalf, -1.17, -0.59, 0, 0.59, 1.17, bowHalf];
const stained = [C.blue, C.glass, C.glassWarm, C.glass, C.blue, C.glassWarm];
const floor = 0.1;
const entrance = { half: 0.665, head: 3.26, depth: 0.238 };

function rotated(out) {
  const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  return Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, pts, normal, uv, color) =>
        out[method](slot, ref, pts.map(orient), orient(normal), uv, color),
    ]),
  );
}
function face(out, slot, left, right, lo, hi, d, color) {
  if (hi - lo < 0.001 || right - left < 0.001) return;
  quad4(out, slot, F.P(left, lo, d), F.P(right, lo, d), F.P(right, hi, d), F.P(left, hi, d), color);
}
function cutHalf(ring, z, keepGreater) {
  const keep = (p) => (keepGreater ? p[1] >= z : p[1] <= z);
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length];
    if (keep(p) === keep(q)) return keep(p) ? [p] : [];
    const point = [p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]), z];
    return keep(p) ? [p, point] : [point];
  });
}
function roof(out, slot, box, low, high, color, inset, run) {
  const [left, back, right, fore] = box;
  const rim = [
    [left, low, back],
    [left, low, fore],
    [right, low, fore],
    [right, low, back],
  ];
  const ridge = [
    [left + inset, high, back + run],
    [left + inset, high, fore - run],
    [right - inset, high, fore - run],
    [right - inset, high, back + run],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, rim[i], rim[j], ridge[j], ridge[i], color);
  }
  fan(out, slot, ridge, color);
}
function volumes(out, level) {
  // Front block, glass-roofed link and rear block (Wikipedia) take equal generic thirds of the mapped
  // body between the street front (-8.307) and the mapped garden bow (10.835).
  const frontBack = -1.926,
    rearStart = 4.455,
    rearBow = 10.835;
  const frontRing = outwardRing(cutHalf(local, frontBack, false));
  const middleRing = cutHalf(cutHalf(local, frontBack, true), rearStart, false);
  const rearRing = cutHalf(cutHalf(local, rearStart, true), rearBow, false);
  const rearBowed = cutHalf(local, rearBow, true);
  for (let i = 0; i < frontRing.length; i++) {
    const a = frontRing[i],
      b = frontRing[(i + 1) % frontRing.length];
    if (Math.abs(a[1] - street) < 0.001 && Math.abs(b[1] - street) < 0.001) continue;
    quad4(
      out,
      'brick',
      [a[0], foundation, a[1]],
      [b[0], foundation, b[1]],
      [b[0], bodyTop, b[1]],
      [a[0], bodyTop, a[1]],
      C.brick,
    );
  }
  abox(
    out,
    'zinc',
    [-3.88, bodyTop - 0.03, street],
    [3.83, bodyTop + 0.017, street + 0.18],
    C.zinc,
  );
  extrude(out, 'brick', middleRing, foundation, 11.94, C.brick, {
    top: true,
    topSlot: 'zinc',
    topColor: C.zinc,
  });
  extrude(out, 'brick', rearRing, foundation, 12.14, C.brick, { top: false });
  extrude(out, 'ashlar', rearBowed, foundation, 5.9, C.warmAshlar, {
    top: true,
    topSlot: 'slate',
    topColor: C.slate,
  });
  roof(
    out,
    'slate',
    [-3.872, street + 0.16, 3.841, frontBack - 0.045],
    bodyTop,
    15.94,
    C.slate,
    3.41,
    0.83,
  );
  roof(out, 'zinc', [-3.92, rearStart, 3.899, rearBow], 12.14, 13.57, C.zinc, 3.38, 0.78);
  roof(out, 'glass', [-2.6, -0.28, 1.18, 4.87], 12.02, 12.81, C.blue, 1.69, 0.36);
  for (const d of [2.32, 5.55])
    abox(
      out,
      'brick',
      [2.62, 14.37, street + d],
      [3.13, 17.35 - (d - 2.32) * 0.34, street + d + 0.94],
      C.brickDark,
    );
  for (const x of [-2.58, 1.14])
    abox(out, 'bronze', [x, 11.96, -0.28], [x + 0.06, 12.13, 4.87], C.leader);
  if (level > 0) {
    for (const x of [-1.76, 1.75]) {
      const rear = facade([center, rearBow], [1, 0]);
      opening(out, rear, x, 7.51, 1.08, 2.81, {
        glassSlot: 'glass',
        frameSlot: 'trim',
        glass: C.glass,
        frame: C.trim,
        frameWidth: 0.14,
        transoms: 1,
      });
    }
    for (let i = 0; i < 8; i++) {
      const z = 0.15 + i * 0.59;
      beamPath(
        out,
        'bronze',
        [
          [-2.6, 12.04, z],
          [-0.88, 12.82, z],
          [1.15, 12.05, z],
        ],
        0.037,
        0.038,
        C.iron,
      );
    }
    const curving = outwardRing(rearBowed);
    for (let i = 0; i < curving.length; i++) {
      const a = curving[i],
        b = curving[(i + 1) % curving.length];
      if (Math.min(a[1], b[1]) < 10.86 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.85) continue;
      const R = wallFace(a, b);
      opening(out, R, R.length / 2, 1.75, Math.min(R.length - 0.17, 0.92), 2.61, {
        glassSlot: 'glass',
        frameSlot: 'trim',
        glass: C.glassWarm,
        frame: C.trim,
        frameWidth: 0.09,
        transoms: 1,
      });
    }
  }
}
function streetBase(out, level) {
  face(out, 'ashlar', -half, -entrance.half, foundation, 3.84, 0, C.ashlar);
  face(out, 'ashlar', entrance.half, half, foundation, 3.84, 0, C.ashlar);
  face(out, 'ashlar', -entrance.half, entrance.half, entrance.head, 3.84, 0, C.ashlar);
  face(out, 'trim', -entrance.half, entrance.half, foundation, floor, 0, C.sill);
  face(out, 'oak', -entrance.half, entrance.half, floor, entrance.head, -entrance.depth, C.oak);
  for (const side of [-1, 1]) {
    const x = side * entrance.half;
    const p = [
      F.P(x, floor, -entrance.depth),
      F.P(x, floor, 0),
      F.P(x, entrance.head, 0),
      F.P(x, entrance.head, -entrance.depth),
    ];
    if (side < 0) p.reverse();
    quad4(out, 'trim', ...p, C.sill);
    fbox(
      out,
      'trim',
      F,
      x - 0.078,
      x + 0.078,
      -0.041,
      entrance.head + 0.072,
      -0.005,
      0.069,
      C.sill,
    );
    fbox(
      out,
      'trim',
      F,
      side < 0 ? -half : entrance.half,
      side < 0 ? -entrance.half : half,
      0.618,
      0.925,
      0,
      0.043,
      C.sill,
    );
    if (level > 0) {
      const x = side * 2.68;
      opening(out, F, x, 1.02, 0.93, 1.84, {
        glassSlot: 'glass',
        frameSlot: 'trim',
        glass: C.dark,
        frame: C.trim,
        frameWidth: 0.089,
        mullions: level > 1 ? 2 : 0,
        transoms: 1,
      });
      opening(out, F, x, 0.064, 0.93, 0.242, {
        glassSlot: 'glass',
        frameSlot: 'trim',
        glass: C.dark,
        frame: C.sill,
        frameWidth: 0.047,
        mullions: level > 1 ? 5 : 0,
        sill: false,
      });
      fbox(
        out,
        'oak',
        F,
        side * 0.334 - 0.24,
        side * 0.334 + 0.24,
        0.24,
        2.29,
        -entrance.depth + 0.003,
        -entrance.depth + 0.047,
        C.oakEdge,
      );
      fbox(
        out,
        'oak',
        F,
        side * 0.334 - 0.21,
        side * 0.334 + 0.21,
        0.29,
        2.24,
        -entrance.depth + 0.045,
        -entrance.depth + 0.075,
        C.oak,
      );
      fbox(
        out,
        'glass',
        F,
        side * 0.334 - 0.238,
        side * 0.334 + 0.238,
        2.4,
        3.16,
        -entrance.depth + 0.004,
        -entrance.depth + 0.026,
        C.glassWarm,
      );
    }
  }
  fbox(out, 'trim', F, -0.89, 0.89, entrance.head, entrance.head + 0.177, -0.02, 0.13, C.sill);
  fbox(out, 'trim', F, -0.86, 0.86, -0.084, floor, -entrance.depth, 0.16, C.sill);
  if (level > 1) {
    for (const x of [-2.68, 2.68])
      for (const n of [-2, -1, 0, 1, 2]) {
        const h = x + n * 0.153;
        beam(out, 'bronze', F.P(h, 1.06, 0.157), F.P(h, 2.83, 0.157), 0.021, 0.025, C.iron);
      }
    for (const x of [-0.172, 0.172])
      beam(out, 'bronze', F.P(x, 1.25, -0.149), F.P(x, 1.38, -0.149), 0.036, 0.038, C.iron);
  }
}
function curvedBand(out, slot, lo, hi, extra, width, color, steps) {
  const rail = steps.map((x) => F.P(x, lo, bow(x) + extra));
  const ledge = steps.map((x) => F.P(x, hi, bow(x) + extra));
  const lip = steps.map((x) => F.P(x, hi, bow(x) + extra - width));
  for (let i = 1; i < steps.length; i++) {
    quad4(out, slot, rail[i - 1], rail[i], ledge[i], ledge[i - 1], color);
    quad4(out, slot, ledge[i - 1], ledge[i], lip[i], lip[i - 1], color);
  }
}
function balcony(out, y, h, level, steps) {
  const near = (x, alt, extra) => F.P(x, alt, bow(x) + extra);
  const top = steps.map((x) => near(x, y + h, 0.16));
  const lower = steps.map((x) => near(x, y + 0.105, 0.16));
  beamPath(out, 'bronze', top, 0.054, 0.046, C.leader);
  beamPath(out, 'bronze', lower, 0.052, 0.044, C.leader);
  if (level === 0) return;
  const barOffsets = level === 1 ? [0, 0.5] : [0, 0.25, 0.5, 0.75];
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1],
      b = steps[i];
    for (const f of barOffsets) {
      const x = a + (b - a) * f;
      beam(out, 'bronze', near(x, y + 0.06, 0.154), near(x, y + h, 0.16), 0.034, 0.039, C.iron);
    }
    if (level < 2) continue;
    const x = (a + b) / 2;
    const wing = level === 3 ? 8 : 6;
    for (const side of [-1, 1]) {
      const curl = [];
      for (let k = 0; k <= wing; k++) {
        const t = k / wing,
          angle = t * Math.PI * 1.81;
        const du = (0.145 - 0.082 * t) * Math.sin(angle),
          dy = (0.16 - 0.09 * t) * Math.cos(angle);
        curl.push(near(x + side * (0.09 + du), y + 0.43 + dy, 0.177));
      }
      beamPath(out, 'bronze', curl, 0.021, 0.022, C.iron);
    }
  }
}
function facadeAbove(out, level) {
  face(out, 'ashlar', -half, -bowHalf, 3.84, bodyTop, 0, C.ashlar);
  face(out, 'ashlar', bowHalf, half, 3.84, bodyTop, 0, C.ashlar);
  face(out, 'ashlar', -bowHalf, bowHalf, 10.16, bodyTop, 0, C.warmAshlar);
  if (level > 0) {
    for (const x of [-2.84, 2.78])
      for (const [y, w, h] of [
        [4.22, 0.51, 1.64],
        [7.08, 0.55, 1.98],
        [12.04, 0.29, 0.98],
      ]) {
        opening(out, F, x, y, w, h, {
          glassSlot: 'glass',
          frameSlot: 'trim',
          glass: C.glass,
          frame: C.trim,
          frameWidth: 0.083,
          transoms: level > 1 ? 1 : 0,
        });
      }
  }
  const steps = level === 0 ? [-bowHalf, -0.88, 0, 0.88, bowHalf] : profile;
  for (const [lo, hi, extra, w, slot, c] of [
    [3.79, 4.1, 0.045, 0.75, 'trim', C.trim],
    [6.24, 6.42, 0.08, 0.73, 'trim', C.trim],
    [6.42, 6.58, 0.11, 0.75, 'bronze', C.leader],
    [10.14, 10.41, 0.123, 0.76, 'trim', C.trim],
    [10.41, 10.54, 0.15, 0.79, 'bronze', C.leader],
  ]) {
    curvedBand(out, slot, lo, hi, extra, w, c, steps);
  }
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1],
      b = steps[i];
    for (const [lo, hi, d] of [
      [4.12, 6.27, -0.095],
      [glassBottom, glassTop, 0.011],
    ]) {
      const shade = stained[(i - 1) % stained.length];
      quad4(
        out,
        'glass',
        F.P(a, lo, bow(a) + d),
        F.P(b, lo, bow(b) + d),
        F.P(b, hi, bow(b) + d),
        F.P(a, hi, bow(a) + d),
        shade,
      );
    }
    if (level > 0) {
      for (const y of [7.53, 9.37]) {
        beam(
          out,
          'oak',
          F.P(a, y, bow(a) + 0.036),
          F.P(b, y, bow(b) + 0.036),
          0.062,
          0.065,
          C.oakEdge,
        );
      }
    }
  }
  for (const [x, i] of steps.map((x, i) => [x, i])) {
    const t = F.P(x, 0, bow(x) + 0.031);
    const radius = i === 0 || i === steps.length - 1 ? 0.084 : 0.123;
    lathe(
      out,
      'trim',
      [t[0], t[2]],
      [
        [4.1, radius * 1.43, radius * 1.43],
        [4.31, radius, radius],
        [6.02, radius, radius],
        [6.23, radius * 1.49, radius * 1.49],
        [6.284, radius * 1.48, radius * 1.48],
      ],
      level === 0 ? 5 : level === 1 ? 7 : level === 2 ? 10 : 13,
      C.trim,
    );
    beam(
      out,
      'bronze',
      F.P(x, glassBottom, bow(x) + 0.033),
      F.P(x, glassTop, bow(x) + 0.04),
      0.087,
      0.083,
      C.leader,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * bowHalf;
    const planes = [
      F.P(x, 4.11, -0.003),
      F.P(x, 4.11, bow(x) - 0.094),
      F.P(x, 10.18, bow(x) - 0.094),
      F.P(x, 10.18, -0.003),
    ];
    if (side > 0) planes.reverse();
    quad4(out, 'ashlar', ...planes, C.ashlar);
    if (level > 0)
      beamPath(
        out,
        'trim',
        [
          [x, 2.3, 0.024],
          [x, 2.91, 0.123],
          [x, 3.43, 0.36],
          [x, 3.83, 0.57],
        ].map((p) => F.P(...p)),
        0.185,
        0.197,
        C.trim,
      );
  }
  if (level > 1) {
    for (const x of [-1.34, -0.67, 0, 0.67, 1.34]) {
      const p = [F.P(x, 3.16, 0.12), F.P(x, 3.61, bow(x) - 0.098), F.P(x, 3.81, bow(x) + 0.059)];
      beamPath(out, 'trim', p, 0.155, 0.152, C.trim);
    }
  }
  if (level > 0) {
    const y = 10.64;
    for (const x of [-1.2, 0, 1.2])
      opening(out, F, x, y, 1.09, 2.37, {
        glassSlot: 'glass',
        frameSlot: 'bronze',
        glass: C.glassWarm,
        frame: C.leader,
        frameWidth: 0.076,
        transoms: 1,
        mullions: level > 1 ? 1 : 0,
      });
    for (const side of [-1, 1]) {
      const p = [
        [side * bowHalf, 11.44, 0.16],
        [side * (bowHalf + 0.13), 10.97, 0.13],
        [side * (half - 0.31), 10.97, 0.12],
      ];
      beamPath(
        out,
        'trim',
        p.map((q) => F.P(...q)),
        0.098,
        0.12,
        C.trim,
      );
    }
  } else {
    face(out, 'glass', -1.66, 1.66, 10.75, 13.11, 0.016, C.glassWarm);
  }
  balcony(out, 6.48, 0.73, level, steps);
  balcony(out, 10.53, 0.79, level, steps);
  for (const [y, thick, depth] of [
    [13.47, 0.135, 0.127],
    [13.79, 0.23, 0.205],
    [14.03, 0.185, 0.328],
    [14.22, 0.13, 0.359],
  ])
    fbox(out, 'bronze', F, -half - 0.1, half + 0.1, y, y + thick, 0, depth, C.leader);
  if (level > 0) {
    const n = level === 1 ? 15 : level === 2 ? 22 : 30;
    for (let i = 0; i < n; i++) {
      const x = -half + 0.165 + ((2 * half - 0.33) * i) / (n - 1);
      fbox(out, 'bronze', F, x - 0.048, x + 0.048, 13.77, 14.03, 0.1, 0.285, C.leader);
    }
  }
}
function build(raw, level) {
  const out = withFootprintCaps(rotated(raw));
  volumes(out, level);
  streetBase(out, level);
  facadeAbove(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
