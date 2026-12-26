/** Palacio Errázuriz Alvear. The wall planes follow the native perimeter. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  poly,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const { section } = plan;
// The mapped outline runs around the round portico. Behind it stands a square corner block, whose
// outer corner is added here as the last point.
const outline = [...plan.outline, plan.porticoBlockCorner];
const blockCorner = outline.length - 1;
const { foundationBottom, principalThreshold, wallTop, roofSpring, roofTop, parapetHeight } = section;

const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.87, metallic: 0 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.08 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.3 },
};
const palette = Object.fromEntries(
  Object.entries({
    wall: 'd3cdbe',
    trim: 'ded8ca',
    base: 'aaa495',
    accent: 'bdb097',
    roof: '46484b',
    lead: '5d6266',
    pane: '747b79',
    shadow: '343935',
    sash: 'c0bcad',
    shutter: 'c6c5b9',
    shutterSlat: 'a7a79d',
    iron: '484945',
  }).map(([key, hex]) => [key, rgb(hex)]),
);

function face(out, slot, points, toward, color = palette[slot]) {
  let normal = normalFor(...points);
  if (normal.reduce((sum, n, i) => sum + n * toward[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', points, normal, ([x, y]) => [x, y], color);
}

function solid(out, slot, ring, bottom, top, color, topOnly = false) {
  const buffer = new MeshBufferBuilder();
  poly(buffer, slot, ring, bottom, top, color);
  const mesh = buffer.finalize();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const positions = Array.from(mesh.indices.slice(i, i + 3), (index) =>
      Array.from(mesh.positions.slice(index * 3, index * 3 + 3)),
    );
    const start = mesh.indices[i] * 3;
    const normal = Array.from(mesh.normals.slice(start, start + 3));
    if (topOnly && normal[1] < 0.5) continue;
    face(out, slot, positions, normal, color);
  }
}

function edge(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length;
  return {
    length,
    normal: [-dz, 0, dx],
    point: (u, y, d = 0) => [a[0] + dx * u - dz * d, y, a[1] + dz * u + dx * d],
  };
}

function panel(out, slot, side, left, right, bottom, top, depth = 0, color) {
  if (right - left < 0.001 || top - bottom < 0.001) return;
  const { point, normal } = side;
  face(
    out,
    slot,
    [
      point(left, bottom, depth),
      point(right, bottom, depth),
      point(right, top, depth),
      point(left, top, depth),
    ],
    normal,
    color,
  );
}

function ledge(out, side, left, right, bottom, top, depth, color = palette.trim, back = -0.025) {
  const { point, normal } = side;
  panel(out, 'trim', side, left, right, bottom, top, depth, color);
  face(
    out,
    'trim',
    [
      point(left, top, depth),
      point(right, top, depth),
      point(right, top, back),
      point(left, top, back),
    ],
    [0, 1, 0],
    color,
  );
  face(
    out,
    'trim',
    [
      point(left, bottom, depth),
      point(right, bottom, depth),
      point(right, bottom, back),
      point(left, bottom, back),
    ],
    [0, -1, 0],
    color,
  );
  for (const [u, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    face(
      out,
      'trim',
      [point(u, bottom, depth), point(u, bottom, back), point(u, top, back), point(u, top, depth)],
      [normal[2] * sign, 0, -normal[0] * sign],
      color,
    );
  }
}

function column(out, x, z, base, top, radius, lod, order) {
  const rings =
    order === 'giant'
      ? [
          [0, 1.38],
          [0.23, 1.38],
          [0.37, 1.14],
          [0.49, 1.02],
          [top - base - 0.82, 0.87],
          [top - base - 0.59, 1.13],
          [top - base - 0.22, 1.42],
          [top - base, 1.42],
        ]
      : [
          [0, 1.33],
          [0.21, 1.33],
          [0.34, 1.03],
          [top - base - 0.44, 0.88],
          [top - base - 0.21, 1.26],
          [top - base, 1.26],
        ];
  const sides = lod < 2 ? 8 : lod === 2 ? 12 : 16;
  const at = (theta, [h, r]) => [
    x + radius * r * Math.cos(theta),
    base + h,
    z + radius * r * Math.sin(theta),
  ];
  for (let j = 1; j < rings.length; j++) {
    for (let k = 0; k < sides; k++) {
      const start = (k * 2 * Math.PI) / sides,
        end = ((k + 1) * 2 * Math.PI) / sides;
      const mid = (start + end) / 2;
      const fluted = order === 'giant' && lod === 3 && j === 4 && k % 4 === 1;
      face(
        out,
        'trim',
        [at(start, rings[j - 1]), at(end, rings[j - 1]), at(end, rings[j]), at(start, rings[j])],
        [Math.cos(mid), 0, Math.sin(mid)],
        fluted ? palette.wall : palette.trim,
      );
    }
  }
}

function bays(side, count, width, left = 0, span = side.length) {
  return Array.from({ length: count }, (_, i) => ({
    u: left + (span * (i + 0.5)) / count,
    w: width,
  }));
}

function windowBand(out, side, openings, bottom, top, lod, allArched = false, base = false) {
  let cursor = 0;
  const wallColor = base ? palette.base : palette.wall;
  for (const { u, w, sill, head, arched = allArched, shuttered = false } of openings) {
    const arch = arched;
    const openingColor = base ? palette.shadow : shuttered ? palette.shutter : palette.pane;
    const left = u - w / 2,
      right = u + w / 2;
    panel(out, 'wall', side, cursor, left, bottom, top, 0, wallColor);
    panel(out, 'wall', side, left, right, bottom, sill, 0, wallColor);
    panel(out, 'wall', side, left, right, head, top, 0, wallColor);
    const shoulder = arch ? head - w * 0.44 : head;
    const { point, normal } = side;
    const reveal = -0.18;
    for (const [sideU, sign] of [
      [left, 1],
      [right, -1],
    ]) {
      face(
        out,
        'trim',
        [
          point(sideU, sill),
          point(sideU, shoulder),
          point(sideU, shoulder, reveal),
          point(sideU, sill, reveal),
        ],
        [normal[2] * sign, 0, -normal[0] * sign],
        palette.accent,
      );
    }
    face(
      out,
      'trim',
      [
        point(left, sill),
        point(right, sill),
        point(right, sill, reveal),
        point(left, sill, reveal),
      ],
      [0, 1, 0],
      palette.accent,
    );
    panel(out, 'pane', side, left, right, sill, shoulder, reveal, openingColor);
    if (arch) {
      const segments = [6, 8, 10, 12][lod];
      const inner = (t) => [u - (w / 2) * Math.cos(t), shoulder + w * 0.44 * Math.sin(t)];
      const outer = (t) => [
        u - (w / 2 + 0.18) * Math.cos(t),
        shoulder + (w * 0.44 + 0.18) * Math.sin(t),
      ];
      for (let i = 0; i < segments; i++) {
        const a = (i * Math.PI) / segments,
          b = ((i + 1) * Math.PI) / segments;
        const [ax, ay] = inner(a),
          [bx, by] = inner(b);
        const [ox, oy] = outer(a),
          [px, py] = outer(b);
        if (i === segments / 2 - 1)
          face(out, 'wall', [point(ax, ay), point(bx, by), point(ax, head)], normal, wallColor);
        else if (i === segments / 2)
          face(out, 'wall', [point(ax, ay), point(bx, by), point(bx, head)], normal, wallColor);
        else
          face(
            out,
            'wall',
            [point(ax, ay), point(bx, by), point(bx, head), point(ax, head)],
            normal,
            wallColor,
          );
        const top = [point(bx, by, reveal), point(ax, ay, reveal)];
        const fill = [point(ax, shoulder, reveal), point(bx, shoulder, reveal), ...top];
        if (i === 0) fill.pop();
        if (i === segments - 1) fill.splice(1, 1);
        face(out, 'pane', fill, normal, openingColor);
        // Carry each exposed arch segment back to the recessed infill.
        face(
          out,
          'trim',
          [point(ax, ay), point(bx, by), point(bx, by, reveal), point(ax, ay, reveal)],
          [0, -1, 0],
          palette.accent,
        );
        face(
          out,
          'trim',
          [point(ax, ay, 0.075), point(bx, by, 0.075), point(px, py, 0.075), point(ox, oy, 0.075)],
          normal,
        );
      }
    } else {
      face(
        out,
        'trim',
        [
          point(left, head),
          point(right, head),
          point(right, head, reveal),
          point(left, head, reveal),
        ],
        [0, -1, 0],
        palette.accent,
      );
      ledge(out, side, left - 0.22, right + 0.22, head, head + 0.17, 0.16);
    }
    panel(out, 'trim', side, left - 0.16, left, sill, shoulder, 0.07);
    panel(out, 'trim', side, right, right + 0.16, sill, shoulder, 0.07);
    ledge(out, side, left - 0.24, right + 0.24, sill - 0.16, sill, 0.16);
    if (lod >= 1 && !base) {
      const divisions = lod === 3 && !shuttered ? [-0.28, 0, 0.28] : [0];
      for (const part of divisions) {
        const x = u + part * w;
        panel(out, 'pane', side, x - 0.025, x + 0.025, sill, shoulder, -0.155, palette.sash);
      }
      if (!shuttered) {
        const crossbar = arch ? shoulder - 0.03 : sill + (head - sill) * 0.68;
        panel(
          out,
          'pane',
          side,
          left,
          right,
          crossbar - 0.028,
          crossbar + 0.028,
          -0.152,
          palette.sash,
        );
      }
    }
    if (shuttered && lod === 3) {
      const horizontalDivisions = 9;
      for (let row = 1; row < horizontalDivisions; row++) {
        const y = sill + ((shoulder - sill) * row) / horizontalDivisions;
        panel(
          out,
          'pane',
          side,
          left + 0.035,
          right - 0.035,
          y - 0.016,
          y + 0.016,
          reveal + 0.012,
          palette.shutterSlat,
        );
      }
    }
    cursor = right;
  }
  panel(out, 'wall', side, cursor, side.length, bottom, top, 0, wallColor);
}

const elevations = [
  { start: 0, end: 1, lower: 5, character: 'garden' },
  { start: 1, end: 2, lower: 2 },
  { start: 2, end: 3 },
  { start: 3, end: 4, lower: 3 },
  { start: 4, end: 5 },
  { start: 5, end: 6, lower: 2 },
  { start: 6, end: 7, lower: 2, character: 'portico-flank' },
  { start: 7, end: blockCorner, lower: 1, character: 'portico-flank' },
  { start: blockCorner, end: 22, lower: 1, character: 'portico' },
  { start: 22, end: 23, lower: 1, character: 'portico-flank' },
  { start: 23, end: 24, lower: 1, character: 'portico-flank' },
  { start: 24, end: 25 },
  { start: 25, end: 0, lower: 9, character: 'avenue' },
];

function distantElevation(out, side, definition, lod, windows) {
  const { length, point } = side;
  const garden = definition.character === 'garden',
    avenue = definition.character === 'avenue';
  panel(out, 'wall', side, 0, length, foundationBottom, 0.07, 0, palette.base);
  panel(out, 'wall', side, 0, length, 0.07, 6.43);
  panel(out, 'wall', side, 0, length, 6.43, wallTop);
  for (const b of windows) {
    const u = b.u,
      w = b.w / 2;
    const openingColor = b.shuttered ? palette.shutter : palette.pane;
    if (garden || definition.character === 'portico' || b.arched) {
      const shoulder = 4.85;
      const arch = [point(u - w, 0.32, 0.02), point(u + w, 0.32, 0.02)];
      for (let i = 0; i <= 4; i++) {
        const angle = (i * Math.PI) / 4;
        arch.push(point(u + w * Math.cos(angle), shoulder + w * Math.sin(angle), 0.02));
      }
      face(out, 'pane', arch, side.normal, openingColor);
    } else panel(out, 'pane', side, u - w, u + w, 0.85, 5.73, 0.02, openingColor);
    panel(out, 'pane', side, u - w * 0.86, u + w * 0.86, 7.15, 11, 0.02, openingColor);
    if (lod === 1) {
      ledge(out, side, u - w - 0.21, u + w + 0.21, 0.67, 0.85, 0.16);
      ledge(out, side, u - w, u + w, 6.98, 7.15, 0.16);
      panel(out, 'pane', side, u - 0.035, u + 0.035, 7.15, 11, 0.035, palette.sash);
    }
  }
  panel(out, 'trim', side, 0, length, 6.19, 6.34, 0.035);
  if (lod > 0) ledge(out, side, 0, length, wallTop, roofSpring, 0.5);
  else {
    panel(out, 'trim', side, 0, length, wallTop, roofSpring, 0.5, palette.trim);
    const rim = [point(0, roofSpring, 0.5), point(length, roofSpring, 0.5)];
    face(out, 'trim', [...rim, point(length, roofSpring), point(0, roofSpring)], [0, 1, 0]);
  }
  if (garden || avenue) {
    const piers = garden ? gardenPilasterCenters(windows) : [12.63, 17.37, 22.27, 27.05];
    for (const u of piers) {
      if (garden) {
        gardenPilaster(out, side, u, lod);
      } else if (lod === 1) {
        const [x, , z] = point(u, 0, 0.13);
        B(out, 'trim', x, 0.07, z, 0.59, 11.86, 0.59, palette.trim);
        B(out, 'trim', x, 11.93, z, 0.83, 0.44, 0.83, palette.trim);
      } else panel(out, 'trim', side, u - 0.28, u + 0.28, 0.07, 12.37, 0.045);
    }
    if (avenue) pediment(out, side, 11.75, 27.95, roofSpring - 0.05, 3.15, lod);
  }
}

const porticoCenter = [-23.92, -2.66];
function doorPlace(side) {
  const [ax, , az] = side.point(0, 0);
  const [bx, , bz] = side.point(1, 0);
  return (porticoCenter[0] - ax) * (bx - ax) + (porticoCenter[1] - az) * (bz - az);
}

function decorateElevation(out, side, definition, lod) {
  const { length, point } = side;
  const { lower: count = 0, character } = definition;
  const garden = character === 'garden',
    avenue = character === 'avenue',
    entrance = character === 'portico';
  const baseline = principalThreshold - 0.25;
  const streetBays = avenue
    ? [
        ...bays(side, 3, 1.55, 0.5, 11.4).map((b) => ({ ...b, shuttered: true })),
        ...bays(side, 3, 2.35, 12.6, 14.5).map((b) => ({ ...b, arched: true })),
        ...bays(side, 3, 1.55, 28, length - 28.5).map((b) => ({ ...b, shuttered: true })),
      ]
    : bays(
        side,
        count,
        garden ? 2.95 : entrance ? 2.55 : Math.min(1.8, (length / (count + 1)) * 0.66),
      ).map((b) => ({
        ...b,
        // The door stands in the axis of the portico, not in the middle of its wall.
        u: entrance ? doorPlace(side) : b.u,
        shuttered: garden || character === 'portico-flank',
      }));
  if (lod < 2) {
    distantElevation(out, side, definition, lod, streetBays);
    return;
  }
  const lower = streetBays.map((b) => ({
    ...b,
    sill: garden || entrance ? principalThreshold : 0.85,
    head: entrance ? 5.15 : 5.73,
  }));
  const upper = streetBays.map((b) => ({
    ...b,
    arched: false,
    shuttered: b.shuttered || entrance,
    w: b.w * 0.88,
    sill: 7.15,
    head: 11.0,
  }));
  const basement = entrance
    ? []
    : streetBays
        .filter((_, i) => i % (avenue || garden ? 1 : 2) === 0)
        .map((b) => ({
          ...b,
          arched: false,
          shuttered: false,
          w: Math.min(b.w, 1.1),
          sill: -2.74,
          head: -1.72,
        }));
  windowBand(out, side, basement, foundationBottom, baseline, lod, false, true);
  windowBand(out, side, lower, baseline, 6.43, lod, garden || entrance);
  windowBand(out, side, upper, 6.43, wallTop, lod);
  for (const [a, b, depth, tone] of [
    [-1.31, -1.16, 0.13, palette.accent],
    [-0.13, 0.05, 0.2, palette.trim],
    [6.15, 6.34, 0.13, palette.trim],
    [11.91, 12.05, 0.17, palette.accent],
    [12.48, 12.75, 0.38, palette.trim],
    [12.75, 13.0, 0.55, palette.trim],
    [13.0, roofSpring, 0.4, palette.trim],
  ]) {
    ledge(out, side, 0, length, a, b, depth, tone);
  }
  if (garden || avenue) {
    const giant = garden ? gardenPilasterCenters(streetBays) : [12.63, 17.37, 22.27, 27.05];
    for (const u of giant) {
      if (garden) {
        gardenPilaster(out, side, u, lod);
      } else {
        const [x, , z] = point(u, 0, 0.13);
        column(out, x, z, baseline, 12.37, 0.42, lod, 'giant');
      }
    }
    if (avenue) pediment(out, side, 11.75, 27.95, roofSpring - 0.05, 3.15, lod);
  }
  if (lod === 3) {
    for (let u = 0.37; u < length - 0.25; u += 0.64) {
      ledge(out, side, u - 0.09, u + 0.09, 12.36, 12.52, 0.32, palette.accent);
    }
  }
}

function gardenPilasterCenters(windows) {
  return windows.slice(1).map((bay, index) => (bay.u + windows[index].u) / 2);
}

function gardenPilaster(out, side, u, lod) {
  if (lod === 0) {
    panel(out, 'trim', side, u - 0.4, u + 0.4, 0.07, 12.37, 0.055);
    return;
  }
  for (const [width, bottom, top, depth] of [
    [1.04, 0.07, 0.52, 0.32],
    [0.78, 0.52, 11.67, 0.23],
    [1.03, 11.67, 12.35, 0.32],
  ]) {
    ledge(out, side, u - width / 2, u + width / 2, bottom, top, depth);
  }
  if (lod === 3) {
    for (const offset of [-0.27, -0.135, 0, 0.135, 0.27]) {
      panel(
        out,
        'trim',
        side,
        u + offset - 0.017,
        u + offset + 0.017,
        0.56,
        11.58,
        0.233,
        palette.accent,
      );
    }
  }
}

function pediment(out, side, left, right, base, rise, lod) {
  const { point, normal } = side;
  const middle = (left + right) / 2;
  const a = point(left, base, 0.55),
    b = point(right, base, 0.55),
    crown = point(middle, base + rise, 0.55);
  face(out, 'trim', [a, b, crown], normal, palette.wall);
  face(
    out,
    'roof',
    [a, crown, point(middle, base + rise, -1.6), point(left, base, -1.6)],
    [0, 1, 0],
  );
  face(
    out,
    'roof',
    [crown, b, point(right, base, -1.6), point(middle, base + rise, -1.6)],
    [0, 1, 0],
  );
  face(
    out,
    'trim',
    [point(left, base, -1.6), point(right, base, -1.6), point(middle, base + rise, -1.6)],
    normal.map((n) => -n),
    palette.wall,
  );
  ledge(out, side, left - 0.28, right + 0.28, base - 0.17, base + 0.1, 0.72);
  beam(out, 'trim', a, crown, 0.2, 0.34, palette.trim);
  beam(out, 'trim', crown, b, 0.2, 0.34, palette.trim);
  if (lod >= 2) {
    ledge(
      out,
      side,
      middle - 0.45,
      middle + 0.45,
      base + 0.55,
      base + 1.1,
      0.68,
      palette.accent,
      0.54,
    );
    for (const sign of [-1, 1]) {
      const start = point(middle + sign * 0.44, base + 0.7, 0.61);
      const end = point(middle + sign * 2.64, base + 0.35, 0.61);
      beam(out, 'trim', start, end, 0.2, 0.14, palette.accent);
    }
  }
}

function atY([x, z], y) {
  return [x, y, z];
}

function balusters(out, side, left, right, base, lod) {
  const { point } = side;
  ledge(out, side, left, right, base, base + 0.16, 0.15, palette.trim, -0.15);
  ledge(out, side, left, right, base + 0.76, base + 0.94, 0.15, palette.trim, -0.15);
  const count = Math.max(1, Math.round((right - left) / (lod === 1 ? 1.45 : 0.58)));
  for (const { u } of bays(side, count, 0, left, right - left)) {
    const [x, , z] = point(u, base);
    B(out, 'trim', x, base + 0.15, z, 0.15, 0.62, 0.15, palette.trim);
  }
}

/** A closed block on an outer wall: along the wall, up, and from depth `front` back to `back`. */
function wallBlock(out, side, left, right, bottom, top, front, back, color = palette.wall) {
  ledge(out, side, left, right, bottom, top, front, color, back);
  const { point, normal } = side;
  face(
    out,
    'trim',
    [
      point(left, bottom, back),
      point(right, bottom, back),
      point(right, top, back),
      point(left, top, back),
    ],
    normal.map((n) => -n),
    color,
  );
}

