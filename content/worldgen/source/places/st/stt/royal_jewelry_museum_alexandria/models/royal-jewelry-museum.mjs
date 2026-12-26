/**
 * Royal Jewelry Museum, Alexandria (palace of Fatma Haidar): a two-storey villa with bowed bays
 * and a round portico, an arcaded gallery over an open passage, and a pavilion with a carriage
 * porch. +Z is the garden front toward the south-east, +X runs from the villa to the pavilion.
 */
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.84, metallic: 0 },
  shutter: { slot: 'trim', graph: 'wood_plain', roughness: 0.72, metallic: 0 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.36, metallic: 0.12 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.3 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
};

const cream = rgb('eee2cf');
const pale = rgb('f2eadd');
const soft = rgb('e3d5bf');
const shade = rgb('cdbea5');
const marble = rgb('e4e0d6');
const green = rgb('2c4b3f');
const greenDark = rgb('223c33');
const wood = rgb('70493a');
const pane = rgb('3e4a50');
const deck = rgb('b9ae9b');
const eave = rgb('d9c8b0');
const iron = rgb('33393a');
const patina = rgb('49635a');

const FOOT = -2.4;
const VX = -17.5; // middle of the villa
const HALF = 9.35;
const FLOOR = 2.75;
const WALL = 12;

const mirror = (points) => [
  ...points,
  ...points
    .slice()
    .reverse()
    .map(([dx, z]) => [-dx, z]),
];

/** Villa outline: bowed bays on the front, a stair bow on the left side, a deeper middle at the back. */
const front = mirror([
  [HALF, 8.1],
  [8.4, 8.1],
  [8.05, 8.45],
  [7.65, 9],
  [7.2, 9.35],
  [5, 9.35],
  [4.55, 9],
  [4.15, 8.3],
  [3.8, 7.6],
]).map(([dx, z]) => [VX + dx, z]);
const villa = [
  ...front,
  [VX - HALF, 2],
  [VX - HALF - 0.9, 1.5],
  [VX - HALF - 1.6, 0.6],
  [VX - HALF - 1.6, -1.8],
  [VX - HALF - 0.9, -2.9],
  [VX - HALF, -3.5],
  [VX - HALF, -10.4],
  [-20.6, -10.4],
  [-20.6, -12.5],
  [-11.8, -12.5],
  [-11.8, -10.4],
  [-6, -10.4],
  [-6, -5.9],
  [VX + HALF, -5.9],
];

/** The ring moved out by d with mitred corners; the same number of points. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const F = wallFace(ring[(i + n - 1) % n], p);
    const G = wallFace(p, ring[(i + 1) % n]);
    // The outline runs clockwise from above, so the facade normals point inward.
    const [ax, az] = F.normal;
    const [bx, bz] = G.normal;
    const k = Math.max(0.45, 1 + ax * bx + az * bz);
    return [p[0] - ((ax + bx) * d) / k, p[1] - ((az + bz) * d) / k];
  });
}

const slab = (out, slot, ring, d, y0, y1, color, options = {}) =>
  extrude(out, slot, grow(ring, d), y0, y1, color, { bottom: true, ...options });

/** Sloping cove between two offsets of a ring. */
function cove(out, ring, d0, y0, d1, y1, color) {
  const a = grow(ring, d0);
  const b = grow(ring, d1);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    quad4(
      out,
      'trim',
      [a[j][0], y0, a[j][1]],
      [a[i][0], y0, a[i][1]],
      [b[i][0], y1, b[i][1]],
      [b[j][0], y1, b[j][1]],
      color,
    );
  }
}

function column(out, x, z, y0, y1, r, lv) {
  const sides = lv > 2 ? 10 : lv > 1 ? 7 : 4;
  if (lv > 1) {
    abox(out, 'trim', [x - r * 1.45, y0, z - r * 1.45], [x + r * 1.45, y0 + r, z + r * 1.45], pale);
    abox(out, 'trim', [x - r * 1.5, y1 - r, z - r * 1.5], [x + r * 1.5, y1, z + r * 1.5], pale);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y0 + r, r * 1.06, r * 1.06],
        [y1 - r * 1.9, r * 0.9, r * 0.9],
        [y1 - r, r * 1.3, r * 1.3],
      ],
      sides,
      pale,
      { capTop: false },
    );
  } else
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y0, r, r],
        [y1, r, r],
      ],
      sides,
      pale,
      { capTop: false, rotation: Math.PI / 4 },
    );
}

