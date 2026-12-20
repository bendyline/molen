import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  ring,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  stone: surface('foundation', 'stone_sandstone_raw', 0.95),
  tile: surface('roof', 'tile_ceramic', 0.93),
  glass: surface('window', 'window_grid', 0.74),
  timber: surface('door', 'wood_plain', 0.9),
  metal: surface('trim', 'metal_painted', 0.84),
};
const c = palette({
  white: 'e6e6df',
  chalk: 'd9d8d0',
  trim: 'a4a397',
  stone: '92928a',
  streak: 'bbb8ad',
  court: 'dcc2a0',
  courtLight: 'efd8b9',
  courtShade: 'b29a80',
  wallFoot: 'c0b9a9',
  oak: '674c3a',
  oakLight: '8d6950',
  shutter: '9aa398',
  shadow: '565752',
  iron: '777c72',
  glass: '5d6b71',
  rust: 'ad805f',
  roof: 'ab7a62',
  ridge: '8c6250',
  basin: '717871',
});
const grade = floorSampler(site.gradeGrid);
const p = site.outline;
const h = site.court;
const eave = 9.98;
const courtFloor = grade([0, 0]) + 0.08;
const up = [0, 1, 0];
const lerp = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const at = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const shade = (a, b, t) => lerp(a, b, t);

function sides(r, inward = false) {
  const sign = areaSign(r) * (inward ? -1 : 1);
  return r.map((a, i) => edge(a, r[(i + 1) % r.length], sign));
}

function roofCap(out, outline, y, slot, tint) {
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => at(outline[j], y)),
      up,
      tint,
    );
}

function wallBody(out, w, lower, upper, paint, lod) {
  const count = lod <= 1 ? 1 : Math.ceil(w.length / 6.2);
  for (let i = 0; i < count; i++) {
    const a = (w.length * i) / count,
      b = (w.length * (i + 1)) / count;
    const bottom = (u) => lower ?? grade(xz(w.p(u, 0, 0))) - 0.17;
    const y0 = bottom(a),
      y1 = bottom(b);
    const color = shade(paint, c.chalk, ((i + 1) % 3) * 0.053);
    face(
      out,
      'wall',
      [w.p(a, y0, 0), w.p(b, y1, 0), w.p(b, upper, 0), w.p(a, upper, 0)],
      w.normal,
      color,
    );
    if (lower !== null) continue;
    face(
      out,
      'wall',
      [w.p(a, y0, 0.016), w.p(b, y1, 0.016), w.p(b, y1 + 0.49, 0.016), w.p(a, y0 + 0.49, 0.016)],
      w.normal,
      shade(c.wallFoot, color, 0.38),
    );
  }
}

function window(out, w, cx, y, breadth, height, lod, mode = 'shutter', offset = 0) {
  const a = cx - breadth * 0.5,
    b = cx + breadth * 0.5;
  const glass = mode === 'glass';
  panel(
    out,
    glass ? 'glass' : 'timber',
    w,
    a,
    b,
    y,
    y + height,
    0.045 + offset,
    glass ? c.glass : c.shutter,
  );
  if (lod === 0) return;
  if (lod === 1) {
    panel(out, 'stone', w, a - 0.1, b + 0.1, y - 0.095, y + height + 0.13, 0.026 + offset, c.trim);
    return;
  }
  for (const [left, right] of [
    [a - 0.1, a],
    [b, b + 0.1],
  ])
    trimBlock(
      out,
      'stone',
      w,
      left,
      right,
      y - 0.08,
      y + height,
      offset + 0.01,
      offset + 0.104,
      c.trim,
    );
  trimBlock(
    out,
    'stone',
    w,
    a - 0.14,
    b + 0.14,
    y + height,
    y + height + 0.112,
    offset + 0.015,
    offset + 0.158,
    c.stone,
  );
  trimBlock(
    out,
    'stone',
    w,
    a - 0.17,
    b + 0.17,
    y - 0.15,
    y + 0.005,
    offset + 0.015,
    offset + 0.17,
    c.stone,
  );
  panel(
    out,
    'timber',
    w,
    cx - 0.022,
    cx + 0.022,
    y + 0.024,
    y + height - 0.025,
    0.09 + offset,
    glass ? c.chalk : c.iron,
  );
  const rows = glass ? 4 : lod === 3 ? 12 : 7;
  for (let j = 1; j < rows; j++) {
    const q = y + (j * height) / rows;
    panel(
      out,
      'timber',
      w,
      a + 0.04,
      b - 0.04,
      q - 0.012,
      q + 0.013,
      0.074 + offset,
      glass ? c.chalk : c.iron,
    );
  }
}

