/** A low elliptical apron and an asymmetric, ribbed roof close the baseball bowl. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skirt: { graph: 'metal_painted', slot: 'wall', metallic: 0.26, roughness: 0.58 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0.07, roughness: 0.75 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.34, roughness: 0.61 },
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'stadium glazing',
    metallic: 0.15,
    roughness: 0.25,
    slot: 'window',
  },
};
const ground = [0.47, 0.49, 0.5];
const silver = [0.69, 0.72, 0.74];
const membrane = [0.77, 0.8, 0.81];
const seams = [0.4, 0.46, 0.49];
const glazing = [0.14, 0.27, 0.32];
const tau = 2 * Math.PI;
const radius = [103, 95];
const crown = [-9, 67.59, -10];
const scaleColor = (color, f) => color.map((value) => value * f);
const move = ([x, y, z], dx, dy, dz) => [x + dx, y + dy, z + dz];
const cos = Math.cos;
const sin = Math.sin;

function shellPoint(angle, r) {
  const [cx, cy, cz] = crown;
  const eave = 17.8 + 5.7 * sin(angle) + 3.1 * sin(2 * angle + 0.43);
  const arch = Math.pow(Math.max(0, cos((r * Math.PI) / 2)), 0.78);
  const span = r * (1 + 0.035 * sin(3 * angle));
  return [
    cx * (1 - r) + span * radius[0] * cos(angle),
    eave + (cy - eave) * arch,
    cz * (1 - r) + span * radius[1] * sin(angle),
  ];
}
function skirtPoint(angle, r, y) {
  const [x, , z] = shellPoint(angle, 1);
  return [x * r, y, z * r];
}
function plate(out, slot, points, forward, color) {
  const n = normalFor(...points.slice(0, 3));
  const face =
    n[0] * forward[0] + n[1] * forward[1] + n[2] * forward[2] < 0 ? [...points].reverse() : points;
  if (face.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      face,
      normalFor(...face),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
}

function build(out, divisions, rows, ribs) {
  const bands = Array.from({ length: rows }, (_, i) => (i + 1) / rows);
  for (let i = 0; i < divisions; i++) {
    const a = (i * tau) / divisions;
    const b = ((i + 1) * tau) / divisions;
    const angle = (a + b) / 2;
    const outward = [cos(angle), 0, sin(angle)];
    const aperture = sin(angle) > 0.32 || cos(angle) > 0.78;
    const sideColor = scaleColor(silver, 0.91 + 0.024 * (i % 7));
    const baseA = skirtPoint(a, 1.075, 0);
    const baseB = skirtPoint(b, 1.075, 0);
    const wallA = skirtPoint(a, 1.075, 2.3);
    const wallB = skirtPoint(b, 1.075, 2.3);
    const plinthA = skirtPoint(a, 0.971, 2.3);
    const plinthB = skirtPoint(b, 0.971, 2.3);
    const transomA = skirtPoint(a, 0.967, 10.7);
    const transomB = skirtPoint(b, 0.967, 10.7);
    const eaveA = shellPoint(a, 1);
    const eaveB = shellPoint(b, 1);
    plate(out, 'slab', [baseA, baseB, wallB, wallA], outward, ground);
    plate(out, 'slab', [wallA, wallB, plinthB, plinthA], [0, 1, 0], ground);
    plate(
      out,
      aperture ? 'glass' : 'skirt',
      [plinthA, plinthB, transomB, transomA],
      outward,
      aperture ? scaleColor(glazing, 0.84 + 0.05 * (i % 7)) : sideColor,
    );
    plate(out, 'skirt', [transomA, transomB, eaveB, eaveA], outward, sideColor);
    if (aperture && ribs) {
      const mullionA = skirtPoint(a, 0.973, 2.35);
      const mullionB = skirtPoint(a + 0.0017, 0.973, 2.35);
      const topA = skirtPoint(a, 0.969, 10.7);
      const topB = skirtPoint(a + 0.0017, 0.969, 10.7);
      plate(out, 'edge', [mullionA, mullionB, topB, topA], outward, seams);
    }
    plate(
      out,
      'roof',
      [crown, shellPoint(a, bands[0]), shellPoint(b, bands[0])],
      [0, 1, 0],
      membrane,
    );
    for (let j = 0; j + 1 < bands.length; j++) {
      const r0 = bands[j];
      const r1 = bands[j + 1];
      const upper = r0 < 0.79;
      const useRoof = upper ? 'roof' : 'skirt';
      const tone = upper ? membrane : silver;
      plate(
        out,
        useRoof,
        [shellPoint(a, r0), shellPoint(b, r0), shellPoint(b, r1), shellPoint(a, r1)],
        [0, 1, 0],
        scaleColor(tone, 0.94 + 0.014 * ((i * 3 + j) % 7)),
      );
      if (ribs && i % 2 === 0 && r0 > 0.28) {
        const lift = (v) => move(v, 0, 0.13, 0);
        const d = 0.0018;
        plate(
          out,
          'edge',
          [
            lift(shellPoint(a, r0)),
            lift(shellPoint(a + d, r0)),
            lift(shellPoint(a + d, r1)),
            lift(shellPoint(a, r1)),
          ],
          [0, 1, 0],
          seams,
        );
      }
    }
    if (ribs) {
      for (const ring of [0.81, 0.948]) {
        const p = (t, r) => move(shellPoint(t, r), 0, 0.23, 0);
        plate(
          out,
          'edge',
          [p(a, ring), p(b, ring), p(b, ring + 0.004), p(a, ring + 0.004)],
          [0, 1, 0],
          seams,
        );
      }
    }
  }
  // The plaza is shown only as the low approach immediately outside the glazed openings.
  box(out, 'slab', [-37, 0, 84], [40, 0.65, 104], ground);
  if (ribs) {
    for (let i = 0; i < 5; i++) {
      box(out, 'slab', [-27, 0, 103 - i * 1.1], [30, 0.13 + 0.12 * i, 105 - i * 1.1], ground);
    }
  }
}
export const buildSkyline = (out) => build(out, 28, 8, false);
export const buildDistrict = (out) => build(out, 52, 12, true);
export const buildMaster = (out) => build(out, 108, 20, true);