/** The stone parapet on the cornice: solid at the ends and piers, balusters in the fields between. */
function parapet(out, side, character, lod) {
  const { length } = side;
  const top = roofSpring + parapetHeight;
  const fields =
    character === 'avenue'
      ? [
          [2.1, 5.7],
          [6.5, 9.4],
          [30.9, 34.4],
          [35.2, 38.6],
        ]
      : length < 3.4
        ? []
        : (() => {
            const count = Math.max(1, Math.floor((length - 1.2) / 4.6));
            const pitch = (length - 1.2) / count;
            return Array.from({ length: count }, (_, i) => [
              0.6 + pitch * i + 0.42,
              0.6 + pitch * (i + 1) - 0.42,
            ]);
          })();
  if (lod === 0) {
    panel(out, 'trim', side, 0, length, roofSpring - 0.02, top, 0.05, palette.wall);
    return;
  }
  if (lod === 1) {
    wallBlock(out, side, 0, length, roofSpring - 0.02, top, 0.05, -0.33);
    return;
  }
  wallBlock(out, side, 0, length, roofSpring - 0.02, roofSpring + 0.42, 0.06, -0.34);
  wallBlock(out, side, 0, length, top - 0.2, top, 0.1, -0.38, palette.trim);
  let cursor = 0;
  for (const [a, b] of [...fields, [length, length]]) {
    if (a - cursor > 0.02)
      wallBlock(out, side, cursor, a, roofSpring + 0.42, top - 0.2, 0.05, -0.33);
    cursor = b;
    const count = Math.round((b - a) / 0.34);
    for (const { u } of bays(side, count, 0, a, b - a)) baluster(out, side, u, lod);
  }
}

