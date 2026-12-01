/** Original center Strip exteriors in meter-scale, street-facing local frames. */
import { beam, beamPath, loft, sphere } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad, tube } from './structure-mesh.mjs';

const west = -Math.PI / 2;
const cream = '#e0cfb1';
const limestone = '#e6d7bb';
const slate = '#576a80';
const glazing = '#547186';
const nickel = '#a2a8aa';
const iron = '#8d674c';
const wheelWhite = '#e4e2d8';

function hippedRoof(out, x, z, width, depth, base, height, hex = slate) {
  const ring = (y, w, d) => [
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
  ];
  loft(
    out,
    'roof',
    [
      ring(base, width, depth),
      ring(base + height * 0.75, width * 0.86, depth * 0.64),
      ring(base + height, width * 0.65, depth * 0.45),
    ],
    color(hex),
  );
}

/** One glazed surface with continuous piers and floor strips, in front of a wall volume. */
function glazedBays(out, x, z, width, bottom, top, bays, floors, glass, frame, turn = 0) {
  const [c, a] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][turn];
  const point = ([u, y, depth]) => [u * c + depth * a, y, depth * c - u * a];
  const panel = (slot, westX, eastX, low, high, depth, tint) =>
    quad(
      out,
      slot,
      [
        [westX, low, depth],
        [eastX, low, depth],
        [eastX, high, depth],
        [westX, high, depth],
      ].map(point),
      [a, 0, c],
      tint,
    );
  const start = x - width / 2;
  const end = x + width / 2;
  const frameTint = color(frame);
  panel('glass', start, end, bottom, top, z, color(glass));
  if (!floors) return;
  for (let i = 1; i < floors; i++) {
    const y = bottom + ((top - bottom) * i) / floors;
    panel('trim', start, end, y - 0.24, y + 0.24, z + 0.035, frameTint);
  }
  const halfPier = Math.min(0.42, width / bays / 5);
  for (let i = 1; i < bays; i++) {
    const px = start + (width * i) / bays;
    panel('trim', px - halfPier, px + halfPier, bottom, top, z + 0.075, frameTint);
  }
}

function longGuestroomSides(out, x, z, width, depth, bottom, top, floors, glass, frame) {
  if (width >= depth) {
    glazedBays(
      out,
      -x,
      -z + depth / 2 + 0.08,
      width - 6,
      bottom,
      top,
      Math.round(width / 4.3),
      floors,
      glass,
      frame,
      2,
    );
    return;
  }
  for (const side of [-1, 1]) {
    glazedBays(
      out,
      -side * z,
      side * x + width / 2 + 0.08,
      depth - 6,
      bottom,
      top,
      Math.round(depth / 4.3),
      floors,
      glass,
      frame,
      side > 0 ? 1 : 3,
    );
  }
}

