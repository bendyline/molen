import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  old: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.99 },
  deck: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  timber: { slot: 'window', graph: 'wood_plain', roughness: 0.95 },
};
const C = {
  wall: rgb('b8a385'),
  stone: rgb('bfad91'),
  wash: rgb('c9b597'),
  old: rgb('9f8a6e'),
  deck: rgb('ad9c81'),
  roof: rgb('9e7459'),
  shadow: rgb('594c3e'),
};

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, t) => a + (b - a) * t;
const towards = (a, b, t) => a.map((u, i) => mix(u, b[i], t));
const flat = ([x, , z]) => [x, z];
const at = ([x, z], y) => [x, y, z];
const average = (line) => line.reduce((p, n) => p.map((v, i) => v + n[i] / line.length), [0, 0]);

function capTriangle(out, a, b, c) {
  const groundCross = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(groundCross) < 0.00001) return;
  if (groundCross < 0) tri(out, 'trim', a, c, b, C.deck);
  else tri(out, 'trim', a, b, c, C.deck);
}

function wallSections(wall) {
  const path = wall.path
    .map((point, i) => ({ point, h: wall.heights[i] }))
    .filter(({ point }, i) => !i || distance(point, wall.path[i - 1]) > 0.09);
  const normals = path.slice(1).map(({ point }, i) => wallFace(path[i].point, point).normal);
  return path.map(({ point, h }, i) => {
    const last = normals[Math.max(0, i - 1)],
      next = normals[Math.min(i, normals.length - 1)];
    const half = (wall.width * 0.5) / Math.max(0.77, 1 + last[0] * next[0] + last[1] * next[1]);
    const span = last.map((v, i) => (v + next[i]) * half);
    const lower = h - 1.27;
    const upper = h + wall.height;
    return {
      p: point,
      a: point.map((v, i) => v + span[i]),
      b: point.map((v, i) => v - span[i]),
      lower,
      upper,
    };
  });
}

function rampart(out, wall, detail) {
  const taps = wallSections(wall);
  const gateAt = taps.map(({ p }) => site.gates.find((g) => distance(p, g.point) < 0.05));
  const cut = (a, b, g) => (g ? Math.min(0.87, (g.width * 0.57 + 0.37) / distance(a.p, b.p)) : 0);
  for (let i = 1; i < taps.length; i++) {
    const A = taps[i - 1],
      B = taps[i];
    const t0 = cut(A, B, gateAt[i - 1]),
      t1 = 1 - cut(B, A, gateAt[i]);
    if (t1 - t0 < 0.012) continue;
    const a = towards(A.a, B.a, t0),
      b = towards(A.a, B.a, t1);
    const c = towards(A.b, B.b, t1),
      d = towards(A.b, B.b, t0);
    const lo = mix(A.lower, B.lower, t0),
      hi = mix(A.lower, B.lower, t1);
    const u0 = mix(A.upper, B.upper, t0),
      u1 = mix(A.upper, B.upper, t1);
    quad4(out, 'wall', at(a, lo), at(b, hi), at(b, u1), at(a, u0), C.wall);
    quad4(out, 'wall', at(c, hi), at(d, lo), at(d, u0), at(c, u1), C.wall);
    capTriangle(out, at(a, u0), at(b, u1), at(c, u1));
    capTriangle(out, at(a, u0), at(c, u1), at(d, u0));
    if (!detail || distance(a, b) < 3.5) continue;
    const W = wallFace(a, b);
    const count = Math.max(1, Math.round(W.length / (detail > 1 ? 2.05 : 5.81)));
    const width = detail > 1 ? 1.29 : 1.5;
    for (let j = 0; j < count; j++) {
      const x = (W.length * (j + 0.45)) / count,
        h = mix(u0, u1, x / W.length);
      fbox(
        out,
        'wall',
        W,
        Math.max(0.043, x - width * 0.5),
        Math.min(W.length - 0.043, x + width * 0.5),
        h - 0.35,
        h + 0.58,
        -0.55,
        0.013,
        C.stone,
      );
    }
  }
  for (let i = 1; i < taps.length - 1; i++) {
    const gate = gateAt[i];
    if (!gate) continue;
    const A = taps[i - 1],
      B = taps[i],
      C = taps[i + 1];
    const p = towards(B.a, A.a, cut(B, A, gate));
    const q = towards(B.a, C.a, cut(B, C, gate));
    const W = wallFace(p, q);
    openArcade(out, W, {
      count: 1,
      bottom: gate.grade - 0.84,
      top: B.upper,
      spring: gate.grade + gate.spring,
      depth: wall.width,
      openRatio: Math.min(0.439, gate.width / (2 * W.length)),
      steps: detail > 1 ? 9 : 5,
      slot: 'trim',
      color: rgb('c7b397'),
    });
    if (detail > 1 && gate === site.gates[0]) {
      for (const h of [gate.grade + 7.07, gate.grade + 10.18]) {
        for (const u of [0.23, 0.5, 0.77]) {
          opening(out, W, W.length * u, h, 0.51, 0.94, {
            head: 'round',
            glassSlot: 'timber',
            frameSlot: 'trim',
            glass: C.shadow,
            frame: C.wash,
            frameWidth: 0.092,
            frameDepth: 0.093,
            d: 0.038,
            sill: detail > 2,
          });
        }
      }
    }
  }
}

