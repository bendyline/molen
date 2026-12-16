/** The distinct glass folds, paired fly towers and retained stone deck at Jiangbeizui. */
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { folds, perimeter } from './registered-plan.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.87, metallic: 0 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.15 },
  outerGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.18 },
  entryGlass: { slot: 'window', localRef: 'palette:#feffff', roughness: 0.26, metallic: 0.19 },
  glazedRoof: { slot: 'roof', localRef: 'palette:#fdffff', roughness: 0.37, metallic: 0.14 },
};
const jade = ['9ebbb6', '93b1aa', '99b5ae', 'a4bcb5', '95b1ac', '9ab6b0'].map(rgb);
const topJade = ['b3c9c0', 'a6bfb9', 'b5c8bf', 'abc4bd'].map(rgb);
const clear = rgb('536f70');
const mullion = rgb('677f76');
const dust = rgb('c3b8a8');
const base = rgb('b6ac9e');
const slotDark = rgb('688b89');
const ledge = rgb('a7bfb5');
const riverWall = rgb('d9d2c6');
const crestProfile = [
  [0, 20.3],
  [0.15, 24.4],
  [0.33, 32.2],
  [0.51, 34.1],
  [0.64, 37.8],
  [0.84, 31.7],
  [0.95, 24.1],
  [1, 21.0],
];
const plaza = 32.0;
const towerPeak = 88.8;
// Groups of narrow vision panels on the outer broad folds, from the architect's oblique photographs.
const sideWindowGroups = {
  '-1': [
    { section: 2, along: 0.22, sill: 0.33, head: 0.55, count: 4 },
    { section: 3, along: 0.26, sill: 0.16, head: 0.29, count: 3 },
    { section: 3, along: 0.65, sill: 0.55, head: 0.71, count: 5 },
    { section: 4, along: 0.47, sill: 0.38, head: 0.58, count: 3 },
    { section: 5, along: 0.22, sill: 0.18, head: 0.34, count: 4 },
  ],
  1: [
    { section: 2, along: 0.20, sill: 0.41, head: 0.60, count: 4 },
    { section: 4, along: 0.18, sill: 0.51, head: 0.68, count: 4 },
    { section: 4, along: 0.61, sill: 0.22, head: 0.36, count: 3 },
    { section: 5, along: 0.15, sill: 0.51, head: 0.71, count: 4 },
  ],
};
// Side stairs centred on the transverse line through the OSM theatre outline centroid (z -8.25).
const northStair = { axis: 'x', x: 75.7, z: -8.25, width: 27.5, run: 22, low: 28.72, high: plaza };
const southStair = {
  axis: 'x', x: -68, z: -8.25, width: 28.01, run: 15.7, low: 26.65, high: plaza, sign: -1,
};

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const shade = (color, k) => color.map((ch) => ch * k);
const point = ([x, z], y) => [x, y, z];
function patch(out, slot, [a, b, c, d], color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function deck(out, detail) {
  const pierFeet = [23.4, 0.2, 0.0, 14.6, 24.4, 26.3];
  const terrace = perimeter.flatMap((corner, edge) => {
    const paneled = edge >= 1 && edge <= 3;
    const start = { corner, foot: pierFeet[edge], paneled };
    const stair = { 0: northStair, 3: southStair }[edge];
    if (!stair) return [start];
    const next = (edge + 1) % perimeter.length;
    const [endX, endZ] = perimeter[next];
    const half = (stair.width / 2) * Math.sign(endZ - corner[1]);
    const mouth = (z) => {
      const t = (z - corner[1]) / (endZ - corner[1]);
      return {
        corner: [corner[0] + (endX - corner[0]) * t, z],
        foot: pierFeet[edge] + (pierFeet[next] - pierFeet[edge]) * t,
        paneled: false,
      };
    };
    const a = mouth(stair.z - half);
    const b = mouth(stair.z + half);
    return [
      start,
      a,
      { ...a, corner: [stair.x, a.corner[1]] },
      { ...b, corner: [stair.x, b.corner[1]] },
      { ...b, paneled },
    ];
  });
  const outer = terrace.map(({ corner }) => point(corner, plaza));
  const footer = terrace.map(({ corner, foot }) => point(corner, foot));
  for (const [i, a] of outer.entries()) {
    const j = (i + 1) % outer.length;
    const b = outer[j];
    const p = footer[i];
    const q = footer[j];
    const floor = [p, a, b, q];
    patch(out, 'stone', floor, shade(riverWall, i % 3 === 0 ? 0.97 : 1.03));
    if (detail === 'skyline') continue;
    if (terrace[i].paneled) {
      const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const count = Math.ceil(length / (detail === 'closeup' ? 5.05 : 7.8));
      const along = (f, y) => {
        const v = lerp(a, b, f);
        const r = Math.hypot(v[0], v[2]);
        return [v[0] + (0.09 * v[0]) / r, v[1] - y, v[2] + (0.09 * v[2]) / r];
      };
      for (let bay = 0; bay < count; bay++) {
        const l = (bay + 0.26) / count,
          r = (bay + 0.73) / count;
        patch(
          out,
          'entryGlass',
          [along(l, 4.95), along(l, 1.48), along(r, 1.48), along(r, 4.95)],
          shade(clear, 0.92 + (bay % 4) * 0.025),
        );
      }
      if (detail === 'closeup')
        beam(out, 'edge', lerp(a, p, 0.16), lerp(b, q, 0.16), 0.064, 0.098, base);
    }
  }
  const indices = earcut(terrace.flatMap(({ corner }) => corner));
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => outer[index]);
    tri(out, 'stone', a, ...(normalFor(a, b, c)[1] > 0 ? [b, c] : [c, b]), dust);
  }
}