function eiffelTower(out, detail) {
  const tint = color(iron);
  const levels = [
    [1.2, 31],
    [15, 25.5],
    [31, 19.5],
    [59, 11.7],
    [87, 7.7],
    [115, 4.8],
    [137, 3.6],
    [145, 3.4],
  ];
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const node = ([y, r], [x, z]) => [x * r, y, z * r];
  const legs = detail ? levels : [levels[0], levels[1], levels[2], levels[4], levels[6], levels[7]];
  for (const corner of corners) {
    const [x, , z] = node(levels[0], corner);
    block(out, x, z, 4.7, 4.7, 0, 1.4, '#b2a28c', { slot: 'foundation' });
    beamPath(
      out,
      'trim',
      legs.map((level) => node(level, corner)),
      detail ? 1.8 : 2.4,
      detail ? 1.8 : 2.4,
      tint,
    );
  }

  const spans = detail ? levels.slice(2) : [levels[2], levels[4], levels[7]];
  for (let side = 0; side < corners.length; side++) {
    const a = corners[side];
    const b = corners[(side + 1) % corners.length];
    const ribStations = detail ? 8 : 4;
    const rib = Array.from({ length: ribStations + 1 }, (_, i) => {
      const t = i / ribStations;
      const inset = 1 - 0.24 * Math.sin(t * Math.PI);
      return [
        24.6 * (a[0] + (b[0] - a[0]) * t) * inset,
        13 + 15.4 * Math.sin(t * Math.PI),
        24.6 * (a[1] + (b[1] - a[1]) * t) * inset,
      ];
    });
    beamPath(out, 'trim', rib, detail ? 1.25 : 1.9, detail ? 1.25 : 1.9, tint);
    for (let i = 1; i < spans.length; i++) {
      const lo = spans[i - 1];
      const hi = spans[i];
      const thickness = detail ? 0.68 : 1.25;
      beam(out, 'trim', node(lo, a), node(hi, b), thickness, thickness, tint);
      if (detail) {
        beam(out, 'trim', node(lo, b), node(hi, a), thickness, thickness, tint);
        beam(out, 'trim', node(hi, a), node(hi, b), 0.75, 0.75, tint);
      }
    }
  }

  for (const [y, span, depth] of [
    [30, 45, 4.2],
    [58, 27, 3.3],
    [143, 9.6, 5],
  ]) {
    block(out, 0, 0, span, span, y, y + depth, iron, { slot: 'trim' });
    if (detail) {
      block(out, 0, 0, span + 0.8, span + 0.8, y + depth - 0.5, y + depth + 0.15, '#b1916d', {
        slot: 'trim',
      });
    }
  }
  ringTower(
    out,
    0,
    0,
    [
      [148, 3.6, 3.6],
      [152, 2.45, 2.45, 'trim', iron],
      [160, 1.15, 1.15, 'trim', iron],
      [165, 0.42, 0.42, 'trim', iron],
    ],
    detail ? 10 : 6,
  );
}

function triumphalArch(out, x, z, detail) {
  for (const side of [-1, 1]) {
    block(out, x + side * 10.1, z, 5.8, 14, 0, 23, limestone, { slot: 'stone' });
    block(out, x + side * 10.1, z, 6.5, 14.7, 0, 1.7, cream, { slot: 'stone' });
    if (detail) {
      block(out, x + side * 10.1, z + 7.18, 3.15, 0.42, 4.4, 13.4, cream, { slot: 'stone' });
    }
  }
  // Extrude the masonry ring in separate voussoir spans, leaving a true through opening.
  const cuts = detail ? 12 : 4;
  for (let i = 0; i < cuts; i++) {
    const angle = (j) => (Math.PI * j) / cuts;
    const inner = (j) => [x + Math.cos(angle(j)) * 7.4, 10.2 + Math.sin(angle(j)) * 7.4];
    const outer = (j) => [x + Math.cos(angle(j)) * 10.4, 10.2 + Math.sin(angle(j)) * 10.4];
    const face = [outer(i + 1), inner(i + 1), inner(i), outer(i)];
    const rings = [-7, 7].map((offset) => face.map(([px, y]) => [px, y, z + offset]));
    loft(out, 'stone', rings, color(limestone));
  }
  block(out, x, z, 27.2, 14.6, 20.3, 26.5, limestone, { slot: 'stone' });
  block(out, x, z, 28.5, 15.6, 26.5, 28.2, cream, { slot: 'stone' });
  block(out, x, z, 25.5, 13.4, 28.2, 31.2, limestone, { slot: 'stone' });
}

function paris(out, detail) {
  // The Bordeaux sits east of the Eiffel replica. The separate Versailles wing is north.
  pavilion(out, 20, -107, 157, 106, 0, 13, cream);
  pavilion(out, -44, -55, 65, 67, 0, 15, limestone);
  for (const [x, z, w, d, height] of [
    [23, -133, 105, 30, 112],
    [-22, -139, 30, 67, 107],
    [70, -138, 30, 59, 106],
  ]) {
    block(out, x, z, w, d, 0, height - 14, limestone, { slot: 'stone' });
    block(out, x, z, w + 1.1, d + 1.1, height - 15.4, height - 14, cream, { slot: 'stone' });
    hippedRoof(out, x, z, w + 1.1, d + 1.1, height - 14, 14);
    if (detail) {
      glazedBays(
        out,
        x,
        z + d / 2 + 0.08,
        w - 5,
        16,
        height - 17,
        Math.round(w / 4.6),
        25,
        '#65727f',
        limestone,
      );
      longGuestroomSides(out, x, z, w, d, 16, height - 17, 25, '#65727f', limestone);
      for (const part of [-0.29, 0, 0.29]) {
        const dormerX = x + part * w;
        block(out, dormerX, z + d * 0.31, 3.5, 3.2, height - 10.3, height - 6.5, limestone, {
          slot: 'stone',
        });
        hippedRoof(out, dormerX, z + d * 0.31, 4.2, 3.7, height - 6.5, 1.9);
      }
    }
  }
  block(out, -96, -126, 100, 30, 0, 96, '#d3c4b0');
  block(out, -96, -109.95, 97, 2.2, 15, 94, '#6d8295', { slot: 'glass' });
  block(out, -96, -126, 102, 32, 96, 100, '#696c74', { slot: 'roof' });
  if (detail) {
    glazedBays(out, -96, -108.82, 95, 17, 94, 23, 24, '#6d8295', '#c3b9ad');
    longGuestroomSides(out, -96, -126, 100, 30, 17, 94, 24, '#6d8295', '#c3b9ad');
    block(out, -53, -111, 15, 6.2, 9, 14, '#8794a1', { slot: 'glass' });
  }
  eiffelTower(out, detail);
  triumphalArch(out, 84, -44, detail);
}

