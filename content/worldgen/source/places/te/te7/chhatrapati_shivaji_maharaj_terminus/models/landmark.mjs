import { createRequire } from 'node:module';
import {
  facade,
  fan,
  fbox,
  lathe,
  opening,
  pointedArch,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../terminus-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.91 },
  glass: {
    slot: 'window',
    localRef: 'local:shaded-terminus-openings',
    name: 'Shaded terminus openings',
    roughness: 0.72,
    metallic: 0.025,
  },
};

const ochre = [0.656, 0.413, 0.213],
  lime = [0.813, 0.722, 0.544],
  shadow = [0.243, 0.205, 0.148];
const stone = [0.412, 0.346, 0.251],
  tile = [0.474, 0.21, 0.122],
  slate = [0.334, 0.305, 0.248];
const windowDark = [0.103, 0.132, 0.13],
  glassBlue = [0.314, 0.426, 0.432],
  clockWhite = [0.949, 0.927, 0.821];
const {
  outline,
  nativeFrame: r,
  frame: { origin, along, into },
  grades,
  dome,
} = site;
const eave = 18.53,
  tau = Math.PI * 2;
const X = (u, d) => origin.map((v, i) => v + u * along[i] + d * into[i]);
const P = (u, d, y) => {
  const [x, z] = X(u, d);
  return [x, y, z];
};
const tone = (c, s) => c.map((x) => x * s);
const mix = (a, b, t) => a + (b - a) * t;
const shade = (i) => ((i * 53 + 31 * (i % 13) + 37) % 151) / 150;
const front = (u, d) => facade(X(u, d), along);
const box = (out, slot, u, v, d, e, y, z, c) => fbox(out, slot, front(0, 0), u, v, y, z, -e, -d, c);

function skin(out, slot, a, b, c, d, color, reverse = false) {
  if (reverse) {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  } else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}

function cap(out, slot, points, color) {
  const ids = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < ids.length; i += 3) {
    let [a, b, c] = ids.slice(i, i + 3).map((j) => points[j]);
    if ((b[2] - a[2]) * (c[0] - a[0]) < (b[0] - a[0]) * (c[2] - a[2])) [b, c] = [c, b];
    tri(out, slot, a, b, c, color);
  }
}

function niche(u, y, w, h, segments) {
  const half = w * 0.5,
    rise = Math.min(h * 0.49, half * 1.36),
    at = y + h - rise;
  return [
    [u - half, y],
    [u + half, y],
    ...pointedArch(half, rise, segments)
      .reverse()
      .map(([x, q]) => [u + x, at + q]),
  ];
}

function planarFace(out, slot, F, ring, holes, d, tint) {
  const points = [...ring, ...holes.flat()],
    indices = [];
  let offset = ring.length;
  for (const h of holes) {
    indices.push(offset);
    offset += h.length;
  }
  const values = earcut(points.flat(), indices);
  for (let i = 0; i < values.length; i += 3) {
    const [a, b, c] = values.slice(i, i + 3).map((j) => points[j]);
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-6) continue;
    const p = [a, b, c].map((p) => F.P(...p, d));
    tri(out, slot, ...p, tint);
  }
}

