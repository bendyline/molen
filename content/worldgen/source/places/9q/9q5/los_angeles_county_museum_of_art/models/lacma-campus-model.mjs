import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.91 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glazing: {
    slot: 'window',
    name: 'lacma-glass-and-lanterns',
    localRef: 'palette:#ffffff',
    roughness: 0.45,
    metallic: 0.16,
  },
};
const C = {
  cement: rgb('b4b2a8'),
  cream: rgb('c6c4b8'),
  fascia: rgb('c3c1b7'),
  under: rgb('999a91'),
  dark: rgb('727d7d'),
  slate: rgb('667778'),
  teal: rgb('75898b'),
  mist: rgb('8fa2a4'),
  recess: rgb('697879'),
  light: rgb('dae0d4'),
  iron: rgb('b0b6b1'),
  frame: rgb('777e78'),
  red: rgb('b65f55'),
  scarlet: rgb('a74746'),
  travertine: rgb('cabfa8'),
  rib: rgb('acaa99'),
  slateRoof: rgb('acaeaa'),
  shadeRoof: rgb('bcbeb4'),
  green: rgb('9aa59a'),
  stucco: rgb('c0c5ac'),
  warm: rgb('dcdbc8'),
  wood: rgb('b99686'),
};
const ref = 'palette:#ffffff';
const xyz = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const mix = (a, b, t) => a + (b - a) * t;
const cap = (out, s, a, cut, h, n, c) => {
  if (!out.addCap(s, ref, a, cut, h, n, (p) => p, c))
    throw Error('LACMA cap could not be triangulated');
};
const faces = (r) => {
  const z = outwardRing(r);
  return z.map((a, i) => wallFace(a, z[(i + 1) % z.length]));
};
const wall = (out, slot, f, u, v, lo, hi, depth, tint) =>
  quad4(
    out,
    slot,
    f.P(u, lo, depth),
    f.P(v, lo, depth),
    f.P(v, hi, depth),
    f.P(u, hi, depth),
    tint,
  );

function glassWall(out, ring, floor, top, level, { neutral = false, mullions = 2.71 } = {}) {
  if (level === 0) {
    extrude(out, 'glazing', ring, floor, top, neutral ? C.mist : C.slate, { top: false });
    return;
  }
  for (const [k, f] of faces(ring).entries()) {
    const n = Math.max(1, Math.round(f.length / mullions)),
      q = f.length / n;
    for (let i = 0; i < n; i++) {
      const a = i * q,
        b = (i + 1) * q,
        t = (i + k * 2) % 5;
      const tint = neutral
        ? t === 0
          ? C.stucco
          : C.warm
        : t === 0
          ? C.mist
          : t === 3
            ? C.dark
            : C.teal;
      wall(out, 'glazing', f, a, b, floor, top, 0, tint);
      if (level >= 2) {
        const w = neutral ? 0.04 : 0.046;
        wall(
          out,
          'steel',
          f,
          a - w,
          a + w,
          floor - 0.03,
          top + 0.023,
          0.04,
          neutral ? C.frame : C.recess,
        );
        if (level === 3 && q > 0.65 && !neutral) {
          const v = floor + 0.135,
            h = top - 0.14;
          for (let j = 1; j <= 3; j++) {
            const x = a + (j * q) / 4;
            wall(out, 'glazing', f, x - 0.013, x + 0.014, v, h, 0.015, t === 3 ? C.teal : C.mist);
          }
        }
      }
    }
    if (level >= 2) {
      wall(out, 'steel', f, 0, f.length, floor - 0.062, floor + 0.034, 0.054, C.frame);
      wall(out, 'steel', f, 0, f.length, top - 0.051, top + 0.024, 0.054, C.frame);
    }
  }
}