function archedPanel(out, w, cx, base, spring, rx, ry, depth, material, color, lod, trim = true) {
  panel(out, material, w, cx - rx, cx + rx, base, spring, depth, color);
  const n = [5, 7, 10, 14][lod];
  const f = (i, width = 0) => {
    const a = (i * Math.PI) / n;
    return w.p(
      cx - (rx + width) * Math.cos(a),
      spring + (ry + width) * Math.sin(a),
      depth + 0.019 * (width > 0),
    );
  };
  face(
    out,
    material,
    Array.from({ length: n + 1 }, (_, i) => f(i)),
    w.normal,
    color,
  );
  if (!trim || lod === 0) return;
  for (let i = 0; i < n; i++)
    face(
      out,
      'stone',
      [
        w.p(
          cx - rx * Math.cos((i * Math.PI) / n),
          spring + ry * Math.sin((i * Math.PI) / n),
          depth + 0.023,
        ),
        w.p(
          cx - rx * Math.cos(((i + 1) * Math.PI) / n),
          spring + ry * Math.sin(((i + 1) * Math.PI) / n),
          depth + 0.023,
        ),
        f(i + 1, 0.19),
        f(i, 0.19),
      ],
      w.normal,
      shade(c.trim, c.stone, (i % 3) * 0.1),
    );
  for (const x of [cx - rx - 0.096, cx + rx + 0.096])
    trimBlock(
      out,
      'stone',
      w,
      x - 0.095,
      x + 0.095,
      base - 0.05,
      spring,
      depth - 0.026,
      depth + 0.074,
      c.trim,
    );
}

function portal(out, w, u, base, lod, garden) {
  const radius = garden ? 1.03 : 1.12;
  const spring = base + (garden ? 2.42 : 2.28);
  archedPanel(
    out,
    w,
    u,
    base,
    spring,
    radius,
    radius * 0.94,
    0.082,
    'timber',
    garden ? c.oak : c.shadow,
    lod,
  );
  if (lod > 0) {
    const step = base + 0.009;
    trimBlock(
      out,
      'stone',
      w,
      u - radius - 0.24,
      u + radius + 0.24,
      step - 0.115,
      step,
      -0.3,
      0.46,
      c.stone,
    );
  }
  if (lod > 1) {
    for (const d of [-0.57, 0, 0.57])
      panel(
        out,
        'timber',
        w,
        u + d - 0.034,
        u + d + 0.034,
        base + 0.085,
        spring - 0.034,
        0.1,
        c.oakLight,
      );
    for (const r of [0.35, 0.75, 1.21, 1.68, 2.08])
      panel(
        out,
        'timber',
        w,
        u - radius + 0.056,
        u + radius - 0.056,
        base + r - 0.027,
        base + r + 0.027,
        0.104,
        c.oakLight,
      );
  }
}

