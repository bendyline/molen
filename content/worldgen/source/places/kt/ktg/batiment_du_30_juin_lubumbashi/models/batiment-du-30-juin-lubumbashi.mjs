/**
 * Bâtiment du 30 Juin, Lubumbashi, the former municipal theatre: a ribbed white drum under a flat
 * disc roof, two wings with checkered concrete screens that open toward the square, and between
 * them a glazed entrance with canopy and balcony. Plan from OpenStreetMap way 281021741; the front
 * from one openly licensed photograph. Local +Z is the entrance front.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const white = rgb('e9e5da');
const groove = rgb('cfcabd');
const soffit = rgb('ddd8ca');
const slab = rgb('e3decf');
const edge = rgb('3d4143');
const roofing = rgb('8f8f8b');
const hole = ['3b3833', '45413a', '403c36'].map(rgb);
const stone = rgb('6f6455');
const plinth = rgb('b3aa9a');
const pane = ['39464b', '435157', '3e4b50'].map(rgb);
const blue = rgb('7d97b4');
const bronze = rgb('5b4a3c');

const FOUNDATION = -2.4;
const HALL = [0, -1];
const RADIUS = 16.2;
const EAVE = 12.2;
const WING = 7.4;
const TERRACE = 2.7;

/** Points on the drum, evenly spaced, counterclockwise from above. */
const drum = (sides, radius, from = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const a = from - (i / sides) * Math.PI * 2;
    return [HALL[0] + radius * Math.cos(a), HALL[1] + radius * Math.sin(a)];
  });

function hall(out, detail) {
  const sides = [24, 48, 90][detail];
  extrude(out, 'wall', drum(sides, RADIUS), FOUNDATION, EAVE + 0.2, white, { top: false });
  // Flared soffit, dark rim and the flat roof disc.
  const inner = drum(sides, RADIUS - 0.1),
    outer = drum(sides, RADIUS + 1.9);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const at = (ring, k, y) => [ring[k][0], y, ring[k][1]];
    quad4(
      out,
      'trim',
      at(inner, i, EAVE),
      at(inner, j, EAVE),
      at(outer, j, EAVE + 0.75),
      at(outer, i, EAVE + 0.75),
      soffit,
    );
    quad4(
      out,
      'roof',
      at(outer, i, EAVE + 0.75),
      at(outer, j, EAVE + 0.75),
      at(outer, j, EAVE + 1.1),
      at(outer, i, EAVE + 1.1),
      edge,
    );
  }
  extrude(out, 'roof', outer, EAVE + 1.1, EAVE + 1.2, edge, { topColor: roofing });
  if (detail === 0) return;
  // Shadow grooves between the vertical panels, on the part that rises above the wings.
  const count = detail === 1 ? 45 : 90;
  const ring = drum(count, RADIUS + 0.02, Math.PI / count);
  for (const [x, z] of ring) {
    if (z < -11) continue;
    const n = [(x - HALL[0]) / RADIUS, (z - HALL[1]) / RADIUS],
      t = [-n[1], n[0]],
      w = detail === 1 ? 0.12 : 0.07;
    const P = (s, y) => [x + n[0] * 0.05 - t[0] * s, y, z + n[1] * 0.05 - t[1] * s];
    quad4(out, 'wall', P(-w, 4.6), P(w, 4.6), P(w, EAVE), P(-w, EAVE), groove);
  }
}

/** Checkered screen: dark openings shifted by half a row in every other column. */
function screen(out, F, u0, u1, y0, y1, columns, rowHeight, floorAt) {
  const step = (u1 - u0) / columns;
  for (let c = 0; c < columns; c++) {
    const a = u0 + c * step + step * 0.13,
      b = u0 + (c + 1) * step - step * 0.13;
    const low = floorAt ? floorAt((c + 0.5) / columns) : y0;
    const shift = c % 2 ? rowHeight / 2 : 0;
    let n = 0;
    for (let y = y1 - 0.12 - shift; y - rowHeight * 0.62 > low + 0.08; y -= rowHeight) {
      quad4(
        out,
        'glass',
        F.P(a, y - rowHeight * 0.62, 0.05),
        F.P(b, y - rowHeight * 0.62, 0.05),
        F.P(b, y, 0.05),
        F.P(a, y, 0.05),
        hole[(c + n++) % 3],
      );
    }
  }
}