/** Balustrade: rails with turned posts between them. */
function balusters(out, F, u0, u1, y, height, d, lv) {
  if (lv < 2) {
    fbox(out, 'trim', F, u0, u1, y, y + height, d - 0.08, d + 0.08, pale, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u0, u1, y, y + 0.14, d - 0.13, d + 0.13, pale, { bottom: true });
  fbox(out, 'trim', F, u0, u1, y + height - 0.15, y + height, d - 0.14, d + 0.14, pale, {
    bottom: true,
  });
  const n = Math.max(2, Math.round((u1 - u0) / (lv > 2 ? 0.26 : 0.5)));
  for (let k = 0; k < n; k++) {
    const p = F.P(u0 + ((k + 0.5) * (u1 - u0)) / n, 0, d);
    if (lv > 2)
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [y + 0.14, 0.05, 0.05],
          [y + 0.14 + (height - 0.29) * 0.35, 0.085, 0.085],
          [y + height - 0.15, 0.045, 0.045],
        ],
        4,
        cream,
        { capTop: false, rotation: Math.PI / 4 },
      );
    else
      fbox(
        out,
        'trim',
        F,
        u0 + ((k + 0.3) * (u1 - u0)) / n,
        u0 + ((k + 0.7) * (u1 - u0)) / n,
        y + 0.1,
        y + height - 0.12,
        d - 0.06,
        d + 0.06,
        cream,
      );
  }
}

/** Tall window with closed green shutters in a plain surround. */
function shutter(out, F, u, y, w, h, lv, d = 0) {
  if (lv > 1) {
    fbox(
      out,
      'trim',
      F,
      u - w / 2 - 0.28,
      u + w / 2 + 0.28,
      y - 0.12,
      y + h + 0.3,
      d - 0.4,
      d + 0.1,
      pale,
      {
        bottom: true,
      },
    );
    fbox(out, 'trim', F, u - 0.2, u + 0.2, y + h + 0.05, y + h + 0.55, d, d + 0.22, pale, {
      bottom: true,
    });
    fbox(
      out,
      'trim',
      F,
      u - w / 2 - 0.4,
      u + w / 2 + 0.4,
      y - 0.3,
      y - 0.12,
      d - 0.2,
      d + 0.24,
      pale,
      {
        bottom: true,
      },
    );
  }
  const p = lv > 1 ? d + 0.14 : d + 0.05;
  quad4(
    out,
    'shutter',
    F.P(u - w / 2, y, p),
    F.P(u + w / 2, y, p),
    F.P(u + w / 2, y + h, p),
    F.P(u - w / 2, y + h, p),
    green,
  );
  if (lv < 3) return;
  fbox(out, 'shutter', F, u - 0.04, u + 0.04, y, y + h, p, p + 0.05, greenDark);
  const n = Math.round(h / 0.21);
  for (let k = 0; k < n; k++)
    for (const s of [-1, 1])
      fbox(
        out,
        'shutter',
        F,
        u + (s * w) / 4 - w * 0.19,
        u + (s * w) / 4 + w * 0.19,
        y + ((k + 0.25) * h) / n,
        y + ((k + 0.72) * h) / n,
        p,
        p + 0.035,
        greenDark,
      );
}

/** Arched window with a brown frame and a dark green head, as in the gallery. */
function arched(out, F, u, y, w, h, lv, d = 0.04) {
  opening(out, F, u, y, w, h, {
    head: lv > 0 ? 'round' : 'flat',
    glass: pane,
    frame: pale,
    frameWidth: lv > 1 ? 0.2 : 0,
    frameDepth: d + 0.1,
    sill: false,
    d,
  });
  if (lv < 2) return;
  const spring = y + h - w / 2;
  for (const s of lv > 2 ? [-1, -0.34, 0.34, 1] : [-1, 1])
    fbox(
      out,
      'shutter',
      F,
      u + (s * w) / 2 - 0.07 * (s > 0.9 ? 2 : s < -0.9 ? 0 : 1),
      u + (s * w) / 2 + 0.07 * (s > 0.9 ? 0 : s < -0.9 ? 2 : 1),
      y,
      spring,
      d,
      d + 0.07,
      wood,
    );
  fbox(out, 'shutter', F, u - w / 2, u + w / 2, spring - 0.12, spring + 0.1, d, d + 0.08, wood);
  const fanHead = Array.from({ length: 7 }, (_, k) => {
    const a = (Math.PI * k) / 6;
    return F.P(u + Math.cos(a) * w * 0.44, spring + 0.1 + Math.sin(a) * w * 0.4, d + 0.05);
  });
  fan(out, 'shutter', fanHead, greenDark);
}

function basement(out, F, u, w, lv) {
  if (lv < 2) return;
  opening(out, F, u, 0.3, w, 1.55, {
    head: 'tudor',
    glass: pane,
    frame: pale,
    frameWidth: 0.16,
    frameDepth: 0.1,
    sill: false,
    mullions: lv > 2 ? 4 : 1,
    mullionColor: iron,
    rise: 0.3,
  });
}

/** Wall with one arched opening, both faces with its reveal. */
function portal(out, F, length, y0, y1, thick, u, half, spring, rise, steps) {
  const head = Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / steps;
    return [u + Math.cos(a) * half, spring + Math.sin(a) * rise];
  });
  const both = (points) => {
    quad4(out, 'wall', ...points.map(([a, y]) => F.P(a, y, 0)), cream);
    quad4(out, 'wall', ...points.map(([a, y]) => F.P(a, y, -thick)).reverse(), soft);
  };
  for (const [a, b] of [
    [0, u - half],
    [u + half, length],
  ])
    both([
      [a, y0],
      [b, y0],
      [b, y1],
      [a, y1],
    ]);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [head[i], head[i + 1]];
    both([a, b, [b[0], y1], [a[0], y1]]);
    quad4(out, 'wall', F.P(...a, -thick), F.P(...b, -thick), F.P(...b, 0), F.P(...a, 0), soft);
  }
  for (const s of [-1, 1]) {
    const q = [
      F.P(u + s * half, y0, 0),
      F.P(u + s * half, y0, -thick),
      F.P(u + s * half, spring, -thick),
      F.P(u + s * half, spring, 0),
    ];
    quad4(out, 'wall', ...(s < 0 ? q : q.reverse()), soft);
  }
}