function wingRoof(out, chain, innerA, innerB, lod, style, chimney = false) {
  const distances = [0];
  for (let j = 1; j < chain.length; j++)
    distances.push(
      distances[j - 1] + Math.hypot(chain[j][0] - chain[j - 1][0], chain[j][1] - chain[j - 1][1]),
    );
  const length = distances.at(-1);
  const tRows = [
    ...new Set([
      0,
      0.24,
      0.76,
      1,
      ...distances.map((x) => x / length),
      ...(lod < 2 ? [] : [0.11, 0.42, 0.58, 0.89]),
    ]),
  ].sort((a, b) => a - b);
  function points(t) {
    const index = Math.max(
      1,
      distances.findIndex((d) => d + 1e-7 >= t * length),
    );
    const r = (t * length - distances[index - 1]) / (distances[index] - distances[index - 1]);
    const a = lerp(chain[index - 1], chain[index], r);
    const b = lerp(innerA, innerB, t);
    return [
      at(a, eave + 0.05),
      at(lerp(a, b, 0.43), eave + 0.05 + 1.69 * Math.min(1, t / 0.24, (1 - t) / 0.24)),
      at(b, eave + 0.05),
    ];
  }
  const rows = tRows.map(points);
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < 2; j++) {
      const a = rows[i][j],
        b = rows[i + 1][j],
        q = rows[i + 1][j + 1],
        d = rows[i][j + 1];
      const tint = shade(style, j === 0 ? c.rust : c.ridge, (i % 3) * 0.069);
      face(out, 'tile', [a, b, q], up, tint);
      face(out, 'tile', [a, q, d], up, tint);
    }
  if (lod > 1)
    beamPath(
      out,
      'tile',
      rows.map((row) => row[1]),
      0.19,
      0.13,
      c.ridge,
    );
  if (lod > 0 && chimney)
    for (const t of [0.36, 0.68]) {
      const [x, y, z] = points(t)[1];
      box(out, 'stone', [x - 0.38, y - 0.49, z - 0.34], [x + 0.38, y + 1.0, z + 0.34], c.trim);
      box(out, 'tile', [x - 0.46, y + 0.92, z - 0.42], [x + 0.46, y + 1.04, z + 0.42], c.ridge);
    }
}

function squaredRoof(out, border, y, lod, tint) {
  const cx = [0, 1].map((axis) => border.reduce((t, p) => t + p[axis] / border.length, 0));
  const eaves = border.map((q) => lerp(cx, q, 1.046));
  const r = lerp(lerp(eaves[0], eaves[1], 0.5), cx, 0.68),
    s = lerp(lerp(eaves[2], eaves[3], 0.5), cx, 0.68);
  for (const [i, row] of [
    [0, [eaves[0], eaves[1], r]],
    [1, [eaves[1], eaves[2], s, r]],
    [2, [eaves[2], eaves[3], s]],
    [3, [eaves[3], eaves[0], r, s]],
  ]) {
    face(
      out,
      'tile',
      row.map((p) => at(p, y + (p === r || p === s ? 1.48 : 0))),
      up,
      shade(tint, c.rust, (i % 3) * 0.07),
    );
  }
  roofCap(out, eaves, y - 0.025, 'timber', c.oak);
  if (lod > 0)
    beamPath(
      out,
      'timber',
      eaves.map((q) => at(q, y - 0.07)),
      0.14,
      0.16,
      c.oak,
      true,
    );
}

function tower(out, outline, y0, roof, lod, mode) {
  for (const w of sides(outline)) {
    wallBody(out, w, y0, roof + 0.052, mode === 'dovecote' ? c.white : c.chalk, lod);
    const count = Math.max(1, Math.round(w.length / (mode === 'dovecote' ? 2.55 : 3.16)));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * w.length) / count;
      if (mode === 'dovecote')
        archedPanel(
          out,
          w,
          u,
          roof - 2.26,
          roof - 1.04,
          0.4,
          0.42,
          0.038,
          'timber',
          c.shadow,
          lod,
          false,
        );
      else if (mode === 'raised') {
        panel(out, 'wall', w, u - 0.39, u + 0.39, roof - 2.18, roof - 0.52, 0.033, c.white);
        if (lod > 0)
          trimBlock(
            out,
            'stone',
            w,
            u - 0.42,
            u + 0.42,
            roof - 0.56,
            roof - 0.46,
            0.015,
            0.1,
            c.trim,
          );
      } else if (roof > 10.02) window(out, w, u, 5.32, 0.95, 1.73, lod);
    }
    if (lod > 0)
      trimBlock(out, 'stone', w, 0, w.length, roof - 0.21, roof - 0.045, -0.015, 0.077, c.streak);
  }
  squaredRoof(out, outline, roof, lod, c.roof);
}

