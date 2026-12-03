import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.95 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  glass: {
    slot: 'window',
    name: 'idokopas-exterior-glazing',
    localRef: 'palette:#ffffff',
    roughness: 0.49,
  },
};
const C = {
  wall: rgb('beb2a1'),
  lightWall: rgb('c7bbab'),
  stone: rgb('d3c7ae'),
  cream: rgb('ddd2bc'),
  shadow: rgb('aaa28d'),
  base: rgb('615e59'),
  dark: rgb('494945'),
  joint: rgb('77736a'),
  glass: rgb('667375'),
  shade: rgb('515a59'),
  warmGlass: rgb('7c827b'),
  roof: rgb('77766a'),
  metal: rgb('736359'),
  lead: rgb('797d73'),
  flash: rgb('8d8678'),
};
const F = facade(site.frame.origin, site.frame.axis),
  P = F.P;
const { floor, base, eave } = site.elevation;
const xz = ([x, , z]) => [x, z];
const faces = (ring, isHole = false) => {
  const r = outwardRing(ring);
  if (isHole) r.reverse();
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};
function wall(out, slot, f, a, b, lo, hi, d, c) {
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
}
function column(out, f, u, d, lo, hi, r, level) {
  const rings =
    level === 0
      ? [
          [lo, r * 1.13],
          [hi, r * 0.95],
        ]
      : level === 1
        ? [
            [lo, r * 1.26],
            [lo + 0.24, r],
            [hi - 0.46, r * 0.88],
            [hi, r * 1.19],
          ]
        : [
            [lo, r * 1.29],
            [lo + 0.19, r * 1.29],
            [lo + 0.32, r * 1.13],
            [lo + 0.44, r],
            [hi - 0.53, r * 0.88],
            [hi - 0.38, r * 0.96],
            [hi - 0.19, r * 1.18],
            [hi, r * 1.27],
          ];
  lathe(
    out,
    'limestone',
    xz(f.P(u, 0, d)),
    rings.map(([h, r]) => [h, r, r]),
    [5, 8, 12, 20][level],
    C.stone,
  );
}
function sash(out, f, u, y, w, h, arc, level, inset = 0.026) {
  const a = u - w * 0.5,
    b = u + w * 0.5;
  if (!arc || level < 2) {
    wall(out, 'glass', f, a, b, y, y + h, inset, arc ? C.shade : C.glass);
  } else if (level === 2) {
    const spring = y + h - w * 0.5;
    wall(out, 'glass', f, a, b, y, spring, inset, C.shade);
    const arch = roundArch(w * 0.5, 6);
    for (let j = 1; j < arch.length; j++) {
      const [x, v] = arch[j - 1],
        [z, d] = arch[j];
      tri(
        out,
        'glass',
        f.P(u, spring, inset),
        f.P(u + z, spring + d, inset),
        f.P(u + x, spring + v, inset),
        C.shade,
      );
    }
  } else {
    opening(out, f, u, y, w, h, {
      head: 'round',
      d: inset,
      glassSlot: 'glass',
      glass: C.shade,
      frameSlot: 'limestone',
      frame: C.stone,
      frameDepth: inset + 0.105,
      frameWidth: 0.12,
      mullions: 1,
      transoms: 1,
      mullionColor: C.shadow,
    });
  }
  if (level >= 2) {
    wall(out, 'limestone', f, a - 0.17, b + 0.17, y - 0.139, y - 0.035, inset + 0.062, C.shadow);
    if (!arc) {
      wall(
        out,
        'limestone',
        f,
        a - 0.13,
        b + 0.13,
        y + h + 0.006,
        y + h + 0.135,
        inset + 0.057,
        C.stone,
      );
      if (level === 3) {
        for (const k of [a - 0.049, b - 0.049, u - 0.039])
          wall(out, 'limestone', f, k, k + 0.079, y, y + h, inset + 0.043, C.stone);
        wall(out, 'limestone', f, a, b, y + h * 0.63, y + h * 0.63 + 0.071, inset + 0.045, C.stone);
      }
    }
  }
}

