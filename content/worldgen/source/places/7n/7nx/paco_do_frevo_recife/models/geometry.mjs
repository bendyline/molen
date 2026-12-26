/** Paço do Frevo: white four-storey telegraph office whose short front with rounded corners faces the square. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, fbox, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const paint = (name, slot, roughness, metallic = 0) => ({ slot, localRef: 'palette:#ffffff', name, roughness, metallic });
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.1 },
  glass: paint('dark panes between green frames', 'window', 0.35, 0.1),
  cloth: paint('green joinery, banners and lettering', 'trim', 0.8),
};
const LAYERS = ['foundation', 'wall', 'roof', 'window', 'trim'];
const white = rgb('f1f1ee');
const relief = rgb('fafaf8');
const shadow = rgb('c9cac8');
const plinth = rgb('6d7076');
const metal = rgb('a3a5a1');
const pane = rgb('2c3a3c');
const green = rgb('24603a');
const navy = rgb('2a3550');
const deck = rgb('b9b8b2');
/** Banners on the front, left to right as seen from the square in 2025 and 2026. */
const PANELS = ['a9b83a', '5b2d78', 'c65a92', 'c8382f', 'e0a928'].map(rgb);
const STRIPS = ['4a3f8f', '43357c', '9db53a', '2468b4', 'e09a2b', 'b23a35'].map(rgb);
const UPPER = ['4a3f8f', '43357c', '2f8f4e', '2468b4', 'e09a2b', 'b8a92f'].map(rgb);

// Corners of OSM way 371960119 with its two cut corners drawn out to points: north, east, south, west.
const NORTH = [14.93, -8.67];
const EAST = [16.59, 9.31];
const SOUTH = [-14.3, 9];
const WEST = [-15.3, -9.9];
/** Radius of the two rounded corners, floor lines and cornice, from the camera fit of the 2013 photograph. */
const ROUND = 1.3;
const PLINTH = 0.62;
const FLOORS = [5.8, 10.8, 15.7];
const CORNICE = 21;
const PARAPET = 21.9;

const front = wallFace(EAST, NORTH); // seen from the square: u runs from the left corner to the right one
const northWest = wallFace(NORTH, WEST);
const southEast = wallFace(SOUTH, EAST);
const rear = wallFace(WEST, SOUTH);

/** Outline with rounded corners, `d` outside the wall, along the three street sides from south to west. */
function outline(d, steps) {
  const points = [];
  const push = (F, u) => points.push([F.P(u, 0, d), F.normal]);
  push(southEast, 0);
  push(southEast, southEast.length - ROUND);
  const turn = (A, B, corner) => {
    const from = Math.atan2(A.normal[1], A.normal[0]);
    let to = Math.atan2(B.normal[1], B.normal[0]);
    if (to > from) to -= 2 * Math.PI;
    const half = Math.tan((from - to) / 2);
    const radius = ROUND / half;
    const start = A.P(corner - ROUND, 0, -radius);
    for (let i = 1; i < steps; i++) {
      const a = from + ((to - from) * i) / steps;
      points.push([[start[0] + Math.cos(a) * (radius + d), 0, start[2] + Math.sin(a) * (radius + d)], [Math.cos(a), Math.sin(a)]]);
    }
  };
  turn(southEast, front, southEast.length);
  push(front, ROUND);
  push(front, front.length - ROUND);
  turn(front, northWest, front.length);
  push(northWest, ROUND);
  push(northWest, northWest.length);
  return points.map(([p]) => [p[0], p[2]]);
}
/** Wall ribbon between two outlines. */
function ribbon(out, slot, a, y0, b, y1, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, [a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]], color);
}
/** Moulding round the street sides: stacked steps [y, depth] from its foot to its top. */
function moulding(out, profile, steps, color) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, d0] = profile[i];
    const [y1, d1] = profile[i + 1];
    ribbon(out, 'trim', outline(d0, steps), y0, outline(d1, steps), y1, color);
  }
}
const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Low arch between u0 and u1: points from the right spring to the left one. */
const segment = (F, u0, u1, y, rise, d, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return F.P(u1 + (u0 - u1) * t, y + rise * 4 * t * (1 - t), d);
  });

