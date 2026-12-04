/**
 * 'attraction_sculpture_figure': The Reader, an original garden bronze. A reader with hair
 * gathered at the nape bends over the bright leaves of a book. The long, empty stretch of
 * bench beside the reader shares a single low granite plinth.
 */
import './install-deterministic-math.mjs';
import { linear, prism, sweep, triangle } from './attraction-structure-kit.mjs';

const palette = {
  bronze: '#6d5a3a',
  patina: '#60624c',
  worn: '#b08a4e',
  granite: '#b9b4aa',
};
const color = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const readerX = 0.58;

// Apply the same rotation to positions and normals when posing a finished casting.
function framed(out, rotate, point) {
  const result = {};
  for (const method of ['addQuad', 'addTriangle']) {
    result[method] = (component, ref, points, normal, uv, paint) =>
      out[method](component, ref, points.map(point), rotate(normal), uv, paint);
  }
  return result;
}

// A section is [x relative to the reader, y, z, half-width, half-depth, pitch in degrees].
// Pitch turns the normal of the section from up toward the front. Rotating the sections
// through the bends keeps the elbow and kneecap continuous with the adjoining limbs.
function casting(out, sections, tint, sides = 16) {
  const rings = sections.map(([x, y, z, width, depth, pitch = 0]) => {
    const angle = (pitch * Math.PI) / 180;
    return Array.from({ length: sides }, (_, i) => {
      const theta = (i * 2 * Math.PI) / sides;
      const offset = -depth * Math.sin(theta);
      return [
        readerX + x + width * Math.cos(theta),
        y - offset * Math.sin(angle),
        z + offset * Math.cos(angle),
      ];
    });
  });
  const face = (a, b, c, paint) => triangle(out, 'bronze', [a, b, c], paint);
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      const paint = typeof tint === 'function' ? tint(j, ((i + 0.5) * 2 * Math.PI) / sides) : tint;
      const a = rings[j][i],
        b = rings[j][next];
      const c = rings[j + 1][next],
        d = rings[j + 1][i];
      face(a, b, c, paint);
      face(a, c, d, paint);
    }
  }
  for (const j of [0, rings.length - 1]) {
    const [x, y, z] = sections[j];
    const center = [readerX + x, y, z];
    const paint = typeof tint === 'function' ? tint(j, 0) : tint;
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      face(center, rings[j][j === 0 ? next : i], rings[j][j === 0 ? i : next], paint);
    }
  }
}

function bench(out) {
  prism(
    out,
    'stone',
    [
      [-1.34, -0.6],
      [1.34, -0.6],
      [1.4, -0.54],
      [1.4, 0.54],
      [1.34, 0.6],
      [-1.34, 0.6],
      [-1.4, 0.54],
      [-1.4, -0.54],
    ],
    -0.3,
    0.1,
    color.granite,
  );

  // Cast end standards branch under the seat and continue behind the back rails.
  for (const x of [-0.96, 0.96]) {
    sweep(
      out,
      'bronze',
      [
        [-0.42, 0.094],
        [-0.31, 0.094],
        [-0.255, 0.34],
        [-0.13, 0.406],
        [0.006, 0.34],
        [0.067, 0.094],
        [0.16, 0.094],
        [0.105, 0.39],
        [0.095, 0.448],
        [-0.32, 0.448],
        [-0.405, 0.927],
        [-0.45, 0.917],
        [-0.39, 0.443],
        [-0.363, 0.34],
      ],
      x - 0.039,
      x + 0.039,
      color.bronze,
    );
  }
  sweep(
    out,
    'bronze',
    [
      [-0.36, 0.435],
      [-0.344, 0.414],
      [0.104, 0.414],
      [0.129, 0.427],
      [0.14, 0.449],
      [0.135, 0.466, 'bronze', color.worn],
      [0.112, 0.48, 'bronze', blend(color.bronze, color.worn, 0.72)],
      [-0.342, 0.48],
      [-0.36, 0.464],
    ],
    -1.2,
    1.2,
    color.bronze,
  );
  for (const [z, y, height] of [
    [-0.378, 0.623, 0.09],
    [-0.409, 0.814, 0.136],
  ]) {
    sweep(
      out,
      'bronze',
      [
        [z - 0.03, y + 0.008],
        [z - 0.016, y],
        [z + 0.018, y + 0.008],
        [z + 0.023, y + height - 0.025],
        [z + 0.01, y + height],
        [z - 0.029, y + height - 0.003],
        [z - 0.043, y + height - 0.022],
      ],
      -1.19,
      1.19,
      blend(color.bronze, color.patina, 0.38),
    );
  }
}

