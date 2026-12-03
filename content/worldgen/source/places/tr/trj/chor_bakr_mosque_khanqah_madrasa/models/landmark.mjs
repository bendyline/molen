import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  trim: surface('trim', 'brick_stack', 0.91),
  lime: surface('wall', 'plaster_lime', 0.94),
  tile: surface('trim', 'brick_glazed', 0.76, 0.018),
  stone: surface('foundation', 'stone_limestone_weathered', 0.94),
  wood: surface('door', 'wood_vertical', 0.94),
  grille: surface('trim', 'metal_bronze_cast', 0.94),
};
const C = palette({
  wall: 'beaa8c',
  warm: 'bea17a',
  shadow: 'a79276',
  mortar: 'b6a18a',
  trim: 'c5b18e',
  pale: 'd4c5a7',
  lime: 'dcd2ba',
  light: 'e1d8c4',
  roof: 'c5b69b',
  stone: 'a49d8d',
  timber: '846a52',
  blue: '3c697d',
  sea: '4b8392',
  indigo: '536982',
  outline: '586e7d',
  cream: 'c8c7ad',
  dark: '514e43',
});
const {
  axis: [U, V],
  nativePlan: ring,
  entrances,
  bottom,
} = JSON.parse(readFileSync(new URL('../ensemble-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const local = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function inMap(out) {
  const wrap = (key) => (s, r, p, n, u, c) => out[key](s, r, p.map(local), local(n), u, c);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const at = (w, a, y, d) => w.p(a, y, d);
function quad(out, w, slot, points, normal, color) {
  face(
    out,
    slot,
    points.map(([a, y, d]) => at(w, a, y, d)),
    normal,
    color,
  );
}
function archRows(y, spring, top, half, lod) {
  const upper =
    lod < 2
      ? [
          [0, 1],
          [0.61, 0.68],
          [1, 0.001],
        ]
      : [
          [0, 1],
          [0.25, 0.972],
          [0.47, 0.86],
          [0.64, 0.691],
          [0.79, 0.476],
          [0.91, 0.24],
          [1, 0.001],
        ];
  return [[y, half], ...upper.map(([a, b]) => [mix(spring, top, a), half * b])];
}
function vaultedBay(out, w, p, lod) {
  const { mid, half, low, spring, tall, roof, left, right, depth, cavity, frame, shell } = p;
  const rows = archRows(low, spring, tall, half, lod);
  for (let i = 1; i < rows.length; i++) {
    const [a, ra] = rows[i - 1],
      [b, rb] = rows[i];
    const eroded = tint(shell, C.shadow, (i % 4) * 0.032);
    for (const side of [-1, 1]) {
      const border = side < 0 ? left : right;
      const x = mid + side * ra,
        z = mid + side * rb;
      const J = w.p(mid + side, 0, 0).map((v, j) => v - w.p(mid, 0, 0)[j]);
      quad(
        out,
        w,
        'wall',
        [
          [border, a, 0],
          [x, a, 0],
          [z, b, 0],
          [border, b, 0],
        ],
        w.normal,
        eroded,
      );
      quad(
        out,
        w,
        'lime',
        [
          [x, a, 0],
          [z, b, 0],
          [z, b, -depth],
          [x, a, -depth],
        ],
        J.map((v) => -v),
        cavity,
      );
      if (lod > 0 && frame > 0) {
        const k = side * frame;
        quad(
          out,
          w,
          'trim',
          [
            [x, a, 0.026],
            [x + k, a, 0.026],
            [z + k, b, 0.026],
            [z, b, 0.026],
          ],
          w.normal,
          C.trim,
        );
      }
    }
  }
  panel(out, 'wall', w, left, right, tall, roof, 0, shell);
  panel(out, 'lime', w, mid - half, mid + half, low, tall, -depth, cavity);
  quad(
    out,
    w,
    'stone',
    [
      [mid - half, low, -depth],
      [mid + half, low, -depth],
      [mid + half, low, 0],
      [mid - half, low, 0],
    ],
    UP,
    C.stone,
  );
}
function stainedBand(out, w, left, right, low, high, lod, color, vertical = false, depth = 0.034) {
  panel(out, 'tile', w, left, right, low, high, depth, color);
  if (lod < 2) return;
  const segments = vertical ? Math.round((high - low) / 0.43) : Math.round((right - left) / 0.43);
  for (let i = 0; i < segments; i++) {
    const a = (i + 0.5) / segments;
    const x = vertical ? (left + right) * 0.5 : mix(left, right, a);
    const y = vertical ? mix(low, high, a) : (low + high) * 0.5;
    const span = vertical ? ((high - low) / segments) * 0.27 : (high - low) * 0.32;
    const width = vertical ? (right - left) * 0.32 : ((right - left) / segments) * 0.28;
    quad(
      out,
      w,
      'tile',
      [
        [x, y - span, depth + 0.005],
        [x + width, y, depth + 0.005],
        [x, y + span, depth + 0.005],
        [x - width, y, depth + 0.005],
      ],
      w.normal,
      i % 5 === 0 ? C.cream : i % 3 === 0 ? C.sea : C.outline,
    );
  }
}
function relief(out, w, mid, half, low, top, depth, lod, fill) {
  const rows = archRows(low, top - (top - low) * 0.28, top, half, lod);
  for (let i = 1; i < rows.length; i++) {
    const [a, x] = rows[i - 1],
      [b, z] = rows[i];
    quad(
      out,
      w,
      'wall',
      [
        [mid - x, a, depth],
        [mid + x, a, depth],
        [mid + z, b, depth],
        [mid - z, b, depth],
      ],
      w.normal,
      fill,
    );
    if (lod < 2) continue;
    for (const s of [-1, 1]) {
      quad(
        out,
        w,
        'trim',
        [
          [mid + s * x, a, depth + 0.005],
          [mid + s * (x + 0.1), a, depth + 0.005],
          [mid + s * (z + 0.1), b, depth + 0.005],
          [mid + s * z, b, depth + 0.005],
        ],
        w.normal,
        C.trim,
      );
    }
  }
}
function landing(out, w, left, right, base, depth, lod, buried) {
  for (let j = 0; j < 2; j++) {
    const a = (depth * j) / 2,
      b = (depth * (j + 1)) / 2,
      y = base - j * 0.115;
    quad(
      out,
      w,
      'stone',
      [
        [left, y, a],
        [right, y, a],
        [right, y, b],
        [left, y, b],
      ],
      UP,
      C.stone,
    );
    panel(out, 'stone', w, left, right, buried, y, b, C.stone);
    if (lod === 0) continue;
    for (const x of [left, right]) {
      const side = w.p(x + 0.1, 0, 0).map((v, i) => v - w.p(x, 0, 0)[i]);
      quad(
        out,
        w,
        'stone',
        [
          [x, buried, a],
          [x, buried, b],
          [x, y, b],
          [x, y, a],
        ],
        side.map((v) => v * (x === left ? -1 : 1)),
        C.stone,
      );
    }
  }
}
const portalAt = { 7: 'khanqah', 9: 'madrasa', 11: 'mosque' };
const portalShape = {
  madrasa: { half: 3.2, depth: 3.16 },
  khanqah: { half: 4.64, depth: 4.76 },
  mosque: { half: 4.82, depth: 4.9 },
};
function iwan(out, w, kind, lod) {
  const isMadrasa = kind === 'madrasa',
    isMosque = kind === 'mosque';
  const control = entrances[kind],
    y = control.landing + 0.23;
  const mid = w.length * 0.5;
  const width = isMadrasa ? 9.44 : isMosque ? 17.8 : 16.8;
  const left = mid - width * 0.5,
    right = mid + width * 0.5;
  const lowTop = isMadrasa ? 7.35 : 8.64,
    top = y + (isMadrasa ? 10.38 : isMosque ? 15.55 : 15.64);
  const { half, depth } = portalShape[kind];
  if (isMadrasa) {
    for (const [a, b] of [
      [0, left],
      [right, w.length],
    ]) {
      const flank = { normal: w.normal, length: b - a, p: (u, h, d) => w.p(a + u, h, d) };
      arcade(out, flank, control.landing + 0.1, lowTop, 'madrasa', lod);
    }
  } else {
    panel(out, 'wall', w, 0, left, bottom, lowTop, 0, C.wall);
    panel(out, 'wall', w, right, w.length, bottom, lowTop, 0, C.wall);
  }
  panel(out, 'stone', w, left, right, bottom, y, 0, C.stone);
  vaultedBay(
    out,
    w,
    {
      mid,
      half,
      low: y,
      spring: y + (isMadrasa ? 5.0 : 7.1),
      tall: y + (isMadrasa ? 8.24 : 11.78),
      roof: top,
      left,
      right,
      depth,
      cavity: C.lime,
      frame: 0.14,
      shell: C.warm,
    },
    lod,
  );
  for (const [u, dir] of [
    [left, -1],
    [right, 1],
  ]) {
    const normal = w.p(u + dir, 0, 0).map((a, i) => a - w.p(u, 0, 0)[i]);
    quad(
      out,
      w,
      'wall',
      [
        [u, lowTop, 0],
        [u, lowTop, -depth - 0.22],
        [u, top, -depth - 0.22],
        [u, top, 0],
      ],
      normal,
      C.wall,
    );
    panel(
      out,
      'wall',
      w,
      u + (dir < 0 ? 0 : -0.36),
      u + (dir < 0 ? 0.36 : 0),
      y,
      top - 0.12,
      0.065,
      C.trim,
    );
  }
  quad(
    out,
    w,
    'wall',
    [
      [left, lowTop, -depth - 0.22],
      [right, lowTop, -depth - 0.22],
      [right, top, -depth - 0.22],
      [left, top, -depth - 0.22],
    ],
    w.normal.map((v) => -v),
    C.wall,
  );
  quad(
    out,
    w,
    'trim',
    [
      [left, top, 0],
      [right, top, 0],
      [right, top, -depth - 0.22],
      [left, top, -depth - 0.22],
    ],
    UP,
    C.trim,
  );
  landing(out, w, mid - half * 0.71, mid + half * 0.71, y, 1.14, lod, control.landing - 0.22);
  panel(
    out,
    'wood',
    w,
    mid - 1.1,
    mid + 1.1,
    y,
    y + (isMadrasa ? 2.42 : 2.84),
    -depth + 0.023,
    C.timber,
  );
  if (lod < 1) return;
  panel(out, 'trim', w, left + 0.45, right - 0.45, top - 0.54, top - 0.43, 0.033, C.trim);
  for (const u of [left + 0.42, right - 0.53])
    panel(out, 'trim', w, u, u + 0.11, y + 0.34, top - 0.49, 0.033, C.pale);
  if (!isMadrasa) {
    if (!isMosque)
      for (const x of [left + 0.63, right - 1.42]) {
        stainedBand(out, w, x, x + 0.79, y + 0.95, top - 1.02, lod, C.indigo, true);
      }
    stainedBand(
      out,
      w,
      left + 0.73,
      right - 0.73,
      top - 1.11,
      top - 0.56,
      lod,
      isMosque ? C.blue : C.indigo,
    );
    stainedBand(
      out,
      w,
      mid - half + 0.2,
      mid + half - 0.2,
      y + 3.65,
      y + 4.06,
      lod,
      C.blue,
      false,
      -depth + 0.03,
    );
  }
  for (const u of [left + (isMadrasa ? 1.06 : 1.89), right - (isMadrasa ? 1.06 : 1.89)]) {
    const hw = isMadrasa ? 0.48 : 1.05;
    relief(out, w, u, hw, y + 0.49, y + (isMadrasa ? 3.68 : 4.49), 0.051, lod, C.wall);
    relief(
      out,
      w,
      u,
      hw,
      y + (isMadrasa ? 4.07 : 5.12),
      y + (isMadrasa ? 7.3 : 9.48),
      0.051,
      lod,
      C.wall,
    );
  }
  const openingZ = -depth + 0.038;
  for (const u of [mid - half * 0.58, mid, mid + half * 0.58]) {
    relief(out, w, u, half * 0.2, y + 4.32, y + (isMadrasa ? 6.44 : 6.72), openingZ, lod, C.trim);
    if (lod > 1) grille(out, w, u, y + 4.74, half * 0.11, 1.01, -depth + 0.052, lod);
  }
  if (lod > 1) {
    panel(out, 'trim', w, mid - 1.18, mid + 1.18, y + 2.85, y + 2.96, -depth + 0.06, C.trim);
    panel(out, 'wood', w, mid - 0.044, mid + 0.044, y + 0.035, y + 2.72, -depth + 0.028, C.shadow);
  }
}
function grille(out, w, u, y, half, height, depth, lod) {
  panel(out, 'grille', w, u - half, u + half, y, y + height, depth, C.dark);
  if (lod < 2) return;
  for (let i = 1; i < 5; i++) {
    const a = mix(u - half, u + half, i / 5);
    panel(out, 'trim', w, a - 0.022, a + 0.022, y, y + height, depth + 0.006, C.mortar);
  }
  for (let i = 1; i < 6; i++) {
    const a = y + (height * i) / 6;
    panel(out, 'trim', w, u - half, u + half, a - 0.018, a + 0.018, depth + 0.006, C.mortar);
  }
}
function arcade(out, w, sill, roof, kind, lod) {
  const n = kind === 'madrasa' ? 2 : kind === 'mosque' ? 7 : 6;
  if (lod === 0) {
    panel(out, 'wall', w, 0, w.length, bottom, roof, 0, C.wall);
    return;
  }
  const rise = (roof - sill - 0.25) / 2;
  const margin = 0.45;
  const width = (w.length - 2 * margin) / n;
  panel(out, 'wall', w, 0, w.length, bottom, sill, 0, C.wall);
  for (let j = 0; j < 2; j++) {
    const base = sill + rise * j;
    panel(out, 'wall', w, 0, margin, base, base + rise, 0, C.warm);
    panel(out, 'wall', w, w.length - margin, w.length, base, base + rise, 0, C.warm);
    for (let i = 0; i < n; i++) {
      const left = margin + width * i,
        mid = left + width * 0.5;
      const half = width * 0.356;
      if (lod === 1) {
        panel(out, 'wall', w, left, left + width, base, base + rise, 0, C.wall);
        relief(
          out,
          w,
          mid,
          half,
          base + 0.19,
          base + rise * 0.89,
          0.008,
          0,
          tint(C.wall, C.shadow, 0.61),
        );
      } else {
        vaultedBay(
          out,
          w,
          {
            mid,
            half,
            low: base,
            spring: base + rise * 0.64,
            tall: base + rise * 0.9,
            roof: base + rise,
            left,
            right: left + width,
            depth: kind === 'madrasa' ? 0.62 : 1.01,
            cavity: C.mortar,
            frame: 0.075,
            shell: C.wall,
          },
          lod,
        );
        const innerDepth = kind === 'madrasa' ? -0.598 : -0.989;
        if (j === 0)
          panel(
            out,
            'wood',
            w,
            mid - width * 0.179,
            mid + width * 0.179,
            base + 0.04,
            base + rise * 0.49,
            innerDepth,
            C.timber,
          );
        grille(out, w, mid, base + rise * 0.52, width * 0.12, rise * 0.22, innerDepth, lod);
        panel(out, 'trim', w, mid - half, mid + half, base + 0.02, base + 0.125, 0.048, C.trim);
      }
    }
  }
  panel(out, 'trim', w, 0, w.length, roof - 0.21, roof, 0.012, C.trim);
}
function clip(list, boundary, direction) {
  const fit = (p) => (p[1] - boundary) * direction >= 0;
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i],
      b = list[(i + 1) % list.length];
    if (fit(a)) out.push(a);
    if (fit(a) !== fit(b)) out.push([mix(a[0], b[0], (boundary - a[1]) / (b[1] - a[1])), boundary]);
  }
  return out;
}
function roofsAndShell(out, lod) {
  const tops = { mosque: 8.64, khanqah: 8.64, madrasa: 7.35 };
  const sign = areaSign(ring);
  const deck = ring.flatMap((a, i) => {
    const kind = portalAt[i];
    if (!kind) return [a];
    const w = edge(a, ring[(i + 1) % ring.length], sign);
    const { half, depth } = portalShape[kind];
    const lo = w.length / 2 - half - 0.025;
    const hi = w.length / 2 + half + 0.025;
    return [
      a,
      ...[
        [lo, 0],
        [lo, -depth - 0.23],
        [hi, -depth - 0.23],
        [hi, 0],
      ].map(([u, d]) => {
        const [x, , z] = w.p(u, 0, d);
        return [x, z];
      }),
    ];
  });
  const ranges = [
    clip(deck, -14.6335, -1),
    clip(clip(deck, -14.6335, 1), 12.126, -1),
    clip(deck, 12.126, 1),
  ];
  for (const [i, k] of ['khanqah', 'madrasa', 'mosque'].entries())
    cap(out, 'trim', ranges[i], tops[k], C.roof);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const w = edge(a, b, sign);
    if (w.length < 0.0001) continue;
    if (portalAt[i]) {
      iwan(out, w, portalAt[i], lod);
    } else if (i === 8 || i === 10 || i === 12) {
      const kind = i === 8 ? 'khanqah' : 'mosque';
      arcade(out, w, entrances[kind].landing + 0.35, tops[kind], kind, lod);
    } else {
      const roof =
        (a[1] + b[1]) * 0.5 < -14.6335
          ? tops.khanqah
          : (a[1] + b[1]) * 0.5 > 12.126
            ? tops.mosque
            : tops.madrasa;
      panel(out, 'wall', w, 0, w.length, bottom, roof, 0, C.wall);
      if (lod > 0 && w.length > 3)
        panel(out, 'trim', w, 0, w.length, roof - 0.35, roof - 0.18, 0.013, C.trim);
    }
  }
  const signCut = [1, -1];
  for (const [i, z] of [-14.6335, 12.126].entries()) {
    const w = { normal: [0, 0, signCut[i]], p: (x, y, d) => [x, y, z + d * signCut[i]] };
    panel(out, 'wall', w, -14.22, -7.368, 7.35, 8.64, 0, C.wall);
  }
}
function lathe(out, x, z, y, profile, n, slot, light, dark, lod) {
  const point = (i, r, h) => [
    x + r * Math.cos((i * Math.PI * 2) / n),
    y + h,
    z + r * Math.sin((i * Math.PI * 2) / n),
  ];
  for (let j = 1; j < profile.length; j++) {
    const [h, a] = profile[j - 1],
      [u, b] = profile[j];
    for (let i = 0; i < n; i++) {
      const angle = ((i + 0.5) * Math.PI * 2) / n;
      const p = point(i, a, h),
        q = point(i + 1, a, h),
        r = point(i + 1, b, u);
      const path = b === 0 ? [p, q, r] : [p, q, r, point(i, b, u)];
      face(
        out,
        slot,
        path,
        [Math.cos(angle), 0.18, Math.sin(angle)],
        tint(light, dark, lod === 0 ? 0.2 : (i % 5) * 0.107 + (j % 3) * 0.046),
      );
    }
  }
}
function domes(out, lod) {
  const detail = lod > 1;
  const n = [9, 18, 28, 42][lod];
  const x = 2.1,
    z = 22.64;
  const drum = [
    [0, 5.94],
    [0.21, 6.2],
    [0.57, 6.15],
    [2.2, 6.15],
    [2.37, 6.28],
    [2.49, 6.31],
  ];
  lathe(out, x, z, 8.62, lod === 0 ? [drum[0], drum[5]] : drum, n, 'trim', C.warm, C.shadow, lod);
  const bulb = [
    [0, 6.31],
    [0.42, 6.54],
    [1.03, 6.61],
    [1.65, 6.51],
    [2.31, 6.29],
    [3.06, 5.86],
    [3.78, 5.18],
    [4.49, 4.34],
    [5.05, 3.37],
    [5.55, 2.13],
    [5.78, 1.12],
    [5.88, 0],
  ];
  lathe(
    out,
    x,
    z,
    11.07,
    lod === 0
      ? bulb.filter((_, i) => [0, 2, 6, 9, 11].includes(i))
      : lod === 1
        ? bulb.filter((_, i) => i % 2 === 0 || i === 11)
        : bulb,
    n,
    'tile',
    C.sea,
    C.blue,
    lod,
  );
  lathe(
    out,
    x,
    z,
    16.93,
    [
      [0, 0.15],
      [0.46, 0.016],
      [0.51, 0],
    ],
    detail ? 11 : 6,
    'grille',
    C.dark,
    C.shadow,
    lod,
  );
  const a = 2.15,
    b = -25.43;
  const khanqah = [
    [0, 6.37],
    [0.22, 6.43],
    [0.64, 6.12],
    [1.09, 5.77],
    [1.6, 5.15],
    [2.2, 4.32],
    [2.73, 3.24],
    [2.93, 2.05],
    [3.01, 0],
  ];
  lathe(
    out,
    a,
    b,
    8.62,
    lod === 0 ? khanqah.filter((_, i) => [0, 2, 5, 8].includes(i)) : khanqah,
    n,
    'trim',
    C.wall,
    C.mortar,
    lod,
  );
  const vent = [
    [0, 1.99],
    [0.13, 2.04],
    [1.68, 2.02],
    [1.81, 2.13],
    [1.96, 2.03],
    [2.34, 1.56],
    [2.63, 0.91],
    [2.71, 0],
  ];
  lathe(
    out,
    a,
    b,
    11.18,
    lod === 0 ? vent.filter((_, i) => [0, 2, 4, 7].includes(i)) : vent,
    detail ? n : Math.max(8, n - 4),
    'wall',
    C.trim,
    C.shadow,
    lod,
  );
  if (detail)
    for (let i = 0; i < 10; i++) {
      const a0 = (i * Math.PI) / 5;
      const r = 2.023;
      const wall = {
        normal: [Math.cos(a0), 0, Math.sin(a0)],
        p: (u, y, d) => [
          a + (r + d) * Math.cos(a0) - u * Math.sin(a0),
          y,
          b + (r + d) * Math.sin(a0) + u * Math.cos(a0),
        ],
      };
      panel(out, 'grille', wall, -0.105, 0.105, 11.58, 12.35, 0.012, C.dark);
      panel(out, 'trim', wall, -0.13, 0.13, 12.35, 12.42, 0.013, C.trim);
    }
}

function build(out, lod) {
  const o = inMap(out);
  roofsAndShell(o, lod);
  domes(o, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
