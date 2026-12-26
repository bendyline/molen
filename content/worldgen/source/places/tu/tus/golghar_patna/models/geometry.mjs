/**
 * Golghar, Patna: a masonry beehive on a low round platform, with two outer stairs that both climb
 * clockwise (seen from above) to the hole at the top. Meters; +Z looks east, +X north.
 *
 * The profile of the dome, the pitch of the stairs and their starting points were solved from three
 * open photographs; the 29 m height and the 145 steps are published.
 */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.93, metallic: 0 },
  step: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.92, metallic: 0 },
  dark: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.84, metallic: 0 },
};

const DOME = rgb('6f5d4d');
const DAMP = rgb('94745c');
const STAIR_WALL = rgb('c29b7e');
const RAIL = rgb('cdb29b');
const TREAD = rgb('9c8674');
const RISER = rgb('6f5d50');
const PLATFORM = rgb('9a8a78');
const PAVING = rgb('a8998a');
const POST = rgb('b98a70');
const DOOR = rgb('2c2622');
const FRAME = rgb('c49a80');
const DRUM = rgb('b8957b');
const LAMP = rgb('4a4540');

const TOP = 29;
const DECK = 0.85;
const BASE = -3.4;
/** Dome above the platform: height and radius at the foot. */
const RISE = 27;
const FOOT = 19.9;
const PLATFORM_R = 22.3;
/** Stair with its parapet, meters out from the dome. */
const WIDTH = 1.6;
const PARAPET = 0.32;
const PITCH = 0.72;
/** Directions in degrees from +Z toward +X. Four doors; the south one stands on the mapped south path. */
const DOORS = [-97, -7, 83, 173];
const STAIRS = [-11, -165];
const LANDING = 1.7;

const radius = (h) => {
  const t = Math.min(1, Math.max(0, h / RISE));
  return FOOT * Math.pow(Math.max(0, 1 - Math.pow(t, 2.313)), 1 / 1.567);
};
const heightAt = (r) => RISE * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, r / FOOT), 1.567)), 1 / 2.313);
const turn = (degrees) => (degrees * Math.PI) / 180;
const at = (angle, r, y) => [r * Math.sin(angle), y, r * Math.cos(angle)];
const tint = (color, k) => color.map((v) => Math.min(1, v * k));

/** Flat face turned toward `look`. */
function face(out, slot, points, color, look) {
  const n = normalFor(points[0], points[1], points[2]);
  const list = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0 ? [...points].reverse() : points;
  quad(out, slot, list, normalFor(list[0], list[1], list[2]), color);
}

/** Tread heights over the turned angle: a constant slope along the middle of the flight. */
const FLIGHT = (() => {
  const list = [[0, 0]];
  const end = heightAt(LANDING);
  let angle = 0;
  let h = 0;
  while (h < end) {
    const dh = 0.05;
    angle += dh / PITCH / (radius(h) + WIDTH / 2);
    h = Math.min(end, h + dh);
    list.push([angle, h]);
  }
  return list;
})();
const angleFor = (h) => {
  const k = FLIGHT.findIndex((p) => p[1] >= h - 1e-9);
  if (k <= 0) return 0;
  const [a0, h0] = FLIGHT[k - 1];
  const [a1, h1] = FLIGHT[k];
  return a0 + ((h - h0) / (h1 - h0)) * (a1 - a0);
};

