import {
  arch,
  box,
  colors,
  facade,
  framedDeck,
  gable,
  profile,
  quad,
  tube,
  tubePath,
} from './structure-mesh.mjs';

const C = colors;

function roofPlant(out, w, d, y, count = 4) {
  for (let i = 0; i < count; i++) {
    const x = -w * 0.35 + (i % 3) * w * 0.3;
    const z = -d * 0.2 + Math.floor(i / 3) * d * 0.35;
    box(out, 'trim', [x - 3, y, z - 2], [x + 3, y + 3, z + 2], C.steel);
  }
}

function canopy(out, x0, x1, y, z0, z1, color = C.roof) {
  box(out, 'roof', [x0, y, z0], [x1, y + 1.2, z1], color);
  for (const x of [x0 + 2, x1 - 2])
    for (const z of [z0 + 2, z1 - 2]) tube(out, 'trim', [x, 0, z], [x, y, z], 0.35, C.steel);
}

function parking(out, w, d, h) {
  const floors = 5;
  for (let f = 0; f <= floors; f++) {
    const y = (f * h) / floors;
    box(out, 'foundation', [-w / 2, y, -d / 2], [w / 2, y + 0.7, d / 2], C.concrete);
    if (f < floors)
      for (const x of [-w * 0.45, 0, w * 0.45])
        for (const z of [-d * 0.42, d * 0.42])
          box(out, 'wall', [x - 0.8, y, z - 0.8], [x + 0.8, y + h / floors, z + 0.8], C.concrete);
  }
  for (let f = 0; f < floors; f++)
    tube(
      out,
      'trim',
      [w * 0.26, (f * h) / floors + 0.5, d * 0.28],
      [w * 0.46, ((f + 1) * h) / floors, d * 0.28],
      0.45,
      C.steel,
    );
}

function colonnade(out, width, depth, h, cols = 8) {
  box(out, 'wall', [-width / 2, 0, -depth / 2], [width / 2, h * 0.78, depth / 2], C.stone);
  for (let i = 0; i < cols; i++) {
    const x = -width / 2 + ((i + 0.5) * width) / cols;
    tube(out, 'trim', [x, 0, depth / 2 + 5], [x, h * 0.68, depth / 2 + 5], 0.8, C.paleStone, 8);
  }
  box(
    out,
    'roof',
    [-width / 2 - 3, h * 0.68, -depth / 2 - 2],
    [width / 2 + 3, h * 0.83, depth / 2 + 9],
    C.paleStone,
  );
}

function publicEntry(out, center, z, width, height, bays, tint) {
  const left = center - width / 2;
  const right = center + width / 2;
  const trim = 0.16;
  box(out, 'wall', [left - trim, 0.035, z - 0.06], [right + trim, height + trim, z + 0.22], C.dark);
  for (let bay = 0; bay < bays; bay++) {
    const a = left + (bay * width) / bays;
    const b = left + ((bay + 1) * width) / bays;
    box(out, 'window', [a + 0.055, 0.12, z + 0.19], [b - 0.055, height, z + 0.29], tint);
  }
  for (let bay = 0; bay <= bays; bay++) {
    const x = left + (bay * width) / bays;
    box(out, 'trim', [x - 0.045, 0.055, z + 0.28], [x + 0.045, height, z + 0.34], C.steel);
  }
  box(
    out,
    'trim',
    [left - trim, height + 0.015, z + 0.2],
    [right + trim, height + trim, z + 0.35],
    C.paleStone,
  );
  box(out, 'foundation', [left - 0.36, 0.018, z - 0.01], [right + 0.36, 0.1, z + 0.7], C.stone);
}

