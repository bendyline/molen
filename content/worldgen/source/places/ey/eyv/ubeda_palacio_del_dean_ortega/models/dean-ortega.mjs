import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  court: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
};
const C = Object.fromEntries(
  Object.entries({
    ashlar: 'e0d4bc',
    plinth: 'b4a793',
    trim: 'e9dfc7',
    court: 'e3dac7',
    roof: 'a79b8a',
    roofEdge: '948774',
    iron: '302d28',
    wood: '3b2921',
    pane: '394448',
    relief: 'd7cab0',
  }).map(([key, tint]) => [key, rgb(tint)]),
);
const { u, v } = site.axes;
const world = ([x, z]) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const point = ([x, y, z]) => {
  const [a, b] = world([x, z]);
  return [a, y, b];
};
const face = (a, b) => wallFace(world(a), world(b));
const eave = 11.11,
  foundation = -0.65;
const wall = (out, F, a, b, y0, y1, d0, d1, t = C.ashlar) =>
  fbox(out, 'ashlar', F, a, b, y0, y1, d0, d1, t);
const trim = (out, F, a, b, y0, y1, d0, d1, t = C.trim) =>
  fbox(out, 'trim', F, a, b, y0, y1, d0, d1, t);
const iron = (out, F, a, b, y0, y1, d0, d1, t = C.iron) =>
  fbox(out, 'iron', F, a, b, y0, y1, d0, d1, t);
const flat = (out, slot, F, y0, y1, a, b, d, t) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), t);
const strips = (out, F, width, y0, y1, d, a, b, t) => {
  for (let i = 1; i < a.length; i++) {
    const [x, s] = a[i - 1],
      [xx, ss] = a[i];
    const y = y0 + s * (y1 - y0),
      yy = y0 + ss * (y1 - y0);
    quad4(out, b, F.P(x, y, d), F.P(xx, yy, d), F.P(xx, yy + width, d), F.P(x, y + width, d), t);
  }
};
const edgeRing = (out, r, base, slot, tint) => {
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.001) continue;
    quad4(
      out,
      slot,
      point([a[0], base, a[2]]),
      point([b[0], base, b[2]]),
      point(b),
      point(a),
      tint,
    );
  }
};

function roof(out) {
  for (const [outer, ...holes] of site.roof) {
    const builder = new MeshBufferBuilder(),
      horizontal = (ring) => ring.map(([x, , z]) => [x, z]);
    if (
      !builder.addCap(
        'roof',
        'palette:#ffffff',
        horizontal(outer),
        holes.map(horizontal),
        () => 0,
        [0, 1, 0],
        (p) => p,
        C.roof,
      )
    )
      continue;
    const { positions, indices } = builder.finalize(),
      corners = [...outer, ...holes.flat()];
    const p = (index) => {
      const x = positions[index * 3],
        z = positions[index * 3 + 2];
      const src = corners.find((a) => Math.abs(a[0] - x) < 1e-5 && Math.abs(a[2] - z) < 1e-5);
      if (!src) throw Error('Roof vertex missed its authored slope');
      return point(src);
    };
    for (let i = 0; i < indices.length; i += 3)
      tri(out, 'roof', p(indices[i]), p(indices[i + 1]), p(indices[i + 2]), C.roof);
  }
  for (const r of site.roofEdges) edgeRing(out, r, eave - 0.002, 'roof', C.roofEdge);
}

