/**
 * Maputo Central Railway Station, in meters: +Y up from the square, +Z the front on the Praça dos
 * Trabalhadores, +X to the right of someone facing it. The plan is OpenStreetMap way 248970809;
 * heights, bays and colors are read from open photographs (reference-rights/open-review.md).
 */
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86, metallic: 0 },
  cream: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74, metallic: 0.1 },
  sheet: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.78, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark timber windows and doors',
    roughness: 0.5,
    metallic: 0.05,
  },
};

const GREEN = rgb('b3cfa9');
const PALE = rgb('ebe8dc');
const WHITE = rgb('f1efe6');
const BAND = rgb('a3c39b');
const PLINTH = rgb('b9a68c');
const FLOOR = rgb('b3aa9c');
const SLATE = rgb('55575b');
const LEAD = rgb('5d5550');
const LEAD_LIGHT = rgb('766d66');
const IRON = rgb('8d9894');
const SHEET = rgb('8b8f8e');
const PANE = rgb('4a4038');
const LIGHT = rgb('9aa7a4');
const SHADE = rgb('5c6257');
const DARK = rgb('3a3634');

const FOOT = -3; // the foundation reaches below the uneven open terrain
const HALF = 37.9; // half of the front
const WING = 24.9; // inner side of the end pavilions
const CENTER = 8.2;
const FRONT = 17.5;
const GALLERY = 10;
const REAR = -6;
const FLOOR1 = 6;

function pane(out, F, u, y0, width, height, color = PANE, d = 0.05) {
  quad4(
    out,
    'glass',
    F.P(u - width / 2, y0, d),
    F.P(u + width / 2, y0, d),
    F.P(u + width / 2, y0 + height, d),
    F.P(u - width / 2, y0 + height, d),
    color,
  );
}

/** A window or door as a dark face on a pale surround, both a little proud of the wall. */
function light(out, F, u, y0, width, height, options = {}) {
  const { round = 0, frame = 0.24, d = 0.07, steps = 6, color = PANE } = options;
  const face = (slot, half, low, spring, rise, depth, tone) => {
    const ring = [F.P(u - half, low, depth), F.P(u + half, low, depth)];
    if (rise)
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI;
        ring.push(F.P(u + half * Math.cos(a), spring + rise * Math.sin(a), depth));
      }
    else ring.push(F.P(u + half, spring, depth), F.P(u - half, spring, depth));
    fan(out, slot, ring, tone);
  };
  const half = width / 2;
  const rise = round * half;
  const spring = y0 + height - rise;
  if (frame)
    face(
      'cream',
      half + frame,
      y0 - (y0 > 0.6 ? frame : 0),
      spring + (rise ? 0 : frame),
      rise ? rise + frame : 0,
      d,
      WHITE,
    );
  face('glass', half, y0, spring, rise, frame ? d + 0.06 : d, color);
  if (frame && height > 1.6) {
    // Glazing bars: a middle post and a transom.
    quad4(
      out,
      'cream',
      F.P(u - 0.05, y0, d + 0.1),
      F.P(u + 0.05, y0, d + 0.1),
      F.P(u + 0.05, spring, d + 0.1),
      F.P(u - 0.05, spring, d + 0.1),
      LIGHT,
    );
  }
}

/** Balusters between two rails. */
function balustrade(out, F, u0, u1, y, d, detail, height = 0.95) {
  fbox(out, 'cream', F, u0, u1, y + height - 0.16, y + height, d - 0.14, d + 0.14, WHITE);
  fbox(out, 'cream', F, u0, u1, y, y + 0.14, d - 0.14, d + 0.14, WHITE);
  if (detail < 2) {
    quad4(
      out,
      'cream',
      F.P(u0, y + 0.14, d),
      F.P(u1, y + 0.14, d),
      F.P(u1, y + height - 0.16, d),
      F.P(u0, y + height - 0.16, d),
      PALE,
    );
    return;
  }
  const count = Math.max(2, Math.round((u1 - u0) / 0.34));
  for (let i = 0; i < count; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / count;
    fbox(
      out,
      'cream',
      F,
      u - 0.07,
      u + 0.07,
      y + 0.14,
      y + height - 0.16,
      d - 0.07,
      d + 0.07,
      PALE,
    );
  }
}

