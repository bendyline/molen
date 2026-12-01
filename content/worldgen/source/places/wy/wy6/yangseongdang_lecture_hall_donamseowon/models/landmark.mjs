import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.93 },
  lattice: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  tip: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const {
  axis,
  front,
  shape: { roof, slab, frame, gradePatch },
} = site;
const { unitU, unitV } = site;
const P = (u, y, v) => [
  u * unitU * axis[0] + v * unitV * front[0],
  y,
  u * unitU * axis[1] + v * unitV * front[1],
];
const palette = (names) => names.split(' ').map(rgb);
const tileTints = palette('535a61 626b73 535b65 58616b 666d75');
const wood = palette('946c51 83614c 896751 795343 926d54 715341');
const masonry = palette('a89b80 b3a68a 9a8c71 b1a383 9a917c a09376');
const soil = palette('b9a484 b6a185 b5a285 b4a083');
const aged = rgb('a28f74');
const pale = rgb('dad2bd');
const plaster = rgb('ded8c8');
const foundation = rgb('b8b2a6');
const underRoof = rgb('aca28b');
const shadow = rgb('523c34');
const plaque = rgb('3d3732');
const gold = rgb('bfb295');
const panel = rgb('8b624b');
const box = (out, slot, a, b, y, yy, v, w, c, bottom = false) =>
  fbox(out, slot, { P }, a, b, y, yy, v, w, c, { bottom });
function face(out, slot, points, color, n) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const normal = P(...n);
  const x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const area = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = area.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}

function grade(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const a =
    level === 0
      ? [0, 3, 7, 11, 14]
      : level === 1
        ? [0, 2, 3, 5, 7, 9, 11, 12, 14]
        : us.map((_, i) => i);
  const b =
    level === 0 ? [0, 3, 9, 12] : level === 1 ? [0, 2, 3, 5, 6, 8, 9, 10, 12] : vs.map((_, i) => i);
  const p = (i, j) => [us[a[i]], gradeSamples[b[j]][a[i]], vs[b[j]]];
  for (let j = 1; j < b.length; j++)
    for (let i = 1; i < a.length; i++) {
      const points = [p(i - 1, j - 1), p(i, j - 1), p(i, j), p(i - 1, j)];
      face(
        out,
        'yard',
        [points[0], points[1], points[2]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
      face(
        out,
        'yard',
        [points[0], points[2], points[3]],
        soil[(i + 3 * j) % soil.length],
        [0, 1, 0],
      );
    }
}
function apron(out, level) {
  const { half, front: v, back, bottom, top } = slab;
  box(out, 'stone', -half, half, bottom, top, back, v, masonry[0]);
  for (const [i, x] of [-1.88, 0.02, 1.893].entries()) {
    box(
      out,
      'stone',
      x - 0.48,
      x + 0.47,
      top - 0.124,
      frame.deck - 0.14,
      v - 0.848,
      v - 0.522,
      masonry[(i + 2) % masonry.length],
    );
  }
  box(out, 'stone', -0.66, 0.68, 0.158, 0.331, v - 0.007, v + 0.221, masonry[3]);
  box(out, 'stone', -0.64, 0.64, 0.16, 0.447, v - 0.026, v + 0.105, masonry[4]);
  if (!level) return;
  for (const [side, walk] of [
    [0, v],
    [-1, -half],
    [1, half],
  ]) {
    const count = side === 0 ? [0, 11, 17, 21][level] : [0, 7, 10, 13][level];
    const U = side === 0 ? 2 * half : v - back;
    const locate = (u, y, edge) =>
      side === 0 ? [-half + u, y, walk + edge] : [walk + side * edge, y, back + u];
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.05) * U) / count,
          b = ((i + 0.944) * U) / count;
        const y = bottom + 0.014 + j * 0.352,
          h = y + 0.302 + 0.021 * ((i + j) % 3);
        face(
          out,
          'stone',
          [
            locate(x, y, 0.008),
            locate(b - 0.014, y + 0.032, 0.013),
            locate(b, h, 0.023),
            locate(x + 0.014, h - 0.011, 0.019),
          ],
          masonry[(i * 5 + j) % masonry.length],
          side === 0 ? [0, 0, 1] : [side, 0, 0],
        );
      }
  }
}