function window(out, F, x, y, w, h, stage, balcony, showHead = true) {
  opening(out, F, x, y, w, h, {
    glassSlot: 'iron',
    frameSlot: 'trim',
    glass: C.pane,
    frame: C.trim,
    frameWidth: stage < 2 ? 0.08 : 0.16,
    frameDepth: 0.16,
    d: 0.021,
    sill: false,
  });
  if (stage < 2) return;
  const a = x - w / 2 - 0.23,
    b = x + w / 2 + 0.23;
  const head = y + h + 0.11;
  trim(out, F, a - 0.09, b + 0.09, head, head + 0.14, -0.016, 0.29);
  if (showHead && balcony) {
    const arc = roundArch((b - a) * 0.57, stage === 2 ? 5 : 9).map(([u, v]) => [
      x + u,
      v / ((b - a) * 0.57),
    ]);
    strips(out, F, 0.125, head + 0.27, head + 0.61, 0.22, arc, 'trim', C.trim);
    for (let j = 1; j < arc.length; j++) {
      const [a, ya] = arc[j - 1],
        [b, yb] = arc[j],
        f = head + 0.26;
      const lo = F.P(a, f, 0.09),
        hi = F.P(b, f, 0.09),
        topA = F.P(a, f + 0.27 * ya, 0.09),
        topB = F.P(b, f + 0.27 * yb, 0.09);
      if (j === 1) tri(out, 'trim', lo, hi, topB, C.relief);
      else if (j === arc.length - 1) tri(out, 'trim', lo, hi, topA, C.relief);
      else quad4(out, 'trim', lo, hi, topB, topA, C.relief);
    }
  } else if (showHead) {
    strips(
      out,
      F,
      0.12,
      head + 0.145,
      head + 0.53,
      0.24,
      [
        [a - 0.1, 0],
        [x, 1],
        [b + 0.1, 0],
      ],
      'trim',
      C.trim,
    );
    tri(
      out,
      'trim',
      F.P(a - 0.1, head + 0.16, 0.1),
      F.P(b + 0.1, head + 0.16, 0.1),
      F.P(x, head + 0.48, 0.1),
      C.relief,
    );
  }
  trim(out, F, a, b, y - 0.22, y - 0.065, -0.01, balcony ? 0.5 : 0.26);
  iron(out, F, x - 0.039, x + 0.039, y + 0.06, y + h - 0.04, 0.025, 0.065);
  iron(out, F, x - w * 0.51, x + w * 0.51, y + h * 0.58, y + h * 0.58 + 0.059, 0.025, 0.065);
  if (balcony) {
    iron(out, F, a, b, y + 0.66, y + 0.731, 0.46, 0.527);
    iron(out, F, a, b, y + 0.04, y + 0.09, 0.46, 0.518);
    const n = stage === 3 ? 8 : 4;
    for (let i = 0; i <= n; i++) {
      const t = a + ((b - a) * i) / n;
      iron(out, F, t - 0.023, t + 0.023, y + 0.067, y + 0.69, 0.473, 0.508);
    }
    for (const x of [a, b]) iron(out, F, x - 0.032, x + 0.032, y + 0.65, y + 0.725, 0.145, 0.5);
  } else {
    for (const d of [-0.28, 0, 0.28].slice(stage === 3 ? 0 : 1)) {
      const m = x + w * d;
      iron(out, F, m - 0.022, m + 0.022, y + 0.075, y + h - 0.02, 0.115, 0.157);
    }
  }
}