/** An open arcade: round arches cut through a wall `depth` thick behind the face. */
function arcade(out, F, u0, u1, count, y0, spring, y1, pier, depth, detail) {
  const bay = (u1 - u0) / count;
  const steps = detail > 1 ? 10 : 6;
  for (let i = 0; i < count; i++) {
    const [a, b] = [u0 + i * bay, u0 + (i + 1) * bay];
    const [l, r] = [a + pier / 2, b - pier / 2];
    const mid = (l + r) / 2;
    const half = (r - l) / 2;
    const curve = Array.from({ length: steps + 1 }, (_, k) => {
      const t = Math.PI - (k / steps) * Math.PI;
      return [mid + half * Math.cos(t), spring + half * Math.sin(t)];
    });
    const flat = (p, d) => F.P(p[0], p[1], d);
    for (const [d, flip] of [
      [0, false],
      [-depth, true],
    ]) {
      const face = (ring) => {
        const q = ring.map((p) => flat(p, d));
        fan(out, 'cream', flip ? q.toReversed() : q, PALE);
      };
      face([
        [a, y0],
        [l, y0],
        [l, spring],
        [a, spring],
      ]);
      face([
        [r, y0],
        [b, y0],
        [b, spring],
        [r, spring],
      ]);
      for (let k = 0; k < steps; k++) {
        const [p, q] = [curve[k], curve[k + 1]];
        const left = k < steps / 2;
        const corner = left ? [a, y1] : [b, y1];
        face([p, q, corner]);
      }
      face([[a, spring], curve[0], [a, y1]]);
      face([curve[steps], [b, spring], [b, y1]]);
      face([curve[steps / 2], [b, y1], [a, y1]]);
    }
    // Soffit and jambs.
    const path = [[l, y0], ...curve, [r, y0]];
    for (let k = 0; k + 1 < path.length; k++) {
      const [p, q] = [path[k], path[k + 1]];
      quad4(out, 'cream', flat(p, -depth), flat(q, -depth), flat(q, 0), flat(p, 0), PALE);
    }
  }
}

/** Hipped or mansard roof: rectangles [x0, x1, z0, z1] at rising heights, closed by the last. */
function tent(out, slot, levels, color) {
  const ring = ([x0, x1, z0, z1, y]) => [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  const rings = levels.map(ring);
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      const [a, b, c, d] = [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]];
      const same = Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2]) < 0.01;
      if (same) tri(out, slot, a, b, c, color);
      else quad4(out, slot, a, b, c, d, color);
    }
  const top = levels.at(-1);
  if (top[1] - top[0] > 0.02 && top[3] - top[2] > 0.02) fan(out, slot, rings.at(-1), color);
}

/** The veranda between the middle block and an end pavilion. */
function veranda(out, side, detail) {
  const [x0, x1] = side < 0 ? [-WING, -CENTER] : [CENTER, WING];
  const F = facade([x0, GALLERY], [1, 0]);
  const W = facade([x0, GALLERY - 3.2], [1, 0]);
  const length = WING - CENTER;
  const bays = 5;
  const step = length / bays;
  abox(out, 'wall', [x0, FOOT, REAR], [x1, 12.4, GALLERY - 3.2], GREEN);
  if (!detail) {
    fbox(out, 'cream', F, 0, length, FOOT, 0.4, -3.2, 0, PALE);
    pane(out, W, length / 2, 0.4, length - 0.4, 4.4, SHADE);
    fbox(out, 'cream', F, 0, length, 4.6, 6.9, -3.2, 0, PALE);
    pane(out, W, length / 2, 6.9, length - 0.4, 3.6, SHADE);
    fbox(out, 'cream', F, 0, length, 10.5, 13, -3.2, 0, PALE);
    return;
  }
  fbox(out, 'base', F, 0, length, FOOT, 0.3, -3.3, 0, FLOOR);
  arcade(out, F, 0, length, bays, 0.3, 2.9, 5.2, 0.95, 0.45, detail);
  fbox(out, 'cream', F, 0, length, 5.2, FLOOR1, -3.3, 0.12, BAND, { bottom: true });
  fbox(out, 'cream', F, 0, length, FLOOR1 - 0.22, FLOOR1, 0, 0.35, WHITE, { bottom: true });
  balustrade(out, F, 0, length, FLOOR1, -0.05, detail);
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(length - 0.22, Math.max(0.22, i * step));
    if (detail > 1) {
      fbox(out, 'cream', F, u - 0.25, u + 0.25, FLOOR1, FLOOR1 + 1.05, -0.3, 0.2, WHITE);
      const [x, , z] = F.P(u, 0, -0.05);
      tube(out, 'cream', [x, FLOOR1 + 1.05, z], [x, 10.35, z], 0.19, WHITE, 8);
      fbox(out, 'cream', F, u - 0.3, u + 0.3, 10.3, 10.6, -0.35, 0.25, WHITE);
      fbox(out, 'cream', F, u - 0.28, u + 0.28, 2.75, 3, -0.2, 0.12, WHITE);
      fbox(out, 'cream', F, u - 0.2, u + 0.2, 3, 5.2, 0, 0.14, PALE);
    } else fbox(out, 'cream', F, u - 0.2, u + 0.2, FLOOR1, 10.6, -0.25, 0.15, WHITE);
  }
  for (let i = 0; i < bays; i++) {
    const u = (i + 0.5) * step;
    if (detail > 1) {
      light(out, W, u, 0.3, 1.25, 3.3, { round: 0.6 });
      light(out, W, u, FLOOR1 + 0.05, 1.15, 3.1, { round: 0.6 });
    } else {
      pane(out, W, u, 0.3, 1.5, 3.3);
      pane(out, W, u, FLOOR1, 1.4, 3.2);
    }
  }
  // Entablature and parapet over the upper columns.
  fbox(out, 'cream', F, 0, length, 10.6, 11.4, -3.3, 0.1, WHITE, { bottom: true });
  fbox(out, 'cream', F, 0, length, 11.4, 11.75, -0.6, 0.55, WHITE, { bottom: true });
  fbox(out, 'cream', F, 0, length, 11.75, 13.05, -0.5, 0.05, PALE);
  if (detail > 1)
    for (let i = 0; i < bays; i++) {
      const [x, , z] = F.P((i + 0.5) * step, 0, -0.45);
      tube(out, 'cream', [x, 13.2, z], [x, 13.2, z + 0.5], 0.34, WHITE, 8);
    }
  tent(
    out,
    'roof',
    [
      [x0 - (side < 0 ? 0 : 0.2), x1 + (side < 0 ? 0.2 : 0), REAR - 0.4, GALLERY - 0.5, 12.4],
      [side < 0 ? x0 + 1 : x0 - 0.2, side < 0 ? x1 + 0.2 : x1 - 1, 2, 2.2, 15.9],
    ],
    SLATE,
  );
}

