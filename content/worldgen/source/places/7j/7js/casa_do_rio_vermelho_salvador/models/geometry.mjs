import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import footing from './footing-profile.json' with { type: 'json' };
import { signText } from './street-sign.mjs';

/*
 * Axes: +z is the street (Rua Alagoinhas, north), +x runs down the street to the west, so a sign on
 * the street wall reads towards +x. y is zero at the house floor.
 */
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.86, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'trim', roughness: 0.62, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  rubble: { graph: 'stone_drywall', slot: 'foundation', roughness: 0.95, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'trim', roughness: 0.79, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.12 },
  dark: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.05 },
};
const plaster = [0.86, 0.85, 0.8];
const clay = [0.4, 0.115, 0.055];
const clayLight = [0.5, 0.155, 0.08];
const timber = [0.2, 0.11, 0.065];
const paving = [0.58, 0.56, 0.49];
const rubble = [0.3, 0.27, 0.235];
const ceramic = [0.86, 0.87, 0.85];
const blue = [0.03, 0.06, 0.3];
const courseBlue = [0.02, 0.1, 0.36];
const doorBlue = [0.03, 0.12, 0.32];
const signBlue = [0.12, 0.49, 0.74];
const yellow = [0.78, 0.55, 0.02];
const red = [0.36, 0.03, 0.02];
const gardenGreen = [0.05, 0.15, 0.075];
const black = [0.02, 0.02, 0.022];
const glass = [0.1, 0.13, 0.12];
const mosaic = [0.62, 0.45, 0.27];
const tint = (color, f) => color.map((x) => x * f);

/** A flat convex panel; the points run counterclockwise as seen from outside. */
function face(out, key, points, color) {
  out.addConvexPolygon(
    key,
    'palette:#ffffff',
    points,
    normalFor(...points.slice(0, 3)),
    ([x, y, z]) => [x + z, y],
    color,
  );
}
/** A rectangle that looks at the street. */
const sheet = (out, key, [x0, x1], [y0, y1], z, color) =>
  face(out, key, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], color);

/** Raised rolls of roof tiles between an eave line and a ridge line. */
function rolls(out, [a, b], [c, d], pitch) {
  const mix = (p, q, f) => p.map((x, i) => x + (q[i] - x) * f);
  const length = Math.hypot(...b.map((x, i) => x - a[i]));
  const count = Math.round(length / pitch);
  const along = b.map((x, i) => (x - a[i]) / length);
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count;
    const base = mix(a, b, f);
    // Hips cut the outer rolls short: walk up the fall line until it meets the hip.
    const inset = Math.hypot(...c.map((x, n) => x - a[n]).map((x, n) => x * along[n]));
    const outer = Math.hypot(...d.map((x, n) => x - b[n]).map((x, n) => x * along[n]));
    const s = f * length;
    const reach = Math.min(1, inset > 0.1 ? s / inset : 1, outer > 0.1 ? (length - s) / outer : 1);
    const shift = c.map((x, n) => (x - a[n]) * Math.abs(along[n]));
    const rise = c.map((x, n) => x - a[n] - shift[n]);
    const top = base.map((x, n) => x + rise[n] * reach);
    const [half, high] = [0.13, 0.085];
    const foot = [-1, 1].map((e) => [base, top].map((p) => p.map((x, n) => x + along[n] * half * e)));
    const crest = [base, top].map(([x, y, z]) => [x, y + high, z]);
    const turn = normalFor(foot[0][0], crest[0], crest[1])[1] > 0;
    for (const strip of [
      [foot[0][0], crest[0], crest[1], foot[0][1]],
      [crest[0], foot[1][0], foot[1][1], crest[1]],
    ])
      face(out, 'roof', turn ? strip : [...strip].reverse(), clayLight);
    const end = [foot[0][0], foot[1][0], crest[0]];
    const outward = normalFor(...end);
    const down = -(outward[0] * rise[0] + outward[2] * rise[2]);
    face(out, 'roof', down > 0 ? end : end.reverse(), tint(clay, 0.6));
  }
}