function mainFront(out, F, stage) {
  const len = F.length,
    x = site.thresholds.frontPortal - site.plan[1][0],
    w = 2.58;
  const left = x - w * 0.5,
    right = x + w * 0.5;
  const entrance = site.thresholds.porchGrade + 0.36,
    ground = site.thresholds.firstGrade;
  wall(out, F, 0, left, foundation, eave, -0.25, 0);
  wall(out, F, right, len, foundation, eave, -0.25, 0);
  wall(out, F, left, right, 4.18 + entrance, eave, -0.25, 0);
  wall(out, F, left, right, foundation, entrance - 0.015, -0.25, 0, C.plinth);
  if (stage > 0) trim(out, F, 0, left, 0.02, 1.82, -0.02, 0.031, C.plinth);
  if (stage > 0) trim(out, F, right, len, 0.02, 1.82, -0.02, 0.031, C.plinth);
  if (stage > 0)
    for (const [a, b] of [
      [0, left - 0.63],
      [right + 0.63, len],
    ])
      trim(out, F, a, b, 1.78, 1.91, -0.023, 0.21);
  trim(out, F, 0, len, 5.96, 6.11, -0.02, 0.245);
  trim(out, F, 0, len, 10.91, 11.23, -0.05, 0.34);
  const steps = stage === 0 ? 1 : 3;
  for (let i = 0; i < steps; i++) {
    const top = ground + ((entrance - ground) * (i + 1)) / steps;
    const sill = 1.27 - (0.9 * i) / steps;
    trim(
      out,
      F,
      left - 1.02 + i * 0.12,
      right + 1.02 - i * 0.12,
      ground - 0.13,
      top,
      -0.42,
      sill,
      i === 0 ? C.relief : C.trim,
    );
  }
  for (const u of [left - 0.24, right + 0.24]) {
    trim(out, F, u - 0.265, u + 0.265, entrance, entrance + 4.26, -0.06, 0.405);
    trim(out, F, u - 0.34, u + 0.34, entrance, entrance + 0.31, -0.06, 0.53);
    trim(out, F, u - 0.32, u + 0.32, entrance + 3.58, entrance + 3.91, -0.07, 0.58);
    if (stage >= 2)
      trim(out, F, u - 0.12, u + 0.12, entrance + 0.3, entrance + 3.58, 0.39, 0.45, C.relief);
  }
  trim(out, F, left - 0.74, right + 0.74, entrance + 3.87, entrance + 4.24, -0.12, 0.52);
  const depth = -1.07;
  fbox(out, 'wood', F, left, right, entrance, entrance + 3.84, depth - 0.17, depth, C.wood);
  wall(out, F, left - 0.23, left, entrance, entrance + 3.89, depth, 0);
  wall(out, F, right, right + 0.23, entrance, entrance + 3.89, depth, 0);
  fbox(
    out,
    'trim',
    F,
    left - 0.005,
    right + 0.005,
    entrance + 3.81,
    entrance + 4.22,
    depth - 0.05,
    0.12,
    C.trim,
    { bottom: true },
  );
  for (const t of [0.105, 0.248, 0.402, 0.608, 0.765, 0.919]) {
    for (const isUpper of [false, true]) {
      const u = t * len,
        y = isUpper ? 6.64 : 2.12,
        w = isUpper ? 1.37 : 1.29;
      if (stage === 0) flat(out, 'iron', F, y, y + 1.92, u - w * 0.5, u + w * 0.5, 0.014, C.pane);
      else window(out, F, u, y, w, isUpper ? 1.99 : 2.17, stage, isUpper);
    }
    if (stage >= 2) flat(out, 'iron', F, 0.69, 1.04, t * len - 0.32, t * len + 0.32, 0.085, C.iron);
  }
  if (stage < 2) return;
  // The shallow central Renaissance relief pairs raised supporters around a recessed shield.
  const figures = stage === 2 ? 4 : 8;
  const shield = [
    [x - 0.41, 4.49],
    [x + 0.42, 4.49],
    [x + 0.37, 4.96],
    [x + 0.32, 5.47],
    [x - 0.34, 5.47],
    [x - 0.43, 4.96],
  ];
  const tip = F.P(x, 4.74, 0.43);
  for (let i = 0; i < shield.length; i++) {
    const [a, y] = shield[i],
      [b, z] = shield[(i + 1) % shield.length];
    tri(out, 'trim', F.P(a, y, 0.23), F.P(b, z, 0.23), tip, C.trim);
  }
  for (const sign of [-1, 1]) {
    const m = x + sign * 0.91;
    trim(out, F, m - 0.14, m + 0.14, 4.57, 5.38, 0.11, 0.35, C.relief);
    trim(out, F, m - 0.14, m + 0.14, 5.35, 5.64, 0.11, 0.34, C.trim);
    for (let j = 0; j < figures; j++) {
      const t = j / figures,
        a = m + sign * (0.12 + t * 0.52);
      tri(
        out,
        'trim',
        F.P(m, 4.89, 0.3),
        F.P(a, 4.56 + t * 0.58, 0.256),
        F.P(a + sign * 0.15, 4.72 + t * 0.64, 0.19),
        C.trim,
      );
    }
  }
  trim(out, F, x - 0.58, x + 0.58, 4.47, 4.54, -0.01, 0.64);
  if (stage === 3) {
    trim(out, F, 0, len, 10.72, 10.795, -0.014, 0.18, C.relief);
    trim(out, F, 0, len, 5.86, 5.955, -0.014, 0.18, C.relief);
    for (const [a, b] of [
      [0, left - 0.025],
      [right + 0.025, len],
    ])
      trim(out, F, a, b, 1.65, 1.7, -0.014, 0.18, C.relief);
    for (const t of [0.06, 0.942]) {
      const i = t * len;
      iron(out, F, i - 0.038, i + 0.038, 3.48, 4.06, 0.15, 0.22);
      iron(out, F, i - 0.14, i + 0.14, 4.04, 4.31, 0.23, 0.49);
      iron(out, F, i - 0.08, i + 0.08, 4.27, 4.38, 0.22, 0.45);
    }
  }
}

