import {
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  fired: { slot: 'trim', graph: 'brick_flemish', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  detail: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.96 },
  shade: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.83 },
};

const { axis, front, parts, turrets, rampart, keepArcade, gradeGrid } = controls;
const rose = rgb('b6826c'),
  red = rgb('a56c58'),
  brick = rgb('ae7964'),
  pink = rgb('c0967e'),
  moss = rgb('918575');
const pale = rgb('c5b8a2'),
  slate = rgb('777d82'),
  clay = rgb('9a6756'),
  dark = rgb('433b35');
const tau = Math.PI * 2;
const tint = (color, scale) => color.map((x) => x * scale);
const mix = (a, b, f) => a + (b - a) * f;
const tone = (i, j) => 0.51 * Math.sin(i * 6.91 + j * 8.57) + 0.49 * Math.cos(i * 11.67 - j * 4.41);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (u, v, along = axis) => facade(XZ([u, v]), along);
const judge = (points) => {
  const [a, b, c] = points;
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  return y > 0 ? points : points.toReversed();
};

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

function outlineWorld(points) {
  return outwardRing(points.map(XZ));
}

function guardCylinder(out, slot, center, radii, levels, sides, color, index) {
  const [u, v] = center,
    [w, z] = radii;
  const rows = levels.map(([y, s], j) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (tau * i) / sides,
        k = s * (1 + 0.018 * tone(i, index));
      return W(u + w * k * Math.sin(a), y, v + z * k * Math.cos(a));
    }),
  );
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      quad4(
        out,
        slot,
        rows[j][i],
        rows[j][k],
        rows[j + 1][k],
        rows[j + 1][i],
        tint(color, 0.98 + 0.07 * tone(i, index) + 0.018 * tone(j, i)),
      );
    }
  fan(out, slot, rows.at(-1), tint(color, 1.05));
}

function walls(out, polygon, base, height, color, level, init = 0, modelsWindows = true) {
  const ring = outlineWorld(polygon);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length,
      [a, b] = [ring[i], ring[j]],
      face = wallFace(a, b);
    const c = tint(color, 1 + 0.06 * tone(i, init));
    const lower = base < 0 ? base : -0.55;
    quad4(
      out,
      'brick',
      face.P(0, lower),
      face.P(face.length, lower),
      face.P(face.length, height),
      face.P(0, height),
      c,
    );
    if (level < 2) continue;
    fbox(
      out,
      'fired',
      face,
      0,
      face.length,
      height - 0.37,
      height + 0.03,
      -0.08,
      0.19,
      tint(c, 1.07),
    );
    if (modelsWindows && face.length > 5) {
      const n = Math.max(2, Math.round(face.length / (level === 2 ? 6.2 : 4.12)));
      const floors =
        init === 0 ? [15.2, 23.5, 30.1] : init === 5 ? [6.2, 9.55] : [7.45, 12.1, 16.74];
      for (const [r, y] of floors.entries()) {
        if (y + 2.35 > height) continue;
        for (let k = 0; k < n; k++) {
          const u = (face.length * (k + 0.52)) / n;
          if (init === 0 && (k + 2 * i + r) % 4 !== 1) continue;
          const width = init === 0 ? 0.46 : 1.09 + 0.21 * tone(k + i, 3.9),
            high = init === 0 ? 1.63 : 2.31 + 0.37 * tone(k, r);
          opening(out, face, u, y, width, high, {
            head: r === 0 && init > 0 ? 'round' : 'flat',
            d: 0.045,
            glassSlot: 'shade',
            glass: tint(dark, 0.92 + 0.1 * tone(k, i)),
            frameSlot: 'detail',
            frame: tint(pale, 0.96 + 0.04 * tone(k, i)),
            frameWidth: level === 3 ? 0.099 : 0,
            frameDepth: 0.1,
            sill: level === 3 && init > 0,
            mullions: level === 3 && init > 0 ? 1 : 0,
          });
        }
      }
    }
  }
}