function wing(out, side, detail) {
  const at = (x, z) => [side * x, z];
  const inner = at(8.3, 15),
    corner = at(22.4, 21),
    back = at(26, 12.8),
    root = at(14.6, 5.5),
    hidden = at(8.3, 5.5);
  const plan = [inner, corner, back, root, hidden];
  extrude(out, 'wall', plan, FOUNDATION, WING, white);
  // Overhanging roof slab with a sharp inner tip.
  extrude(
    out,
    'trim',
    [at(5.6, 15.4), at(8.2, 16.4), at(22.9, 22.6), at(27.6, 12.2), at(15, 4.6), at(8.3, 7)],
    WING,
    WING + 0.38,
    slab,
    { bottom: true, topSlot: 'roof', topColor: roofing },
  );
  const F = side > 0 ? wallFace(inner, corner) : wallFace(corner, inner);
  const L = F.length;
  // u runs from the entrance outward on both sides.
  const U = (u) => (side > 0 ? u : L - u);
  const span = (a, b) => (side > 0 ? [U(a), U(b)] : [U(b), U(a)]);
  // The stair behind the screen lifts its lower edge toward the outer end.
  const stairFrom = 5.6,
    stairTo = 10.1;
  const lift = (u) =>
    u <= stairFrom ? 0.25 : u >= stairTo ? TERRACE : 0.25 + ((u - stairFrom) / (stairTo - stairFrom)) * (TERRACE - 0.25);
  const columns = [6, 16, 16][detail],
    rowHeight = [1.5, 0.6, 0.6][detail];
  const [a, b] = span(0.5, L - 0.7);
  screen(out, F, a, b, 0.25, WING - 0.1, columns, rowHeight, (t) => {
    const u = a + t * (b - a);
    return lift(side > 0 ? u : L - u);
  });
  // Dark stone under the stair and the terrace, with the white stepped edge above it.
  const steps = detail === 0 ? 2 : 6;
  for (let i = 0; i < steps; i++) {
    const u0 = stairFrom + ((stairTo - stairFrom) * i) / steps,
      u1 = stairFrom + ((stairTo - stairFrom) * (i + 1)) / steps,
      y = lift((u0 + u1) / 2);
    const [p, q] = span(u0, u1);
    quad4(out, 'base', F.P(p, -0.4, 0.08), F.P(q, -0.4, 0.08), F.P(q, y, 0.08), F.P(p, y, 0.08), stone);
    if (detail > 0) fbox(out, 'trim', F, p, q, y - 0.12, y + 0.14, 0, 0.32, white, { bottom: true });
  }
  {
    const [p, q] = span(stairTo, L);
    quad4(
      out,
      'base',
      F.P(p, -0.4, 0.08),
      F.P(q, -0.4, 0.08),
      F.P(q, TERRACE - 0.1, 0.08),
      F.P(p, TERRACE - 0.1, 0.08),
      stone,
    );
    fbox(out, 'trim', F, p, q, TERRACE - 0.12, TERRACE + 0.16, 0, 0.32, white, { bottom: true });
  }
  // The outer end: a screen between plain piers, over the side terrace.
  const E = side > 0 ? wallFace(corner, back) : wallFace(back, corner);
  if (detail > 0) screen(out, E, 1.1, E.length - 0.8, 3.1, WING - 0.1, 7, 0.6);
  quad4(
    out,
    'base',
    E.P(0, -0.4, 0.08),
    E.P(E.length, -0.4, 0.08),
    E.P(E.length, TERRACE - 0.1, 0.08),
    E.P(0, TERRACE - 0.1, 0.08),
    stone,
  );
  const t0 = side > 0 ? 0.2 : 2.4,
    t1 = side > 0 ? E.length - 2.4 : E.length - 0.2;
  fbox(out, 'trim', E, t0, t1, TERRACE - 0.18, TERRACE + 0.14, 0, 4.9, slab, { bottom: true });
  for (const u of [t0 + 0.3, t1 - 0.6])
    fbox(out, 'trim', E, u, u + 0.3, FOUNDATION, TERRACE - 0.18, 4.2, 4.5, white);
  if (detail > 0) rail(out, E, t0, t1, TERRACE + 0.14, 4.8, detail, true);
  // The door from the wing onto the balcony.
  const D = side > 0 ? wallFace(hidden, inner) : wallFace(inner, hidden);
  const [d0, d1] = side > 0 ? [D.length - 2.4, D.length - 0.8] : [0.8, 2.4];
  if (detail > 0)
    quad4(
      out,
      'glass',
      D.P(d0, 4.72, 0.05),
      D.P(d1, 4.72, 0.05),
      D.P(d1, 7, 0.05),
      D.P(d0, 7, 0.05),
      pane[1],
    );
}

/** Pale blue pipe railing along a wall frame at distance d, with returns to the wall if asked. */
function rail(out, F, u0, u1, y, d, detail, returns) {
  const line = (a, b, h, w = 0.07) => beam(out, 'trim', a(h), b(h), w, w, blue);
  const A = (h) => F.P(u0, y + h, d),
    B = (h) => F.P(u1, y + h, d),
    a = (h) => F.P(u0, y + h, 0.2),
    b = (h) => F.P(u1, y + h, 0.2);
  for (const h of detail > 1 ? [0.45, 0.8, 1.15] : [0.6, 1.15]) {
    line(A, B, h);
    if (returns) {
      line(a, A, h);
      line(b, B, h);
    }
  }
  const n = Math.max(2, Math.round((u1 - u0) / 2.6));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    beam(out, 'trim', F.P(u, y, d), F.P(u, y + 1.15, d), 0.07, 0.07, blue);
  }
}