function joinery(out, F, u, half, y0, y1, detail, shutters) {
  rect(out, 'glass', F, u - half, u + half, y0, y1, 0.03, pane);
  if (detail < 2) return;
  if (shutters > 0) rect(out, 'cloth', F, u - half, u + half, y0, y0 + (y1 - y0) * shutters, 0.06, green);
  for (const x of [u - half + 0.05, u, u + half - 0.05]) rect(out, 'cloth', F, x - 0.05, x + 0.05, y0 + (y1 - y0) * shutters, y1, 0.06, green);
  rect(out, 'cloth', F, u - half, u + half, y0 + (y1 - y0) * 0.74, y0 + (y1 - y0) * 0.78, 0.075, green);
}
function surround(out, F, u, half, y0, y1, detail) {
  if (!detail) return;
  if (detail < 2) {
    rect(out, 'trim', F, u - half - 0.2, u + half + 0.2, y0 - 0.16, y0, 0.16, relief);
    return;
  }
  for (const k of [-1, 1]) fbox(out, 'trim', F, Math.min(u + k * half, u + k * (half + 0.2)), Math.max(u + k * half, u + k * (half + 0.2)), y0, y1, 0, 0.13, relief);
  fbox(out, 'trim', F, u - half - 0.2, u + half + 0.2, y1, y1 + 0.18, 0, 0.13, relief);
  fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, y0 - 0.16, y0, 0, 0.24, relief, { bottom: true });
}

/** One window axis over the four floors. `door`: opening down to the plinth. */
function bay(out, F, u, detail, { door = false, entrance = false, panel, shutters = 0.55 } = {}) {
  const half = 0.52;
  if (entrance) {
    joinery(out, F, u, 0.88, 0.85, 3.85, detail, 0);
    surround(out, F, u, 0.88, 0.85, 3.85, detail);
  } else {
    joinery(out, F, u, half, door ? 0.2 : 1.17, 4, detail, door ? 0.75 : shutters);
    surround(out, F, u, half, door ? 0.2 : 1.17, 4, detail);
    if (detail) {
      // Triangular pediment.
      const [a, b, c] = [F.P(u - 0.98, 4.62, 0.3), F.P(u + 0.98, 4.62, 0.3), F.P(u, 5.3, 0.3)];
      if (detail > 1) {
        fbox(out, 'trim', F, u - 0.98, u + 0.98, 4.46, 4.62, 0, 0.3, relief, { bottom: true });
        tri(out, 'trim', F.P(u - 0.72, 4.68, 0.12), F.P(u + 0.72, 4.68, 0.12), F.P(u, 5.18, 0.12), shadow);
        quad4(out, 'trim', b, F.P(u + 0.98, 4.62, 0), F.P(u, 5.3, 0), c, relief);
        quad4(out, 'trim', F.P(u - 0.98, 4.62, 0), a, c, F.P(u, 5.3, 0), relief);
        quad4(out, 'trim', b, c, F.P(u, 5.18, 0.3), F.P(u + 0.76, 4.65, 0.3), relief);
        quad4(out, 'trim', c, a, F.P(u - 0.76, 4.65, 0.3), F.P(u, 5.18, 0.3), relief);
      } else tri(out, 'trim', a, b, c, relief);
    }
  }
  // First floor: flat hood and a balustrade panel under the sill.
  joinery(out, F, u, half, 6.8, 9.5, detail, 0.45);
  surround(out, F, u, half, 6.8, 9.5, detail);
  if (detail) fbox(out, 'trim', F, u - 0.9, u + 0.9, 9.92, 10.12, 0, detail > 1 ? 0.3 : 0.2, relief, { bottom: detail > 1 });
  if (detail > 1) {
    rect(out, 'trim', F, u - 0.66, u + 0.66, 6.12, 6.56, 0.05, shadow);
    for (let i = 0; i < 5; i++) rect(out, 'trim', F, u - 0.58 + i * 0.26, u - 0.46 + i * 0.26, 6.12, 6.56, 0.1, relief);
  }
  if (panel && detail) rect(out, 'cloth', F, u - 0.56, u + 0.56, 6.86, 9.46, 0.17, panel);
  // Second floor: low arched hood.
  joinery(out, F, u, half, 11.8, 14.2, detail, 0.45);
  surround(out, F, u, half, 11.8, 14.2, detail);
  if (detail > 1) {
    const [low, high] = [segment(F, u - 1, u + 1, 14.66, 0.55, 0.3, 6), segment(F, u - 1, u + 1, 14.66, 0.55, 0, 6)];
    fan(out, 'trim', [F.P(u - 1, 14.52, 0.3), F.P(u + 1, 14.52, 0.3), ...low], relief);
    for (let i = 0; i < 6; i++) quad4(out, 'trim', low[i], high[i], high[i + 1], low[i + 1], relief);
    quad4(out, 'trim', F.P(u - 1, 14.52, 0), F.P(u + 1, 14.52, 0), F.P(u + 1, 14.52, 0.3), F.P(u - 1, 14.52, 0.3), shadow);
    fan(out, 'trim', segment(F, u - 0.74, u + 0.74, 14.68, 0.34, 0.33, 6), shadow);
  } else if (detail) fan(out, 'trim', [F.P(u - 1, 14.55, 0.2), F.P(u + 1, 14.55, 0.2), ...segment(F, u - 1, u + 1, 14.66, 0.5, 0.2, 2)], relief);
  // Third floor: wide window with a low arched head.
  const wide = 0.76;
  if (detail) {
    const n = detail > 1 ? 6 : 2;
    fan(out, 'trim', [F.P(u - wide - 0.18, 16.35, 0.02), F.P(u + wide + 0.18, 16.35, 0.02), ...segment(F, u - wide - 0.18, u + wide + 0.18, 18.86, 0.42, 0.02, n)], relief);
    fan(out, 'glass', [F.P(u - wide, 16.45, 0.05), F.P(u + wide, 16.45, 0.05), ...segment(F, u - wide, u + wide, 18.7, 0.4, 0.05, n)], pane);
    rect(out, 'trim', F, u - wide - 0.18, u + wide + 0.18, 16.28, 16.45, 0.16, relief);
  } else rect(out, 'glass', F, u - wide, u + wide, 16.45, 19, 0.05, pane);
  if (detail > 1) {
    for (const x of [u - wide + 0.05, u + wide - 0.05]) rect(out, 'cloth', F, x - 0.05, x + 0.05, 16.45, 18.72, 0.08, green);
    rect(out, 'cloth', F, u - wide, u + wide, 18.08, 18.2, 0.085, green);
    for (const x of [u - 0.26, u + 0.26]) rect(out, 'cloth', F, x - 0.035, x + 0.035, 18.2, 18.95, 0.08, green);
  }
}

