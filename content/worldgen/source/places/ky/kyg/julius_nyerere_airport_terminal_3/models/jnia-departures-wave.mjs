/**
 * Terminal 3 at Dar es Salaam on its OpenStreetMap outline: the hall behind a long glass front
 * under a deep white eave, a roof of tilted sails with skylights between them, and the narrow
 * pier with its boarding bridges along the apron. +Z faces the public road (northwest) and +X
 * points southwest along the terminal.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.1, roughness: 0.59 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.61 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  cladding: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'terminal facade insulated glazing',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.29,
  },
};
const white = [0.9, 0.9, 0.88];
const shade = [0.8, 0.81, 0.8];
const soffit = [0.93, 0.93, 0.91];
const wall = [0.83, 0.83, 0.8];
const plinth = [0.55, 0.55, 0.53];
const frame = [0.74, 0.77, 0.77];
const frontGlass = [0.42, 0.57, 0.53];
const deepGlass = [0.25, 0.36, 0.38];
const skylight = [0.36, 0.5, 0.55];
const bridgeWall = [0.86, 0.87, 0.86];

// Mapped plan in metres.
const x0 = -109;
const x1 = 104.6;
const eave = 48;
const glassLine = 36;
const back = -45;
const pier = { x0: -391, x1: 148.5, z0: -64, z1: -45, top: 11.4 };
const links = [140.4, 66.1, -9.2, -82.7, -157.8, -238.1, -309.2, -383.6];
/** Mapped telescopic arms from the end of each fixed link to the parking stands. */
const arms = [
  [[136.8, -96], [119.5, -130]],
  [[140.7, -96], [139.7, -128]],
  [[67.9, -96], [63.7, -121]],
  [[-12.5, -97], [-34, -124]],
  [[-8.8, -97], [-15, -130]],
  [[-83.6, -96.5], [-84, -112]],
  [[-159.6, -96.2], [-168.7, -122.9]],
  [[-154.6, -96.3], [-158.9, -128]],
  [[-236.3, -96.2], [-237.5, -112]],
  [[-314.6, -99.5], [-320, -122.9]],
  [[-306.5, -99.4], [-312.5, -130]],
  [[-384.1, -96], [-383.1, -112]],
];

/** Lower side of the roof and height of the sail step, from the road to the apron. */
const section = [
  [eave, 11.4, 0.5],
  [glassLine, 9.6, 1.1],
  [20, 11.2, 1.7],
  [0, 12.6, 1.9],
  [-24, 12.9, 1.7],
  [back, 12.1, 1.2],
];
const crust = 0.85;
/** Foundations and bridge legs reach below the lowest open ground beside them. */
const LOW = -7;
const LEG = -9.5;

function face(out, slot, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const ok = n.reduce((v, c, i) => v + c * dir[i], 0) >= 0;
  const p = ok ? points : [...points].reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function sails(out, tier) {
  const count = [7, 14, 20][tier];
  const rows = tier ? section : [section[0], section[1], section[3], section[5]];
  const pitch = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const [a, b] = [x0 + i * pitch, x0 + (i + 1) * pitch];
    for (let j = 0; j < rows.length - 1; j++) {
      const [z, y, up] = rows[j];
      const [w, v, lift] = rows[j + 1];
      const [p, q, r, s] = [
        [a, y + crust, z],
        [b, y + crust + up, z],
        [b, v + crust + lift, w],
        [a, v + crust, w],
      ];
      face(out, 'roof', [p, q, r, s], [0, 1, 0], i % 2 ? white : shade);
      // Skylight in the step to the next sail, under a pale lip.
      const lip = tier ? 0.3 : 0;
      face(
        out,
        i === count - 1 ? 'roof' : 'glass',
        [[b, y + crust, z], [b, y + crust + up - lip, z], [b, v + crust + lift - lip, w], [b, v + crust, w]],
        [1, 0, 0],
        i === count - 1 ? white : skylight,
      );
      if (lip)
        face(
          out,
          'edge',
          [[b, y + crust + up - lip, z], q, r, [b, v + crust + lift - lip, w]],
          [1, 0, 0],
          white,
        );
    }
    const [z, y, up] = rows[0];
    face(out, 'edge', [[a, y, z], [b, y, z], [b, y + crust + up, z], [a, y + crust, z]], [0, 0, 1], white);
    const [w, v, lift] = rows.at(-1);
    face(out, 'edge', [[a, v, w], [b, v, w], [b, v + crust + lift, w], [a, v + crust, w]], [0, 0, -1], wall);
  }
  // White soffit rising from the glass to the outer edge, and closed roof ends.
  face(out, 'edge', [[x0, 11.4, eave], [x1, 11.4, eave], [x1, 9.6, glassLine], [x0, 9.6, glassLine]], [0, -1, 0], soffit);
  for (let j = 0; j < rows.length - 1; j++) {
    const [z, y] = rows[j];
    const [w, v] = rows[j + 1];
    for (const [x, dir] of [[x0, -1], [x1, 1]])
      face(out, 'edge', [[x, y, z], [x, y + crust, z], [x, v + crust, w], [x, v, w]], [dir, 0, 0], white);
  }
}

