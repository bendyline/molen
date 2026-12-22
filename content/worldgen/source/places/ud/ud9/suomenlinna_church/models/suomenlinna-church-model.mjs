import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.46 },
};
const C = {
  plaster: rgb('d4cdbc'),
  stone: rgb('969188'),
  trim: rgb('dbd5c3'),
  copper: rgb('658176'),
  seams: rgb('546e67'),
  shadow: rgb('b0a491'),
  glass: rgb('566264'),
  dark: rgb('50595a'),
  gold: rgb('a28f5f'),
};
const O = site.grade;
const xyz = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const { outline, tower } = site;
const frame = facade(site.frame.origin, site.frame.axis);

function band(out, ring, low, high, offset) {
  ribbon(out, 'trim', ring, low, high, C.trim, { offset, minLength: 0.7, inset: 0.012 });
}

// Build bands around window voids, then return the plaster to the recessed glass.
function wallWithRecesses(out, F, lo, hi, apertures, level) {
  const panel = (a, b, y, h, slot = 'plaster', tint = C.plaster, d = 0) => {
    if (b > a && h > y)
      quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), tint);
  };
  if (level === 0 && !apertures.some((w) => w.depth > 1)) {
    panel(0, F.length, lo, hi);
    for (const w of apertures) {
      const r = w.width / 2;
      const rim = roundArch(r, 5);
      const upper = rim.map(([x, h]) => F.P(w.u + x, w.y + w.height - r + h, 0.022)).reverse();
      const lower = w.circle
        ? rim.map(([x, h]) => F.P(w.u + x, w.y + r - h, 0.022)).slice(1, -1)
        : [F.P(w.u - r, w.y, 0.022), F.P(w.u + r, w.y, 0.022)];
      fan(out, 'glass', [...lower, ...upper], C.glass);
    }
    return;
  }
  const count = [6, 8, 12, 16][level];
  const fillStrip = (a, b, c, d) => {
    if (Math.abs(a[1] - d[1]) < 0.00001) tri(out, 'plaster', a, b, c, C.plaster);
    else if (Math.abs(b[1] - c[1]) < 0.00001) tri(out, 'plaster', a, b, d, C.plaster);
    else quad4(out, 'plaster', a, b, c, d, C.plaster);
  };
  const column = (left, right, openings) => {
    let base = lo;
    for (const w of openings) {
      const y = w.y,
        h = y + w.height;
      const r = w.width / 2;
      const left = w.u - r;
      const right = w.u + r;
      const arc = roundArch(r, count);
      const top = w.y + w.height;
      const spring = top - r;
      const P = (u, Y, d) => F.P(w.u + u, Y, d);
      const back = -w.depth;
      panel(left, right, base, y);
      if (w.circle) {
        const center = w.y + r;
        const lower = arc.map(([u, v]) => [u, center - v]);
        const upper = arc.map(([u, v]) => [u, center + v]);
        const circle = [...lower, ...upper.slice(1, -1).reverse()];
        fan(
          out,
          'glass',
          circle.map(([u, v]) => P(u, v, back)),
          C.glass,
        );
        for (let i = 0; i < count; i++) {
          const [a, A] = lower[i],
            [b, B] = lower[i + 1];
          const [, H] = upper[i],
            [, K] = upper[i + 1];
          fillStrip(P(a, y, 0), P(b, y, 0), P(b, B, 0), P(a, A, 0));
          fillStrip(P(a, H, 0), P(b, K, 0), P(b, h, 0), P(a, h, 0));
          quad4(out, 'plaster', P(a, A, 0), P(b, B, 0), P(b, B, back), P(a, A, back), C.shadow);
          quad4(out, 'plaster', P(b, K, 0), P(a, H, 0), P(a, H, back), P(b, K, back), C.shadow);
        }
        if (level >= 2) {
          fbox(
            out,
            'metal',
            F,
            w.u - 0.036,
            w.u + 0.036,
            y + 0.055,
            h - 0.055,
            back + 0.012,
            back + 0.066,
            C.trim,
          );
          fbox(
            out,
            'metal',
            F,
            left + 0.055,
            right - 0.055,
            center - 0.046,
            center + 0.046,
            back + 0.012,
            back + 0.066,
            C.trim,
          );
        }
      } else {
        panel(left, right, y, spring, 'glass', C.dark, back);
        const arch = arc.map(([u, v]) => P(u, spring + v, back));
        fan(out, 'glass', arch.slice().reverse(), C.dark);
        quad4(
          out,
          'plaster',
          P(-r, spring, 0),
          P(-r, y, 0),
          P(-r, y, back),
          P(-r, spring, back),
          C.shadow,
        );
        quad4(
          out,
          'plaster',
          P(r, y, 0),
          P(r, spring, 0),
          P(r, spring, back),
          P(r, y, back),
          C.shadow,
        );
        quad4(out, 'stone', P(-r, y, back), P(-r, y, 0), P(r, y, 0), P(r, y, back), C.stone);
        for (let i = 0; i < count; i++) {
          const [a, A] = arc[i],
            [b, B] = arc[i + 1];
          fillStrip(P(a, spring + A, 0), P(b, spring + B, 0), P(b, h, 0), P(a, h, 0));
          quad4(
            out,
            'plaster',
            P(b, spring + B, 0),
            P(a, spring + A, 0),
            P(a, spring + A, back),
            P(b, spring + B, back),
            C.shadow,
          );
        }
        if (level >= 2) {
          const bars = w.louver ? 7 : 3;
          for (let i = 1; i <= bars; i++) {
            const Y = y + (i * (spring - y)) / (bars + 1);
            fbox(
              out,
              'metal',
              F,
              left + 0.025,
              right - 0.025,
              Y,
              Y + 0.052,
              back + 0.01,
              back + 0.14,
              w.louver ? C.shadow : C.dark,
            );
          }
          if (!w.louver)
            fbox(
              out,
              'metal',
              F,
              w.u - 0.036,
              w.u + 0.036,
              y,
              h - 0.14,
              back + 0.01,
              back + 0.109,
              C.dark,
            );
        }
      }
      base = h;
    }
    if (base < hi) panel(left, right, base, hi);
  };
  // The porch has two vertically stacked openings of different widths.
  const cuts = [
    ...new Set([0, F.length, ...apertures.flatMap((w) => [w.u - w.width / 2, w.u + w.width / 2])]),
  ].sort((a, b) => a - b);
  if (apertures.length === 2 && apertures[0].u === apertures[1].u) {
    const [door, eye] = apertures;
    const left = door.u - door.width / 2,
      right = door.u + door.width / 2,
      Y = door.y + door.height;
    const eyeLeft = eye.u - eye.width / 2,
      eyeRight = eye.u + eye.width / 2;
    panel(0, left, lo, hi);
    panel(right, F.length, lo, hi);
    column(eyeLeft, eyeRight, [door, eye]);
    panel(left, eyeLeft, lo, door.y);
    panel(eyeRight, right, lo, door.y);
    panel(left, eyeLeft, Y, hi);
    panel(eyeRight, right, Y, hi);
    return;
  }
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      w = apertures.find((w) => Math.abs(w.u - w.width / 2 - a) < 0.00001);
    if (w) column(a, b, [w]);
    else panel(a, b, lo, hi);
  }
}