/** An end pavilion: rusticated below, green above, under a mansard roof. */
function pavilion(out, side, detail) {
  const [x0, x1] = side < 0 ? [-HALF, -WING] : [WING, HALF];
  const [z0, z1] = [-16.3, FRONT];
  abox(out, 'cream', [x0, FOOT, z0], [x1, 5.2, z1], PALE);
  abox(out, 'wall', [x0 + 0.1, 5.2, z0 + 0.1], [x1 - 0.1, 12, z1 - 0.1], GREEN);
  const cap = (y0, y1, reach, color, bottom = true) =>
    abox(out, 'cream', [x0 - reach, y0, z0 - reach], [x1 + reach, y1, z1 + reach], color, {
      bottom,
    });
  if (detail) cap(FLOOR1 - 0.3, FLOOR1, 0.25, WHITE);
  cap(11.6, 12.1, detail > 1 ? 0.25 : 0.4, WHITE);
  if (detail > 1) cap(12.1, 12.45, 0.6, WHITE);
  cap(12.1, 13.4, 0.05, PALE, false);
  tent(
    out,
    'roof',
    [
      [x0 + 0.7, x1 - 0.7, z0 + 0.7, z1 - 0.7, 13],
      [x0 + 2.7, x1 - 2.7, z0 + 2.7, z1 - 2.7, 16.6],
      [x0 + 6.4, x1 - 6.4, z0 + 7, z1 - 7, 17.5],
    ],
    SLATE,
  );
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const fronts = [
    [ring[0], ring[1], 3, true],
    [ring[2], ring[3], 3, false],
    [side < 0 ? ring[3] : ring[1], side < 0 ? ring[0] : ring[2], 7, false],
  ];
  for (const [a, b, bays, main] of fronts) {
    const F = wallFace(a, b);
    for (let i = 0; i < bays; i++) {
      const middle = i === (bays - 1) / 2;
      const u = main ? F.length / 2 + (i - 1) * 4.15 : ((i + 0.5) * F.length) / bays;
      if (!detail) {
        pane(out, F, u, 1, 1.6, 3.2);
        pane(out, F, u, 7, 1.6, 3.4);
      } else if (detail === 1) {
        pane(out, F, u, middle && main ? 0.4 : 1.2, 1.7, middle && main ? 3.9 : 2.9);
        pane(out, F, u, 7, 1.5, 3.4);
      } else {
        const door = middle && main;
        light(out, F, u, door ? 0.35 : 1.25, door ? 1.9 : 1.5, door ? 3.9 : 2.8, {
          round: door ? 1 : i === 0 ? 0.6 : 0,
        });
        light(out, F, u, door ? FLOOR1 + 0.05 : 6.9, door ? 1.8 : 1.35, door ? 4.3 : 3.4, {
          frame: 0.3,
        });
        fbox(out, 'cream', F, u - 1.05, u + 1.05, 10.65, 10.95, 0, 0.3, WHITE, { bottom: true });
        if (door) {
          fbox(out, 'cream', F, u - 2.1, u + 2.1, FLOOR1 - 0.25, FLOOR1, 0, 1.15, WHITE, {
            bottom: true,
          });
          balustrade(out, F, u - 2.05, u + 2.05, FLOOR1, 1, detail);
          for (const s of [-1.8, 1.8])
            fbox(out, 'cream', F, u + s - 0.2, u + s + 0.2, 4.7, FLOOR1 - 0.25, 0, 0.8, WHITE, {
              bottom: true,
            });
          fbox(out, 'base', F, u - 1.6, u + 1.6, -0.2, 0.35, 0, 1.1, PLINTH);
        }
      }
    }
    if (detail > 1) {
      fbox(out, 'base', F, 0, F.length, FOOT, 0.75, 0, 0.12, PLINTH);
      for (const u of [0.55, F.length - 0.55])
        fbox(out, 'cream', F, u - 0.4, u + 0.4, FLOOR1, 11.6, -0.1, 0.12, PALE);
    }
    if (main && detail) {
      // The carved shield that breaks the parapet.
      const u = F.length / 2;
      const steps = detail > 1 ? 8 : 4;
      const crown = [F.P(u - 2.3, 12.6, 0.2), F.P(u + 2.3, 12.6, 0.2)];
      const back = [F.P(u - 2.3, 12.6, -0.35), F.P(u + 2.3, 12.6, -0.35)];
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI;
        const p = [
          u + 2.3 * Math.cos(t) * (0.75 + 0.25 * Math.cos(t) ** 2),
          13.5 + 1.2 * Math.sin(t),
        ];
        crown.push(F.P(...p, 0.2));
        back.push(F.P(...p, -0.35));
      }
      fan(out, 'cream', crown, PALE);
      fan(out, 'cream', back.toReversed(), PALE);
      for (let i = 1; i < crown.length; i++) {
        const m = (i + 1) % crown.length;
        quad4(out, 'cream', crown[i], back[i], back[m], crown[m], WHITE);
      }
    }
  }
}