function roof(out, outline, eave, rise, ridge, material, color, level, which) {
  const z = ridge === 'u' ? 1 : 0,
    u = 1 - z;
  const low = Math.min(...outline.map((p) => p[u])),
    high = Math.max(...outline.map((p) => p[u]));
  const middle =
    (Math.max(...outline.map((p) => p[z])) + Math.min(...outline.map((p) => p[z]))) * 0.5;
  const inset = Math.min(3.35, (high - low) * 0.22);
  const f = (p) => {
    const q = [];
    q[z] = middle;
    q[u] = Math.max(low + inset, Math.min(high - inset, p[u]));
    return W(q[0], eave + rise, q[1]);
  };
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      A = W(a[0], eave, a[1]),
      B = W(b[0], eave, b[1]),
      a2 = f(a),
      b2 = f(b);
    const c = tint(color, 0.96 + 0.085 * tone(i, which));
    const collinear = Math.hypot(a2[0] - b2[0], a2[2] - b2[2]) < 0.011;
    if (collinear) tri(out, material, ...judge([A, B, b2]), c);
    else {
      tri(out, material, ...judge([A, B, b2]), c);
      tri(out, material, ...judge([A, b2, a2]), c);
    }
  }
  if (level < 2 || which === 0) return;
  const count = Math.max(1, Math.round((high - low) / 13));
  for (let k = 0; k < count; k++) {
    const s = mix(low + inset, high - inset, (k + 0.65) / count),
      p = [];
    p[u] = s;
    p[z] = middle - 0.42 - 0.35 * tone(k, which);
    const chimney = F(...p, ridge === 'u' ? axis : front);
    const y = eave + rise - 0.84,
      y1 = eave + rise + 0.96 + 0.49 * tone(k, which);
    fbox(out, 'brick', chimney, -0.42, 0.42, y, y1, -0.29, 0.39, tint(rose, 0.94));
    fbox(out, 'fired', chimney, -0.52, 0.52, y1 - 0.055, y1 + 0.22, -0.38, 0.47, tint(pink, 0.97));
  }
  if (which === 1) {
    const a = outline[0],
      b = outline[1],
      e = wallFace(XZ(b), XZ(a));
    const n = level === 2 ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const u = (e.length * (i + 0.6)) / n,
        y0 = eave + 0.47,
        peak = eave + 2.55 + 0.15 * tone(i, 6);
      fbox(
        out,
        'brick',
        e,
        u - 0.61,
        u + 0.61,
        y0 - 0.07,
        peak - 0.62,
        -1.23,
        -0.57,
        tint(pink, 1.02 + 0.05 * tone(i, 1)),
      );
      fbox(
        out,
        'shade',
        e,
        u - 0.3,
        u + 0.3,
        y0 + 0.12,
        peak - 0.73,
        -0.58,
        -0.53,
        tint(dark, 1.05),
      );
      const p = [
          e.P(u - 0.74, peak - 0.58, -0.44),
          e.P(u, peak, -0.44),
          e.P(u + 0.72, peak - 0.58, -0.44),
        ],
        q = [
          e.P(u - 0.74, peak - 0.59, -1.47),
          e.P(u, peak - 0.06, -1.47),
          e.P(u + 0.72, peak - 0.59, -1.47),
        ];
      tri(out, 'detail', ...p.toReversed(), tint(pale, 0.91));
      quad4(out, material, ...judge([p[0], q[0], q[1], p[1]]), color);
      quad4(out, material, ...judge([p[1], q[1], q[2], p[2]]), tint(color, 1.04));
    }
  }
}

function clipX(points, x, keepLeft) {
  const out = [];
  const inside = (p) => (keepLeft ? p[0] <= x : p[0] >= x);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      s = inside(a),
      t = inside(b);
    if (s) out.push(a);
    if (s !== t) out.push([x, mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))]);
  }
  return out;
}