function nave(out, level) {
  const ring = outwardRing(outline.filter((_, i) => i !== 4));
  const entry = new Set(site.front.map((p) => p.join(',')));
  extrude(out, 'stone', ring, site.foundation, O + 0.67, C.stone, { top: false });
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const u = F.length * 0.5;
    const mainDoor = entry.has(a.join(',')) && entry.has(b.join(','));
    const windows = mainDoor
      ? [
          { u, y: O + 0.68, width: 2.72, height: 4.1, depth: 1.12 },
          { u, y: O + 6.39, width: 1.62, height: 1.62, depth: 0.52, circle: true },
        ]
      : F.length > 17
        ? [
            { u: u - 5.4, y: O + 2.4, width: 1.08, height: 4.35, depth: 0.46 },
            { u: u + 0.3, y: O + 5.08, width: 1.69, height: 1.69, depth: 0.46, circle: true },
            { u: u + 5.4, y: O + 2.4, width: 1.08, height: 4.35, depth: 0.46 },
          ]
        : F.length > 3.9
          ? [{ u, y: O + 2.65, width: 0.83, height: 3.58, depth: 0.44 }]
          : [];
    wallWithRecesses(out, F, O + 0.67, site.roofY, windows, level);
    if (mainDoor) {
      for (let j = 0; j < 3; j++)
        fbox(
          out,
          'stone',
          F,
          u - 1.67,
          u + 1.67,
          O - 0.4,
          O + 0.68 - 0.16 * j,
          -0.02,
          0.4 + 0.32 * j,
          C.stone,
        );
    }
  }
  band(out, ring, site.roofY - 0.56, site.roofY - 0.31, 0.14);
  band(out, ring, site.roofY - 0.3, site.roofY + 0.02, 0.22);
  extrude(out, 'copper', ring, site.roofY, site.roofY + 0.21, C.copper);
}