export function buildUrban(out, code, spec) {
  const id = Number(code.slice(1));
  const [w, h, d] = spec.size;
  switch (id) {
    case 1:
      facade(out, w, d, h, C.steel, { floors: 14, cols: 13, glass: C.blueGlass });
      roofPlant(out, w, d, h);
      break;
    case 2: {
      let y = 0;
      for (const scale of [1, 0.82, 0.64, 0.46]) {
        const height = h / 4;
        box(
          out,
          'window',
          [(-w * scale) / 2, y, (-d * scale) / 2],
          [(w * scale) / 2, y + height, (d * scale) / 2],
          C.blueGlass,
        );
        box(
          out,
          'trim',
          [(-w * scale) / 2 - 0.6, y + height - 0.5, (-d * scale) / 2 - 0.6],
          [(w * scale) / 2 + 0.6, y + height, (d * scale) / 2 + 0.6],
          C.steel,
        );
        y += height;
      }
      break;
    }
    case 3:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.concrete);
      for (let x = -w / 2 + 4; x < w / 2; x += 9)
        box(out, 'wall', [x - 1, 0, d / 2], [x + 1, h, d / 2 + 2], C.concrete);
      for (let y = 8; y < h; y += 10)
        box(out, 'window', [-w / 2 + 3, y, d / 2 + 0.1], [w / 2 - 3, y + 3, d / 2 + 0.2], C.glass);
      break;
    case 4:
      facade(out, w, d, h, C.brick, { floors: 5, cols: 9 });
      box(out, 'roof', [-w / 2 - 1, h, -d / 2 - 1], [w / 2 + 1, h + 2, d / 2 + 1], C.roof);
      for (let i = 0; i < 4; i++)
        box(
          out,
          'window',
          [-w / 2 + 5 + i * 12, h + 2, -d / 2 + 5],
          [-w / 2 + 10 + i * 12, h + 6, -d / 2 + 10],
          C.glass,
        );
      break;
    case 5:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.22, d / 2], C.stone);
      facade(out, w * 0.53, d * 0.6, h, C.blueGlass, { floors: 16, cols: 7 });
      break;
    case 6:
      facade(out, w, d, h, C.stone, { floors: 7, cols: 9 });
      for (let f = 1; f < 7; f++)
        for (const x of [-w * 0.35, 0, w * 0.35])
          box(
            out,
            'trim',
            [x - 4, (f * h) / 7 - 0.5, d / 2],
            [x + 4, (f * h) / 7, d / 2 + 2],
            C.steel,
          );
      break;
    case 7:
      facade(out, w, d, h, C.paleStone, { floors: 10, cols: 10 });
      canopy(out, -w * 0.22, w * 0.22, 5, d / 2, d / 2 + 10);
      break;
    case 8:
      parking(out, w, d, h);
      break;
    case 9:
      facade(out, w, d, h, C.white, { floors: 6, cols: 13 });
      for (let i = 0; i < 3; i++)
        box(
          out,
          'trim',
          [-w / 2 + 7 + i * 16, h, -d / 2 + 4],
          [-w / 2 + 13 + i * 16, h + 4, -d / 2 + 11],
          C.steel,
        );
      break;
    case 10:
      facade(out, w, d, h, C.concrete, { floors: 6, cols: 12, glass: C.blueGlass });
      roofPlant(out, w, d, h, 8);
      break;
    case 11:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.67, d / 2], C.brick);
      gable(out, -w / 2, w / 2, -d / 2, d / 2, h * 0.67, h * 0.2, C.roof);
      box(out, 'roof', [w * 0.15, 0, -d * 0.6], [w * 0.5, h * 0.6, -d * 0.1], C.stone);
      for (let x = -w / 2 + 6; x < w * 0.1; x += 9)
        box(out, 'window', [x - 2, h * 0.27, d / 2], [x + 2, h * 0.53, d / 2 + 0.08], C.glass);
      break;
    case 12:
      colonnade(out, w, d, h);
      publicEntry(out, 0, d / 2, 8.2, 4.4, 3, C.blueGlass);
      break;
    case 13:
      for (const [x, scale, c] of [
        [-w * 0.24, 0.43, C.steel],
        [0, 0.6, C.paleStone],
        [w * 0.26, 0.38, C.blueGlass],
      ])
        box(
          out,
          'wall',
          [x - (w * scale) / 2, 0, (-d * scale) / 2],
          [x + (w * scale) / 2, h * (0.6 + scale * 0.3), (d * scale) / 2],
          c,
        );
      canopy(out, -w * 0.2, w * 0.2, 8, d * 0.28, d * 0.7, C.white);
      publicEntry(out, 0, d * 0.3, w * 0.32, 6.9, 5, C.blueGlass);
      break;
    case 14:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.8, d / 2], C.stone);
      for (let i = 0; i < 5; i++)
        box(
          out,
          'roof',
          [-w / 2 + (i * w) / 5, h * 0.8, -d / 2],
          [-w / 2 + ((i + 1) * w) / 5, h * (0.9 + (i % 2) * 0.04), d / 2],
          C.roof,
        );
      canopy(out, -w * 0.2, w * 0.2, 6, d / 2, d / 2 + 12);
      publicEntry(out, 0, d / 2, w * 0.36, 4.8, 8, C.blueGlass);
      break;
    case 15:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.35, d / 2], C.stone);
      for (let i = 0; i < 6; i++) {
        const x = -w / 2 + 12 + i * 18;
        arch(out, x, h * 0.35, 9, h * 0.5, -d / 2 + 5, d - 10, 0.5, C.steel);
      }
      for (let z = -d / 2 + 8; z < d / 2; z += 11)
        box(out, 'trim', [-w / 2 + 5, 0, z - 0.2], [w / 2 - 5, 0.2, z + 0.2], C.steel);
      break;
    case 16:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.7, d / 2], C.concrete);
      for (let i = 0; i < 7; i++)
        canopy(
          out,
          -w / 2 + (i * w) / 7,
          -w / 2 + ((i + 1) * w) / 7 - 1,
          h * 0.8,
          d / 2,
          d / 2 + 10,
          C.roof,
        );
      break;
    case 17:
      box(out, 'foundation', [-w * 0.56, 0, -d * 0.58], [w * 0.53, 0.075, d * 0.65], C.concrete);
      canopy(out, -w / 2, w / 2, h * 0.8, -d / 2, d / 2, C.roof);
      box(out, 'wall', [w * 0.2, 0.055, -d / 2], [w / 2, h * 0.65, d / 2], C.stone);
      publicEntry(out, w * 0.35, d / 2, w * 0.18, 3.9, 3, C.blueGlass);
      for (const x of [-w * 0.32, -w * 0.1]) {
        box(
          out,
          'foundation',
          [x - 1.45, 0.055, -d * 0.27],
          [x + 1.45, 0.22, d * 0.27],
          C.paleStone,
        );
        for (const z of [-d * 0.2, d * 0.2]) {
          box(out, 'trim', [x - 0.62, 0.2, z - 0.4], [x + 0.62, 1.67, z + 0.4], C.steel);
          box(out, 'trim', [x - 0.705, 1.65, z - 0.46], [x + 0.705, 1.92, z + 0.46], C.paleStone);
          box(out, 'window', [x - 0.37, 1.08, z + 0.365], [x + 0.37, 1.48, z + 0.43], C.dark);
        }
      }
      break;
    case 18:
      facade(out, w, d, h, C.paleStone, { floors: 7, cols: 16, glass: C.dark });
      canopy(out, -w * 0.2, w * 0.2, 5, d / 2, d / 2 + 9);
      break;
    case 19:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.55, d / 2], C.blueGlass);
      for (let i = 0; i < 8; i++) {
        const x = -w / 2 + 8 + i * 16;
        canopy(out, x, x + 12, h * 0.7, d / 2, d / 2 + 16, C.roof);
      }
      break;
    case 20:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.stone);
      roofPlant(out, w, d, h, 12);
      for (let x = -w / 2 + 7; x < w / 2; x += 13)
        box(out, 'window', [x - 2, h * 0.66, d / 2], [x + 2, h * 0.72, d / 2 + 0.1], C.dark);
      break;
    default:
      throw new Error(`Missing urban recipe ${code}`);
  }
}