function archWindow(out, F, item, detail) {
  const { u, y, w, h, loop, style, ornate, hood } = item,
    reveal = style === 'entry' ? 0.73 : style === 'gallery' ? 0.49 : 0.3;
  const around = detail === 3 ? 0.109 : 0.075,
    top = y + h,
    spans = loop.length;
  const pane =
    style === 'entry' || style === 'gallery'
      ? windowDark
      : tone(glassBlue, style === 'upper' ? 0.83 : 0.68);
  planarFace(out, 'glass', F, loop, [], -reveal, pane);
  for (let i = 0; i < spans; i++) {
    const a = loop[i],
      b = loop[(i + 1) % spans];
    if (detail === 3 || (detail === 2 && ornate)) {
      quad4(
        out,
        'wall',
        F.P(...b, 0),
        F.P(...a, 0),
        F.P(...a, -reveal),
        F.P(...b, -reveal),
        tone(ochre, 0.76 + 0.16 * shade(i)),
      );
    }
    if (detail < 2 || i === 0 || (detail === 2 && !ornate)) continue;
    const s = a.map(
      (x, k) => x + (k === 0 ? (x - u) / (w * 0.5) : Math.sign(x - y - h * 0.46)) * around,
    );
    const t = b.map(
      (x, k) => x + (k === 0 ? (x - u) / (w * 0.5) : Math.sign(x - y - h * 0.46)) * around,
    );
    const lintel = i === 1 || i === spans - 1 ? lime : tone(lime, 0.79 + 0.22 * (i % 3 === 0));
    skin(
      out,
      'trim',
      F.P(...a, 0.041),
      F.P(...b, 0.041),
      F.P(...t, 0.065),
      F.P(...s, 0.065),
      lintel,
      true,
    );
  }
  if (detail === 3) {
    const c = style === 'entry' ? lime : tone(lime, 0.96);
    fbox(out, 'trim', F, u - w * 0.53, u + w * 0.53, y - 0.1, y + 0.025, -0.035, 0.154, c);
    if (style !== 'entry' && style !== 'gallery') {
      const d = -reveal + 0.049;
      quad4(
        out,
        'trim',
        F.P(u - 0.035, y + 0.05, d),
        F.P(u + 0.035, y + 0.05, d),
        F.P(u + 0.035, top - h * 0.28, d),
        F.P(u - 0.035, top - h * 0.28, d),
        c,
      );
      quad4(
        out,
        'trim',
        F.P(u - w * 0.487, y + h * 0.397, d),
        F.P(u + w * 0.487, y + h * 0.397, d),
        F.P(u + w * 0.487, y + h * 0.434, d),
        F.P(u - w * 0.487, y + h * 0.434, d),
        c,
      );
    }
  }
  if (detail === 3 && ornate && style === 'upper') {
    for (const s of [-1, 1]) {
      const a = u + s * w * 0.515;
      fbox(
        out,
        'trim',
        F,
        a - 0.026,
        a + 0.026,
        y + 0.08,
        y + h * 0.62,
        -0.014,
        0.101,
        tone(lime, 0.9),
      );
      fbox(out, 'trim', F, a - 0.062, a + 0.062, y + h * 0.58, y + h * 0.63, 0.014, 0.111, lime);
    }
  }
  if (detail > 1 && hood) {
    const topPart = loop.slice(2);
    for (let i = 0; i < topPart.length - 1; i++) {
      const a = topPart[i],
        b = topPart[i + 1];
      const extend = ([x, y]) => [u + (x - u) * 1.235, top + 0.16 + (y - top) * 1.2];
      skin(
        out,
        'base',
        F.P(...a, 0.105),
        F.P(...b, 0.105),
        F.P(...extend(b), 0.146),
        F.P(...extend(a), 0.146),
        tone(i % 2 === 0 ? stone : lime, detail === 2 ? 0.96 : 0.865),
        true,
      );
    }
  }
}

const courtyard = new Set([5, 6, 7, 8, 10, 11, 12, 13]);
const grandEnds = new Set([3, 4, 14]);
const traceBands = [1.37, 4.36, 8.83, 13.59, 17.51, 18.41];