function hip(out, [a, b, c, d], eave, ridge, detail) {
  const inset = Math.min((b - a) * 0.36, (d - c) * 0.36);
  const ring = (w, e, n, s, y) => [
    [w, y, s],
    [e, y, s],
    [e, y, n],
    [w, y, n],
  ];
  const lower = ring(a, b, c, d, eave);
  const upper = ring(a + inset, b - inset, c + inset, d - inset, ridge);
  loft(out, 'roof', [lower, upper], clay);
  box(out, 'wood', [a + 0.03, eave - 0.13, c + 0.03], [b - 0.03, eave, d - 0.03], timber);
  if (detail === 2)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      rolls(out, [lower[i], lower[j]], [upper[i], upper[j]], 0.5);
    }
}

/** A wooden window with bars, on a wall that looks along x. */
function sideWindow(out, x, z, detail) {
  box(out, 'wood', [x - 0.075, 1.14, z - 0.94], [x + 0.075, 2.89, z + 0.94], timber);
  box(out, 'dark', [x - 0.11, 1.28, z - 0.81], [x + 0.11, 2.74, z + 0.81], glass);
  if (detail === 2)
    for (const shift of [-0.42, 0, 0.42])
      box(out, 'wood', [x - 0.145, 1.27, z + shift - 0.03], [x + 0.145, 2.75, z + shift + 0.03], timber);
}

function retainingSkirt(out) {
  const points = footing.perimeter;
  const bottom = ([x, z, y]) => [x, y, z];
  const sill = ([x, z]) => [x, 0, z];
  for (const [index, point] of points.entries()) {
    const next = points[(index + 1) % points.length];
    const corners = [bottom(next), bottom(point), sill(point), sill(next)];
    quad(out, 'stone', corners, normalFor(...corners.slice(0, 3)), paving);
  }
}

/** Blue figures of the glazed tiles, one to a tile, in rows along a band; `P` places a point. */
function motifs(out, P, [u0, u1], [v0, v1], pitch, size = 0.36) {
  const [columns, rows] = [Math.round((u1 - u0) / pitch), Math.round((v1 - v0) / pitch)];
  const [du, dv] = [(u1 - u0) / columns, (v1 - v0) / rows];
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const [u, v] = [u0 + (i + 0.5) * du, v0 + (j + 0.5) * dv];
      const shape =
        (i + j) % 2
          ? [[-1, -0.7], [1, -0.7], [0, 0.95]]
          : [[-0.6, -0.8], [0.6, -0.8], [1, 0.45], [-1, 0.45]];
      face(out, 'tile', shape.map(([a, b]) => P(u + a * size * du, v + b * size * dv)), blue);
    }
}
/** A band of tiles round an opening on the street wall. */
function tileFrame(out, [x0, x1], [y0, y1], z, wide, sill, detail) {
  const bands = [
    [[x0 - wide, x0], [y0 - (sill ? wide : 0), y1 + wide]],
    [[x1, x1 + wide], [y0 - (sill ? wide : 0), y1 + wide]],
    [[x0, x1], [y1, y1 + wide]],
    ...(sill ? [[[x0, x1], [y0 - wide, y0]]] : []),
  ];
  for (const [u, v] of bands) {
    sheet(out, 'tile', u, v, z, detail === 2 ? ceramic : [0.6, 0.63, 0.7]);
    if (detail === 2) motifs(out, (a, b) => [a, b, z + 0.03], u, v, wide / 2);
  }
}

/** Ground beside the street wall, halfway between the near and the far terrain. */
const street = (x) => 0.62 - 0.105 * x + (x < 0 ? 0.068 * x : 0);
const wallFront = 16.6;
const wallBack = 16.22;
const [stoneTop, whiteTop, courseTop] = [3.2, 3.6, 3.93];
const service = { white: [-11.9, -3.4], opening: [-7.45, -5.0], top: 4.3 };
const sign = { white: [12.3, 21.5], door: [12.95, 15.25], mural: [16.55, 20.75] };
const westEnd = 26.2;