function latticeTower(out, h, span = 14) {
  for (const x of [-span / 2, span / 2])
    for (const z of [-span / 2, span / 2]) {
      tube(out, 'wall', [x, 0, z], [x * 0.32, h, z * 0.32], 0.55, C.steel, 6);
      for (let y = 7; y < h - 10; y += 13) {
        const t = y / h,
          r = (span / 2) * (1 - t) + span * 0.16 * t;
        tube(
          out,
          'trim',
          [Math.sign(x) * r, y, Math.sign(z) * r],
          [-Math.sign(x) * r, y + 12, Math.sign(z) * r],
          0.18,
          C.steel,
          4,
        );
      }
    }
}

// Architectural silhouettes for the six scoped reusable infrastructure assets.
function latticeCorner(span, height, corner, y) {
  const radius = (span / 2) * (1 - (0.68 * y) / height);
  return [corner[0] * radius, y, corner[1] * radius];
}

function connectedLattice(out, height, span) {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const levels = [height * 0.06, height * 0.34, height * 0.65, height];
  for (const corner of corners) {
    tube(
      out,
      'wall',
      latticeCorner(span, height, corner, 0),
      latticeCorner(span, height, corner, height),
      0.55,
      C.steel,
      6,
    );
  }
  for (let edge = 0; edge < corners.length; edge++) {
    const a = corners[edge];
    const b = corners[(edge + 1) % corners.length];
    for (const [index, y] of levels.entries()) {
      tube(
        out,
        'trim',
        latticeCorner(span, height, a, y),
        latticeCorner(span, height, b, y),
        0.24,
        C.steel,
        4,
      );
      if (index === levels.length - 1) continue;
      const low = index % 2 ? b : a;
      const high = index % 2 ? a : b;
      tube(
        out,
        'trim',
        latticeCorner(span, height, low, y),
        latticeCorner(span, height, high, levels[index + 1]),
        0.23,
        C.steel,
        4,
      );
    }
  }
}

