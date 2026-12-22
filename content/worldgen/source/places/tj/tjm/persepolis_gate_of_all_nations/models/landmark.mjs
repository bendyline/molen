import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  pier: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.98 },
  worn: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  dark: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.99 },
};

const { axis, front, westPiers, eastPiers, columns, wingWalls, gradeGrid } = controls;
const tan = rgb('b4a18a'),
  chalk = rgb('ccb89b'),
  old = rgb('afa18a'),
  core = rgb('a08f78'),
  joint = rgb('695744');
const mix = (a, b, t) => a + (b - a) * t;
const scale = (c, t) => c.map((v) => v * t);
const tone = (i, j) =>
  0.57 * Math.sin(i * 5.17 + j * 8.361) + 0.43 * Math.cos(i * 11.23 - j * 4.619);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (u, v, along) => facade(XZ([u, v]), along);
const tau = 2 * Math.PI;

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

function rings(out, slot, point, levels, sides, color) {
  const contour = levels.map((row, k) =>
    Array.from({ length: sides }, (_, i) => point(row, (i * tau) / sides, i, k)),
  );
  for (let j = 1; j < contour.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      quad4(
        out,
        slot,
        contour[j - 1][i],
        contour[j - 1][k],
        contour[j][k],
        contour[j][i],
        scale(color, 0.978 + 0.054 * tone(i, j)),
      );
    }
  }
  fan(out, slot, contour.at(-1), color);
}

function guardianVolume(out, face, slot, rows, sides, color) {
  rings(
    out,
    slot,
    ([u, y, d, rx, rz], a) => face.P(u + rx * Math.sin(a), y, d + rz * Math.cos(a)),
    rows,
    sides,
    color,
  );
}

function pierBody(out, p, side, index, level) {
  const [u, v] = p,
    y = grade(...p),
    h = side > 0 ? [13.09, 13.38][index] : [13.92, 12.51][index];
  const along = side > 0 ? front.map((n) => -n) : front;
  const f = F(u, v, along),
    c = scale(tan, 0.97 + 0.061 * tone(side, index));
  const near = 2.09,
    far = -2.42,
    half = 1.16;
  fbox(
    out,
    'paving',
    f,
    -1.32,
    1.33,
    y - 0.26,
    y + 0.46,
    far - 0.35,
    near + 0.37,
    scale(core, 0.94),
  );
  fbox(
    out,
    'pier',
    f,
    -0.98,
    0.98,
    y + 0.39,
    y + h - 0.08,
    far + 0.24,
    near - 0.22,
    scale(c, 0.93),
  );
  const courses = level === 0 ? 3 : level === 1 ? 5 : 9;
  for (let i = 0; i < courses; i++) {
    const lo = y + 0.41 + (i * (h - 0.52)) / courses,
      hi = y + 0.41 + ((i + 1) * (h - 0.52)) / courses;
    const nick = 0.055 * tone(i, side + index);
    const w = half * (1 - (0.12 * i) / courses) + nick;
    fbox(
      out,
      'pier',
      f,
      -w + nick,
      w,
      lo - 0.019,
      hi,
      far + 0.059 * i,
      near - 0.037 * i - 0.063 * tone(i, 1.9),
      scale(c, 0.98 + 0.13 * tone(i, index + side)),
    );
    if (level > 1 && i !== 0) {
      for (const inv of [-1, 1]) {
        const height = lo + 0.09 + 0.072 * tone(i + 3, inv),
          k = inv * (0.65 + 0.29 * tone(i, inv));
        quad4(
          out,
          'worn',
          f.P(k - 0.11, height, near - 0.037 * i - 0.063 * tone(i, 1.9) + 0.006),
          f.P(k + 0.19, height - 0.035, near - 0.037 * i - 0.063 * tone(i, 1.9) + 0.006),
          f.P(k + 0.1, height + 0.3, near - 0.037 * i - 0.063 * tone(i, 1.9) + 0.007),
          f.P(k - 0.06, height + 0.19, near - 0.037 * i - 0.063 * tone(i, 1.9) + 0.007),
          scale(core, 0.92 + 0.19 * tone(i, inv)),
        );
      }
    }
  }
  const crown = [
    [1.02, far + 0.34],
    [1.02, 0.1],
    [0.62, near - 0.43],
    [-0.37, near - 0.43],
    [-1.01, 0.37],
    [-1.01, far + 0.34],
  ];
  const ridge = crown.map(([x, z], k) =>
    f.P(x, y + h + 0.1 + 0.58 * (0.5 + 0.5 * tone(k + index, side)), z),
  );
  for (let k = 0; k < ridge.length; k++) {
    const j = (k + 1) % ridge.length;
    const a = crown[k],
      b = crown[j];
    quad4(
      out,
      'worn',
      f.P(...[a[0], y + h - 0.19, a[1]]),
      f.P(...[b[0], y + h - 0.19, b[1]]),
      ridge[j],
      ridge[k],
      scale(c, 0.92 + 0.12 * tone(k, index)),
    );
  }
  const center = f.P(-0.02, y + h + 0.19, -0.3);
  for (let i = 0; i < ridge.length; i++)
    tri(
      out,
      'worn',
      center,
      ridge[i],
      ridge[(i + 1) % ridge.length],
      scale(c, 1.1 + 0.1 * tone(i, 0.1)),
    );
  guardian(out, f, y, near, side, index, level);
  if (level > 0) guardianWing(out, u, v, y, index, side, level);
}