/** A length of street wall with its foot well under the pavement. */
function wallPart(out, key, [x0, x1], top, color, front = wallFront) {
  box(out, key, [x0, street(x1) - 1.9, wallBack], [x1, top, front], color);
}
function stoneLength(out, [x0, x1]) {
  wallPart(out, 'rubble', [x0, x1], stoneTop, rubble);
  box(out, 'wall', [x0, stoneTop, wallBack - 0.03], [x1, whiteTop, wallFront + 0.03], plaster);
}
/** The blue openwork course: a chain of square rings, every other one lower. */
function blueCourse(out, [x0, x1], detail) {
  const [near, far] = [wallFront - 0.05, wallFront - 0.2];
  if (detail < 2) {
    box(out, 'iron', [x0, whiteTop, far], [x1, courseTop - 0.06, near], courseBlue);
    return;
  }
  const count = Math.round((x1 - x0) / 0.62);
  const step = (x1 - x0) / count;
  box(out, 'iron', [x0, whiteTop, far], [x1, whiteTop + 0.08, near], courseBlue);
  for (let i = 0; i < count; i++) {
    const x = x0 + i * step;
    for (const at of [0, 0.4]) box(out, 'iron', [x + at * step, whiteTop + 0.08, far], [x + (at + 0.16) * step, courseTop, near], courseBlue);
    box(out, 'iron', [x + 0.16 * step, courseTop - 0.09, far], [x + 0.4 * step, courseTop, near], courseBlue);
    box(out, 'iron', [x + 0.56 * step, whiteTop + 0.15, far], [x + step, whiteTop + 0.24, near], courseBlue);
  }
}

/** The entrance at number 33: tiled opening, tiled pier, mosaic steps up to a blue door. */
function serviceEntrance(out, detail) {
  const [x0, x1] = service.opening;
  const [w0, w1] = service.white;
  const floor = street((x0 + x1) / 2) + 0.12;
  const lintel = floor + 2.42;
  wallPart(out, 'wall', [w0, x0], service.top, plaster);
  wallPart(out, 'wall', [x1, w1], service.top, plaster);
  box(out, 'wall', [x0, lintel, wallBack], [x1, service.top, wallFront], plaster);
  box(out, 'wall', [w0, service.top, wallBack - 0.05], [w1, service.top + 0.1, wallFront + 0.05], plaster);
  tileFrame(out, [x0, x1], [floor, lintel], wallFront + 0.035, 0.2, false, detail);
  box(out, 'stone', [x0, street(x1) - 1.6, wallBack - 1.9], [x1, floor, wallFront], mosaic);
  const steps = 5;
  for (let i = detail ? 1 : steps; i <= steps; i++) {
    const z = 16.35 - i * 0.29;
    box(out, 'tile', [x0, floor - 0.2, 14.45], [x1, floor + i * 0.17, z], i % 2 ? mosaic : tint(mosaic, 1.25));
  }
  const landing = floor + steps * 0.17;
  for (const x of [x0 - 0.18, x1])
    box(out, 'wall', [x, -0.6, 14.4], [x + 0.18, lintel + 0.5, wallBack + 0.02], plaster);
  // The pier stands in the opening; a sloping parapet divides the two flights behind it.
  const mid = (x0 + x1) / 2 + 0.05;
  box(out, 'tile', [mid - 0.23, floor - 0.1, 16.12], [mid + 0.23, floor + 1.55, 16.58], ceramic);
  if (detail === 2) motifs(out, (a, b) => [a, b, 16.61], [mid - 0.22, mid + 0.22], [floor + 0.03, floor + 1.53], 0.15);
  box(out, 'iron', [mid - 0.05, floor + 1.55, 16.3], [mid + 0.05, floor + 2.15, 16.4], black);
  if (detail) box(out, 'iron', [mid - 0.16, floor + 1.86, 16.27], [mid + 0.16, floor + 2.0, 16.43], black);
  box(out, 'wall', [mid - 0.1, floor, 14.45], [mid + 0.1, landing + 0.85, 16.15], plaster);
  // Blue door at the head of the left flight.
  box(out, 'iron', [x0 + 0.12, landing, 14.44], [mid - 0.2, landing + 1.66, 14.56], doorBlue);
  if (detail) {
    // Two grille gates stand open against the wall.
    for (const [g0, g1] of [[x0 - 1.35, x0 - 0.24], [x1 + 0.24, x1 + 1.35]]) {
      const z = wallFront + 0.1;
      const bar = (a, b, c, d) => box(out, 'iron', [a, c, z], [b, d, z + 0.035], black);
      for (const y of [floor + 0.05, floor + 0.62, floor + 1.2, floor + 1.75]) bar(g0, g1, y, y + 0.045);
      const count = detail === 2 ? 9 : 4;
      for (let i = 0; i <= count; i++) {
        const x = g0 + ((g1 - g0 - 0.03) * i) / count;
        box(out, 'iron', [x, floor + 0.05, z + 0.035], [x + 0.03, floor + 1.8, z + 0.07], black);
      }
    }
    box(out, 'stone', [x0 - 1.02, floor + 1.95, wallFront], [x0 - 0.42, floor + 2.5, wallFront + 0.05], [0.55, 0.46, 0.36]);
  }
}

