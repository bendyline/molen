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
  opening,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
};
const C = Object.fromEntries(
  Object.entries({
    stone: 'e4dfd3',
    cut: 'e6dfcb',
    plinth: 'a0a29f',
    dark: '6b7478',
    brick: 'ad8773',
    slate: '56626a',
    copper: 'c69d61',
    iron: 'ab8756',
    warmWood: '925b36',
    oak: '704928',
    glass: '515f67',
    glassLight: '617582',
    glassDark: '3f4c4e',
  }).map(([key, value]) => [key, rgb(value)]),
);
const { local, front, foundation, u, v } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const { center, z: street } = front;
const F = facade([center, street], [-1, 0]);
const half = (front.xMax - front.xMin) / 2;
const mainTop = 16.04;
const brownRoof = 7.96;
const bowHalf = 1.7,
  bodyBow = 4.71;
const bay = (x) => 0.17 + 0.64 * (1 - (x / bowHalf) ** 2);
const door = { at: -4.78, width: 2.04, bottom: 0.105, top: 3.65, depth: 0.22 };

function transformed(out) {
  const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  return withFootprintCaps(
    Object.fromEntries(
      ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, pts, normal, uv, color) =>
          out[name](slot, ref, pts.map(rotate), rotate(normal), uv, color),
      ]),
    ),
  );
}
function wall(out, material, min, max, low, top, depth, color) {
  if (max - min < 0.002 || top - low < 0.002) return;
  quad4(
    out,
    material,
    F.P(min, low, depth),
    F.P(max, low, depth),
    F.P(max, top, depth),
    F.P(min, top, depth),
    color,
  );
}
function halfPlane(z, near) {
  const keep = (p) => (near ? p[1] <= z : p[1] >= z);
  return local.flatMap((p, i) => {
    const q = local[(i + 1) % local.length];
    if (keep(p) === keep(q)) return keep(p) ? [p] : [];
    const cross = [p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]), z];
    return keep(p) ? [p, cross] : [cross];
  });
}
function roof(out, left, right, z0, z1, y0, y1) {
  const outer = [
    [left, y0, z0],
    [left, y0, z1],
    [right, y0, z1],
    [right, y0, z0],
  ];
  const rise = [
    [left + 1.17, y1, z0 + 2.7],
    [left + 1.17, y1, z1 - 1.24],
    [right - 1.17, y1, z1 - 1.24],
    [right - 1.17, y1, z0 + 2.7],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'slate', outer[i], outer[j], rise[j], rise[i], C.slate);
  }
  fan(out, 'slate', rise, C.slate);
}
function envelope(out, level) {
  const frontRing = outwardRing(halfPlane(brownRoof, true));
  for (let i = 0; i < frontRing.length; i++) {
    const a = frontRing[i],
      b = frontRing[(i + 1) % frontRing.length];
    if (Math.abs(a[1] - street) < 0.002 && Math.abs(b[1] - street) < 0.002) continue;
    quad4(
      out,
      'brick',
      [a[0], foundation, a[1]],
      [b[0], foundation, b[1]],
      [b[0], mainTop, b[1]],
      [a[0], mainTop, a[1]],
      C.brick,
    );
  }
  const rear = halfPlane(brownRoof, false);
  extrude(out, 'brick', rear, foundation, 12.7, C.brick, {
    top: true,
    topSlot: 'slate',
    topColor: C.slate,
  });
  roof(out, front.xMin, front.xMax, street, brownRoof, mainTop, 18.48);
  abox(out, 'brick', [front.xMin + 0.18, 16.58, -2.31], [front.xMin + 0.74, 19.05, -1.46], C.brick);
  abox(out, 'brick', [front.xMax - 0.75, 16.47, 3.03], [front.xMax - 0.23, 18.7, 3.91], C.brick);
  const R = facade([0.45, 12.55], [1, 0]);
  if (level > 0)
    for (const x of [-5.45, -3.15, -0.84])
      for (const y of [4.75, 8.45])
        opening(out, R, x, y, 1.06, 2.26, {
          glassSlot: 'glass',
          frameSlot: 'cut',
          glass: C.glass,
          frame: C.cut,
          frameWidth: level > 1 ? 0.098 : 0,
          transoms: level > 1 ? 1 : 0,
        });
}
function groundFloor(out, level) {
  const a = door.at - door.width / 2,
    b = door.at + door.width / 2;
  wall(out, 'cut', -half, a, foundation, 4.13, 0, C.plinth);
  wall(out, 'cut', b, half, foundation, 4.13, 0, C.plinth);
  wall(out, 'cut', a, b, door.top, 4.13, 0, C.plinth);
  wall(out, 'cut', a, b, foundation, door.bottom, 0, C.plinth);
  wall(out, 'oak', a, b, door.bottom, door.top, -door.depth, C.oak);
  for (const x of [a, b]) {
    const edge = [
      F.P(x, door.bottom, -door.depth),
      F.P(x, door.bottom, 0),
      F.P(x, door.top, 0),
      F.P(x, door.top, -door.depth),
    ];
    if (x === a) edge.reverse();
    quad4(out, 'cut', ...edge, C.dark);
  }
  fbox(out, 'cut', F, a - 0.16, b + 0.16, door.top, door.top + 0.16, 0, 0.125, C.dark);
  fbox(out, 'cut', F, a - 0.15, b + 0.15, -0.105, door.bottom, -door.depth, 0.12, C.plinth);
  if (level > 0) {
    for (const x of [door.at - 0.485, door.at + 0.485]) {
      fbox(out, 'oak', F, x - 0.408, x + 0.408, 0.19, 3.47, -0.215, -0.16, C.warmWood);
      fbox(out, 'glass', F, x - 0.309, x + 0.309, 0.79, 3.32, -0.159, -0.145, C.glassDark);
      for (const y of [1.16, 2.63])
        fbox(out, 'oak', F, x - 0.339, x + 0.339, y, y + 0.08, -0.149, -0.07, C.warmWood);
    }
    for (const x of [-2.5, -1.36, -0.21, 0.94, 2.08, 4.67]) {
      const w = x > 4 ? 1.59 : 0.69;
      opening(out, F, x, 0.75, w, 2.26, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'cut',
        glass: C.glassDark,
        frame: C.plinth,
        frameWidth: 0.073,
        frameDepth: 0.132,
        mullions: level > 1 ? 4 : 2,
        transoms: 1,
      });
      if (x < 4)
        opening(out, F, x, 0.06, 0.67, 0.41, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'cut',
          glass: C.glassDark,
          frame: C.dark,
          frameWidth: 0.037,
          mullions: level > 1 ? 4 : 1,
          sill: false,
        });
    }
  }
}
function sash(out, x, y, w, h, depth, tall, level) {
  const head = tall ? 'round' : 'flat';
  opening(out, F, x, y, w, h, {
    head,
    d: depth + 0.035,
    glassSlot: 'glass',
    frameSlot: 'oak',
    glass: C.glass,
    frame: C.warmWood,
    frameWidth: level > 0 ? 0.092 : 0,
    frameDepth: depth + 0.095,
    sill: level > 1,
    mullions: level > 0 ? 1 : 0,
    transoms: level > 1 ? 1 : 0,
  });
}
function balcony(out, points, y, ht, level) {
  const lower = points.map(([x, d]) => F.P(x, y + 0.06, d)),
    top = points.map(([x, d]) => F.P(x, y + ht, d));
  beamPath(out, 'bronze', lower, 0.063, 0.041, C.copper);
  beamPath(out, 'bronze', top, 0.041, 0.048, C.copper);
  if (level === 0) return;
  for (let i = 1; i < points.length; i++) {
    const [a, da] = points[i - 1],
      [b, db] = points[i],
      n = level === 1 ? 1 : 3;
    for (let j = 0; j < n; j++) {
      const fraction = j / n,
        x = a + (b - a) * fraction,
        d = da + (db - da) * fraction;
      beam(out, 'bronze', F.P(x, y + 0.08, d), F.P(x, y + ht, d), 0.032, 0.033, C.iron);
    }
    if (level < 2) continue;
    const x = (a + b) / 2,
      d = (da + db) / 2,
      curl = [];
    const segments = level === 3 ? 8 : 6;
    for (let j = 0; j <= segments; j++) {
      const t = j / segments,
        rad = 0.146 - 0.081 * t,
        angle = t * Math.PI * 2;
      curl.push(F.P(x + Math.sin(angle) * rad, y + 0.45 + Math.cos(angle) * rad, d + 0.028));
    }
    beamPath(out, 'bronze', curl, 0.023, 0.024, C.copper);
  }
}
function bowed(out, c, level) {
  const xs =
    level === 0
      ? [-bowHalf, 0, bowHalf]
      : level === 1
        ? [-bowHalf, -0.85, 0, 0.85, bowHalf]
        : [-bowHalf, -1.12, -0.55, 0, 0.55, 1.12, bowHalf];
  for (const [lo, hi, material, color] of [
    [4.06, 4.36, 'bronze', C.copper],
    [7.41, 7.69, 'bronze', C.copper],
    [11.3, 11.64, 'bronze', C.copper],
    [11.62, 11.84, 'cut', C.cut],
  ]) {
    for (let i = 1; i < xs.length; i++) {
      const a = xs[i - 1],
        b = xs[i],
        da = bay(a) + 0.047,
        db = bay(b) + 0.047;
      quad4(
        out,
        material,
        F.P(c + a, lo, da),
        F.P(c + b, lo, db),
        F.P(c + b, hi, db),
        F.P(c + a, hi, da),
        color,
      );
      quad4(
        out,
        material,
        F.P(c + a, hi, da),
        F.P(c + b, hi, db),
        F.P(c + b, hi, 0),
        F.P(c + a, hi, 0),
        color,
      );
    }
  }
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i],
      da = bay(a),
      db = bay(b);
    for (const [lo, hi] of [
      [4.33, 7.49],
      [7.64, 11.36],
    ]) {
      quad4(
        out,
        'glass',
        F.P(c + a, lo, da),
        F.P(c + b, lo, db),
        F.P(c + b, hi, db),
        F.P(c + a, hi, da),
        i % 2 ? C.glass : C.glassLight,
      );
      if (level > 0)
        beam(
          out,
          'oak',
          F.P(c + a, hi - 0.62, da + 0.028),
          F.P(c + b, hi - 0.62, db + 0.028),
          0.071,
          0.066,
          C.warmWood,
        );
    }
  }
  for (const x of xs)
    beam(
      out,
      'oak',
      F.P(c + x, 4.3, bay(x) + 0.03),
      F.P(c + x, 11.32, bay(x) + 0.03),
      0.083,
      0.064,
      C.warmWood,
    );
  for (const side of [-1, 1]) {
    const x = c + side * bowHalf,
      target = F.P(x, 0, 0.11)[0];
    if (level > 0)
      beamPath(
        out,
        'cut',
        [
          [x, 3.38, 0.022],
          [x, 3.7, 0.125],
          [x, 4.18, 0.302],
          [x, 4.48, 0.23],
        ].map((q) => F.P(...q)),
        0.22,
        0.19,
        C.cut,
      );
    abox(
      out,
      'stone',
      [target - 0.115, 4.28, street - 0.21],
      [target + 0.115, 11.61, street + 0.014],
      C.stone,
    );
  }
  for (const [y, ht] of [
    [4.34, 0.68],
    [7.66, 0.74],
    [11.8, 0.72],
  ])
    balcony(
      out,
      xs.map((x) => [c + x, bay(x) + 0.092]),
      y,
      ht,
      level,
    );
}
function frontWall(out, level) {
  wall(out, 'stone', -half, half, 4.13, mainTop, 0, C.stone);
  for (const c of [-bodyBow, bodyBow]) bowed(out, c, level);
  const centerWidth = bodyBow - bowHalf - 0.11;
  for (const x of [-0.66, 0.44]) {
    sash(out, x, 4.43, 1.02, 3.01, 0.016, false, level);
    sash(out, x - 0.07, 8.09, 1.07, 2.98, 0.014, false, level);
  }
  sash(out, 2.19, 4.55, 0.88, 2.29, 0.07, true, level);
  sash(out, 2.14, 8.19, 0.89, 2.58, 0.071, true, level);
  for (const x of [-4.63, -3.47, -0.99, 0.2, 1.39, 3.67, 4.81])
    sash(out, x, 12.15, 0.91, 2.94, 0.028, true, level);
  const mid = [
    [-centerWidth, 0.045],
    [-1.39, 0.333],
    [0, 0.512],
    [1.38, 0.436],
    [centerWidth, 0.061],
  ];
  for (let i = 1; i < mid.length; i++) {
    const [a, da] = mid[i - 1],
      [b, db] = mid[i];
    quad4(
      out,
      'cut',
      F.P(a, 4.01, da),
      F.P(b, 4.01, db),
      F.P(b, 4.25, db),
      F.P(a, 4.25, da),
      C.cut,
    );
    quad4(out, 'cut', F.P(a, 4.25, da), F.P(b, 4.25, db), F.P(b, 4.25, 0), F.P(a, 4.25, 0), C.cut);
  }
  balcony(
    out,
    mid.map(([x, d]) => [x, d + 0.028]),
    4.24,
    0.82,
    level,
  );
  for (const [y, h, d] of [
    [6.99, 0.13, 0.088],
    [7.28, 0.14, 0.106],
    [11.76, 0.18, 0.181],
    [15.48, 0.15, 0.19],
    [15.72, 0.25, 0.294],
    [15.98, 0.15, 0.385],
  ]) {
    if (y < 11)
      for (const side of [-1, 1]) {
        const a = side < 0 ? -half : bodyBow + bowHalf,
          b = side < 0 ? -bodyBow - bowHalf : half;
        fbox(out, 'cut', F, a, b, y, y + h, 0, d, C.dark);
      }
    else fbox(out, 'cut', F, -half, half, y, y + h, 0, d, C.cut);
  }
  for (const y of [4.83, 5.39, 5.96])
    for (const [a, b] of [
      [-3.01, -1.27],
      [1.02, 1.7],
      [2.67, 3.01],
    ]) {
      wall(out, 'cut', a, b, y, y + 0.15, 0.018, C.dark);
    }
  if (level > 1)
    for (let i = 0; i < 24; i++) {
      const x = -half + 0.24 + ((2 * half - 0.48) * i) / 23;
      fbox(out, 'cut', F, x - 0.082, x + 0.082, 15.67, 15.84, 0.053, 0.21, C.cut);
    }
}
function build(raw, level) {
  const out = transformed(raw);
  envelope(out, level);
  groundFloor(out, level);
  frontWall(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