/** Bronze lamp bearer on its pedestal. */
function lampBearer(out, x, z, lv) {
  if (lv < 2) return;
  const n = lv > 2 ? 8 : 5;
  abox(out, 'bronze', [x - 0.5, -0.6, z - 0.5], [x + 0.5, 0.25, z + 0.5], patina);
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [0.25, 0.4, 0.4],
      [1.3, 0.3, 0.3],
      [1.45, 0.42, 0.42],
    ],
    n,
    patina,
  );
  lathe(
    out,
    'bronze',
    [x, z],
    [
      [1.45, 0.14, 0.14],
      [2.15, 0.17, 0.17],
      [2.25, 0.32, 0.3],
      [2.65, 0.2, 0.18],
      [2.95, 0.27, 0.2],
      [3.05, 0.09, 0.09],
      [3.12, 0.13, 0.13],
      [3.35, 0.1, 0.1],
    ],
    n,
    patina,
  );
  beam(out, 'bronze', [x - 0.36, 1.45, z + 0.1], [x - 0.36, 3.75, z + 0.1], 0.07, 0.07, patina);
  beam(out, 'bronze', [x - 0.22, 2.85, z], [x - 0.36, 2.7, z + 0.1], 0.1, 0.1, patina);
  lathe(
    out,
    'bronze',
    [x - 0.36, z + 0.1],
    [
      [3.75, 0.09, 0.09],
      [4.25, 0.17, 0.17],
      [4.32, 0.2, 0.2],
      [4.62, 0.03, 0.03],
    ],
    6,
    patina,
  );
}