/** The visitors' entrance: sign panel, tiled doorway with a yellow board, tiled photo mural. */
function visitorEntrance(out, detail) {
  const [w0, w1] = sign.white;
  const [d0, d1] = sign.door;
  const [m0, m1] = sign.mural;
  const floor = street((d0 + d1) / 2);
  const head = 1.42;
  const deep = wallBack - 1.5;
  wallPart(out, 'wall', [w0, d0], whiteTop, plaster, wallFront + 0.06);
  wallPart(out, 'wall', [d1, w1], whiteTop, plaster, wallFront + 0.06);
  box(out, 'wall', [d0, head, wallBack], [d1, whiteTop, wallFront + 0.06], plaster);
  // The lobby behind the doorway, closed so that the opening reads dark.
  box(out, 'wall', [d0 - 0.2, floor - 2, deep - 0.2], [d1 + 0.2, head + 0.3, deep], tint(plaster, 0.45));
  for (const x of [d0 - 0.2, d1]) box(out, 'wall', [x, floor - 2, deep], [x + 0.2, head + 0.3, wallBack], tint(plaster, 0.5));
  box(out, 'wall', [d0, head + 0.05, deep], [d1, head + 0.3, wallBack], tint(plaster, 0.4));
  box(out, 'stone', [d0, floor - 2.4, deep], [d1, floor, wallFront + 0.06], tint(paving, 0.6));
  const front = wallFront + 0.095;
  tileFrame(out, sign.door, [floor, head], front, 0.36, false, detail);
  // Yellow board on a low tiled sill.
  box(out, 'iron', [d1 - 1.12, floor + 0.32, 16.0], [d1, head, 16.12], yellow);
  box(out, 'tile', [d1 - 1.12, floor, 15.9], [d1, floor + 0.32, wallFront + 0.06], ceramic);
  if (detail === 2) {
    motifs(out, (a, b) => [a, b, front], [d1 - 1.1, d1 - 0.02], [floor + 0.02, floor + 0.3], 0.18);
    for (const [y, wide] of [[1.02, 0.62], [0.66, 0.42], [0.56, 0.36], [0.46, 0.4], [0.24, 0.34], [0.14, 0.38]])
      sheet(out, 'iron', [d1 - 0.9, d1 - 0.9 + wide], [floor + y + 0.6, floor + y + 0.66], 16.15, tint(yellow, 0.18));
  }
  // The mural is a printed photograph; only its large light and dark parts are drawn.
  const [low, high] = [-1.12, head];
  tileFrame(out, sign.mural, [low, high], front, 0.36, true, detail);
  sheet(out, 'iron', sign.mural, [low, high], front, [0.42, 0.33, 0.06]);
  if (detail) {
    const z = front + 0.03;
    const at = (u) => m0 + u * (m1 - m0);
    const up = (v) => low + v * (high - low);
    sheet(out, 'iron', [at(0), at(1)], [up(0), up(0.36)], z, [0.1, 0.085, 0.03]);
    sheet(out, 'iron', [at(0.6), at(1)], [up(0.66), up(1)], z, [0.05, 0.045, 0.025]);
    const arch = [[0.08, 0.42], [0.23, 0.42], [0.23, 0.7], [0.19, 0.78], [0.12, 0.78], [0.08, 0.7]];
    face(out, 'iron', arch.map(([u, v]) => [at(u), up(v), z]), [0.07, 0.05, 0.02]);
    for (const u of [0.25, 0.4]) sheet(out, 'iron', [at(u), at(u + 0.06)], [up(0.72), up(0.94)], z, [0.1, 0.08, 0.03]);
    const person = (u, coat, sash) => {
      const part = (points, color, lift) => face(out, 'iron', points.map(([a, b]) => [at(u + a), up(b), z + lift]), color);
      part([[-0.11, 0], [0.11, 0], [0.09, 0.42], [0.05, 0.55], [-0.05, 0.55], [-0.09, 0.42]], coat, 0.03);
      part([[-0.035, 0.55], [0.035, 0.55], [0.04, 0.68], [-0.04, 0.68]], [0.45, 0.33, 0.12], 0.03);
      part([[-0.05, 0.68], [0.05, 0.68], [0.015, 0.8], [-0.015, 0.8]], sash, 0.06);
      if (detail === 2) part([[-0.06, 0.2], [-0.02, 0.16], [0.06, 0.5], [0.02, 0.52]], sash, 0.06);
    };
    person(0.47, [0.5, 0.38, 0.07], [0.08, 0.065, 0.03]);
    person(0.72, [0.035, 0.03, 0.022], [0.62, 0.5, 0.16]);
  }
  // Light-blue sign panel over the whole white part.
  const panel = { x: [w0 + 0.45, w1 - 0.3], y: [1.98, 3.3] };
  box(out, 'iron', [panel.x[0], panel.y[0], wallFront], [panel.x[1], panel.y[1], wallFront + 0.3], signBlue);
  signText(out, detail, panel, wallFront + 0.3, black, plaster);
}

