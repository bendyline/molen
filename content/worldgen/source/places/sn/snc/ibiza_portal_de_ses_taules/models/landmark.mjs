import {
  face,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_limestone', 0.98),
  ashlar: surface('trim', 'stone_sandstone_raw', 0.96),
  sculpture: surface('trim', 'stone_limestone_raw', 0.95),
  paving: surface('foundation', 'stone_limestone_weathered', 0.98),
  wood: surface('trim', 'wood_plain', 0.97),
  iron: surface('trim', 'metal_painted', 0.82, 0.28),
};
const t = palette({
  wall: '9b9689',
  course: 'a8a294',
  sand: 'b4a08b',
  sandShade: '9b8773',
  ivory: 'c2b9a7',
  paving: '817e73',
  wood: '3c332b',
  iron: '514c42',
  relief: 'b8a389',
  darkRelief: '998470',
});
const { axis, span, clearRadius, spring, deep } = site;
const right = [axis[1], -axis[0]];
const floorAt = (z) => Math.min(deep, Math.max(-0.5, z)) * site.grade;
function point([x, y, z]) {
  z += x * site.curtainSkew;
  return [right[0] * x + axis[0] * z, y + floorAt(z), right[1] * x + axis[1] * z];
}
function localFace(out, slot, points, n, color) {
  face(
    out,
    slot,
    points.map(point),
    [right[0] * n[0] + axis[0] * n[2], n[1], right[1] * n[0] + axis[1] * n[2]],
    color,
  );
}
function block(out, slot, lo, hi, color) {
  const [x, y, z] = lo,
    [u, v, w] = hi;
  localFace(
    out,
    slot,
    [
      [x, y, z],
      [u, y, z],
      [u, v, z],
      [x, v, z],
    ],
    [0, 0, -1],
    color,
  );
  localFace(
    out,
    slot,
    [
      [u, y, w],
      [x, y, w],
      [x, v, w],
      [u, v, w],
    ],
    [0, 0, 1],
    color,
  );
  localFace(
    out,
    slot,
    [
      [x, y, w],
      [x, y, z],
      [x, v, z],
      [x, v, w],
    ],
    [-1, 0, 0],
    color,
  );
  localFace(
    out,
    slot,
    [
      [u, y, z],
      [u, y, w],
      [u, v, w],
      [u, v, z],
    ],
    [1, 0, 0],
    color,
  );
  localFace(
    out,
    slot,
    [
      [x, v, z],
      [u, v, z],
      [u, v, w],
      [x, v, w],
    ],
    [0, 1, 0],
    color,
  );
  localFace(
    out,
    slot,
    [
      [x, y, w],
      [u, y, w],
      [u, y, z],
      [x, y, z],
    ],
    [0, -1, 0],
    color,
  );
}
function arcPoint(radius, angle, z, centerY = spring) {
  return [radius * Math.cos(angle), centerY + radius * Math.sin(angle), z];
}
function vault(out, segments, z0, z1, ys, wallColor, slot) {
  for (let i = 0; i < segments; i++) {
    const a = (i * Math.PI) / segments,
      b = ((i + 1) * Math.PI) / segments;
    const f = arcPoint(clearRadius, a, z0),
      g = arcPoint(clearRadius, b, z0);
    const h = arcPoint(clearRadius, b, z1),
      j = arcPoint(clearRadius, a, z1);
    const m = (a + b) / 2;
    localFace(out, slot, [f, g, h, j], [-Math.cos(m), -Math.sin(m), 0], wallColor);
    localFace(out, slot, [f, [f[0], ys, z0], [g[0], ys, z0], g], [0, 0, -1], wallColor);
    localFace(out, slot, [h, [h[0], ys, z1], [j[0], ys, z1], j], [0, 0, 1], wallColor);
  }
}
function ring(out, count, z0, z1, thickness, detailed) {
  for (let i = 0; i < count; i++) {
    const pad = detailed ? 0.004 : 0,
      a = (i * Math.PI) / count + pad,
      b = ((i + 1) * Math.PI) / count - pad;
    const r = clearRadius,
      s = r + thickness;
    const u = arcPoint(r, a, z0),
      v = arcPoint(r, b, z0),
      w = arcPoint(s, b, z0),
      x = arcPoint(s, a, z0);
    const col = detailed && i % 4 === 2 ? t.sandShade : t.sand;
    localFace(out, 'ashlar', [u, v, w, x], [0, 0, -1], col);
    localFace(
      out,
      'ashlar',
      [
        [...x.slice(0, 2), z1],
        [...w.slice(0, 2), z1],
        [...v.slice(0, 2), z1],
        [...u.slice(0, 2), z1],
      ],
      [0, 0, 1],
      col,
    );
    localFace(
      out,
      'ashlar',
      [u, [...u.slice(0, 2), z1], [...v.slice(0, 2), z1], v],
      [-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0],
      col,
    );
    localFace(
      out,
      'ashlar',
      [x, w, [...w.slice(0, 2), z1], [...x.slice(0, 2), z1]],
      [Math.cos((a + b) / 2), Math.sin((a + b) / 2), 0],
      col,
    );
  }
}
function ashlarJambs(out, z0, z1, depth, detail) {
  const courses = detail ? 8 : 1;
  for (const side of [-1, 1])
    for (let i = 0; i < courses; i++) {
      const y = (i * spring) / courses;
      const edge = clearRadius + depth + (detail && i % 2 === 1 ? 0.12 : 0);
      const ends = [side * clearRadius, side * edge].sort((a, b) => a - b);
      block(
        out,
        'ashlar',
        [ends[0], y, z0],
        [ends[1], ((i + 1) * spring) / courses - (detail ? 0.008 : 0), z1],
        i % 4 === 2 ? t.sandShade : t.sand,
      );
    }
}
function statue(out, x, detail, kind) {
  const bottom = 0.76;
  block(out, 'sculpture', [x - 0.39, 0.28, -0.76], [x + 0.39, bottom, -0.22], t.ivory);
  const layers = [
    [0, 0.23, 0.09],
    [0.29, 0.25, 0.11],
    [0.64, 0.2, 0.125],
    [0.92, 0.17, 0.12],
    [1.19, 0.235, 0.115],
    [1.39, 0.17, 0.095],
    [1.47, 0.085, 0.065],
  ];
  const num = detail ? 10 : 6;
  for (let j = 1; j < layers.length; j++) {
    const lo = layers[j - 1],
      hi = layers[j];
    const profile = (row, a) => [
      x + row[1] * (Math.cos(a) + 0.045 * Math.cos(3 * a)) + (kind ? 0.04 : -0.03) * row[0],
      bottom + row[0],
      -0.63 + row[2] * Math.sin(a),
    ];
    for (let i = 0; i < num; i++) {
      const a = (i / num) * 2 * Math.PI,
        b = ((i + 1) / num) * 2 * Math.PI;
      localFace(
        out,
        'sculpture',
        [profile(lo, a), profile(lo, b), profile(hi, b), profile(hi, a)],
        [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
        i % 5 === 1 ? t.course : t.ivory,
      );
    }
  }
  const top = layers.at(-1);
  localFace(
    out,
    'sculpture',
    Array.from({ length: num }, (_, i) => {
      const a = (i / num) * 2 * Math.PI;
      return [
        x + top[1] * Math.cos(a) + (kind ? 0.04 : -0.03) * top[0],
        bottom + top[0],
        -0.63 + top[2] * Math.sin(a),
      ];
    }),
    [0, 1, 0],
    t.ivory,
  );
}
function insignia(out, detail) {
  block(out, 'ashlar', [-2.04, 4.02, -0.66], [2.04, 4.21, 0.39], t.sand);
  block(out, 'ashlar', [-1.52, 4.21, -0.35], [1.52, 6.76, 0.07], t.sand);
  block(out, 'ashlar', [-1.39, 4.31, -0.4], [1.39, 5.12, -0.343], t.relief);
  const shield = [
    [-0.75, 6.23],
    [-0.72, 5.6],
    [-0.48, 5.42],
    [0, 5.29],
    [0.48, 5.42],
    [0.72, 5.6],
    [0.75, 6.23],
  ];
  localFace(
    out,
    'ashlar',
    shield.map(([x, y]) => [x, y, -0.48]),
    [0, 0, -1],
    t.darkRelief,
  );
  for (let i = 0; i < shield.length; i++) {
    const [x, y] = shield[i],
      [u, v] = shield[(i + 1) % shield.length];
    tube(out, 'ashlar', point([x, y, -0.494]), point([u, v, -0.494]), 0.039, t.relief, 5);
  }
  for (let i = 0; i < (detail ? 8 : 4); i++) {
    const n = detail ? 8 : 4,
      x = -0.57 + ((i + 0.5) * 1.14) / n;
    block(out, 'sculpture', [x - 0.015, 5.57, -0.494], [x + 0.018, 6.15, -0.473], t.relief);
  }
  block(out, 'ashlar', [-0.77, 6.26, -0.53], [0.77, 6.39, -0.443], t.relief);
  for (let i = 0; i < 7; i++) {
    const x = -0.68 + i * 0.225,
      y = 6.39 + 0.12 * (1 - Math.abs(x));
    block(out, 'ashlar', [x - 0.055, 6.38, -0.51], [x + 0.055, y, -0.445], t.relief);
  }
}
function hardware(out, detail) {
  for (const side of [-1, 1]) {
    const x = side * (clearRadius - 0.07);
    block(out, 'wood', [x - 0.055, 0, 0.53], [x + 0.055, 2.52, 1.79], t.wood);
    block(out, 'wood', [x - 0.052, 0.05, 3.84], [x + 0.052, 2.44, 5.17], t.wood);
    for (const y of [0.46, 1.69, 2.17])
      block(out, 'iron', [x - 0.066, y, 0.55], [x + 0.065, y + 0.042, 1.78], t.iron);
    const edge = side * (clearRadius + 0.35);
    tube(
      out,
      'iron',
      point([edge, 3.19, -0.54]),
      point([edge + side * 0.4, 0.06, -3.12]),
      detail ? 0.019 : 0.024,
      t.iron,
      detail ? 7 : 5,
    );
  }
}
function build(out, level) {
  const segments = [10, 14, 20, 30][level],
    front = site.wallFront,
    top = site.crown;
  const r = clearRadius;
  block(out, 'wall', [-span[0], -0.52, front], [-r, top, deep], t.wall);
  block(out, 'wall', [r, -0.52, front], [span[1], top, deep], t.wall);
  block(out, 'wall', [-r, spring + r + 0.05, front], [r, top, deep], t.wall);
  vault(out, segments, front, deep, spring + r + 0.05, t.course, 'wall');
  block(out, 'wall', [-span[0], top, front - 0.085], [span[1], top + 0.17, deep + 0.065], t.course);
  block(out, 'paving', [-r, -0.1, front], [r, -0.034, deep], t.paving);
  ring(out, segments, front - 0.43, front - 0.008, 0.44, level > 1);
  ashlarJambs(out, front - 0.42, front - 0.014, 0.43, level > 1);
  if (level === 0) {
    block(out, 'ashlar', [-1.52, 4.03, -0.56], [1.52, 6.74, 0.04], t.sand);
    return;
  }
  insignia(out, level > 2);
  statue(out, -2.74, level > 2, false);
  statue(out, 2.75, level > 2, true);
  for (const z of [2.7, deep - 0.32]) {
    ring(out, segments, z, z + 0.3, 0.24, level > 1);
    ashlarJambs(out, z, z + 0.295, 0.24, level > 1);
  }
  if (level > 1) hardware(out, level === 3);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