function horseshoe(out, detail) {
  pavilion(out, 3, 18, 117, 112, 0, 14, '#c8b9a7');
  block(out, -3, -12, 127, 33, 0, 100, '#c6b7a2');
  for (const x of [-38, 32]) {
    block(out, x, 5.35, 57, 1.6, 14, 93, '#676d6f', { slot: 'glass' });
    if (detail) glazedBays(out, x, 6.18, 55.5, 16, 93, 13, 22, '#657072', '#bcb09e');
  }
  block(out, -3, 5.6, 10.5, 2.3, 11, 96, '#d8c8af');
  block(out, -3, -12, 131, 36, 97, 102, '#bfb099');
  block(out, -4, 76, 80, 23, 7.8, 10.1, '#8c7767', { slot: 'trim' });
  block(out, -4, 74.24, 71, 0.55, 2.8, 7.8, '#555f64', { slot: 'glass' });
  for (const x of [-33, -13, 7, 27]) {
    block(out, x, 84, 1.25, 1.25, 0, 8, '#b19b85', { slot: 'stone' });
  }
  if (detail) {
    for (const x of [-38, 32]) {
      glazedBays(out, -x, 28.6, 55.5, 16, 93, 13, 22, '#657072', '#bcb09e', 2);
    }
  }
}

function vanderpump(out, detail) {
  pavilion(out, 0, 0, 87, 66, 0, 10, '#4c4b49');
  block(out, 0, -6, 85, 57, 10, 37, '#595550', { chamfer: 4 });
  block(out, -10, -13, 45, 26, 37, 43, '#666260', { chamfer: 2 });
  block(out, 0, 21.9, 82, 1.2, 14, 35, '#474645');
  block(out, 0, -6, 88, 60.5, 35.2, 37.1, '#77736c', { chamfer: 4, slot: 'trim' });
  block(out, 6, 26.8, 70, 9.8, 4.8, 11, '#67787a', { chamfer: 2.4, slot: 'glass' });
  block(out, 6, 26.8, 70.6, 10.5, 10.7, 11.8, '#63594b', { chamfer: 2.4, slot: 'trim' });
  if (detail) {
    glazedBays(out, 0, 22.55, 80, 14.7, 34.2, 16, 7, '#535b5d', '#847568');
    longGuestroomSides(out, 0, -6, 85, 57, 14.7, 34.2, 7, '#535b5d', '#847568');
    for (let i = 0; i < 7; i++) {
      const y = 14 + i * 3.04;
      block(out, 0, 23.2, 82, 1.85, y, y + 0.34, '#756556', { slot: 'trim' });
    }
    block(out, 21, 9, 36, 19, 37.1, 39.1, '#716b63', { slot: 'roof' });
    block(out, 21, 9, 31, 13, 39.11, 39.4, '#647e7f', { slot: 'glass' });
  }
}