function baluster(out, side, u, lod) {
  const low = roofSpring + 0.42;
  const height = parapetHeight - 0.62;
  const [x, , z] = side.point(u, 0, -0.14);
  const sides = lod === 3 ? 6 : 4;
  const profile = lod === 3 ? [[0, 0.075], [0.32, 0.125], [0.78, 0.055], [1, 0.085]] : [[0, 0.11], [1, 0.07]];
  const at = (k, [h, radius]) => {
    const t = ((k + 0.5) * 2 * Math.PI) / sides;
    return [x + radius * Math.cos(t), low + h * height, z + radius * Math.sin(t)];
  };
  for (let j = 1; j < profile.length; j++)
    for (let k = 0; k < sides; k++) {
      const mid = ((k + 1) * 2 * Math.PI) / sides;
      face(
        out,
        'trim',
        [at(k, profile[j - 1]), at(k + 1, profile[j - 1]), at(k + 1, profile[j]), at(k, profile[j])],
        [Math.cos(mid), 0, Math.sin(mid)],
        palette.trim,
      );
    }
}

/** A stone figure as a stack of rounded rings; `lean` moves the upper body along the wall. */
function figure(out, side, u, base, height, lean, lod) {
  const sides = lod === 3 ? 9 : 6;
  const stack = [
    [0, 0.25, 0],
    [0.28, 0.26, 0.05],
    [0.42, 0.2, 0.3],
    [0.58, 0.15, 0.55],
    [0.74, 0.18, 0.85],
    [0.82, 0.07, 1],
    [0.87, 0.085, 1.05],
    [0.95, 0.085, 1.05],
    [1, 0.04, 1.05],
  ];
  const at = (k, [h, radius, shift]) => {
    const t = (k * 2 * Math.PI) / sides;
    const [x, , z] = side.point(u + lean * shift, 0, -0.12);
    return [x + radius * height * Math.cos(t), base + h * height, z + radius * height * 0.8 * Math.sin(t)];
  };
  for (let j = 1; j < stack.length; j++)
    for (let k = 0; k < sides; k++) {
      const mid = ((k + 0.5) * 2 * Math.PI) / sides;
      face(
        out,
        'trim',
        [at(k, stack[j - 1]), at(k + 1, stack[j - 1]), at(k + 1, stack[j]), at(k, stack[j])],
        [Math.cos(mid), 0, Math.sin(mid)],
        palette.trim,
      );
    }
}

