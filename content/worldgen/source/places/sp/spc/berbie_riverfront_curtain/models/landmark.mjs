import {
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  fired: { slot: 'trim', graph: 'brick_flemish', roughness: 0.98 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  moss: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  shade: { slot: 'door', localRef: 'palette:#ffffff', roughness: 1 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
};

const { axis, front, routes, tower, deckY, gradeGrid } = controls;
const pink = rgb('b47f69'),
  rose = rgb('b98671'),
  trim = rgb('ac8f78');
const deep = rgb('69704c'),
  stone = rgb('b5a78f'),
  grey = rgb('666c70'),
  dark = rgb('362c28');
const iron = rgb('77786b');
const tint = (c, f) => c.map((x) => x * f);
const mix = (a, b, t) => a + (b - a) * t;
const tone = (i, j) =>
  0.53 * Math.sin(i * 6.193 + j * 9.347) + 0.47 * Math.cos(i * 11.71 - j * 4.92);
const tau = Math.PI * 2;
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const P = ([u, v], y) => W(u, y, v);
const XZ = ([u, v]) => {
  const [x, , z] = P([u, v], 0);
  return [x, z];
};
const plan = ([x, z]) => [x * axis[0] + z * axis[1], x * front[0] + z * front[1]];

function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function cylinder(out, slot, center, radii, rows, sides, color, index) {
  const [u, v] = center,
    [rx, rz] = radii;
  const rings = rows.map(([y, k], j) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (tau * i) / sides,
        q = k * (1 + 0.011 * tone(i, index));
      return W(u + rx * q * Math.sin(t), y, v + rz * q * Math.cos(t));
    }),
  );
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const b = (i + 1) % sides;
      quad4(
        out,
        slot,
        rings[j][i],
        rings[j][b],
        rings[j + 1][b],
        rings[j + 1][i],
        tint(color, 0.974 + 0.067 * tone(i, index)),
      );
    }
  fan(out, slot, rings.at(-1), tint(color, 1.04));
}

function miter(a, b, c) {
  if (!a || !c) return undefined;
  const left = wallFace(XZ(a), XZ(b)).normal,
    right = wallFace(XZ(b), XZ(c)).normal;
  const k = 1 + left[0] * right[0] + left[1] * right[1];
  if (k < 0.35) return undefined;
  return [(left[0] + right[0]) / k, (left[1] + right[1]) / k];
}