function stair(out, start, detail) {
  const count = [15, 48, 145][detail];
  const total = FLIGHT.at(-1)[1];
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const h = (total * i) / count;
    const turned = angleFor(h);
    const outer = radius(h) + WIDTH;
    const rail = Math.max(2.7, h + 1.2);
    const foot = outer > FOOT ? -0.05 : heightAt(outer) - 0.12;
    return { h, angle: turn(start) - turned, outer, rail, foot, inner: Math.max(0.6, radius(h) - 0.12) };
  });
  for (let i = 0; i < count; i++) {
    const a = points[i];
    const b = points[i + 1];
    const middle = (a.angle + b.angle) / 2;
    const out2 = [Math.sin(middle), 0, Math.cos(middle)];
    const in2 = out2.map((v) => -v);
    const y = (h) => DECK + h;
    const low = detail === 2 ? b.h : a.h;
    face(
      out,
      'step',
      [at(a.angle, a.inner, y(low)), at(a.angle, a.outer - PARAPET, y(low)), at(b.angle, b.outer - PARAPET, y(b.h)), at(b.angle, b.inner, y(b.h))],
      TREAD,
      [0, 1, 0],
    );
    if (detail === 2)
      face(
        out,
        'step',
        [at(a.angle, a.inner, y(a.h)), at(a.angle, a.outer - PARAPET, y(a.h)), at(a.angle, a.outer - PARAPET, y(b.h)), at(a.angle, a.inner, y(b.h))],
        RISER,
        [Math.cos(a.angle), 0, -Math.sin(a.angle)],
      );
    const shade = 0.96 + 0.08 * ((i * 7) % 5) * 0.25;
    const wall = (r0, r1, y0a, y0b, slot, color, look) =>
      face(out, slot, [at(a.angle, r0, y0a), at(b.angle, r1, y0b), at(b.angle, r1, y(b.rail)), at(a.angle, r0, y(a.rail))], color, look);
    wall(a.outer, b.outer, y(a.foot), y(b.foot), 'trim', tint(STAIR_WALL, shade), out2);
    wall(a.outer - PARAPET, b.outer - PARAPET, y(a.h) - 0.05, y(b.h) - 0.05, 'trim', tint(STAIR_WALL, 0.92), in2);
    face(
      out,
      'trim',
      [at(a.angle, a.outer - PARAPET, y(a.rail)), at(a.angle, a.outer, y(a.rail)), at(b.angle, b.outer, y(b.rail)), at(b.angle, b.outer - PARAPET, y(b.rail))],
      RAIL,
      [0, 1, 0],
    );
  }
  // Ends of the parapet: the gate at the foot and the edge at the landing.
  for (const [p, side] of [
    [points[0], 1],
    [points.at(-1), -1],
  ])
    face(
      out,
      'trim',
      [at(p.angle, p.outer - PARAPET, DECK + p.foot), at(p.angle, p.outer, DECK + p.foot), at(p.angle, p.outer, DECK + p.rail), at(p.angle, p.outer - PARAPET, DECK + p.rail)],
      RAIL,
      [side * Math.cos(p.angle), 0, -side * Math.sin(p.angle)],
    );
  if (detail < 2) return;
  // Small frames for lamps stand out from the parapet all the way up.
  for (let k = 0; k < 17; k++) {
    const p = points[Math.min(count, 6 + k * 8)];
    const y = DECK + p.rail - 0.12;
    const half = 0.42 / p.outer;
    const ring = (yy) => [at(p.angle - half, p.outer - 0.05, yy), at(p.angle + half, p.outer - 0.05, yy), at(p.angle + half, p.outer + 0.72, yy), at(p.angle - half, p.outer + 0.72, yy)];
    loft(out, 'dark', [ring(y), ring(y + 0.1)], LAMP);
  }
}

/** A door in the foot of the wall: a pale surround with a dark arched opening on it. */
function door(out, degrees, detail) {
  const angle = turn(degrees);
  // The western door goes through the outer wall of a stair, some twenty degrees after its start.
  const turned = Math.min(...STAIRS.map((s) => (((s - degrees) % 360) + 360) % 360));
  const flight = turned > 2 && turned < 40 ? FLIGHT.find(([a]) => a >= turn(turned))[1] : null;
  const r = (flight === null ? FOOT : radius(flight) + WIDTH) + 0.06;
  const across = [Math.cos(angle), 0, -Math.sin(angle)];
  const P = (u, y, d) => {
    const c = at(angle, r + d, DECK + y);
    return [c[0] + across[0] * u, c[1], c[2] + across[2] * u];
  };
  const steps = detail === 0 ? 4 : 10;
  const arch = (half, spring, d) => [
    P(-half, 0, d),
    P(half, 0, d),
    ...Array.from({ length: steps + 1 }, (_, i) => {
      const t = (Math.PI * i) / steps;
      return P(half * Math.cos(t), spring + half * Math.sin(t), d);
    }),
  ];
  fan(out, 'trim', arch(0.98, 1.55, 0), FRAME);
  fan(out, 'dark', arch(0.7, 1.5, 0.05), DOOR);
}