function exteriorStair(out, { from, to, width }, level, red = false) {
  const d = [to[0] - from[0], to[2] - from[2]],
    L = Math.hypot(...d);
  const f = facade([from[0], from[2]], d);
  const p = (u, o, v) => f.P(u, mix(from[1], to[1], u / L) + o, v);
  const w = width * 0.5,
    tint = red ? C.red : C.fascia;
  quad4(
    out,
    red ? 'steel' : 'concrete',
    p(0, 0, w),
    p(L, 0, w),
    p(L, 0, -w),
    p(0, 0, -w),
    red ? C.rib : C.cream,
  );
  quad4(
    out,
    red ? 'steel' : 'concrete',
    p(0, -0.32, w),
    p(L, -0.32, w),
    p(L, 0, w),
    p(0, 0, w),
    tint,
  );
  quad4(
    out,
    red ? 'steel' : 'concrete',
    p(L, -0.32, -w),
    p(0, -0.32, -w),
    p(0, 0, -w),
    p(L, 0, -w),
    tint,
  );
  if (level === 0) return;
  const n = level === 1 ? 6 : Math.ceil(L / (level === 2 ? 1.98 : 1.12));
  const c = red ? C.scarlet : C.frame;
  for (const s of [-1, 1]) {
    const v = s * (w - 0.07);
    beam(out, 'steel', p(0.013, 1.07, v), p(L - 0.013, 1.07, v), 0.056, 0.064, c);
    for (let i = 0; i <= n; i++) {
      const u = (L * (i + 0.5)) / (n + 1),
        y = p(u, 0, v)[1];
      if (level === 1) {
        wall(out, 'steel', f, u - 0.035, u + 0.035, y, y + 1.07, v, c);
      } else {
        fbox(out, 'steel', f, u - 0.031, u + 0.031, y - 0.045, y + 1.07, v - 0.034, v + 0.034, c);
      }
    }
  }
  if (level >= 3) {
    const n = Math.ceil(L / 0.33);
    for (let i = 1; i < n; i++) {
      const u = (L * i) / n;
      quad4(
        out,
        'steel',
        p(u - 0.017, 0.016, w - 0.13),
        p(u + 0.017, 0.016, w - 0.13),
        p(u + 0.017, 0.016, -w + 0.13),
        p(u - 0.017, 0.016, -w + 0.13),
        C.frame,
      );
    }
  }
}

function gallery(out, level) {
  const { deck: d, outline } = site,
    hull = level <= 1 ? d.farOutline : outline;
  const upper = level <= 1 ? d.farUpper : d.upper;
  for (const { ring, toe, grade } of d.support) {
    extrude(out, 'concrete', ring, toe, d.slab + 0.042, C.cement, { top: false });
    if (level <= 1) continue;
    for (const [i, f] of faces(ring).entries()) {
      const L = f.length;
      if (L < 5.1) continue;
      if (i % 3 === 0) {
        const mid = L * 0.52,
          w = Math.min(1.69, L * 0.22);
        wall(out, 'glazing', f, mid - w, mid + w, grade + 0.22, grade + 4.02, 0.031, C.recess);
        if (level === 3) {
          wall(
            out,
            'steel',
            f,
            mid - 0.044,
            mid + 0.044,
            grade + 0.22,
            grade + 4.01,
            0.07,
            C.frame,
          );
          wall(out, 'steel', f, mid - w, mid + w, grade + 3.98, grade + 4.06, 0.07, C.frame);
        }
      }
      if (level === 3) {
        const n = Math.ceil(L / 3.68);
        for (let j = 1; j < n; j++) {
          const u = (j * L) / n;
          wall(
            out,
            'concrete',
            f,
            u - 0.018,
            u + 0.018,
            grade + 0.02,
            d.slab - 0.15,
            0.018,
            C.under,
          );
        }
      }
    }
  }
  extrude(out, 'concrete', hull, d.slab, d.floor, C.fascia, {
    top: false,
    bottom: true,
    bottomSlot: 'concrete',
    bottomColor: C.under,
  });
  if (level >= 2) cap(out, 'concrete', hull, [upper], () => d.floor, [0, 1, 0], C.fascia);
  glassWall(out, upper, d.floor, d.glassTop, level, { mullions: level === 1 ? 7 : 2.71 });
  extrude(out, 'concrete', hull, d.glassTop, d.roofTop, C.fascia, {
    topSlot: 'roof',
    topColor: C.cement,
    bottom: level >= 2,
    bottomColor: C.under,
  });
  for (const stair of site.stairs.slice(1)) exteriorStair(out, stair, level);
}