function wallWindows(out, F, edge, detail) {
  const length = F.length,
    isCourt = courtyard.has(edge),
    front = grandEnds.has(edge),
    central = edge === 9;
  const b = (u) => mix(grades[(edge + 1) % outline.length], grades[edge], u / length);
  const lower = (u) => Math.min(-0.42, b(u)) - 0.405;
  const outer = [
    [0, lower(0)],
    [length, lower(length)],
    [length, eave],
    [0, eave],
  ];
  const items = [];
  if (length >= 4.3 && (detail > 0 || edge > 3)) {
    const spacing = front ? 6.15 : detail === 2 ? 6.18 : isCourt ? 3.96 : 5.1;
    const count = Math.max(1, Math.round((length - 0.8) / spacing));
    const classList =
      detail === 0
        ? [{ y: 9.1, h: 2.92, w: 1.73, style: 'upper' }]
        : detail === 1
          ? [
              { y: 1.84, h: 3.34, w: 2.13, style: 'entry' },
              { y: 10.03, h: 3.45, w: 1.75, style: 'upper' },
            ]
          : [
              { y: 0.55, h: 3.54, w: 2.29, style: 'entry' },
              { y: 5.22, h: 3.16, w: 1.98, style: 'lower' },
              { y: 9.56, h: 3.59, w: 2.04, style: 'upper' },
              { y: 14.1, h: 3.1, w: 1.69, style: 'gallery' },
            ];
    const rows = classList.filter(({ style }) => {
      if (detail === 1 && edge <= 3) return style === 'upper';
      if (detail === 2 && (edge <= 3 || edge === 5 || edge === 13))
        return style === 'lower' || style === 'upper';
      if (detail === 2) return style !== 'gallery';
      return true;
    });
    for (let k = 0; k < count; k++) {
      const u = (length * (k + 0.5)) / count;
      for (const { y, h, w, style } of rows) {
        const entryY = style === 'entry' ? Math.min(y, b(u) + 0.19) : y;
        const entryH = style === 'entry' ? h + Math.min(1.43, Math.max(0, y - entryY)) : h;
        const wide = Math.min((length / count) * 0.66, w * (front ? 1.38 : central ? 1.076 : 1));
        const a = wide * 0.5,
          z = entryY + entryH;
        const loop =
          detail === 0
            ? [
                [u - a, entryY],
                [u + a, entryY],
                [u + a, z],
                [u - a, z],
              ]
            : detail < 3
              ? [
                  [u - a, entryY],
                  [u + a, entryY],
                  [u + a, z - 0.62],
                  [u, z],
                  [u - a, z - 0.62],
                ]
              : niche(u, entryY, wide, entryH, 5);
        const ornate =
          detail === 2 ? front || central || edge === 6 || edge === 12 : edge !== 3 && edge >= 4;
        items.push({
          u,
          y: entryY,
          w: wide,
          h: entryH,
          loop,
          style,
          ornate,
          hood: front || central || edge === 6 || edge === 12,
        });
      }
    }
  }
  planarFace(
    out,
    'wall',
    F,
    outer,
    items.map((p) => p.loop),
    0,
    tone(ochre, 0.925 + 0.09 * shade(edge + 7)),
  );
  for (const item of items) archWindow(out, F, item, detail);
  if (detail === 0) return;
  for (const y of detail === 1 ? [8.86, 18.43] : traceBands) {
    fbox(
      out,
      y < 1.5 ? 'base' : 'trim',
      F,
      0.01,
      length - 0.01,
      y - 0.081,
      y + 0.062,
      -0.055,
      y === 18.41 ? 0.258 : 0.14,
      tone(lime, y === 8.83 ? 0.9 : 0.98),
    );
  }
  if (detail > 1 && length > 5.5 && (detail === 3 || edge >= 4)) {
    const columns = Math.round(length / (front ? 5.86 : detail === 2 ? 8.24 : 4.43));
    for (let i = 1; i < columns; i++) {
      const u = (length * i) / columns;
      const y0 = Math.max(b(u) + 0.68, 4.67),
        y1 = isCourt ? 16.92 : 17.52;
      for (const [a, h, width, depth] of [
        [y0, 0.26, 0.38, 0.246],
        [y0 + 0.26, y1 - y0 - 0.26, 0.19, 0.161],
        [y1, 0.33, 0.43, 0.232],
      ]) {
        fbox(
          out,
          'trim',
          F,
          u - width * 0.5,
          u + width * 0.5,
          a,
          a + h,
          -0.026,
          depth,
          tone(lime, 0.95),
        );
      }
      if (detail === 3) {
        fbox(
          out,
          'base',
          F,
          u - 0.198,
          u + 0.198,
          8.56,
          8.84,
          -0.018,
          0.237,
          shade(i) > 0.65 ? stone : lime,
        );
        for (const height of [8.91, 13.75, 17.55])
          fbox(out, 'trim', F, u - 0.128, u + 0.128, height, height + 0.16, 0.029, 0.275, lime);
      }
    }
  }
  if (detail > 1 && (front || central || edge === 6 || edge === 12)) {
    for (const y of [4.62, 9.125, 13.88, 17.88]) {
      fbox(
        out,
        'base',
        F,
        0.02,
        length - 0.02,
        y - 0.08,
        y + 0.084,
        0.012,
        0.182,
        tone(stone, 0.87),
      );
      if (detail === 3)
        for (let u = 0.31; u < length - 0.3; u += 0.68) {
          const color = tone(lime, 0.925 + 0.085 * shade(Math.round(u * 10)));
          skin(
            out,
            'trim',
            F.P(u - 0.1, y - 0.104, 0.213),
            F.P(u + 0.1, y - 0.104, 0.213),
            F.P(u + 0.1, y + 0.016, 0.257),
            F.P(u - 0.1, y + 0.016, 0.257),
            color,
          );
          skin(
            out,
            'trim',
            F.P(u - 0.1, y + 0.016, 0.257),
            F.P(u + 0.1, y + 0.016, 0.257),
            F.P(u + 0.1, y + 0.033, 0.14),
            F.P(u - 0.1, y + 0.033, 0.14),
            tone(color, 0.91),
          );
        }
    }
  }
}

function shells(out, detail) {
  for (let edge = 0; edge < outline.length; edge++) {
    const a = outline[(edge + 1) % outline.length],
      b = outline[edge],
      F = wallFace(a, b);
    wallWindows(out, F, edge, detail);
  }
  cap(
    out,
    'base',
    r.map(([u, d]) => P(u, d, eave)),
    stone,
  );
}