function granary(out, detail) {
  const count = [24, 48, 72][detail];
  const ring = (y, r) =>
    Array.from({ length: count }, (_, i) => at((2 * Math.PI * i) / count, r, y));
  loft(out, 'step', [ring(BASE, PLATFORM_R + 0.05), ring(DECK, PLATFORM_R)], PLATFORM, { cap: false });
  const inner = ring(DECK, FOOT - 0.4);
  const outer = ring(DECK, PLATFORM_R);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'step', [inner[i], outer[i], outer[k], inner[k]], PAVING, [0, 1, 0]);
  }
  const levels = [
    [0, 0.1, 0.42, 0.62, 0.78, 0.9, 0.97],
    [0, 0.09, 0.25, 0.4, 0.52, 0.63, 0.73, 0.81, 0.88, 0.93, 0.965, 0.985],
    [0, 0.09, 0.18, 0.28, 0.38, 0.47, 0.55, 0.62, 0.69, 0.75, 0.8, 0.85, 0.89, 0.925, 0.95, 0.97, 0.985],
  ][detail];
  for (let j = 0; j + 1 < levels.length; j++) {
    const [h0, h1] = [levels[j] * RISE, levels[j + 1] * RISE];
    const a = ring(DECK + h0, radius(h0));
    const b = ring(DECK + h1, radius(h1));
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      // Weathered plaster: broad upright streaks and a paler foot.
      const streak = 0.94 + 0.03 * ((Math.floor((i * 24) / count) * 5) % 5);
      const color = tint(j === 0 ? DAMP : DOME, streak);
      const middle = (2 * Math.PI * (i + 0.5)) / count;
      face(out, 'wall', [a[i], a[k], b[k], b[i]], color, [Math.sin(middle), 0.3, Math.cos(middle)]);
    }
  }
  const last = levels.at(-1) * RISE;
  // The dome closes under the small drum round the hole at the top.
  const lid = ring(DECK + last, radius(last)).filter((_, i) => i % (count / 12) === 0);
  fan(out, 'wall', lid, DOME);
  loft(out, 'trim', [ring(DECK + last - 0.3, 1.55), ring(TOP, 1.4)].map((r) => r.filter((_, i) => i % (count / 12) === 0)), DRUM);
  for (const start of STAIRS) stair(out, start, detail);
  for (const degrees of DOORS) door(out, degrees, detail);
  if (detail === 0) return;
  // Three steps up to the platform in front of every door, and the short posts round its edge.
  for (const degrees of DOORS) {
    const angle = turn(degrees);
    const across = [Math.cos(angle), 0, -Math.sin(angle)];
    for (let k = 0; k < 3; k++) {
      const y = DECK - 0.22 * (k + 1);
      const corner = (u, r) => {
        const c = at(angle, r, 0);
        return [c[0] + across[0] * u, c[2] + across[2] * u];
      };
      const r1 = PLATFORM_R + 0.32 * (k + 1);
      const plan = [corner(-1, PLATFORM_R - 0.3), corner(1, PLATFORM_R - 0.3), corner(1, r1), corner(-1, r1)];
      const box = (yy) => plan.map(([x, z]) => [x, yy, z]);
      loft(out, 'step', [box(y - 0.22), box(y)], PAVING);
    }
  }
  if (detail < 2) return;
  for (let i = 0; i < 40; i++) {
    const angle = turn(4.5 + i * 9);
    const near = DOORS.some((d) => Math.abs(((((angle * 180) / Math.PI - d) % 360) + 540) % 360 - 180) < 3.5);
    if (near) continue;
    const half = 0.2 / PLATFORM_R;
    const plan = (y) => [at(angle - half, PLATFORM_R - 0.1, y), at(angle + half, PLATFORM_R - 0.1, y), at(angle + half, PLATFORM_R + 0.28, y), at(angle - half, PLATFORM_R + 0.28, y)];
    loft(out, 'trim', [plan(BASE), plan(DECK + 0.1)], POST);
  }
}

export const buildSkyline = outward((out) => granary(out, 0), { grade: BASE, maxTriangles: 1000 });
export const buildDistrict = outward((out) => granary(out, 1), { grade: BASE, maxTriangles: 4000 });
export const buildMaster = outward((out) => granary(out, 2), { grade: BASE });