function courtyard(out, lod) {
  for (const [i, w] of sides(h, true).entries()) {
    const paint = i % 2 ? c.courtLight : c.court;
    wallBody(out, w, null, eave + 0.054, paint, lod);
    const count = 3;
    for (let j = 0; j < count; j++) {
      const width = w.length / count,
        u = (j + 0.5) * width;
      if (i === 0 || i === 1) {
        archedPanel(
          out,
          w,
          u,
          courtFloor + 0.026,
          courtFloor + 2.86,
          width * 0.43,
          1.08,
          0.031,
          'wall',
          shade(paint, c.courtShade, 0.245),
          lod,
        );
        if (lod > 0) {
          const a = u - width * 0.47;
          const q = w.p(a, 0, 0.14);
          ring(
            out,
            'stone',
            [q[0], q[2]],
            [
              [courtFloor, 0.19],
              [courtFloor + 0.17, 0.19],
              [courtFloor + 0.27, 0.145],
              [courtFloor + 2.72, 0.121],
              [courtFloor + 2.91, 0.218],
            ],
            lod === 1 ? 5 : lod === 2 ? 7 : 9,
            c.stone,
          );
        }
      }
      if (j === 1 && (i === 0 || i === 1)) {
        window(out, w, u, courtFloor + 0.079, 1.32, 2.34, lod, 'shutter', 0.052);
        archedPanel(
          out,
          w,
          u,
          courtFloor + 2.48,
          courtFloor + 2.57,
          0.83,
          0.36,
          0.09,
          'stone',
          c.trim,
          lod,
          false,
        );
      } else if (j === 1) portal(out, w, u, courtFloor + 0.054, lod, false);
      else window(out, w, u, courtFloor + 1.09, 0.99, 1.72, lod, 'shutter', 0.047);
      window(out, w, u, courtFloor + 5.19, 1.08, 1.78, lod, 'glass');
      if (lod > 1) {
        for (const shift of [-0.38, -0.19, 0, 0.19, 0.38])
          panel(
            out,
            'metal',
            w,
            u + shift - 0.016,
            u + shift + 0.016,
            courtFloor + 5.22,
            courtFloor + 5.7,
            0.143,
            c.iron,
          );
        trimBlock(
          out,
          'metal',
          w,
          u - 0.47,
          u + 0.47,
          courtFloor + 5.68,
          courtFloor + 5.72,
          0.08,
          0.15,
          c.iron,
        );
        const gate = u + width * 0.31;
        const stroke = [
          w.p(gate - 0.32, courtFloor + 5.45, 0.042),
          w.p(gate + 0.28, courtFloor + 5.45, 0.042),
          w.p(gate + 0.35, courtFloor + 6.85, 0.042),
          w.p(gate - 0.29, courtFloor + 7.07, 0.042),
        ];
        face(out, 'wall', stroke, w.normal, shade(paint, c.courtShade, 0.235));
      }
    }
    if (lod > 0)
      trimBlock(
        out,
        'wall',
        w,
        0,
        w.length,
        courtFloor + 7.68,
        courtFloor + 7.96,
        0.012,
        0.07,
        shade(paint, c.courtShade, 0.22),
      );
  }
  const countPaving = [3, 5, 8, 12][lod];
  const paving = (u, v) => {
    const q = lerp(lerp(h[0], h[1], u), lerp(h[3], h[2], u), v);
    return at(q, grade(q) + 0.047);
  };
  for (let i = 0; i < countPaving; i++)
    for (let j = 0; j < countPaving; j++) {
      const a = paving(i / countPaving, j / countPaving),
        b = paving((i + 1) / countPaving, j / countPaving);
      const d = paving(i / countPaving, (j + 1) / countPaving),
        q = paving((i + 1) / countPaving, (j + 1) / countPaving);
      face(out, 'stone', [a, b, q], up, c.stone);
      face(out, 'stone', [a, q, d], up, c.stone);
    }
  const count = [10, 18, 28, 40][lod];
  const center = [0, 0];
  ring(
    out,
    'stone',
    center,
    [
      [courtFloor, 2.26],
      [courtFloor + 0.09, 2.32],
      [courtFloor + 0.18, 2.23],
      [courtFloor + 0.23, 2.09],
      [courtFloor + 0.19, 1.96],
      [courtFloor + 0.067, 1.9],
    ],
    count,
    c.stone,
  );
  const basin = Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * Math.PI) / count;
    return [Math.cos(a) * 1.97, Math.sin(a) * 1.97];
  });
  roofCap(out, basin, courtFloor + 0.095, 'stone', c.basin);
  if (lod > 0) {
    ring(
      out,
      'stone',
      center,
      [
        [courtFloor + 0.08, 0.36],
        [courtFloor + 0.21, 0.34],
        [courtFloor + 0.42, 0.19],
        [courtFloor + 0.46, 0.22],
      ],
      8,
      c.trim,
    );
    const y = courtFloor + 0.92;
    sphere(out, 'stone', [0.018, y + 0.03, 0], [0.189, 0.32, 0.13], c.stone, 8, 6);
    sphere(out, 'stone', [0.045, y + 0.41, -0.027], [0.129, 0.144, 0.113], c.stone, 8, 6);
    beam(
      out,
      'stone',
      [-0.055, y - 0.16, -0.034],
      [-0.103, courtFloor + 0.46, -0.076],
      0.125,
      0.118,
      c.stone,
    );
    beam(
      out,
      'stone',
      [0.085, y - 0.16, 0.042],
      [0.147, courtFloor + 0.46, 0.076],
      0.118,
      0.11,
      c.stone,
    );
    if (lod > 1) {
      beamPath(
        out,
        'stone',
        [
          [-0.135, y + 0.18, -0.017],
          [-0.23, y - 0.004, 0.08],
          [-0.146, y - 0.075, 0.145],
        ],
        0.081,
        0.087,
        c.stone,
      );
      beamPath(
        out,
        'stone',
        [
          [0.161, y + 0.19, 0.02],
          [0.255, y + 0.004, 0.08],
          [0.201, y - 0.11, 0.18],
        ],
        0.084,
        0.079,
        c.stone,
      );
    }
  }
}