/** Pilasters on every floor at `u`. */
function pilaster(out, F, u, detail) {
  const spans = [[PLINTH, 5.45], [6.1, 10.45], [11.1, 15.35], [16, 20]];
  for (const [y0, y1] of spans) {
    if (detail < 2) {
      rect(out, 'trim', F, u - 0.32, u + 0.32, y0, y1, 0.1, relief);
      continue;
    }
    fbox(out, 'trim', F, u - 0.32, u + 0.32, y0, y1, 0, 0.12, relief);
    fbox(out, 'trim', F, u - 0.38, u + 0.38, y1 - 0.24, y1, 0, 0.19, relief, { bottom: true });
  }
}

/** Attic over the entrance: two shoulders, a round gable with its medallion and an urn. */
function attic(out, u, detail) {
  const F = front;
  const box = (u0, u1, y0, y1, d0, d1, color = relief) => fbox(out, 'trim', F, u0, u1, y0, y1, d0, d1, color);
  box(u - 2.2, u + 2.2, CORNICE - 0.05, 22.95, -0.75, 0.2);
  if (!detail) {
    box(u - 1.2, u + 1.2, 22.95, 24.6, -0.6, 0.15);
    return;
  }
  for (const k of [-1, 1]) box(u + k * 1.85 - 0.42, u + k * 1.85 + 0.42, 22.95, 23.2, -0.85, 0.3);
  const n = detail > 1 ? 12 : 6;
  const arc = (r, d) => Array.from({ length: n + 1 }, (_, i) => F.P(u + r * Math.cos((Math.PI * i) / n), 23.2 + r * Math.sin((Math.PI * i) / n), d));
  const [near, far] = [arc(1.4, 0.24), arc(1.4, -0.7)];
  fan(out, 'trim', near, relief);
  fan(out, 'trim', far.toReversed(), relief);
  for (let i = 0; i < n; i++) quad4(out, 'trim', near[i], far[i], far[i + 1], near[i + 1], relief);
  box(u - 1.4, u + 1.4, 22.95, 23.2, -0.7, 0.24);
  const disc = (r, d, color) => fan(out, 'trim', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((2 * Math.PI * i) / n), 23.35 + r * Math.sin((2 * Math.PI * i) / n), d)), color);
  if (detail > 1) disc(0.95, 0.3, white);
  disc(0.76, 0.35, shadow);
  box(u - 0.22, u + 0.22, 24.55, 24.85, -0.45, 0, relief);
  box(u - 0.3, u + 0.3, 24.85, 25.45, -0.53, 0.08, relief);
  box(u - 0.17, u + 0.17, 25.45, 25.85, -0.4, -0.06, relief);
}