function panelGrid(out, slot, corners, uCount, vCount, colors, seed, ribs = false) {
  const [a, b, c, d] = corners;
  const at = (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v);
  for (let i = 0; i < uCount; i++) {
    for (let j = 0; j < vCount; j++) {
      const u = i / uCount,
        v = (i + 1) / uCount,
        l = j / vCount,
        h = (j + 1) / vCount;
      patch(
        out,
        slot,
        [at(u, l), at(v, l), at(v, h), at(u, h)],
        colors[(i * 5 + j * 3 + seed) % colors.length],
      );
    }
    if (ribs && i > 0)
      beam(out, 'edge', at(i / uCount, 0), at(i / uCount, 1), 0.037, 0.045, mullion);
  }
  if (ribs)
    for (let j = 1; j < vCount; j++)
      beam(out, 'edge', at(0, j / vCount), at(1, j / vCount), 0.032, 0.054, mullion);
}

function visionPanels(out, face, groups, side, length) {
  const [a, b, c, d] = face;
  const at = (u, v) => {
    const [x, y, z] = lerp(lerp(a, b, u), lerp(d, c, u), v);
    return [x + side * 0.07, y, z];
  };
  for (const { along, sill, head, count } of groups) {
    for (let panel = 0; panel < count; panel++) {
      const u = along + (panel * 1.44) / length;
      const v = u + 0.63 / length;
      const corners = [at(u, sill), at(v, sill), at(v, head), at(u, head)];
      patch(out, 'entryGlass', side < 0 ? corners : corners.reverse(), shade(slotDark, 0.9));
    }
  }
}