/** An arm of a figure, bent at the elbow; places are along the wall and up from the figure's foot. */
function arm(out, side, places) {
  const at = ([u, y, d]) => side.point(u, y, d);
  for (let i = 1; i < places.length; i++)
    beam(out, 'trim', at(places[i - 1]), at(places[i]), 0.17, 0.17, palette.trim);
}

/** A group of figures on a broad plinth, one on each side of the pediment. */
function figureGroup(out, side, u, lod) {
  const plinth = roofSpring + parapetHeight + 0.12;
  if (lod === 0) {
    wallBlock(out, side, u - 1, u + 1, roofSpring - 0.02, plinth + 1.7, 0.2, -0.5, palette.trim);
    return;
  }
  wallBlock(out, side, u - 1.45, u + 1.45, roofSpring - 0.02, plinth, 0.3, -0.75, palette.trim);
  if (lod < 2) {
    wallBlock(out, side, u - 0.95, u + 0.95, plinth, plinth + 1.25, 0.12, -0.45, palette.trim);
    wallBlock(out, side, u - 0.32, u + 0.32, plinth + 1.25, plinth + 2.2, 0.02, -0.35, palette.trim);
    return;
  }
  wallBlock(out, side, u - 1.1, u + 1.1, plinth, plinth + 0.35, 0.22, -0.62, palette.trim);
  figure(out, side, u - 0.05, plinth + 0.3, 2.05, 0.2, lod);
  figure(out, side, u - 0.8, plinth + 0.3, 1.5, -0.12, lod);
  figure(out, side, u + 0.82, plinth + 0.3, 1.25, 0.1, lod);
  const y = plinth + 0.3;
  arm(out, side, [[u + 0.34, y + 1.52, -0.1], [u + 0.72, y + 1.62, 0], [u + 0.8, y + 2.05, 0]]);
  arm(out, side, [[u - 0.16, y + 1.52, -0.05], [u - 0.42, y + 1.15, 0.16], [u - 0.62, y + 0.98, 0.18]]);
  arm(out, side, [[u - 1.12, y + 1.05, -0.05], [u - 1.22, y + 0.72, 0.16], [u - 0.9, y + 0.6, 0.24]]);
  arm(out, side, [[u + 1.05, y + 0.92, -0.05], [u + 1.18, y + 0.6, 0.12], [u + 0.95, y + 0.45, 0.2]]);
}