/** The four-sided dome with rounded corners, its cresting and the open globe on top. */
function dome(out, detail) {
  const [cx, cz] = [0, FRONT - 8.6];
  const base = 20.1;
  const rise = 7.2;
  const steps = [3, 5, 10][detail];
  const chamfer = 1.5;
  const ring = (w, y) => {
    const c = chamfer * (w / 7.5);
    return [
      [-w + c, w],
      [w - c, w],
      [w, w - c],
      [w, -w + c],
      [w - c, -w],
      [-w + c, -w],
      [-w, -w + c],
      [-w, w - c],
    ].map(([x, z]) => [cx + x, y, cz + z]);
  };
  const levels = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * Math.PI * 0.5 * 0.86;
    levels.push(
      ring(7.5 * Math.cos(a) ** 0.86, base + (rise * Math.sin(a)) / Math.sin(Math.PI * 0.43)),
    );
  }
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < 8; k++) {
      const m = (k + 1) % 8;
      const [a, b, c, d] = [levels[i][k], levels[i][m], levels[i + 1][m], levels[i + 1][k]];
      quad4(out, 'roof', a, b, c, d, k % 2 ? LEAD_LIGHT : LEAD);
    }
  fan(out, 'roof', levels[steps], LEAD);
  const crown = base + rise;
  const w = 2.75;
  if (!detail) {
    abox(out, 'roof', [cx - w, crown - 0.5, cz - w], [cx + w, crown + 0.4, cz + w], LEAD);
    abox(out, 'roof', [cx - 0.9, crown, cz - 0.9], [cx + 0.9, crown + 4.6, cz + 0.9], LEAD);
    return;
  }
  abox(out, 'roof', [cx - w, crown - 0.55, cz - w], [cx + w, crown + 0.1, cz + w], LEAD);
  abox(
    out,
    'roof',
    [cx - w - 0.35, crown + 0.1, cz - w - 0.35],
    [cx + w + 0.35, crown + 0.5, cz + w + 0.35],
    LEAD_LIGHT,
  );
  // The cast-iron cap: a waisted pedestal that carries the globe.
  const pedestal = [
    [2.1, 0.5],
    [1.25, 1.1],
    [0.95, 2],
    [1.25, 2.5],
    [1.25, 2.75],
    [0.7, 2.95],
    [0.6, 3.6],
    [0.2, 3.8],
  ];
  const sides = detail > 1 ? 12 : 6;
  for (let i = 1; i < pedestal.length; i++)
    for (let k = 0; k < sides; k++) {
      const p = ([r, y], n) => {
        const a = ((n + 0.5) / sides) * Math.PI * 2;
        return [cx + r * Math.sin(a), crown + y, cz + r * Math.cos(a)];
      };
      quad4(
        out,
        'metal',
        p(pedestal[i - 1], k),
        p(pedestal[i - 1], k + 1),
        p(pedestal[i], k + 1),
        p(pedestal[i], k),
        LEAD,
      );
    }
  const center = [cx, crown + 4.85, cz];
  const hoop = (tilt, turn, r) =>
    Array.from({ length: detail > 1 ? 18 : 8 }, (_, i) => {
      const a = (i / (detail > 1 ? 18 : 8)) * Math.PI * 2;
      const [x, y, z] = [
        Math.cos(a) * r,
        Math.sin(a) * r * Math.cos(tilt),
        Math.sin(a) * r * Math.sin(tilt),
      ];
      return [
        center[0] + x * Math.cos(turn) + z * Math.sin(turn),
        center[1] + y,
        center[2] - x * Math.sin(turn) + z * Math.cos(turn),
      ];
    });
  const hoops =
    detail > 1
      ? [
          [0, 0],
          [0, Math.PI / 2],
          [Math.PI / 2, 0],
          [0.5, 0.4],
        ]
      : [
          [0, 0],
          [0, Math.PI / 2],
        ];
  for (const [tilt, turn] of hoops)
    tubePath(out, 'metal', hoop(tilt, turn, 1.15), 0.1, LEAD_LIGHT, detail > 1 ? 5 : 3, true);
  // Raised seams at the corners.
  if (detail > 1)
    for (let k = 0; k < 8; k++)
      for (let i = 0; i < steps; i++)
        tube(out, 'roof', levels[i][k], levels[i + 1][k], 0.14, LEAD_LIGHT, 4);
}