/** Round portico with paired columns, an arched front and a balcony, and the marble stair. */
function portico(out, lv) {
  const z0 = 7.6;
  const steps = lv > 2 ? 18 : lv > 1 ? 12 : lv ? 8 : 6;
  const arc = (a, b) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = Math.PI - (Math.PI * i) / steps;
      return [VX + Math.cos(t) * a, z0 + Math.sin(t) * b];
    });
  const drum = (a, b, y0, y1, color, top = 'trim') =>
    extrude(out, 'trim', arc(a, b), y0, y1, color, { bottom: true, topSlot: top });
  drum(3.45, 2.5, FOOT, FLOOR, soft);
  const outer = arc(3.25, 2.3);
  const inner = arc(2.8, 1.9);
  const low = (x) => {
    const u = Math.abs(x - VX);
    return u < 1.72 ? 6.35 + Math.sqrt(1 - (u / 1.72) ** 2) * 1.25 : 6.6;
  };
  for (let i = 0; i < steps; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i], inner[i + 1]];
    const [ya, yb] = [low(a[0]), low(b[0])];
    quad4(out, 'trim', [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], 8, b[1]], [a[0], 8, a[1]], pale);
    quad4(out, 'trim', [d[0], yb, d[1]], [c[0], ya, c[1]], [c[0], 8, c[1]], [d[0], 8, d[1]], soft);
    quad4(
      out,
      'trim',
      [c[0], ya, c[1]],
      [d[0], yb, d[1]],
      [b[0], yb, b[1]],
      [a[0], ya, a[1]],
      soft,
    );
  }
  drum(3.65, 2.75, 7.95, 8.3, pale);
  const at = (dx, a = 3.02, b = 2.1) => [
    VX + dx,
    z0 + b * Math.sqrt(Math.max(0, 1 - (dx / a) ** 2)),
  ];
  for (const dx of lv > 1 ? [-2.78, -2.42, -1.92, 1.92, 2.42, 2.78] : [-2.2, 2.2]) {
    const [x, z] = at(dx);
    if (lv > 1) abox(out, 'trim', [x - 0.24, FLOOR, z - 0.24], [x + 0.24, 3.55, z + 0.24], pale);
    column(out, x, z, lv > 1 ? 3.55 : FLOOR, 6.62, 0.2, lv);
  }
  // Balcony: solid ends, balusters and a half-round crest in the middle.
  const rail = arc(3.4, 2.5);
  for (let i = 0; i < steps; i++) {
    const F = wallFace(rail[i], rail[i + 1]);
    fbox(out, 'trim', F, 0, F.length, 8.3, 9.15, -0.16, 0, pale);
  }
  const C = facade([VX - 1.35, z0 + 2.62], [1, 0]);
  const crest = Array.from({ length: 9 }, (_, i) => {
    const a = (Math.PI * i) / 8;
    return [1.35 + Math.cos(a) * 1.35, 8.35 + Math.sin(a) * 1.3];
  });
  if (lv) {
    fan(
      out,
      'trim',
      crest.map(([u, y]) => C.P(u, y, 0.06)),
      pale,
    );
    fan(out, 'trim', crest.map(([u, y]) => C.P(u, y, -0.24)).reverse(), pale);
    for (let i = 0; i < 8; i++) {
      const [a, b] = [crest[i], crest[i + 1]];
      quad4(
        out,
        'trim',
        C.P(...a, 0.06),
        C.P(...a, -0.24),
        C.P(...b, -0.24),
        C.P(...b, 0.06),
        pale,
      );
    }
  }
  // Marble stair, wider at its foot, between curved cheeks.
  const zt = z0 + 2.35;
  const run = 4.4;
  const n = lv > 2 ? 16 : lv > 1 ? 9 : lv ? 4 : 2;
  for (let k = 0; k < n; k++) {
    const w = 1.95 + (1.2 * (k + 1)) / n;
    abox(
      out,
      'trim',
      [VX - w, FOOT, zt + (run * k) / n - (k ? 0 : 0.3)],
      [VX + w, FLOOR - (FLOOR * (k + 0.5)) / n - 0.02, zt + (run * (k + 1)) / n],
      marble,
      { bottom: false },
    );
  }
  for (const s of [-1, 1]) {
    const a = [VX + s * 2.05, zt - 0.2];
    const m = [VX + s * 2.5, zt + run * 0.55];
    const b = [VX + s * 3.4, zt + run + 0.1];
    const ys = [3.75, 2.2, 1.05];
    [
      [a, m, ys[0], ys[1]],
      [m, b, ys[1], ys[2]],
    ].forEach(([p, q, y0, y1]) => {
      const F = s < 0 ? wallFace(p, q) : wallFace(q, p);
      const [ya, yb] = s < 0 ? [y0, y1] : [y1, y0];
      const L = F.length;
      for (const [d, flip] of [
        [0.2, 0],
        [-0.2, 1],
      ]) {
        const q4 = [F.P(0, FOOT, d), F.P(L, FOOT, d), F.P(L, yb, d), F.P(0, ya, d)];
        quad4(out, 'trim', ...(flip ? q4.reverse() : q4), pale);
      }
      quad4(
        out,
        'trim',
        F.P(0, ya, 0.26),
        F.P(L, yb, 0.26),
        F.P(L, yb, -0.26),
        F.P(0, ya, -0.26),
        pale,
      );
      for (const u of [0, L]) {
        const y = u ? yb : ya;
        const e = [F.P(u, FOOT, 0.2), F.P(u, FOOT, -0.2), F.P(u, y, -0.2), F.P(u, y, 0.2)];
        quad4(out, 'trim', ...(u ? e : e.reverse()), pale);
      }
    });
    if (lv > 1)
      lathe(
        out,
        'trim',
        [b[0], b[1]],
        [
          [FOOT, 0.34, 0.34],
          [1.05, 0.34, 0.34],
          [1.12, 0.42, 0.42],
          [1.28, 0.42, 0.42],
        ],
        8,
        pale,
      );
    lampBearer(out, VX + s * 4.7, 13.4, lv);
  }
}

