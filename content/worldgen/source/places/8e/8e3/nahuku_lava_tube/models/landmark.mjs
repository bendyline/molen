import {
  beam,
  cross as crossProduct,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../tube-plan.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.95, doubleSided: true },
  walk: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99, doubleSided: true },
  stair: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, doubleSided: true },
  root: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  housing: { slot: 'roof', graph: 'metal_painted', roughness: 0.69 },
};

const [west, east] = plan.points;
const axis = east.map((value, index) => (value - west[index]) / plan.length);
const cross = [-axis[1], axis[0]];
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((value, index) => mix(value, b[index], t));

const rock = rgb('564943');
const dark = rgb('342d2b');
const ash = rgb('79675d');
const wash = rgb('a66f42');
const path = rgb('756659');
const moss = rgb('54613a');
const wood = rgb('705735');
const lamp = rgb('936736');
const floors = plan.gallery.floorElevations.map((height) => height - plan.datum);
const lights = [0.075, 0.164, 0.27, 0.373, 0.488, 0.586, 0.724, 0.837, 0.924];

function frame(t) {
  const swell = Math.sin(Math.PI * t);
  const meander = swell * (0.82 * Math.sin(t * 6.4) + 0.49 * Math.sin(t * 15.4));
  const lowWestCeiling = 0.61 * Math.sin(Math.PI * Math.min(t / 0.071, 1)) ** 2;
  return {
    center: blend(west, east, t).map((value, index) => value + cross[index] * meander),
    floor: mix(floors[0], floors[1], t) + 0.12 * Math.sin(t * 27) * swell,
    width: mix(1.84, 1.2, t) + 0.76 * swell + 0.2 * Math.sin(t * 39) * swell,
    height: mix(3.47, 2.64, t) + 0.8 * swell + 0.33 * Math.sin(19 * t) * swell - lowWestCeiling,
  };
}

function point(basis, lift, lateral) {
  return [
    basis.center[0] + lateral * cross[0],
    basis.floor + lift,
    basis.center[1] + lateral * cross[1],
  ];
}

function shell(t, angle) {
  const basis = frame(t);
  const u = Math.cos(angle);
  const v = Math.sin(angle);
  const coarse = 0.14 * Math.sin(38 * t + angle * 3.4) + 0.083 * Math.cos(68 * t - angle * 7.3);
  const bead = 0.05 * Math.sin(19 * angle + 93 * t);
  const ledge = 0.19 * Math.exp(-(((v - 0.34) / 0.18) ** 2));
  const crownShift = 0.16 * Math.sin(15 * t + 0.25);
  const lift = (basis.height + coarse) * v + bead * v;
  const lateral = (basis.width - ledge + coarse + bead) * u + crownShift * v;
  return point(basis, lift, lateral);
}

function face(out, slot, a, b, c, d, tint) {
  for (const points of [
    [a, b, c],
    [a, c, d],
  ]) {
    const [first, second, third] = points.map((point) => point.map(Math.fround));
    const normal = crossProduct(
      second.map((value, index) => value - first[index]),
      third.map((value, index) => value - first[index]),
    );
    if (Math.hypot(...normal) > 1e-7) tri(out, slot, first, second, third, tint);
  }
}

function faceUp(out, slot, a, b, c, d, tint) {
  const normalY = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (normalY >= 0) face(out, slot, a, b, c, d, tint);
  else face(out, slot, d, c, b, a, tint);
}

function floorClearance(portal, vertex) {
  const delta = [vertex[0] - plan.points[portal.end][0], vertex[2] - plan.points[portal.end][1]];
  const along = delta[0] * portal.rails[0] + delta[1] * portal.rails[1];
  const edge = Math.abs(delta[0] * portal.cross[0] + delta[1] * portal.cross[1]);
  const progress = Math.max(0, Math.min(1, along / portal.length));
  const curve = mix(portal.threshold, portal.surface, progress);
  const width = portal.end === 0 ? 0.85 : portal.stairWidth / 2;
  const clear = Math.max(0, Math.min(1, (width + 0.61 - edge) / 0.61));
  const edgeMargin = portal.end === 0 ? 0.16 : 0.28;
  vertex[1] = mix(vertex[1], Math.min(vertex[1], curve - edgeMargin), clear);
  return vertex;
}