const FONT = {
  P: ['111', '101', '111', '100', '100'], A: ['111', '101', '111', '101', '101'], C: ['111', '100', '100', '100', '111'],
  O: ['111', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '110'], F: ['111', '100', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], V: ['101', '101', '101', '101', '010'],
};
/** The name in three lines round a corner; `flatten` maps length along the wall to a facade frame. */
function lettering(out, F, u0) {
  for (const [row, word] of ['PACO', 'DO', 'FREVO'].entries()) {
    const top = 4.75 - row * 0.62;
    [...word].forEach((letter, i) => {
      const x = u0 + i * 0.36;
      FONT[letter].forEach((line, r) => {
        for (let c = 0; c < 3; ) {
          if (line[c] === '0') { c++; continue; }
          let e = c;
          while (line[e] === '1') e++;
          rect(out, 'cloth', F, x + c * 0.093, x + e * 0.093, top - (r + 1) * 0.098, top - r * 0.098, 0.12, navy);
          c = e;
        }
      });
      if (row === 0 && letter === 'C') rect(out, 'cloth', F, x + 0.1, x + 0.18, top - 0.58, top - 0.49, 0.12, navy);
    });
  }
}

/** Landing, steps and the two ramps in front of the door. */
function approach(out, u, detail) {
  const F = front;
  const y = 0.82;
  fbox(out, 'base', F, u - 1.3, u + 1.3, -1.2, y, 0, 1.35, deck);
  for (const [i, h] of [0.56, 0.3].entries()) fbox(out, 'base', F, u - 0.85, u + 0.85, -1.2, h, 1.35 + i * 0.3, 1.65 + i * 0.3, deck);
  for (const k of [-1, 1]) {
    const [near, far] = [u + k * 1.3, u + k * 6.4];
    const p = (x, h, d) => F.P(x, h, d);
    const order = (a, b, c, d) => (k > 0 ? quad4(out, 'base', a, b, c, d, deck) : quad4(out, 'base', b, a, d, c, deck));
    order(p(near, y, 1.3), p(far, 0.06, 1.3), p(far, 0.06, 0.1), p(near, y, 0.1));
    order(p(near, -1.2, 1.3), p(far, -1.2, 1.3), p(far, 0.06, 1.3), p(near, y, 1.3));
    quad4(out, 'base', ...(k > 0 ? [p(far, -1.2, 1.3), p(far, -1.2, 0.1), p(far, 0.06, 0.1), p(far, 0.06, 1.3)] : [p(far, -1.2, 0.1), p(far, -1.2, 1.3), p(far, 0.06, 1.3), p(far, 0.06, 0.1)]), deck);
    if (detail < 2) continue;
    // White rails.
    for (const d of [1.24]) {
      for (const h of [0.5, 0.95]) beam(out, 'trim', p(near, y + h, d), p(far, 0.06 + h, d), 0.05, 0.05, relief);
      for (let i = 0; i <= 5; i++) {
        const x = near + ((far - near) * i) / 5;
        const foot = y + ((0.06 - y) * i) / 5;
        beam(out, 'trim', p(x, foot, d), p(x, foot + 0.98, d), 0.05, 0.05, relief);
      }
    }
  }
}