function villaBlock(out, lv) {
  const ring = villa;
  const notch = ring.slice();
  // Recess behind the portico and the loggia above it.
  const at = notch.findIndex(([x, z]) => z === 7.6 && x > VX);
  if (lv) notch.splice(at + 1, 0, [VX + 3, 7.6], [VX + 3, 5.8], [VX - 3, 5.8], [VX - 3, 7.6]);
  extrude(out, 'wall', ring, FOOT, FLOOR, cream, { top: false });
  extrude(out, 'wall', notch, FLOOR, WALL, cream, { top: false });
  if (lv) {
    const F = facade([VX - 3, 7.6], [1, 0]);
    const n = lv > 1 ? 10 : 6;
    portal(out, F, 6, FLOOR, 8.1, 0.45, 3, 1.7, 5.9, 0.6, n);
    portal(out, F, 6, 8.1, WALL, 0.45, 3, 2.4, 10.7, 1.05, n);
    abox(out, 'trim', [VX - 3, 7.95, 5.8], [VX + 3, 8.1, 7.6], deck);
    abox(out, 'trim', [VX - 3, FLOOR - 0.1, 5.8], [VX + 3, FLOOR, 7.6], deck);
    abox(out, 'trim', [VX - 3, WALL - 0.12, 5.8], [VX + 3, WALL, 7.6], soft);
    const B = facade([VX - 3, 5.8], [1, 0]);
    opening(out, B, 3, FLOOR, 3, 3.1, {
      glass: pane,
      frame: pale,
      frameWidth: lv > 1 ? 0.2 : 0,
      sill: false,
      mullions: lv > 1 ? 3 : 0,
      transoms: lv > 1 ? 1 : 0,
      mullionColor: soft,
    });
    if (lv > 1) {
      opening(out, B, 3, 8.1, 2, 2.9, { glass: pane, frame: pale, sill: false, mullions: 1 });
      for (const s of [-1, 1]) {
        column(out, VX + s * 2.05, 7.4, 8.3, 10.75, 0.15, lv);
        column(out, VX + s * 3.35, 7.72, 8.35, WALL - 0.02, 0.26, lv);
      }
    }
  }
  if (lv > 0) {
    slab(out, 'trim', ring, 0.12, 2.42, 2.62, pale);
    slab(out, 'trim', ring, 0.1, WALL - 0.85, WALL - 0.7, pale);
  }
  // Deep eaves that follow the bays, attic parapet and the crest over the entrance.
  cove(out, ring, 0, WALL - 0.4, 0.95, WALL + 0.55, eave);
  slab(out, 'trim', ring, 1.1, WALL + 0.55, WALL + 0.88, pale, { topSlot: 'roof', topColor: deck });
  extrude(out, 'wall', grow(ring, -0.45), WALL + 0.8, WALL + 1.65, cream, {
    topSlot: 'roof',
    topColor: deck,
  });
  for (const s of [-1, 1]) {
    const x = VX + s * 6.1;
    if (lv) {
      const hump = facade([x - 1.9, 8.95], [1, 0]);
      const top = Array.from({ length: 7 }, (_, i) => {
        const a = (Math.PI * i) / 6;
        return [1.9 + Math.cos(a) * 1.9, WALL + 1.6 + Math.sin(a) * 0.6];
      });
      fan(
        out,
        'wall',
        top.map(([u, y]) => hump.P(u, y, 0)),
        cream,
      );
      fan(out, 'wall', top.map(([u, y]) => hump.P(u, y, -0.8)).reverse(), cream);
      for (let i = 0; i < 6; i++)
        quad4(
          out,
          'trim',
          hump.P(...top[i], 0),
          hump.P(...top[i], -0.8),
          hump.P(...top[i + 1], -0.8),
          hump.P(...top[i + 1], 0),
          pale,
        );
    }
    beam(
      out,
      'bronze',
      [VX + s * 8.2, WALL + 1.6, 7.2],
      [VX + s * 8.2, 19, 7.2],
      lv > 1 ? 0.1 : 0.16,
      lv > 1 ? 0.1 : 0.16,
      deck,
    );
  }
  const y = WALL + 0.85;
  if (lv) {
    for (const s of [-1, 1])
      abox(out, 'wall', [VX + s * 1.75 - 0.6, y, 6.7], [VX + s * 1.75 + 0.6, y + 1.35, 7.7], cream);
    const n = lv > 1 ? 8 : 4;
    const F = facade([VX, 7.7], [1, 0]);
    for (let i = 0; i < n; i++) {
      const u = (k) => -2.35 + (4.7 * k) / n;
      const t = (k) => y + 1.75 + 0.42 * Math.cos(((u(k) / 2.35) * Math.PI) / 2);
      const [a, b] = [i, i + 1];
      quad4(
        out,
        'wall',
        F.P(u(a), y + 1.2, 0),
        F.P(u(b), y + 1.2, 0),
        F.P(u(b), t(b), 0),
        F.P(u(a), t(a), 0),
        cream,
      );
      quad4(
        out,
        'wall',
        F.P(u(b), y + 1.2, -1),
        F.P(u(a), y + 1.2, -1),
        F.P(u(a), t(a), -1),
        F.P(u(b), t(b), -1),
        cream,
      );
      quad4(
        out,
        'trim',
        F.P(u(a), t(a), 0.35),
        F.P(u(b), t(b), 0.35),
        F.P(u(b), t(b), -1.25),
        F.P(u(a), t(a), -1.25),
        deck,
      );
      quad4(
        out,
        'trim',
        F.P(u(a), t(a) - 0.2, 0.35),
        F.P(u(b), t(b) - 0.2, 0.35),
        F.P(u(b), t(b), 0.35),
        F.P(u(a), t(a), 0.35),
        pale,
      );
      quad4(
        out,
        'trim',
        F.P(u(b), t(b) - 0.2, -1.25),
        F.P(u(a), t(a) - 0.2, -1.25),
        F.P(u(a), t(a), -1.25),
        F.P(u(b), t(b), -1.25),
        pale,
      );
      quad4(
        out,
        'trim',
        F.P(u(a), t(a) - 0.2, -1.25),
        F.P(u(b), t(b) - 0.2, -1.25),
        F.P(u(b), t(b) - 0.2, 0.35),
        F.P(u(a), t(a) - 0.2, 0.35),
        eave,
      );
    }
    quad4(
      out,
      'wall',
      F.P(-2.35, y + 1.2, -1),
      F.P(2.35, y + 1.2, -1),
      F.P(2.35, y + 1.2, 0),
      F.P(-2.35, y + 1.2, 0),
      soft,
    );
    for (const s of [-1, 1]) {
      const q = [
        F.P(s * 2.35, y + 1.2, 0),
        F.P(s * 2.35, y + 1.2, -1),
        F.P(s * 2.35, y + 1.75, -1),
        F.P(s * 2.35, y + 1.75, 0),
      ];
      quad4(out, 'wall', ...(s > 0 ? q : q.reverse()), cream);
    }
  } else abox(out, 'wall', [VX - 2.3, y, 6.7], [VX + 2.3, y + 2, 7.7], cream, { bottom: false });
  // Bay windows: shuttered on both floors, an iron balcony above, a low window in the base.
  for (const s of [-1, 1]) {
    const F = facade([VX + s * 6.1, 9.35], [1, 0]);
    shutter(out, F, 0, 3.75, 1.65, 2.6, lv);
    shutter(out, F, 0, 8.3, 1.65, 3, lv);
    basement(out, F, 0, 1.6, lv);
    if (lv > 1) {
      fbox(out, 'trim', F, -1.35, 1.35, 7.85, 8.2, -0.4, 0.75, pale, { bottom: true });
      fbox(out, 'trim', F, -1.2, 1.2, 7.3, 7.85, -0.4, 0.4, pale, { bottom: true });
      fbox(out, 'bronze', F, -1.32, 1.32, 9.12, 9.2, 0.66, 0.73, iron, { bottom: true });
      fbox(out, 'bronze', F, -1.32, 1.32, 8.3, 8.36, 0.66, 0.73, iron, { bottom: true });
      const n = lv > 2 ? 15 : 7;
      for (let k = 0; k <= n; k++) {
        const u = -1.29 + (2.58 * k) / n;
        fbox(out, 'bronze', F, u - 0.025, u + 0.025, 8.2, 9.14, 0.67, 0.72, iron);
      }
      for (const e of [-1.3, 1.3]) {
        fbox(out, 'bronze', F, e - 0.03, e + 0.03, 9.12, 9.2, 0, 0.7, iron, { bottom: true });
        for (const d of [0.2, 0.45])
          fbox(out, 'bronze', F, e - 0.025, e + 0.025, 8.2, 9.14, d - 0.025, d + 0.025, iron);
      }
    }
  }
  // Other sides: the same two rows; three tall stair windows in the bow.
  const side = (F, spots) => {
    for (const u of spots) {
      shutter(out, F, u, 3.75, 1.4, 2.5, lv);
      shutter(out, F, u, 8.3, 1.4, 2.7, lv);
      basement(out, F, u, 1.3, lv);
    }
  };
  const left = VX - HALF;
  if (lv) {
    side(facade([left, -10.4], [0, 1]), [1.8, 4.9, 15.6]);
    side(facade([-20.6, -10.4], [-1, 0]), [1.9, 4.5]);
    side(facade([-11.8, -12.5], [-1, 0]), [1.6, 4.4, 7.2]);
    side(facade([-6, -10.4], [-1, 0]), [1.6, 4.2]);
    const E = facade([VX + HALF, 8.1], [0, -1]);
    for (const u of [2, 4.6]) {
      shutter(out, E, u, 3.75, 1.4, 2.5, lv);
      shutter(out, E, u, 8.3, 1.4, 2.7, lv);
    }
    for (const u of [8.6, 11.8]) shutter(out, E, u, 8.6, 1.4, 2.4, lv);
    const bow = [
      [left - 1.6, -1.8, left - 1.6, 0.6],
      [left - 0.9, -2.9, left - 1.6, -1.8],
      [left - 1.6, 0.6, left - 0.9, 1.5],
    ];
    bow.forEach(([x0, z0, x1, z1], i) => {
      const F = wallFace([x0, z0], [x1, z1]);
      arched(out, F, F.length / 2, 4.4, i ? 0.75 : 1.4, 5.2, lv);
    });
  }
}