function hall(out, tier) {
  box(out, 'grade', [x0 + 0.4, LOW, back], [x1 - 0.4, 0.2, glassLine + 0.6], plinth);
  // Side walls follow the underside of the roof.
  const inner = section.slice(1);
  for (const [x, dir] of [[x0 + 0.8, -1], [x1 - 0.8, 1]])
    for (let j = 0; j < inner.length - 1; j++) {
      const [z, y] = inner[j];
      const [w, v] = inner[j + 1];
      face(out, 'cladding', [[x, 0.2, z], [x, y, z], [x, v, w], [x, 0.2, w]], [dir, 0, 0], wall);
      if (tier && j < 2)
        face(
          out,
          'glass',
          [[x + dir * 0.08, 1, z - 1.5], [x + dir * 0.08, y - 1.6, z - 1.5], [x + dir * 0.08, y - 1.6, w + 1.5], [x + dir * 0.08, 1, w + 1.5]],
          [dir, 0, 0],
          deepGlass,
        );
    }
  const [a, b] = [x0 + 0.8, x1 - 0.8];
  face(out, 'glass', [[a, 0.2, glassLine], [b, 0.2, glassLine], [b, 9.6, glassLine], [a, 9.6, glassLine]], [0, 0, 1], frontGlass);
  if (!tier) return;
  const bays = tier === 2 ? 84 : 28;
  for (let i = 0; i <= bays; i++) {
    const x = a + ((b - a) * i) / bays;
    const w = tier === 2 ? 0.07 : 0.16;
    box(out, 'edge', [x - w, 0.2, glassLine], [x + w, 9.6, glassLine + 0.22], frame);
  }
  for (const y of [3.3, 6.5])
    box(out, 'edge', [a, y - 0.08, glassLine], [b, y + 0.08, glassLine + 0.16], frame);
  // Entrance lobbies on the pavement.
  for (const x of [-74, -38, -2, 34, 70]) {
    box(out, 'glass', [x - 4.5, 0.2, glassLine + 0.3], [x + 4.5, 3, glassLine + 3.4], deepGlass);
    box(out, 'edge', [x - 5, 3, glassLine + 0.3], [x + 5, 3.4, glassLine + 4], white);
  }
}

function concourse(out, tier) {
  const { x0: a, x1: b, z0, z1, top } = pier;
  box(out, 'grade', [a, LOW, z0], [b, 0.6, z1], plinth);
  box(out, 'cladding', [a, 0.6, z0], [b, 4.1, z1], wall);
  box(out, 'glass', [a + 0.3, 4.1, z0 + 0.3], [b - 0.3, 9.7, z1 - 0.1], deepGlass);
  box(out, 'roof', [a - 1, 9.7, z0 - 1.6], [b + 1, 10.6, z1 + 0.05], white);
  box(out, 'roof', [a + 3, 10.6, z0 + 5], [b - 3, top, z1 - 4], shade);
  if (!tier) return;
  const bays = tier === 2 ? 75 : 30;
  for (let i = 0; i <= bays; i++) {
    const x = a + 0.5 + ((b - a - 1) * i) / bays;
    box(out, 'edge', [x - 0.12, 4.1, z0 + 0.08], [x + 0.12, 9.7, z0 + 0.3], frame);
    if (x < x0 - 1 || x > x1 + 1) box(out, 'edge', [x - 0.12, 4.1, z1 - 0.1], [x + 0.12, 9.7, z1 + 0.12], frame);
  }
}

/** A straight covered gangway between two plan points. */
function gangway(out, a, b, half, y0, y1, color, slot = 'edge') {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const at = (p, s, y) => [p[0] - uz * half * s, y, p[1] + ux * half * s];
  for (const s of [-1, 1])
    face(out, slot, [at(a, s, y0), at(b, s, y0), at(b, s, y1), at(a, s, y1)], [-uz * s, 0, ux * s], color);
  face(out, 'roof', [at(a, -1, y1), at(b, -1, y1), at(b, 1, y1), at(a, 1, y1)], [0, 1, 0], shade);
  face(out, 'edge', [at(a, -1, y0), at(b, -1, y0), at(b, 1, y0), at(a, 1, y0)], [0, -1, 0], plinth);
  face(out, slot, [at(b, -1, y0), at(b, 1, y0), at(b, 1, y1), at(b, -1, y1)], [ux, 0, uz], color);
}

function boarding(out, tier) {
  for (const x of links) {
    // Two parallel gangways at each stand meet at a head over the apron.
    for (const s of [-1, 1]) {
      box(out, 'edge', [x + s * 3.6 - 1.4, 4.4, -94], [x + s * 3.6 + 1.4, 7.4, pier.z0 + 0.3], bridgeWall);
      if (tier) {
        box(out, 'glass', [x + s * 3.6 - 1.46, 5.4, -93], [x + s * 3.6 + 1.46, 6.7, -66.2], deepGlass);
        box(out, 'cladding', [x + s * 3.6 - 0.4, LEG, -81], [x + s * 3.6 + 0.4, 4.4, -80.2], plinth);
      }
    }
    box(out, 'edge', [x - 5.2, 4.2, -98.6], [x + 5.2, 7.7, -94], white);
    box(out, 'cladding', [x - 1, LEG, -97.2], [x + 1, 4.2, -95.2], plinth);
  }
  if (!tier) return;
  for (const [a, b] of arms) {
    gangway(out, [a[0], -98.5], b, 1.35, 3.9, 6.7, bridgeWall);
    const length = Math.hypot(b[0] - a[0], b[1] + 98.5);
    const t = 1 - 5 / length;
    const p = [a[0] + (b[0] - a[0]) * t, -98.5 + (b[1] + 98.5) * t];
    box(out, 'cladding', [p[0] - 1.1, LEG, p[1] - 0.6], [p[0] + 1.1, 3.9, p[1] + 0.6], frame);
  }
}

function build(out, tier) {
  sails(out, tier);
  hall(out, tier);
  concourse(out, tier);
  boarding(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: LOW, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: LOW, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: LOW, maxTriangles: 16000 });