function fold(out, shape, i, detail) {
  const [[x0, z0], [x1, z1]] = shape.tips;
  const w = shape.width;
  const offsets = shape.foldHeightAdjustments;
  const skylight = detail === 'closeup';
  const c = crestProfile.map(([t, y]) => [
    lerp([x0, z0], [x1, z1], t),
    plaza + y + offsets[0] * (1 - t) + offsets[1] * t,
  ]);
  const visible =
    detail === 'skyline'
      ? [
          [0, 1],
          [1, 3],
          [3, 5],
          [5, 7],
        ]
      : [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [5, 6],
          [6, 7],
        ];
  const at = (n, side, top) => {
    const [[x, z], h] = c[n];
    const gz = n === 0 ? 9.1 : n === 7 ? -8.5 : 0;
    const under = n === 0 || n === 7 ? 6.85 : n === 1 || n === 6 ? 4.4 : 0.12;
    const r = top ? w * 0.489 : w * 0.47;
    return [x + side * r, top ? h : plaza + under, top ? z : z + gz];
  };
  for (const [k, [before, after]] of visible.entries()) {
    const seg = Math.abs(c[after][0][1] - c[before][0][1]);
    const density =
      detail === 'closeup' ? 4.6 : detail === 'street' ? 7.5 : detail === 'district' ? 24 : 200;
    const columns = Math.max(1, Math.ceil(seg / density));
    const rows = detail === 'closeup' ? 6 : detail === 'street' ? 4 : detail === 'district' ? 2 : 1;
    for (const side of [-1, 1]) {
      const p = [
        at(before, side, false),
        at(after, side, false),
        at(after, side, true),
        at(before, side, true),
      ];
      panelGrid(
        out,
        'outerGlass',
        side < 0 ? p : p.toReversed(),
        columns,
        rows,
        jade,
        i + k + (side === 1 ? 2 : 0),
        skylight && Math.abs(i - 5) > 2,
      );
      const outerFace = side === 1 ? i === 0 : i === folds.length - 1;
      if (detail !== 'skyline' && outerFace)
        visionPanels(out, p, sideWindowGroups[side].filter(({ section }) => section === k), side, seg);
    }
    panelGrid(
      out,
      'glazedRoof',
      [at(before, -1, true), at(after, -1, true), at(after, 1, true), at(before, 1, true)],
      columns,
      detail === 'closeup' ? 2 : 1,
      topJade,
      i + k,
    );
    if (i % 2 === 0 && detail !== 'skyline') {
      const p = at(before, 1, true),
        q = at(after, 1, true);
      beam(out, 'edge', p, q, 0.086, 0.053, ledge);
    }
    const soffit = [
      at(before, 1, false),
      at(after, 1, false),
      at(after, -1, false),
      at(before, -1, false),
    ];
    patch(out, 'outerGlass', soffit, shade(ledge, 0.89));
  }
  for (const [n, side] of [
    [0, -1],
    [7, 1],
  ]) {
    const b0 = at(n, -1, false),
      b1 = at(n, 1, false),
      u0 = at(n, -1, true),
      u1 = at(n, 1, true);
    const p = side === 1 ? [b0, b1, u1, u0] : [b1, b0, u0, u1];
    panelGrid(
      out,
      'outerGlass',
      p,
      detail === 'skyline' ? 1 : 4,
      detail === 'closeup' ? 8 : 3,
      jade,
      i + n,
      skylight,
    );
    if (detail === 'skyline' || i === 0 || i === folds.length - 1) continue;
    const rows = detail === 'district' ? 4 : 7;
    const jamb = w * 0.20;
    for (let j = 0; j < rows; j++) {
      const v = (j + 0.34) / rows,
        h = (j + 0.76) / rows;
      const face = [
        lerp(p[0], p[3], v),
        lerp(p[1], p[2], v),
        lerp(p[1], p[2], h),
        lerp(p[0], p[3], h),
      ].map(([x, y, z], k) => [
        x + (k === 0 || k === 3 ? side * jamb : -side * jamb),
        y,
        z + side * 0.06,
      ]);
      patch(out, 'entryGlass', face, shade(slotDark, 0.96 + (j % 4) * 0.027));
    }
  }
}

function flyTower(out, spec, detail) {
  const { x, z, w, d, h, rise, lean } = spec;
  const bottom = [
    [x - w / 2, plaza + 29.5, z - d / 2],
    [x - w / 2, plaza + 29.5, z + d / 2],
    [x + w / 2, plaza + 29.5, z + d / 2],
    [x + w / 2, plaza + 29.5, z - d / 2],
  ];
  const top = [
    [x - w / 2 + lean, h - rise, z - d / 2 + 4.6],
    [x - w / 2 + lean, h, z + d / 2 - 0.6],
    [x + w / 2 + lean - 2.5, h, z + d / 2 - 0.6],
    [x + w / 2 + lean - 2.5, h - rise, z - d / 2 + 4.6],
  ];
  for (const [i, a] of bottom.entries()) {
    const j = (i + 1) % bottom.length;
    panelGrid(
      out,
      'outerGlass',
      [a, bottom[j], top[j], top[i]],
      detail === 'closeup' ? 14 : detail === 'street' ? 9 : detail === 'district' ? 6 : 2,
      detail === 'closeup' ? 11 : detail === 'street' ? 7 : detail === 'district' ? 4 : 2,
      jade,
      i,
      detail === 'closeup',
    );
  }
  patch(out, 'glazedRoof', top, topJade[1]);
  if (detail === 'skyline') return;
  for (const t of [0.21, 0.42, 0.63, 0.84]) {
    const a = lerp(bottom[1], bottom[2], t),
      b = lerp(top[1], top[2], t);
    beam(
      out,
      'edge',
      [a[0], a[1], a[2] + 0.072],
      [b[0], b[1], b[2] + 0.072],
      0.19,
      0.075,
      slotDark,
    );
  }
}