const G = { x0: VX + HALF, x1: 12.8, front: 1.5, back: -5.9, c: 0.55, p: 2.87, floor: 2.8 };

/** Gallery: arched windows between half columns over an open passage. */
function gallery(out, lv) {
  const { x0, x1, front: zf, back: zb, c, p, floor } = G;
  const [a, b] = [c - 1.5 * p, c + 1.5 * p];
  abox(out, 'wall', [x0 - 0.2, FOOT, zb], [a, floor, zf], cream, { bottom: false });
  abox(out, 'wall', [b, FOOT, zb], [x1 + 0.2, floor, zf], cream, { bottom: false });
  abox(out, 'wall', [x0 - 0.2, floor - 0.45, zb], [x1 + 0.2, 7.1, zf], cream);
  for (const [F, m] of [
    [facade([0, zf], [1, 0]), 1],
    [facade([0, zb], [-1, 0]), -1],
  ]) {
    const span = (s, e, ...rest) => (m > 0 ? [s, e, ...rest] : [-e, -s, ...rest]);
    const box = (slot, s, e, ...rest) => fbox(out, slot, F, ...span(s, e, ...rest));
    box('trim', x0, x1, 7, 7.35, -0.3, 0.42, pale, { bottom: true });
    if (lv > 1) box('trim', x0, x1, 6.65, 7, -0.1, 0.24, pale, { bottom: true });
    if (lv) box('trim', x0, x1, floor - 0.12, floor + 0.1, -0.1, 0.16, pale, { bottom: true });
    // Parapet: balusters beside the round crest, plain elsewhere.
    const bays = [
      [c - 1.5 * p, c - 0.62 * p],
      [c + 0.62 * p, c + 1.5 * p],
    ];
    box('trim', x0, bays[0][0], 7.35, 8, -0.3, 0.1, cream);
    box('trim', bays[1][1], x1, 7.35, 8, -0.3, 0.1, cream);
    for (const [s, e] of bays) balusters(out, F, ...span(s, e), 7.35, 0.65, -0.1, lv);
    const crest = Array.from({ length: 9 }, (_, i) => {
      const t = (Math.PI * i) / 8;
      return [m * c + Math.cos(t) * 1.75, 7.6 + Math.sin(t) * 1.05];
    });
    crest.push([m * c - 1.75, 7.35], [m * c + 1.75, 7.35]);
    fan(
      out,
      'trim',
      crest.map(([u, y]) => F.P(u, y, 0.2)),
      pale,
    );
    fan(out, 'trim', crest.map(([u, y]) => F.P(u, y, -0.35)).reverse(), pale);
    for (let i = 0; i < 10; i++) {
      const [q, r] = [crest[i], crest[i + 1]];
      if (i !== 9)
        quad4(
          out,
          'trim',
          F.P(...q, 0.2),
          F.P(...q, -0.35),
          F.P(...r, -0.35),
          F.P(...r, 0.2),
          pale,
        );
    }
    const ends = [
      [(x0 + a) / 2 - 0.1, 2.5],
      [7.6, 2.5],
    ];
    for (const [u, w] of ends)
      if (lv) {
        const U = m * u;
        const T = [
          [U - w / 2 - 0.3, 8],
          [U + w / 2 + 0.3, 8],
          [U, 8.75],
        ];
        tri(out, 'trim', ...T.map(([q, y]) => F.P(q, y, 0.14)), pale);
        tri(out, 'trim', ...T.map(([q, y]) => F.P(q, y, -0.35)).reverse(), pale);
        quad4(
          out,
          'trim',
          F.P(...T[1], 0.14),
          F.P(...T[1], -0.35),
          F.P(...T[2], -0.35),
          F.P(...T[2], 0.14),
          pale,
        );
        quad4(
          out,
          'trim',
          F.P(...T[2], 0.14),
          F.P(...T[2], -0.35),
          F.P(...T[0], -0.35),
          F.P(...T[0], 0.14),
          pale,
        );
      }
    const windows = [ends[0][0], c - p, c, c + p, ends[1][0]];
    for (const u of windows) {
      arched(out, F, m * u, 3.1, lv > 1 ? 1.85 : 1.7, 3.1, lv);
      if (lv > 1) {
        box('trim', u - 1.05, u + 1.05, 2.82, 3.02, 0, 0.42, pale, { bottom: true });
        balusters(out, F, m * u - 1.02, m * u + 1.02, 3.02, 0.85, 0.3, lv);
      }
    }
    if (!lv) return;
    const columns = [a - 0.36, a + 0.32, c - p / 2, c + p / 2, b - 0.32, b + 0.36];
    for (const u of columns) {
      const q = F.P(m * u, 0, 0.12);
      if (lv > 1) box('trim', u - 0.27, u + 0.27, floor + 0.1, 3.75, -0.1, 0.4, pale);
      column(out, q[0], q[2], lv > 1 ? 3.75 : floor, 6.68, 0.2, lv);
    }
    // Columns of the open passage.
    for (const u of [c - p / 2, c + p / 2]) {
      const q = F.P(m * u, 0, -0.3);
      abox(out, 'trim', [q[0] - 0.36, FOOT, q[2] - 0.36], [q[0] + 0.36, 0.75, q[2] + 0.36], soft, {
        bottom: false,
      });
      column(out, q[0], q[2], 0.75, floor - 0.44, 0.24, lv);
    }
  }
}