function portalCheeks(out, portal, tint) {
  const edge = portal.boundary;
  for (const [side, sign] of [
    [0, 1],
    [edge.length - 1, -1],
  ]) {
    const western = portal.end === 0;
    const mirror = western ? sign : -sign;
    const angle = (r) => (mirror === 1 ? r : Math.PI - r);
    const inside = [
      rimPoint(portal, angle(0.0)),
      rimPoint(portal, angle(0.22)),
      rimPoint(portal, angle(0.53)),
    ];
    const sideToFore = edge[side + sign];
    const land = [
      sideToFore[0],
      Math.max(portal.threshold - 0.22, sideToFore[1] - 1.13),
      sideToFore[2],
    ];
    const lower = [land[0], portal.threshold - 0.47, land[2]];
    face(out, 'basalt', lower, inside[0], inside[1], land, tint);
    face(out, 'basalt', land, inside[1], inside[2], edge[side], tint);
    face(out, 'basalt', land, inside[1], inside[0], lower, tint);
    face(out, 'basalt', edge[side], inside[2], inside[1], land, tint);
  }
}

function subfloor(out, portal, lod) {
  const outer = portal.boundary;
  const western = portal.end === 0;
  const spans = [1, 3, 5, 7][lod];
  const bands = lod > 1 ? 4 : 2;
  const floor = (t) => {
    const direction = western ? t : 1 - t;
    const p = blend(shell(portal.end, 0), shell(portal.end, Math.PI), direction);
    p[1] = portal.threshold - (western ? 0.73 : 0.24);
    return p;
  };
  for (let i = 0; i < outer.length - 1; i++) {
    for (let j = 0; j < spans; j++) {
      const u = j / spans,
        v = (j + 1) / spans;
      const a = blend(outer[i], outer[i + 1], u);
      const b = blend(outer[i], outer[i + 1], v);
      a[1] -= 0.019;
      b[1] -= 0.019;
      const lowA = floor((i + u) / (outer.length - 1));
      const lowB = floor((i + v) / (outer.length - 1));
      const bank = (from, to, depth) => {
        const vertex = blend(from, to, depth);
        const n = Math.sin(from[0] * 18.3 + from[2] * 17.4 + depth * 26.1);
        vertex[1] += 0.13 * n * Math.sin(Math.PI * depth);
        return floorClearance(portal, vertex);
      };
      for (let depth = 0; depth < bands; depth++) {
        const q = depth / bands,
          w = (depth + 1) / bands;
        const n = 0.5 + 0.5 * Math.sin(i * 6.19 + j * 11.2 + depth * 7.9);
        const wet = blend(dark, ash, 0.25 + 0.44 * n);
        const tint = blend(wet, moss, (1 - q) * (western ? 0.59 : 0.44));
        faceUp(
          out,
          'basalt',
          bank(a, lowA, q),
          bank(b, lowB, q),
          bank(b, lowB, w),
          bank(a, lowA, w),
          tint,
        );
      }
    }
  }
  for (let i = 0, count = [5, 9, 14, 23][lod]; i < count; i++) {
    const a = (i * Math.PI) / count,
      b = ((i + 1) * Math.PI) / count;
    const rear = (angle) => {
      const cosine = Math.cos(angle);
      const t = (1 - (western ? 1 : -1) * cosine) / 2;
      const p = blend(outer[0], outer.at(-1), t);
      p[1] -= 0.021;
      return p;
    };
    const lipA = rimPoint(portal, a),
      lipB = rimPoint(portal, b);
    const landingA = rear(a),
      landingB = rear(b);
    const rough = (from, to, t, angle) => {
      const p = blend(from, to, t);
      p[1] += 0.095 * Math.sin(angle * 24 + t * 17) * Math.sin(Math.PI * t);
      return p;
    };
    for (let depth = 0; depth < bands; depth++) {
      const q = depth / bands,
        w = (depth + 1) / bands;
      const rockColor = blend(dark, ash, 0.3 + 0.24 * Math.sin(15 * a + depth * 3.73));
      const wet = blend(rockColor, moss, 0.35 + 0.18 * q);
      face(
        out,
        'basalt',
        rough(lipA, landingA, w, a),
        rough(lipB, landingB, w, b),
        rough(lipB, landingB, q, b),
        rough(lipA, landingA, q, a),
        wet,
      );
      face(
        out,
        'basalt',
        rough(lipA, landingA, q, a),
        rough(lipB, landingB, q, b),
        rough(lipB, landingB, w, b),
        rough(lipA, landingA, w, a),
        wet,
      );
    }
  }
}