function sawtooth(out, building, level) {
  const { roof: r } = building;
  const h = Math.min(...r.panels.flatMap((p) => p.loops.flat().map((a) => a[2])));
  if (level === 0) {
    const average = h + 1.32;
    cap(out, 'roof', building.ring, [], () => average, [0, 1, 0], C.shadeRoof);
    extrude(out, 'stone', building.ring, h - 0.11, average, C.travertine, { top: false });
    return;
  }
  for (const [i, panel] of r.panels.entries()) {
    const loops = panel.loops.map((r) => r.map((p) => p.slice(0, 2)));
    const z = new Map(panel.loops.flat().map(([x, z, h]) => [[x, z].join(','), h]));
    const Y = (p) => z.get(p.join(','));
    cap(
      out,
      panel.tint ? 'glazing' : 'roof',
      loops[0],
      loops.slice(1),
      Y,
      [0, 1, 0],
      panel.tint ? C.mist : i % 4 ? C.shadeRoof : C.slateRoof,
    );
    for (const a of loops) {
      const loop = outwardRing(a);
      for (const [i, p] of loop.entries()) {
        const q = loop[(i + 1) % loop.length];
        if (Math.abs(Y(p) - Y(q)) < 0.009) continue;
        if (Y(q) > h + 0.003) tri(out, 'stone', xyz(p, h), xyz(q, h), xyz(q, Y(q)), C.travertine);
        if (Y(p) > h + 0.003)
          tri(out, 'stone', xyz(p, h), xyz(q, Math.max(h, Y(q))), xyz(p, Y(p)), C.travertine);
      }
    }
  }
}

function pianoWalls(out, b, eave, level, resnick) {
  extrude(out, 'stone', b.ring, b.grade - 2.34, eave, C.travertine, { top: false });
  if (level === 0) return;
  for (const [i, f] of faces(b.ring).entries()) {
    const L = f.length;
    if (L < 2.52) continue;
    fbox(out, 'stone', f, -0.016, L + 0.016, eave - 0.351, eave + 0.071, -0.074, 0.171, C.rib);
    const k = Math.max(1, Math.floor(L / (resnick ? 5.47 : 4.88)));
    for (let j = 0; j < k; j++) {
      const u = (L * (j + 0.5)) / k;
      if (level >= 2)
        wall(out, 'stone', f, u - 0.035, u + 0.035, b.grade + 0.108, eave - 0.15, 0.019, C.rib);
      if (resnick && i % 2 === 0 && j > k * 0.27 && j < k * 0.64) {
        wall(
          out,
          'glazing',
          f,
          u - (L / k) * 0.46,
          u + (L / k) * 0.46,
          b.grade + 0.41,
          b.grade + 5.17,
          0.039,
          C.dark,
        );
        if (level >= 2)
          wall(
            out,
            'steel',
            f,
            u - 0.059,
            u + 0.059,
            b.grade + 0.39,
            b.grade + 5.27,
            0.071,
            C.frame,
          );
      } else if (!resnick && j % 3 === 1 && L > 9.5) {
        const h = b.grade + (i % 3 === 0 ? 6.3 : 0.21);
        fbox(out, 'glazing', f, u - 0.48, u + 0.48, h, h + 4.81, -0.02, 0.039, C.recess);
      }
    }
  }
}