function flamingo(out, detail) {
  const rose = '#c18eaa';
  const blush = '#e0bfc0';
  const sageBlue = '#64747e';
  // A shallow U around the resort court, with staggered guest-room wings.
  pavilion(out, -11, -8, 98, 146, 0, 13.5, '#ccb9ac');
  for (const [x, z, w, d, h] of [
    [-54, -8, 28, 123, 82.9],
    [48, -14, 31, 115, 81.5],
    [-1, -69, 107, 27, 83],
    [-21, 31, 57, 27, 78.2],
  ]) {
    block(out, x, z, w, d, 0, h - 4.5, blush);
    block(out, x, z, w + 0.9, d + 0.9, h - 4.5, h, rose, { slot: 'trim' });
    block(out, x, z + d / 2 + 0.4, w - 5, 1, 14, h - 5, '#8b8292', { slot: 'glass' });
    if (detail) {
      longGuestroomSides(out, x, z, w, d, 15, h - 5, 23, sageBlue, '#c2a1a4');
      glazedBays(
        out,
        x,
        z + d / 2 + 0.93,
        w - 6,
        15,
        h - 5,
        Math.max(4, Math.round(w / 4)),
        23,
        sageBlue,
        '#c2a1a4',
      );
    }
  }
  for (const x of [-56, -10]) {
    block(out, x, 69.8, 1.6, 1.6, 0, 5, '#aa8f8d', { slot: 'stone' });
  }
  curvedSlab(out, {
    x: -32,
    z: 64,
    width: 63,
    depth: 14,
    bow: 4,
    bottom: 4.8,
    top: 10.6,
    color: '#665f65',
    segments: detail ? 8 : 4,
  });
  curvedSlab(out, {
    x: -32,
    z: 64,
    width: 65,
    depth: 15.5,
    bow: 4,
    bottom: 10.6,
    top: 12.3,
    color: rose,
    segments: detail ? 8 : 4,
  });
}

function linq(out, detail) {
  const blue = '#598999';
  const pearl = '#d4d7d4';
  pavilion(out, 0, 7, 73, 132, 0, 14.5, pearl);
  for (const [x, z, w, d, h] of [
    [-19, -22, 34, 98, 68],
    [17, -39, 26, 62, 62.5],
    [21, 13, 27, 44, 54],
  ]) {
    block(out, x, z, w, d, 0, h - 3, pearl);
    block(out, x, z, w + 1.1, d + 1.1, h - 3, h, blue, { slot: 'trim' });
    block(out, x, z + d / 2 + 0.34, w - 4, 0.8, 16, h - 4, '#748c91', { slot: 'glass' });
    if (detail) {
      glazedBays(
        out,
        x,
        z + d / 2 + 0.78,
        w - 5,
        17,
        h - 4,
        Math.round(w / 3.1),
        Math.round(h / 3.2) - 5,
        '#637d86',
        '#bdc6c5',
      );
      longGuestroomSides(out, x, z, w, d, 17, h - 4, Math.round(h / 3.2) - 5, '#637d86', '#bdc6c5');
    }
  }
  ringTower(
    out,
    -19,
    64,
    [
      [0, 14, 15],
      [4, 14, 15, 'stone', '#b5b0a4'],
      [5.4, 15.2, 15.5, 'trim', '#779199'],
      [14, 15.2, 15.5, 'glass', '#6a8790'],
      [15, 15.2, 15.5, 'trim', blue],
      [18, 11.5, 12.3, 'glass', '#6d8c94'],
      [18.8, 12, 12.8, 'trim', '#78878a'],
    ],
    detail ? 16 : 10,
  );
  block(out, 15, 60, 28, 21, 0, 15, '#9f6552', { slot: 'brick' });
  block(out, 15, 70.65, 23, 0.5, 3, 11, '#5d7468', { slot: 'glass' });
  if (detail) {
    for (const x of [7, 15, 23]) {
      block(out, x, 70.9, 0.65, 0.6, 3, 11, '#beaa88', { slot: 'stone' });
    }
  }
}