function entrance(out, detail) {
  // Ground floor lobby and the balcony slab over it, between the wings.
  abox(out, 'wall', [-8.8, FOUNDATION, 4], [8.8, 4.3, 15.2], white, { bottom: false });
  abox(out, 'trim', [-13.3, 4.35, 14.6], [13.3, 4.7, 19], slab);
  const F = wallFace([-8.8, 15.2], [8.8, 15.2]);
  const panes = detail === 0 ? 1 : 12;
  for (let i = 0; i < panes; i++) {
    const u0 = 0.35 + (16.9 / panes) * i + (panes > 1 ? 0.06 : 0),
      u1 = 0.35 + (16.9 / panes) * (i + 1) - (panes > 1 ? 0.06 : 0);
    quad4(
      out,
      'glass',
      F.P(u0, 0.2, 0.05),
      F.P(u1, 0.2, 0.05),
      F.P(u1, 2.75, 0.05),
      F.P(u0, 2.75, 0.05),
      pane[i % 3],
    );
  }
  if (detail > 0) {
    // One row of screen openings between the canopy and the balcony.
    for (let i = 0; i < 18; i++) {
      const u = 0.5 + (16.6 / 18) * i;
      quad4(
        out,
        'glass',
        F.P(u + 0.12, 3.55, 0.05),
        F.P(u + 0.8, 3.55, 0.05),
        F.P(u + 0.8, 4.1, 0.05),
        F.P(u + 0.12, 4.1, 0.05),
        hole[i % 3],
      );
    }
    const B = wallFace([-13.3, 19], [13.3, 19]);
    rail(out, B, 0.1, B.length - 0.1, 4.7, -0.12, detail, false);
  }
  abox(out, 'trim', [-10.2, 2.9, 15], [10.2, 3.4, 19.8], white);
  const columns = [1, 1.95, 3.9, 4.8, 6.8, 7.8, 9.4];
  for (const c of detail === 0 ? [1.5, 4.4, 9.4] : columns)
    for (const x of [-c, c])
      abox(out, 'trim', [x - 0.13, 0, 19], [x + 0.13, 2.9, 19.26], white, { bottom: false });
  // Balcony supports beyond the canopy.
  for (const x of [-12.9, 12.6])
    abox(out, 'trim', [x, FOUNDATION, 18.4], [x + 0.3, 4.35, 18.7], white, { bottom: false });
  abox(out, 'base', [-14, FOUNDATION, 14], [14, 0.16, 20.6], plinth, { bottom: false });
  if (detail === 0) return;
  // Emblem on its pedestal in front of the drum: a wide bronze bow with an upright.
  abox(out, 'trim', [-0.45, 4.7, 15.2], [0.45, 7.4, 15.8], white, { bottom: false });
  const bow = [
    [-1.75, 9.5],
    [-1.45, 8.5],
    [-0.75, 7.85],
    [0, 7.6],
    [0.75, 7.85],
    [1.45, 8.5],
    [1.75, 9.5],
  ];
  for (let i = 0; i + 1 < bow.length; i++)
    beam(out, 'trim', [...bow[i], 15.6], [...bow[i + 1], 15.6], 0.36, 0.3, bronze);
  abox(out, 'trim', [-0.3, 8.5, 15.45], [0.3, 9.7, 15.75], bronze);
}

function stage(out) {
  // Stage house and rear rooms on the mapped outline; no open photograph shows them.
  const rooms = [
    [9.2, -8],
    [9.2, -22.9],
    [5.2, -22.9],
    [5.2, -28.8],
    [-5.2, -28.8],
    [-5.2, -22.9],
    [-9.2, -22.9],
    [-9.2, -8],
  ];
  extrude(out, 'wall', rooms, FOUNDATION, 9.6, white, { topSlot: 'roof', topColor: roofing });
  const ring = outwardRing(rooms);
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    fbox(out, 'trim', F, -0.1, F.length + 0.1, 9.3, 9.95, -0.25, 0.12, slab, { bottom: true });
  });
  const R = wallFace([5.2, -28.8], [-5.2, -28.8]);
  for (const u of [1.4, 4.4, 7.4])
    quad4(
      out,
      'glass',
      R.P(u, 0.2, 0.05),
      R.P(u + 1.6, 0.2, 0.05),
      R.P(u + 1.6, 2.7, 0.05),
      R.P(u, 2.7, 0.05),
      pane[0],
    );
}

function make(out, detail) {
  hall(out, detail);
  wing(out, 1, detail);
  wing(out, -1, detail);
  entrance(out, detail);
  stage(out);
}

export const buildSkyline = layered((out) => make(out, 0));
export const buildDistrict = layered((out) => make(out, 1));
export const buildMaster = layered((out) => make(out, 2));
