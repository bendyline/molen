/**
 * Exterior of Pabellón M: the office tower with eight concrete fins, the white metal shell of the
 * auditorium, the dark glass block with the terrace in front of it, the glass block at the
 * northeast and the pale hall on the roof of the convention center. Tower, shell and front follow
 * openly licensed photographs; the plan is the mapped outline. Units are metres; y = 0 is the
 * ground at the tower, +Z looks south to Avenida Constitución, +X east.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  shell: { slot: 'roof', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.42 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.25, roughness: 0.2 },
};

const fin = rgb('c4bfb4');
const wall = rgb('b7b2a6');
const plinth = rgb('a5a095');
const blue = rgb('274668');
const spandrel = rgb('232a33');
const line = rgb('18202a');
const dark = rgb('1b1f24');
const lobby = rgb('30414a');
const parapet = rgb('5f8288');
const slab = rgb('4b4d4e');
const pale = rgb('d3d0c6');
const hall = rgb('d9d8ce');
const steel = rgb('9c9c8f');
const white = rgb('e6e8ea');
const joint = rgb('a9aeb3');
const screen = rgb('121416');
const louver = rgb('4b5359');
const planting = rgb('58683a');
const deck = rgb('8f8c85');

const G = 17.7; // glass faces of the tower
const TIP = 20.6; // outer edges of the fins
const FIN = 7.3; // axes of the fins
const T = 0.85; // half thickness
const TOP = 207.6;
/** The three glass stages between the open floors: bottom, top, storeys. */
const STAGES = [
  [16, 71.4, 13],
  [76.6, 114.4, 9],
  [119.6, 194.6, 18],
];

/** Quad whose visible side looks toward `dir`. */
function face(out, slot, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}

/** Upright panel on one side of a square of half width `r`; side 0 south, 1 east, 2 north, 3 west. */
function panel(out, slot, side, r, a, b, y0, y1, color) {
  const at = (u, y) =>
    [
      [u, y, r],
      [r, y, -u],
      [-u, y, -r],
      [-r, y, u],
    ][side];
  const dir = [
    [0, 0, 1],
    [1, 0, 0],
    [0, 0, -1],
    [-1, 0, 0],
  ][side];
  face(out, slot, [at(a, y0), at(b, y0), at(b, y1), at(a, y1)], dir, color);
}

function tower(out, detail) {
  // Core and recessed glass seen at the entrance and in the two open floors.
  box(out, 'glass', [-14.6, -4, -14.6], [14.6, 199.2, 14.6], dark);
  if (detail > 0) {
    for (let side = 0; side < 4; side++) {
      for (const [a, b] of [
        [-14.5, -FIN - T],
        [-FIN + T, FIN - T],
        [FIN + T, 14.5],
      ]) {
        panel(out, 'glass', side, 14.64, a, b, 1, 15, lobby);
        for (const y of [73, 116]) panel(out, 'glass', side, 14.64, a, b, y - 0.2, y + 2.4, lobby);
      }
    }
  }
  for (const [y0, y1, storeys] of STAGES) {
    box(out, 'glass', [-G, y0, -G], [G, y1, G], blue);
    const h = (y1 - 1.3 - y0) / storeys;
    for (let side = 0; side < 4; side++) {
      const step = detail === 0 ? 0 : detail === 1 ? 2 : 1;
      if (step === 0) continue;
      for (let i = 0; i < storeys; i += step)
        panel(out, 'glass', side, G + 0.04, -G, G, y0 + i * h, y0 + i * h + 1.45, spandrel);
      // Clear parapet of the terrace on top of every stage.
      panel(out, 'glass', side, G + 0.04, -G, G, y1 - 1.3, y1, parapet);
      if (detail < 2) continue;
      const pitch = detail === 2 ? 3.2 : 1.6;
      for (let u = -16; u <= 16.01; u += pitch) {
        if (Math.abs(Math.abs(u) - FIN) < T + 0.1) continue;
        panel(out, 'glass', side, G + 0.08, u - 0.05, u + 0.05, y0, y1, line);
      }
    }
  }
  // Fins: two on every side, from the pavement past the roof.
  for (const s of [-FIN, FIN]) {
    for (const [a, b] of [
      [12.6, TIP],
      [-TIP, -12.6],
    ]) {
      box(out, 'concrete', [s - T, -4, a], [s + T, TOP, b], fin);
      box(out, 'concrete', [a, -4, s - T], [b, TOP, s + T], fin);
    }
  }
  if (detail >= 2) {
    // Pour joints of the concrete, two storeys apart.
    for (let side = 0; side < 4; side++)
      for (const s of [-FIN, FIN])
        for (let y = 7.6; y < TOP; y += 8.4)
          panel(out, 'concrete', side, TIP + 0.04, s - T, s + T, y, y + 0.09, plinth);
  }
  // Roof terrace: pale railing, dark glass, the projecting roof slab and the louvered rim.
  if (detail > 0) {
    for (let side = 0; side < 4; side++) {
      panel(out, 'metal', side, 16.6, -16.6, 16.6, 195.1, 196.9, pale);
      panel(out, 'glass', side, 14.66, -14.5, 14.5, 195.2, 199.2, dark);
    }
  }
  box(out, 'metal', [-18.3, 199.2, -18.3], [18.3, 199.9, 18.3], slab);
  const ring = (r, y) => [
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
    [-r, y, -r],
  ];
  const low = ring(13.4, 199.9);
  const high = ring(16, 204.6);
  const dirs = [
    [0, -1, 1],
    [1, -1, 0],
    [0, -1, -1],
    [-1, -1, 0],
  ];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    face(out, 'metal', [low[i], low[k], high[k], high[i]], dirs[i], louver);
  }
  face(out, 'metal', high, [0, 1, 0], deck);
}