function fencedYard(out, width, depth) {
  box(out, 'foundation', [-width / 2, 0, -depth / 2], [width / 2, 0.4, depth / 2], C.concrete);
  for (let column = 0; column < 7; column++)
    for (let row = 0; row < 4; row++) {
      const x = (column - 3) * width * 0.109;
      const z = (row - 1.5) * depth * 0.183;
      box(
        out,
        'wall',
        [x - width * 0.036, 0.4, z - depth * 0.053],
        [x + width * 0.036, 4.8, z + depth * 0.053],
        C.steel,
      );
    }
  const x = width * 0.47;
  const z = depth * 0.46;
  const gate = 3;
  const fenceRuns = [
    [[-x, z], [-gate, z], 3],
    [[gate, z], [x, z], 3],
    [[-x, -z], [x, -z], 6],
    [[-x, -z], [-x, z], 4],
    [[x, -z], [x, z], 4],
  ];
  const posts = new Map();
  for (const [a, b, divisions] of fenceRuns) {
    for (const y of [1.22, 2.94])
      tube(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], 0.14, C.dark, 4);
    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const pt = i === divisions ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      posts.set(pt.join(','), pt);
    }
  }
  for (const [x, z] of posts.values())
    tube(out, 'trim', [x, 0.4, z], [x, 3.18, z], 0.19, C.dark, 4);
  for (const side of [-1, 1]) {
    for (const y of [1.2, 2.95])
      tube(out, 'trim', [side * gate, y, z], [side * 0.09, y, z], 0.14, C.dark, 4);
    tube(out, 'trim', [side * 0.09, 1.2, z], [side * 0.09, 2.95, z], 0.14, C.dark, 4);
  }
}

function lanternTower(out, height) {
  const deck = height * 0.755;
  const glassBottom = height * 0.785;
  const glassTop = height * 0.914;
  const glassRadius = 5.25;
  profile(
    out,
    [
      [0, 8, 8],
      [height * 0.075, 8, 8, 'foundation', C.concrete],
      [height * 0.722, 6.1, 6.1, 'wall', C.white],
      [deck, 7.75, 7.75, 'trim', C.concrete],
      [deck + 0.18, 7.75, 7.75, 'trim', C.concrete],
      [glassBottom, glassRadius, glassRadius, 'roof', C.roof],
      [glassTop, glassRadius, glassRadius, 'window', C.blueGlass],
      [glassTop + 0.12, 6.27, 6.27, 'trim', C.steel],
      [height, 1.25, 1.25, 'roof', C.orange],
    ],
    16,
  );
  const ring = [];
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI * 2) / 12;
    const x = Math.cos(t);
    const z = Math.sin(t);
    ring.push([x * 7.5, deck + 0.94, z * 7.5]);
    tube(out, 'trim', [x * 7.5, deck + 0.1, z * 7.5], ring.at(-1), 0.12, C.steel, 4);
  }
  tubePath(out, 'trim', ring, 0.13, C.steel, 4, true);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    const x = glassRadius * Math.cos(t);
    const z = glassRadius * Math.sin(t);
    tube(out, 'trim', [x, glassBottom, z], [x, glassTop, z], 0.16, C.steel, 4);
  }
  box(out, 'window', [-0.68, height * 0.45, 6.77], [0.68, height * 0.54, 6.89], C.glass);
  box(out, 'trim', [-1.15, height * 0.075, 7.49], [1.15, height * 0.19, 8.01], C.steel);
}

