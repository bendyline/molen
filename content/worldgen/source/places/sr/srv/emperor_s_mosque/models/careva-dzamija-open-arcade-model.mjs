import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  paving: { slot: 'foundation', graph: 'gravel', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.64 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
};

const C = {
  wall: rgb('d8cdb6'),
  stone: rgb('b5a387'),
  trim: rgb('e2dccc'),
  roof: rgb('68887d'),
  edge: rgb('4d6661'),
  paving: rgb('aaa08a'),
  glass: rgb('3f4747'),
  wood: rgb('6f4933'),
  iron: rgb('4f5651'),
};
const g = site.grade;
const F = facade(site.origin, site.axis);
const P = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const mid = (a, b) => a.map((x, i) => (x + b[i]) * 0.5);
const rect = (a, b, c, d) =>
  [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ].map(([u, v]) => P(u, v));
const y = (h) => g + h;
const profile = (a) => a.map(([h, r]) => [y(h), r, r]);

function dome(out, mesh, detail) {
  const d = site.dome;
  const drum = Array.from({ length: 8 }, (_, i) => {
    const t = (i + 0.5) * Math.PI * 0.25;
    const du = Math.cos(t) * d.radius,
      dv = Math.sin(t) * d.radius;
    return d.center.map((v, j) => v + du * site.axis[j] + dv * site.cross[j]);
  });
  extrude(mesh, 'wall', drum, y(d.drumBottom), y(d.drumTop), C.wall, {
    topSlot: 'roof',
    topColor: C.edge,
  });
  if (detail) {
    for (const W of courtyardWalls(drum)) {
      opening(out, W, W.length * 0.5, y(d.drumBottom + 0.68), 0.9, 2.17, {
        head: 'pointed',
        rise: 0.68,
        frame: C.trim,
        glass: C.glass,
        frameWidth: detail > 1 ? 0.1 : 0,
        mullions: detail > 1 ? 1 : 0,
        transoms: detail > 1 ? 2 : 0,
      });
      if (detail > 1)
        fbox(
          out,
          'trim',
          W,
          0,
          W.length,
          y(d.drumTop - 0.29),
          y(d.drumTop - 0.07),
          -0.015,
          0.095,
          C.trim,
        );
    }
  }
  const courses = [4, 5, 11, 15][detail];
  const cap = Array.from({ length: courses + 1 }, (_, i) => {
    const t = (i * Math.PI * 0.5) / courses;
    const r = i === courses ? 0 : d.radius * 0.928 * Math.cos(t);
    return [d.drumTop + Math.sin(t) * d.rise, r];
  });
  lathe(out, 'roof', d.center, profile(cap), [12, 16, 28, 36][detail], C.roof);
  lathe(
    out,
    'iron',
    d.center,
    profile([
      [d.drumTop + d.rise - 0.019, 0.18],
      [18.64, 0.14],
      [18.93, 0.085],
      [19.12, 0],
    ]),
    8,
    C.iron,
  );
}