function gateRange(out, part, base, level, index) {
  const x = -8.44,
    w = 1.84,
    spring = grade(x, 17.8) + 3.71;
  const [a, x1] = [x - w, x + w],
    targets = [clipX(part.outline, a, true), clipX(part.outline, x1, false)];
  for (const p of targets) walls(out, p, base, part.height, tint(rose, 0.99), level, index);
  const aN = targets[0]
      .filter((q) => q[0] === a)
      .map((q) => q[1])
      .sort((x, y) => x - y),
    bN = targets[1]
      .filter((q) => q[0] === x1)
      .map((q) => q[1])
      .sort((x, y) => x - y);
  const A = (f, y, s) => W(mix(a, x1, f), y, mix(aN[s], bN[s], f));
  const points = roundArch(w, [5, 8, 12, 18][level]);
  for (let i = 0; i + 1 < points.length; i++) {
    const [u, b] = points[i],
      [v, c] = points[i + 1],
      f = (u + w) / (2 * w),
      g = (v + w) / (2 * w),
      y = spring + b,
      z = spring + c;
    quad4(
      out,
      'brick',
      A(f, y, 1),
      A(g, z, 1),
      A(g, part.height, 1),
      A(f, part.height, 1),
      tint(rose, 0.99 + 0.051 * tone(i, 7)),
    );
    quad4(
      out,
      'brick',
      A(g, z, 0),
      A(f, y, 0),
      A(f, part.height, 0),
      A(g, part.height, 0),
      tint(rose, 0.93 + 0.05 * tone(i, 3)),
    );
    quad4(
      out,
      'detail',
      A(g, z, 1),
      A(f, y, 1),
      A(f, y, 0),
      A(g, z, 0),
      tint(pale, 0.94 + 0.08 * tone(i, 5)),
    );
    if (level > 1) {
      const bridge = [0, 1];
      for (const s of bridge) {
        const raised = (p) => [p[0], p[1] + 0.42, p[2] + (s === 1 ? 0.075 : -0.075)];
        const strip = [A(f, y, s), A(g, z, s), raised(A(g, z, s)), raised(A(f, y, s))];
        quad4(
          out,
          'detail',
          ...(s === 1 ? strip : strip.toReversed()),
          tint(pale, 0.93 + 0.053 * tone(i, s)),
        );
      }
    }
  }
}

function castleTurrets(out, level) {
  for (const [i, t] of turrets.entries()) {
    const [u, v] = t.center,
      base = grade(u, v) - 0.43,
      top = t.crest;
    const rows =
      level === 0
        ? [
            [base, 1.05],
            [top, 0.9],
          ]
        : level < 3
          ? [
              [base, 1.07],
              [top * 0.42, 1],
              [top - 0.52, 0.91],
              [top, 0.96],
            ]
          : [
              [base, 1.13],
              [base + 1.2, 1.1],
              [top * 0.28, 1.03],
              [top * 0.48, 1],
              [top * 0.49, 0.96],
              [top * 0.75, 0.946],
              [top - 0.55, 0.89],
              [top - 0.38, 0.97],
              [top, 0.955],
            ];
    guardCylinder(
      out,
      'brick',
      t.center,
      t.radius,
      rows,
      [6, 9, 14, 21][level],
      tint(rose, 0.96 + 0.11 * tone(i, 2)),
      i,
    );
    const roofTop = t.crest + t.roof;
    const caprow =
      level === 0
        ? [
            [top - 0.04, 1.03],
            [roofTop, 0.11],
          ]
        : [
            [top - 0.04, 1.04],
            [top + 0.22, 1.05],
            [top + 0.44, 0.86],
            [roofTop - 0.08, 0.16],
            [roofTop, 0.035],
          ];
    guardCylinder(
      out,
      i === 0 ? 'tile' : 'slate',
      t.center,
      t.radius,
      caprow,
      [5, 7, 12, 17][level],
      i === 0 ? clay : tint(slate, 0.87 + 0.08 * tone(i, 7)),
      21 + i,
    );
    if (level < 2) continue;
    const y = top * (i === 0 ? 0.52 : 0.67),
      face = F(
        u,
        v - t.radius[1],
        axis.map((n) => -n),
      );
    opening(out, face, 0, y, 0.57, 2.55, {
      head: 'round',
      d: 0.068,
      glassSlot: 'shade',
      glass: dark,
      frameSlot: 'detail',
      frame: pale,
      frameWidth: level === 3 ? 0.084 : 0,
      frameDepth: 0.1,
      sill: false,
    });
  }
}