function highRoller(out, detail) {
  // Tubular rim diameter 143 m; the 28 cabins on offset brackets reach the 167 m overall height.
  const hubY = 90;
  const radius = 71.5;
  const segments = detail ? 56 : 28;
  const rimAt = (angle, offset = 0, depth = 0) => [
    Math.sin(angle) * (radius + offset),
    hubY + Math.cos(angle) * (radius + offset),
    depth,
  ];
  const rimSides = detail ? 6 : 4;
  const ringSections = Array.from({ length: segments + 1 }, (_, i) => {
    const theta = (2 * Math.PI * i) / segments;
    return Array.from({ length: rimSides }, (_, j) => {
      const phi = (2 * Math.PI * j) / rimSides;
      const r = detail ? 1.07 : 1.6;
      return rimAt(theta, Math.cos(phi) * r, Math.sin(phi) * r);
    });
  });
  loft(out, 'trim', ringSections, color(wheelWhite), { cap: false });

  const painted = color(wheelWhite);
  tube(out, 'trim', [0, hubY, -19], [0, hubY, 19], 2.1, painted, detail ? 12 : 6);
  for (const [a, b] of [
    [
      [-26, 0.8, 23],
      [-2.0, hubY - 1, 16],
    ],
    [
      [26, 0.8, 23],
      [2.0, hubY - 1, 16],
    ],
    [
      [-25, 0.8, -23],
      [-2.0, hubY - 1, -16],
    ],
    [
      [25, 0.8, -23],
      [2.0, hubY - 1, -16],
    ],
  ]) {
    tube(out, 'trim', a, b, 2.05, painted, detail ? 10 : 5);
    block(out, a[0], a[2], 6, 6, 0, 2.1, '#a8a499', { slot: 'foundation' });
  }
  tube(out, 'trim', [0, 1, -49], [0, hubY - 1, -17], 1.75, painted, detail ? 10 : 5);
  block(out, 0, -49, 6.7, 6.7, 0, 2, '#a8a499', { slot: 'foundation' });
  pavilion(out, 11, 4, 58, 32, 0, 12, '#bdb6a8');
  block(out, -10, 4, 48, 9, 11.2, 13.4, '#959491', { slot: 'trim' });

  const cable = color(nickel);
  for (let i = 0; i < 28; i++) {
    const theta = (2 * Math.PI * i) / 28;
    const [x, y] = rimAt(theta, 2.25);
    if (detail) {
      for (const side of [-1, 1]) {
        for (const twist of [-1, 1]) {
          const target = rimAt(theta + 0.048 * twist, 0, side * 0.25);
          tube(out, 'trim', [0, hubY, side * 17], target, 0.13, cable, 3);
        }
      }
      sphere(out, 'glass', [x, y, 1.5], [3.1, 3.28, 3.1], color(glazing), 8, 4);
      beam(out, 'trim', rimAt(theta), [x, y, 0.4], 0.6, 0.6, painted);
    } else {
      if (i % 2 === 0) {
        const hub = [0, hubY, i % 4 === 0 ? 13 : -13];
        beam(out, 'trim', hub, rimAt(theta), 0.75, 0.75, cable);
      }
      sphere(out, 'glass', [x, y, 1.5], [3.1, 3.28, 3.1], color(glazing), 4, 2);
    }
  }
}

function harrahs(out, detail) {
  const neutral = '#d5c5ad';
  const violet = '#8b7995';
  pavilion(out, -12, 22, 118, 107, 0, 15, '#c8b6a4');
  for (const [x, z, w, d, h] of [
    [-37, -13, 68, 37, 88],
    [40, -24, 76, 33, 105],
    [36, -51, 33, 54, 101],
  ]) {
    block(out, x, z, w, d, 0, h - 4, neutral);
    block(out, x, z, w + 2, d + 2, h - 4, h, '#ae9c87', { slot: 'roof' });
    block(out, x, z + d / 2 + 0.35, w - 6, 0.9, 16, h - 13, '#72818c', { slot: 'glass' });
    for (const side of [-1, 1]) {
      block(out, x + side * (w / 2 - 1.9), z + d / 2 + 0.75, 3.5, 1.55, 15, h - 4, violet, {
        slot: 'trim',
      });
    }
    if (detail) {
      glazedBays(
        out,
        x,
        z + d / 2 + 0.83,
        w - 7,
        17,
        h - 13,
        Math.round(w / 5),
        Math.round(h / 4.4) - 5,
        '#667884',
        '#bab0a5',
      );
      longGuestroomSides(
        out,
        x,
        z,
        w,
        d,
        17,
        h - 13,
        Math.round(h / 4.4) - 5,
        '#667884',
        '#bab0a5',
      );
    }
  }
  block(out, -23, 70, 91, 24, 5.8, 9.8, violet, { slot: 'trim', chamfer: 4 });
  block(out, -23, 70, 91.5, 25, 9.8, 11.5, '#969197', { slot: 'roof', chamfer: 4 });
  if (detail) {
    for (const x of [-60, -36, -12, 12]) {
      block(out, x, 78, 1.8, 1.8, 0, 6, '#c2b4a3', { slot: 'stone' });
    }
  }
}

