/** Guangming museum exterior. Mapped section rings control the west opening and east shell. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.42, metallic: 0.49 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.56, metallic: 0.3 },
  grade: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.18 },
  planter: { slot: 'trim', localRef: 'palette:#5c693d', roughness: 0.91, metallic: 0 },
};

const steelLight = rgb('a0a8b1');
const steelShade = rgb('7e8998');
const steelBlue = rgb('436778');
const glass = rgb('223842');
const concrete = rgb('9b978b');
const deck = rgb('a8aaa4');
const planter = rgb('667a46');
export const footingDepth = 5.5;

const lower = [
  [-footingDepth, 0.925],
  [0, 0.925],
  [7, 0.955],
  [11, 0.972],
  [14, 0.979],
  [21, 0.991],
  [27, 0.997],
];
const sections = [
  ...lower.map(([height, scale]) => ({ height, scale, outline: controls.sectionRings[0].outline })),
  ...controls.sectionRings.map(({ height, outline }) => ({ height, outline, scale: 1 })),
];
const blend = (a, b, factor) => a + (b - a) * factor;
const mixColor = (a, b, factor) => a.map((channel, index) => blend(channel, b[index], factor));
const cross = (a, b) => a[0] * b[1] - b[0] * a[1];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const [passageStart, passageEnd] = controls.passage.centerline;
const passageAxis = [passageStart[1] - passageEnd[1], passageEnd[0] - passageStart[0]];
const passageLength = Math.hypot(...passageAxis);
const passageSide = passageAxis.map((component) => component / passageLength);
const passageClearance = dot(passageSide, passageStart) - controls.passage.bufferMeters;

// All section rings are star-shaped about the placement anchor. Rays align their corners across
// heights, so terrace strips never bridge the open side between the two wings.
function radius(outline, direction) {
  let nearest = Infinity;
  for (let index = 0; index < outline.length; index++) {
    const start = outline[index];
    const end = outline[(index + 1) % outline.length];
    const side = [end[0] - start[0], end[1] - start[1]];
    const denominator = cross(direction, side);
    if (Math.abs(denominator) < 1e-9) continue;
    const edgeRatio = cross(start, direction) / denominator;
    const distance = cross(start, side) / denominator;
    if (edgeRatio >= 0 && edgeRatio <= 1 && distance > 0) nearest = Math.min(nearest, distance);
  }
  if (!Number.isFinite(nearest)) throw new Error('Museum section ring must contain the anchor');
  return nearest;
}

function point([x, z], distance, height) {
  return [x * distance, height, z * distance];
}

function footprintAt(section, outline, ray) {
  const planRadius = radius(outline, ray);
  const towardPassage = dot(ray, passageSide);
  return section.height <= 7 && towardPassage > 0
    ? Math.min(planRadius, passageClearance / towardPassage)
    : planRadius;
}

function face(out, slot, a, b, c, d, color) {
  const first = normalFor(a, b, c);
  const second = normalFor(a, c, d);
  const normal = normalize(first.map((value, axis) => value + second[axis]));
  out.addQuad(slot, 'palette:#ffffff', [a, b, c, d], normal, [[0, 0], [1, 0], [1, 1], [0, 1]], color);
}

function loft(out, a, b, rays, course, highDetail) {
  const base = a.outline.map(([x, z]) => [x * a.scale, z * a.scale]);
  const top = b.outline.map(([x, z]) => [x * b.scale, z * b.scale]);
  const edges = rays.map((ray) => {
    const toe = footprintAt(a, base, ray);
    const cap = footprintAt(b, top, ray);
    const approach = Math.max(0, ray[1]);
    const wing = Math.max(0, 1 - Math.abs(approach - 0.68) / 0.24);
    const terrace = 0.12 + Math.max(0, toe - cap) * (0.10 + wing * 0.76);
    return { toe, wall: toe - terrace, cap };
  });
  for (let index = 0; index < rays.length; index++) {
    const j = (index + 1) % rays.length;
    const r = rays[index];
    const s = rays[j];
    const first = edges[index];
    const next = edges[j];
    const facingPark = (r[1] + s[1]) / 2;
    const y0 = a.height;
    const y1 = b.height;
    if (y1 === 0) {
      face(out, 'grade', point(r, first.toe, y0), point(s, next.toe, y0),
        point(s, next.cap, y1), point(r, first.cap, y1), concrete);
      continue;
    }
    const centralAtrium = facingPark > 0.957;
    const onTerrace = first.toe - first.wall > 0.95 && next.toe - next.wall > 0.95;
    const deckColor = centralAtrium ? glass : onTerrace ? deck : steelShade;
    const deckSlot = centralAtrium ? 'glass' : onTerrace ? 'grade' : 'panel';
    face(out, deckSlot, point(r, first.toe, y0), point(s, next.toe, y0),
      point(s, next.wall, y0), point(r, first.wall, y0), deckColor);
    if (highDetail && facingPark > 0.4 && first.toe - first.wall > 1.55 && next.toe - next.wall > 1.55) {
      face(out, 'planter', point(r, first.toe - 0.45, y0 + 0.09), point(s, next.toe - 0.45, y0 + 0.09),
        point(s, next.toe - 1.18, y0 + 0.09), point(r, first.toe - 1.18, y0 + 0.09), planter);
    }

    const tierShade = 0.16 + 0.10 * Math.cos(course * 0.4 + r[0] * 1.7);
    const steel = mixColor(steelLight, steelShade, tierShade + Math.max(0, -facingPark) * 0.23);
    const glazing = centralAtrium || (y1 < 38 && facingPark < -0.18 && (r[0] > 0.32 || r[0] < -0.7));
    const blueBand = y1 > 8 && y1 < 36 && Math.abs(r[0]) > 0.55 ? 0.60 : 0.25;
    const lowColor = glazing ? glass : mixColor(steel, steelBlue, blueBand);
    const darkSlot = glazing ? 'glass' : 'panel';
    const topA = point(r, first.cap, y1);
    const topB = point(s, next.cap, y1);
    if (highDetail) {
      const shoulder = 0.21;
      const lipA = point(r, blend(first.wall, first.cap, shoulder), blend(y0, y1, shoulder));
      const lipB = point(s, blend(next.wall, next.cap, shoulder), blend(y0, y1, shoulder));
      face(out, darkSlot, point(r, first.wall, y0), point(s, next.wall, y0), lipB, lipA, lowColor);
      face(out, centralAtrium ? 'glass' : 'panel', lipA, lipB, topB, topA, centralAtrium ? glass : steel);
    } else {
      face(out, centralAtrium ? 'glass' : 'panel',
        point(r, first.wall, y0), point(s, next.wall, y0), topB, topA,
        centralAtrium ? glass : steel);
    }
  }
}

function cap(out, rays) {
  const perimeter = sections.at(-1).outline;
  const outer = rays.map((ray) => radius(perimeter, ray));
  const aperture = rays.map((ray) => radius(controls.skylight, ray));
  for (let i = 0; i < rays.length; i++) {
    const j = (i + 1) % rays.length;
    const a = rays[i];
    const b = rays[j];
    const lipA = point(a, aperture[i], 57);
    const lipB = point(b, aperture[j], 57);
    const recessA = point(a, aperture[i], 54.3);
    const recessB = point(b, aperture[j], 54.3);
    face(out, 'roof', point(a, outer[i], 55), point(b, outer[j], 55), lipB, lipA, steelLight);
    face(out, 'glass', recessB, recessA, lipA, lipB, glass);
    tri(out, 'glass', recessA, recessB, [0, 54.3, 0], glass);
  }
}

function build(out, sides, highDetail) {
  const rays = Array.from({ length: sides }, (_, index) => {
    const angle = (index * 2 * Math.PI) / sides;
    return [Math.sin(angle), Math.cos(angle)];
  });
  for (let index = 1; index < sections.length; index++) {
    const lowerSection = sections[index - 1];
    const upperSection = sections[index];
    loft(out, lowerSection, upperSection, rays, index, highDetail);
  }
  cap(out, rays);
}

export const buildSkyline = (out) => build(out, 18, false);
export const buildDistrict = (out) => build(out, 44, true);
export const buildStreet = (out) => build(out, 86, true);
export const buildCloseup = (out) => build(out, 100, true);
