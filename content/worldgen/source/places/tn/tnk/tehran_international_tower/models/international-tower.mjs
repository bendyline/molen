/** Fitted concrete Y plan, recessed windows between floor bands, and the round walk with its courtyards. */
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
const concrete = rgb('cdbfab');
const cap = rgb('d9cebd');
const deck = rgb('b5aa95');
const balcony = rgb('c0b29e');
const soffit = rgb('80796a');
const steel = rgb('87918a');
const green = rgb('5d6c4c');
const shrubs = rgb('75714f');
const path = rgb('c4b59d');
const groove = rgb('6d6458');
const glazing = ['4c534e', '5a6058', '474d4b', '686a58', '535a55'].map(rgb);
const ground = 6;
const wingRoof = [154.2, 153.6, 153.6];
const detail = [
  { step: 6, bays: 4, podium: 24 },
  { step: 2, bays: 9, podium: 36 },
  { step: 1, bays: 22, podium: 72 },
  { step: 1, bays: 22, podium: 72 },
];

/** Far levels draw fewer frames, so their glass takes on some of the concrete between the windows. */
const blended = (color, tier) =>
  color.map((v, i) => v + (concrete[i] - v) * [0.34, 0.16, 0, 0][tier]);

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

/** One half of a wing tip: broad pale wall, a strip of paired windows, and the groove at the point. */
function ends(out, F, index, roof, config, tier, pointAtEnd) {
  const L = F.length;
  const at = (a, b) => (pointAtEnd ? [a * L, b * L] : [L - b * L, L - a * L]);
  const [w0, w1] = at(0.5, 0.8);
  const [g0, g1] = at(0.95, 1);
  plane(out, 'wall', F, ...at(0, 0.5), ground, roof, 0.1, concrete);
  plane(out, 'wall', F, ...at(0.8, 0.95), ground, roof, 0.1, concrete);
  plane(out, 'dark', F, g0, g1, ground, roof, 0.02, groove);
  plane(out, 'glass', F, w0 - 0.5, w1 + 0.5, ground + 0.3, roof - 0.5, -0.4, blended(glazing[index % glazing.length], tier));
  if (tier >= 2)
    plane(out, 'wall', F, (w0 + w1) / 2 - 0.14, (w0 + w1) / 2 + 0.14, ground, roof, 0.03, concrete);
  // The top two storeys share one tall opening.
  for (let y = ground; y < roof - 6; y += 3 * config.step)
    plane(out, 'slab', F, w0, w1, y, y + (tier ? 0.8 : 1.4), 0.06, balcony);
  plane(out, 'wall', F, 0, L, roof - 0.9, roof, 0.12, cap);
}
function balconies(out, F, index, roof, config, tier) {
  const start = 0.74,
    end = F.length - 0.71;
  const bay = (end - start) / config.bays;
  const pier = tier === 0 ? 0.9 : bay * 0.24;
  plane(out, 'wall', F, 0, start, ground, roof, 0.08, concrete);
  plane(out, 'wall', F, end, F.length, ground, roof, 0.08, concrete);
  for (let i = 0; i < config.bays; i++) {
    const a = start + bay * i,
      b = a + bay;
    plane(
      out,
      'glass',
      F,
      i ? a : 0.4,
      i === config.bays - 1 ? F.length - 0.4 : b,
      ground,
      roof,
      -0.56,
      blended(glazing[(i + index) % glazing.length], tier),
    );
    plane(out, 'wall', F, b - pier, b, ground, roof, 0.095, concrete);
  }
  for (let y = ground; y < roof - 6; y += 3 * config.step) {
    const thick = tier === 0 ? 1.4 : 0.75;
    if (tier >= 2)
      fbox(out, 'slab', F, start, end, y, y + thick, -0.54, 0.24, balcony, { bottom: true });
    else plane(out, 'slab', F, start, end, y, y + thick, 0.29, balcony);
  }
  plane(out, 'slab', F, 0, F.length, roof - 1.1, roof + 0.36, 0.34, cap);
}

/** Bearings of the wings round the ring centre: east, northwest, southwest. */
const wingBearing = [0, 1.92, 4.29];
const driveway = serviceSegments.slice(4, 19);
const nearDriveway = (x, z, clearance) =>
  driveway.some(([[ax, az], [bx, bz]]) => {
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < clearance;
  });
const courtLevel = 5.05;