function guardian(out, face, base, wall, direction, index, level) {
  const east = direction > 0;
  const shade = scale(east ? chalk : old, east ? 0.99 + 0.041 * index : 0.92 + 0.065 * index);
  const p = (rows, sides, color = shade, slot = 'carving') =>
    guardianVolume(
      out,
      face,
      slot,
      (level === 0 ? rows.filter((_, i) => i === 0 || i === rows.length - 1) : rows).map(
        ([u, y, d, rx, rz]) => [u, y + base, wall + d - 0.13, rx, rz + 0.13],
      ),
      sides,
      color,
    );
  const sides = [4, 7, 10, 14][level];
  for (const sign of [-1, 1]) {
    p(
      [
        [sign * 0.54, 0.52, 0.22, 0.265, 0.33],
        [sign * 0.54, 0.85, 0.31, 0.25, 0.28],
        [sign * 0.46, 1.66, 0.18, 0.19, 0.23],
        [sign * 0.515, 2.38, 0.22, 0.25, 0.28],
        [sign * 0.55, 3.35, 0.17, 0.3, 0.33],
      ],
      sides,
      scale(shade, 0.93 + 0.03 * sign),
    );
  }
  p(
    [
      [0, 2.8, 0.17, 0.6, 0.28],
      [0, 3.34, 0.31, 0.85, 0.46],
      [0.03, 4.46, 0.3, 0.93, 0.51],
      [0.02, 5.61, 0.26, 0.775, 0.53],
      [0, 6.31, 0.17, 0.59, 0.33],
    ],
    sides,
    shade,
  );
  if (east) {
    p(
      [
        [0, 5.04, 0.49, 0.33, 0.29],
        [0, 5.2, 0.49, 0.47, 0.34],
        [0.02, 6.41, 0.48, 0.48, 0.38],
        [0.03, 7.4, 0.42, 0.36, 0.36],
      ],
      sides,
      scale(shade, 0.89),
    );
    p(
      [
        [0.025, 6.99, 0.49, 0.39, 0.36],
        [0.05, 7.69, 0.55, 0.52, 0.54],
        [0.06, 8.34, 0.39, 0.47, 0.4],
        [0.064, 8.53, 0.31, 0.4, 0.32],
      ],
      sides,
      shade,
    );
    p(
      [
        [0.06, 8.3, 0.37, 0.47, 0.36],
        [0.064, 8.65, 0.38, 0.55, 0.39],
        [0.04, 9.1, 0.32, 0.47, 0.34],
        [0.02, 9.44, 0.23, 0.52, 0.29],
        [0.035, 9.58, 0.22, 0.5, 0.27],
      ],
      sides,
      scale(shade, 1.06),
    );
    if (level > 0) {
      p(
        [
          [0.07, 7.43, 0.82, 0.09, 0.17],
          [0.056, 7.63, 0.93, 0.124, 0.19],
          [0.038, 7.95, 0.88, 0.087, 0.15],
          [0.025, 8.06, 0.69, 0.074, 0.07],
        ],
        7,
        scale(shade, 1.04),
      );
      for (const side of [-1, 1]) {
        const x = 0.07 + side * 0.239;
        p(
          [
            [x, 7.98, 0.81, 0.125, 0.07],
            [x, 8.066, 0.83, 0.156, 0.087],
            [x, 8.15, 0.695, 0.145, 0.088],
          ],
          6,
          scale(shade, 0.91),
        );
      }
    }
    if (level > 1) {
      reliefRows(out, face, base, wall, {
        from: 5.28,
        to: 6.94,
        width: 0.725,
        rows: level === 2 ? 7 : 15,
        curve: 0.87,
        fall: 0.13,
        slot: 'carving',
        c: scale(shade, 0.98),
      });
      reliefRows(out, face, base, wall, {
        from: 3.58,
        to: 4.88,
        width: 1.46,
        rows: level === 2 ? 5 : 10,
        curve: 0.81,
        fall: 0.2,
        slot: 'carving',
        c: scale(shade, 0.985),
      });
      reliefRows(out, face, base, wall, {
        from: 9.04,
        to: 9.55,
        width: 0.74,
        rows: level === 2 ? 2 : 4,
        curve: 0.63,
        fall: 0.16,
        slot: 'carving',
        c: shade,
      });
    }
  } else {
    const back = index === 0 ? 6.5 : 6.14;
    p(
      [
        [-0.07, 5.76, 0.38, 0.53, 0.34],
        [-0.13, 6.18, 0.44, 0.65, 0.43],
        [-0.15, back, 0.48, 0.57, 0.41],
        [-0.06, back + 0.44, 0.29, 0.4, 0.25],
        [0.13, back + 0.62, 0.19, 0.33, 0.23],
      ],
      sides,
      scale(shade, 0.91),
      'worn',
    );
    if (level > 1)
      reliefRows(out, face, base, wall, {
        from: 3.72,
        to: 5.2,
        width: 1.35,
        rows: level === 2 ? 6 : 12,
        curve: 0.815,
        fall: 0.18,
        slot: 'carving',
        c: scale(shade, 0.94),
      });
  }
}