function terrace(out, level) {
  for (const [outline, ...holes] of site.terraces) {
    extrude(out, 'foundation', outline, base, floor - 0.022, C.base, {
      holes,
      topSlot: 'limestone',
      topColor: C.shadow,
    });
  }
  if (level === 0) return;
  for (const [outline] of site.terraces)
    for (const f of faces(outline)) {
      const L = f.length;
      if (L < 2.75) continue;
      const p = xz(f.P(L * 0.5, 0));
      const u = p[0] * F.along[0] + p[1] * F.along[1],
        v = p[0] * F.normal[0] + p[1] * F.normal[1];
      if (Math.abs(u - 0.55) < 4.75 && v > 34.8 && v < 38.4) continue;
      wall(out, 'limestone', f, 0.02, L - 0.02, floor - 0.23, floor + 0.074, 0.047, C.stone);
      if (level >= 2) {
        for (const h of [0.16, 0.84, 1.52, 2.2, 2.87])
          wall(out, 'foundation', f, 0, L, h, h + 0.049, 0.015, C.joint);
        if (L > 7.5 && f.normal[1] > 0.4 && L < 22) {
          sash(out, f, L * 0.5, 0.14, 2.1, 2.53, true, level, 0.02);
        }
      }
      if (f.normal[1] < 0.33 || L > 41) continue;
      const N = Math.max(2, Math.ceil(L / [0, 3.59, 1.67, 0.76][level]));
      fbox(out, 'limestone', f, 0, L, floor + 0.79, floor + 0.957, -0.088, 0.142, C.cream);
      if (level === 3)
        fbox(out, 'limestone', f, 0, L, floor + 0.05, floor + 0.2, -0.067, 0.118, C.shadow);
      for (let j = 0; j <= N; j++) {
        const u = (L * j) / N,
          w = level === 1 ? 0.13 : 0.088;
        if (level === 3) {
          fbox(
            out,
            'limestone',
            f,
            u - w,
            u + w,
            floor + 0.13,
            floor + 0.84,
            -0.057,
            0.101,
            C.stone,
          );
        } else wall(out, 'limestone', f, u - w, u + w, floor + 0.075, floor + 0.83, 0.067, C.stone);
      }
    }
}

function hall(out, level) {
  const [outline, ...holes] = site.upper;
  extrude(out, 'wall', outline, floor, eave, C.wall, { holes, topSlot: 'roof', topColor: C.roof });
  for (const [r, hole] of [[outline, false], ...holes.map((r) => [r, true])]) {
    for (const f of faces(r, hole)) {
      const L = f.length;
      if (L < 2.2) continue;
      if (level === 0) {
        if (L > 5.6)
          wall(out, 'limestone', f, 0.026, L - 0.026, eave - 0.237, eave + 0.063, 0.039, C.cream);
        continue;
      }
      wall(out, 'limestone', f, 0.015, L - 0.015, eave - 0.317, eave + 0.071, 0.138, C.cream);
      if (level >= 2) wall(out, 'limestone', f, 0.017, L - 0.017, 6.93, 7.227, 0.094, C.stone);
      if (L < 3.9) continue;
      const n = Math.max(1, Math.round(L / (level === 1 ? 5.62 : 4.29)));
      for (let j = 0; j < n; j++) {
        const u = (L * (j + 0.5)) / n,
          w = Math.min(1.69, (L / n) * 0.52);
        sash(out, f, u, floor + 0.82, w, 2.96, true, level);
        sash(out, f, u, 7.66, w * 0.87, 2.49, false, level);
        if (level >= 2 && !hole) {
          const x = (L * j) / n + 0.27,
            c = 0.32;
          wall(
            out,
            'limestone',
            f,
            x - c * 0.5,
            x + c * 0.5,
            floor + 0.36,
            eave - 0.39,
            0.068,
            C.stone,
          );
          if (level === 3)
            wall(out, 'limestone', f, x - 0.26, x + 0.26, eave - 0.67, eave - 0.38, 0.095, C.cream);
        }
      }
    }
  }
  const perimeter = site.upper.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]]));
  const onEdge = ([x, z], [[a, b], [c, d]]) => {
    const dx = c - a,
      dz = d - b,
      L = Math.hypot(dx, dz);
    const t = ((x - a) * dx + (z - b) * dz) / L;
    return t >= -0.009 && t <= L + 0.009 && Math.abs(((x - a) * dz - (z - b) * dx) / L) < 0.009;
  };
  for (const p of site.panels) {
    const rings = p.loops.map((r) => r.map((p) => p.slice(0, 2)));
    const heights = new Map(p.loops.flat().map(([x, z, h]) => [x + ',' + z, h]));
    const y = ([x, z]) => heights.get(x + ',' + z);
    const color = [C.roof, C.metal, C.lead, C.roof][p.side];
    if (
      !out.addCap(
        'roof',
        'palette:#ffffff',
        rings[0],
        rings.slice(1),
        y,
        [0, 1, 0],
        (p) => p,
        color,
      )
    )
      throw new Error('Could not triangulate hipped roof panel');
    for (const [index, ring] of rings.entries()) {
      const r = outwardRing(ring);
      if (index > 0) r.reverse();
      for (const [i, p] of r.entries()) {
        const q = r[(i + 1) % r.length];
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.013) continue;
        if (
          Math.max(y(p), y(q)) > eave + 0.05 &&
          perimeter.some((edge) => onEdge(p, edge) && onEdge(q, edge))
        ) {
          quad4(
            out,
            'wall',
            [p[0], eave, p[1]],
            [q[0], eave, q[1]],
            [q[0], y(q), q[1]],
            [p[0], y(p), p[1]],
            C.lightWall,
          );
          continue;
        }
        if (level !== 3) continue;
        if (Math.abs(y(p) - y(q)) < 0.47 || Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.5) continue;
        beam(
          out,
          'roof',
          [p[0], y(p) + 0.018, p[1]],
          [q[0], y(q) + 0.018, q[1]],
          0.04,
          0.034,
          C.flash,
        );
      }
    }
  }
}