function segment(out, a, b, h0, h1, level, index, north, previous, next, entry) {
  const face = wallFace(XZ(a), XZ(b)),
    reverse = wallFace(XZ(b), XZ(a)),
    w = face.length;
  const start = miter(previous, a, b) ?? face.normal,
    end = miter(a, b, next) ?? face.normal;
  const P = (x, y, d) => {
    const normal = x === 0 ? start : x === w ? end : face.normal;
    const [a, , b] = face.P(x, y);
    return [a + normal[0] * d, y, b + normal[1] * d];
  };
  const lower = (x) => {
    const [i, , j] = P(x, 0, -2.4);
    return grade(...plan([i, j])) - 0.47;
  };
  const y0 = Math.min(lower(0), h0 - 1.9),
    y1 = Math.min(lower(w), h1 - 1.9);
  const s0 = mix(y0, h0, 0.42),
    s1 = mix(y1, h1, 0.42);
  const color = tint(pink, 0.97 + 0.1 * tone(index, 3));
  quad4(
    out,
    'moss',
    P(w, y1, -2.04),
    P(0, y0, -2.04),
    P(0, s0, -1.72),
    P(w, s1, -1.72),
    tint(deep, 0.965 + 0.11 * tone(index, 17)),
  );
  quad4(out, 'brick', P(w, s1, -1.72), P(0, s0, -1.72), P(0, h0, -1.26), P(w, h1, -1.26), color);
  quad4(
    out,
    'brick',
    P(0, y0, 0.925),
    P(w, y1, 0.925),
    P(w, h1, 0.925),
    P(0, h0, 0.925),
    tint(rose, 0.9),
  );
  quad4(
    out,
    'ashlar',
    P(0, h0, 0.926),
    P(w, h1, 0.926),
    P(w, h1, -1.28),
    P(0, h0, -1.28),
    tint(stone, 1.02),
  );
  if (!entry) {
    const parapet = 0.83;
    quad4(
      out,
      'fired',
      P(w, h1, -1.33),
      P(0, h0, -1.33),
      P(0, h0 + parapet, -1.33),
      P(w, h1 + parapet, -1.33),
      tint(color, 0.91),
    );
    quad4(
      out,
      'fired',
      P(0, h0, -0.92),
      P(w, h1, -0.92),
      P(w, h1 + parapet, -0.92),
      P(0, h0 + parapet, -0.92),
      tint(trim, 1.09),
    );
    quad4(
      out,
      'ashlar',
      P(0, h0 + parapet, -0.92),
      P(w, h1 + parapet, -0.92),
      P(w, h1 + parapet, -1.38),
      P(0, h0 + parapet, -1.38),
      tint(stone, 1.07),
    );
  }
  if (!previous)
    quad4(out, 'brick', P(0, y0, -2.04), P(0, y0, 0.925), P(0, h0, 0.925), P(0, h0, -1.26), color);
  if (!next)
    quad4(out, 'brick', P(w, y1, 0.925), P(w, y1, -2.04), P(w, h1, -1.26), P(w, h1, 0.925), color);
  if (north) {
    fbox(out, 'ashlar', face, 0, w, h0, h0 + 0.66, 0.535, 0.915, tint(stone, 0.93));
    fbox(out, 'ashlar', face, 0, w, h0 + 0.66, h0 + 0.795, 0.5, 0.918, tint(stone, 1.0));
    const bays = 8;
    for (let i = 0; i < bays; i++) {
      const t = (i + 0.4) / bays;
      const center = reverse.P(w * t, 0, 1.91),
        xz = plan([center[0], center[2]]);
      const y = mix(y1, y0, t),
        top = mix(h1, h0, t),
        foot = mix(y, top, 0.18);
      const sizes = [1.22, 1.07];
      cylinder(
        out,
        'brick',
        xz,
        sizes,
        level === 0
          ? [
              [foot, 1],
              [top - 1.24, 0.64],
            ]
          : [
              [foot, 1.1],
              [foot + 0.34, 1],
              [mix(foot, top, 0.53), 0.91],
              [top - 1.24, 0.74],
              [top - 0.98, 0.68],
            ],
        [5, 7, 10, 14][level],
        tint(rose, 0.97 + 0.13 * tone(i, index)),
        i + 140,
      );
    }
    if (level > 0) {
      const num = level === 1 ? 14 : level === 2 ? 22 : 26;
      for (let i = 1; i < num; i++) {
        if (i % 8 === 5) continue;
        const u = (w * i) / num,
          y = mix(h1, h0, i / num) - 3.28;
        const c = level === 3 ? 0.092 : 0;
        opening(out, reverse, u, y, 0.63 + 0.075 * tone(i, index), 1.17, {
          head: 'round',
          d: 1.42,
          glassSlot: 'shade',
          glass: tint(dark, 0.91 + 0.12 * tone(i, 3.3)),
          frameSlot: 'fired',
          frame: tint(trim, 0.91),
          frameWidth: c,
          frameDepth: 0.08,
          sill: false,
        });
      }
      if (level > 1) {
        const count = level === 2 ? 9 : 15;
        const radius = 0.036,
          segments = level === 2 ? 6 : 10;
        for (let i = 0; i < count; i++) {
          const u = 2 + ((w - 4) * i) / (count - 1);
          const frames = Array.from({ length: segments + 1 }, (_, j) => {
            const a = (Math.PI * j) / segments,
              d = -0.237 + 0.885 * Math.cos(a),
              y = h0 + 1.46 + 1.06 * Math.sin(a);
            return [
              P(u - radius, y, d),
              P(u + radius, y, d),
              P(u + radius, y + radius * 1.4, d),
              P(u - radius, y + radius * 1.4, d),
            ];
          });
          for (let j = 0; j < segments; j++)
            for (let k = 0; k < 4; k++) {
              const a = frames[j],
                b = frames[j + 1],
                n = (k + 1) % 4;
              quad4(out, 'iron', a[n], a[k], b[k], b[n], iron);
            }
          for (const d of [-1.122, 0.648])
            fbox(
              out,
              'iron',
              face,
              u - radius,
              u + radius,
              h0 + 0.69,
              h0 + 1.47,
              d - radius,
              d + radius,
              iron,
            );
        }
      }
    }
  }
  if (level > 1) {
    const blocks = Math.max(1, Math.floor(w / (level === 2 ? 3.25 : 1.72)));
    for (let k = 0; k < blocks; k++) {
      const t = k / blocks,
        g = (k + 1) / blocks;
      const left = w * t + 0.02,
        right = w * g - 0.02;
      if (right - left < 0.03) continue;
      const a = mix(s1, s0, t),
        b = mix(s1, s0, g);
      const h = 0.39 + 0.25 * tone(k, index);
      quad4(
        out,
        'moss',
        reverse.P(left, a - 1.14, 1.84),
        reverse.P(right, b - 1.11, 1.84),
        reverse.P(right, b + h, 1.657),
        reverse.P(left, a + h, 1.657),
        tint(deep, 0.96 + 0.15 * tone(k, index)),
      );
    }
  }
}