function glow(t, angle, length) {
  const near = (t * lights.length) | 0;
  const first = Math.max(0, near - 1);
  const last = Math.min(lights.length - 1, near + 1);
  let strength = 0;
  for (let index = first; index <= last; index++) {
    const side = index % 2 ? -1 : 1;
    const along = (t - lights[index]) * length;
    const away = Math.cos(angle) - side * 0.93;
    strength = Math.max(strength, Math.exp(-((along / 3.1) ** 2 + (away / 0.8) ** 2)));
  }
  return strength;
}

function gallery(out, lod) {
  const axial = [12, 24, 48, 82][lod];
  const around = [5, 9, 14, 23][lod];
  for (let index = 0; index < axial; index++) {
    const a = index / axial;
    const b = (index + 1) / axial;
    const t = (a + b) / 2;
    const from = frame(a);
    const to = frame(b);
    for (let ring = 0; ring < around; ring++) {
      const u = (ring * Math.PI) / around;
      const v = ((ring + 1) * Math.PI) / around;
      const angle = (u + v) / 2;
      const streak = 0.5 + 0.5 * Math.sin(angle * 19.1 + 16 * t);
      const layer = 0.5 + 0.5 * Math.sin(index * 0.58 + ring * 0.81);
      const variation = blend(dark, ash, 0.24 + 0.52 * layer);
      let tint = blend(rock, variation, 0.35 + 0.39 * streak);
      if (lod > 0) tint = blend(tint, wash, 0.54 * glow(t, angle, plan.length));
      face(out, 'basalt', shell(a, u), shell(a, v), shell(b, v), shell(b, u), tint);
    }
    for (const [left, right] of [
      [-1, -0.43],
      [-0.43, 0.43],
      [0.43, 1],
    ]) {
      const shade = blend(path, dark, 0.12 + 0.12 * Math.sin(index * 1.13 + right) ** 2);
      const aEdge = left === -1 ? shell(a, Math.PI) : point(from, 0, left * from.width);
      const bEdge = left === -1 ? shell(b, Math.PI) : point(to, 0, left * to.width);
      const aFar = right === 1 ? shell(a, 0) : point(from, 0, right * from.width);
      const bFar = right === 1 ? shell(b, 0) : point(to, 0, right * to.width);
      faceUp(out, 'walk', aEdge, bEdge, bFar, aFar, shade);
    }
  }
}