/** One round-headed dormer in the slope of the roof behind the parapet. */
function dormer(out, side, u, lod) {
  const radius = 0.82,
    rise = 0.78,
    base = roofSpring + 1.5,
    front = -0.95,
    rear = -2.1;
  const { point, normal } = side;
  const segments = lod === 1 ? 4 : 8;
  const section = (t, d, inner = 0) =>
    point(u + (radius - inner) * Math.cos(t), base + (rise - inner) * Math.sin(t), d);
  wallBlock(out, side, u - radius, u + radius, roofSpring + 0.3, base, front, rear, palette.roof);
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * i) / segments,
      b = (Math.PI * (i + 1)) / segments;
    const across = Math.cos((a + b) / 2);
    face(
      out,
      'roof',
      [section(a, front), section(b, front), section(b, rear), section(a, rear)],
      [normal[2] * across, 1, -normal[0] * across],
      palette.roof,
    );
    face(
      out,
      'trim',
      [section(a, front), section(b, front), section(b, front, 0.13), section(a, front, 0.13)],
      normal,
      palette.accent,
    );
    face(
      out,
      'pane',
      [point(u, base, front - 0.02), section(a, front - 0.02, 0.13), section(b, front - 0.02, 0.13)],
      normal,
      palette.shadow,
    );
  }
}

