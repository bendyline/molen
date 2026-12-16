import { readFileSync } from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), 'utf8'));
const frame = read('map-frame.json');
const references = read('reference-observations.json');
// Generic estate woodshed, not a reconstruction of the real shed (no open photograph or plan of
// it is known): a 6 x 4 m board shed on a low stone footing under a lean-to roof that rises at 12°
// from a 2.2 m back eave to the front, with a 0.3 m overhang; a 1.6 x 1.9 m double plank door
// centred on the front and a slatted vent in each end wall to air the firewood. Weathered timber
// and a green sheet-metal roof follow the estate's photographed service buildings.
const board = [0.5, 0.47, 0.42];
const trim = [0.4, 0.37, 0.33];
const green = [0.22, 0.38, 0.31];
const plinth = [0.53, 0.51, 0.46];
const recess = [0.18, 0.17, 0.15];

const x0 = -3;
const x1 = 3;
const z0 = -2;
const z1 = 2;
const wallBase = 0.15;
const overhang = 0.3;
const roofY = (z) => 2.2 + (z - z0) * Math.tan((12 * Math.PI) / 180);
const door = { half: 0.8, head: wallBase + 1.9 };
const vent = { half: 0.5, sill: 1.3, head: 2.0 };

// Planar polygon facing `dir`.
function panel(out, slot, points, dir, color = board) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : points.toReversed();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function frontAndBack(out, detail) {
  const back = roofY(z0),
    front = roofY(z1);
  panel(out, 'boards', [[x0, wallBase, z0], [x1, wallBase, z0], [x1, back, z0], [x0, back, z0]], [0, 0, -1]);
  const f = (a, b, y0, y1, color) =>
    panel(out, 'boards', [[a, y0, z1], [b, y0, z1], [b, y1, z1], [a, y1, z1]], [0, 0, 1], color);
  f(x0, -door.half, wallBase, front);
  f(door.half, x1, wallBase, front);
  f(-door.half, door.half, door.head, front);
  // Door leaves set 0.1 m into the opening, with reveals.
  const d = z1 - 0.1;
  panel(out, 'boards', [[-door.half, wallBase, d], [door.half, wallBase, d], [door.half, door.head, d], [-door.half, door.head, d]], [0, 0, 1], recess.map((v) => v * 1.6));
  for (const x of [-door.half, door.half])
    panel(out, 'boards', [[x, wallBase, d], [x, wallBase, z1], [x, door.head, z1], [x, door.head, d]], [-Math.sign(x), 0, 0], trim);
  panel(out, 'boards', [[-door.half, door.head, d], [door.half, door.head, d], [door.half, door.head, z1], [-door.half, door.head, z1]], [0, -1, 0], trim);
  if (detail >= 1) {
    box(out, 'boards', [-door.half - 0.1, wallBase, z1], [-door.half, door.head + 0.1, z1 + 0.03], trim);
    box(out, 'boards', [door.half, wallBase, z1], [door.half + 0.1, door.head + 0.1, z1 + 0.03], trim);
    box(out, 'boards', [-door.half - 0.1, door.head, z1], [door.half + 0.1, door.head + 0.1, z1 + 0.03], trim);
    box(out, 'boards', [-0.015, wallBase, d], [0.015, door.head, d + 0.02], recess);
  }
  if (detail >= 2)
    for (const side of [-1, 1])
      for (const y of [0.55, door.head - 0.4])
        box(out, 'boards', [side > 0 ? 0.05 : -door.half + 0.05, y, d], [side > 0 ? door.half - 0.05 : -0.05, y + 0.12, d + 0.03], trim);
  if (detail < 3) return;
  // Board battens every 0.25 m.
  for (let x = x0 + 0.25; x < x1 - 0.01; x += 0.25) {
    box(out, 'boards', [x - 0.012, wallBase, z0 - 0.012], [x + 0.012, back - 0.03, z0], trim);
    if (Math.abs(x) > door.half + 0.12)
      box(out, 'boards', [x - 0.012, wallBase, z1], [x + 0.012, front - 0.03, z1 + 0.012], trim);
  }
}