function minaret(out, detail) {
  const { center, top } = site.minaret;
  if (detail === 0) {
    lathe(
      out,
      'stone',
      center,
      profile([
        [0.15, 1.85],
        [7.33, 1.58],
        [9.04, 1.16],
        [27.8, 0.98],
        [29.08, 1.72],
        [30.18, 1.73],
        [30.19, 0.73],
        [33.14, 0.73],
      ]),
      6,
      C.stone,
      { capTop: false },
    );
    lathe(
      out,
      'roof',
      center,
      profile([
        [33.13, 0.78],
        [top, 0],
      ]),
      6,
      C.edge,
    );
    return;
  }
  const sides = [8, 12, 16, 20][detail];
  lathe(
    out,
    'stone',
    center,
    profile([
      [0.15, 1.85],
      [4.03, 1.85],
      [6.11, 1.59],
      [7.33, 1.58],
      [9.04, 1.16],
      [27.8, 0.98],
      [28.04, 1.06],
    ]),
    8,
    C.stone,
    { capTop: false },
  );
  lathe(
    out,
    'stone',
    center,
    profile([
      [27.98, 1.08],
      [28.26, 1.2],
      [28.54, 1.37],
      [28.8, 1.59],
      [29.08, 1.72],
    ]),
    sides,
    C.stone,
  );
  lathe(
    out,
    'trim',
    center,
    profile([
      [29.04, 1.72],
      [29.22, 1.77],
      [29.43, 1.71],
      [30.06, 1.67],
      [30.18, 1.73],
    ]),
    sides,
    C.trim,
  );
  lathe(
    out,
    'stone',
    center,
    profile([
      [29.26, 0.73],
      [32.8, 0.68],
      [33.14, 0.73],
    ]),
    sides,
    C.stone,
    { capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    profile([
      [33.11, 0.78],
      [33.39, 0.62],
      [36.92, 0.11],
      [top, 0],
    ]),
    sides,
    C.edge,
  );
}

/** The arch spandrels are carried on stone shafts with wider capitals. */
function colonnade(out, W, count, bottom, top, spring, detail) {
  const springY = y(spring);
  openArcade(out, W, {
    count,
    bottom: springY - 0.047,
    top: y(top),
    spring: springY,
    depth: 0.31,
    slot: 'wall',
    color: C.trim,
    steps: [3, 4, 9, 11][detail],
    shallow: detail === 0,
    openRatio: 0.444,
  });
  for (let i = 0; i <= count; i++) {
    const endInset = 0.028 / count;
    const u = W.length * Math.min(1 - endInset, Math.max(endInset, i / count));
    const [x, , z] = W.P(u, y(bottom), -0.15);
    if (detail < 2) {
      lathe(
        out,
        'stone',
        [x, z],
        profile([
          [bottom, 0.29],
          [spring, 0.33],
        ]),
        detail ? 7 : 5,
        C.stone,
        { capTop: false },
      );
      continue;
    }
    lathe(
      out,
      'stone',
      [x, z],
      profile([
        [bottom, 0.34],
        [bottom + 0.15, 0.33],
        [bottom + 0.23, 0.245],
        [spring - 0.34, 0.222],
        [spring - 0.18, 0.29],
        [spring, 0.38],
      ]),
      [6, 8, 10, 12][detail],
      C.stone,
    );
  }
}

function sanctuary(out, mesh, detail) {
  extrude(mesh, 'wall', site.hall, y(0.2), y(9.76), C.wall, { topSlot: 'roof', topColor: C.edge });
  const upper = rect(-8.27, -18.68, 8.28, -2.27);
  extrude(mesh, 'wall', upper, y(9.7), y(10.52), C.wall, { topSlot: 'roof', topColor: C.edge });
  extrude(mesh, 'stone', site.portico, site.foundation, y(0.43), C.stone, {
    topSlot: 'paving',
    topColor: C.paving,
  });
  const [a, b, c, d] = site.portico;
  const front = wallFace(c, d);
  extrude(mesh, 'roof', site.portico, y(4.87), y(5.06), C.edge, { bottom: true });
  colonnade(out, front, 5, 0.43, 4.87, 2.31, detail);
  colonnade(out, wallFace(b, c), 1, 0.43, 4.87, 2.52, detail);
  colonnade(out, wallFace(d, a), 1, 0.43, 4.87, 2.52, detail);
  for (let i = 0; i < 3; i++) {
    fbox(
      out,
      'stone',
      front,
      front.length * 0.458,
      front.length * 0.542,
      y(0.04),
      y(0.18 + i * 0.121),
      -0.02,
      0.83 - 0.26 * i,
      C.stone,
    );
  }
  if (!detail) return;
  for (const W of courtyardWalls(site.hall)) {
    const frontWall = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.92;
    for (const t of [0.16, 0.34, 0.5, 0.66, 0.84]) {
      const door = frontWall && t === 0.5;
      opening(
        out,
        W,
        W.length * t,
        y(door ? 0.44 : frontWall ? 0.97 : 1.94),
        door ? 1.96 : 1.48,
        door ? 3.21 : 2.18,
        {
          head: 'pointed',
          rise: 0.64,
          frame: C.trim,
          frameWidth: detail > 1 ? (door ? 0.22 : 0.13) : 0,
          glass: door ? C.wood : C.glass,
          glassSlot: door ? 'wood' : 'glass',
          mullions: detail > 1 ? 1 : 0,
          sill: !door,
        },
      );
    }
    opening(out, W, W.length * 0.5, y(6.25), 1.09, 1.96, {
      head: 'pointed',
      rise: 0.61,
      frame: C.trim,
      frameWidth: detail > 1 ? 0.115 : 0,
      glass: C.glass,
      mullions: detail > 1 ? 1 : 0,
    });
  }
}

function court(out, mesh, detail) {
  extrude(mesh, 'stone', site.court, site.foundation, y(0.071), C.stone, {
    topSlot: 'paving',
    topColor: C.paving,
  });
  for (const [i, ring] of site.wings.entries()) {
    extrude(mesh, 'stone', ring, site.foundation, y(0.23), C.stone, {
      topSlot: 'paving',
      topColor: C.paving,
    });
    const inside = i ? wallFace(ring[0], ring[1]) : wallFace(ring[2], ring[3]);
    colonnade(out, inside, 4, 0.23, 4.26, 2.24, detail);
    const outside = i ? wallFace(ring[2], ring[3]) : wallFace(ring[0], ring[1]);
    fbox(out, 'wall', outside, 0, outside.length, y(0.23), y(4.24), -0.39, 0, C.wall);
    extrude(mesh, 'roof', ring, y(4.26), y(4.44), C.edge, { bottom: true });
    const a = mid(ring[0], ring[3]),
      b = mid(ring[1], ring[2]);
    const width = Math.hypot(...ring[1].map((v, j) => v - ring[2][j]));
    gableRoof(out, 'roof', a, b, width, y(4.32), y(5.1), C.roof, {
      overhang: 0.07,
      endSlot: 'wall',
      endColor: C.wall,
    });
  }
  const W = wallFace(...site.gate);
  const openingRatio = 0.098;
  openArcade(out, W, {
    count: 1,
    bottom: y(0.068),
    top: y(4.51),
    spring: y(2.09),
    depth: 0.67,
    slot: 'wall',
    color: C.wall,
    openRatio: openingRatio,
    steps: detail ? 9 : 4,
    shallow: detail === 0,
  });
  fbox(out, 'roof', W, -0.16, W.length + 0.16, y(4.47), y(4.63), -0.91, 0.17, C.edge, {
    bottom: true,
  });
  if (detail > 1) {
    const center = W.length * 0.5;
    for (const side of [-1, 1]) {
      const u = center + side * (W.length * openingRatio - 0.12);
      const [x, , z] = W.P(u, 0, -0.55),
        [a, , b] = W.P(u - side * 0.24, 0, -2.19);
      const door = wallFace([x, z], [a, b]);
      for (let i = 0; i <= 7; i++) {
        const p = (door.length * i) / 7;
        fbox(out, 'iron', door, p - 0.023, p + 0.023, y(0.19), y(2.35), -0.036, 0.036, C.iron);
      }
      for (const h of [0.23, 0.76, 1.55, 2.26])
        fbox(out, 'iron', door, 0, door.length, y(h - 0.027), y(h + 0.027), -0.041, 0.041, C.iron);
    }
  }
  lathe(
    out,
    'paving',
    site.fountain,
    profile([
      [0.074, 2.33],
      [0.105, 2.33],
    ]),
    8,
    C.stone,
  );
  lathe(
    out,
    'stone',
    site.fountain,
    profile([
      [0.102, 0.51],
      [0.17, 0.52],
      [0.47, 0.28],
      [0.64, 0.345],
      [0.85, 0.45],
      [0.93, 0.445],
    ]),
    8,
    C.trim,
  );
  if (detail > 1)
    lathe(
      out,
      'iron',
      site.fountain,
      profile([
        [0.924, 0.3],
        [1.09, 0.24],
        [1.45, 0.035],
        [1.5, 0],
      ]),
      8,
      C.iron,
    );
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'stone', site.hall, site.foundation, y(0.2), C.stone);
  sanctuary(out, mesh, detail);
  dome(out, mesh, detail);
  minaret(out, detail);
  court(out, mesh, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