export const centerModels = [
  {
    id: 'paris_las_vegas',
    title: 'Paris Las Vegas',
    anchor: [-115.17211, 36.11243],
    heading: west,
    identity: [
      'Open half-scale Eiffel lattice',
      'Cream Bordeaux tower under blue mansards',
      'Freestanding Arc de Triomphe and separate Versailles wing',
    ],
    references: [
      {
        url: 'https://newsroom.caesars.com/Property-Fact-Sheets/Paris-Las-Vegas/',
        license: 'Caesars Entertainment press material, reference only',
        facts:
          'The half-scale Eiffel replica, two-thirds-scale triumphal arch, mansard-roof Bordeaux block and former Jubilee tower incorporated as Versailles.',
      },
      {
        url: 'https://www.skyscrapercenter.com/complex/579',
        license: 'CTBUH database, reference only',
        facts: 'Eiffel replica approximately 165 m, Bordeaux 112 m, estimated Versailles 100 m.',
      },
      {
        url: 'https://mapcarta.com/28405842',
        license: 'Mixed map sources; building reference point only',
        facts:
          'The point fixes the replica tower center. Relative hotel and podium geometry is approximated from appearance and property layout.',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Category:Arc_de_Triomphe,_Paris_Las_Vegas',
        license: 'Wikimedia Commons metadata CC0; associated image licenses vary',
        facts:
          'The separate arch sits southeast of the Eiffel replica at the Paris Drive entrance.',
      },
    ],
    streetCamera: { position: [46, 5, 84], lookAt: [-23, 33, -13], fov: 52 },
    build: paris,
  },
  {
    id: 'horseshoe_las_vegas',
    title: 'Horseshoe Las Vegas',
    anchor: [-115.16891, 36.11348],
    heading: west,
    identity: [
      'Broad slab tower with pale chassis',
      'Dark paired guestroom facade grids',
      'Long low porte-cochère over casino podium',
    ],
    references: [
      {
        url: 'https://www.caesars.com/horseshoe-las-vegas',
        license: 'Caesars Entertainment, reference only',
        facts:
          'Current Horseshoe resort identity and exterior. Its former Jubilee tower is now modeled with Paris.',
      },
      {
        url: 'https://vegasretold.com/casinos/horseshoe-las-vegas',
        license: 'Vegas Retold, reference only; underlying OSM ODbL-1.0',
        facts:
          'Representative building center from OSM way 116867081; Resort Tower retained after the Versailles transfer.',
      },
      {
        url: 'https://www.sfgate.com/travel/article/deadliest-fire-las-vegas-history-21169149.php',
        license: 'Hearst photo, reference only',
        facts: 'Daytime photograph of beige concrete fins and tower glazing.',
      },
    ],
    build: horseshoe,
  },
  {
    id: 'the_vanderpump_hotel_las_vegas',
    title: 'The Vanderpump Hotel',
    anchor: [-115.171921, 36.11496],
    heading: west,
    identity: [
      'Low dark corner hotel',
      'Banded guest-room balconies behind a broad cornice',
      'Glazed restaurant volume below the set-back rooftop terrace',
    ],
    references: [
      {
        url: 'https://www.caesars.com/las-vegas/hotels',
        license: 'Caesars Entertainment exterior photograph, reference only',
        facts:
          'Exterior corner, stacked dark balcony levels, warm cornices and projecting glazed restaurant band.',
      },
      {
        url: 'https://www.businessinsider.com/lisa-vanderpump-hotel-las-vegas-review-2026-7',
        license: 'Business Insider photographs, reference only',
        facts:
          'Modern glass arrival and dark cladding after the June 2026 change from The Cromwell.',
      },
      {
        url: 'https://www.latlong.net/place/the-cromwell-las-vegas-nv-usa-33744.html',
        license: 'LatLong.net, reference only',
        facts: 'Former Cromwell building reference point.',
      },
    ],
    build: vanderpump,
  },
  {
    id: 'flamingo_las_vegas',
    title: 'Flamingo Las Vegas',
    anchor: [-115.170792, 36.116441],
    heading: west,
    identity: [
      'Shallow guest tower U with an open resort court',
      'Pink parapets and warm neutral wings',
      'Low curved arrival canopy',
    ],
    references: [
      {
        url: 'https://special.library.unlv.edu/skyline/survey',
        license: 'UNLV Special Collections, reference only',
        facts:
          'Flamingo hotel group reference location; property archives document its phased guest tower construction.',
      },
      {
        url: 'https://skyscraperpage.com/b2572/las-vegas/flamingo-las-vegas-hotel-and-casino',
        license: 'SkyscraperPage database, reference only',
        facts: '28 floors and original elevation drawing roof height of 272 ft.',
      },
      {
        url: 'https://www.caesars.com/las-vegas/explore/travel/midweek-las-vegas-best-values-trip-planning',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts:
          'Color treatment and curved Strip frontage. Lettered and ornamental branded signage omitted.',
      },
    ],
    build: flamingo,
  },
  {
    id: 'the_linq_las_vegas',
    title: 'The LINQ Hotel + Experience',
    anchor: [-115.1706, 36.11835],
    heading: west,
    identity: [
      'Staggered cream guest wings with blue roof trim',
      'Round glazed entry drum',
      'Compact red-brick promenade storefront',
    ],
    references: [
      {
        url: 'https://mapcarta.com/W115773426',
        license: 'OpenStreetMap ODbL-1.0 through Mapcarta',
        facts: 'Representative hotel building point, distinct from the casino entrance and wheel.',
      },
      {
        url: 'https://www.wyndhamhotels.com/content/dam/property-assets/en-us/tq/usnv/las-vegas/51492/meetings/51492_linq_sales_kit.pdf',
        license: 'Wyndham property materials, reference only',
        facts:
          'Multiple hotel wings enclosing podium/pool space, with the older streetside main entrance west of the Vero wing.',
      },
      {
        url: 'https://www.caesars.com/las-vegas/hotels/deals',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts: 'Blue-illuminated glazed entry and upper trim at the current LINQ frontage.',
      },
    ],
    build: linq,
  },
  {
    id: 'high_roller_las_vegas',
    title: 'High Roller',
    anchor: [-115.16816, 36.11756],
    heading: west,
    identity: [
      'Single circular tubular rim',
      'Spherical glazed cabins around the rim',
      'Open tension-spoke field and bifurcated supports',
    ],
    references: [
      {
        url: 'https://www.trccompanies.com/projects/las-vegas-high-roller/',
        license: 'TRC Companies project material, reference only',
        facts:
          '470-foot rim diameter, single central hub, four support legs, loading platform and distinct brace leg.',
      },
      {
        url: 'https://www.caesars.com/linq/things-to-do/high-roller',
        license: 'Caesars Entertainment, reference only',
        facts: '550-foot aggregate height and 28 enclosed observation cabins.',
      },
      {
        url: 'https://mapcarta.com/W402543930',
        license: 'OpenStreetMap ODbL-1.0 through Mapcarta',
        facts: 'Observation-wheel site reference; wheel-plane facing is a visual approximation.',
      },
    ],
    streetCamera: { position: [64, 8, 160], lookAt: [0, 74, 0], fov: 50 },
    build: highRoller,
  },
  {
    id: 'harrahs_las_vegas',
    title: "Harrah's Las Vegas",
    anchor: [-115.17177, 36.11931],
    heading: west,
    identity: [
      'Offset Valley and Mountain guest-room slab towers',
      'Pale cladding and violet end fins',
      'Broad projecting arrival canopy',
    ],
    references: [
      {
        url: 'https://newsroom.caesars.com/Property-Fact-Sheets/Harrahs-Las-Vegas/',
        license: 'Caesars Entertainment exterior imagery, reference only',
        facts: 'Valley and Mountain guest towers and purple-lit exterior trim.',
      },
      {
        url: 'https://special.library.unlv.edu/skyline/survey',
        license: 'UNLV Special Collections, reference only',
        facts: 'Holiday/Harrah’s property reference location and architectural history.',
      },
    ],
    build: harrahs,
  },
];