/** The middle block with the great arch, the clock and the letters of the railway. */
function center(out, detail) {
  const F = facade([-CENTER, FRONT], [1, 0]);
  const W = CENTER * 2;
  const mid = CENTER;
  abox(out, 'cream', [-CENTER, FOOT, REAR], [CENTER, 12.3, FRONT], PALE);
  abox(out, 'wall', [-CENTER + 0.05, 12.3, REAR + 1.5], [CENTER - 0.05, 18.1, FRONT - 0.05], GREEN);
  const cap = (y0, y1, reach, color = WHITE) =>
    abox(
      out,
      'cream',
      [-CENTER - reach, y0, REAR + 1.5 - reach],
      [CENTER + reach, y1, FRONT + reach],
      color,
    );
  cap(12.2, 12.6, detail ? 0.25 : 0.3);
  cap(14.2, 14.6, 0.35);
  if (!detail) {
    cap(18, 18.7, 0.7);
    pane(out, F, mid, 0.4, 8, 4.8, SHADE);
    pane(out, F, mid, 6.8, 7.4, 3.9, SHADE);
    abox(out, 'cream', [-7.7, 18.7, FRONT - 16.3], [7.7, 20.1, FRONT - 0.9], PALE);
    fbox(out, 'cream', F, mid - 3.6, mid + 3.6, 18.7, 20.6, -0.8, 0.7, WHITE);
    dome(out, detail);
    return;
  }
  // Entrance: three openings between square columns under a green band and a balcony.
  for (const du of [-2.8, 0, 2.8]) pane(out, F, mid + du, 0.3, 2.1, 4.6, DARK, 0.06);
  if (detail > 1)
    for (const du of [-4.2, -1.4, 1.4, 4.2]) {
      fbox(out, 'cream', F, mid + du - 0.32, mid + du + 0.32, 0.3, 4.9, 0, 0.45, WHITE);
      fbox(out, 'cream', F, mid + du - 0.45, mid + du + 0.45, 4.6, 4.95, 0, 0.55, WHITE, {
        bottom: true,
      });
    }
  fbox(out, 'base', F, mid - 4.9, mid + 4.9, FOOT, 0.3, 0, 1.6, PLINTH);
  fbox(out, 'cream', F, mid - 4.3, mid + 4.3, 4.95, 5.7, 0, 0.3, BAND, { bottom: true });
  fbox(out, 'cream', F, mid - 4.5, mid + 4.5, 5.7, 6, 0, 1.1, WHITE, { bottom: true });
  balustrade(out, F, mid - 4.4, mid + 4.4, 6, 0.95, detail);
  // The great arched window.
  const steps = detail > 1 ? 18 : 8;
  const arc = (r, d) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = (i / steps) * Math.PI;
      return F.P(mid + r * Math.cos(a), 6.75 + r * Math.sin(a), d);
    });
  fan(out, 'cream', [F.P(mid - 4.55, 6, 0.1), F.P(mid + 4.55, 6, 0.1), ...arc(4.55, 0.1)], WHITE);
  fan(
    out,
    'glass',
    [F.P(mid - 4.05, 6, 0.16), F.P(mid + 4.05, 6, 0.16), ...arc(4.05, 0.16)],
    rgb('8a8378'),
  );
  if (detail > 1) {
    for (const du of [-2.1, 2.1])
      fbox(out, 'metal', F, mid + du - 0.22, mid + du + 0.22, 6, 10.2, 0.16, 0.3, DARK);
    for (const du of [-1, 0, 1, -3, 3]) {
      const top = 6.75 + Math.sqrt(4.05 ** 2 - du ** 2) - 0.1;
      fbox(out, 'metal', F, mid + du - 0.05, mid + du + 0.05, 6, top, 0.16, 0.24, WHITE);
    }
    fbox(out, 'metal', F, mid - 3.9, mid + 3.9, 7.9, 8.05, 0.16, 0.25, WHITE);
    // Rustication joints of the two corner piers.
    for (const s of [-1, 1])
      for (let y = 1.4; y < 11.8; y += 1.05) {
        const u = mid + s * 6.75;
        fbox(out, 'cream', F, u - 1.45, u + 1.45, y, y + 0.92, 0, 0.12, PALE);
      }
    // The letters C F M on the green frieze.
    const bar = (u0, u1, y0, y1) => fbox(out, 'metal', F, u0, u1, y0, y1, 0, 0.12, DARK);
    for (const [u, strokes] of [
      [
        mid - 3.1,
        [
          [-0.4, -0.25, 12.95, 13.85],
          [-0.3, 0.35, 13.75, 13.9],
          [-0.3, 0.35, 12.9, 13.05],
        ],
      ],
      [
        mid,
        [
          [-0.35, -0.2, 12.9, 13.9],
          [-0.3, 0.35, 13.75, 13.9],
          [-0.3, 0.2, 13.35, 13.48],
        ],
      ],
      [
        mid + 3.1,
        [
          [-0.5, -0.35, 12.9, 13.9],
          [0.35, 0.5, 12.9, 13.9],
          [-0.35, -0.05, 13.45, 13.85],
          [0.05, 0.35, 13.45, 13.85],
          [-0.1, 0.1, 13.2, 13.6],
        ],
      ],
    ])
      for (const [a, b, y0, y1] of strokes) bar(u + a, u + b, y0, y1);
  }
  // Pairs of pilasters on either side of the clock.
  for (const s of [-1, 1])
    for (const du of [5, 7.3]) {
      fbox(out, 'cream', F, mid + s * du - 0.55, mid + s * du + 0.55, 14.6, 18, 0, 0.45, WHITE);
      if (detail > 1) {
        fbox(out, 'cream', F, mid + s * du - 0.7, mid + s * du + 0.7, 16.5, 17.7, 0, 0.75, PALE, {
          bottom: true,
        });
        const [x, , z] = F.P(mid + s * 6.2, 13.4, 0);
        tube(out, 'cream', [x, 13.4, z], [x, 13.4, z + 0.2], 0.62, WHITE, 12);
      }
    }
  // The cornice rises in a segment over the clock.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-0.7, mid - 4.2] : [mid + 4.2, W + 0.7];
    fbox(out, 'cream', F, a, b, 18, 18.8, -1, 0.95, WHITE, { bottom: true });
    fbox(out, 'cream', F, s < 0 ? 0 : W - 3.4, s < 0 ? 3.4 : W, 18.8, 19.9, -1, 0.3, PALE);
  }
  abox(out, 'cream', [-CENTER - 0.6, 18, REAR + 0.9], [CENTER + 0.6, 18.8, FRONT - 1], WHITE);
  const bow = (r, i, d) => {
    const t = (i / steps) * 2 - 1;
    return F.P(
      mid + t * (4.2 + (r - 18) * 0.12),
      r + 2.15 * Math.sqrt(Math.max(0, 1 - t * t * 0.985)) - 0.25,
      d,
    );
  };
  const face = [F.P(mid - 4.2, 14.6, 0.05), F.P(mid + 4.2, 14.6, 0.05)];
  for (let i = steps; i >= 0; i--) face.push(bow(18, i, 0.05));
  fan(out, 'cream', face, PALE);
  for (let i = 0; i < steps; i++) {
    const [lo, hi] = [(k, d) => bow(18, k, d), (k, d) => bow(18.85, k, d)];
    quad4(out, 'cream', lo(i, 0.95), lo(i + 1, 0.95), hi(i + 1, 0.95), hi(i, 0.95), WHITE);
    quad4(out, 'cream', hi(i, 0.95), hi(i + 1, 0.95), hi(i + 1, -1), hi(i, -1), WHITE);
    quad4(out, 'cream', lo(i, 0), lo(i + 1, 0), lo(i + 1, 0.95), lo(i, 0.95), WHITE);
    quad4(out, 'cream', lo(i + 1, -1), lo(i, -1), hi(i, -1), hi(i + 1, -1), WHITE);
  }
  fbox(out, 'cream', F, mid - 1.8, mid + 1.8, 20.3, 21.3, -0.9, 0.8, WHITE);
  // The clock in its carved ring.
  const [cx, , cz] = F.P(mid, 0, 0);
  const disc = (r, d0, d1, slot, color, sides) =>
    tube(out, slot, [cx, 16.3, cz + d0], [cx, 16.3, cz + d1], r, color, sides);
  disc(2.05, 0.02, 0.22, 'cream', WHITE, detail > 1 ? 20 : 8);
  disc(1.45, 0.2, 0.34, 'metal', DARK, detail > 1 ? 20 : 8);
  if (detail > 1) {
    disc(1.15, 0.3, 0.39, 'cream', WHITE, 20);
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const at = (r) => [cx + r * Math.sin(a), 16.3 + r * Math.cos(a), cz + 0.42];
      tube(out, 'metal', at(0.86), at(1.08), 0.05, DARK, 4);
    }
    tube(out, 'metal', [cx, 16.3, cz + 0.45], [cx - 0.42, 16.95, cz + 0.45], 0.05, DARK, 4);
    tube(out, 'metal', [cx, 16.3, cz + 0.45], [cx + 0.35, 16.05, cz + 0.45], 0.06, DARK, 4);
  }
  // Square stage under the dome.
  abox(out, 'cream', [-7.7, 18.8, FRONT - 16.3], [7.7, 20.1, FRONT - 1], PALE);
  dome(out, detail);
}