// The shell is an ellipsoid whose panel grid runs to poles at its east and west ends.
const EGG = { x: 73.3, y: 21.3, z: -43.4, a: 40.4, b: 25.4, c: 30.1 };
const EGG_BASE = 6.6;
function auditorium(out, detail) {
  const [stations, arcs] = [
    [10, 12],
    [14, 18],
    [20, 28],
    [24, 36],
  ][detail];
  const at = (i, j, lift = 0) => {
    const p = (Math.PI * i) / stations;
    const r = Math.sin(p);
    // Each ring stops where it meets the plinth.
    const k = (EGG_BASE - EGG.y) / (EGG.b * Math.max(r, 1e-6));
    const start = k <= -1 ? -Math.PI / 2 : Math.asin(k);
    const t = start + ((Math.PI - 2 * start) * j) / arcs;
    const n = [Math.cos(p) / EGG.a, (Math.sin(t) * r) / EGG.b, (Math.cos(t) * r) / EGG.c];
    const l = Math.hypot(...n);
    return [
      EGG.x + EGG.a * Math.cos(p) + (n[0] / l) * lift,
      EGG.y + EGG.b * r * Math.sin(t) + (n[1] / l) * lift,
      EGG.z + EGG.c * r * Math.cos(t) + (n[2] / l) * lift,
    ];
  };
  const tri = (a, b, c, color) => {
    const m = a.map((v, i) => (v + b[i] + c[i]) / 3);
    const n = normalFor(a, b, c);
    const o = n[0] * (m[0] - EGG.x) + n[1] * (m[1] - EGG.y) + n[2] * (m[2] - EGG.z);
    const p = o >= 0 ? [a, b, c] : [a, c, b];
    out.addTriangle(
      'shell',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  };
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < arcs; j++) {
      const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (i > 0) tri(p[0], p[1], p[3], white);
      if (i < stations - 1) tri(p[1], p[2], p[3], white);
      else if (i === stations - 1) continue;
    }
  }
  if (detail < 2) return;
  // Panel joints: rings across the long axis and lines that run to both ends.
  const strip = (a, b, color) => {
    const mid = a.map((v, i) => (v + b[i]) / 2);
    const n = [
      (mid[0] - EGG.x) / EGG.a ** 2,
      (mid[1] - EGG.y) / EGG.b ** 2,
      (mid[2] - EGG.z) / EGG.c ** 2,
    ];
    const l = Math.hypot(...n);
    const d = b.map((v, i) => v - a[i]);
    const e = Math.hypot(...d);
    if (e < 0.3) return;
    const w = [
      (d[1] * n[2] - d[2] * n[1]) / (e * l),
      (d[2] * n[0] - d[0] * n[2]) / (e * l),
      (d[0] * n[1] - d[1] * n[0]) / (e * l),
    ].map((v) => v * 0.07);
    face(
      out,
      'shell',
      [
        a.map((v, i) => v + w[i]),
        b.map((v, i) => v + w[i]),
        b.map((v, i) => v - w[i]),
        a.map((v, i) => v - w[i]),
      ],
      n,
      color,
    );
  };
  for (let i = 1; i < stations; i++)
    for (let j = 0; j < arcs; j++) strip(at(i, j, 0.05), at(i, j + 1, 0.05), joint);
  for (let j = 1; j < arcs; j++)
    for (let i = 1; i < stations - 1; i++) strip(at(i, j, 0.05), at(i + 1, j, 0.05), joint);
}

