/** Two offset tapering tubes and folded helices over a continuous pedestrian path. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  screen: { slot: 'trim', graph: 'metal_expanded_diamond', roughness: 0.66, metallic: 0.18 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.68, metallic: 0.24 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wood: { slot: 'foundation', graph: 'wood_vertical', roughness: 0.86, metallic: 0 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const steel = rgb('9daaaa');
const rim = rgb('a9b1ab');
const ribs = rgb('8d9c99');
const shaded = rgb('828e89');
const ribsLight = rgb('a8ad9f');
const concrete = rgb('979286');
const landing = rgb('a5a098');
const turf = rgb('85886a');
const bronze = rgb('8d765c');
const deck = ['a29173', 'a99b7d', 'a39478', '9b8c71'].map(rgb);
const mesh = ['c1c7bf', 'b1bbb5', 'b7beb6', 'aeb8b3'].map(rgb);

const levels = {
  skyline: { steps: 21, strips: 2, sides: 10, deck: 5, frames: 0, cross: 0, ribs: 0, fine: false },
  district: {
    steps: 36,
    strips: 3,
    sides: 16,
    deck: 11,
    frames: 1,
    cross: 18,
    ribs: 2,
    fine: false,
  },
  street: { steps: 56, strips: 3, sides: 22, deck: 21, frames: 3, cross: 36, ribs: 4, fine: true },
  closeup: { steps: 90, strips: 5, sides: 32, deck: 39, frames: 4, cross: 59, ribs: 7, fine: true },
};

const south = {
  start: [-150, 4.15, 0],
  end: [0, 8.22, 0],
  diameter: [5, 12],
  deck: [4.5, 7.35],
  phase: 0.32,
  turns: 2.83,
  piers: [0.115, 0.882],
};

const north = {
  start: [6.6, 8.23, 9.2],
  end: [134.18, 4.73, 19.56],
  diameter: [11.8, 5],
  deck: [7.25, 4.5],
  phase: -0.93,
  turns: 2.38,
  piers: [0.13, 0.88],
};

const mix = (a, b, t) => a + (b - a) * t;

function crossSection(body) {
  const dx = body.end[0] - body.start[0];
  const dz = body.end[2] - body.start[2];
  const length = Math.hypot(dx, dz);
  const sideX = -dz / length;
  const sideZ = dx / length;
  const radius = (t) => mix(...body.diameter, t) / 2;
  function point(t, y, lateral) {
    return [
      mix(body.start[0], body.end[0], t) + sideX * lateral,
      mix(body.start[1], body.end[1], t) + y,
      mix(body.start[2], body.end[2], t) + sideZ * lateral,
    ];
  }
  const R = (t, angle, inset = 0) => {
    const r = radius(t);
    return point(t, r * 0.462 + (r + inset) * Math.cos(angle), (r + inset) * Math.sin(angle));
  };
  const D = (t, side, y) => point(t, y, side * mix(...body.deck, t) * 0.5);
  return { point, R, D };
}

function tape(out, body, section, options) {
  const { R } = section;
  const phase = (t) => body.phase + t * 2 * Math.PI * body.turns;
  const ribbon = 1.94;
  for (const offset of [0, Math.PI]) {
    for (let i = 0; i < options.steps; i++) {
      const u = i / options.steps;
      const v = (i + 1) / options.steps;
      for (let j = 0; j < options.strips; j++) {
        const angle = offset + (ribbon * j) / options.strips;
        const next = offset + (ribbon * (j + 1)) / options.strips;
        const t0 = phase(u);
        const t1 = phase(v);
        const A = R(u, t0 + angle);
        const B = R(u, t0 + next);
        const C = R(v, t1 + next);
        const D = R(v, t1 + angle);
        quad4(out, 'screen', A, B, C, D, mesh[(Math.floor(i / 4) + j) % mesh.length]);
        if (options.fine) {
          quad4(
            out,
            'screen',
            R(v, t1 + angle, -0.044),
            R(v, t1 + next, -0.044),
            R(u, t0 + next, -0.044),
            R(u, t0 + angle, -0.044),
            mesh[(Math.floor(i / 4) + j) % mesh.length],
          );
        }
      }
    }
  }
}

function rimRing(out, section, station, options, width, shade) {
  const { R } = section;
  const t0 = Math.max(0, station - width);
  const t1 = Math.min(1, station + width);
  for (let i = 0; i < options.sides; i++) {
    const a = (2 * Math.PI * i) / options.sides;
    const b = (2 * Math.PI * (i + 1)) / options.sides;
    quad4(out, 'steel', R(t0, a, 0.05), R(t0, b, 0.05), R(t1, b, 0.05), R(t1, a, 0.05), shade);
    if (options.fine) {
      quad4(
        out,
        'steel',
        R(t1, a, -0.07),
        R(t1, b, -0.07),
        R(t0, b, -0.07),
        R(t0, a, -0.07),
        shade,
      );
    }
  }
}

function truss(out, section, body, options) {
  const { R } = section;
  rimRing(out, section, 0, options, 0.004, rim);
  rimRing(out, section, 1, options, 0.004, rim);
  for (let i = 1; i <= options.ribs; i++)
    rimRing(out, section, i / (options.ribs + 1), options, 0.0012, ribsLight);
  if (!options.cross) return;
  for (let chord = 0; chord < 4; chord++) {
    const axis = (Math.PI * chord) / 2;
    beam(out, 'steel', R(0, axis, -0.17), R(1, axis, -0.17), 0.31, 0.32, ribs);
  }
  for (let diagonal = 0; diagonal < options.frames; diagonal++) {
    const phase = body.phase + (diagonal % 2) * Math.PI;
    const direction = diagonal < 2 ? 1 : -1;
    const path = (t) => R(t, phase + direction * t * 2 * Math.PI * body.turns, -0.093);
    for (let i = 0; i < options.cross; i++) {
      beam(
        out,
        'steel',
        path(i / options.cross),
        path((i + 1) / options.cross),
        0.21,
        0.23,
        shaded,
      );
    }
  }
}

function walkway(out, section, options) {
  const { D } = section;
  for (let i = 0; i < options.deck; i++) {
    const t0 = i / options.deck;
    const t1 = (i + 1) / options.deck;
    quad4(out, 'wood', D(t0, 1, 0), D(t1, 1, 0), D(t1, -1, 0), D(t0, -1, 0), deck[i % deck.length]);
    quad4(out, 'steel', D(t0, -1, -0.52), D(t0, 1, -0.52), D(t1, 1, -0.52), D(t1, -1, -0.52), ribs);
    quad4(out, 'wood', D(t0, 1, -0.52), D(t1, 1, -0.52), D(t1, 1, 0), D(t0, 1, 0), bronze);
    quad4(out, 'wood', D(t1, -1, -0.52), D(t0, -1, -0.52), D(t0, -1, 0), D(t1, -1, 0), bronze);
  }
  for (const side of [-1, 1]) {
    const u = side * 0.945;
    beam(out, 'steel', D(0, u, 1.15), D(1, u, 1.15), 0.097, 0.09, steel);
    if (options.fine) {
      for (let i = 1; i < options.deck; i++) {
        const t = i / options.deck;
        beam(out, 'steel', D(t, u, 0.035), D(t, u, 1.18), 0.055, 0.059, steel);
      }
    }
  }
}

function bases(out, section, body) {
  for (const station of body.piers) {
    const [x, y, z] = section.point(station, -1.7, 0);
    abox(out, 'concrete', [x - 1.88, 0, z - 2.89], [x + 1.88, 0.58, z + 2.89], concrete);
    for (const side of [-1, 1]) {
      beam(
        out,
        'steel',
        [x - 2.86, 0.44, z + side * 2.22],
        [x + 0.92, y + 1.4, z + side * 1.66],
        0.63,
        0.67,
        steel,
      );
    }
  }
}

function meeting(out, options) {
  const ring = [
    [-4.5, -4.0],
    [8.7, -4.0],
    [16.9, 3.4],
    [14.1, 13.7],
    [4.0, 14.7],
    [-1.9, 9.8],
  ];
  const terrace = outwardRing(ring);
  const slopeFoot = ([x, z]) => [5.1 + (x - 5.1) * 1.82, 0, 5.8 + (z - 5.8) * 1.76];
  for (let i = 0; i < terrace.length; i++) {
    const a = terrace[i];
    const b = terrace[(i + 1) % terrace.length];
    quad4(out, 'turf', slopeFoot(a), slopeFoot(b), [b[0], 7.57, b[1]], [a[0], 7.57, a[1]], turf);
  }
  extrude(out, 'concrete', ring, 7.57, 8.2, concrete, { top: false });
  fan(out, 'concrete', ring.map(([x, z]) => [x, 8.2, z]).reverse(), landing);
  const rails = [
    [
      [-4.4, 9.29, -4],
      [8.7, 9.29, -4],
    ],
    [
      [8.7, 9.29, -4],
      [16.8, 9.29, 3.4],
    ],
    [
      [14.1, 9.29, 13.7],
      [4, 9.29, 14.7],
    ],
  ];
  for (const [a, b] of rails) beam(out, 'steel', a, b, 0.12, 0.12, steel);
  if (options.fine) {
    for (const [a, b] of rails) {
      for (const t of [0.23, 0.52, 0.77]) {
        const p = [mix(a[0], b[0], t), 9.29, mix(a[2], b[2], t)];
        beam(out, 'steel', p, [p[0], 8.21, p[2]], 0.079, 0.078, steel);
      }
    }
  }
}

function build(out, options) {
  for (const body of [south, north]) {
    const section = crossSection(body);
    bases(out, section, body);
    walkway(out, section, options);
    tape(out, body, section, options);
    truss(out, section, body, options);
  }
  meeting(out, options);
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