function gables(out, detail) {
  const northLength = r[14][0],
    southStart = r[5][0],
    east = r[1][1],
    low = eave - 0.03;
  function wing(a, b, d0, d1, rise) {
    const c = (a + b) * 0.5,
      y = low + rise;
    skin(out, 'roof', P(a, d0, low), P(a, d1, low), P(c, d1, y), P(c, d0, y), tile, true);
    skin(
      out,
      'roof',
      P(c, d0, y),
      P(c, d1, y),
      P(b, d1, low),
      P(b, d0, low),
      tone(tile, 0.97),
      true,
    );
    tri(out, 'wall', P(a, d0, low), P(c, d0, y), P(b, d0, low), ochre);
    tri(out, 'wall', P(b, d1, low), P(c, d1, y), P(a, d1, low), ochre);
  }
  wing(0.013, northLength - 0.016, 0.13, east - 0.12, 5.97);
  wing(southStart + 0.021, r[4][0] - 0.031, 0.12, east - 0.11, 5.92);
  const a = northLength - 0.1,
    b = southStart + 0.07,
    near = 33.4,
    far = east - 0.09,
    spine = (near + far) * 0.5,
    y = low + 5.12;
  // The central ridge runs on until it meets the slope of each wing's roof.
  const ridgeNorth = northLength - 0.07 - ((northLength - 0.029) / 2) * (5.12 / 5.97),
    ridgeSouth = southStart + 0.07 + ((r[4][0] - southStart - 0.052) / 2) * (5.12 / 5.92);
  skin(
    out,
    'roof',
    P(a, near, low),
    P(b, near, low),
    P(ridgeSouth, spine, y),
    P(ridgeNorth, spine, y),
    tile,
  );
  skin(
    out,
    'roof',
    P(ridgeNorth, spine, y),
    P(ridgeSouth, spine, y),
    P(b, far, low),
    P(a, far, low),
    tone(tile, 0.95),
  );
  if (detail > 1) {
    // Roof ridge caps keep the broad silhouette visible over the narrow façade bays.
    box(
      out,
      'roof',
      northLength / 2 - 0.17,
      northLength / 2 + 0.17,
      0.27,
      east - 0.22,
      low + 5.84,
      low + 6.05,
      tile,
    );
    box(
      out,
      'roof',
      (southStart + r[4][0]) / 2 - 0.17,
      (southStart + r[4][0]) / 2 + 0.17,
      0.23,
      east - 0.22,
      low + 5.8,
      low + 6.03,
      tile,
    );
    box(
      out,
      'roof',
      ridgeNorth,
      ridgeSouth,
      spine - 0.16,
      spine + 0.16,
      y - 0.05,
      y + 0.135,
      tile,
    );
  }
}

function rosette(out, F, u, y, radius, detail, clock = false) {
  const n = detail > 2 ? 24 : detail === 2 ? 16 : 10;
  const point = (t, rad, d = 0.067) => F.P(u + rad * Math.cos(t), y + rad * Math.sin(t), d);
  const ring = Array.from({ length: n }, (_, i) => point((i * tau) / n, radius));
  fan(out, clock ? 'trim' : 'glass', ring, clock ? clockWhite : tone(windowDark, 1.17));
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    skin(
      out,
      'trim',
      point(a, radius * 0.91, 0.115),
      point(a, radius * 1.056, 0.176),
      point(b, radius * 1.055, 0.176),
      point(b, radius * 0.909, 0.115),
      lime,
    );
  }
  if (clock) {
    const ink = tone(windowDark, 0.39),
      dot = F.P(u, y, 0.265);
    for (const a of [Math.PI * 0.45, Math.PI * 1.3]) {
      const length = radius * (a > 2 ? 0.6 : 0.74),
        c = Math.cos(a),
        s = Math.sin(a),
        h = radius * 0.079;
      const start = dot,
        end = point(a, length, 0.265);
      const offset = ([x, y, z], k) => [
        x - k * h * s * F.along[0],
        y + k * h * c,
        z - k * h * s * F.along[1],
      ];
      skin(
        out,
        'slate',
        offset(start, 1),
        offset(start, -1),
        offset(end, -0.3),
        offset(end, 0.3),
        ink,
      );
    }
    if (detail > 1)
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12;
        skin(
          out,
          'slate',
          point(a + 0.044, radius * 0.72, 0.23),
          point(a - 0.044, radius * 0.72, 0.23),
          point(a - 0.043, radius * 0.86, 0.23),
          point(a + 0.043, radius * 0.86, 0.23),
          ink,
        );
      }
  } else if (detail > 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        b = a + 0.158;
      tri(
        out,
        'trim',
        point(a, radius * 0.25, 0.138),
        point(a + 0.039, radius * 0.87, 0.142),
        point(b, radius * 0.79, 0.139),
        lime,
      );
    }
    fan(
      out,
      'trim',
      Array.from({ length: 8 }, (_, i) => point((i * tau) / 8, radius * 0.25, 0.17)),
      lime,
    );
  }
}