function post(out, x, z, level) {
  const r = frame.post,
    y = slab.top,
    h = y + 0.171;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [i, [u, v]] of corners.entries()) {
    const [a, b] = corners[(i + 1) % 4];
    face(
      out,
      'stone',
      [
        [x + u * r * 1.58, y, z + v * r * 1.58],
        [x + a * r * 1.58, y, z + b * r * 1.58],
        [x + a * r * 1.04, h, z + b * r * 1.04],
        [x + u * r * 1.04, h, z + v * r * 1.04],
      ],
      masonry[(i + 1) % masonry.length],
      [u + a, 0, v + b],
    );
  }
  box(out, 'upright', x - r, x + r, h, frame.upper, z - r, z + r, wood[2]);
  if (level > 0) {
    box(
      out,
      'upright',
      x - r - 0.002,
      x + r + 0.002,
      h,
      h + 0.186,
      z - r - 0.002,
      z + r + 0.002,
      aged,
    );
    box(
      out,
      'timber',
      x - r - 0.057,
      x + r + 0.057,
      frame.beam - 0.002,
      frame.beam + 0.148,
      z - r - 0.043,
      z + r + 0.043,
      wood[1],
      true,
    );
    box(
      out,
      'timber',
      x - r - 0.127,
      x + r + 0.127,
      frame.beam + 0.147,
      frame.beam + 0.263,
      z - r - 0.102,
      z + r + 0.102,
      wood[0],
      true,
    );
  }
}
function walls(out, level) {
  const { x, front: v, back, deck, beam: beamY, upper } = frame;
  const y = slab.top;
  for (const u of x) {
    post(out, u, v, level);
    if (level > 0 || u === x[0] || u === x.at(-1)) post(out, u, back, level);
  }
  for (const [j, a] of x.slice(0, -1).entries()) {
    const b = x[j + 1],
      left = a + 0.119,
      right = b - 0.119;
    const outer = j === 0 || j === 4;
    const setIn = v - 0.114;
    box(
      out,
      'timber',
      left,
      right,
      deck - 0.148,
      deck,
      setIn - 0.196,
      v + 0.043,
      wood[(j + 2) % wood.length],
      true,
    );
    if (outer) {
      box(out, 'lime', left, right, y, deck - 0.15, setIn - 0.101, setIn + 0.019, foundation);
      const p = left + 0.339,
        q = right - 0.338,
        y0 = deck + 0.343,
        y1 = beamY - 0.387;
      box(out, 'lime', left, p, deck + 0.281, beamY, setIn - 0.124, setIn + 0.021, plaster);
      box(out, 'lime', q, right, deck + 0.281, beamY, setIn - 0.124, setIn + 0.021, plaster);
      box(out, 'lime', p, q, y1, beamY, setIn - 0.124, setIn + 0.021, plaster);
      box(out, 'timber', left, right, deck, deck + 0.343, setIn - 0.088, setIn + 0.042, wood[1]);
      shutters(out, p, q, y0, y1, setIn, level);
      if (level > 1)
        for (let i = 0; i < 5; i++) {
          const l = left + 0.065 + ((right - left - 0.129) * i) / 5,
            r = left + 0.065 + ((right - left - 0.129) * (i + 1)) / 5;
          box(
            out,
            'timber',
            l,
            r - 0.037,
            deck + 0.068,
            deck + 0.268,
            setIn + 0.048,
            setIn + 0.067,
            wood[i],
          );
        }
    } else {
      shutters(out, left, right, deck, beamY - 0.245, setIn, level);
      box(out, 'timber', left, right, beamY - 0.245, beamY, setIn - 0.072, setIn, shadow);
    }
    box(
      out,
      'lime',
      left,
      right,
      y,
      beamY,
      back + 0.03,
      back + 0.186,
      outer ? plaster : foundation,
    );
  }
  for (const s of [-1, 1]) {
    const u = s * 4.6;
    post(out, u, 0.005, level);
    box(out, 'lime', u - 0.069, u + 0.068, y, deck - 0.052, back + 0.117, v - 0.121, foundation);
    box(out, 'lime', u - 0.071, u + 0.067, deck - 0.049, beamY, back + 0.119, v - 0.122, plaster);
    for (const h of [deck - 0.018, 1.865])
      box(
        out,
        'timber',
        u - 0.098,
        u + 0.094,
        h - 0.043,
        h + 0.035,
        back + 0.081,
        v - 0.08,
        wood[0],
      );
    box(
      out,
      'timber',
      u - 0.111,
      u + 0.114,
      beamY,
      upper + 0.073,
      back - 0.063,
      v + 0.125,
      wood[1],
      true,
    );
  }
  for (const z of [v, back])
    box(
      out,
      'timber',
      x[0] - 0.152,
      x.at(-1) + 0.151,
      beamY,
      upper + 0.08,
      z - 0.106,
      z + 0.114,
      wood[0],
      true,
    );
  if (level > 0) {
    const center = v + 0.006;
    box(
      out,
      'timber',
      -0.568,
      0.561,
      beamY - 0.217,
      beamY - 0.028,
      center - 0.028,
      center + 0.013,
      plaque,
    );
    for (const u of [x[0], x[1], x[2], x[3], x[4], x[5]]) {
      box(
        out,
        'upright',
        u - 0.052,
        u + 0.053,
        deck + 0.268,
        beamY - 0.112,
        v + 0.121,
        v + 0.143,
        plaque,
      );
      if (level > 2)
        for (let i = 0; i < 6; i++)
          face(
            out,
            'upright',
            [
              [u - 0.03, deck + 0.34 + i * 0.223, v + 0.144],
              [u + 0.027, deck + 0.345 + i * 0.223, v + 0.144],
              [u + 0.024, deck + 0.364 + i * 0.223, v + 0.145],
              [u - 0.026, deck + 0.378 + i * 0.223, v + 0.144],
            ],
            i % 2 === 0 ? pale : gold,
            [0, 0, 1],
          );
    }
    if (level > 1)
      for (let i = 0; i < 3; i++) {
        const u = -0.357 + i * 0.352;
        face(
          out,
          'upright',
          [
            [u - 0.064, beamY - 0.17, center + 0.014],
            [u + 0.055, beamY - 0.17, center + 0.014],
            [u + 0.042, beamY - 0.115, center + 0.015],
            [u - 0.051, beamY - 0.101, center + 0.014],
          ],
          pale,
          [0, 0, 1],
        );
        face(
          out,
          'upright',
          [
            [u - 0.025, beamY - 0.178, center + 0.016],
            [u + 0.015, beamY - 0.177, center + 0.016],
            [u + 0.026, beamY - 0.06, center + 0.016],
            [u - 0.016, beamY - 0.058, center + 0.016],
          ],
          pale,
          [0, 0, 1],
        );
      }
  }
}
function shutters(out, left, right, y0, y1, z, level) {
  const R = right - left,
    H = y1 - y0;
  box(out, 'lattice', left, right, y0, y1, z - 0.066, z, shadow);
  if (!level) return;
  for (const s of [0, 0.25, 0.5, 0.75, 1]) {
    const x = left + s * R;
    box(out, 'upright', x - 0.024, x + 0.025, y0, y1, z - 0.018, z + 0.031, wood[1]);
  }
  for (const h of [y0 + 0.018, y0 + 0.215 * H, y1 - 0.04])
    box(out, 'timber', left, right, h - 0.025, h + 0.025, z - 0.029, z + 0.031, wood[0]);
  for (let j = 0; j < 4; j++) {
    const a = left + (j * R) / 4 + 0.039,
      b = left + ((j + 1) * R) / 4 - 0.038;
    box(out, 'lattice', a, b, y0 + 0.039, y0 + H * 0.193, z + 0.006, z + 0.031, panel);
    const count = [0, 3, 5, 7][level];
    for (let i = 0; i < count; i++) {
      const x = a + ((b - a) * (i + 0.48)) / count;
      if (level === 1)
        face(
          out,
          'lattice',
          [
            [x - 0.008, y0 + 0.222 * H, z + 0.017],
            [x + 0.008, y0 + 0.222 * H, z + 0.017],
            [x + 0.008, y1 - 0.052, z + 0.017],
            [x - 0.008, y1 - 0.052, z + 0.017],
          ],
          wood[(i + j) % wood.length],
          [0, 0, 1],
        );
      else
        box(
          out,
          'lattice',
          x - 0.007,
          x + 0.007,
          y0 + 0.222 * H,
          y1 - 0.051,
          z + 0.001,
          z + 0.019,
          wood[(i + j) % wood.length],
        );
    }
    const heights =
      level === 1
        ? [0.252, 0.785, 0.834]
        : [0.253, 0.273, 0.299, 0.565, 0.584, 0.61, 0.768, 0.792, 0.817, 0.85];
    for (const d of heights)
      face(
        out,
        'timber',
        [
          [a, y0 + d * H - 0.008, z + 0.023],
          [b, y0 + d * H - 0.008, z + 0.023],
          [b, y0 + d * H + 0.008, z + 0.023],
          [a, y0 + d * H + 0.008, z + 0.023],
        ],
        wood[1],
        [0, 0, 1],
      );
  }
}