/** The four-sided dome over the corner block behind the portico, with its small platform and urn. */
function cornerDome(out, lod) {
  const { center, half, base, top } = plan.cornerDome;
  const profile =
    lod === 0
      ? [
          [0, 1],
          [0.55, 0.86],
          [1, 0.34],
        ]
      : [
          [0, 1],
          [0.25, 0.97],
          [0.48, 0.88],
          [0.7, 0.73],
          [0.87, 0.54],
          [1, 0.34],
        ];
  const per = lod < 2 ? 2 : 4;
  const ring = ([h, scale]) => {
    const points = [];
    for (let k = 0; k < per * 4; k++) {
      const t = (k * 2 * Math.PI) / (per * 4) + Math.PI / 4;
      const round = (v) => Math.sign(v) * Math.abs(v) ** 0.32;
      const c = Math.cos(t),
        s = Math.sin(t);
      points.push([
        center[0] + half[0] * scale * round(c),
        base + (top - base) * h,
        center[1] + half[1] * scale * round(s),
      ]);
    }
    return points;
  };
  const rings = profile.map(ring);
  for (let j = 1; j < rings.length; j++)
    for (let k = 0; k < per * 4; k++) {
      const n = (k + 1) % (per * 4);
      const mid = [0, 2].map((i) => (rings[j][k][i] + rings[j][n][i]) / 2);
      face(
        out,
        'roof',
        [rings[j - 1][k], rings[j - 1][n], rings[j][n], rings[j][k]],
        [mid[0] - center[0], 0.5, mid[1] - center[1]],
        palette.lead,
      );
    }
  face(out, 'roof', rings.at(-1), [0, 1, 0], palette.lead);
  const [w, d] = half.map((v) => v * 0.8);
  B(out, 'trim', center[0], top - 0.1, center[1], w, 0.34, d, palette.trim);
  if (lod < 1) return;
  B(out, 'trim', center[0], top + 0.24, center[1], 0.6, 0.4, 0.6, palette.trim);
  B(out, 'trim', center[0], top + 0.64, center[1], 0.34, 0.75, 0.34, palette.trim);
}

function mainRoof(out, lod) {
  const eaves = elevations.map(({ start }) => outline[start]);
  const roofEdges = eaves.map((a, i) => edge(a, eaves[(i + 1) % eaves.length]));
  // Intersect adjacent inset edges so the slope closes around the re-entrant corners.
  const inset = (distance) =>
    eaves.map(([x, z], i) => {
      const prev = (i + eaves.length - 1) % eaves.length;
      const [a, , b] = roofEdges[prev].normal;
      const [c, , d] = roofEdges[i].normal;
      const det = a * d - b * c;
      return [x + (distance * (b - d)) / det, z + (distance * (c - a)) / det];
    });
  // A stone gutter lies behind the parapet; the dark roof rises steeply from its inner edge.
  const outer = inset(0.2),
    foot = inset(0.75),
    crown = inset(1.75);
  for (let i = 0; i < eaves.length; i++) {
    const j = (i + 1) % eaves.length;
    if (lod > 0) face(
      out,
      'trim',
      [
        atY(outer[i], roofSpring + 0.02),
        atY(outer[j], roofSpring + 0.02),
        atY(foot[j], roofSpring + 0.02),
        atY(foot[i], roofSpring + 0.02),
      ],
      [0, 1, 0],
      palette.base,
    );
    face(
      out,
      'roof',
      [
        atY(foot[i], roofSpring + 0.02),
        atY(foot[j], roofSpring + 0.02),
        atY(crown[j], roofTop),
        atY(crown[i], roofTop),
      ],
      [roofEdges[i].normal[0], 0.4, roofEdges[i].normal[2]],
    );
  }
  solid(out, 'roof', crown, roofTop - 0.12, roofTop, palette.roof, lod === 0);
  for (const [i, side] of roofEdges.entries()) {
    const { character } = elevations[i];
    parapet(out, side, character, lod);
    if (character !== 'avenue') continue;
    for (const u of [10.45, 29.25]) figureGroup(out, side, u, lod);
    if (lod > 0) for (const u of [4.0, 7.9, 32.6, 36.9]) dormer(out, side, u, lod);
  }
  if (lod > 0) dormer(out, roofEdges.at(-3), roofEdges.at(-3).length / 2, lod);
  cornerDome(out, lod);
  for (const [x, z, w, h, d] of [
    [14.2, -3.4, 2.7, 1.9, 1.6],
    [20.1, 2.7, 1.38, 1.3, 1.1],
  ]) {
    B(out, 'wall', x, roofTop - 0.3, z, w, h, d, palette.wall);
    if (lod >= 1) B(out, 'trim', x, roofTop + h - 0.45, z, w + 0.22, 0.16, d + 0.22, palette.trim);
  }
}