function reliefRows(out, face, y, d, { from, to, width, rows, curve, fall, slot, c }) {
  const columns = Math.ceil(width * 10),
    sx = width / columns,
    spacing = (to - from) / rows;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < columns; j++) {
      const u = (j + 0.5 - columns * 0.5) * sx + ((i % 2) * 0.24 - 0.12) * sx;
      const v = y + from + (i + 0.5) * spacing;
      const wave = 0.026 * tone(i, j),
        f = curve - fall * ((2 * u) / width) ** 2;
      const a = u - sx * 0.43,
        b = u + sx * 0.43,
        h0 = v - spacing * 0.4,
        h1 = v + spacing * 0.4;
      const tip = face.P(u, v + 0.021, d + f + 0.056 + wave),
        color = scale(c, 0.97 + 0.11 * tone(i, j));
      const [p, q, r, s] = [
        [a, h0],
        [b, h0],
        [b, h1],
        [a, h1],
      ].map(([x, z]) => face.P(x, z, d + f));
      tri(out, slot, p, q, tip, scale(color, 0.94));
      tri(out, slot, q, r, tip, color);
      tri(out, slot, r, s, tip, scale(color, 1.053));
      tri(out, slot, s, p, tip, scale(color, 0.97));
    }
  }
}

function guardianWing(out, u, v, base, index, side, level) {
  const face = F(u, v + (index === 0 ? 1.15 : -1.15), index === 0 ? axis : axis.map((n) => -n));
  const dir = (index === 0 ? 1 : -1) * side;
  const p = (a, b, d = 0.071) => face.P(a * dir, base + b, d);
  const color = side > 0 ? scale(chalk, 0.98) : scale(old, 0.972);
  const quad = (a, b, c, d, tint) => {
    const points = [a, b, c, d].map((q) => p(...q));
    quad4(out, 'carving', ...(dir > 0 ? points : points.toReversed()), tint);
  };
  quad([-1.95, 2.88], [1.93, 3.47], [1.93, 4.74], [-1.95, 4.06], color);
  quad([-1.72, 4.0], [1.47, 4.5], [1.51, 5.53], [-1.65, 5.17], scale(color, 0.97));
  if (side > 0) {
    const feathers = [0, 9, 16, 23][level];
    for (let j = 0; j < feathers; j++) {
      const f = j / feathers,
        x = mix(-1.68, 1.24, f),
        y = mix(4.26, 5.05, f);
      const crest = mix(6.29, 8.05, f),
        slant = mix(0.31, 0.4, f);
      quad(
        [x, y, 0.16],
        [x + 0.17, y + 0.15, 0.221],
        [x + slant + 0.15, crest, 0.139],
        [x + slant, crest - 0.045, 0.11],
        scale(color, 1.01 + 0.11 * tone(j, base)),
      );
      if (level > 1) {
        quad(
          [x + slant, crest - 0.045, 0.11],
          [x + slant + 0.15, crest, 0.139],
          [x + slant + 0.15, crest, -0.25],
          [x + slant, crest - 0.045, -0.25],
          scale(color, 0.89),
        );
        quad(
          [x + 0.17, y + 0.15, 0.221],
          [x, y, 0.16],
          [x, y, -0.22],
          [x + 0.17, y + 0.15, -0.22],
          scale(color, 0.95),
        );
      }
      if (level === 3) {
        const a = x + 0.1,
          b = crest - 0.3;
        quad(
          [a, b - 1.15, 0.234],
          [a + 0.039, b - 1.15, 0.24],
          [x + slant + 0.055, b, 0.19],
          [x + slant + 0.015, b - 0.02, 0.17],
          scale(color, 1.14),
        );
      }
    }
  }
  if (level > 1)
    for (const x of [-1.55, -1.14, 1.04, 1.43]) {
      quad(
        [x, 0.65],
        [x + 0.28, 0.69],
        [x + 0.32, 3.23],
        [x - 0.08, 3.3],
        scale(color, 0.94 + 0.1 * tone(x, index)),
      );
    }
}