function museum(out, detail) {
  const steps = [2, 3, 6][detail];
  const ring = outline(0, steps);
  // Plinth and walls; the rear joins the neighbour and stays blank.
  ribbon(out, 'base', outline(0.08, steps), -1.8, outline(0.08, steps), PLINTH, plinth);
  ribbon(out, 'base', outline(0.08, steps), PLINTH, ring, PLINTH, plinth);
  ribbon(out, 'wall', ring, PLINTH, ring, CORNICE, white);
  rect(out, 'base', rear, 0, rear.length, -1.8, PLINTH, 0, plinth);
  rect(out, 'wall', rear, 0, rear.length, PLINTH, PARAPET, 0, white);
  // Floor bands, cornice and parapet.
  for (const y of FLOORS)
    moulding(out, detail ? [[y - 0.27, 0], [y - 0.2, 0.17], [y + 0.02, 0.17], [y + 0.08, 0.32], [y + 0.22, 0.32], [y + 0.28, 0]] : [[y - 0.2, 0], [y - 0.2, 0.25], [y + 0.25, 0.25], [y + 0.25, 0]], steps, relief);
  moulding(
    out,
    detail ? [[19.95, 0], [20, 0.18], [20.4, 0.2], [20.48, 0.42], [20.62, 0.45], [20.74, 0.75], [CORNICE, 0.8], [CORNICE + 0.06, 0]] : [[20.35, 0], [20.6, 0.7], [CORNICE, 0.7], [CORNICE, 0]],
    steps,
    relief,
  );
  if (detail > 1) {
    // Tooth row under the cornice, on the flat walls.
    for (const F of [southEast, front, northWest]) {
      const [from, to] = F === front ? [ROUND, F.length - ROUND] : F === northWest ? [ROUND, F.length] : [0, F.length - ROUND];
      const count = Math.round((to - from) / 0.62);
      for (let i = 0; i < count; i++) {
        const u = from + ((to - from) * (i + 0.5)) / count;
        rect(out, 'trim', F, u - 0.15, u + 0.15, 20.08, 20.32, 0.24, shadow);
      }
    }
  }
  const [face, back] = [outline(-0.02, steps), outline(-0.42, steps)];
  ribbon(out, 'wall', face, CORNICE, face, PARAPET, white);
  ribbon(out, 'trim', face, PARAPET, back, PARAPET, relief);
  ribbon(out, 'wall', back.toReversed(), CORNICE - 0.2, back.toReversed(), PARAPET, white);
  // Low hipped sheet-metal roof behind the parapet.
  const eaves = [SOUTH, EAST, NORTH, WEST].map(([x, z]) => [x * 0.975, CORNICE - 0.15, z * 0.95]);
  const ridge = [[-7, 23, -0.2], [7.6, 23, 0.1]];
  quad4(out, 'roof', eaves[0], eaves[1], ridge[1], ridge[0], metal);
  tri(out, 'roof', eaves[1], eaves[2], ridge[1], metal);
  quad4(out, 'roof', eaves[2], eaves[3], ridge[0], ridge[1], metal);
  tri(out, 'roof', eaves[3], eaves[0], ridge[0], metal);

  // Five axes on the front, nine along each side street.
  const width = (front.length - 2 * ROUND) / 5;
  for (let i = 0; i < 5; i++) bay(out, front, ROUND + (i + 0.5) * width, detail, { entrance: i === 2, panel: PANELS[i] });
  if (detail) {
    for (let i = 0; i <= 5; i++) {
      const u = ROUND + i * width;
      pilaster(out, front, u, detail);
      rect(out, 'cloth', front, u - 0.27, u + 0.27, 1.15, 5.15, 0.22, STRIPS[i]);
      rect(out, 'cloth', front, u - 0.27, u + 0.27, 11.4, 15, 0.22, UPPER[i]);
    }
  }
  for (const F of [northWest, southEast]) {
    const start = F === northWest ? ROUND : 0;
    const pitch = (F.length - ROUND) / 9;
    for (let i = 0; i < 9; i++) bay(out, F, start + (i + 0.5) * pitch, detail, { door: F === northWest && i === 4 });
    if (detail) for (let i = 0; i <= 9; i++) pilaster(out, F, start + i * pitch + (i === 9 && F === northWest ? -0.35 : i === 0 && F === southEast ? 0.35 : 0), detail);
  }
  const middle = front.length / 2;
  attic(out, middle, detail);
  if (!detail) return;
  approach(out, middle, detail);
  // Plaster cartouche over the door.
  const plate = (r, s, d, color) => fan(out, 'trim', Array.from({ length: 8 }, (_, i) => front.P(middle + r * Math.cos((Math.PI * (i + 0.5)) / 4), 4.78 + s * Math.sin((Math.PI * (i + 0.5)) / 4), d)), color);
  plate(1.15, 0.72, 0.2, relief);
  if (detail < 2) return;
  plate(0.72, 0.42, 0.26, shadow);
  plate(0.55, 0.3, 0.32, relief);
  // The museum's name on both rounded corners.
  for (const [corner, A, B] of [[EAST, southEast, front], [NORTH, front, northWest]]) {
    const n = [A.normal[0] + B.normal[0], A.normal[1] + B.normal[1]];
    const size = Math.hypot(...n);
    const [nx, nz] = [n[0] / size, n[1] / size];
    const out2 = 0.02;
    const a = [corner[0] - nx * (ROUND * 0.42 - out2) + nz * -1, corner[1] - nz * (ROUND * 0.42 - out2) + nx * 1];
    const b = [corner[0] - nx * (ROUND * 0.42 - out2) - nz * -1, corner[1] - nz * (ROUND * 0.42 - out2) - nx * 1];
    lettering(out, wallFace(a, b), 0.15);
  }
}

const level = (detail, maxTriangles) =>
  layered(outward((out) => museum(out, detail), { grade: 0, maxTriangles }), { over: LAYERS, grade: 0 });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