function crown(out, level) {
  const ring = outwardRing(tower.outline);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    wallWithRecesses(
      out,
      F,
      site.roofY - 0.05,
      tower.eave,
      [{ u: F.length / 2, y: O + 15.33, width: 2.27, height: 8.85, depth: 0.81, louver: true }],
      level,
    );
  }
  band(out, ring, tower.eave - 0.49, tower.eave - 0.22, 0.14);
  band(out, ring, tower.eave - 0.22, tower.eave + 0.09, 0.22);
  const square = (s) =>
    [
      [-s, -s],
      [-s, s],
      [s, s],
      [s, -s],
    ].map(([u, d]) => xz(frame.P(u, 0, d)));
  const shoulder = outwardRing(square(5.16));
  for (const [i, a] of shoulder.entries()) {
    const F = wallFace(a, shoulder[(i + 1) % 4]);
    wallWithRecesses(
      out,
      F,
      tower.eave,
      O + 32.2,
      [{ u: F.length / 2, y: O + 29.88, width: 1.55, height: 1.55, depth: 0.33, circle: true }],
      level,
    );
  }
  band(out, shoulder, O + 31.92, O + 32.31, 0.13);
  const layers = [
    [O + 32.19, 5.33, 0],
    [O + 33.36, 5.27, 0.08],
    [O + 34.69, 4.91, 0.2],
    [O + 35.9, 4.07, 0.38],
    [O + 36.96, 2.76, 0.67],
    [O + 37.45, 1.68, 0.92],
    [O + 37.56, 1.27, 1],
  ];
  const segments = [12, 20, 28, 40][level];
  const roofP = ([y, r, round], i) => {
    const a = 2 * Math.PI * (i / segments + 0.125),
      u = Math.cos(a),
      d = Math.sin(a);
    const s = r * (round + (1 - round) / Math.max(Math.abs(u), Math.abs(d)));
    return frame.P(s * u, y, s * d);
  };
  for (let i = 0; i < segments; i++)
    for (let j = 0; j + 1 < layers.length; j++) {
      const a = roofP(layers[j], i),
        b = roofP(layers[j], i + 1),
        d = roofP(layers[j + 1], i),
        c = roofP(layers[j + 1], i + 1);
      quad4(out, 'copper', b, a, d, c, C.copper);
      if (level >= 2 && i % 2 === 0) beam(out, 'copper', a, d, 0.036, 0.034, C.seams);
    }
  const y = O + 37.52;
  lathe(
    out,
    'copper',
    tower.center,
    [
      [y, 1.8, 1.8],
      [y + 0.14, 1.8, 1.8],
    ],
    12,
    C.seams,
  );
  lathe(
    out,
    'glass',
    tower.center,
    [
      [y + 0.11, 0.9, 0.9],
      [y + 1.43, 0.9, 0.9],
    ],
    8,
    C.glass,
  );
  lathe(
    out,
    'copper',
    tower.center,
    [
      [y + 1.43, 1.09, 1.09],
      [y + 1.64, 0.88, 0.88],
      [y + 2.17, 0.28, 0.28],
      [y + 2.27, 0, 0],
    ],
    12,
    C.copper,
  );
  if (level >= 1)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const post = (R, Y) =>
        xyz([tower.center[0] + R * Math.cos(a), tower.center[1] + R * Math.sin(a)], Y);
      beam(out, 'metal', post(0.91, y + 0.08), post(0.91, y + 1.48), 0.072, 0.07, C.seams);
      if (level >= 2)
        beam(out, 'metal', post(1.69, y + 0.08), post(1.69, y + 0.96), 0.044, 0.043, C.seams);
    }
  if (level >= 2)
    lathe(
      out,
      'metal',
      tower.center,
      [
        [y + 0.94, 1.7, 1.7],
        [y + 1.001, 1.7, 1.7],
      ],
      16,
      C.seams,
      { capTop: false },
    );
  fbox(out, 'metal', frame, -0.06, 0.06, y + 2.1, tower.peak, -0.06, 0.06, C.gold);
  fbox(
    out,
    'metal',
    frame,
    -0.59,
    0.59,
    tower.peak - 0.53,
    tower.peak - 0.425,
    -0.053,
    0.053,
    C.gold,
  );
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  nave(out, level);
  crown(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