function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise, hipStop, ridgeHalf } = roof;
  const x = (t) => half - (half - ridgeHalf) * Math.min(t / hipStop, 1);
  const y = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.46 + 0.54 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.53 * t);
  const broad = (s, u, t, h = 0) => [x(t) * u, y(u, t) + h, s * depth * (1 - t)];
  const hip = (s, u, t, h = 0) => [
    s * x(t),
    y(1, t) + h - (1 - Math.pow(Math.abs(u), 3)) * 0.198 * (1 - t / hipStop),
    u * depth * (1 - t),
  ];
  const values =
    level === 0
      ? [-1, -0.48, 0, 0.48, 1]
      : level === 1
        ? [-1, -0.77, -0.42, 0, 0.42, 0.77, 1]
        : [-1, -0.885, -0.66, -0.37, 0, 0.37, 0.66, 0.885, 1];
  const steps =
    level === 0
      ? [0, 0.25, hipStop, 1]
      : level === 1
        ? [0, 0.25, hipStop, 0.76, 1]
        : [0, 0.144, 0.315, hipStop, 0.687, 0.827, 0.921, 1];
  for (const s of [-1, 1])
    for (const [p, stop, tangent, vertical] of [
      [broad, 1, [0, 0, s], [1, 0]],
      [hip, hipStop, [s, 0, 0], [0, 1]],
    ]) {
      const z = (u, t, h) => p(s, u, t, h);
      for (const [i, a] of values.slice(0, -1).entries()) {
        const b = values[i + 1];
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1];
          face(
            out,
            'tile',
            [z(a, t), z(b, t), z(b, q), z(a, q)],
            tileTints[(i + j * 3) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'lime',
            [z(a, t, -0.096), z(b, t, -0.096), z(b, q, -0.096), z(a, q, -0.096)],
            underRoof,
            [0, -1, 0],
          );
        }
        face(
          out,
          'tile',
          [z(a, 0), z(b, 0), z(b, 0, -0.113), z(a, 0, -0.113)],
          tileTints[2],
          tangent,
        );
        face(
          out,
          'timber',
          [z(a, 0, -0.106), z(b, 0, -0.106), z(b, 0, -0.178), z(a, 0, -0.178)],
          wood[3],
          tangent,
        );
      }
      const ribs = [0, vertical[0] ? 19 : 11, vertical[0] ? 36 : 21, vertical[0] ? 46 : 28][level];
      for (let i = 0; i < ribs; i++) {
        const u = -0.977 + (1.954 * (i + 0.5)) / ribs,
          r = 0.3 / ribs;
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1],
            h = 0.042 + 0.009 * (i % 3);
          face(
            out,
            'tile',
            [z(u - r, t, 0.005), z(u, t, h), z(u, q, h), z(u - r, q, 0.005)],
            tileTints[(i + j) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [z(u, t, h), z(u + r, t, 0.005), z(u + r, q, 0.005), z(u, q, h)],
            tileTints[(i + j + 1) % tileTints.length],
            [0, 1, 0],
          );
        }
        const center = z(u, 0, -0.026);
        const d = vertical[0] ? 0.065 : 0.058;
        const cap = (theta) => [
          center[0] + d * Math.cos(theta) * vertical[0] + tangent[0] * 0.018,
          center[1] + d * 0.78 * Math.sin(theta),
          center[2] + d * Math.cos(theta) * vertical[1] + tangent[2] * 0.018,
        ];
        for (let j = 0; j < 6; j++)
          face(
            out,
            'tip',
            [center, cap((j * Math.PI) / 3), cap(((j + 1) * Math.PI) / 3)],
            j % 2 === 0 ? pale : masonry[(i + 2) % masonry.length],
            tangent,
          );
        if (level > 1) {
          const rafterStops = [0, stop * 0.24, stop * 0.49, stop * 0.73];
          for (const [j, t] of rafterStops.slice(0, -1).entries()) {
            const a = z(u, t, -0.151),
              b = z(u, rafterStops[j + 1], -0.151);
            beam(out, 'timber', P(...a), P(...b), 0.073, 0.086, wood[i % wood.length]);
          }
        }
      }
    }
  const gableDepth = depth * (1 - hipStop);
  const gableY = (q) => y(1, 1 - Math.abs(q) / depth) - 0.065;
  const lanes = [-gableDepth, -gableDepth * 0.56, 0, gableDepth * 0.56, gableDepth];
  for (const s of [-1, 1])
    for (const [i, v] of lanes.slice(0, -1).entries()) {
      const w = lanes[i + 1],
        a = s * ridgeHalf,
        b = y(1, hipStop) - 0.102;
      face(
        out,
        'upright',
        [
          [a, b, v],
          [a, b, w],
          [a, gableY(w), w],
          [a, gableY(v), v],
        ],
        wood[(i + 1) % wood.length],
        [s, 0, 0],
      );
    }
  for (const [i, a] of values.slice(0, -1).entries()) {
    const b = values[i + 1],
      d = 0.093;
    const r = (u, z, h) => [u * ridgeHalf, y(u, 1) + h, z];
    face(
      out,
      'tile',
      [r(a, -d, 0.153), r(b, -d, 0.153), r(b, d, 0.153), r(a, d, 0.153)],
      tileTints[0],
      [0, 1, 0],
    );
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [r(a, d * s, -0.02), r(b, d * s, -0.02), r(b, d * s, 0.153), r(a, d * s, 0.153)],
        tileTints[i % tileTints.length],
        [0, 0, s],
      );
  }
  const ceilingY = (u, v) => {
    const tv = 1 - Math.abs(v) / depth;
    const tu = (hipStop * (half - Math.abs(u))) / (half - ridgeHalf);
    return (tv <= tu ? broad(1, u / x(tv), tv) : hip(1, v / (depth * (1 - tu)), tu))[1] - 0.075;
  };
  const closure = (terms, point, n) => {
    const seamY = frame.upper + 0.007;
    for (const [i, a] of terms.slice(0, -1).entries()) {
      const b = terms[i + 1],
        [x0, z0] = point(a),
        [x1, z1] = point(b);
      face(
        out,
        'timber',
        [
          [x0, seamY, z0],
          [x1, seamY, z1],
          [x1, ceilingY(x1, z1), z1],
          [x0, ceilingY(x0, z0), z0],
        ],
        wood[1],
        n,
      );
    }
  };
  for (const s of [-1, 1]) {
    const v = s === 1 ? frame.front : frame.back;
    closure([-4.602, -3.872, -1.577, 0, 1.577, 3.872, 4.602], (u) => [u, v], [0, 0, s]);
    closure([frame.back, -1.225, 0, 1.07, frame.front], (v) => [s * 4.602, v], [s, 0, 0]);
  }
}

function build(out, level) {
  grade(out, level);
  apron(out, level);
  walls(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
