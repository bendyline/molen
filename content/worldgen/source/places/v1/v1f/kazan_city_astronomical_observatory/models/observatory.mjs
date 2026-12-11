import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  walls: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.74, metallic: 0.2 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.38 },
};
const C = {
  walls: rgb('dedbd3'),
  trim: rgb('e9e6dc'),
  stone: rgb('a9a394'),
  roof: rgb('a2a19b'),
  copper: rgb('8c7765'),
  timber: rgb('9b7658'),
  iron: rgb('666464'),
  glass: rgb('454b4d'),
};
const zFront = (x) => 2.68 + 0.02 * x * x + 0.024 * x;
const height = 7.45;
const frontWest = site.outline[8],
  frontEast = site.outline[4];
const bodyOutline = (level) => {
  const steps = [7, 9, 21, 29][level];
  const curve = Array.from({ length: steps + 1 }, (_, i) => {
    if (i === 0) return frontWest;
    if (i === steps) return frontEast;
    const x = frontWest[0] + ((frontEast[0] - frontWest[0]) * i) / steps;
    return [x, zFront(x)];
  });
  return [...site.outline.slice(0, 4), ...curve.reverse(), ...site.outline.slice(9)];
};
const P = (ctr, r, a, y) => [ctr[0] + r * Math.cos(a), y, ctr[1] + r * Math.sin(a)];
const part = (id) => site.parts.find((f) => f.id === id).center;

function cap(out, slot, ring, y, color) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const pts = ids.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    const [a, b, c] = pts;
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) pts.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      pts,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function walls(out, level) {
  const ring = outwardRing(bodyOutline(level));
  // The visible crescent is concave. The rear wing and the meeting points retain the PMTiles outline.
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      f = wallFace(a, b);
    if (f.length < 1e-4) continue;
    if (!level) {
      for (const [slot, low, high] of [
        ['stone', -1.76, 0.62],
        ['walls', 0.62, 7.12],
        ['trim', 7.12, 8.26],
      ])
        quad4(
          out,
          slot,
          f.P(0, low),
          f.P(f.length, low),
          f.P(f.length, high),
          f.P(0, high),
          C[slot],
        );
      continue;
    }
    fbox(out, 'stone', f, 0, f.length, -1.76, 0.62, -0.06, 0.075, C.stone);
    fbox(out, 'walls', f, 0, f.length, 0.6, height, -0.075, 0, C.walls);
    fbox(out, 'trim', f, 0, f.length, 6.88, 7.03, -0.02, 0.12, C.trim);
    fbox(out, 'trim', f, 0, f.length, 7.12, 7.38, -0.045, 0.21, C.trim);
    fbox(out, 'walls', f, 0, f.length, 7.34, 8.18, -0.14, 0.06, C.walls);
    fbox(out, 'trim', f, 0, f.length, 8.12, 8.26, -0.16, 0.1, C.trim);
    if (level >= 2)
      for (let u = 0.26; u < f.length - 0.15; u += 0.62)
        fbox(out, 'trim', f, u - 0.055, u + 0.055, 7.01, 7.12, 0, 0.155, C.trim);
    const rear = Math.min(a[1], b[1]) < -8 && f.length > 3.5;
    if (rear) {
      const ct = Math.max(1, Math.floor(f.length / 3.63));
      for (let j = 0; j < ct; j++) {
        const u = (f.length * (j + 0.5)) / ct;
        opening(out, f, u, 3.46, 1.07, 2.29, {
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: level ? 0.11 : 0,
          frameDepth: 0.112,
          sill: level > 0,
          mullions: level >= 2 ? 1 : 0,
          transoms: level >= 2 ? 1 : 0,
        });
      }
    }
  }
  cap(out, 'roof', ring, 7.48, C.roof);
}