function piano(out, level) {
  const b = site.broad,
    s = site.resnick;
  pianoWalls(out, b, b.grade + 23.4, level, false);
  pianoWalls(out, s, s.grade + 10.09, level, true);
  sawtooth(out, b, level);
  sawtooth(out, s, level);
  extrude(out, 'roof', b.entry, b.entryTop - 0.28, b.entryTop, C.shadeRoof, { bottom: true });
  extrude(out, 'roof', b.canopy, b.canopyTop - 0.28, b.canopyTop, C.shadeRoof, { bottom: true });
  if (level === 0) return exteriorStair(out, site.stairs[0], level, true);
  const sAxis = facade(s.roof.origin, s.roof.axis),
    p = sAxis.P;
  const [a, b1, c, d] = s.roof.B,
    eave = s.grade + 10.09,
    crest = s.grade + 13.8;
  // The repeated external rafters define the two long sides of Resnick.
  const n = level === 1 ? 8 : 15;
  for (const x of [a, b1]) {
    const side = x === a ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const q = c + ((d - c) * (i + 0.19)) / n;
      beam(
        out,
        'roof',
        p(x, eave + 0.21, q),
        p(x + side * 2.12, crest, q + 1.9),
        0.17,
        0.22,
        C.shadeRoof,
      );
    }
    for (let i = 0; i < 3; i++) {
      const q = mix(c + 8.7, d - 10.6, i / 2),
        l = p(x + side * 0.3, 1.4, q),
        r = p(x + side * 1.27, 5.43, q);
      beam(out, 'steel', l, p(x + side * 0.75, 4.27, q), 0.91, 0.58, C.scarlet);
      beam(out, 'steel', p(x + side * 0.72, 4.22, q), r, 0.96, 0.61, C.red);
    }
  }
  exteriorStair(out, site.stairs[0], level, true);
  const broadAxis = facade(b.roof.origin, b.roof.axis),
    P = broadAxis.P;
  const [u, v, w] = b.roof.B,
    lower = b.grade;
  const y = b.canopyTop - 0.45;
  for (let i = 0; i < (level >= 2 ? 7 : 4); i++) {
    const x = mix(u + 3, v - 2.1, i / (level >= 2 ? 6 : 3));
    beam(out, 'steel', P(x, y, w + 0.15), P(x, y - 1.03, w - 14.75), 0.145, 0.292, C.scarlet);
    if (level >= 2)
      beam(out, 'steel', P(x, y - 0.84, w - 14.61), P(x, y - 5.1, w + 0.27), 0.1, 0.14, C.red);
  }
  const start = site.stairs[0],
    run = wallFace(xz(start.from), xz(start.to));
  for (const t of [0.36, 0.76]) {
    const p = run.P(run.length * t, 0, 0),
      h = mix(start.from[1], start.to[1], t);
    lathe(
      out,
      'steel',
      xz(p),
      [
        [lower - 1, 0.13, 0.13],
        [h - 0.15, 0.125, 0.125],
      ],
      level >= 2 ? 6 : 4,
      C.scarlet,
    );
  }
  for (const f of faces(b.entry)
    .filter((f) => f.length > 6.4)
    .slice(0, 4)) {
    for (let j = 1; j <= 3; j++) {
      const x = (f.length * j) / 4;
      lathe(
        out,
        'steel',
        xz(f.P(x, 0, -0.24)),
        [
          [lower - 0.8, 0.13, 0.13],
          [b.entryTop - 0.26, 0.13, 0.13],
        ],
        6,
        C.scarlet,
      );
    }
  }
}