function pedestrianCrossing(out, width, height) {
  const deckY = Math.min(6, height * 0.75);
  const deckEnd = width * 0.216;
  const foot = width * 0.49;
  const side = 2.3;
  const steps = 29;
  framedDeck(out, deckEnd * 2, side * 2, deckY, C.concrete);
  for (const direction of [-1, 1]) {
    const x = direction * deckEnd * 0.81;
    for (const z of [-side * 0.55, side * 0.55])
      tube(out, 'foundation', [x, 0, z], [x, deckY - 1.1, z], 0.68, C.stone, 6);
    const point = (fraction, y, z) => [direction * (foot + (deckEnd - foot) * fraction), y, z];
    const underside = (fraction) => Math.max(0, deckY * fraction - 0.56);
    for (let i = 0; i < steps; i++) {
      const a = i / steps;
      const b = (i + 1) / steps;
      const y = deckY * b;
      const lower = deckY * a;
      quad(
        out,
        'roof',
        [point(a, y, -side), point(a, y, side), point(b, y, side), point(b, y, -side)],
        [0, 1, 0],
        C.concrete,
      );
      quad(
        out,
        'foundation',
        [point(a, lower, -side), point(a, lower, side), point(a, y, side), point(a, y, -side)],
        [direction, 0, 0],
        C.concrete,
      );
      for (const z of [-side, side])
        quad(
          out,
          'foundation',
          [point(a, underside(a), z), point(b, underside(b), z), point(b, y, z), point(a, y, z)],
          [0, 0, Math.sign(z)],
          C.concrete,
        );
    }
    const begin = 0.56 / deckY;
    quad(
      out,
      'foundation',
      [
        point(begin, 0, -side),
        point(1, underside(1), -side),
        point(1, underside(1), side),
        point(begin, 0, side),
      ],
      [0, -1, 0],
      C.concrete,
    );
    for (const z of [-side, side]) {
      tube(out, 'trim', point(0, 0.98, z), point(1, deckY + 1.15, z), 0.13, C.steel, 4);
      for (const t of [0, 0.25, 0.5, 0.75, 1])
        tube(
          out,
          'trim',
          point(t, deckY * t + 0.08, z),
          point(t, deckY * t + 1.08, z),
          0.1,
          C.steel,
          4,
        );
    }
  }
}