function body(out) {
  // The oval hem spreads over the hips. The line from waist to shoulder blades rolls
  // forward into the narrower neck, leaving daylight beneath the chin.
  casting(
    out,
    [
      [0, 0.464, -0.105, 0.235, 0.16],
      [0, 0.49, -0.11, 0.305, 0.2],
      [0, 0.56, -0.12, 0.35, 0.223],
      [0, 0.68, -0.14, 0.36, 0.225],
      [-0.008, 0.83, -0.175, 0.3, 0.197],
      [-0.015, 1.02, -0.18, 0.25, 0.19],
      [-0.02, 1.21, -0.15, 0.273, 0.205, 5],
      [-0.018, 1.42, -0.1, 0.317, 0.223, 10],
      [-0.01, 1.58, -0.052, 0.347, 0.218, 14],
      [0, 1.67, -0.008, 0.32, 0.202, 20],
      [0, 1.73, 0.022, 0.232, 0.16, 26],
      [0, 1.765, 0.047, 0.136, 0.122, 30],
      [0, 1.83, 0.089, 0.109, 0.111, 32],
      [0, 1.923, 0.14, 0.114, 0.11, 33],
    ],
    color.bronze,
  );

  // A turned collar wraps the neck and falls forward in a single broad fold.
  casting(
    out,
    [
      [-0.009, 1.647, -0.006, 0.278, 0.236, 43],
      [-0.009, 1.651, -0.006, 0.296, 0.254, 43],
      [-0.006, 1.673, 0.004, 0.295, 0.255, 38],
      [-0.003, 1.73, 0.032, 0.228, 0.19, 35],
      [0, 1.783, 0.061, 0.157, 0.134, 33],
      [0, 1.793, 0.064, 0.137, 0.123, 33],
    ],
    blend(color.bronze, color.patina, 0.6),
  );

  // The narrow end of the tilted egg is the chin. The crown leads it toward the book.
  casting(
    out,
    [
      [0, 1.833, 0.208, 0.046, 0.068, 34],
      [0, 1.85, 0.2, 0.088, 0.113, 34],
      [0, 1.89, 0.19, 0.124, 0.151, 34],
      [0, 1.955, 0.199, 0.15, 0.177, 34],
      [-0.013, 2.031, 0.255, 0.168, 0.19, 42],
      [-0.023, 2.09, 0.305, 0.164, 0.173, 45],
      [-0.033, 2.143, 0.346, 0.145, 0.149, 46],
      [-0.042, 2.176, 0.38, 0.106, 0.11, 46],
      [-0.047, 2.197, 0.403, 0.065, 0.068, 46],
      [-0.05, 2.214, 0.422, 0.023, 0.022, 46],
    ],
    color.bronze,
  );
  casting(
    out,
    [
      [-0.015, 1.932, -0.023, 0.036, 0.049],
      [-0.015, 1.953, -0.018, 0.083, 0.075],
      [-0.018, 2.006, -0.009, 0.108, 0.094],
      [-0.018, 2.069, 0.009, 0.107, 0.097],
      [-0.018, 2.116, 0.028, 0.082, 0.077],
      [-0.017, 2.145, 0.052, 0.036, 0.041],
    ],
    blend(color.bronze, color.patina, 0.65),
  );
}

function limbs(out, side) {
  // The near knee is a little further forward and its patina has been rubbed away.
  const stagger = side === 1 ? 0.035 : -0.035;
  const paired = (sections) => sections.map(([x, y, z, ...rest]) => [x * side, y, z, ...rest]);
  casting(
    out,
    paired([
      [0.145, 0.645, -0.19, 0.13, 0.136, 88],
      [0.16, 0.651, -0.12, 0.175, 0.176, 85],
      [0.178, 0.665, 0.01, 0.176, 0.177, 82],
      [0.202, 0.69, 0.16, 0.147, 0.161, 80],
      [0.22, 0.716, 0.27 + stagger, 0.135, 0.145, 86],
      [0.23, 0.7, 0.335 + stagger, 0.13, 0.121, 108],
      [0.239, 0.66, 0.377 + stagger, 0.12, 0.108, 136],
      [0.24, 0.595, 0.379 + stagger, 0.108, 0.11, 172],
      [0.245, 0.505, 0.36 + stagger, 0.105, 0.111, 190],
      [0.252, 0.411, 0.334 + stagger, 0.111, 0.114, 193],
      [0.26, 0.299, 0.312 + stagger, 0.088, 0.087, 190],
      [0.266, 0.193, 0.307 + stagger, 0.069, 0.072, 180],
      [0.266, 0.15, 0.31 + stagger, 0.067, 0.067, 180],
    ]),
    (band, theta) => {
      const wear = [0, 0, 0, 0.15, 0.75, 1, 0.65, 0.1][band] ?? 0;
      return blend(color.bronze, color.worn, side === 1 ? wear * Math.max(0, Math.sin(theta)) : 0);
    },
  );
  casting(
    out,
    paired([
      [0.276, 0.097, 0.391 + stagger, 0.09, 0.154],
      [0.278, 0.121, 0.393 + stagger, 0.101, 0.163],
      [0.276, 0.152, 0.39 + stagger, 0.1, 0.158],
      [0.271, 0.182, 0.365 + stagger, 0.088, 0.133],
      [0.267, 0.219, 0.324 + stagger, 0.077, 0.088],
      [0.266, 0.238, 0.309 + stagger, 0.063, 0.071],
    ]),
    color.patina,
  );

  casting(
    out,
    paired([
      [0.231, 1.667, -0.021, 0.067, 0.083, 168],
      [0.278, 1.624, -0.002, 0.101, 0.117, 164],
      [0.307, 1.535, 0.027, 0.118, 0.132, 162],
      [0.323, 1.394, 0.079, 0.108, 0.114, 160],
      [0.333, 1.237, 0.135, 0.096, 0.105, 157],
      [0.328, 1.076, 0.195, 0.09, 0.098, 152],
      [0.31, 0.957, 0.244, 0.088, 0.087, 144],
      [0.287, 0.909, 0.278, 0.087, 0.076, 106],
      [0.264, 0.912, 0.327, 0.082, 0.071, 73],
      [0.25, 0.942, 0.368, 0.076, 0.069, 54],
      [0.237, 0.998, 0.42, 0.061, 0.056, 46],
      [0.23, 1.052, 0.456, 0.048, 0.048, 35],
    ]),
    color.bronze,
  );
  casting(
    out,
    paired([
      [0.231, 1.023, 0.446, 0.038, 0.041, 34],
      [0.232, 1.059, 0.467, 0.059, 0.056, 30],
      [0.234, 1.108, 0.483, 0.064, 0.056, 23],
      [0.225, 1.154, 0.49, 0.048, 0.046, 15],
      [0.211, 1.177, 0.484, 0.018, 0.028, 8],
    ]),
    blend(color.bronze, color.worn, 0.48),
  );
}