function porch(out, lod) {
  const projection = outline.slice(8, 21);
  const [near, far] = [outline[blockCorner], outline[21]];
  const ring = [near, ...projection, far];
  solid(out, 'wall', ring, -3.96, 0.07, palette.base);
  solid(out, 'trim', ring, 0.07, principalThreshold, palette.trim);
  const [x, z] = porticoCenter;
  const crown = ring.map(([u, v]) => [x + (u - x) * 1.04, z + (v - z) * 1.04]);
  if (lod === 0) solid(out, 'trim', crown, 6.36, 7.15, palette.trim);
  else {
    solid(out, 'trim', ring, 6.36, 6.6, palette.accent);
    solid(out, 'trim', crown, 6.6, 6.94, palette.trim);
    solid(out, 'trim', ring, 6.94, 7.15, palette.trim);
  }

  const supports = [9, 12, 15, 18, 20].map((i) => {
    const [u, v] = outline[i];
    return [x + (u - x) * 0.92, z + (v - z) * 0.92];
  });
  for (let i = 0; i < supports.length; i++) {
    const [u, v] = supports[i];
    const tangent = edge(
      supports[Math.max(0, i - 1)],
      supports[Math.min(supports.length - 1, i + 1)],
    );
    if (lod === 0) {
      B(out, 'trim', u, principalThreshold, v, 0.63, 5.34 - principalThreshold, 0.63, palette.trim);
    } else {
      const [x0, , z0] = tangent.point(0, 0);
      for (const offset of [-0.29, 0.29]) {
        const [dx, , dz] = tangent.point(offset, 0);
        if (lod === 1) {
          B(
            out,
            'trim',
            u + dx - x0,
            principalThreshold,
            v + dz - z0,
            0.41,
            5.34 - principalThreshold,
            0.41,
            palette.trim,
          );
        } else column(out, u + dx - x0, v + dz - z0, principalThreshold, 5.34, 0.26, lod, 'tuscan');
      }
    }
  }
  for (let i = 1; i < supports.length; i++) {
    const side = edge(supports[i - 1], supports[i]);
    const { point, length, normal } = side;
    const half = length / 2,
      radius = half - 0.43,
      shoulder = 4.67,
      rise = 1.43;
    const segments = [4, 6, 10, 10][lod];
    const arc = (t, d, band = 0) =>
      point(half - (radius + band) * Math.cos(t), shoulder + (rise + band) * Math.sin(t), d);
    for (let j = 0; j < segments; j++) {
      const a = (j * Math.PI) / segments,
        b = ((j + 1) * Math.PI) / segments;
      face(
        out,
        'trim',
        [arc(a, 0.22), arc(b, 0.22), arc(b, 0.22, 0.25), arc(a, 0.22, 0.25)],
        normal,
      );
      if (lod > 0)
        face(
          out,
          'trim',
          [arc(a, -0.22), arc(b, -0.22), arc(b, -0.22, 0.25), arc(a, -0.22, 0.25)],
          normal.map((n) => -n),
        );
      if (lod > 0)
        face(out, 'trim', [arc(a, 0.22), arc(b, 0.22), arc(b, -0.22), arc(a, -0.22)], [0, -1, 0]);
      const start = arc(a, 0.22, 0.25),
        end = arc(b, 0.22, 0.25);
      face(
        out,
        'trim',
        [start, end, [end[0], 6.4, end[2]], [start[0], 6.4, start[2]]],
        normal,
        palette.wall,
      );
    }
  }
  const ironTop = 7.93;
  for (let i = 1; i < projection.length; i++) {
    const a = projection[i - 1],
      b = projection[i];
    if (lod === 0) {
      const side = edge(a, b);
      panel(out, 'iron', side, 0, side.length, ironTop - 0.09, ironTop, 0);
    } else beam(out, 'iron', atY(a, ironTop), atY(b, ironTop), 0.065, 0.07, palette.iron);
    if (lod > 0) beam(out, 'iron', atY(a, 7.27), atY(b, 7.27), 0.04, 0.045, palette.iron);
    const side = edge(a, b);
    const count = lod >= 2 ? Math.max(2, Math.round(side.length / 0.22)) : lod === 1 ? 1 : 0;
    for (const { u } of bays(side, count, 0)) {
      const [px, , pz] = side.point(u, 0);
      B(out, 'iron', px, 7.24, pz, 0.037, 0.69, 0.037, palette.iron);
    }
  }
  // One round niche between the portico and the corner toward the avenue.
  const doorFace = edge(near, outline[22]);
  for (const offset of [doorFace.length - 1.55]) {
    if (lod === 0) continue;
    const segments = lod === 3 ? 12 : 8;
    for (let j = 0; j < segments; j++) {
      const a = (j * 2 * Math.PI) / segments,
        b = ((j + 1) * 2 * Math.PI) / segments;
      const p = (theta, r) =>
        doorFace.point(offset + r * Math.cos(theta), 9.3 + r * Math.sin(theta), 0.12);
      face(out, 'trim', [p(a, 0.62), p(b, 0.62), p(b, 0.84), p(a, 0.84)], doorFace.normal);
    }
  }
}

