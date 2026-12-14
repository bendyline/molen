/** Fitted concrete Y plan, recessed balconies and the circular site platform. */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { podiumRing, serviceSegments, wingOutlines } from './alignment.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86, metallic: 0 },
  slab: { slot: 'roof', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.16 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.17 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.87, metallic: 0 },
  planted: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};
const concrete = rgb('c6bda9');
const cap = rgb('d4ccbb');
const deck = rgb('b5aa95');
const balcony = rgb('b4ab99');
const soffit = rgb('80796a');
const steel = rgb('87918a');
const green = rgb('53664b');
const glazing = ['687775', '77827d', '586e70', '78867e', '6e7c7c'].map(rgb);
const ground = 6;
const wingRoof = [154.2, 153.6, 153.6];
const detail = [
  { step: 6, bays: 4, podium: 18 },
  { step: 2, bays: 8, podium: 28 },
  { step: 1, bays: 13, podium: 40 },
  { step: 1, bays: 15, podium: 54 },
];

function plane(out, slot, F, u0, u1, y0, y1, depth, tint) {
  quad4(
    out,
    slot,
    F.P(u0, y0, depth),
    F.P(u1, y0, depth),
    F.P(u1, y1, depth),
    F.P(u0, y1, depth),
    tint,
  );
}
function shell(out, slot, outline, y0, y1, tint, { top = true, bottom = false } = {}) {
  if (top)
    fan(
      out,
      slot,
      outline.map(([x, z]) => [x, y1, z]),
      tint,
    );
  if (bottom)
    fan(
      out,
      slot,
      outline.toReversed().map(([x, z]) => [x, y0, z]),
      tint,
    );
  for (const [i, a] of outline.entries()) {
    const F = wallFace(a, outline[(i + 1) % outline.length]);
    plane(out, slot, F, 0, F.length, y0, y1, 0, tint);
  }
}
function radial(radius, sides, center) {
  return Array.from({ length: sides }, (_, i) => {
    const phi = (i * 2 * Math.PI) / sides;
    return [center[0] + radius * Math.sin(phi), center[1] + radius * Math.cos(phi)];
  });
}
function scaleShape(outline, scale, center = [0, 0]) {
  return outline.map(([x, z]) => [
    center[0] + (x - center[0]) * scale,
    center[1] + (z - center[1]) * scale,
  ]);
}
function shorten(outline, far, scale) {
  const dx = outline[2][0],
    dz = outline[2][1],
    length = Math.hypot(dx, dz);
  const ax = dx / length,
    az = dz / length;
  return outline.map(([x, z]) => {
    const len = x * ax + z * az,
      width = x * az - z * ax;
    const along = len < 0 ? len : len * far;
    return [along * ax + width * scale * az, along * az - width * scale * ax];
  });
}
function nearDrive(x, z, clearance) {
  return serviceSegments.some(([[ax, az], [bx, bz]]) => {
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < clearance;
  });
}

function ends(out, F, index, roof, config) {
  const channel = F.length * 0.36;
  const width = Math.min(2.15, F.length * 0.19);
  plane(out, 'wall', F, 0, channel, ground, roof, 0.1, concrete);
  plane(out, 'wall', F, channel + width, F.length, ground, roof, 0.1, concrete);
  plane(
    out,
    'glass',
    F,
    channel,
    channel + width,
    ground + 0.3,
    roof - 0.5,
    -0.48,
    glazing[index % glazing.length],
  );
  for (let y = ground; y < roof - 1; y += 3 * config.step)
    plane(out, 'slab', F, channel, channel + width, y, y + 0.45, 0.05, balcony);
  plane(out, 'wall', F, 0, F.length, roof - 0.45, roof, 0.12, cap);
}
function balconies(out, F, index, roof, config, tier) {
  const start = 0.74,
    end = F.length - 0.71;
  const bay = (end - start) / config.bays;
  const pier = tier === 0 ? 0.64 : 0.26;
  plane(out, 'wall', F, 0, start, ground, roof, 0.08, concrete);
  plane(out, 'wall', F, end, F.length, ground, roof, 0.08, concrete);
  for (let i = 0; i < config.bays; i++) {
    const a = start + bay * i,
      b = a + bay;
    plane(
      out,
      'glass',
      F,
      a,
      b - pier,
      ground,
      roof,
      -0.56,
      glazing[(i + index) % glazing.length],
    );
    plane(out, 'wall', F, b - pier, b, ground, roof, 0.095, concrete);
  }
  for (let y = ground; y < roof - 0.9; y += 3 * config.step) {
    const thick = tier === 0 ? 0.69 : 0.47;
    if (tier >= 2)
      fbox(out, 'slab', F, start, end, y, y + thick, -0.54, 0.5, balcony, { bottom: true });
    else plane(out, 'slab', F, start, end, y, y + thick, 0.29, balcony);
    if (tier >= 2) plane(out, 'trim', F, start, end, y + 0.67, y + 1.06, 0.445, steel);
    if (tier === 3) plane(out, 'dark', F, start, end, y + 0.48, y + 0.61, -0.5, soffit);
  }
  plane(out, 'slab', F, 0, F.length, roof - 0.14, roof + 0.36, 0.34, cap);
}