function streetShell(out, stage) {
  for (let n = 0; n < site.plan.length; n++) {
    const a = site.plan[n],
      b = site.plan[(n + 1) % site.plan.length],
      F = face(a, b);
    if (n === 1) {
      mainFront(out, F, stage);
      continue;
    }
    flat(out, 'ashlar', F, foundation, eave, 0, F.length, 0, n === 2 ? C.ashlar : C.relief);
    if (n === 0 || n === 2 || n === 3) {
      trim(out, F, 0, F.length, 10.92, 11.237, -0.026, 0.24);
      trim(out, F, 0, F.length, 5.96, 6.11, -0.016, 0.18);
      if (stage === 0) continue;
      const count = n === 3 ? 5 : 4;
      for (let j = 0; j < count; j++) {
        const p = ((j + 0.15 + (n === 0 ? 0.35 : 0.12)) / count) * F.length;
        window(out, F, p, n === 3 ? 6.4 : 6.64, n === 2 ? 1.36 : 1.1, 1.84, stage, true, n !== 3);
        if (stage >= 2 && j % 2 !== 0) window(out, F, p, 2.16, 1.08, 1.87, stage, false, n !== 3);
      }
    } else if (stage >= 2 && [4, 11, 12, 17, 18, 22].includes(n) && F.length > 4) {
      const count = F.length > 10 ? 3 : 2;
      for (let j = 1; j <= count; j++)
        window(out, F, (F.length * j) / (count + 1), 6.79, 0.85, 1.49, 1, false);
    }
  }
}

function arcade(out, F, stage, upper, floor) {
  const count = 4,
    bay = F.length / count,
    edge = bay * 0.49;
  const base = upper ? 5.42 : floor;
  const rise = upper ? 0.6 : 0.9,
    spring = upper ? 8.29 : 3.52;
  const band = upper ? 10.7 : 5.4;
  const steps = [2, 4, 7, 10][stage],
    depth = upper ? 0.23 : 0.3;
  const radius = Math.min(0.19, bay * 0.128);
  for (let i = 0; i <= count; i++) {
    const x = i * bay;
    if (stage === 0) {
      flat(out, 'trim', F, base, spring, x - radius, x + radius, radius, C.trim);
    } else {
      const profile = [
        [base, radius * 1.52, radius * 1.52],
        [base + 0.14, radius * 1.52, radius * 1.52],
        [base + 0.3, radius, radius],
        [spring - 0.33, radius * 0.82, radius * 0.82],
        [spring - 0.16, radius * 1.47, radius * 1.47],
        [spring, radius * 1.47, radius * 1.47],
      ];
      if (stage === 1) profile.splice(1, 2);
      const q = F.P(x, 0, 0);
      lathe(out, 'trim', [q[0], q[2]], profile, stage === 1 ? 5 : stage === 2 ? 7 : 9, C.trim);
    }
  }
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * bay,
      span = edge - radius * 0.65;
    const arch = roundArch(span, steps).map(([xx, yy]) => [x + xx, spring + (yy * rise) / span]);
    const strip = [[i * bay, spring], ...arch, [(i + 1) * bay, spring]];
    for (let j = 1; j < strip.length; j++) {
      const [a, y] = strip[j - 1],
        [b, z] = strip[j];
      quad4(
        out,
        'trim',
        F.P(a, y, 0.045),
        F.P(b, z, 0.045),
        F.P(b, band, 0.045),
        F.P(a, band, 0.045),
        C.trim,
      );
      if (stage > 0 && j > 1 && j < strip.length - 1)
        quad4(
          out,
          'trim',
          F.P(a, y, -depth),
          F.P(b, z, -depth),
          F.P(b, z, 0.045),
          F.P(a, y, 0.045),
          C.relief,
        );
    }
    if (stage >= 2)
      strips(
        out,
        F,
        0.135,
        spring,
        spring + rise,
        0.077,
        arch.map(([u, y]) => [u, (y - spring) / rise]),
        'trim',
        C.relief,
      );
    if (stage >= 1 && upper) {
      const a = i * bay + radius,
        b = (i + 1) * bay - radius;
      iron(out, F, a, b, base + 0.86, base + 0.917, -0.025, 0.035);
      if (stage >= 2) {
        const rods = stage === 2 ? 4 : 7;
        for (let j = 0; j < rods; j++) {
          const u = a + ((b - a) * (j + 1)) / (rods + 1);
          iron(out, F, u - 0.018, u + 0.018, base + 0.19, base + 0.91, -0.019, 0.026);
        }
      }
    }
  }
  flat(out, 'trim', F, band, upper ? eave + 0.012 : band + 0.16, 0, F.length, 0.044, C.trim);
}