function gardenTerrace(out, side, lod) {
  const { length, point } = side;
  const mid = length / 2;
  const halfWidth = length / 2 - 0.52;
  const floor = principalThreshold;
  const lower = -2.18;
  const stairDepth = 3.1;
  const centerHalfWidth = 2.03;
  const run = 4.64;
  const planPoint = (u, depth) => {
    const [x, , z] = point(u, 0, depth);
    return [x, z];
  };
  const stone = (left, right, near, far, bottom, top, slot = 'trim', color = palette[slot]) => {
    const ring = [
      planPoint(left, near),
      planPoint(right, near),
      planPoint(right, far),
      planPoint(left, far),
    ];
    solid(out, slot, ring, bottom, top, color);
  };
  stone(
    mid - halfWidth,
    mid + halfWidth,
    -0.06,
    3.08,
    foundationBottom + 0.02,
    lod === 0 ? lower + 0.14 : lower,
    'wall',
    palette.base,
  );
  if (lod > 0) stone(mid - halfWidth, mid + halfWidth, -0.06, 3.12, lower, lower + 0.14);
  stone(mid - halfWidth, mid + halfWidth, -0.06, 1.27, lower + 0.14, floor - 0.12, 'wall');
  stone(mid - halfWidth, mid + halfWidth, -0.06, 1.29, floor - 0.12, floor);
  if (lod > 0) {
    stone(mid - 2.06, mid + 2.06, 3.09, 3.47, lower - 0.16, lower + 0.03);
    stone(mid - 2.14, mid + 2.14, 3.09, 3.81, lower - 0.32, lower - 0.13);
    const windowFace = {
      point: (u, y, d = 0) => point(u, y, 1.27 + d),
      normal: side.normal,
    };
    panel(
      out,
      'trim',
      windowFace,
      mid - 0.78,
      mid + 0.78,
      lower + 0.2,
      lower + 0.92,
      0.025,
      palette.accent,
    );
    for (const [left, right] of [
      [mid - 0.69, mid - 0.055],
      [mid + 0.055, mid + 0.69],
    ]) {
      panel(
        out,
        'pane',
        windowFace,
        left,
        right,
        lower + 0.27,
        lower + 0.83,
        0.028,
        palette.shadow,
      );
    }
  }
  const stairCount = [3, 8, 12, 12][lod];
  const upperEnds = [];
  for (const sign of [-1, 1]) {
    const start = mid + sign * centerHalfWidth;
    const end = start + sign * run;
    const outer = mid + sign * halfWidth;
    const [wingStart, wingEnd] = [Math.min(end, outer), Math.max(end, outer)];
    upperEnds.push(end);
    stone(
      wingStart,
      wingEnd,
      1.21,
      stairDepth,
      lower + 0.13,
      lod === 0 ? floor : floor - 0.12,
      'wall',
    );
    if (lod > 0) stone(wingStart, wingEnd, 1.21, stairDepth + 0.025, floor - 0.12, floor);
    for (let j = 0; j < stairCount; j++) {
      const a = start + (sign * run * j) / stairCount;
      const b = start + (sign * run * (j + 1)) / stairCount;
      const height = lower + 0.14 + ((floor - lower - 0.14) * (j + 1)) / stairCount;
      stone(Math.min(a, b), Math.max(a, b), 1.21, stairDepth, lower + 0.13, height);
    }
    const [a, b] = [point(start, lower + 0.81, stairDepth), point(end, floor + 0.72, stairDepth)];
    beam(out, 'trim', a, b, 0.16, 0.23, palette.trim);
    const posts = lod === 0 ? 0 : lod === 1 ? 4 : 7;
    for (let j = 1; j <= posts; j++) {
      const fraction = j / (posts + 1);
      const u = start + sign * run * fraction;
      const y = lower + 0.14 + (floor - lower - 0.14) * fraction;
      stone(u - 0.063, u + 0.063, stairDepth - 0.087, stairDepth + 0.087, y, y + 0.64);
    }
    if (lod > 0) {
      const wing = edge(planPoint(wingStart, stairDepth), planPoint(wingEnd, stairDepth));
      balusters(out, wing, 0.15, wing.length - 0.15, floor, lod);
    }
  }
  if (lod > 0) {
    const central = edge(planPoint(upperEnds[0], 1.24), planPoint(upperEnds[1], 1.24));
    balusters(out, central, 0.16, central.length - 0.16, floor, lod);
  }
}

function buildPalace(out, _frame, lod = 3) {
  for (const definition of elevations) {
    decorateElevation(
      out,
      edge(outline[definition.start], outline[definition.end]),
      definition,
      lod,
    );
  }
  mainRoof(out, lod);
  porch(out, lod);
  gardenTerrace(out, edge(outline[0], outline[1]), lod);
}
export const palaceSkyline = (out, frame) => buildPalace(out, frame, 0);
export const palaceDistrict = (out, frame) => buildPalace(out, frame, 1);
export const palaceStreet = (out, frame) => buildPalace(out, frame, 2);
export const palaceCloseup = (out, frame) => buildPalace(out, frame, 3);

const camera = [-47, 27, 43],
  lookAt = [0, 5.8, -1];
const recipe = 'palace-model.mjs';
export const palaceModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  surfaces,
  build: buildPalace,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The French neoclassical Palacio Errázuriz Alvear in Buenos Aires: pale limestone fronts under a stone balustrade that stands on the cornice, a low dark roof with round dormers behind it, an avenue pediment between two groups of figures, arched garden doors, and an open round entrance portico below a corner dome.',
  camera,
  lookAt,
  mediumFiContext: {
    scale: 1.35,
    groundY: -4.4,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stone_limestone',
    'stone_limestone_weathered',
    'slate',
    'metal_painted',
  ],
  qaCameras: [
    { name: 'avenue-pediment-and-palace', position: [-28, 18, 50], lookAt: [0, 6.1, 3] },
    { name: 'garden-order-and-stairs', position: [56, 6.4, -5.4], lookAt: [26, 4.9, -2.8] },
    { name: 'plain-rear-service-flank', position: [8, 10, -44], lookAt: [4.5, 5.4, -14] },
    { name: 'open-circular-portico', position: [-45, 6.9, -8], lookAt: [-23.9, 4.7, -2.7] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-palace-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'palaceSkyline',
    errorMeters: 0.41,
    surfaces,
    authoredLevels: {
      district: { export: 'palaceDistrict', errorMeters: 0.2, surfaces },
      street: { export: 'palaceStreet', errorMeters: 0.09, surfaces },
      closeup: { export: 'palaceCloseup', errorMeters: 0.027, surfaces },
    },
  },
  limitations: [
    ...plan.limitations,
    'The garden elevation is placed on the northwest end facing the mapped formal garden. The open terrain establishes the portico datum, while the exact garden path elevation remains pending. The current placement is an undated preview of the documented exterior.',
  ],
  sourceLicense:
    'Original deterministic geometry under the repository license. The cited Qualla photograph originals are public domain by their authors. OpenStreetMap contributors supply the mapped perimeter under ODbL.',
};