function faceGarden(out, level) {
  if (level === 0) return;
  for (const [i, [a, b]] of keepArcade.entries()) {
    const view = wallFace(XZ(b), XZ(a));
    const n = Math.max(1, Math.round(view.length / (i === 0 ? 11.1 : 5.7)));
    for (let k = 0; k < n; k++) {
      const u = (view.length * (k + 0.51)) / n,
        w = Math.min((0.82 * view.length) / n, i === 0 ? 7.7 : 4.0),
        y = grade(...a) - 0.44;
      opening(out, view, u, y, w, i === 0 ? 12.7 : 7.02, {
        head: 'round',
        d: 0.045,
        glassSlot: 'fired',
        glass: tint(red, 0.84),
        frameSlot: 'brick',
        frame: tint(rose, 1.0),
        frameWidth: level > 1 ? 0.23 : 0,
        frameDepth: 0.18,
        sill: false,
      });
      if (level > 1) {
        for (const side of [-1, 1])
          fbox(
            out,
            'brick',
            view,
            u + side * w * 0.51 - 0.28,
            u + side * w * 0.51 + 0.29,
            y,
            y + 2.6,
            0.04,
            0.56,
            tint(brick, 1.04),
          );
      }
    }
    if (level > 1) {
      const base = Math.min(grade(...a), grade(...b)) - 0.19;
      fbox(out, 'stone', view, 0, view.length, base, base + 0.64, -0.11, 0.19, tint(moss, 0.94));
      const y = i === 0 ? 14.15 : 9.59;
      fbox(out, 'fired', view, 0, view.length, y, y + 0.39, -0.07, 0.25, tint(pink, 1.01));
    }
  }
}

function eastRampart(out, level) {
  const deck = rampart.map((p) => grade(...p) + 2.28);
  for (let i = 0; i + 1 < rampart.length; i++) {
    const [a, b] = rampart.slice(i, i + 2),
      face = wallFace(XZ(a), XZ(b));
    const bottom = Math.min(grade(...a), grade(...b)) - 0.47;
    const [first, last] = deck.slice(i, i + 2),
      w = face.length;
    const c = tint(brick, 1 + 0.065 * tone(i, 14));
    quad4(
      out,
      'brick',
      face.P(0, bottom, 0.83),
      face.P(w, bottom, 0.83),
      face.P(w, last, 0.83),
      face.P(0, first, 0.83),
      c,
    );
    quad4(
      out,
      'brick',
      face.P(w, bottom, -1.14),
      face.P(0, bottom, -1.14),
      face.P(0, first, -1.14),
      face.P(w, last, -1.14),
      tint(c, 0.94),
    );
    quad4(
      out,
      'stone',
      ...judge([
        face.P(0, first, -1.16),
        face.P(w, last, -1.16),
        face.P(w, last, 0.84),
        face.P(0, first, 0.84),
      ]),
      tint(moss, 1.11),
    );
    if (i > 0) {
      guardCylinder(
        out,
        'stone',
        a,
        [1.15, 1.11],
        [
          [first - 0.21, 1],
          [first + 0.016, 1],
        ],
        level === 0 ? 4 : 7,
        tint(moss, 1.08),
        17 + i,
      );
    }
    if (level > 0) {
      const n = Math.max(2, Math.round(face.length / (level === 1 ? 4.2 : 2.8)));
      for (let k = 0; k < n; k++) {
        if (k % 4 === 2 && i > 1) continue;
        const f = (k + 0.38) / n,
          u = w * f,
          top = mix(first, last, f);
        fbox(
          out,
          'brick',
          face,
          u,
          u + 0.68,
          top + 0.14,
          top + 0.65,
          -0.49,
          0.68,
          tint(rose, 1.034 + 0.063 * tone(k, i)),
        );
      }
    }
  }
}

function build(out, level) {
  for (const [i, part] of parts.entries()) {
    const base = Math.min(...part.outline.map((p) => grade(...p))) - 0.47;
    if (part.hasGate) gateRange(out, part, base, level, i);
    else
      walls(out, part.outline, base, part.height, tint(rose, 0.965 + 0.067 * tone(i, 7)), level, i);
    roof(
      out,
      part.outline,
      part.height,
      part.roof,
      part.ridge,
      i === 2 || i === 5 ? 'slate' : 'tile',
      i === 2 || i === 5 ? slate : clay,
      level,
      i,
    );
  }
  castleTurrets(out, level);
  faceGarden(out, level);
  eastRampart(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -8, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -8 });
export const buildStreet = outward((out) => build(out, 2), { grade: -8 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -8 });
export const buildMaster = buildCloseup;
