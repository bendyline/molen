import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

// Metric exterior from the exact mapped owner with heights estimated from current photographs.
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.18 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.67, metallic: 0.28 },
  shed: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.88, metallic: 0.12 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.15 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.36 },
};
const C = {
  plaster: rgb('eceae4'),
  trim: rgb('f0eee6'),
  plinth: rgb('b5a58f'),
  roof: rgb('7c848a'),
  dome: rgb('c9cdd1'),
  seam: rgb('a2a8ab'),
  shed: rgb('969b9f'),
  iron: rgb('5c6060'),
  wood: rgb('66503a'),
  glass: rgb('303b42'),
};
const wing = { x0: -9.75, x1: 12.26, z0: -3.865, z1: 2.9, top: 5.24 };
const domeCenter = [-12.48, -0.58];
const doorX = 2.06;

const polar = ([x, z], r, a, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
const band = (out, F, y, h, inset = 0.16, slot = 'plaster') =>
  fbox(out, slot, F, 0, F.length, y, y + h, -0.035, inset, slot === 'plaster' ? C.trim : C[slot]);

function orientFace(out, slot, corners, direction, color) {
  const n = normalFor(...corners.slice(0, 3));
  const p =
    n.reduce((sum, v, i) => sum + v * direction[i], 0) >= 0 ? corners : [...corners].reverse();
  if (p.length === 3) tri(out, slot, ...p, color);
  else quad4(out, slot, ...p, color);
}
const outward = (F) => [F.normal[0], 0, F.normal[1]];
const archPoly = ({ u, y, w, h }, steps) => {
  const half = w / 2,
    spring = y + h - half;
  return [
    [u - half, y],
    [u + half, y],
    ...roundArch(half, steps)
      .reverse()
      .map(([dx, dy]) => [u + dx, spring + dy]),
  ];
};

function openingFace(out, F, hole, level) {
  const { u, y, w, h, door = false } = hole;
  const d = 0.15,
    spring = y + h - w / 2,
    steps = level === 1 ? 6 : level === 2 ? 9 : 13;
  const inner = archPoly(hole, steps);
  const slot = door ? 'wood' : 'glass';
  fan(
    out,
    slot,
    inner.map(([x, z]) => F.P(x, z, -d)),
    C[slot],
  );
  for (let i = 0; i < inner.length; i++) {
    const a = inner[i],
      b = inner[(i + 1) % inner.length],
      middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const center = F.P(u, y + h * 0.4, -d),
      from = F.P(...middle, -d);
    orientFace(
      out,
      'plaster',
      [F.P(...a, 0), F.P(...b, 0), F.P(...b, -d), F.P(...a, -d)],
      center.map((v, j) => v - from[j]),
      C.trim,
    );
  }
  const molding = archPoly({ u, y: y - 0.1, w: w + 0.23, h: h + 0.28 }, steps);
  for (let i = 1; i + 1 < inner.length; i++) {
    const q = inner[i + 1],
      a = inner[i],
      b = molding[i],
      c = molding[i + 1];
    orientFace(
      out,
      'plaster',
      [F.P(...a, 0.13), F.P(...q, 0.13), F.P(...c, 0.12), F.P(...b, 0.12)],
      outward(F),
      C.trim,
    );
  }
  for (const s of [-1, 1]) {
    const center = u + s * (w * 0.5 + 0.08);
    fbox(out, 'plaster', F, center - 0.085, center + 0.085, y - 0.1, spring, 0, 0.153, C.trim);
    if (level >= 2 && !door) {
      const pilaster = u + s * (w * 0.5 + 0.286);
      fbox(
        out,
        'plaster',
        F,
        pilaster - 0.08,
        pilaster + 0.08,
        y - 0.49,
        spring + 0.47,
        -0.02,
        0.092,
        C.trim,
      );
      fbox(
        out,
        'plaster',
        F,
        pilaster - 0.13,
        pilaster + 0.13,
        spring + 0.38,
        spring + 0.46,
        -0.02,
        0.152,
        C.trim,
      );
    }
  }
  if (!door) {
    fbox(out, 'plaster', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.13, y, -0.12, 0.26, C.trim);
    fbox(out, 'iron', F, u - 0.023, u + 0.023, y + 0.025, y + h - 0.05, -0.081, -0.042, C.iron);
    if (level >= 2) {
      for (const p of [0.28, 0.55])
        fbox(
          out,
          'iron',
          F,
          u - w * 0.46,
          u + w * 0.46,
          y + h * p - 0.017,
          y + h * p + 0.017,
          -0.06,
          0.01,
          C.iron,
        );
      if (level === 3)
        for (const side of [-1, 1]) {
          const x = u + side * w * 0.24;
          for (const yy of [y + 0.4, y + 1.08]) {
            const ring = Array.from({ length: 10 }, (_, j) =>
              F.P(
                x + 0.148 * Math.cos((j * Math.PI) / 5),
                yy + 0.229 * Math.sin((j * Math.PI) / 5),
                0.013,
              ),
            );
            for (let j = 0; j < ring.length; j++)
              beam(out, 'iron', ring[j], ring[(j + 1) % ring.length], 0.018, 0.016, C.iron);
          }
        }
    }
  } else {
    fbox(out, 'wood', F, u - 0.026, u + 0.026, y + 0.04, spring + 0.19, -0.15, -0.077, C.wood);
    if (level >= 2)
      for (const s of [-1, 1]) {
        for (const base of [y + 0.31, y + 1.2]) {
          const x = u + s * w * 0.23;
          fbox(
            out,
            'wood',
            F,
            x - w * 0.14,
            x + w * 0.14,
            base,
            base + 0.53,
            -0.149,
            -0.105,
            rgb('827057'),
          );
        }
        fbox(
          out,
          'iron',
          F,
          u + s * 0.066 - 0.034,
          u + s * 0.066 + 0.034,
          y + 1.01,
          y + 1.045,
          -0.113,
          -0.028,
          C.iron,
        );
      }
  }
}

function wallWithOpenings(out, F, holes, level) {
  const wall = [
    [0, 0.4],
    [F.length, 0.4],
    [F.length, wing.top],
    [0, wing.top],
  ];
  const cuts = level ? holes.map((h) => archPoly(h, level === 1 ? 6 : level === 2 ? 9 : 13)) : [];
  const all = [...wall, ...cuts.flat()],
    starts = [];
  for (let j = 0, k = 4; j < cuts.length; j++) {
    starts.push(k);
    k += cuts[j].length;
  }
  const ids = earcut(all.flat(), starts, 2);
  for (let i = 0; i < ids.length; i += 3)
    orientFace(
      out,
      'plaster',
      ids.slice(i, i + 3).map((k) => F.P(...all[k])),
      outward(F),
      C.plaster,
    );
  for (const h of holes) {
    if (level) openingFace(out, F, h, level);
    else
      opening(out, F, h.u, h.y, h.w, h.h, {
        head: 'round',
        frameWidth: 0,
        glassSlot: h.door ? 'wood' : 'glass',
        glass: h.door ? C.wood : C.glass,
        sill: false,
      });
  }
}

function mainWing(out, level) {
  const { x0, x1, z0, z1, top } = wing;
  const front = wallFace([x0, z1], [x1, z1]),
    rear = wallFace([x1, z0], [x0, z0]);
  for (const F of [front, rear]) {
    band(out, F, -0.66, 1.04, 0.05, 'plinth');
    band(out, F, 0.38, 0.19, 0.07);
    band(out, F, 4.8, 0.1, 0.11);
    band(out, F, 5.14, 0.22, 0.17);
    if (level >= 1) {
      band(out, F, 4.57, 0.12, 0.06);
      band(out, F, 4.88, 0.12, 0.23);
    }
    if (level >= 2)
      for (let u = 0.28; u < F.length - 0.15; u += 0.73)
        fbox(out, 'plaster', F, u - 0.087, u + 0.087, 4.98, 5.125, 0.13, 0.22, C.trim);
  }
  const window = (x) => ({ u: x - x0, y: 1.23, w: 1.16, h: 2.48 });
  const windows = [-6.95, -4.32, 5.1, 7.5, 9.98].map(window);
  wallWithOpenings(
    out,
    front,
    [...windows, { u: doorX - x0, y: 0.61, w: 1.46, h: 3.76, door: true }],
    level,
  );
  wallWithOpenings(
    out,
    rear,
    [-6.15, -3.0, 0.81, 4.34, 7.8, 10.52].map((x) => ({ u: x1 - x, y: 1.32, w: 1.04, h: 2.27 })),
    level,
  );
  abox(out, 'plaster', [x1 - 0.06, -0.66, z0], [x1, top, z1], C.plaster);
  gableRoof(out, 'roof', [x0, -0.46], [x1, -0.46], 6.75, 5.3, 5.91, C.roof, {
    overhang: 0.13,
    endSlot: 'plaster',
    endColor: C.plaster,
  });

  const portal = facade([doorX, z1], [1, 0]);
  for (const side of [-1, 1]) {
    const u = side * 1.34;
    fbox(out, 'plaster', portal, u - 0.17, u + 0.17, 0.55, 4.57, -0.08, 0.47, C.trim);
    fbox(out, 'plinth', portal, u - 0.26, u + 0.26, 0.41, 0.65, -0.02, 0.53, C.plinth);
    if (level)
      for (const [y, w] of [
        [0.7, 0.22],
        [4.43, 0.225],
        [4.59, 0.272],
      ])
        fbox(out, 'plaster', portal, u - w, u + w, y, y + 0.13, 0, 0.57, C.trim);
  }
  fbox(out, 'plaster', portal, -1.74, 1.74, 4.45, 4.62, 0, 0.43, C.trim);
  fbox(out, 'plaster', portal, -1.76, 1.76, 4.72, 4.96, -0.01, 0.61, C.trim);
  fbox(out, 'plaster', portal, -1.72, 1.72, 4.97, 5.72, -2.12, 0.27, C.plaster);
  fbox(out, 'plaster', portal, -1.79, 1.79, 5.62, 5.89, -2.19, 0.42, C.trim);
  gableRoof(out, 'roof', [doorX - 1.75, 1.72], [doorX + 1.75, 1.72], 2.39, 5.88, 6.13, C.roof, {
    overhang: 0.13,
  });
  if (level >= 1)
    for (let i = -7; i <= 7; i++)
      fbox(
        out,
        'plaster',
        portal,
        i * 0.21 - 0.045,
        i * 0.21 + 0.045,
        4.57,
        4.727,
        0.23,
        0.51,
        C.trim,
      );
  for (const [i, h] of [0.14, 0.285, 0.44, 0.61].entries()) {
    abox(
      out,
      'plinth',
      [doorX - 1.47, -0.4, z1 - 0.07],
      [doorX + 1.47, h, 5.08 - i * 0.43],
      C.plinth,
    );
  }
  if (level >= 2)
    for (const side of [-1, 1]) {
      const x = doorX + side * 1.37;
      for (const p of [
        [x - 0.25, x + 0.25, 3.38, 4.43, 0.55],
        [x - 0.3, x + 0.3, 3.48, 4.26, 0.665],
      ])
        abox(out, 'plinth', [p[0], 0.27, p[2]], [p[1], p[4], p[3]], C.plinth);
    }
}

function dome(out, level) {
  const [sides, rows, rail] = [
    [16, 6, 0],
    [24, 9, 24],
    [42, 14, 36],
    [60, 21, 48],
  ][level];
  const d = domeCenter;
  tower(out, 'plinth', d, 4.81, sides, -0.65, 0.58, C.plinth, { top: false });
  lathe(
    out,
    'plaster',
    d,
    [
      [0.56, 4.84, 4.84],
      [4.95, 4.84, 4.84],
    ],
    sides,
    C.plaster,
  );
  lathe(
    out,
    'plaster',
    d,
    [
      [4.23, 4.83, 4.83],
      [4.36, 4.99, 4.99],
      [4.57, 5.16, 5.16],
      [4.82, 5.16, 5.16],
    ],
    sides,
    C.trim,
    { capBottom: true },
  );
  lathe(
    out,
    'plaster',
    d,
    [
      [4.81, 4.21, 4.21],
      [6.54, 4.21, 4.21],
    ],
    sides,
    C.plaster,
  );
  lathe(
    out,
    'plaster',
    d,
    [
      [6.37, 4.2, 4.2],
      [6.47, 4.4, 4.4],
      [6.61, 4.41, 4.41],
    ],
    sides,
    C.trim,
    { capBottom: false },
  );
  const crown = Array.from({ length: rows + 1 }, (_, i) => {
    const rad = ((Math.PI / 2) * i) / rows;
    const r = i === rows ? 0 : 4.37 * Math.cos(rad);
    return [6.59 + 4.24 * Math.sin(rad), r, r];
  });
  lathe(out, 'dome', d, crown, sides, C.dome, { capTop: false });
  // Curved paired raised seams of the closed shutter follow the photo-visible southern arc.
  if (level >= 1) {
    for (const angle of [1.03, 1.34])
      for (let j = 0; j < rows; j++) {
        const a = crown[j],
          b = crown[j + 1];
        beam(
          out,
          'dome',
          polar(d, a[1] + 0.03, angle, a[0] + 0.016),
          polar(d, b[1] + 0.03, angle, b[0] + 0.016),
          0.06,
          0.035,
          C.seam,
        );
      }
    lathe(
      out,
      'iron',
      d,
      [
        [10.77, 0.04, 0.04],
        [11.12, 0.04, 0.04],
      ],
      8,
      C.iron,
    );
  }
  if (level >= 2) {
    const seamCount = level === 2 ? 8 : 16;
    for (let i = 0; i < seamCount; i++) {
      const angle = (i * Math.PI * 2) / seamCount;
      for (let j = 0; j < rows - 2; j++) {
        const a = crown[j],
          b = crown[j + 1];
        beam(
          out,
          'dome',
          polar(d, a[1] + 0.013, angle, a[0] + 0.016),
          polar(d, b[1] + 0.013, angle, b[0] + 0.016),
          0.018,
          0.018,
          C.seam,
        );
      }
    }
  }
  const accents = level === 0 ? [1.59, 3.2, 4.57] : [1.82, 2.68, 3.52, 4.36];
  for (const a of accents) {
    const [x, _, z] = polar(d, 4.838, a, 0);
    const front = facade([x, z], [Math.sin(a), -Math.cos(a)]);
    opening(out, front, 0, 1.14, 1.07, 2.42, {
      head: 'round',
      glassSlot: 'glass',
      glass: C.glass,
      frameSlot: 'plaster',
      frame: C.trim,
      frameWidth: level ? 0.1 : 0,
      frameDepth: 0.13,
      d: 0.025,
      mullions: level ? 1 : 0,
      transoms: level >= 2 ? 1 : 0,
      mullionColor: C.iron,
    });
  }
  if (level >= 1)
    for (const a of [1.92, 2.85, 3.55, 4.38]) {
      const [x, _, z] = polar(d, 4.209, a, 0);
      const front = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      opening(out, front, 0, 5.04, 0.77, 1.18, {
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'plaster',
        frame: C.trim,
        frameWidth: 0.09,
        frameDepth: 0.09,
        d: 0.025,
        sill: false,
      });
    }
  if (level >= 1)
    for (let i = 0; i < rail; i++) {
      const a = (i * Math.PI * 2) / rail,
        b = ((i + 1) * Math.PI * 2) / rail;
      const base = polar(d, 5.09, a, 4.82),
        top = polar(d, 5.09, a, 5.7);
      if (level >= 2 || i % 2 === 0) beam(out, 'iron', base, top, 0.034, 0.035, C.iron);
      for (const y of [4.93, 5.7])
        beam(out, 'iron', polar(d, 5.09, a, y), polar(d, 5.09, b, y), 0.041, 0.043, C.iron);
      if (level === 3) {
        const count = 6;
        const curl = Array.from({ length: count + 1 }, (_, j) =>
          polar(
            d,
            5.093,
            a + (b - a) * (0.14 + (0.72 * j) / count),
            5.03 + 0.51 * (j / count) + 0.122 * Math.sin((j / count) * Math.PI * 2),
          ),
        );
        for (let j = 0; j < count; j++)
          beam(out, 'iron', curl[j], curl[j + 1], 0.017, 0.018, C.iron);
      }
    }
}

function meridianWing(out, level) {
  const low = -0.64,
    high = 4.32,
    east0 = 15.82,
    east1 = 28.52,
    near = 4.19,
    far = -4.92;
  abox(out, 'plaster', [12.22, low, -1.88], [east0 + 0.1, 3.88, 0.9], C.plaster);
  gableRoof(out, 'roof', [12.19, -0.49], [east0, -0.49], 2.8, 3.87, 4.14, C.roof, {
    overhang: 0.1,
    endSlot: 'plaster',
    endColor: C.plaster,
  });
  abox(out, 'plinth', [east0, low, far], [east1, 0.54, near], C.plinth);
  abox(out, 'shed', [east0, 0.53, far], [east1, high, near], C.shed);
  gableRoof(out, 'roof', [east0, -0.37], [east1, -0.37], 9.1, high, 5.58, C.roof, {
    overhang: 0.19,
    endSlot: 'shed',
    endColor: C.shed,
  });
  for (const [z, dir] of [
    [near, 1],
    [far, -1],
  ]) {
    const F = facade(dir === 1 ? [east0, z] : [east1, z], [dir, 0]);
    fbox(
      out,
      'iron',
      F,
      0.04,
      east1 - east0 - 0.05,
      high - 0.09,
      high + 0.025,
      -0.09,
      0.095,
      C.iron,
    );
    const shutter = dir === 1 ? 5.55 : 6.36;
    fbox(out, 'shed', F, shutter - 1.02, shutter + 1.02, 0.56, 4.17, -0.021, 0.067, rgb('858a8e'));
    if (level)
      for (const side of [-1, 1])
        fbox(
          out,
          'iron',
          F,
          shutter + side * 1.02 - 0.026,
          shutter + side * 1.02 + 0.026,
          0.54,
          4.25,
          0.061,
          0.086,
          C.iron,
        );
    if (level >= 2) {
      fbox(out, 'iron', F, shutter - 0.038, shutter + 0.036, 0.54, 4.18, 0.061, 0.082, C.iron);
      for (const y of [1.79, 3.13])
        fbox(out, 'iron', F, shutter - 0.14, shutter + 0.09, y, y + 0.035, 0.072, 0.129, C.iron);
    }
  }
}

function build(out, level) {
  dome(out, level);
  mainWing(out, level);
  meridianWing(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
