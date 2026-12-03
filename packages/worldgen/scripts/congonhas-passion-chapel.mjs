import { facade, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from './place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.88 },
  recess: { slot: 'trim', graph: 'window_punched', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
};

const plaster = rgb('e9e4d7');
const plinth = rgb('8c877a');
const stone = rgb('9b967f');
const weathered = rgb('80796a');
const dark = rgb('414948');
const iron = rgb('555048');

const tiers = [
  { door: 5, roof: 12, courses: 3, rail: 2, stone: 4 },
  { door: 7, roof: 16, courses: 6, rail: 6, stone: 4 },
  { door: 10, roof: 24, courses: 9, rail: 9, stone: 6 },
  { door: 14, roof: 36, courses: 13, rail: 12, stone: 8 },
];

const between = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);

/** Separate surveys and photo profiles drive each exterior along the Congonhas processional route. */
export function buildPassionChapel(out, site, tier) {
  const p = tiers[tier];
  const { east, south, width, length, floor, steps, architecture } = site;
  const { cornice, cap, doorway, ovals, plaque, balustrade } = architecture;
  const halfWidth = width * 0.5;
  const halfLength = length * 0.5;
  const doorColor = rgb(doorway.color);
  const capColor = rgb(cap.color);
  const local = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
  const vertex = (x, y, z) => {
    const horizontal = local(x, z);
    return [horizontal[0], y, horizontal[1]];
  };
  const body = facade([0, 0], east);
  const front = facade(
    local(0, -halfLength),
    east.map((value) => -value),
  );
  const ring = [
    [-halfWidth, -halfLength],
    [-halfWidth, halfLength],
    [halfWidth, halfLength],
    [halfWidth, -halfLength],
  ];
  const box = (material, frame, a, b, low, high, inner, outer, color) =>
    fbox(out, material, frame, a, b, low, high, inner, outer, color, { bottom: true });
  const panel = (material, frame, a, b, low, high, face, color) => {
    if (high - low > 0.001 && b - a > 0.001) {
      quad4(
        out,
        material,
        frame.P(a, low, face),
        frame.P(b, low, face),
        frame.P(b, high, face),
        frame.P(a, high, face),
        color,
      );
    }
  };

  box(
    'stone',
    body,
    -halfWidth - 0.045,
    halfWidth + 0.045,
    floor,
    0,
    -halfLength - 0.045,
    halfLength + 0.045,
    plinth,
  );
  box(
    'plaster',
    body,
    -halfWidth,
    halfWidth,
    cornice - 0.05,
    cornice + 0.18,
    -halfLength,
    halfLength,
    plaster,
  );
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const wall = wallFace(local(...a), local(...b));
    if (i !== 3) panel('plaster', wall, 0, wall.length, 0, cornice, 0, plaster);
    for (const x of [0.29, wall.length - 0.29]) {
      box('stone', wall, x - 0.235, x + 0.235, 0.02, cornice - 0.19, -0.022, 0.061, stone);
    }
    box(
      'stone',
      wall,
      -0.14,
      wall.length + 0.14,
      cornice - 0.22,
      cornice - 0.03,
      -0.08,
      0.13,
      weathered,
    );
    box(
      'stone',
      wall,
      -0.22,
      wall.length + 0.22,
      cornice - 0.035,
      cornice + 0.19,
      -0.07,
      0.23,
      stone,
    );
    if (balustrade) {
      box('stone', wall, 0, wall.length, cornice + 0.62, cornice + 0.74, -0.062, 0.15, weathered);
      for (let j = 1; j < p.rail; j++) {
        lathe(
          out,
          'stone',
          local(...between(a, b, j / p.rail)),
          [
            [cornice + 0.18, 0.14, 0.14],
            [cornice + 0.3, 0.087, 0.087],
            [cornice + 0.45, 0.086, 0.086],
            [cornice + 0.63, 0.14, 0.14],
          ],
          p.stone,
          stone,
        );
      }
    }
    const pinnacle = cornice + (balustrade ? 0.7 : 0.18);
    lathe(
      out,
      'stone',
      local(...a),
      [
        [cornice + 0.16, 0.23, 0.23],
        [pinnacle, 0.24, 0.24],
        [pinnacle + 0.18, 0.19, 0.19],
        [pinnacle + 0.55, 0.066, 0.066],
        [pinnacle + 0.64, 0.028, 0.028],
      ].filter(([height], index, rows) => index === 0 || height - rows[index - 1][0] > 0.025),
      p.stone,
      stone,
    );
  }

  const doorHalf = doorway.width / 2;
  const threshold = 0.06;
  const depth = -0.24;
  const spring = doorway.height - doorway.rise;
  panel('plaster', front, -halfWidth, -doorHalf, 0, cornice, 0, plaster);
  panel('plaster', front, doorHalf, halfWidth, 0, cornice, 0, plaster);
  panel('plaster', front, -doorHalf, doorHalf, 0, threshold, 0, plaster);
  panel('timber', front, -doorHalf, doorHalf, threshold, spring, depth, doorColor);
  const arc = roundArch(doorHalf, p.door).map(([x, y]) => [
    x,
    spring + (y / doorHalf) * doorway.rise,
  ]);
  for (let i = 1; i < arc.length; i++) {
    const [u, low] = arc[i - 1];
    const [v, high] = arc[i];
    quad4(
      out,
      'plaster',
      front.P(u, low),
      front.P(v, high),
      front.P(v, cornice),
      front.P(u, cornice),
      plaster,
    );
    quad4(
      out,
      'stone',
      front.P(u, low, depth),
      front.P(v, high, depth),
      front.P(v, high),
      front.P(u, low),
      weathered,
    );
    tri(
      out,
      'timber',
      front.P(0, spring, depth),
      front.P(v, high, depth),
      front.P(u, low, depth),
      doorColor,
    );
    const trim = doorway.trim;
    quad4(
      out,
      'stone',
      front.P(u, low, 0.04),
      front.P(v, high, 0.04),
      front.P(v * (1 + trim / doorHalf), high + trim, 0.103),
      front.P(u * (1 + trim / doorHalf), low + trim, 0.103),
      stone,
    );
  }
  for (const s of [-1, 1]) {
    const inside = s * doorHalf;
    const outside = s * (doorHalf + doorway.trim);
    const jamb = [
      front.P(inside, threshold, depth),
      front.P(inside, spring, depth),
      front.P(inside, spring),
      front.P(inside, threshold),
    ];
    quad4(out, 'stone', ...(s < 0 ? jamb : jamb.reverse()), weathered);
    box(
      'stone',
      front,
      Math.min(inside, outside),
      Math.max(inside, outside),
      0,
      spring + doorway.trim,
      -0.022,
      0.103,
      stone,
    );
    if (tier > 0) {
      const middle = doorHalf * s * 0.5;
      const doorPanels = doorway.lattice
        ? [[0.3, 0.91]]
        : [
            [0.3, 0.92],
            [1.24, spring - 0.22],
          ];
      for (const [low, high] of doorPanels) {
        panel(
          'timber',
          front,
          middle - doorHalf * 0.32,
          middle + doorHalf * 0.32,
          low,
          high,
          depth + 0.006,
          dark,
        );
        panel(
          'timber',
          front,
          middle - doorHalf * 0.27,
          middle + doorHalf * 0.27,
          low + 0.07,
          high - 0.07,
          depth + 0.011,
          doorColor,
        );
      }
      if (doorway.lattice) {
        const rowHeight = (spring - 1.25) / 5;
        for (let row = 0; row < 5; row++) {
          for (const offset of [-0.21, 0.21]) {
            const u = middle + doorHalf * offset;
            const y = 1.26 + row * rowHeight;
            panel(
              'recess',
              front,
              u - doorHalf * 0.12,
              u + doorHalf * 0.12,
              y,
              y + rowHeight * 0.6,
              depth + 0.007,
              dark,
            );
          }
        }
      }
    }
  }
  for (const { x, y, rx, ry, lobed } of ovals) {
    const count = tier === 0 ? 8 : 18;
    const point = (theta, size, face) => {
      const lobe = lobed ? 1 - 0.14 * Math.cos(4 * theta) : 1;
      return front.P(x + Math.cos(theta) * rx * size * lobe, y + Math.sin(theta) * ry * size, face);
    };
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count;
      const b = ((i + 1) * Math.PI * 2) / count;
      tri(out, 'recess', front.P(x, y, 0.014), point(a, 1, 0.014), point(b, 1, 0.014), dark);
      quad4(
        out,
        'stone',
        point(a, 1, 0.024),
        point(a, 1.33, 0.08),
        point(b, 1.33, 0.08),
        point(b, 1, 0.024),
        stone,
      );
    }
  }
  if (plaque.kind === 'rectangle') {
    box(
      'stone',
      front,
      -plaque.width * 0.5,
      plaque.width * 0.5,
      plaque.y,
      plaque.y + plaque.height,
      0.01,
      0.095,
      weathered,
    );
    panel(
      'stone',
      front,
      -plaque.width * 0.42,
      plaque.width * 0.42,
      plaque.y + 0.045,
      plaque.y + plaque.height - 0.045,
      0.102,
      stone,
    );
  } else {
    const outline = [
      [-0.5, 0],
      [0.5, 0],
      [0.48, 0.52],
      [0.36, 0.69],
      [0.2, 0.72],
      [0.15, 1],
      [-0.15, 1],
      [-0.2, 0.72],
      [-0.36, 0.69],
      [-0.48, 0.52],
    ];
    for (let i = 0; i < outline.length; i++) {
      const [a, h] = outline[i];
      const [b, H] = outline[(i + 1) % outline.length];
      tri(
        out,
        'stone',
        front.P(0, plaque.y + plaque.height * 0.4, 0.15),
        front.P(a * plaque.width, plaque.y + h * plaque.height, 0.075),
        front.P(b * plaque.width, plaque.y + H * plaque.height, 0.075),
        stone,
      );
    }
    if (plaque.kind === 'rococo') {
      // Raised relief around the recessed inscription tablet follows the soapstone profile.
      const center = plaque.y + plaque.height * 0.43;
      for (const sign of [-1, 1]) {
        for (const [dx, dy] of [
          [0.4, 0.16],
          [0.43, 0.41],
          [0.29, 0.66],
          [0.16, 0.82],
        ]) {
          const u = sign * plaque.width * dx;
          const h = plaque.y + plaque.height * dy;
          tri(
            out,
            'stone',
            front.P(u - 0.09, h, 0.15),
            front.P(u + 0.09, h + 0.07, 0.16),
            front.P(u - 0.03, h + 0.16, 0.18),
            stone,
          );
        }
      }
      panel(
        'stone',
        front,
        -plaque.width * 0.27,
        plaque.width * 0.27,
        center - plaque.height * 0.19,
        center + plaque.height * 0.19,
        0.155,
        weathered,
      );
    }
  }
  for (const [a, b, low, high, inner, outer] of steps) {
    box('stone', front, a, b, low, high, inner, outer, stone);
  }

  const seat = cornice + 0.19;
  const tip = seat + cap.rise;
  const roofPoint = (angle, ringIndex) => {
    const q = ((ringIndex / p.courses) * Math.PI) / 2;
    const curve = Math.pow(Math.cos(q), cap.shoulder);
    const squash = (v) => Math.sign(v) * Math.pow(Math.abs(v), cap.plan);
    return vertex(
      (halfWidth - cap.inset) * curve * squash(Math.cos(angle)),
      seat + cap.rise * Math.sin(q),
      (halfLength - cap.inset) * curve * squash(Math.sin(angle)),
    );
  };
  for (let i = 0; i < p.roof; i++) {
    const a = (i * Math.PI * 2) / p.roof;
    const b = ((i + 1) * Math.PI * 2) / p.roof;
    for (let j = 0; j < p.courses - 1; j++) {
      quad4(
        out,
        'plaster',
        roofPoint(a, j),
        roofPoint(a, j + 1),
        roofPoint(b, j + 1),
        roofPoint(b, j),
        capColor,
      );
    }
    tri(
      out,
      'plaster',
      roofPoint(a, p.courses - 1),
      vertex(0, tip, 0),
      roofPoint(b, p.courses - 1),
      capColor,
    );
  }
  lathe(
    out,
    'iron',
    [0, 0],
    [
      [tip, 0.18, 0.18],
      [tip + 0.19, 0.15, 0.15],
      [tip + 0.32, 0.071, 0.071],
      [tip + 0.63, 0.029, 0.029],
    ],
    p.stone,
    iron,
  );
  box('iron', body, -0.19, 0.19, tip + 0.36, tip + 0.42, -0.027, 0.027, iron);
}
