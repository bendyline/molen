/** The open, low Serra Dourada stadium bowl and its two concrete cantilevers. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courts, pitchFloor, pitchIndices, rim } from './site-outline.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  apron: { slot: 'trim', graph: 'concrete_panel', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.46, roughness: 0.69 },
  pitch: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
  seats: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.89 },
  opening: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.84 },
};
export const floorFooting = -2.1;
const cement = rgb('b5afa0');
const white = rgb('d2ccbe');
const stone = rgb('9e9b8d');
const shade = rgb('7a7872');
const blue = rgb('4e6894');
const deepBlue = rgb('3c536a');
const orange = rgb('af805d');
const deep = rgb('414441');
const trim = rgb('dad9c8');
const turf = rgb('748653');
const grass = ['748a52', '6f814e', '788d56'].map(rgb);
const rimOutline = rim.map(([x, , z]) => [x, z]);

function radial([x, z], outline) {
  let best = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i],
      [bx, bz] = outline[(i + 1) % outline.length];
    const dx = bx - ax,
      dz = bz - az;
    const d = x * dz - z * dx;
    if (Math.abs(d) < 0.000001) continue;
    const l = (ax * dz - az * dx) / d,
      u = (ax * z - az * x) / d;
    if (l > 0 && u >= 0 && u <= 1) best = Math.min(l, best);
  }
  if (!Number.isFinite(best)) throw new Error('The stadium outline must enclose the pitch origin');
  return [x * best, z * best];
}

function needRay(a) {
  const d = [Math.cos(a), Math.sin(a)];
  return { rim: radial(d, rimOutline), floor: radial(d, pitchFloor) };
}

function fromRay(ray, y, t) {
  const [x, z] = ray.floor,
    [X, Z] = ray.rim;
  return [x + (X - x) * t, y, z + (Z - z) * t];
}

function flatCap(out, slot, ring, indices, y, color) {
  for (let i = 0; i < indices.length; i += 3) {
    const a = ring[indices[i]],
      b = ring[indices[i + 2]],
      c = ring[indices[i + 1]];
    tri(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], color);
  }
}

function band(out, slot, inner, outer, color) {
  for (let i = 0; i < inner.length; i++) {
    const k = (i + 1) % inner.length;
    quad4(out, slot, inner[i], inner[k], outer[k], outer[i], color);
  }
}

function shell(out, tier) {
  const ownRim = tier ? rim : rim.filter((_, i) => i % 2 === 0);
  const edge = ownRim.map(([x, localGrade, z]) => [x, Math.max(19.7, localGrade + 0.12), z]);
  const inner = ownRim.map(([x, , z]) => [x * 0.888, 19.03, z * 0.888]);
  band(out, 'apron', inner, edge, white);
  const shelf = edge.map(([x, y, z], i) => [x, Math.max(y - 1.28, ownRim[i][1] - 0.45), z]);
  for (let i = 0; i < ownRim.length; i++) {
    const k = (i + 1) % ownRim.length;
    const [x, y, z] = ownRim[i],
      [X, Y, Z] = ownRim[k];
    quad4(
      out,
      'concrete',
      [x, y - 1.03, z],
      shelf[i],
      shelf[k],
      [X, Y - 1.03, Z],
      i % 7 < 3 ? cement : stone,
    );
    quad4(out, 'apron', shelf[i], edge[i], edge[k], shelf[k], cement);
    if (tier && i % 4 === 1) {
      const center = [(x + X) / 2, (z + Z) / 2];
      const a = ([a, y, b]) => [a * 0.995, y, b * 0.995];
      const bottom = Math.max(y, Y) + 0.12;
      const high = Math.max(19.5, bottom + 1.5);
      if (high < Math.min(edge[i][1], edge[k][1]) - 0.1) {
        const l = [(x + center[0]) / 2, bottom, (z + center[1]) / 2];
        const r = [(X + center[0]) / 2, bottom, (Z + center[1]) / 2];
        quad4(out, 'opening', a(l), a([l[0], high, l[2]]), a([r[0], high, r[2]]), a(r), deep);
      }
    }
  }
}

function turfAndCourts(out, tier) {
  flatCap(out, 'pitch', pitchFloor, pitchIndices, 0.069, turf);
  for (let i = 0; tier && i < pitchFloor.length; i++) {
    const [x, z] = pitchFloor[i],
      [X, Z] = pitchFloor[(i + 1) % pitchFloor.length];
    if (Math.hypot(x - X, z - Z) < 0.02) continue;
    quad4(
      out,
      'podium',
      [x, floorFooting, z],
      [x, 0.071, z],
      [X, 0.071, Z],
      [X, floorFooting, Z],
      stone,
    );
  }
  const slices = [1, 5, 9, 11][tier];
  for (let i = 0; i < slices; i++) {
    const a = -59 + (118 * i) / slices,
      b = -59 + (118 * (i + 1)) / slices;
    box(out, 'pitch', [-40, 0.075, a], [40, 0.108, b], grass[i % grass.length]);
  }
  const mark = (a, b) =>
    beam(out, 'metal', [a[0], 0.112, a[1]], [b[0], 0.112, b[1]], 0.15, 0.009, trim);
  mark([-37.5, -55], [-37.5, 55]);
  mark([37.5, -55], [37.5, 55]);
  for (const z of [-55, 0, 55]) mark([-37.5, z], [37.5, z]);
  if (tier) {
    for (const end of [-1, 1]) {
      const goal = end * 55,
        seam = end * 38.5;
      mark([-20.16, goal], [-20.16, seam]);
      mark([20.16, goal], [20.16, seam]);
      mark([-20.16, seam], [20.16, seam]);
      for (const x of [-3.66, 3.66])
        tube(out, 'metal', [x, 0.106, goal], [x, 2.55, goal], 0.055, white, tier > 1 ? 8 : 4);
      tube(out, 'metal', [-3.66, 2.55, goal], [3.66, 2.55, goal], 0.055, white, tier > 1 ? 8 : 4);
    }
    const radius = 9.15,
      n = [0, 16, 26, 36][tier];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n;
      mark(
        [radius * Math.cos(a), radius * Math.sin(a)],
        [radius * Math.cos(b), radius * Math.sin(b)],
      );
    }
  }
  for (const [i, court] of courts.entries()) {
    const level = 13.2 + i * 0.75;
    flatCap(out, 'pitch', court.ring, court.triangles, level, rgb('7b8664'));
    for (let v = 0; v < court.ring.length; v++) {
      const [x, z] = court.ring[v],
        [X, Z] = court.ring[(v + 1) % court.ring.length];
      quad4(out, 'podium', [x, -0.15, z], [x, level, z], [X, level, Z], [X, -0.15, Z], stone);
    }
  }
}

function stands(out, tier) {
  const n = [24, 40, 52, 68][tier],
    rows = [3, 6, 10, 15][tier];
  const rays = Array.from({ length: n }, (_, i) => needRay((2 * Math.PI * i) / n));
  const side = rays.map((_, i) =>
    Math.max(0, Math.min(1, (Math.abs(Math.cos((2 * Math.PI * i) / n)) - 0.28) / 0.34)),
  );
  const seat = (i, r, outer) => {
    const rise = (8.1 + 10 * side[i]) / rows;
    const width = 0.155 + 0.586 * side[i];
    const s = r + (outer ? 1 : 0);
    const y = 0.54 + (tier >= 2 ? r : s) * rise;
    return { p: fromRay(rays[i], y, 0.025 + (width * s) / rows), rise };
  };
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const a = (2 * Math.PI * (i + 0.5)) / n;
      const tint =
        Math.cos(a) < -0.47
          ? r % 3 === 0
            ? deepBlue
            : blue
          : Math.abs(Math.sin(a)) > 0.86
            ? orange
            : r % 3 === 0
              ? shade
              : cement;
      const ai = seat(i, r, false),
        bi = seat(k, r, false),
        ao = seat(i, r, true),
        bo = seat(k, r, true);
      quad4(out, 'seats', ai.p, bi.p, bo.p, ao.p, tint);
      if (tier >= 2) {
        const rise = ({ p, rise }) => [p[0], p[1] + rise, p[2]];
        quad4(out, 'concrete', bo.p, rise(bo), rise(ao), ao.p, stone);
      }
    }
  }
}

function canopy(out, tier) {
  const y = 28.7;
  const n = [6, 12, 18, 24][tier];
  for (const center of [0, Math.PI]) {
    const centerRay = needRay(center);
    for (let i = 0; i < n; i++) {
      const a = -0.9 + (1.8 * i) / n,
        b = -0.9 + (1.8 * (i + 1)) / n;
      const left = needRay(center + a),
        right = needRay(center + b);
      const yA = y + 1.65 * (1 - Math.abs(a) / 0.9),
        yB = y + 1.65 * (1 - Math.abs(b) / 0.9);
      quad4(
        out,
        'apron',
        fromRay(left, 18.64, 0.763),
        fromRay(right, 18.64, 0.763),
        fromRay(right, 19.06, 0.872),
        fromRay(left, 19.06, 0.872),
        cement,
      );
      const I = fromRay(left, yA - 0.62, 0.335),
        J = fromRay(right, yB - 0.62, 0.335);
      const O = fromRay(left, yA + 0.14, 0.992),
        P = fromRay(right, yB + 0.14, 0.992);
      quad4(out, 'roof', I, J, P, O, i % 3 === 1 ? white : cement);
      const underside = (p) => [p[0], p[1] - 0.59, p[2]];
      quad4(out, 'roof', underside(O), underside(P), underside(J), underside(I), shade);
      quad4(out, 'roof', O, P, underside(P), underside(O), white);
      quad4(out, 'roof', J, I, underside(I), underside(J), white);
      if (i === 0 || i === n - 1) {
        const [A, B] = i === 0 ? [I, O] : [P, J];
        quad4(out, 'roof', A, B, underside(B), underside(A), cement);
      }
      const supports = tier === 0 ? 3 : tier === 1 ? 5 : 9;
      if (i % Math.max(1, Math.floor(n / supports)) === 0) {
        const lo = fromRay(left, 19.04, 0.79),
          hi = fromRay(left, yA - 0.49, 0.79);
        tube(out, 'concrete', lo, hi, tier === 0 ? 0.7 : 0.59, cement, [4, 6, 8, 10][tier]);
        beam(out, 'roof', hi, fromRay(left, yA - 0.89, 0.42), tier > 1 ? 0.69 : 1.08, 0.68, cement);
      }
    }
    if (tier) {
      const a = fromRay(centerRay, 21.38, 0.91),
        b = fromRay(centerRay, 21.38, 0.91);
      a[2] -= 24;
      b[2] += 24;
      beam(out, 'concrete', a, b, 1.45, 0.74, stone);
    }
  }
}

function towers(out, tier) {
  for (const center of [0, Math.PI]) {
    for (const offset of [-0.61, 0, 0.61]) {
      const ray = needRay(center + offset);
      const base = fromRay(ray, 20.2, 0.88),
        top = fromRay(ray, 34.55, 0.88);
      if (tier) tube(out, 'metal', base, top, 0.3, deepBlue, tier > 1 ? 7 : 5);
      else beam(out, 'metal', base, top, 0.55, 0.55, deepBlue);
      const [x, y, z] = top;
      box(out, 'metal', [x - 0.4, y - 0.37, z - 1.18], [x + 0.4, y + 0.45, z + 1.18], cement);
      if (tier >= 2)
        for (const d of [-0.85, -0.29, 0.29, 0.85])
          box(
            out,
            'metal',
            [x - 0.43, y - 0.17, z + d - 0.14],
            [x + 0.43, y + 0.29, z + d + 0.14],
            white,
          );
    }
  }
  if (tier)
    for (const direction of [-1, 1]) {
      const z = direction * 111;
      for (const x of [-10, 10])
        box(out, 'concrete', [x - 0.44, 13.1, z - 0.44], [x + 0.44, 22.18, z + 0.44], cement);
      box(out, 'metal', [-10.4, 21.98, z - 0.55], [10.4, 27.28, z + 0.55], deepBlue);
      box(out, 'opening', [-9.8, 22.39, z - 0.58], [9.8, 26.75, z + 0.58], deep);
    }
}

function build(out, tier) {
  shell(out, tier);
  turfAndCourts(out, tier);
  stands(out, tier);
  canopy(out, tier);
  towers(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['apron'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['apron'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['apron'] });
export const buildMaster = outward((out) => build(out, 3), { ground: ['apron'] });