function podium(out, tier, config) {
  const { center, radius } = podiumRing;
  const outline = radial(radius, config.podium, center);
  const inset = radial(radius - 8.1, config.podium, center);
  for (const [i, a] of inset.entries()) {
    const F = wallFace(a, inset[(i + 1) % inset.length]);
    const crosses = [0, 0.5, 1].some((t) => {
      const [x, , z] = F.P(F.length * t, 0);
      return nearDrive(x, z, 3.7);
    });
    if (!crosses) plane(out, 'wall', F, 0, F.length, -13.8, 4.76, 0, deck);
  }
  shell(out, 'slab', outline, 4.76, 5.65, cap);
  const supports = radial(radius - 5.75, config.podium, center);
  for (const [i, a] of outline.entries()) {
    const F = wallFace(a, outline[(i + 1) % outline.length]);
    const P = wallFace(supports[i], supports[(i + 1) % supports.length]);
    const u = P.length / 2;
    const [x, , z] = P.P(u, 0);
    if (tier > 0 && !nearDrive(x, z, 3.52))
      fbox(out, 'wall', P, u - 0.42, u + 0.42, -12.0, 4.76, -0.85, -0.05, cap, {
        bottom: true,
      });
    plane(out, 'trim', F, 0, F.length, 5.68, 6.3, 0.02, steel);
  }
  // Planted terraces sit between the wings inside the perimeter walk.
  if (tier > 0)
    for (let i = 0; i < 3; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / 3;
      const points = [
        [-0.255, 23],
        [0.27, 23],
        [0.4, 35],
        [0.3, 41],
        [-0.27, 41],
        [-0.39, 35],
      ].map(([delta, r]) => [
        center[0] + r * Math.sin(a + delta),
        5.69,
        center[1] + r * Math.cos(a + delta),
      ]);
      fan(out, 'planted', points.toReversed(), green);
    }
}

function build(out, tier) {
  const cfg = detail[tier];
  podium(out, tier, cfg);
  for (const [index, outline] of wingOutlines.entries()) {
    const roof = wingRoof[index];
    const centroid = outline.reduce(
      ([x, z], [px, pz]) => [x + px / outline.length, z + pz / outline.length],
      [0, 0],
    );
    shell(out, 'wall', scaleShape(outline, 0.84, centroid), 5.55, roof - 0.07, concrete);
    for (const [i, a] of outline.entries()) {
      if (i === 4) continue;
      const F = wallFace(a, outline[(i + 1) % outline.length]);
      if (i === 1 || i === 2) ends(out, F, index + i, roof, cfg);
      else balconies(out, F, index + i, roof, cfg, tier);
    }
    shell(out, 'slab', scaleShape(outline, 1.009), roof, roof + 0.75, cap, { bottom: true });
    shell(out, 'wall', shorten(outline, 0.75, 0.82), roof + 0.75, 158.4, concrete);
    shell(out, 'slab', shorten(outline, 0.49, 0.68), 158.4, 159.32, cap);
  }
  shell(out, 'wall', radial(8.45, 12, [0, -6.45]), 5.6, 159.3, concrete);
  shell(out, 'slab', radial(9.85, 16, [0, -6.45]), 159.25, 161.37, cap);
  abox(out, 'slab', [-3.4, 161.37, -9.3], [3.4, 162, -3.6], cap);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