function thinnedGable(out, u, d, width, y0, y1, detail, hasClock = false) {
  const F = front(u, d);
  const s = width * 0.5;
  const row = [
    [-s, y0],
    [s, y0],
    [s, y0 + 0.51],
    [0, y1],
    [-s, y0 + 0.51],
  ];
  planarFace(out, 'wall', F, row, [], 0, ochre);
  const roofOffset = hasClock ? 6.3 : 1.6;
  skin(
    out,
    'roof',
    F.P(-s, y0 + 0.51, 0),
    F.P(0, y1, 0),
    F.P(0, y1 - 0.08, -roofOffset),
    F.P(-s, y0 + 0.45, -roofOffset),
    tile,
  );
  skin(
    out,
    'roof',
    F.P(s, y0 + 0.51, 0),
    F.P(s, y0 + 0.45, -roofOffset),
    F.P(0, y1 - 0.08, -roofOffset),
    F.P(0, y1, 0),
    tile,
  );
  // The far end of its little roof, where it stands over the wing's.
  tri(
    out,
    'wall',
    F.P(s, y0 + 0.45, -roofOffset),
    F.P(-s, y0 + 0.45, -roofOffset),
    F.P(0, y1 - 0.08, -roofOffset),
    ochre,
  );
  if (detail === 0) return;
  const mid = y0 + (y1 - y0) * 0.375;
  rosette(out, F, 0, mid, hasClock ? 1.01 : 1.49, detail, hasClock);
  for (const a of [-1, 1]) {
    const side = [
      F.P(a * s, y0 + 0.38, 0.075),
      F.P(0, y1, 0.103),
      F.P(0, y1 + 0.23, 0.099),
      F.P(a * s, y0 + 0.67, 0.075),
    ];
    skin(out, 'trim', ...side, lime, a === 1);
    if (detail > 1)
      for (let j = 1; j < (detail === 3 ? 10 : 5); j++) {
        const rate = j / (detail === 3 ? 10 : 5),
          x = a * s * rate,
          y = mix(y1, y0 + 0.65, rate);
        fbox(out, 'trim', F, x - 0.097, x + 0.097, y + 0.063, y + 0.31, 0.031, 0.21, lime);
      }
  }
  if (detail > 1 && !hasClock) {
    fbox(out, 'base', F, -0.64, 0.64, y1 - 0.15, y1 + 0.34, 0.032, 0.317, stone);
    fbox(out, 'trim', F, -0.45, 0.45, y1 + 0.34, y1 + 0.62, 0.054, 0.281, lime);
    const [x, z] = X(u, d + 0.26);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y1 + 0.62, 0.33, 0.24],
        [y1 + 0.91, 0.29, 0.22],
        [y1 + 1.33, 0.24, 0.23],
        [y1 + 1.58, 0.36, 0.25],
        [y1 + 1.96, 0.11, 0.095],
        [y1 + 2.09, 0, 0],
      ],
      detail === 3 ? 7 : 5,
      lime,
    );
  }
}

function ornamentedStorey(out, F, u, y, w, h, detail) {
  if (detail === 1) {
    const q = w * 0.5;
    planarFace(
      out,
      'glass',
      F,
      [
        [u - q, y],
        [u + q, y],
        [u + q, y + h - 0.64],
        [u, y + h],
        [u - q, y + h - 0.64],
      ],
      [],
      0.045,
      glassBlue,
    );
    return;
  }
  if (detail === 2) {
    const q = w * 0.5,
      z = y + h;
    const loop = [
      [u - q, y],
      [u + q, y],
      [u + q, z - q],
      [u, z],
      [u - q, z - q],
    ];
    planarFace(out, 'glass', F, loop, [], 0.075, glassBlue);
    for (let i = 1; i < loop.length; i++) {
      const a = loop[i],
        b = loop[(i + 1) % loop.length];
      const offset = ([s, t]) => [s + Math.sign(s - u) * 0.111, t + Math.sign(t - y) * 0.111];
      skin(
        out,
        'trim',
        F.P(...a, 0.082),
        F.P(...b, 0.082),
        F.P(...offset(b), 0.102),
        F.P(...offset(a), 0.102),
        lime,
        true,
      );
    }
    return;
  }
  opening(out, F, u, y, w, h, {
    head: 'pointed',
    rise: w * 0.84,
    glassSlot: 'glass',
    frameSlot: 'trim',
    glass: glassBlue,
    frame: lime,
    frameWidth: detail > 1 ? 0.102 : 0.075,
    frameDepth: 0.12,
    mullions: detail > 1 ? 2 : 1,
    sill: detail > 1,
    d: 0.04,
  });
  if (detail > 1)
    for (const s of [-1, 1]) {
      const side = u + s * (w * 0.5 + 0.18);
      fbox(
        out,
        'trim',
        F,
        side - 0.055,
        side + 0.055,
        y + 0.07,
        y + h * 0.69,
        0.012,
        0.168,
        tone(lime, 0.95),
      );
      fbox(
        out,
        'trim',
        F,
        side - 0.122,
        side + 0.122,
        y + h * 0.65,
        y + h * 0.78,
        0.014,
        0.173,
        lime,
      );
    }
}

