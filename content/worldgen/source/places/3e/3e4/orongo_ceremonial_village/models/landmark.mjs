import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', name: 'Passage shadow', roughness: 1 },
};
const basalt = rgb('79746b'),
  lip = rgb('928b7e'),
  deep = rgb('2a2923');
const turf = rgb('908853'),
  stalk = rgb('827946'),
  ruin = rgb('756d58');
const { houses } = site;
const tau = 2 * Math.PI;
const scaleColor = (c, f) => c.map((value) => Math.min(1, value * f));
const cyclic = (a) => ((a % tau) + tau) % tau;
const delta = (a, b) => Math.abs(cyclic(a - b + Math.PI) - Math.PI);

// The entry projects perpendicular to the long side of the house.
function enclosure(out, house, level) {
  const {
    position,
    bearing,
    length,
    depth,
    floor,
    backGrade,
    entryGrade,
    longGrade,
    height,
    front,
    id,
    condition,
  } = house;
  const rotation = (bearing * Math.PI) / 180;
  const c = Math.cos(rotation),
    s = Math.sin(rotation);
  const P = (u, y, v) => [position[0] + u * c - v * s, y, position[1] + u * s + v * c];
  const rx = length * 0.5,
    rz = depth * 0.42;
  const openingAngle = front > 0 ? Math.PI / 2 : (3 * Math.PI) / 2;
  const opening = condition === 'roofed' && level >= 2;
  const halfDoor = Math.min(0.35, rx * 0.22);
  const doorAngle = Math.asin(halfDoor / rx);
  const occlusion = Math.min(0.2, rx * 0.11);
  const count = [6, 10, 14, 20][level];
  const angles = Array.from({ length: count }, (_, i) => ((i + 0.3) * tau) / count).filter(
    (a) => !opening || delta(a, openingAngle) > doorAngle,
  );
  if (opening) angles.push(cyclic(openingAngle - doorAngle), cyclic(openingAngle + doorAngle));
  angles.sort((a, b) => a - b);
  const isRuin = condition === 'ruin';
  const threshold = entryGrade;
  const heightOpen = isRuin ? 0 : Math.min(0.64, height * 0.49);
  const roofDatum = isRuin
    ? floor + height
    : Math.max(floor + height, threshold + heightOpen + 0.24);
  const surfacePitch = Math.min(1.82, Math.max(-0.74, backGrade - floor));
  const facadePitch = Math.max(-0.82, Math.min(0.82, longGrade));
  const point = (angle, fraction, radius = 1) => {
    const corbel = 1 - fraction * 0.165;
    const ux = Math.cos(angle),
      sz = Math.sin(angle);
    const relativeFront = (1 - front * sz) / 2;
    const yGround = floor + relativeFront * (backGrade - floor) + facadePitch * ux;
    const yRoof = roofDatum + relativeFront * surfacePitch + facadePitch * ux;
    const brokenEdge = isRuin ? -0.18 - 0.24 * Math.sin(id * 0.98 + angle * 2.91) : 0;
    const y0 = Math.min(yGround, floor - 0.045) - 0.53;
    const y = y0 + (yRoof + brokenEdge - y0) * fraction;
    return P(rx * ux * corbel * radius, y, rz * sz * corbel * radius);
  };
  const doorSides = angles
    .map((a, i) => [a, i])
    .filter(([a]) => opening && Math.abs(delta(a, openingAngle) - doorAngle) < 1e-7);
  const stoneCourses =
    level === 3 ? [0, 0.17, 0.34, 0.5, 0.72, 0.89, 1] : level === 2 ? [0, 0.33, 0.63, 1] : [0, 1];

  for (let i = 0; i < angles.length; i++) {
    const j = (i + 1) % angles.length;
    const a = angles[i],
      b = angles[j];
    const distance = cyclic(b - a) / 2;
    const doorSide =
      opening && distance < doorAngle + 1e-6 && delta(a + distance, openingAngle) < 1e-7;
    if (doorSide) {
      const topA = point(a, 1),
        topB = point(b, 1);
      const openingA = point(a, 0.055),
        openingB = point(b, 0.055);
      openingA[1] = threshold + heightOpen;
      openingB[1] = threshold + heightOpen;
      tri(out, 'basalt', openingA, topA, topB, basalt);
      tri(out, 'basalt', openingA, topB, openingB, lip);
      const sillA = [openingA[0], threshold, openingA[2]],
        sillB = [openingB[0], threshold, openingB[2]];
      const footA = point(a, 0),
        footB = point(b, 0);
      tri(out, 'basalt', footA, sillA, sillB, basalt);
      tri(out, 'basalt', footA, sillB, footB, basalt);
      continue;
    }
    for (let j = 1; j < stoneCourses.length; j++) {
      const h = stoneCourses[j],
        lo = stoneCourses[j - 1];
      const lowA = point(a, lo),
        lowB = point(b, lo),
        highA = point(a, h),
        highB = point(b, h);
      const variation = 0.95 + 0.12 * Math.sin(i * 2.34 + j * 0.94 + id * 1.7);
      const color = scaleColor(basalt, variation);
      tri(out, 'basalt', lowA, highA, highB, color);
      tri(out, 'basalt', lowA, highB, lowB, scaleColor(color, 0.98));
    }
  }

  const top = angles.map((a) => point(a, 1));
  const center = [
    position[0],
    roofDatum + surfacePitch * 0.52 + (isRuin ? -0.66 : 0.2),
    position[1],
  ];
  for (let i = 0; i < top.length; i++) {
    const j = (i + 1) % top.length;
    const tint = scaleColor(isRuin ? ruin : turf, 0.98 + 0.085 * Math.cos(i * 0.75 + id * 0.61));
    const material = isRuin ? 'basalt' : 'turf';
    if (level < 2) {
      tri(out, material, center, top[j], top[i], tint);
    } else {
      const inner = (p) => p.map((v, k) => v * 0.82 + center[k] * 0.18 + (k === 1 ? 0.11 : 0));
      const a = inner(top[i]),
        b = inner(top[j]);
      tri(out, material, a, b, top[j], stalk);
      tri(out, material, a, top[j], top[i], stalk);
      tri(out, material, center, b, a, tint);
    }
  }

  if (!opening) return;
  const e = doorSides.map(([angle]) => point(angle, 0.055));
  const [left, right] = [...e].sort((a, b) => a[0] * c + a[2] * s - b[0] * c - b[2] * s);
  const bottom = (p, y) => [p[0], y, p[2]];
  const moveIn = (p, d, y) => [p[0] + front * s * d, y, p[2] - front * c * d];
  const baseL = bottom(left, threshold),
    baseR = bottom(right, threshold);
  const topL = bottom(left, threshold + heightOpen),
    topR = bottom(right, threshold + heightOpen);
  const size = level === 3 ? Math.min(0.98, rz * 0.66) : Math.min(0.56, rz * 0.6);
  const innerL = moveIn(baseL, size, threshold + 0.014),
    innerR = moveIn(baseR, size, threshold + 0.014);
  const roofL = moveIn(topL, size, threshold + heightOpen - 0.025),
    roofR = moveIn(topR, size, threshold + heightOpen - 0.025);
  const quad = (slot, a, b, c, d, tint) => {
    tri(out, slot, a, b, c, tint);
    tri(out, slot, a, c, d, tint);
    if (slot === 'shadow') {
      tri(out, slot, a, c, b, tint);
      tri(out, slot, a, d, c, tint);
    }
  };
  quad('shadow', innerL, innerR, roofR, roofL, deep);
  quad('shadow', baseL, topL, roofL, innerL, scaleColor(basalt, 0.58));
  quad('shadow', baseR, innerR, roofR, topR, scaleColor(basalt, 0.51));
  quad('shadow', topR, roofR, roofL, topL, scaleColor(basalt, 0.48));
  quad('shadow', baseL, innerL, innerR, baseR, scaleColor(basalt, 0.65));
  const along = (p, width, raise, advance) => [
    p[0] + width * c - front * s * advance,
    p[1] + raise,
    p[2] + width * s + front * c * advance,
  ];
  const jambA = along(topL, -occlusion, 0.025, 0.05),
    jambB = along(topR, occlusion, 0.019, 0.05);
  const capA = along(jambA, 0, 0.2, 0.025),
    capB = along(jambB, 0, 0.2, 0.025);
  const laidStone = (a, b, c, d) =>
    front < 0 ? quad('basalt', a, b, c, d, lip) : quad('basalt', a, d, c, b, lip);
  laidStone(jambA, capA, capB, jambB);
  laidStone(capA, moveIn(capA, 0.25, capA[1]), moveIn(capB, 0.25, capB[1]), capB);
}

function build(out, level) {
  houses.forEach((h) => {
    enclosure(out, h, level);
  });
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['turf'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['turf'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['turf'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['turf'] });
export const buildMaster = buildCloseup;