function podium(out, detail) {
  // Concrete base on the mapped outline, seven metres above the avenue.
  box(out, 'foundation', [TIP, -5, 9], [47, -0.4, 20.8], plinth);
  box(out, 'concrete', [47, -5, 0], [96.8, 7, 20.8], wall);
  box(out, 'concrete', [17.8, -5, -20.6], [112, 7, 9], wall);
  box(out, 'concrete', [96.8, -5, 5.2], [104.2, 7, 15.1], wall);
  box(out, 'concrete', [32.6, -5, -75], [112, 8.9, -14], wall);
  // Roofed entrance beside the tower under the edge of the terrace.
  box(out, 'concrete', [17.8, 6.2, 9], [47, 7, 20.8], pale);
  if (detail > 0) {
    face(
      out,
      'glass',
      [
        [17.8, -0.3, 9.04],
        [46.9, -0.3, 9.04],
        [46.9, 6.1, 9.04],
        [17.8, 6.1, 9.04],
      ],
      [0, 0, 1],
      dark,
    );
    // Two planted ledges fall along the front wall toward the east.
    const ledge = (x0, y0, x1, y1) =>
      face(
        out,
        'metal',
        [
          [x0, y0, 20.84],
          [x1, y1, 20.84],
          [x1, y1 + 0.35, 20.84],
          [x0, y0 + 0.35, 20.84],
        ],
        [0, 0, 1],
        planting,
      );
    ledge(47.2, 6.6, 92, 4.6);
    ledge(60, 1.2, 92, 3.4);
    box(out, 'glass', [97, 2.6, 15.1], [104.1, 6.2, 15.16], dark);
    box(out, 'glass', [104.3, 2.6, 5.2], [111.8, 6.2, 5.26], dark);
  }
  // Dark glass block with a video wall on its upper half.
  box(out, 'glass', [20.7, 7, -14], [76, 25.5, 0], lobby);
  if (detail > 0) {
    const rows = detail === 1 ? 5 : 13;
    for (let i = 0; i <= rows; i++) {
      const y = 7.4 + (i * 17.6) / rows;
      box(out, 'metal', [20.8, y, 0.03], [76.12, y + 0.16, 0.12], louver);
      if (detail > 1) box(out, 'metal', [76.03, y, -14], [76.12, y + 0.16, 0.03], louver);
    }
    box(out, 'metal', [33, 15.6, 0.14], [76.3, 25, 0.5], screen);
    box(out, 'metal', [76.14, 15.6, -11], [76.5, 25, 0.5], screen);
    for (const [a, b] of [
      [
        [20.8, 0],
        [76, 0],
      ],
      [
        [76, 0],
        [76, -14],
      ],
    ])
      box(
        out,
        'glass',
        [Math.min(a[0], b[0]) - 0.03, 25.5, Math.min(a[1], b[1]) - 0.03],
        [Math.max(a[0], b[0]) + 0.03, 26.8, Math.max(a[1], b[1]) + 0.03],
        parapet,
      );
  }
  // Convention center: a podium of seven storeys and the pale hall on its roof.
  box(out, 'concrete', [-19.6, -5, -111.8], [32.6, 25, -20.8], wall);
  box(out, 'concrete', [32.6, -5, -111.8], [99.5, 15, -75], wall);
  box(out, 'metal', [-19, 25, -86], [22.4, 50.4, -28], hall);
  if (detail > 0) {
    for (let i = 0; i <= 7; i++) {
      const z = -28.3 - (i * 57.4) / 7;
      box(out, 'metal', [24.2, 34, z - 0.3], [24.8, 48.6, z + 0.3], steel);
      box(out, 'concrete', [23.4, 25, z - 1.4], [25.4, 34, z + 1.4], wall);
    }
    box(out, 'metal', [22.4, 48.6, -86], [25, 50.4, -28], hall);
    box(out, 'metal', [24.3, 45.4, -85.8], [24.7, 45.8, -28.2], steel);
    // West side and north side of the podium: window bands, estimated.
    for (const y of [2, 7.4, 12.8, 18.2]) {
      face(
        out,
        'glass',
        [
          [-19.64, y, -110],
          [-19.64, y, -24],
          [-19.64, y + 2.6, -24],
          [-19.64, y + 2.6, -110],
        ],
        [-1, 0, 0],
        spandrel,
      );
      if (y < 15)
        face(
          out,
          'glass',
          [
            [-18, y, -111.84],
            [98, y, -111.84],
            [98, Math.min(y + 2.6, 14.6), -111.84],
            [-18, Math.min(y + 2.6, 14.6), -111.84],
          ],
          [0, 0, -1],
          spandrel,
        );
    }
  }
  // Glass block at the northeast corner, carried on a concrete base.
  box(out, 'concrete', [99.5, -5, -111.8], [113.6, 15, -60.5], wall);
  box(out, 'glass', [98.5, 15, -112], [115.2, 43, -60], spandrel);
  if (detail > 0) {
    for (const y of [19.4, 23.8, 28.2, 36.6]) {
      box(out, 'glass', [98.46, y, -112.04], [115.24, y + 2.5, -59.96], blue);
    }
  }
}

function build(out, detail) {
  tower(out, detail);
  podium(out, detail);
  auditorium(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