const W = [
  [12.8, 5.2],
  [12.8, -5.9],
  [17, -5.9],
  [17, -7.9],
  [25.9, -7.9],
  [25.9, -3.3],
  [30.2, -3.3],
  [30.2, 1.6],
  [25.9, 1.6],
  [25.9, 5.2],
].reverse();

/** Pavilion with the carriage porch and a set-back upper floor under deep eaves. */
function pavilion(out, lv) {
  const ring = W.slice().reverse();
  extrude(out, 'wall', ring, FOOT, 7.1, cream, { top: false });
  slab(out, 'trim', ring, 0.35, 7.1, 7.35, pale, { topSlot: 'roof', topColor: deck });
  if (lv) {
    slab(out, 'trim', ring, 0.12, 2.68, 2.9, pale);
    slab(out, 'trim', ring, 0.1, 6.55, 6.75, pale);
  }
  extrude(out, 'wall', grow(ring, 0.05), 7.3, 8, cream, { topSlot: 'roof', topColor: deck });
  // Porch on four corner piers.
  const [x0, x1, z0, z1] = [16.7, 25.4, 5.2, 11.2];
  const floor = 0.5;
  abox(out, 'trim', [x0 - 0.15, FOOT, z0 - 0.2], [x1 + 0.15, floor, z1 + 0.15], soft, {
    bottom: false,
  });
  const n = lv > 1 ? 10 : 6;
  const faces = [
    [facade([x0, z1], [1, 0]), x1 - x0, 2.35],
    [facade([x0, z0], [0, 1]), z1 - z0, 1.9],
    [facade([x1, z1], [0, -1]), z1 - z0, 1.9],
  ];
  const balcony = [
    [x1, z1],
    [x0, z1],
    [x0, z0],
    [x1, z0],
  ];
  for (const [F, L, half] of faces) {
    if (lv) portal(out, F, L, floor, 6.3, 0.55, L / 2, half, 4.75, 1.15, n);
    else
      for (const [s, e] of [
        [0, 1.6],
        [L - 1.6, L],
      ])
        fbox(out, 'wall', F, s, e, floor, 6.3, -0.55, 0, cream);
    if (lv > 1) {
      const us = L > 7 ? [0.5, 1.45, L - 1.45, L - 0.5] : [0.5, L - 0.5];
      for (const u of us) {
        const q = F.P(u, 0, 0.18);
        fbox(out, 'trim', F, u - 0.4, u + 0.4, FOOT, 1.65, -0.2, 0.55, pale);
        column(out, q[0], q[2], 1.65, 6.28, 0.26, lv);
      }
      if (L > 7) balusters(out, F, L / 2 - half, L / 2 + half, floor, 0.95, -0.25, lv);
    }
    if (lv) {
      balusters(out, F, 0.7, L - 0.7, 7.5, 0.72, 0.22, lv);
      for (const u of [0.35, L - 0.35]) {
        fbox(out, 'trim', F, u - 0.32, u + 0.32, 7.45, 8.25, 0, 0.45, pale);
        const q = F.P(u, 0, 0.2);
        if (lv > 1)
          lathe(
            out,
            'trim',
            [q[0], q[2]],
            [
              [8.25, 0.12, 0.12],
              [8.45, 0.24, 0.24],
              [8.75, 0.16, 0.16],
              [8.8, 0.26, 0.26],
            ],
            lv > 2 ? 8 : 5,
            pale,
          );
      }
    }
  }
  slab(out, 'trim', balcony, 0.25, 6.3, 7.1, pale);
  slab(out, 'trim', balcony, 0.6, 7.1, 7.48, pale, { topSlot: 'roof', topColor: deck });
  if (lv) arched(out, facade([x0, z0], [1, 0]), 4.35, floor + 0.1, 2.6, 4.6, lv);
  // Set-back upper floor.
  const U = [
    [24.6, 9.8],
    [17.7, 9.8],
    [17.7, -7],
    [24.6, -7],
  ];
  extrude(out, 'wall', U, 7.3, 9.8, cream, { top: false });
  cove(out, U, 0, 9.55, 0.95, 9.95, eave);
  slab(out, 'trim', U, 1.1, 9.95, 10.3, pale, { topSlot: 'roof', topColor: deck });
  extrude(out, 'wall', grow(U, 0.5), 10.28, 10.52, pale, { topSlot: 'roof', topColor: deck });
  if (lv) {
    const row = (F, us) => {
      for (const u of us)
        opening(out, F, u, 8.35, 0.75, 0.85, {
          glass: pane,
          frame: pale,
          frameWidth: lv > 1 ? 0.12 : 0,
          sill: false,
          mullions: lv > 2 ? 1 : 0,
          transoms: lv > 2 ? 1 : 0,
        });
    };
    row(facade([17.7, 9.8], [1, 0]), [1.1, 2.75, 3.45, 4.15, 5.8]);
    row(facade([17.7, -7], [0, 1]), [2, 3, 7, 8, 12.5, 13.5]);
    row(facade([24.6, 9.8], [0, -1]), [3.3, 4.3, 8.8, 9.8, 13.8, 14.8]);
    row(facade([24.6, -7], [-1, 0]), [1.2, 3.1, 3.8, 5.7]);
    // Arched windows of the main floor.
    const main = (F, us) => {
      for (const u of us) {
        arched(out, F, u, 3.2, 1.45, 2.75, lv);
        if (lv > 1) {
          fbox(out, 'trim', F, u - 0.95, u + 0.95, 2.92, 3.08, 0, 0.42, pale, { bottom: true });
          balusters(out, F, u - 0.92, u + 0.92, 3.08, 0.8, 0.3, lv);
        }
        if (lv > 2)
          fbox(out, 'trim', F, u - 0.8, u + 0.8, 0.5, 2.2, 0, 0.07, pale, { bottom: true });
      }
    };
    main(facade([12.8, 5.2], [1, 0]), [1.95]);
    main(facade([12.8, 1.5], [0, 1]), [1.85]);
    main(facade([17, -5.9], [-1, 0]), [2.1]);
    main(facade([25.9, -7.9], [-1, 0]), [1.8, 4.45, 7.1]);
    main(facade([25.9, -3.3], [0, -1]), [2.3]);
    main(facade([30.2, 1.6], [0, -1]), [2.45]);
    main(facade([30.2, -3.3], [-1, 0]), [2.1]);
    main(facade([25.9, 1.6], [1, 0]), [2.15]);
  }
}

function build(out, lv) {
  villaBlock(out, lv);
  portico(out, lv);
  gallery(out, lv);
  pavilion(out, lv);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