function portico(out, level) {
  const center = 0.55,
    left = center - 7.46,
    right = center + 7.46;
  const near = 26.1,
    edge = 35.25,
    ceiling = eave - 0.82;
  for (const u of [-5.91, -1.93, 2.07, 6.06]) {
    column(out, F, u, 33.78, floor + 0.05, ceiling, 0.46, level);
    if (level >= 1)
      fbox(
        out,
        'limestone',
        F,
        u - 0.57,
        u + 0.57,
        floor - 0.019,
        floor + 0.11,
        33.19,
        34.34,
        C.stone,
      );
  }
  fbox(out, 'limestone', F, left, right, ceiling - 0.052, eave + 0.027, near, edge, C.stone, {
    bottom: true,
  });
  fbox(
    out,
    'limestone',
    F,
    left - 0.25,
    right + 0.25,
    eave - 0.237,
    eave + 0.312,
    near - 0.24,
    edge + 0.25,
    C.cream,
  );
  fbox(
    out,
    'roof',
    F,
    left + 0.15,
    right - 0.15,
    eave + 0.31,
    eave + 0.54,
    near + 0.19,
    edge - 0.15,
    C.roof,
  );
  const y = -1.47,
    treads = [2, 4, 8, 12][level];
  for (let i = 0; i < treads; i++) {
    const a = (i + 1) / treads,
      z = edge + 5.1 * (1 - i / treads);
    fbox(
      out,
      'foundation',
      F,
      center - 4.63,
      center + 4.63,
      y - 0.61,
      y + a * (floor - y),
      edge - 0.24,
      z,
      C.base,
    );
  }
  if (level >= 1) {
    for (const s of [-1, 1]) {
      const u = center + s * 4.92;
      quad4(
        out,
        'limestone',
        P(u - 0.1, floor + 0.38, edge),
        P(u + 0.1, floor + 0.38, edge),
        P(u + 0.1, y + 0.38, edge + 5.03),
        P(u - 0.1, y + 0.38, edge + 5.03),
        C.stone,
      );
      if (level >= 2) {
        beam(
          out,
          'limestone',
          P(u, floor + 0.55, edge),
          P(u, y + 0.55, edge + 5.03),
          0.094,
          0.132,
          C.cream,
        );
        for (const t of [0.02, 0.34, 0.69, 0.98]) {
          const a = floor + (y - floor) * t,
            z = edge + 5.03 * t;
          fbox(
            out,
            'limestone',
            F,
            u - 0.131,
            u + 0.131,
            a - 0.23,
            a + 0.59,
            z - 0.137,
            z + 0.137,
            C.stone,
          );
        }
      }
    }
  }
}

function courtShade(out, level) {
  if (level < 2) return;
  const a = -3.48,
    b = 5.03,
    v = -16.13;
  for (const u of [a, a + 2.8, b - 2.2, b]) column(out, F, u, v, floor + 0.015, 7.49, 0.19, level);
  fbox(out, 'limestone', F, a - 0.34, b + 0.34, 7.42, 7.81, v - 0.42, v + 0.58, C.stone, {
    bottom: true,
  });
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  terrace(out, level);
  hall(out, level);
  portico(out, level);
  courtShade(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