function turret(out, u, d, base, radius, top, detail, major) {
  const [x, z] = X(u, d),
    n = detail === 3 ? 12 : detail === 2 ? 8 : detail === 0 ? 5 : 6;
  const r = radius;
  const shape =
    detail === 0
      ? [
          [base, r, r],
          [top - 7.0, r, r],
          [top, 0, 0],
        ]
      : detail === 1
        ? [
            [base, r * 0.94, r * 0.94],
            [top - 9.2, r, r],
            [top - 7.4, r * 1.04, r * 1.04],
          ]
        : [
            [base, r * 0.93, r * 0.93],
            [top - 10.75, r, r],
            [top - 10.64, r * 1.12, r * 1.12],
            [top - 10.41, r * 1.12, r * 1.12],
            [top - 9.9, r * 0.98, r * 0.98],
            [top - 7.82, r * 0.98, r * 0.98],
            [top - 7.71, r * 1.09, r * 1.09],
            [top - 7.41, r * 1.1, r * 1.1],
            [top - 7.21, r * 0.91, r * 0.91],
          ];
  lathe(out, 'wall', [x, z], shape, n, ochre);
  if (detail === 0) return;
  const profile =
    detail === 1
      ? [
          [top - 7.34, r * 1.015],
          [top - 4.9, r * 0.65],
          [top - 1.5, r * 0.16],
          [top, 0],
        ]
      : major
        ? [
            [top - 7.34, r * 1.015],
            [top - 6.07, r * 0.842],
            [top - 4.62, r * 0.622],
            [top - 2.88, r * 0.399],
            [top - 1.54, r * 0.235],
            [top - 0.6, r * 0.094],
            [top, 0],
          ]
        : [
            [top - 7.32, r * 0.96],
            [top - 5.7, r * 0.67],
            [top - 3.71, r * 0.46],
            [top - 1.65, r * 0.183],
            [top, 0],
          ];
  lathe(
    out,
    'slate',
    [x, z],
    profile.map(([y, b]) => [y, b, b]),
    n,
    tone(slate, major ? 1.18 : 1.02),
  );
  if (detail > 1) {
    const rims = detail === 2 ? 2 : major ? 5 : 3;
    for (let i = 0; i < rims; i++) {
      const at = mix(top - 6.99, top - 2.76, i / rims),
        rad = r * mix(0.969, 0.445, i / rims);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [at - 0.097, rad, rad],
          [at + 0.038, rad, rad],
        ],
        n,
        tone(lime, 0.84),
        { capTop: false },
      );
    }
  }
}

function wingTowers(out, detail) {
  const u = [2.38, r[14][0] - 2.6, r[5][0] + 2.51, r[4][0] - 2.61];
  for (const [i, x] of u.entries()) {
    const base = Math.min(-2.8, (grades[i < 2 ? 14 : 4] + grades[i < 2 ? 0 : 5]) * 0.5 - 0.16);
    const y = detail === 0 ? 25.1 : 24.04;
    box(out, 'wall', x - 2.25, x + 2.25, 0.22, 5.25, base, y, ochre);
    turret(out, x, 2.56, 20.68, 1.88, 33.52, detail, true);
    if (detail > 0) {
      const F = front(x, 0.244);
      for (const [y, w, h] of [
        [5.8, 1.96, 2.98],
        [10.2, 2.02, 3.25],
        [15.05, 2.88, 4.95],
      ])
        ornamentedStorey(out, F, 0, y, w, h, detail);
      fbox(out, 'trim', F, -2.21, 2.21, 19.9, 20.12, 0.028, 0.21, lime);
      if (detail > 1) {
        for (const [y, t, w] of [
          [4.26, 0.17, 2.26],
          [8.73, 0.24, 2.32],
          [13.65, 0.23, 2.31],
          [20.28, 0.25, 2.38],
          [23.62, 0.25, 2.31],
        ]) {
          box(out, 'base', x - w, x + w, 0.047, 5.51, y, y + t, tone(stone, 0.94));
          box(out, 'trim', x - w - 0.036, x + w + 0.036, 0.014, 5.55, y + t, y + t + 0.084, lime);
        }
        for (const q of [-1, 1]) {
          const u = x + q * 1.72;
          turret(out, u, 1.29, 17.62, 0.55, 28.58, detail, false);
          const [tx, tz] = X(x + q * 2.02, 0.5);
          for (const [g, v] of [
            [4.54, 8.68],
            [9.01, 13.61],
            [13.95, 18.84],
          ]) {
            lathe(
              out,
              'trim',
              [tx, tz],
              [
                [g, 0.31, 0.31],
                [g + 0.16, 0.25, 0.25],
                [v - 0.19, 0.16, 0.16],
                [v, 0.32, 0.32],
              ],
              detail === 3 ? 8 : 5,
              tone(lime, 0.93),
            );
          }
        }
      }
    }
  }
  for (const m of [r[14][0] / 2, (r[5][0] + r[4][0]) * 0.5])
    thinnedGable(out, m, 0.075, 17.33, 16.89, 26.28, detail);
}