// Miter the recessed gallery walls so a joined arcade corner never shows through to the outside.
function offsetCourt(ring) {
  const normal = (a, b) => {
    const x = b[0] - a[0],
      z = b[1] - a[1],
      length = Math.hypot(x, z);
    return [-z / length, x / length];
  };
  return ring.map((p, i) => {
    const a = normal(ring[(i + ring.length - 1) % ring.length], p);
    const b = normal(p, ring[(i + 1) % ring.length]);
    const t = 1.289 / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] - t * (a[0] + b[0]), p[1] - t * (a[1] + b[1])];
  });
}
function courtyards(out, stage) {
  const gallery = offsetCourt(site.court);
  const floor = Math.max(...site.thresholds.mainCourt) + 0.043;
  for (let i = 0; i < site.court.length; i++) {
    const a = site.court[i],
      b = site.court[(i + 1) % site.court.length],
      F = face(a, b);
    arcade(out, F, stage, false, floor);
    arcade(out, F, stage, true, floor);
    const rear = face(gallery[i], gallery[(i + 1) % gallery.length]);
    flat(out, 'court', rear, floor, eave + 0.03, 0, rear.length, 0, C.court);
    if (stage > 0) {
      trim(out, F, 0, F.length, floor - 0.15, floor, -1.66, 0.1, C.relief);
      trim(out, F, 0, F.length, 5.32, 5.45, -1.62, 0.095, C.relief);
    }
    if (stage >= 1) {
      for (const t of [0.148, 0.355, 0.612, 0.846]) {
        window(
          out,
          { ...F, P: (u, y, d) => F.P(u, y, d - 1.279) },
          t * F.length,
          6.78,
          0.62,
          1.32,
          1,
          false,
          false,
        );
        fbox(
          out,
          'wood',
          F,
          t * F.length - 0.34,
          t * F.length + 0.34,
          floor + 0.016,
          floor + 1.98,
          -1.29,
          -1.252,
          C.wood,
        );
      }
    }
  }
  for (let i = 0; i < site.service.length; i++) {
    const a = site.service[i],
      b = site.service[(i + 1) % site.service.length],
      F = face(a, b);
    flat(out, 'court', F, foundation, eave, 0, F.length, 0, C.court);
    if (stage >= 2) {
      trim(out, F, 0, F.length, 10.94, 11.22, -0.045, 0.165, C.trim);
      window(out, F, F.length * 0.33, 4.42, 0.68, 1.2, 1, false, false);
      window(out, F, F.length * 0.68, 7.32, 0.64, 1.16, 1, false, false);
    }
  }
}
function build(out, stage) {
  streetShell(out, stage);
  roof(out);
  courtyards(out, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