function build(out, lod) {
  const outer = sides(p);
  for (const [i, w] of outer.entries()) {
    wallBody(out, w, null, eave + 0.054, i === 11 ? c.white : c.chalk, lod);
    const count = Math.max(1, Math.round(w.length / 4.16));
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * w.length) / count;
      const garden = i === 11 && Math.abs(w.length - u - site.portalU) < 2.0;
      const carriage = i === 6 && Math.abs(u - w.length * 0.53) < 2.1;
      if (!garden && !carriage && w.length > 3.9)
        window(out, w, u, grade(xz(w.p(u, 0, 0))) + 0.24, 0.95, 2.22, lod);
      if (w.length > 3.9)
        window(out, w, u, 4.46, 1.1, 2.05, lod, j % 4 === 1 ? 'glass' : 'shutter');
    }
    if (lod > 0)
      trimBlock(out, 'stone', w, 0, w.length, eave - 0.22, eave - 0.07, -0.017, 0.102, c.streak);
  }
  portal(out, outer[11], outer[11].length - site.portalU, 0.086, lod, true);
  portal(
    out,
    outer[6],
    outer[6].length * 0.53,
    grade(xz(outer[6].p(outer[6].length * 0.53, 0))) + 0.09,
    lod,
    false,
  );
  wingRoof(out, [p[1], p[5], p[6]], h[0], h[3], lod, c.rust, true);
  wingRoof(out, [p[6], p[7]], h[3], h[2], lod, c.roof, true);
  wingRoof(out, [p[7], p[11], p[0]], h[2], h[1], lod, c.rust, lod > 1);
  wingRoof(out, [p[0], p[1]], h[1], h[0], lod, c.roof, false);

  const length = outer[11].length;
  const q = (u, v) => xz(outer[11].p(length - u, 0, -v));
  tower(out, [q(0, 0), q(11.5, 0), q(11.5, 11.25), q(0, 11.25)], 8.73, 12.94, lod, 'raised');
  tower(out, [p[2], p[3], p[4], p[5]], eave - 0.065, 13.58, lod, 'dovecote');
  tower(out, [p[8], p[9], p[10], p[11]], eave - 0.065, 10.21, lod, 'low');
  courtyard(out, lod);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