function rotundas(out, detail) {
  for (const u of [22.98, 81.2]) {
    const d = 27.92,
      [x, z] = X(u, d),
      n = [8, 8, 12, 24][detail];
    lathe(
      out,
      'wall',
      [x, z],
      [
        [9.18, 2.44, 2.44],
        [19.18, 2.43, 2.43],
        [19.29, 2.63, 2.63],
        [19.63, 2.63, 2.63],
      ],
      n,
      ochre,
    );
    lathe(
      out,
      'slate',
      [x, z],
      [
        [19.57, 2.61, 2.61],
        [20.31, 2.52, 2.52],
        [21.02, 2.22, 2.22],
        [21.72, 1.7, 1.7],
        [22.13, 0.94, 0.94],
        [22.33, 0.33, 0.33],
        [22.76, 0.13, 0.13],
        [23.12, 0, 0],
      ],
      n,
      slate,
    );
    if (detail > 1) {
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * tau) / 8,
          F = facade([x + Math.cos(a) * 2.32, z + Math.sin(a) * 2.32], [Math.sin(a), -Math.cos(a)]);
        ornamentedStorey(out, F, 0, 15.27, 1.1, 2.93, detail);
      }
    }
  }
}

function forecourtRooflets(out, detail) {
  for (const u of [30.8, 37.5, 64.1, 71.5]) {
    const y = eave - 0.06,
      d = 33.78,
      F = front(u, d);
    const gable = [
      [-1.09, y],
      [1.09, y],
      [1.09, y + 1.32],
      [0, y + 2.53],
      [-1.09, y + 1.32],
    ];
    planarFace(out, 'wall', F, gable, [], 0, ochre);
    skin(
      out,
      'roof',
      F.P(-1.13, y + 1.3, 0),
      F.P(0, y + 2.6, 0),
      F.P(0, y + 2.44, -4.13),
      F.P(-1.13, y + 1.43, -3.42),
      tile,
    );
    skin(
      out,
      'roof',
      F.P(1.13, y + 1.3, 0),
      F.P(1.13, y + 1.43, -3.42),
      F.P(0, y + 2.44, -4.13),
      F.P(0, y + 2.6, 0),
      tile,
    );
    ornamentedStorey(out, F, 0, y + 0.16, 0.67, 1.05, Math.min(detail, 2));
    if (detail === 3) fbox(out, 'base', F, -0.16, 0.16, y + 2.41, y + 2.92, 0.02, 0.19, stone);
  }
}

const domeLayers = [
  [33.65, 5.51],
  [34.34, 5.49],
  [35.21, 5.24],
  [36.1, 4.81],
  [36.98, 4.32],
  [37.76, 3.64],
  [38.42, 2.89],
  [39.06, 2.02],
  [39.51, 1.18],
  [39.76, 0.59],
];

function progressFigure(out, u, d, detail) {
  const [x, z] = X(u, d),
    base = 40.02;
  lathe(
    out,
    'trim',
    [x, z],
    [
      [39.65, 0.57, 0.57],
      [39.91, 0.56, 0.56],
      [base, 0.4, 0.4],
    ],
    8,
    tone(lime, 0.94),
  );
  const body =
    detail < 2
      ? [
          [base, 0.29],
          [40.86, 0.26],
          [41.96, 0.28],
          [42.35, 0],
        ]
      : [
          [base, 0.32],
          [40.24, 0.32],
          [40.56, 0.286],
          [40.94, 0.265],
          [41.18, 0.23],
          [41.58, 0.293],
          [41.86, 0.293],
          [42.05, 0.17],
          [42.18, 0.146],
          [42.27, 0.165],
          [42.45, 0.154],
          [42.56, 0.076],
          [42.6, 0],
        ];
  lathe(
    out,
    'trim',
    [x, z],
    body.map(([y, b]) => [y, b, b * 0.69]),
    detail < 2 ? 6 : 16,
    tone(lime, 1.03),
  );
  const [ax, az] = X(u - 0.347, d - 0.04);
  lathe(
    out,
    'trim',
    [ax, az],
    [
      [41.35, 0.115, 0.115],
      [41.83, 0.142, 0.142],
      [42.29, 0.075, 0.075],
      [42.79, 0.076, 0.076],
    ],
    8,
    lime,
  );
  lathe(
    out,
    'slate',
    [ax, az],
    [
      [42.68, 0.035, 0.035],
      [43.3, 0.034, 0.034],
      [43.46, 0.11, 0.11],
      [43.59, 0, 0],
    ],
    8,
    tone(stone, 0.86),
  );
  if (detail > 1) {
    const F = front(u, d - 0.285);
    const wheel = (n, r, depth) =>
      Array.from({ length: n }, (_, i) =>
        F.P(-0.39 + r * Math.cos((i * tau) / n), 40.83 + r * Math.sin((i * tau) / n), depth),
      );
    fan(out, 'slate', wheel(10, 0.364, 0), shade(10) > 0.6 ? stone : shadow);
    for (const i of [0, 2, 4, 6, 8]) {
      const a = (i * tau) / 10;
      tri(
        out,
        'trim',
        F.P(-0.39, 40.83, 0.022),
        F.P(-0.39 + 0.32 * Math.cos(a), 40.83 + 0.32 * Math.sin(a), 0.024),
        F.P(-0.39 + 0.25 * Math.cos(a + 0.13), 40.83 + 0.25 * Math.sin(a + 0.13), 0.024),
        lime,
      );
    }
    const folds = detail === 3 ? 9 : 4;
    for (let j = 0; j < folds; j++) {
      const x = mix(-0.258, 0.258, (j + 0.4) / folds),
        a = 40.16 + shade(j) * 0.45,
        y = 41.66 + shade(j + 4) * 0.23;
      tri(
        out,
        'trim',
        F.P(x, a, 0.02),
        F.P(x + 0.022, y, -0.006),
        F.P(x - 0.022, a + 0.75, 0.019),
        tone(lime, 0.86 + shade(j) * 0.14),
      );
    }
  }
}