function book(out) {
  // End-on outline of an open binding, including both boards, page blocks and gutter.
  // Sweep in book space, then tilt the entire volume toward the reader's bowed head.
  const leaf = [
    [-0.26, 0.091],
    [-0.012, -0.01],
    [0.012, -0.01],
    [0.26, 0.091],
    [0.259, 0.102],
    [0.249, 0.1],
    [0.246, 0.127],
    [0.178, 0.109],
    [0.087, 0.081],
    [0.029, 0.052],
    [0, 0.029],
    [-0.033, 0.058],
    [-0.1, 0.09],
    [-0.184, 0.118],
    [-0.247, 0.13],
    [-0.25, 0.101],
    [-0.26, 0.103],
  ];
  // The kit's extrusion X is the book's length, and profile Z is its width.
  const tilt = (48 * Math.PI) / 180;
  const s = Math.sin(tilt),
    c = Math.cos(tilt);
  const rotate = ([length, height, width]) => [
    -width,
    height * c + length * s,
    length * c - height * s,
  ];
  const point = (p) => {
    const [x, y, z] = rotate(p);
    return [readerX + x, 1.081 + y, 0.459 + z];
  };
  const binding = framed(out, rotate, point);
  const board = blend(color.bronze, color.worn, 0.65);
  sweep(
    binding,
    'bronze',
    leaf.map(([x, y], i) => [x, y, 'bronze', i >= 6 && i <= 15 ? color.worn : board]),
    -0.157,
    0.157,
    color.bronze,
    { capColor: blend(color.bronze, color.worn, 0.6) },
  );
}

function build(out) {
  bench(out);
  const yaw = (-12 * Math.PI) / 180;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const rotate = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
  const seated = framed(out, rotate, ([x, y, z]) => {
    const [dx, height, dz] = rotate([x - readerX, y, z]);
    return [readerX + dx, height, dz - 0.038];
  });
  body(seated);
  limbs(seated, -1);
  limbs(seated, 1);
  book(seated);
}

export const sculptureFigure = {
  id: 'attraction_sculpture_figure',
  recipe: 'attraction-sculpture-figure-model.mjs',
  title: 'The Reader',
  category: 'sculpture',
  brief:
    'A larger-than-life bronze reader leans over a splayed book, elbows resting on the thighs. A polished seat edge invites a visitor onto the empty half of the bench.',
  origin:
    'Y=0 is the ground at the center of the granite base. The footing reaches −0.30 m and the reader faces +Z.',
  scaleBasis:
    'A 2.4 × 0.5 m seat at Y=0.48 m, with a 0.95 m back, stands on a 2.8 × 1.2 m granite base rising 0.10 m. The crown reaches about 2.25 m.',
  palette,
  surfaces: {
    bronze: { name: 'reader-cast-bronze', slot: 'trim', roughness: 0.45, metallic: 0.85 },
    stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
  },
  maxRelief: 0.3,
  hostPlacement: {
    overrideSize: [7, 6],
    surface: 'grass',
    notes: 'Place at full scale with a clear approach to the seat from +Z and the open end at −X.',
  },
  limits: 'Static sculpture with the pose, book and bench cast in place.',
  qaCameras: [
    { name: 'eye-30m', position: [5, 1.7, 29.6], lookAt: [0, 1.04, 0] },
    { name: 'seated', position: [0.78, 1.65, 3], lookAt: [0.04, 1.08, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