/** Round covered walk with two raised courtyards inside; the drop-off drive enters on the northeast. */
function podium(out, tier, config) {
  const { center, radius } = podiumRing;
  const n = config.podium;
  const spot = (r, phi, y) => [center[0] + r * Math.sin(phi), y, center[1] + r * Math.cos(phi)];
  const inner = radius - 5.6;
  const wall = radius - 8.1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
    const mid = (a + b) / 2;
    const open = mid > wingBearing[0] && mid < wingBearing[1];
    const [mx, , mz] = spot(radius - 2.8, mid, 0);
    // The walk is a flat ring roof; it stops where the drive passes on the northeast.
    if (tier === 0 || !open || !nearDriveway(mx, mz, 5.4)) {
      quad4(out, 'slab', spot(inner, a, 5.65), spot(radius, a, 5.65), spot(radius, b, 5.65), spot(inner, b, 5.65), cap);
      quad4(out, 'slab', spot(inner, b, 4.76), spot(radius, b, 4.76), spot(radius, a, 4.76), spot(inner, a, 4.76), soffit);
      quad4(out, 'slab', spot(radius, a, 4.76), spot(radius, b, 4.76), spot(radius, b, 5.65), spot(radius, a, 5.65), cap);
      quad4(out, 'slab', spot(inner, b, 4.76), spot(inner, a, 4.76), spot(inner, a, 5.65), spot(inner, b, 5.65), cap);
      const [px, , pz] = spot(radius - 5.1, mid, 0);
      if (tier > 0 && (tier > 1 || i % 2 === 0) && !nearDrive(px, pz, 3.52)) {
        const F = wallFace([spot(radius - 5.1, a, 0)[0], spot(radius - 5.1, a, 0)[2]], [spot(radius - 5.1, b, 0)[0], spot(radius - 5.1, b, 0)[2]]);
        const u = F.length / 2;
        fbox(out, 'wall', F, u - 0.42, u + 0.42, -13.8, 4.76, -0.8, 0, cap, { bottom: true });
      }
    }
    if (open) continue;
    // Retaining wall below the courtyards, open where the ring road passes.
    const crosses = [a, mid, b].some((phi) => {
      const [x, , z] = spot(wall, phi, 0);
      return nearDrive(x, z, 3.7);
    });
    if (!crosses)
      quad4(out, 'wall', spot(wall, a, -13.8), spot(wall, b, -13.8), spot(wall, b, courtLevel), spot(wall, a, courtLevel), deck);
    // Low parapet of the lower deck edge, outside the walk.
    if (tier > 1)
      quad4(out, 'trim', spot(radius + 0.02, a, 5.7), spot(radius + 0.02, b, 5.7), spot(radius + 0.02, b, 6.25), spot(radius + 0.02, a, 6.25), steel);
  }
  // Courtyard floors on the southeast and the west, each closed towards the drive.
  for (const [from, to] of [
    [wingBearing[1], wingBearing[2]],
    [wingBearing[2], Math.PI * 2],
  ]) {
    const steps = Math.max(4, Math.round((n * (to - from)) / (2 * Math.PI)));
    const arc = (r, y, a = from, b = to, m = steps) =>
      Array.from({ length: m + 1 }, (_, i) => spot(r, a + ((b - a) * i) / m, y));
    fan(out, 'slab', [[center[0], courtLevel, center[1]], ...arc(inner + 0.3, courtLevel)], deck);
    fan(out, 'slab', [[center[0], courtLevel - 0.6, center[1]], ...arc(inner + 0.3, courtLevel - 0.6).reverse()], soffit);
    if (tier > 0) {
      // Planting between a path along the walls and the ring walk, with two round paved places.
      const mid = (from + to) / 2;
      const half = (to - from) / 2 - 0.42;
      const m = tier > 1 ? 10 : 4;
      const bed = (r0, r1, a, b, y, color) => {
        for (let i = 0; i < m; i++) {
          const [p, q] = [a + ((b - a) * i) / m, a + ((b - a) * (i + 1)) / m];
          quad4(out, 'planted', spot(r0, p, y), spot(r1, p, y), spot(r1, q, y), spot(r0, q, y), color);
        }
      };
      bed(38, 45, mid - half, mid + half, courtLevel + 0.06, green);
      bed(27, 35.5, mid - half * 0.62, mid - 0.09, courtLevel + 0.06, shrubs);
      bed(27, 35.5, mid + 0.09, mid + half * 0.62, courtLevel + 0.06, green);
      if (tier > 1)
        for (const [r, delta, size] of [
          [31, -0.22, 3.1],
          [36.6, 0.12, 2.6],
        ]) {
          const [x, , z] = spot(r, mid + delta, 0);
          const disc = radial(size, 14, [x, z]);
          shell(out, 'slab', disc, courtLevel, courtLevel + 0.34, path);
        }
    }
  }
  for (const phi of [wingBearing[0], wingBearing[1]]) {
    const [a, b] = [spot(0, phi, 0), spot(wall, phi, 0)];
    const ends = phi === wingBearing[0] ? [b, a] : [a, b];
    quad4(
      out,
      'wall',
      [ends[0][0], -13.8, ends[0][2]],
      [ends[1][0], -13.8, ends[1][2]],
      [ends[1][0], courtLevel, ends[1][2]],
      [ends[0][0], courtLevel, ends[0][2]],
      deck,
    );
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
    // Base storeys down to the drive, set back a little.
    shell(out, 'wall', scaleShape(outline, 0.985, centroid), -13.8, ground, deck, { top: false });
    for (const [i, a] of outline.entries()) {
      if (i === 4) continue;
      const F = wallFace(a, outline[(i + 1) % outline.length]);
      if (i === 1 || i === 2) ends(out, F, index, roof, cfg, tier, i === 1);
      else balconies(out, F, index + i, roof, cfg, tier);
    }
    shell(out, 'slab', scaleShape(outline, 1.009), roof, roof + 0.75, cap, { bottom: true });
    // Roof storey: a dark gap above the parapet, then a pale flat ring roof a little set back.
    shell(out, 'dark', shorten(outline, 0.88, 0.76), roof + 0.75, roof + 2.4, groove, { top: false });
    shell(out, 'wall', shorten(outline, 0.92, 0.82), roof + 2.4, 158.2, cap, { bottom: tier > 1 });
    if (tier > 0) shell(out, 'slab', shorten(outline, 0.62, 0.5), 158.2, 159.6, concrete);
  }
  shell(out, 'wall', radial(8.45, 12, [0, -6.45]), 5.6, 160.6, concrete);
  abox(out, 'slab', [-3.4, 160.6, -9.3], [3.4, 162, -3.6], cap);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