function builtRooms(out, mesh, detail) {
  for (const room of site.rooms) {
    const { ring, grade, base, height, kind } = room;
    const eave = grade + height;
    if (kind === 'chancery') {
      const gate = site.gates[0];
      for (const wing of room.jambs)
        extrude(mesh, 'wall', wing, Math.min(base, gate.grade - 0.83), eave, C.stone);
      const archCap = gate.grade + gate.spring + gate.width * 0.5 + 0.22;
      extrude(mesh, 'wall', ring, archCap, eave, C.stone, { topSlot: 'deck', topColor: C.deck });
      if (detail) {
        for (const W of courtyardWalls(ring)) {
          if (W.length < 6 || W.normal[0] < 0.5) continue;
          const bays = Math.max(2, Math.round(W.length / 2.98));
          for (const h of [eave - 4.63, eave - 2.32]) {
            for (let k = 0; k < bays; k++) {
              opening(out, W, ((k + 0.5) * W.length) / bays, h, 0.63, 1.18, {
                head: 'round',
                glassSlot: 'timber',
                frameSlot: 'trim',
                glass: C.shadow,
                frame: C.wash,
                frameWidth: 0.107,
                frameDepth: 0.12,
                d: 0.044,
                sill: detail > 1,
              });
            }
          }
        }
      }
    } else if (kind === 'ruins') {
      if (!detail) continue;
      for (const W of courtyardWalls(ring))
        fbox(out, 'old', W, 0, W.length, base, eave, -0.56, 0.024, C.old);
    } else {
      extrude(mesh, kind === 'guardhouse' ? 'wall' : 'old', ring, base, eave, C.stone, {
        topSlot: kind === 'guardhouse' ? 'roof' : 'deck',
        topColor: kind === 'guardhouse' ? C.roof : C.deck,
      });
      const center = average(ring);
      if (kind === 'baths' && detail) {
        const W = courtyardWalls(ring).reduce((a, b) => (a.length >= b.length ? a : b));
        for (const shift of [-0.21, 0.22]) {
          const x = flat(W.P(W.length * (0.5 + shift), 0, -4.35));
          lathe(
            out,
            'wall',
            x,
            [
              [eave - 0.04, 2.36, 2.12],
              [eave + 1.12, 1.93, 1.64],
              [eave + 2.2, 0.96, 0.93],
              [eave + 2.63, 0, 0],
            ],
            detail > 1 ? 12 : 8,
            C.stone,
          );
        }
      } else if (kind === 'round-cistern' && detail) {
        lathe(
          out,
          'wall',
          center,
          [
            [eave - 0.035, 2.49, 2.24],
            [eave + 0.69, 2.09, 1.89],
            [eave + 1.11, 1.01, 0.97],
            [eave + 1.19, 0, 0],
          ],
          detail > 1 ? 12 : 8,
          C.old,
        );
      } else if (detail && kind === 'guardhouse') {
        for (const W of courtyardWalls(ring)) {
          const n = Math.max(2, Math.round(W.length / 3.28));
          for (let i = 0; i < n; i++)
            opening(out, W, (W.length * (i + 0.5)) / n, eave - 2.53, 0.85, 1.41, {
              glassSlot: 'timber',
              frameSlot: 'trim',
              glass: C.shadow,
              frame: C.wash,
              frameWidth: 0.09,
              frameDepth: 0.11,
              sill: detail > 1,
            });
        }
      }
    }
  }
}

function stairs(out, mesh, detail) {
  const { ring, grade } = site.stairs;
  const center = average(ring);
  for (let i = 0; i < 5; i++) {
    const r = ring.map((p) => towards(p, center, i * 0.083));
    extrude(mesh, 'trim', r, grade - 1.03, grade - 0.14 + i * 0.224, C.stone);
  }
  if (detail < 2) return;
  for (const { line, levels, bottom } of site.steps) {
    const W = wallFace(...line);
    const count = Math.max(4, Math.ceil(Math.abs(levels[1] - levels[0]) / 0.188));
    for (let i = 0; i < count; i++) {
      const h = mix(...levels, (i + 0.5) / count);
      fbox(
        out,
        'trim',
        W,
        (W.length * i) / count,
        (W.length * (i + 1)) / count,
        bottom,
        h,
        -1.41,
        1.41,
        C.stone,
      );
    }
  }
}

function eastBastion(out, detail) {
  const gate = site.gates[0],
    h = gate.grade;
  const center = [90.52, -25.81];
  const sizes = detail > 1 ? 16 : 8;
  lathe(
    out,
    'wall',
    center,
    [
      [h - 1.21, 4.51, 4.33],
      [h + 1.85, 4.51, 4.33],
      [h + 13.54, 4.19, 4.12],
    ],
    sizes,
    C.wall,
  );
  if (!detail) return;
  const plan = Array.from({ length: sizes }, (_, i) => {
    const theta = (i * 2 * Math.PI) / sizes;
    return [center[0] + 4.19 * Math.cos(theta), center[1] + 4.12 * Math.sin(theta)];
  });
  for (const [i, W] of courtyardWalls(plan).entries()) {
    if (i % 2) continue;
    fbox(out, 'trim', W, 0.06, W.length - 0.06, h + 13.28, h + 14.64, -0.56, 0.072, C.stone);
  }
  if (detail > 2) {
    for (const [i, W] of courtyardWalls(plan).entries()) {
      if (i % 4 !== 1) continue;
      const u = W.length * 0.47;
      opening(out, W, u, h + 7.67, 0.192, 1.13, {
        glassSlot: 'timber',
        glass: C.shadow,
        frameSlot: 'trim',
        frame: C.old,
        frameWidth: 0.061,
        frameDepth: 0.073,
        d: 0.126,
        sill: false,
      });
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  for (const wall of site.walls) rampart(out, wall, detail);
  builtRooms(out, mesh, detail);
  eastBastion(out, detail);
  if (detail) stairs(out, mesh, detail);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