function front(out, level) {
  for (const x of [-18.4, -11.1, -7.72, -4.1, -0.25, 3.7, 7.65, 11.14, 18.3]) {
    const end = Math.abs(x) > 15;
    const z = end ? 6.2 - (Math.abs(x) - 14) : zFront(x);
    const t = end ? (x < 0 ? 0.91 : -0.9) : 0.04 * x + 0.02,
      f = facade([x, z], [1, t]);
    // Upper arched transoms above wooden lower units form the most visible street rhythm.
    const centre = Math.abs(x) < 1.5,
      endDoor = end || centre;
    const y = endDoor ? 0.52 : 1.21,
      h = endDoor ? 3.86 : 3.07,
      w = endDoor ? 1.45 : 1.22;
    opening(out, f, 0, y, w, h, {
      head: 'round',
      glassSlot: endDoor ? 'timber' : 'glass',
      glass: endDoor ? C.timber : C.glass,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: level ? 0.155 : 0,
      frameDepth: 0.17,
      d: 0.131,
      sill: !endDoor,
      mullions: level >= 2 ? 1 : 0,
      transoms: level >= 2 ? 1 : 0,
      mullionColor: C.iron,
    });
    if (level >= 2) {
      const r = roundArch(w * 0.427, 8).map(([u, v]) => f.P(u, y + h - w * 0.5 + v, 0.148));
      fan(out, 'glass', [...r].reverse(), C.glass);
      fbox(
        out,
        'trim',
        f,
        -w * 0.52,
        w * 0.52,
        y + h - w * 0.5 - 0.036,
        y + h - w * 0.5 + 0.036,
        0.129,
        0.18,
        C.trim,
      );
    }
    if (level >= 1 && endDoor)
      for (const side of [-1, 1])
        fbox(out, 'trim', f, side * 1.52 - 0.09, side * 1.52 + 0.09, 0.56, 5.24, 0.1, 0.23, C.trim);
  }
  // The upper landing is behind the separately mapped cross path and long staircase.
  for (const [i, y] of [0.11, 0.25, 0.39, 0.52].entries()) {
    abox(out, 'stone', [-1.83, -1.2, 2.56], [1.45, y, 4.38 - i * 0.37], C.stone);
  }
}

function poleRail(out, ctr, r, y0, y1, count, level, wood = true, start = 0, span = 2 * Math.PI) {
  const slot = wood ? 'timber' : 'iron',
    section = wood ? 0.09 : 0.048;
  for (let i = 0; i < count; i++) {
    const a = start + (span * i) / count,
      b = start + (span * (i + 1)) / count;
    const a0 = P(ctr, r, a, y0),
      a1 = P(ctr, r, a, y1),
      b0 = P(ctr, r, b, y0),
      b1 = P(ctr, r, b, y1);
    beam(out, slot, a0, a1, section, section, C[slot]);
    beam(out, slot, a1, b1, section, section, C[slot]);
    if (level >= 2) {
      beam(out, slot, a0, b1, section * 0.55, section * 0.55, C[slot]);
      beam(out, slot, b0, a1, section * 0.55, section * 0.55, C[slot]);
    }
  }
}

function towers(out, level) {
  const left = part(35184618424635),
    right = part(35184618424637),
    core = part(35184618424638);
  const sides = [10, 18, 26, 38][level];
  const cylinder = (k, c, r, y0, y1, n = sides) =>
    lathe(
      out,
      k,
      c,
      [
        [y0, r, r],
        [y1, r, r],
      ],
      n,
      C[k],
    );
  cylinder('walls', core, 4.11, 7.37, 10.31);
  lathe(
    out,
    'timber',
    core,
    [
      [9.56, 4.62, 4.62],
      [9.71, 4.82, 4.82],
      [10.02, 4.83, 4.83],
    ],
    sides,
    C.timber,
  );
  cylinder('timber', core, 3.65, 9.87, 13.72, level >= 2 ? 24 : 12);
  if (level) {
    poleRail(out, core, 4.74, 9.99, 10.88, level === 1 ? 10 : 16, level);
    poleRail(out, core, 3.63, 13.6, 14.42, level === 1 ? 10 : 16, level);
  }
  if (level >= 2)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      beam(
        out,
        'timber',
        P(core, 3.669, a, 10.04),
        P(core, 3.669, a, 13.57),
        0.061,
        0.057,
        rgb('85634c'),
      );
    }
  cylinder('trim', left, 2.12, 7.39, 8.4);
  cylinder('timber', left, 1.82, 8.3, 10.22, level >= 2 ? 16 : 8);
  if (level) poleRail(out, left, 1.79, 10.12, 10.9, level === 1 ? 7 : 12, level);
  cylinder('walls', right, 2.47, 7.44, 9.22);
  const rows = [5, 8, 12, 16][level];
  const bulb = Array.from({ length: rows + 1 }, (_, i) => {
    const a = (i / rows) * Math.PI * 0.5,
      r = i === rows ? 0 : 2.48 * Math.cos(a);
    return [9.19 + 2.22 * Math.sin(a), r, r];
  });
  lathe(out, 'copper', right, bulb, sides, C.copper, { capTop: false });
  if (level) {
    cylinder('iron', right, 0.05, 11.31, 11.64, 8);
    const f = facade([right[0], right[1] + 2.453], [1, 0]);
    opening(out, f, 0, 7.88, 0.64, 1.12, {
      glassSlot: 'glass',
      glass: C.glass,
      frameSlot: 'timber',
      frame: C.timber,
      frameWidth: 0.047,
      frameDepth: 0.11,
      d: 0.04,
      sill: false,
    });
  }
  if (level >= 2) {
    const back = part(35184618424636);
    cylinder('walls', back, 1.12, 7.39, 9.12, 8);
    cylinder('roof', back, 1.28, 9.04, 9.18, 8);
  }
}
function build(out, level) {
  walls(out, level);
  front(out, level);
  towers(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