function innerDetails(out, lod) {
  if (lod < 2) return;
  for (const [index, time] of lights.entries()) {
    const at = frame(time);
    const lateral = (index % 2 ? -1 : 1) * at.width * 0.79;
    const width = 0.0016;
    beam(
      out,
      'housing',
      point(frame(time - width), 0.56, lateral),
      point(frame(time + width), 0.56, lateral),
      0.16,
      0.12,
      lamp,
    );
    if (lod < 3) continue;
    for (let finger = 0; finger < 8; finger++) {
      const phase = index * 2.17 + finger * 0.68;
      const u = 0.91 + (0.5 + 0.5 * Math.sin(phase)) * 1.25;
      const start = shell(time + finger * 0.0012, u);
      const hang = 0.17 + 0.056 * finger + Math.sin(phase) ** 2 * 0.48;
      const middle = [
        start[0] + 0.07 * Math.sin(phase),
        start[1] - 0.49 * hang,
        start[2] + 0.029 * Math.cos(phase),
      ];
      const tip = [
        start[0] + 0.096 * Math.sin(phase + 0.2),
        start[1] - hang,
        start[2] + 0.065 * Math.cos(phase),
      ];
      beam(out, 'root', start, middle, 0.014, 0.016, wood);
      beam(out, 'root', middle, tip, 0.009, 0.011, wood);
    }
  }
}

function rimPoint(portal, angle) {
  const at = frame(portal.end);
  const x = Math.cos(angle),
    y = Math.sin(angle);
  const roughness = 0.1 * Math.sin(angle * 19) + 0.07 * Math.cos(angle * 31);
  const extension = (portal.end === 0 ? -1 : 1) * (0.31 + 0.14 * Math.sin(angle * 11));
  const p = point(
    at,
    (at.height + portal.rimRise + roughness) * y,
    (at.width + portal.rimSpread) * x,
  );
  return [p[0] + axis[0] * extension, p[1], p[2] + axis[1] * extension];
}

function mouth(out, portal, lod) {
  const count = [5, 9, 14, 23][lod];
  for (let index = 0; index < count; index++) {
    const u = (index * Math.PI) / count,
      v = ((index + 1) * Math.PI) / count;
    const tint = blend(ash, moss, portal.end === 0 ? 0.39 + 0.28 * Math.sin(u * 4) ** 2 : 0.24);
    face(
      out,
      'basalt',
      rimPoint(portal, u),
      rimPoint(portal, v),
      shell(portal.end, v),
      shell(portal.end, u),
      tint,
    );
    face(
      out,
      'basalt',
      shell(portal.end, u),
      shell(portal.end, v),
      rimPoint(portal, v),
      rimPoint(portal, u),
      tint,
    );
  }
}

function buriedRim(out, portal, lod) {
  const ring = portal.boundary;
  const tint = blend(dark, moss, portal.end === 0 ? 0.48 : 0.36);
  const base = portal.threshold - 1.35;
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i],
      b = ring[i + 1];
    const rise = 0.071;
    const A = [a[0], a[1] + rise, a[2]],
      B = [b[0], b[1] + rise, b[2]];
    const D = [a[0], base, a[2]],
      C = [b[0], base, b[2]];
    face(out, 'basalt', A, B, C, D, tint);
    face(out, 'basalt', D, C, B, A, tint);
  }
  const at = portal.end;
  const direction = at === 0 ? 1 : -1;
  const segments = [5, 9, 14, 23][lod];
  const flush = at + (direction * 2.8) / plan.length;
  const sample = (angle, t) => {
    const p = shell(t, angle);
    const spread = 0.075 * Math.cos(angle);
    p[0] += cross[0] * spread;
    p[2] += cross[1] * spread;
    p[1] += 0.04 * Math.sin(angle);
    return p;
  };
  for (let i = 0; i < segments; i++) {
    const a = (i * Math.PI) / segments,
      b = ((i + 1) * Math.PI) / segments;
    face(out, 'basalt', sample(at, b), sample(at, a), sample(flush, a), sample(flush, b), tint);
  }
}

function entrancePoint(portal, distance, lateral, height) {
  const at = plan.points[portal.end];
  return [
    at[0] + distance * portal.rails[0] + lateral * portal.cross[0],
    height,
    at[1] + distance * portal.rails[1] + lateral * portal.cross[1],
  ];
}