function streetWall(out, detail) {
  serviceEntrance(out, detail);
  visitorEntrance(out, detail);
  stoneLength(out, [service.white[1], 4.2]);
  stoneLength(out, [4.2, sign.white[0]]);
  stoneLength(out, [sign.white[1], westEnd]);
  blueCourse(out, [service.white[1], westEnd], detail);
}

/** The garden side: tiled lean-to with a window band, a tiled plinth, a red door, the yellow pool. */
function patio(out, detail) {
  const [x0, x1] = [-11.65, -3.28];
  const [eave, wallLine, back] = [-1.55, -0.35, 2.4];
  // The white wall over the lean-to, capped with tiles.
  box(out, 'wall', [-11.91, 0.3, back], [x1, 4.4, back + 0.35], plaster);
  box(out, 'roof', [-11.95, 4.4, back - 0.1], [x1 + 0.05, 4.52, back + 0.45], clay);
  // Lean-to roof as a slab.
  const [low, high, thick] = [2.62, 3.62, 0.16];
  const over = [[-11.9, low, eave], [x1, low, eave], [x1, high, back], [-11.9, high, back]];
  face(out, 'roof', [over[1], over[0], over[3], over[2]], clay);
  face(out, 'wood', over.map(([x, y, z]) => [x, y - thick, z]), tint(timber, 1.4));
  face(out, 'iron', [over[1], [x1, low - thick, eave], [-11.9, low - thick, eave], over[0]], red);
  face(out, 'wood', [over[0], [-11.9, low - thick, eave], [-11.9, high - thick, back], over[3]], timber);
  if (detail === 2) rolls(out, [over[1], over[0]], [over[2], over[3]], 0.42);
  // The recessed garden wall: dark wooden frame, white panels, wide windows.
  box(out, 'wall', [-11.91, 0.3, wallLine], [x1, 2.75, back], plaster);
  box(out, 'wood', [-10.3, 0.72, wallLine - 0.07], [x1, 2.5, wallLine], timber);
  for (const [a, b] of detail ? [[-9.0, -7.75], [-7.6, -6.35], [-4.95, -3.6]] : [[-9.0, -6.35]])
    box(out, 'dark', [a, 0.95, wallLine - 0.11], [b, 2.28, wallLine - 0.07], glass);
  for (const [a, b] of [[-10.18, -9.15], [-6.2, -5.1]])
    box(out, 'wall', [a, 0.9, wallLine - 0.11], [b, 2.32, wallLine - 0.07], plaster);
  box(out, 'iron', [-11.55, 0.32, wallLine - 0.09], [-10.65, 2.5, wallLine], red);
  // Planter plinth of blue and white tiles under the eave.
  box(out, 'tile', [x0, -0.9, -1.46], [x1, 0.74, -1.12], detail === 2 ? ceramic : [0.6, 0.63, 0.7]);
  if (detail === 2)
    motifs(out, (a, b) => [x0 + x1 - a, b, -1.49], [x0, x1], [0.2, 0.74], 0.27);
  // Garden wall on the boundary with the neighbour.
  box(out, 'wall', [-11.86, -2, -14.5], [-11.62, 3.0, -1.6], gardenGreen);
  // Pool: a broad yellow kerb round dark water, on the mapped outline.
  const [cx, cz, hx, hz] = [-8.0, -7.5, 2.75, 3.15];
  const count = detail === 2 ? 20 : 12;
  const oval = (grow, y) =>
    Array.from({ length: count }, (_, i) => {
      const t = (-2 * Math.PI * (i + 0.5)) / count;
      const soft = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
      return [cx + (hx + grow) * soft(Math.cos(t)), y, cz + (hz + grow) * soft(Math.sin(t))];
    });
  const kerb = [oval(0.12, -1.3), oval(0.12, 0.4), oval(-0.5, 0.4), oval(-0.5, 0.05)];
  for (let ring = 0; ring < 3; ring++)
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      const strip = [kerb[ring][i], kerb[ring][j], kerb[ring + 1][j], kerb[ring + 1][i]];
      face(out, 'iron', strip, tint(yellow, ring === 2 ? 0.45 : 1));
    }
  face(out, 'dark', oval(-0.45, 0.2), [0.03, 0.05, 0.035]);
}