function endWall(out, x, detail) {
  const dir = [Math.sign(x), 0, 0];
  const e = (a, b, lo, hiA, hiB, color) =>
    panel(out, 'boards', [[x, lo, a], [x, lo, b], [x, hiB, b], [x, hiA, a]], dir, color);
  const { half, sill, head } = vent;
  e(z0, -half, wallBase, roofY(z0), roofY(-half));
  e(half, z1, wallBase, roofY(half), roofY(z1));
  e(-half, half, wallBase, sill, sill);
  e(-half, half, head, roofY(-half), roofY(half));
  const inner = x - Math.sign(x) * 0.12;
  panel(out, 'boards', [[inner, sill, -half], [inner, sill, half], [inner, head, half], [inner, head, -half]], dir, recess);
  for (const z of [-half, half])
    panel(out, 'boards', [[inner, sill, z], [x, sill, z], [x, head, z], [inner, head, z]], [0, 0, -Math.sign(z)], trim);
  for (const y of [sill, head])
    panel(out, 'boards', [[inner, y, -half], [x, y, -half], [x, y, half], [inner, y, half]], [0, y === sill ? 1 : -1, 0], trim);
  const slats = [2, 4, 6, 8][detail];
  const spacing = (head - sill) / slats;
  for (let i = 0; i < slats; i++) {
    const y = sill + (i + 0.5) * spacing;
    const outer = x - Math.sign(x) * 0.01,
      deep = x - Math.sign(x) * 0.09;
    panel(out, 'boards', [[outer, y - spacing * 0.3, -half], [outer, y - spacing * 0.3, half], [deep, y + spacing * 0.3, half], [deep, y + spacing * 0.3, -half]], [Math.sign(x), 1, 0], trim);
  }
}

function roof(out, detail) {
  const a = x0 - overhang;
  const b = x1 + overhang;
  const c = z0 - overhang;
  const d = z1 + overhang;
  const ring = (rise) => [
    [a, roofY(c) + rise, c],
    [b, roofY(c) + rise, c],
    [b, roofY(d) + rise, d],
    [a, roofY(d) + rise, d],
  ];
  const top = ring(0.12);
  const bottom = ring(0);
  panel(out, 'roof', top, [0, 1, 0], green);
  panel(out, 'boards', bottom, [0, -1, 0], trim);
  const outward = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  for (const [i, p] of bottom.entries()) {
    const j = (i + 1) % bottom.length;
    panel(out, 'roof', [p, bottom[j], top[j], top[i]], outward[i], green);
  }
  if (detail < 2) return;
  const seams = detail === 2 ? 6 : 12;
  for (let i = 1; i < seams; i++) {
    const x = a + ((b - a) * i) / seams;
    beam(out, 'roof', [x, roofY(c + 0.04) + 0.128, c + 0.04], [x, roofY(d - 0.04) + 0.128, d - 0.04], 0.026, 0.03, green);
  }
}

function build(out, detail) {
  box(out, 'base', [x0 - 0.06, -0.5, z0 - 0.06], [x1 + 0.06, wallBase, z1 + 0.06], plinth);
  frontAndBack(out, detail);
  endWall(out, x0, detail);
  endWall(out, x1, detail);
  roof(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

export const woodshedStudy = {
  id: frame.candidateId,
  title: frame.title,
  category: 'museum',
  wikidataId: frame.wikidataId,
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: buildCloseup,
  brief: references.appearance,
  sourceNotice:
    'Original mesh with shared standing-seam metal, vertical timber and weathered stone surfaces. The form is a generic estate woodshed; no photograph of the shed sets its geometry.',
  sourceFacts: {
    horizontalBasis: frame.identityStatus,
    architecturalHeights: references.dimensions,
  },
  geometrySource: references.appearance,
  limitations: references.limitations,
  nativeAxes: frame.nativeAxes,
  scaleBasis: references.dimensions,
  refs: references.pages,
  sourceScripts: ['models/generate-woodshed.mjs', 'models/woodshed-model.mjs'],
  generationCommand:
    'node content/worldgen/source/places/uc/ucd/woodshed_yasnaya_polyana/models/generate-woodshed.mjs',
  qaCameras: [],
};