function columnsAt(out, level) {
  for (const [i, [u, v]] of columns.entries()) {
    const base = grade(u, v),
      tall = i !== 2,
      h = [16.12, 15.96, 0.46, 16.44][i];
    const sides = [6, 9, 20, 32][level];
    const contour = tall
      ? [
          [base - 0.16, 1.18, 0],
          [base + 0.15, 1.18, 0],
          [base + 0.23, 1.07, 0],
          [base + 0.8, 0.86, 0],
          [base + 1.06, 0.69, 0],
          [base + 1.24, 0.58, 1],
          [base + h - 4.4, 0.42, 1],
          [base + h - 4.21, 0.43, 0],
          [base + h - 4.06, 0.65, 0],
          [base + h - 3.59, 0.69, 0],
          [base + h - 3.32, 0.57, 0],
          [base + h - 2.93, 0.5, 1],
          [base + h - 2.43, 0.69, 0],
          [base + h - 2.16, 0.725, 0],
          [base + h - 1.85, 0.54, 0],
          [base + h - 1.55, 0.485, 1],
          [base + h - 0.67, 0.51, 1],
          [base + h - 0.55, 0.61, 0],
          [base + h - 0.22, 0.7, 0],
          [base + h, 0.53, 0],
        ]
      : [
          [base - 0.16, 1.15, 0],
          [base + 0.11, 1.15, 0],
          [base + 0.23, 0.92, 0],
          [base + 0.35, 0.7, 0],
          [base + h, 0.64, 0],
        ];
    const points =
      level === 0 && tall
        ? contour.filter((_, i) => [0, 2, 5, 6, 12, 18, 19].includes(i))
        : level < 2
          ? contour.filter((_, j) => j % 2 === 0 || j === contour.length - 1)
          : contour;
    const color = scale(chalk, 0.99 + 0.033 * tone(i, 7));
    rings(
      out,
      'pier',
      ([y, r, flute], a, j, k) => {
        const size =
          r *
          (1 + (level > 1 && flute ? (j % 2 === 0 ? 0.103 : -0.094) : 0) + 0.016 * tone(j, k + i));
        return W(u + size * Math.sin(a), y, v + size * Math.cos(a));
      },
      points,
      sides,
      color,
    );
    if (!tall || level === 0) continue;
    const cap = F(u, v, front),
      pieces = [-1, 1];
    for (const side of pieces) {
      guardianVolume(
        out,
        cap,
        'carving',
        [
          [side * 0.39, base + h - 0.55, 0, 0.41, 0.25],
          [side * 0.63, base + h - 0.34, 0, 0.34, 0.28],
          [side * 0.61, base + h - 0.08, 0.04, 0.28, 0.25],
          [side * 0.45, base + h + 0.11, 0.03, 0.17, 0.18],
        ],
        level === 1 ? 5 : 9,
        scale(color, 0.96 + 0.05 * side),
      );
    }
  }
}