function japanese(out, level) {
  const j = site.japanese;
  for (const lobe of j.panels) {
    const ring = level <= 1 ? lobe.far : lobe.ring,
      y = lobe.eave,
      g = j.grade;
    extrude(out, 'concrete', ring, g - 2.44, g + 2.68, C.green, { top: false });
    glassWall(out, ring, g + 2.65, y - 0.38, level, { neutral: true, mullions: 2.33 });
    extrude(out, 'roof', ring, y - 0.39, y, C.green, {
      topSlot: 'roof',
      topColor: C.stucco,
      bottom: level >= 2,
    });
    const f = facade(lobe.center, j.axis),
      p = f.P;
    const r = lobe.ridge[0],
      q = lobe.ridge[1],
      L = Math.hypot(q[0] - r[0], q[1] - r[1]);
    const At = (t, h) => xyz([mix(r[0], q[0], t), mix(r[1], q[1], t)], h);
    const turns = level === 0 ? [0, 0.5, 1] : [0, 0.19, 0.38, 0.6, 0.82, 1];
    for (const dv of level === 0 ? [0] : [-2.75, 2.75]) {
      const shift = (u, h) => {
        const p = At(u, h);
        return [p[0] + f.normal[0] * dv, p[1], p[2] + f.normal[1] * dv];
      };
      for (const [i, t] of turns.slice(0, -1).entries()) {
        const n = turns[i + 1],
          b = (t) => y + 1.18 + Math.pow(Math.abs(2 * t - 1), 2.55) * 3.38;
        beam(out, 'concrete', shift(t, b(t)), shift(n, b(n)), 0.348, 0.422, C.stucco);
        if (level >= 2) {
          const m = (t + n) * 0.5;
          beam(out, 'steel', shift(m, y - 0.38), shift(m, b(m)), 0.037, 0.037, C.frame);
        }
      }
      for (const t of [0.112, 0.887]) {
        const m = shift(t, y + 0.12),
          b = shift(t, y + 3.11);
        beam(out, 'concrete', m, b, 0.58, 0.57, C.stucco);
      }
    }
    if (level >= 1) {
      const k = lobe.lobe === 0 ? -1 : 1;
      for (const t of [0.07, 0.92]) {
        const a = At(t, y + 3.58);
        beam(
          out,
          'concrete',
          a,
          p(k * L * (t > 0.5 ? 0.75 : 0.62), y + 5.28, (t < 0.5 ? 1 : -1) * 4.48),
          0.23,
          0.225,
          C.stucco,
        );
      }
    }
  }
  const [x, z] = j.stair,
    y = j.grade;
  const center = [x, z],
    sides = [7, 10, 13, 17][level];
  lathe(
    out,
    'stone',
    center,
    [
      [y - 1.13, 2.21, 2.01],
      [y + 4.1, 1.77, 1.73],
      [y + 11.67, 1.66, 1.62],
      [y + 13.29, 1.55, 1.63],
    ],
    sides,
    C.travertine,
  );
  if (level === 0) return;
  const n = [0, 9, 17, 27][level];
  const point = (t, r, h) => {
    const a = 0.35 + t * Math.PI * 1.69;
    return [x + r * Math.cos(a), y + 0.22 + t * 8.21 + h, z + r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    quad4(
      out,
      'concrete',
      point(a, 1.61, 0),
      point(b, 1.61, 0),
      point(b, 3.04, 0),
      point(a, 3.04, 0),
      C.green,
    );
    quad4(
      out,
      'concrete',
      point(b, 3.05, 0),
      point(a, 3.05, 0),
      point(a, 3.05, 0.99),
      point(b, 3.05, 0.99),
      C.stucco,
    );
  }
}

function urbanLight(out, level) {
  const f = site.lampField;
  cap(out, 'foundation', f.ring, [], () => f.grade + 0.031, [0, 1, 0], C.cement);
  if (level === 0) return;
  for (const [i, row] of f.rows.entries()) {
    for (const [j, { point: p, height: h, grade: g, type }] of row.points.entries()) {
      const y = Math.max(g, f.grade),
        w = type % 4 === 2 ? 0.126 : 0.109,
        s = level === 3 ? 8 : 4;
      const color = type % 3 === 0 ? C.iron : C.slateRoof;
      if (level === 1) {
        if (i % 2 || j % 2) continue;
        for (const axis of [
          [1, 0],
          [0, 1],
        ]) {
          const pole = facade(p, axis);
          wall(out, 'steel', pole, -w * 0.62, w * 0.62, y, y + h - 0.23, 0, color);
          wall(out, 'glazing', pole, -w * 1.6, w * 1.6, y + h - 0.28, y + h + 0.025, 0, C.light);
        }
        continue;
      }
      const levels =
        level === 3
          ? [
              [0, 1.24],
              [0.19, 1.24],
              [0.27, 0.88],
              [0.64, 0.72],
              [0.75, 0.66],
              [h * 0.7, 0.53],
              [h - 0.32, 0.39],
            ]
          : [
              [0, 1.12],
              [0.31, 0.81],
              [h - 0.29, 0.48],
            ];
      const map = (r) => r.map(([e, k]) => [y + e, k * w, k * w]);
      lathe(out, 'steel', p, map(levels), s, color);
      const globe = (location, g, x) => {
        const steps =
          level === 3
            ? [
                [h - 0.38, 0.72],
                [h - 0.34, 1.27],
                [h - 0.25, 1.65],
                [h - 0.075, 1.45],
                [h + 0.046, 0.68],
              ]
            : [
                [h - 0.33, 0.96],
                [h - 0.15, 1.42],
                [h + 0.025, 0.73],
              ];
        lathe(
          out,
          'glazing',
          location,
          steps.map(([a, k]) => [g + a, k * x, k * x]),
          s,
          C.light,
        );
      };
      if (level === 3 && type % 4 === 0) {
        const axis = f.axis,
          a = [p[0] - 0.354 * axis[0], p[1] - 0.354 * axis[1]],
          b = [p[0] + 0.354 * axis[0], p[1] + 0.354 * axis[1]];
        beam(out, 'steel', xyz(a, y + h - 0.47), xyz(b, y + h - 0.47), 0.051, 0.054, color);
        globe(a, y, w);
        globe(b, y, w);
      } else globe(p, y, w);
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  gallery(out, level);
  piano(out, level);
  japanese(out, level);
  urbanLight(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
