import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  smooth: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64 },
};
const C = {
  stone: rgb('b9b3a4'),
  smooth: rgb('c5bdb0'),
  base: rgb('aaa598'),
  dark: rgb('8f8d81'),
  roof: rgb('9b998d'),
  glass: rgb('829795'),
  frame: rgb('777a70'),
};
const { grade, foundation, center, axis, cross } = site,
  Y = (y) => grade + y;
const point = (u, d) => [
  center[0] + axis[0] * u + cross[0] * d,
  center[1] + axis[1] * u + cross[1] * d,
];
const at = ([x, z], y) => [x, Y(y), z];
const rad = Math.atan2(axis[1], axis[0]);
const face = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));

function ring(out, slot, rows, sides, color) {
  lathe(
    out,
    slot,
    center,
    rows.map(([y, z]) => [Y(y), z, z]),
    sides,
    color,
    { rotation: rad },
  );
}
function floor(out, mesh, level) {
  extrude(mesh, 'base', site.outline, foundation, Y(2.75), C.base, { topSlot: 'base' });
  extrude(mesh, 'stone', site.base, Y(2.71), Y(11.72), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const [r, ...holes] of site.terrace)
    extrude(mesh, 'base', r, foundation, Y(4.81), C.base, { holes });
  if (level >= 1)
    for (const S of face(site.base)) {
      for (const [y, h, d] of [
        [2.82, 0.37, 0.13],
        [8.92, 0.14, 0.08],
        [11.36, 0.33, 0.18],
      ])
        fbox(out, 'smooth', S, 0, S.length, Y(y), Y(y + h), -0.17, d, C.smooth);
    }
}

function entry(out, F, level, depth = 0) {
  const u = F.length * 0.5,
    w = 7.75;
  const columns = [u - w, u + w];
  for (const x of columns)
    fbox(out, 'base', F, x - 0.73, x + 0.73, Y(2.76), Y(15.01), -2.25, 0.71, C.base);
  fbox(out, 'glass', F, u - w + 0.72, u + w - 0.72, Y(4.69), Y(15.13), -2.02, 0.087, C.glass);
  if (level >= 1) {
    for (const x of [-1, -0.67, -0.34, 0, 0.34, 0.67, 1].map((a) => u + (w - 0.73) * a))
      quad4(
        out,
        'smooth',
        F.P(x - 0.035, Y(4.67), 0.102),
        F.P(x + 0.035, Y(4.67), 0.102),
        F.P(x + 0.035, Y(15.03), 0.102),
        F.P(x - 0.035, Y(15.03), 0.102),
        C.frame,
      );
    for (const y of [6.96, 9.55, 12.23])
      quad4(
        out,
        'base',
        F.P(u - w + 0.68, Y(y), 0.104),
        F.P(u + w - 0.68, Y(y), 0.104),
        F.P(u + w - 0.68, Y(y + 0.061), 0.104),
        F.P(u - w + 0.68, Y(y + 0.061), 0.104),
        C.frame,
      );
  }
  const n = level === 0 ? 4 : level === 1 ? 7 : 13;
  for (let i = 0; i < n; i++) {
    const d = 0.32 + depth + (n - i) * 0.465;
    const h = ((i + 1) * 4.67) / n;
    fbox(out, 'base', F, u - w - 0.77, u + w + 0.77, foundation, Y(h), -0.13, d, C.base);
  }
  fbox(out, 'base', F, u - w - 1.21, u + w + 1.21, Y(4.53), Y(4.73), -0.16, 0.75 + depth, C.smooth);
}
function upper(out, level) {
  const n = level === 0 ? 16 : level === 1 ? 24 : 40;
  ring(
    out,
    'base',
    [
      [10.96, 33.2],
      [14.79, 35.15],
      [15.03, 35.31],
    ],
    n,
    C.dark,
  );
  ring(
    out,
    'stone',
    [
      [14.78, 39.28],
      [15.52, 40.14],
      [16.14, 40.33],
      [23.25, 40.33],
      [23.83, 39.92],
    ],
    n,
    C.stone,
  );
  ring(
    out,
    'smooth',
    [
      [15.27, 40.21],
      [15.53, 40.43],
    ],
    n,
    C.smooth,
  );
  ring(
    out,
    'smooth',
    [
      [23.29, 40.42],
      [23.91, 39.98],
    ],
    n,
    C.smooth,
  );
  ring(
    out,
    'roof',
    [
      [23.88, 39.99],
      [24.56, 37.94],
      [24.66, 36.42],
    ],
    n,
    C.roof,
  );
  if (level >= 1) {
    const skirt = (y, a) =>
      at([center[0] + 40.38 * Math.cos(a), center[1] + 40.38 * Math.sin(a)], y);
    for (const y of [17.37, 19.45, 21.63]) {
      for (let i = 0; i < n; i++) {
        const a = rad + (i * Math.PI * 2) / n,
          b = rad + ((i + 1) * Math.PI * 2) / n;
        quad4(
          out,
          'smooth',
          skirt(y, b),
          skirt(y, a),
          skirt(y + 0.039, a),
          skirt(y + 0.039, b),
          C.smooth,
        );
      }
    }
    const y = 13.16,
      r = 35.26;
    for (let i = 0; i < n; i++) {
      const a = rad + ((i + 0.16) * Math.PI * 2) / n,
        b = rad + ((i + 0.78) * Math.PI * 2) / n;
      const P = (h, w) => at([center[0] + r * Math.cos(w), center[1] + r * Math.sin(w)], h);
      quad4(out, 'glass', P(y, b), P(y, a), P(14.53, a), P(14.53, b), C.glass);
    }
  }
}
function handle(out, d, level) {
  const inner = roundArch(5.58, level === 0 ? 8 : level === 1 ? 10 : 18),
    outer = roundArch(7.18, inner.length - 1);
  const low = 24.41;
  const face = (x, y, s) => at(point(x, d + s), low + y);
  for (const [i, [u, y]] of inner.slice(0, -1).entries()) {
    const [v, h] = inner[i + 1],
      [a, b] = outer[i],
      [k, w] = outer[i + 1];
    quad4(
      out,
      'smooth',
      face(u, y, 0.79),
      face(v, h, 0.79),
      face(k, w, 0.79),
      face(a, b, 0.79),
      C.smooth,
    );
    quad4(
      out,
      'smooth',
      face(v, h, -0.79),
      face(u, y, -0.79),
      face(a, b, -0.79),
      face(k, w, -0.79),
      C.smooth,
    );
    quad4(
      out,
      'stone',
      face(v, h, 0.79),
      face(u, y, 0.79),
      face(u, y, -0.79),
      face(v, h, -0.79),
      C.dark,
    );
    quad4(
      out,
      'smooth',
      face(a, b, 0.79),
      face(k, w, 0.79),
      face(k, w, -0.79),
      face(a, b, -0.79),
      C.smooth,
    );
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  floor(out, mesh, level);
  upper(out, level);
  entry(out, wallFace(...site.front), level, 0);
  entry(out, wallFace(...site.rear), level, -0.3);
  handle(out, 25.51, level);
  handle(out, -25.51, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