function siteStonework(out, level) {
  for (const { path, height } of wingWalls) {
    for (let j = 0; j + 1 < path.length; j++) {
      const a = path[j],
        b = path[j + 1],
        face = wallFace(XZ(a), XZ(b));
      const y = Math.min(grade(...a), grade(...b)) - 0.11;
      const count = level < 2 ? 1 : Math.ceil(face.length / (level === 2 ? 2.3 : 1.13));
      for (let n = 0; n < count; n++) {
        const f = n / count,
          t = (n + 1) / count,
          u = mix(a[0], b[0], (f + t) * 0.5),
          v = mix(a[1], b[1], (f + t) * 0.5);
        const h = grade(u, v) + height * (0.94 + 0.15 * tone(n, j));
        fbox(
          out,
          'worn',
          face,
          face.length * f + 0.02,
          face.length * t - 0.02,
          y,
          h,
          -0.54,
          0.53,
          scale(old, 0.975 + 0.11 * tone(n, j)),
        );
      }
    }
  }
  if (level === 0) return;
  const width = 3.32;
  const cuts = level === 1 ? 8 : level === 2 ? 16 : 27;
  const y = (u, v) => grade(u, v) + 0.072;
  for (let n = 0; n < cuts; n++) {
    const a = -18 + (n * 36) / cuts + 0.018,
      b = -18 + ((n + 1) * 36) / cuts - 0.018;
    const v = -width * 0.5;
    quad4(
      out,
      'paving',
      W(a, y(a, v), -v),
      W(b, y(b, v), -v),
      W(b, y(b, v), v),
      W(a, y(a, v), v),
      scale(old, 1.02 + 0.119 * tone(n, 4)),
    );
  }
}

function build(out, level) {
  siteStonework(out, level);
  for (const [i, p] of westPiers.entries()) pierBody(out, p, -1, i, level);
  for (const [i, p] of eastPiers.entries()) pierBody(out, p, 1, i, level);
  columnsAt(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