function openPortal(out, width, height, depth) {
  const half = width * 0.3;
  const spring = height * 0.48;
  const rise = height * 0.29;
  const abutment = depth * 0.5;
  box(out, 'foundation', [-width / 2, 0, -abutment], [-half, height, abutment], C.concrete);
  box(out, 'foundation', [half, 0, -abutment], [width / 2, height, abutment], C.concrete);
  box(
    out,
    'roof',
    [-width / 2, height - 0.08, -abutment - 0.06],
    [width / 2 + 0.06, height + 1, abutment + 0.06],
    C.road,
  );
  const arch = Array.from({ length: 13 }, (_, i) => {
    const t = (Math.PI * i) / 12;
    return [-half * Math.cos(t), spring + rise * Math.sin(t)];
  });
  for (let i = 1; i < arch.length; i++) {
    const [x0, y0] = arch[i - 1];
    const [x1, y1] = arch[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    for (const z of [-abutment, abutment])
      quad(
        out,
        'foundation',
        [
          [x0, y0, z],
          [x1, y1, z],
          [x1, height, z],
          [x0, height, z],
        ],
        [0, 0, Math.sign(z)],
        C.concrete,
      );
    quad(
      out,
      'wall',
      [
        [x0, y0, -abutment],
        [x1, y1, -abutment],
        [x1, y1, abutment],
        [x0, y0, abutment],
      ],
      [dy / length, -dx / length, 0],
      C.stone,
    );
  }
  for (const z of [-abutment - 0.06, abutment + 0.06]) {
    const ring = arch.map(([x, y]) => [x, y + 0.13, z]);
    tubePath(out, 'trim', ring, 0.19, C.steel, 5);
  }
  box(out, 'foundation', [-half + 0.03, 0, -abutment], [half - 0.03, 0.15, abutment], C.road);
}

export function buildInfrastructure(out, code, spec) {
  const id = Number(code.slice(1));
  const [w, h, d] = spec.size;
  switch (id) {
    case 1:
      profile(
        out,
        [
          [0, 3, 3],
          [h * 0.65, 3, 3, 'wall', C.concrete],
          [h * 0.68, 10, 10, 'foundation', C.white],
          [h * 0.9, 10, 10, 'wall', C.white],
          [h, 7, 7, 'roof', C.roof],
        ],
        24,
      );
      break;
    case 2:
      connectedLattice(out, h * 0.75, 19);
      profile(
        out,
        [
          [h * 0.7, 10, 10],
          [h * 0.94, 10, 10, 'wall', C.white],
          [h, 7, 7, 'roof', C.roof],
        ],
        24,
      );
      break;
    case 3:
      profile(
        out,
        [
          [0, w / 2, d / 2],
          [h * 0.7, w / 2, d / 2, 'foundation', C.concrete],
          [h, w * 0.47, d * 0.47, 'roof', C.roof],
        ],
        36,
      );
      break;
    case 4:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, h * 0.84, d / 2], C.concrete);
      for (let i = 0; i < 8; i++)
        box(
          out,
          'trim',
          [-w / 2 + 6 + (i * w) / 8, h * 0.84, -d / 2],
          [-w / 2 + 10 + (i * w) / 8, h, d / 2],
          C.stone,
        );
      break;
    case 5:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.75, d / 2], C.stone);
      for (let x = -w / 2 + 7; x < w / 2; x += 12)
        box(out, 'window', [x - 2, h * 0.3, d / 2], [x + 2, h * 0.63, d / 2 + 0.1], C.glass);
      roofPlant(out, w, d, h * 0.75, 8);
      break;
    case 6:
      fencedYard(out, w, d);
      break;
    case 7:
      connectedLattice(out, h, 17);
      for (const y of [h * 0.6, h * 0.83]) {
        const [, , north] = latticeCorner(17, h, [1, -1], y);
        for (const z of [north, -north]) tube(out, 'trim', [-15, y, z], [15, y, z], 0.55, C.steel);
      }
      break;
    case 8:
      tube(out, 'wall', [0, 0, 0], [0, h * 0.82, 0], 2.4, C.white, 12);
      box(out, 'trim', [-4, h * 0.8, -5], [4, h * 0.88, 5], C.steel);
      tube(out, 'trim', [0, h * 0.86, 5], [0, h * 0.86, 8], 1, C.steel, 8);
      for (let i = 0; i < 3; i++) {
        const t = (i * Math.PI * 2) / 3;
        tube(
          out,
          'roof',
          [0, h * 0.86, 8],
          [w * 0.48 * Math.cos(t), h * 0.86 + w * 0.48 * Math.sin(t), 8],
          1.2,
          C.white,
          6,
        );
      }
      break;
    case 9:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, 0.4, d / 2], C.concrete);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 8; i++)
          box(
            out,
            'roof',
            [-w / 2 + 4 + i * 12, 1, -d / 2 + 4 + j * 10],
            [-w / 2 + 14 + i * 12, 2, -d / 2 + 10 + j * 10],
            C.blueGlass,
          );
      for (let i = 0; i < 4; i++)
        box(
          out,
          'wall',
          [-w / 2 + 12 + i * 22, 0, d / 2 - 10],
          [-w / 2 + 22 + i * 22, 5, d / 2 - 2],
          C.stone,
        );
      break;
    case 10:
      latticeTower(out, h * 0.8, 12);
      tube(out, 'trim', [0, h * 0.8, 0], [0, h, 0], 0.8, C.steel, 8);
      for (let y = h * 0.55; y < h * 0.9; y += h * 0.12)
        for (const z of [-4, 4]) box(out, 'trim', [-4, y, z - 0.4], [4, y + 2, z + 0.4], C.white);
      break;
    case 11:
      lanternTower(out, h);
      break;
    case 12:
      for (const x of [-w * 0.4, w * 0.4]) {
        tube(out, 'wall', [x, 0, -d * 0.35], [x, h, -d * 0.35], 1.4, C.orange, 8);
        tube(out, 'wall', [x, 0, d * 0.35], [x, h, d * 0.35], 1.4, C.orange, 8);
      }
      box(out, 'trim', [-w * 0.45, h * 0.8, -d * 0.4], [w * 0.45, h * 0.86, d * 0.4], C.orange);
      tube(out, 'trim', [0, h * 0.82, 0], [0, h * 0.3, d * 0.45], 0.8, C.orange);
      break;
    case 13:
      for (const x of [-w * 0.45, w * 0.45])
        for (const z of [-d * 0.42, d * 0.42])
          tube(out, 'wall', [x, 0, z], [x, h, z], 1.2, C.orange, 8);
      box(out, 'trim', [-w * 0.48, h * 0.84, -d * 0.45], [w * 0.48, h * 0.9, d * 0.45], C.orange);
      box(out, 'trim', [-w * 0.4, h * 0.66, -d * 0.45], [w * 0.4, h * 0.71, d * 0.45], C.orange);
      break;
    case 14:
      for (let x = -w / 2 + 11; x < w / 2; x += 23)
        profile(
          out,
          [
            [0, 10, 10],
            [h * 0.86, 10, 10, 'wall', C.concrete],
            [h, 8, 8, 'roof', C.roof],
          ],
          16,
          [x, 0],
        );
      break;
    case 15:
      framedDeck(out, w, d, h * 0.8, C.steel);
      for (let x = -w / 2 + 15; x < w / 2; x += 40)
        box(out, 'foundation', [x - 2, 0, -d * 0.4], [x + 2, h * 0.8, d * 0.4], C.concrete);
      break;
    case 16:
      for (const x of [-w * 0.43, w * 0.43]) tube(out, 'wall', [x, 0, 0], [x, h, 0], 0.8, C.steel);
      tube(out, 'trim', [-w * 0.45, h * 0.83, 0], [w * 0.45, h * 0.83, 0], 0.7, C.steel);
      for (let i = 0; i < 4; i++)
        box(
          out,
          'trim',
          [-w * 0.3 + i * w * 0.2, h * 0.72, 0],
          [-w * 0.3 + i * w * 0.2 + 2, h * 0.8, 1],
          C.dark,
        );
      break;
    case 17:
      pedestrianCrossing(out, w, h);
      break;
    case 18:
      openPortal(out, w, h, d);
      break;
    case 19:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, 2, d / 2], C.concrete);
      for (const z of [-d / 2, d / 2 - 5])
        box(out, 'foundation', [-w / 2, 2, z], [w / 2, h * 0.75, z + 5], C.concrete);
      box(out, 'roof', [-w / 2 + 5, 2.1, -d / 2 + 5], [w / 2 - 5, 2.3, d / 2 - 5], C.blueGlass);
      for (const x of [-w * 0.3, w * 0.3]) {
        for (const z of [-d * 0.35, d * 0.35])
          box(out, 'wall', [x - 2, 2, z - 2], [x + 2, h, z + 2], C.steel);
        tube(out, 'trim', [x, 2, -d * 0.32], [x, h * 0.7, 0], 0.45, C.steel);
        tube(out, 'trim', [x, 2, d * 0.32], [x, h * 0.7, 0], 0.45, C.steel);
      }
      break;
    case 20:
      latticeTower(out, h * 0.8, 20);
      box(out, 'roof', [-11, h * 0.76, -11], [11, h * 0.81, 11], C.roof);
      box(out, 'wall', [-8, h * 0.81, -8], [8, h * 0.91, 8], C.stone);
      gable(out, -10, 10, -10, 10, h * 0.91, h * 0.09, C.roof);
      break;
    default:
      throw new Error(`Missing infrastructure recipe ${code}`);
  }
}