function towerDome(out, detail) {
  const [u, d] = dome,
    [x, z] = X(u, d),
    n = 8,
    turn = Math.PI / 8;
  thinnedGable(out, u, r[9][1] - 0.035, 12.63, 17.12, 26.26, detail, true);
  const base =
    detail === 0
      ? [
          [18.25, 5.69],
          [33.64, 5.52],
        ]
      : [
          [18.32, 5.74],
          [23.12, 5.74],
          [23.21, 5.95],
          [23.46, 5.95],
          [23.58, 5.59],
          [31.16, 5.59],
          [31.3, 5.84],
          [31.61, 5.84],
          [31.73, 5.58],
          [33.7, 5.53],
        ];
  lathe(
    out,
    'wall',
    [x, z],
    base.map(([y, r]) => [y, r, r]),
    n,
    ochre,
    { rotation: turn },
  );
  const rings =
    detail === 0
      ? domeLayers.filter((_, i) => i % 3 === 0 || i === domeLayers.length - 1)
      : domeLayers;
  lathe(
    out,
    'slate',
    [x, z],
    rings.map(([y, r]) => [y, r, r]),
    n,
    tone(slate, 1.07),
    { rotation: turn },
  );
  if (detail > 0) {
    for (let i = 0; i < n; i++) {
      const a = turn + ((i + 0.5) * tau) / n;
      const r = 5.19,
        F = facade([x + Math.cos(a) * r, z + Math.sin(a) * r], [Math.sin(a), -Math.cos(a)]);
      ornamentedStorey(out, F, 0, 24.31, 2.41, 7.02, detail);
      if (detail > 1) rosette(out, F, 0, 30.0, 0.5, detail);
    }
  }
  if (detail > 1) {
    for (let i = 0; i < n; i++) {
      const a = turn + (i * tau) / n,
        s = Math.sin(a),
        c = Math.cos(a);
      const point = (u, y, r) => [x + r * c + u * s, y, z + r * s - u * c];
      for (let k = 0; k < domeLayers.length - 1; k++) {
        const [y, r] = domeLayers[k],
          [h, t] = domeLayers[k + 1];
        skin(
          out,
          'trim',
          point(-0.113, y, r + 0.072),
          point(0.113, y, r + 0.072),
          point(0.085, h, t + 0.081),
          point(-0.085, h, t + 0.081),
          tone(lime, 0.79),
        );
        if (detail === 3) {
          const f = mix(r, t, 0.37),
            v = mix(y, h, 0.46);
          const apex = point(0, v + 0.32, f + 0.255);
          tri(
            out,
            'slate',
            point(-0.115, v - 0.18, f + 0.086),
            point(0.114, v - 0.18, f + 0.095),
            apex,
            tone(slate, 0.97),
          );
          tri(
            out,
            'trim',
            point(0.111, v - 0.18, f + 0.087),
            point(0.053, v + 0.14, f + 0.163),
            apex,
            lime,
          );
        }
      }
      lathe(
        out,
        'slate',
        [x + c * 5.55, z + s * 5.55],
        [
          [28.83, 0.35, 0.35],
          [33.95, 0.35, 0.35],
          [34.16, 0.43, 0.43],
          [34.58, 0.26, 0.26],
          [35.44, 0, 0],
        ],
        detail === 3 ? 8 : 5,
        slate,
      );
    }
  }
  progressFigure(out, u, d, detail);
  if (detail > 1) {
    turret(out, r[10][0] + 0.79, r[9][1] + 1.29, 9.55, 0.59, 25.45, detail, false);
    turret(out, r[9][0] - 0.69, r[9][1] + 1.22, 9.67, 0.55, 25.58, detail, false);
  }
}

function build(out, detail) {
  shells(out, detail);
  gables(out, detail);
  wingTowers(out, detail);
  towerDome(out, detail);
  if (detail > 0) rotundas(out, detail);
  if (detail > 1) forecourtRooflets(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -6 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -6, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -6, maxTriangles: 64000, dropUnseen: true });
export const buildMaster = buildCloseup;