function walk(out, level) {
  const points = routes.flatMap(({ plan }) => plan);
  const tops = points.map(([u, v]) => Math.max(deckY, grade(u, v) - 0.2));
  for (let j = 0; j + 1 < points.length; j++) {
    const a = points[j],
      b = points[j + 1],
      north = j === 10,
      entry = j === routes[0].plan.length - 1;
    segment(out, a, b, tops[j], tops[j + 1], level, j, north, points[j - 1], points[j + 2], entry);
  }
}

function cornerTower(out, level) {
  const { center, radius } = tower;
  const base = grade(center[0] - 1.33, center[1] - 1.04) - 0.31,
    top = deckY + 4.91;
  const rows =
    level === 0
      ? [
          [base, 1.04],
          [top, 0.92],
        ]
      : level === 1
        ? [
            [base, 1.06],
            [deckY - 0.18, 0.98],
            [deckY + 0.1, 0.96],
            [top, 0.93],
          ]
        : [
            [base, 1.1],
            [base + 0.78, 1.08],
            [deckY - 2.92, 1],
            [deckY - 0.45, 0.96],
            [deckY + 0.15, 0.92],
            [top - 0.55, 0.925],
            [top - 0.46, 0.97],
            [top, 0.95],
          ];
  cylinder(out, 'brick', center, radius, rows, [6, 10, 16, 24][level], tint(rose, 1.01), 7);
  cylinder(
    out,
    'slate',
    center,
    radius,
    level === 0
      ? [
          [top, 1],
          [top + 6.58, 0.053],
        ]
      : [
          [top - 0.11, 1.05],
          [top + 0.33, 1],
          [top + 1.29, 0.83],
          [top + 5.92, 0.17],
          [top + 6.55, 0.058],
        ],
    [6, 9, 12, 19][level],
    grey,
    19,
  );
  if (level > 1) {
    const [u, v] = center,
      f = facade(
        XZ([u, v - radius[1] + 0.035]),
        axis.map((n) => -n),
      );
    opening(out, f, 0, deckY - 1.48, 0.48, 1.8, {
      head: 'round',
      d: 0.032,
      glassSlot: 'shade',
      glass: dark,
      frameSlot: 'fired',
      frame: trim,
      frameWidth: level === 3 ? 0.081 : 0,
      frameDepth: 0.106,
      sill: false,
    });
  }
}

function build(out, level) {
  walk(out, level);
  cornerTower(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