function house(out, detail) {
  retainingSkirt(out);
  box(out, 'stone', [-11.91, 0, -1.2], [10.79, 0.32, 14.53], paving);
  box(out, 'stone', [-3.25, 0, -14.57], [10.79, 0.32, -1.19], paving);
  box(out, 'wall', [-11.91, 0.3, 2.7], [10.79, 3.69, 14.5], plaster);
  box(out, 'wall', [-3.28, 0.3, -12.68], [10.79, 3.75, 2.8], plaster);
  hip(out, [-11.89, 11.02, 2.62, 14.75], 3.66, 5.63, detail);
  hip(out, [-3.51, 11.01, -14.81, 3.4], 3.7, 5.3, detail);
  patio(out, detail);
  // Garden veranda with stout white piers.
  box(out, 'stone', [-3.22, 0.16, -14.8], [10.54, 0.32, -12.07], paving);
  box(out, 'roof', [-3.2, 0.29, -14.54], [10.48, 0.35, -12.37], clay);
  box(out, 'wood', [-3.2, 3.45, -14.52], [10.75, 3.68, -14.18], timber);
  for (const x of [-2.93, 1.37, 5.68, 10.42]) {
    const ring = (half, y) => [
      [x - half, y, -14.35 + half],
      [x + half, y, -14.35 + half],
      [x + half, y, -14.35 - half * 0.5],
      [x - half, y, -14.35 - half * 0.5],
    ];
    loft(out, 'wall', [ring(0.32, 0.34), ring(0.22, 3.6)], plaster);
  }
  for (const x of [-0.46, 4.12, 8.25]) {
    box(out, 'wood', [x - 0.83, 0.47, -12.76], [x + 0.83, 2.91, -12.6], timber);
    box(out, 'dark', [x - 0.69, 0.57, -12.8], [x + 0.69, 2.83, -12.66], glass);
  }
  if (detail) {
    for (const x of [-3.28, 10.79]) for (const z of [-10.8, -6.5]) sideWindow(out, x, z, detail);
    for (const z of [3.1, 7.6, 11.4]) sideWindow(out, 10.79, z, detail);
  }
  streetWall(out, detail);
}

export const buildSkyline = (out) => house(out, 0);
export const buildDistrict = (out) => house(out, 1);
export const buildMaster = (out) => house(out, 2);