function apronBed(out, portal) {
  const points = portal.boundary;
  const x0 = Math.min(...points.map((p) => p[0])) - 1.2;
  const x1 = Math.max(...points.map((p) => p[0])) + 1.2;
  const z0 = Math.min(...points.map((p) => p[2])) - 1.2;
  const z1 = Math.max(...points.map((p) => p[2])) + 1.2;
  const bed = portal.threshold - 0.77;
  faceUp(
    out,
    'basalt',
    [x0, bed, z0],
    [x0, bed, z1],
    [x1, bed, z1],
    [x1, bed, z0],
    blend(dark, moss, 0.25),
  );
}

function approachLanding(out, portal) {
  const toward = portal.end === 0 ? 0.0085 : 0.995;
  const basis = frame(toward);
  const outerWidth = portal.end === 0 ? 1.18 : 1.04;
  const level = portal.threshold - 0.054;
  const outer = [
    entrancePoint(portal, 1.28, -outerWidth, level),
    entrancePoint(portal, 1.28, outerWidth, level),
  ];
  const inner = [
    point(basis, -0.012, -basis.width * 0.92),
    point(basis, -0.012, basis.width * 0.92),
  ];
  const [a, b] = inner.sort((first, second) => {
    const d = first.map((value, index) => value - second[index]);
    return d[0] * portal.cross[0] + d[2] * portal.cross[1];
  });
  faceUp(out, 'basalt', outer[0], outer[1], b, a, blend(path, moss, 0.31));
}

function exitStairs(out, portal, lod) {
  const openStart = 0.05;
  const openEnd = portal.length;
  const halfWidth = portal.stairWidth / 2;
  const top = portal.surface + 0.032;
  const lower = portal.threshold;
  const treads = lod === 0 ? 1 : 18;
  const stepTint = rgb('918579');
  const edgeTint = rgb('746b60');
  const at = (distance, side, height) => entrancePoint(portal, distance, side * halfWidth, height);
  for (let index = 0; index < treads; index++) {
    const u = index / treads;
    const v = (index + 1) / treads;
    const start = mix(openStart, openEnd, u);
    const end = mix(openStart, openEnd, v);
    const floor = mix(lower, top, u);
    const next = mix(lower, top, v);
    const treadHeight = lod === 0 ? next : floor;
    const color = blend(stepTint, edgeTint, 0.19 + 0.06 * Math.sin(index * 11.2));
    faceUp(
      out,
      'stair',
      at(start, -1, floor),
      at(end, -1, treadHeight),
      at(end, 1, treadHeight),
      at(start, 1, floor),
      color,
    );
    if (lod > 0)
      face(
        out,
        'stair',
        at(end, 1, floor),
        at(end, 1, next),
        at(end, -1, next),
        at(end, -1, floor),
        edgeTint,
      );
    for (const side of [-1, 1])
      face(
        out,
        'stair',
        at(start, side, floor),
        at(end, side, treadHeight),
        at(end, side, lower - 0.2),
        at(start, side, lower - 0.2),
        edgeTint,
      );
  }
  if (lod < 2) return;
  for (const side of [-1, 1]) {
    const handrail = rgb('6b574d');
    beam(
      out,
      'housing',
      at(openStart, side, lower + 0.91),
      at(openEnd, side, top + 0.91),
      0.052,
      0.05,
      handrail,
    );
    for (let index = 0; index <= 5; index++) {
      const t = index / 5;
      const dist = mix(openStart, openEnd, t);
      const ground = mix(lower, top, t);
      beam(
        out,
        'housing',
        at(dist, side, ground),
        at(dist, side, ground + 0.91),
        0.042,
        0.045,
        handrail,
      );
    }
  }
}

function build(out, lod) {
  gallery(out, lod);
  for (const portal of plan.gallery.portals) {
    mouth(out, portal, lod);
    subfloor(out, portal, lod);
    apronBed(out, portal);
    approachLanding(out, portal);
    buriedRim(out, portal, lod);
    portalCheeks(out, portal, blend(ash, moss, portal.end === 0 ? 0.54 : 0.34));
    if (portal.end === 1) exitStairs(out, portal, lod);
  }
  innerDetails(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