/** The long platform wing behind the front, with its iron and glass roof beside the rails. */
function platform(out, detail) {
  // Rooms in two storeys; behind them the platform goes on in the open between both roofs.
  const [x0, x1] = [-10.9, -3.9];
  const [z0, z1] = [-129.5, REAR];
  const end = -95;
  const edge = 2.1;
  abox(out, 'wall', [x0, FOOT, end], [x1, 9.7, z1], PALE);
  abox(out, 'cream', [x0 - 0.7, 9.45, end - 0.7], [x1 + 0.7, 9.75, z1], WHITE);
  tent(
    out,
    'sheet',
    [
      [x0 - 0.6, x1 + 0.6, end - 0.6, z1 + 0.2, 9.75],
      [x0 + 3.4, x1 - 3.4, end + 3, z1 + 0.2, 10.9],
    ],
    SHEET,
  );
  if (detail)
    for (const [y, d] of [
      [5.55, 0.22],
      [6, 0.3],
    ])
      abox(out, 'cream', [x0 - d, y, end - d], [x1 + d, y + 0.2, z1], WHITE);
  // Paving beside the tracks.
  abox(out, 'base', [-14.9, FOOT, z0], [edge + 0.4, 0.35, z1], FLOOR);
  const ridge = (x1 + edge) / 2;
  const [eave, top] = [6.4, 8.2];
  const slope = (xa, ya, xb, yb) => {
    quad4(out, 'sheet', [xa, ya, z1], [xb, yb, z1], [xb, yb, z0], [xa, ya, z0], SHEET);
    quad4(out, 'sheet', [xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1], rgb('9da3a2'));
  };
  slope(x1, eave, ridge, top);
  slope(ridge, top, edge + 0.7, eave - 0.3);
  // Lean-to roof on the other side, over a row of columns with curved brackets.
  slope(-14.9, 4.7, x0 + 0.02, 6.75);
  const bays = detail > 1 ? 20 : detail ? 10 : 5;
  const step = (z1 - z0) / bays;
  const F = facade([edge, z1], [0, -1]);
  const length = z1 - z0;
  // Glazed strip over a lattice beam on slender iron columns.
  if (detail) {
    fbox(out, 'metal', F, 0, length, 4.6, 4.75, -0.12, 0.12, IRON, { bottom: true });
    fbox(out, 'metal', F, 0, length, 5.15, 5.3, -0.12, 0.12, IRON, { bottom: true });
    for (const [d, flip] of [
      [0.02, false],
      [-0.02, true],
    ]) {
      const q = [F.P(0, 5.3, d), F.P(length, 5.3, d), F.P(length, 6.2, d), F.P(0, 6.2, d)];
      fan(out, 'glass', flip ? q.toReversed() : q, rgb('c3cbc9'));
    }
  }
  const post = (x, z, y) =>
    tube(out, 'metal', [x, 0.35, z], [x, y, z], detail > 1 ? 0.14 : 0.22, IRON, detail > 1 ? 6 : 4);
  for (let i = 0; i <= bays; i++) {
    const z = Math.min(z1 - 0.3, Math.max(z0 + 0.3, z1 - i * step));
    post(edge, z, 6.3);
    post(-13.9, z, 5.1);
    if (z < end - 1) {
      post(x1, z, 6.3);
      post(x0, z, 6.6);
    }
    if (detail < 2) continue;
    // Arched rib under the roof and brackets along the beam.
    const rib = Array.from({ length: 6 }, (_, k) => {
      const t = k / 5;
      return [x1 + (edge - x1) * t, 5.3 + 2 * Math.sin(t * Math.PI), z];
    });
    tubePath(out, 'metal', rib, 0.09, IRON, 4);
    const bracket = [
      [-13.9, 3.9, z],
      [-13.3, 4.8, z],
      [-12, 5.6, z],
      [x0, 6.3, z],
    ];
    tubePath(out, 'metal', bracket, 0.08, IRON, 4);
    if (i < bays)
      for (const s of [0, 1]) {
        const zc = z1 - (i + s) * step;
        const dir = s ? 1 : -1;
        tube(
          out,
          'metal',
          [edge, 3.6, zc + dir * 0.05],
          [edge, 4.6, zc + dir * 1.3],
          0.06,
          IRON,
          4,
        );
      }
  }
  if (detail)
    fbox(out, 'metal', facade([-14.9, z0], [0, 1]), 0, length, 4.5, 4.8, -0.1, 0.04, WHITE, {
      bottom: true,
    });
  const rooms = z1 - end;
  const doors = detail > 1 ? 16 : detail ? 8 : 0;
  for (const [W, back] of [
    [facade([x1, z1], [0, -1]), false],
    [facade([x0, end], [0, 1]), true],
  ])
    for (let i = 0; i < doors; i++) {
      const u = ((i + 0.5) * rooms) / doors;
      if (detail > 1) {
        const wide = back && i % 2 ? 2.4 : 1.5;
        light(out, W, u, 0.35, wide, 3.6, { round: 0.8, frame: 0.3, color: rgb('5e3b2a') });
        light(out, W, u, 7.25, i % 3 ? 1.5 : 0.9, 1.5, { frame: 0 });
      } else {
        pane(out, W, u, 0.4, 1.8, 3.4);
        pane(out, W, u, 7.2, 1.6, 1.6);
      }
    }
  // The end of the rooms: three bays with small windows above.
  const E = facade([x1, end], [-1, 0]);
  for (const u of [1.3, 3.5, 5.7])
    if (detail > 1) {
      fbox(out, 'cream', E, u + 0.8, u + 1.4, 0.35, 5.3, 0, 0.12, WHITE);
      light(out, E, u, 7.25, 0.95, 1.5, { frame: 0 });
    } else if (detail) pane(out, E, u, 7.2, 1, 1.6);
}

/** Windows of the rear wall between the pavilions. */
function rear(out, detail) {
  if (!detail) return;
  const F = facade([WING, REAR], [-1, 0]);
  for (const u of [2.2, 6, 9.8, 13.6, 19, 23, 27, 30.8]) {
    if (detail > 1) {
      light(out, F, u, 0.4, 1.4, 3.3, { round: 0.6 });
      light(out, F, u, 6.9, 1.3, 3, { round: 0.6 });
    } else {
      pane(out, F, u, 0.4, 1.7, 3.3);
      pane(out, F, u, 6.9, 1.6, 3.1);
    }
  }
  fbox(out, 'cream', F, 0, WING * 2, FLOOR1 - 0.3, FLOOR1, 0, 0.2, WHITE, { bottom: true });
  fbox(out, 'cream', F, 0, WING * 2, 11.7, 12.4, 0, 0.45, WHITE, { bottom: true });
}

function build(out, detail) {
  for (const side of [-1, 1]) {
    veranda(out, side, detail);
    pavilion(out, side, detail);
  }
  center(out, detail);
  rear(out, detail);
  platform(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