function entry(out, detail, side) {
  const z = side === 1 ? 103.0 : -116.6;
  const x0 = side === 1 ? -31.5 : -32.6,
    x1 = side === 1 ? 13.3 : 19.6;
  const entryPlane = z + side * 0.15;
  const arch = [x0 - 0.7, x1 + 0.7];
  const behind = side === 1 ? 75.5 : -92.5;
  abox(
    out,
    'entryGlass',
    [x0, plaza + 0.1, Math.min(behind, z)],
    [x1, plaza + 8.9, Math.max(behind, z)],
    clear,
  );
  const p = [
    [x0, plaza + 0.18, entryPlane],
    [x1, plaza + 0.18, entryPlane],
    [x1, plaza + 8.85, entryPlane],
    [x0, plaza + 8.85, entryPlane],
  ];
  panelGrid(
    out,
    'entryGlass',
    side === 1 ? p : p.reverse(),
    detail === 'closeup' ? 26 : detail === 'street' ? 14 : 7,
    detail === 'closeup' ? 4 : 2,
    [rgb('698381'), clear, rgb('6b827f')],
    1,
    detail === 'closeup',
  );
  for (const x of arch)
    abox(out, 'stone', [x - 0.47, plaza, z - 0.18], [x + 0.45, plaza + 10.9, z + 0.18], dust);
  abox(
    out,
    'edge',
    [x0 - 1.4, plaza + 8.85, Math.min(behind, z) - 0.22],
    [x1 + 1.4, plaza + 9.24, Math.max(behind, z) + 0.22],
    ledge,
  );
}

function stair(out, detail, { x, z, width, run, low, high, axis, sign = 1 }) {
  const count =
    detail === 'skyline' ? 3 : detail === 'district' ? 8 : detail === 'street' ? 16 : 31;
  for (let i = 0; i < count; i++) {
    const a = (run * i) / count,
      b = (run * (i + 1)) / count;
    const h = high - ((high - low) * i) / count;
    if (axis === 'x') {
      const x0 = x + Math.min(a * sign, b * sign),
        x1 = x + Math.max(a * sign, b * sign);
      abox(
        out,
        'floor',
        [x0, Math.max(0, low - 11.1), z - width / 2],
        [x1, h, z + width / 2],
        dust,
      );
    } else {
      const z0 = z + Math.min(a * sign, b * sign),
        z1 = z + Math.max(a * sign, b * sign);
      abox(
        out,
        'floor',
        [x - width / 2, Math.max(0, low - 11.1), z0],
        [x + width / 2, h, z1],
        dust,
      );
    }
  }
}

function build(out, detail) {
  deck(out, detail);
  for (const [i, shape] of folds.entries()) fold(out, shape, i, detail);
  flyTower(
    out,
    // Fly towers sit on the OSM outline mid-width; z and sizes follow the architect's section.
    { x: -8.93, z: 25.5, w: 50.1, d: 30.9, h: towerPeak, rise: 3.65, lean: 4.9 },
    detail,
  );
  flyTower(out, { x: -8.93, z: -48.2, w: 38.3, d: 25.4, h: 77.5, rise: 3.45, lean: 4.35 }, detail);
  for (const side of [-1, 1]) entry(out, detail, side);
  stair(out, detail, northStair);
  stair(out, detail, southStair);
  stair(out, detail, {
    axis: 'z',
    x: -8.93,
    z: -133.7,
    width: 31.4,
    run: 12.0,
    low: 34.05,
    high: 32.01,
    sign: -1,
  });
}
export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
