import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { roof, wings, foundation, step, gradePatch },
} = site;
const stones = ['8f897b', '9a9383', 'a6a092', '91897b', '817d72', 'aba294'].map(rgb);
const tiles = ['48535e', '505963', '505d69', '465363', '525c66'].map(rgb);
const caps = ['a6aaa2', 'acada4', 'b0b2a8', '989e99'].map(rgb);
const wood = ['665847', '756555', '827360', '706050', '776858'].map(rgb);
const aged = rgb('625646');
const plaster = rgb('c0b7a0');
const plasterSide = rgb('b4a991');
const soil = ['a7a088', 'a9a18a', 'a6a083', 'a49e82', 'aca489'].map(rgb);
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const box = (out, slot, a, b, y, h, v, w, tint, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]);
  const y = c.map((n, i) => n - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const wanted = P(...direction);
  const flip = normal.reduce((sum, n, i) => sum + n * wanted[i], 0) < 0;
  if (d && project) {
    const order = flip ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const rendered = [a, b, c, d];
    const magnitude = Math.hypot(...normal);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => rendered[i]),
      normal.map((k) => (flip ? -k : k) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (project) {
    const order = flip ? [0, 2, 1] : [0, 1, 2];
    const vertices = [a, b, c];
    const magnitude = Math.hypot(...normal);
    out.addTriangle(
      slot,
      'metric:uv',
      order.map((i) => vertices[i]),
      normal.map((n) => (flip ? -n : n) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}

function terrace(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const column =
    level === 0
      ? [0, 2, 3, 6, 9, 12, 15, 16, 18]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 9, 11, 13, 15, 16, 17, 18]
        : us.map((_, i) => i);
  const row =
    level === 0
      ? [0, 2, 3, 5, 7, 10, 13, 14, 16]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 9, 11, 13, 14, 15, 16]
        : vs.map((_, i) => i);
  const pos = (i, j) => [us[column[i]], gradeSamples[row[j]][column[i]], vs[row[j]]];
  for (let j = 0; j < row.length - 1; j++) {
    for (let i = 0; i < column.length - 1; i++) {
      const a = pos(i, j),
        b = pos(i + 1, j),
        c = pos(i + 1, j + 1),
        d = pos(i, j + 1);
      const tint = soil[(4 * i + 3 * j) % soil.length];
      face(out, 'yard', [a, b, c], tint, [0, 1, 0]);
      face(out, 'yard', [a, c, d], tint, [0, 1, 0]);
    }
  }
}

function wingFloor(out, span, level, index) {
  const { lo, hi, back, front } = span;
  const { bottom, top, timber } = foundation;
  box(out, 'tread', lo, hi, bottom, top, back, front, stones[index + 1]);
  box(
    out,
    'timber',
    lo + 0.087,
    hi - 0.081,
    top,
    timber,
    back + 0.078,
    front - 0.043,
    wood[2],
    true,
  );
  if (level === 0) return;
  const seams = level === 1 ? 14 : 24;
  for (let i = 0; i < seams; i++) {
    const a = back + ((front - back) * i) / seams + 0.015,
      b = back + ((front - back) * (i + 1)) / seams - 0.016;
    const side = index === 1 ? hi : lo,
      dir = index === 1 ? 1 : -1;
    const x = side + dir * 0.003;
    if (index === 0) break;
    face(
      out,
      'tread',
      [
        [x, top - 0.266, a],
        [x, top - 0.278, b],
        [x, top - 0.039 - (i % 3) * 0.01, b],
        [x, top - 0.043, a],
      ],
      stones[(i + index) % stones.length],
      [dir, 0, 0],
    );
  }
  for (let i = 0; i < (level === 1 ? 12 : 37); i++) {
    const count = level === 1 ? 12 : 37;
    const x = lo + 0.092 + ((hi - lo - 0.18) * i) / count;
    const u = lo + 0.092 + ((hi - lo - 0.18) * (i + 1)) / count - 0.008;
    const y = timber + 0.002;
    face(
      out,
      'timber',
      [
        [x, y, back + 0.131],
        [u, y, back + 0.131],
        [u, y, front - 0.064],
        [x, y, front - 0.064],
      ],
      wood[i % wood.length],
      [0, 1, 0],
    );
  }
}

function sideWing(out, span, index, level) {
  const { lo, hi, back, front } = span;
  const court = index === 1 ? hi : lo;
  const exterior = index === 1 ? lo : hi;
  const inward = index === 1 ? 1 : -1;
  const y = foundation.timber,
    top = 2.874;
  box(out, 'cap', lo + 0.075, hi - 0.072, y, top, front - 0.169, front - 0.059, plaster, true);
  box(out, 'cap', exterior - 0.082, exterior + 0.084, y, top, back, front, plasterSide, true);
  box(out, 'cap', lo + 0.077, hi - 0.073, y, top, back + 0.047, back + 0.161, plasterSide, true);
  for (const h of [y + 0.137, 1.177, 2.323, 2.821]) {
    box(
      out,
      'timber',
      lo + 0.033,
      hi - 0.034,
      h - 0.046,
      h + 0.051,
      front - 0.183,
      front - 0.017,
      wood[1],
      true,
    );
  }
  for (const x of [lo + 0.087, hi - 0.078]) {
    box(
      out,
      'post',
      x - 0.075,
      x + 0.074,
      y - 0.019,
      3.083,
      front - 0.176,
      front - 0.021,
      wood[0],
      true,
    );
  }
  const frontSpan = Math.floor((front + 1.01) * 1000) / 1000;
  const start = -0.957;
  const inner = court - 0.196 * inward;
  for (let i = 0; i < 3; i++) {
    const v0 = start + (frontSpan * i) / 3,
      v1 = start + (frontSpan * (i + 1)) / 3;
    box(
      out,
      'post',
      court - 0.088,
      court + 0.089,
      y,
      3.064,
      v0 - 0.093,
      v0 + 0.095,
      wood[i % wood.length],
      true,
    );
    const shade = wood[(i + 1) % wood.length];
    const a = Math.min(inner, inner - inward * 0.102),
      b = Math.max(inner, inner - inward * 0.102);
    box(out, 'plank', a, b, y + 0.132, 2.585, v0 + 0.125, v1 - 0.119, shade, true);
    if (level > 0) {
      for (const h of [y + 0.231, 1.328, 2.478]) {
        box(
          out,
          'timber',
          Math.min(inner, inner + inward * 0.036),
          Math.max(inner, inner + inward * 0.036),
          h - 0.024,
          h + 0.051,
          v0 + 0.104,
          v1 - 0.111,
          wood[1],
          true,
        );
      }
      for (let j = 1; j < 5; j++) {
        const v = v0 + ((v1 - v0) * j) / 5;
        const x = inner + inward * 0.003;
        face(
          out,
          'plank',
          [
            [x, y + 0.244, v],
            [x, y + 0.244, v + 0.018],
            [x, 2.47, v + 0.018],
            [x, 2.47, v],
          ],
          wood[(i + j) % wood.length],
          [inward, 0, 0],
        );
      }
    }
  }
  box(
    out,
    'timber',
    court - 0.121,
    court + 0.122,
    2.783,
    3.112,
    start - 0.142,
    front - 0.039,
    wood[1],
    true,
  );
  const edge = front + 0.019;
  const peak = (lo + hi) / 2;
  face(
    out,
    'cap',
    [
      [lo + 0.103, 2.855, edge],
      [hi - 0.09, 2.855, edge],
      [peak, 4.118, edge],
    ],
    plasterSide,
    [0, 0, 1],
  );
  const xf = front + 0.033;
  for (const x of [peak - 0.043, peak + 0.044]) {
    face(
      out,
      'post',
      [
        [x - 0.023, 2.874, xf],
        [x + 0.027, 2.874, xf],
        [x + 0.021, 4.001, xf],
        [x - 0.02, 4.001, xf],
      ],
      wood[0],
      [0, 0, 1],
    );
  }
}

function rearGallery(out, level) {
  const { lo, hi, back, front } = wings.rear;
  const y = foundation.timber;
  box(out, 'cap', lo + 0.132, hi - 0.12, y, 2.94, back + 0.066, back + 0.178, plasterSide, true);
  for (const u of [-4.314, -2.002, 0.12, 2.08, 3.589]) {
    box(out, 'post', u - 0.09, u + 0.091, y, 3.041, front - 0.088, front + 0.093, wood[1], true);
    if (level > 0)
      box(
        out,
        'timber',
        u - 0.166,
        u + 0.169,
        2.86,
        3.1,
        front - 0.141,
        front + 0.145,
        wood[2],
        true,
      );
  }
  box(
    out,
    'timber',
    lo + 0.361,
    hi - 0.338,
    2.79,
    3.153,
    front - 0.175,
    front + 0.133,
    wood[0],
    true,
  );
  box(
    out,
    'timber',
    lo + 0.351,
    hi - 0.346,
    2.822,
    3.124,
    back - 0.035,
    back + 0.142,
    wood[1],
    true,
  );
  box(out, 'plank', 2.462, 3.628, y + 0.05, 2.658, back + 0.193, back + 0.264, aged, true);
  box(out, 'plank', -4.586, -3.333, y + 0.062, 2.629, back + 0.181, back + 0.268, wood[1], true);
  box(
    out,
    'tread',
    step.u - step.half,
    step.u + step.half,
    0.013,
    step.h,
    step.back,
    step.front,
    stones[3],
  );
  box(
    out,
    'tread',
    step.u - step.half + 0.024,
    step.u + step.half - 0.022,
    step.h - 0.05,
    step.second,
    step.back - 0.357,
    0.076,
    stones[2],
  );
  if (level < 1) return;
  for (const [i, u] of [-2.814, -1.587, -0.794, 0.691, 1.749, 2.347].entries()) {
    box(
      out,
      'timber',
      u - 0.059,
      u + 0.061,
      y + 0.055,
      2.968,
      back + 0.148,
      back + 0.217,
      wood[i % wood.length],
      true,
    );
  }
  for (let i = 0; i < 13; i++) {
    const u = 2.503 + i * 0.079;
    box(
      out,
      'post',
      u - 0.012,
      u + 0.012,
      y + 1.05,
      2.647,
      back + 0.253,
      back + 0.276,
      wood[i % wood.length],
      true,
    );
  }
}

function roofVolume(out, level) {
  const { rear, left, right, eaves, rearRidge, wingRidge, endLift } = roof;
  const curve = (t) => t * (0.46 + 0.54 * t);
  const step = [1.88, 0.625, 0.292, 0.203][level];
  const grid = (control) => {
    const points = [control[0]];
    for (const [i, a] of control.slice(0, -1).entries()) {
      const b = control[i + 1],
        n = Math.max(1, Math.ceil((b - a) / step));
      for (let j = 1; j <= n; j++) points.push(j === n ? b : a + ((b - a) * j) / n);
    }
    return points;
  };
  const us = grid([
    rear[0],
    (left[0] + left[1]) / 2,
    left[1],
    right[0],
    (right[0] + right[1]) / 2,
    rear[1],
  ]);
  const vs = grid([rear[2], (rear[2] + rear[3]) / 2, rear[3], left[3], right[3]]);
  const inside = (u, v, b) => u >= b[0] && u <= b[1] && v >= b[2] && v <= b[3];
  const exists = (u, v) => inside(u, v, rear) || inside(u, v, left) || inside(u, v, right);
  const modulation = (axis, t) =>
    level < 2 ? 0 : (0.5 + 0.5 * Math.cos(axis * 34.23)) * 0.004 * (1 - 0.57 * t);
  const height = (u, v) => {
    let best = eaves;
    if (inside(u, v, rear)) {
      const t = 1 - Math.abs((2 * v - rear[2] - rear[3]) / (rear[3] - rear[2]));
      best = eaves + (rearRidge - eaves) * curve(t) + modulation(u, t);
    }
    for (const b of [left, right])
      if (inside(u, v, b)) {
        const t = 1 - Math.abs((2 * u - b[0] - b[1]) / (b[1] - b[0]));
        const tip = Math.max(0, (v - 2.1) / (b[3] - 2.1));
        best = Math.max(
          best,
          eaves + (wingRidge - eaves) * curve(t) + endLift * tip * tip + modulation(v, t),
        );
      }
    return best;
  };
  for (const [j, v] of vs.slice(0, -1).entries()) {
    const z = vs[j + 1],
      vc = (v + z) / 2;
    for (const [i, u] of us.slice(0, -1).entries()) {
      const x = us[i + 1],
        uc = (u + x) / 2;
      if (!exists(uc, vc)) continue;
      const a = [u, height(u, v), v],
        b = [x, height(x, v), v],
        c = [x, height(x, z), z],
        d = [u, height(u, z), z];
      const wing = vc >= rear[3];
      const project = wing ? ([x, , z]) => [z, x * 1.139] : ([x, , z]) => [x, z * 1.123];
      const tint = tiles[(wing ? j : i) % tiles.length];
      face(out, 'roof', [a, b, c], tint, [0, 1, 0], project);
      face(out, 'roof', [a, c, d], tint, [0, 1, 0], project);
      const neighbors = [
        [i > 0 && exists((us[i - 1] + u) / 2, vc), a, d, [-1, 0, 0]],
        [i + 2 < us.length && exists((x + us[i + 2]) / 2, vc), b, c, [1, 0, 0]],
        [j > 0 && exists(uc, (vs[j - 1] + v) / 2), a, b, [0, 0, -1]],
        [j + 2 < vs.length && exists(uc, (z + vs[j + 2]) / 2), d, c, [0, 0, 1]],
      ];
      for (const [connected, p, q, normal] of neighbors) {
        if (connected) continue;
        face(
          out,
          'timber',
          [p, q, [q[0], eaves - 0.137, q[2]], [p[0], eaves - 0.137, p[2]]],
          wood[0],
          normal,
        );
      }
    }
  }
  for (const b of [rear, left, right]) {
    box(
      out,
      'timber',
      b[0] + 0.031,
      b[1] - 0.031,
      eaves - 0.13,
      eaves - 0.057,
      b[2] + 0.031,
      b[3] - 0.031,
      aged,
      true,
    );
  }
  if (level === 0) return;
  const span = level === 1 ? 0.346 : 0.194;
  const edges = [
    [left[0], left[1], left[3], false, 1],
    [right[0], right[1], right[3], false, 1],
    [rear[0], rear[1], rear[2], false, -1],
    [left[1] + 0.079, right[0] - 0.083, rear[3], false, 1],
    [rear[3] + 0.095, left[3] - 0.145, left[1], true, 1],
    [rear[3] + 0.093, right[3] - 0.154, right[0], true, -1],
  ];
  for (const [a, b, fixed, across, side] of edges) {
    const count = Math.floor((b - a) / span);
    for (let i = 0; i < count; i++) {
      const at = a + ((b - a) * (i + 0.5)) / count;
      const y = (across ? height(fixed, at) : height(at, fixed)) - 0.049;
      const edge = fixed + side * 0.007;
      const r = level === 1 ? 0.058 : 0.059,
        n = level === 1 ? 5 : 7;
      const pt = (w, h) => (across ? [edge, h, w] : [w, h, edge]);
      const q = (t) => pt(at + r * Math.cos(t), y + r * Math.sin(t));
      const direction = across ? [side, 0, 0] : [0, 0, side];
      for (let j = 0; j < n; j++)
        face(
          out,
          'cap',
          [pt(at, y), q((2 * Math.PI * j) / n), q((2 * Math.PI * (j + 1)) / n)],
          caps[i % caps.length],
          direction,
        );
    }
  }
}

function build(out, level) {
  terrace(out, level);
  const ordered = [wings.rear, wings.left, wings.right];
  for (const [i, b] of ordered.entries()) wingFloor(out, b, level, i);
  sideWing(out, wings.left, 1, level);
  sideWing(out, wings.right, 2, level);
  rearGallery(out, level);
  roofVolume(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
