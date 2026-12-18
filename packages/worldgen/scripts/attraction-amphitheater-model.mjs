/**
 * 'attraction_amphitheater': a park theatre with a fluted white acoustic shell sprung from
 * a common rear footing. A timber platform faces a paved orchestra and a fan of lawn seats.
 */
import './install-deterministic-math.mjs';
import { box, linear, triangle, tube } from './attraction-structure-kit.mjs';
import { tubePath } from './structure-mesh.mjs';

const palette = {
  shell: '#f4f2ec',
  soffit: '#d9dcdd',
  joint: '#bac1bd',
  timber: '#a8784a',
  board: '#ac7e52',
  reveal: '#805c40',
  stone: '#c9c2b3',
  paving: '#bdb5a6',
  coping: '#d8d1c2',
  course: '#aaa392',
  grass: '#6f9a4a',
  bank: '#779751',
  rig: '#565e60',
  lamp: '#ffe2a8',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const footing = -0.55;
const focusZ = -4;
const bankToe = 19.7;
const stageFront = focusZ - 1.5;
const radians = (degrees) => (degrees * Math.PI) / 180;

// Vertex order is the outside winding. Splitting at the diagonal also gives each half of
// a folded shell panel its own face normal.
function face(out, part, tint, a, b, d, e) {
  triangle(out, part, [a, b, d], tint);
  triangle(out, part, [a, d, e], tint);
}

function polar(degrees, radius, y) {
  const a = radians(degrees);
  return [radius * Math.sin(a), y, focusZ + radius * Math.cos(a)];
}

// Trace the exposed cross-section from the orchestra to the foot of the planted bank.
// Each entry assigns the finish of the face arriving at it.
function fanProfile(aisle, gate = false) {
  const profile = [
    [0, 0.035],
    [4.72, 0.035, 'stone', c.paving],
    [5, 0.035, 'stone', c.coping],
  ];
  for (let row = 0; row < 7; row++) {
    const r = 5 + row;
    const y = (row + 1) * 0.4;
    if (aisle) {
      const start = row === 0 ? 0.035 : row * 0.4;
      profile.push(
        [r + 0.12, start + (y - start) * 0.12, 'stone', c.coping],
        [r + 1, y, 'stone', c.paving],
      );
    } else {
      profile.push(
        [r, y, 'stone', c.stone],
        [r + 0.12, y, 'stone', c.coping],
        [r + 1, y, 'turf', c.grass],
      );
    }
  }
  profile.push(
    [12.17, 2.8, 'stone', c.coping],
    [13.83, 2.8, 'stone', c.paving],
    [14, 2.8, 'stone', c.coping],
  );
  if (gate) profile.push([14.36, 2.8, 'stone', c.coping]);
  else
    profile.push(
      [14, 3.26, 'stone', c.stone],
      [14, 3.31, 'stone', c.course],
      [14, 3.41, 'stone', c.coping],
      [14.04, 3.45, 'stone', c.coping],
      [14.32, 3.45, 'stone', c.coping],
      [14.36, 3.41, 'stone', c.coping],
      [14.36, 3.31, 'stone', c.coping],
      [14.36, 3.26, 'stone', c.course],
      [14.36, 2.8, 'stone', c.stone],
    );
  const finish = gate ? ['stone', c.paving] : ['turf', c.bank];
  profile.push(
    [14.62, 2.69, ...finish],
    [19.44, 0.14, ...finish],
    [bankToe, 0.035, ...(gate ? ['stone', c.coping] : finish)],
    [bankToe, footing, 'stone', c.stone],
  );
  return profile;
}

function fanSector(out, start, end, profile) {
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1];
    const [r1, y1, part, tint] = profile[i];
    const a = polar(start, r0, y0),
      b = polar(start, r1, y1);
    const d = polar(end, r1, y1),
      e = polar(end, r0, y0);
    triangle(out, part, [a, b, d], tint);
    if (r0 > 0) triangle(out, part, [a, d, e], tint);
  }
  triangle(
    out,
    'stone',
    [polar(start, 0, footing), polar(end, bankToe, footing), polar(start, bankToe, footing)],
    c.stone,
  );
}

function fanEnd(out, sign, profile) {
  // Leave the two-metre concourse end open where its approach ramp joins.
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1],
      [r1, y1] = profile[i];
    if (r1 === r0 || (r0 >= 12 && r1 <= 14)) continue;
    const corners = [
      [r0, footing],
      [r0, y0],
      [r1, y1],
      [r1, footing],
    ].map(([r, y]) => polar(90 * sign, r, y));
    if (sign < 0) corners.reverse();
    face(out, 'stone', c.stone, ...corners);
  }
}

function gateJamb(out, angle) {
  // Close the three strips across the bevelled parapet wherever it meets the entry path.
  for (const [r0, y0, r1, y1] of [
    [14, 3.41, 14.04, 3.45],
    [14.04, 3.45, 14.32, 3.45],
    [14.32, 3.45, 14.36, 3.41],
  ]) {
    const points = [
      [r0, 2.8],
      [r0, y0],
      [r1, y1],
      [r1, 2.8],
    ].map(([r, y]) => polar(angle, r, y));
    if (angle > 0) points.reverse();
    face(out, 'stone', c.stone, ...points);
  }
}

function aisleCheek(out, angle, aisleOnRight) {
  for (let row = 0; row < 7; row++) {
    const r = 5 + row,
      top = (row + 1) * 0.4;
    const corners = [
      polar(angle, r, row === 0 ? 0.035 : row * 0.4),
      polar(angle, r, top),
      polar(angle, r + 1, top),
    ];
    if (!aisleOnRight) corners.reverse();
    triangle(out, 'stone', corners, c.stone);
  }
}

function approaches(out, sign) {
  const inner = sign * 12,
    outer = sign * 14,
    footZ = focusZ - 6.8;
  const z = [footZ, footZ + 0.22, focusZ - 0.22, focusZ];
  const height = (v) => 0.035 + ((v - footZ) * (2.8 - 0.035)) / 6.8;
  const panel = (points, tint) => {
    if (sign < 0) points.reverse();
    face(out, 'stone', tint, ...points);
  };
  for (let i = 1; i < z.length; i++) {
    const a = z[i - 1],
      b = z[i],
      h = height(a),
      k = height(b);
    panel(
      [
        [inner, h, a],
        [inner, k, b],
        [outer, k, b],
        [outer, h, a],
      ],
      i === 2 ? c.paving : c.coping,
    );
    panel(
      [
        [inner, footing, a],
        [inner, footing, b],
        [inner, k, b],
        [inner, h, a],
      ],
      c.stone,
    );
    panel(
      [
        [outer, h, a],
        [outer, k, b],
        [outer, footing, b],
        [outer, footing, a],
      ],
      c.stone,
    );
  }
  panel(
    [
      [inner, footing, footZ],
      [inner, height(footZ), footZ],
      [outer, height(footZ), footZ],
      [outer, footing, footZ],
    ],
    c.stone,
  );
  panel(
    [
      [inner, footing, footZ],
      [outer, footing, footZ],
      [outer, footing, focusZ],
      [inner, footing, focusZ],
    ],
    c.stone,
  );
}

function auditorium(out) {
  const seats = fanProfile(false),
    aisle = fanProfile(true),
    gate = fanProfile(true, true);
  const cuts = [-90, -60, -48, -6, 6, 48, 60, 90];
  for (let bay = 0; bay < cuts.length - 1; bay++) {
    const start = cuts[bay],
      span = cuts[bay + 1] - start;
    const count = Math.ceil(span / 10);
    const profile = bay === 3 ? gate : bay % 2 ? aisle : seats;
    for (let i = 0; i < count; i++)
      fanSector(out, start + (span * i) / count, start + (span * (i + 1)) / count, profile);
    if (bay > 0) aisleCheek(out, start, bay % 2 === 1);
  }
  gateJamb(out, -6);
  gateJamb(out, 6);
  for (const sign of [-1, 1]) {
    fanEnd(out, sign, seats);
    approaches(out, sign);
  }
}

function stage(out) {
  // Side access slopes across X from a low threshold onto the right side of the deck.
  const back = stageFront - 8,
    deck = 1.1,
    tip = 10.6;
  const rampStart = 21,
    rampEnd = 29;
  for (let i = 0; i < 32; i++) {
    const a = back + i / 4,
      b = a + 0.25;
    const board = i % 3 === 0 ? c.board : c.timber;
    face(out, 'timber', board, [-7, deck, a], [-7, deck, b], [7, deck, b], [7, deck, a]);
    if (i >= rampStart && i < rampEnd)
      face(out, 'timber', board, [7, deck, a], [7, deck, b], [tip, 0.035, b], [tip, 0.035, a]);
  }
  // The wood has individual boards. The stone base only changes section at the ramp.
  face(
    out,
    'stone',
    c.stone,
    [-7, footing, back],
    [-7, footing, stageFront],
    [-7, deck, stageFront],
    [-7, deck, back],
  );
  for (const [start, end, endX, endY] of [
    [0, rampStart, 7, deck],
    [rampStart, rampEnd, tip, 0.035],
    [rampEnd, 32, 7, deck],
  ]) {
    const a = back + start / 4,
      b = back + end / 4;
    face(
      out,
      'stone',
      c.stone,
      [endX, endY, a],
      [endX, endY, b],
      [endX, footing, b],
      [endX, footing, a],
    );
    face(
      out,
      'stone',
      c.stone,
      [-7, footing, a],
      [endX, footing, a],
      [endX, footing, b],
      [-7, footing, b],
    );
  }
  for (const i of [rampStart, rampEnd]) {
    const z = back + i / 4;
    const end = [
      [7, footing, z],
      [7, deck, z],
      [tip, 0.035, z],
      [tip, footing, z],
    ];
    if (i === rampEnd) end.reverse();
    face(out, 'stone', c.stone, ...end);
  }
  face(
    out,
    'stone',
    c.stone,
    [-7, footing, back],
    [-7, deck, back],
    [7, deck, back],
    [7, footing, back],
  );
  const bands = [
    [footing, c.stone],
    [0.16, c.stone],
    [0.4, c.timber],
    [0.43, c.reveal],
    [0.71, c.board],
    [0.74, c.reveal],
    [1.01, c.timber],
    [deck, c.board],
  ];
  for (let i = 1; i < bands.length; i++) {
    const y = bands[i - 1][0],
      [h, tint] = bands[i];
    face(
      out,
      i === 1 ? 'stone' : 'timber',
      tint,
      [-7, y, stageFront],
      [7, y, stageFront],
      [7, h, stageFront],
      [-7, h, stageFront],
    );
  }
}

// Seven fluted panels fan out from a narrower heel. Each has a raised crown and two
// short bevels at the joint. The same grid closes the lip, heel and two exposed sides.
const petals = 7,
  stations = 12;
function shellPoint(bay, fraction, station, inside) {
  const u = (2 * (bay + fraction)) / petals - 1;
  const t = (station * Math.PI) / (2 * stations);
  const s = Math.sin(t),
    arc = 1 - Math.cos(t);
  const flute = Math.sin(Math.PI * fraction);
  const thickness = inside ? 0.25 : 0;
  const fold = (0.12 + 0.28 * s) * flute - thickness;
  return [
    u * (5.8 + 2.55 * s),
    footing + (9.55 - 4.0 * u * u + fold) * s,
    stageFront - 10 + (9.25 - 1.25 * u * u) * arc - fold * Math.cos(t),
  ];
}

function bandshell(out) {
  const folds = [0, 0.1, 0.5, 0.9, 1];
  for (let bay = 0; bay < petals; bay++) {
    for (let j = 1; j < folds.length; j++) {
      const left = folds[j - 1],
        right = folds[j];
      for (let n = 0; n < stations; n++) {
        const skin = (inside) =>
          [
            [left, n],
            [left, n + 1],
            [right, n + 1],
            [right, n],
          ].map(([f, k]) => shellPoint(bay, f, k, inside));
        const outer = skin(false),
          inner = skin(true);
        face(out, 'shell', c.shell, ...outer);
        face(
          out,
          'shell',
          j === 1 || j === folds.length - 1 ? c.joint : c.soffit,
          ...[...inner].reverse(),
        );
        if (n === 0) face(out, 'shell', c.soffit, outer[0], outer[3], inner[3], inner[0]);
        if (n === stations - 1) face(out, 'shell', c.shell, outer[2], outer[1], inner[1], inner[2]);
        if (bay === 0 && j === 1)
          face(out, 'shell', c.shell, outer[1], outer[0], inner[0], inner[1]);
        if (bay === petals - 1 && j === folds.length - 1)
          face(out, 'shell', c.shell, outer[3], outer[2], inner[2], inner[3]);
      }
    }
  }
}

function lighting(out) {
  // A bowed Warren truss hangs just behind the scalloped lip on four pairs of drops.
  const z = stageFront - 3.15;
  const rail = (i, lower) => {
    const x = (i - 7) * 0.93;
    return [x, 7.67 - 0.043 * x * x - (lower ? 0.38 : 0), z + (lower ? 0.14 : 0)];
  };
  for (const lower of [false, true])
    tubePath(
      out,
      'shell',
      Array.from({ length: 15 }, (_, i) => rail(i, lower)),
      0.068,
      c.rig,
      8,
    );
  for (let i = 0; i < 14; i++)
    tube(out, 'shell', rail(i, i % 2 === 0), rail(i + 1, i % 2 !== 0), 0.045, c.rig);
  for (const i of [0, 5, 9, 14]) {
    const [x, y] = rail(i, false);
    tube(out, 'shell', rail(i, true), [x, y, z], 0.052, c.rig);
    // Pick the actual soffit facet above the upper chord for the drop attachment.
    const n = stations - 2,
      width = shellPoint(petals - 1, 1, n, true)[0];
    const panel = ((x / width + 1) * petals) / 2,
      bay = Math.floor(panel);
    const anchor = shellPoint(bay, panel - bay, n, true);
    tube(out, 'shell', [x, y, z], [x, anchor[1] + 0.09, anchor[2]], 0.055, c.rig);
  }
  for (const i of [1, 3, 5, 7, 9, 11, 13]) {
    const [x, y, d] = rail(i, true);
    const pivot = [x, y - 0.34, d];
    tubePath(
      out,
      'shell',
      [
        [x - 0.19, y - 0.34, d],
        [x - 0.19, y, d],
        [x + 0.19, y, d],
        [x + 0.19, y - 0.34, d],
      ],
      0.04,
      c.rig,
      6,
    );
    box(out, 'shell', [x - 0.17, y - 0.5, d - 0.19], [x + 0.17, y - 0.19, d + 0.15], c.rig);
    tube(out, 'shell', pivot, [x, y - 0.49, d + 0.24], 0.16, c.rig, 8);
    tube(out, 'lamp', [x, y - 0.477, d + 0.23], [x, y - 0.5, d + 0.255], 0.134, c.lamp, 8);
  }
}

function build(out) {
  auditorium(out);
  stage(out);
  bandshell(out);
  lighting(out);
}

export const amphitheater = {
  id: 'attraction_amphitheater',
  recipe: 'attraction-amphitheater-model.mjs',
  title: 'Open-air park amphitheater',
  category: 'amphitheater',
  brief:
    'Seven white flutes arch over a timber stage and its suspended lighting truss. A paved half-circle opens onto seven tiers of grass seating divided by three stone aisles.',
  origin:
    'The origin is at grade near the middle of the footprint. Footings reach Y=-0.55 m and the stage opens toward the gate at +Z.',
  scaleBasis:
    'The 14 × 8 m stage stands 1.1 m high. The orchestra is 10 m across, each 1 m lawn terrace rises 0.4 m, and the 2 m upper walk returns to grade on two 6.8 m runs.',
  palette,
  surfaces: {
    shell: { graph: 'concrete_plain', slot: 'roof', roughness: 0.78, metallic: 0 },
    timber: {
      graph: 'wood_plain',
      slot: 'trim',
      roughness: 0.82,
      metallic: 0,
      projection: 'long-edge',
    },
    stone: {
      graph: 'stone_ashlar',
      slot: 'foundation',
      roughness: 0.89,
      metallic: 0,
      projection: 'courses',
    },
    turf: { name: 'amphitheater_turf', slot: 'foundation', roughness: 0.95, metallic: 0 },
    lamp: {
      name: 'amphitheater_lamp',
      slot: 'trim',
      roughness: 0.48,
      metallic: 0,
      extras: { molenNightLight: { kind: 'lamp', color: '#ffe2a8' } },
    },
  },
  maxRelief: 0.6,
  hostPlacement: {
    overrideSize: [44, 36],
    surface: 'grass',
    notes:
      'Place at metre scale with the gate on +Z. Keep both sides clear for access to the upper concourse. The performance deck is centred at [0, 1.1, -9.5].',
  },
  limits: 'Static architecture and fixtures. The host supplies performers, audience and show cues.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 4.1, -6] },
    { name: 'from-the-seats', position: [1.3, 2.8, 4.4], lookAt: [0, 3.4, -9.5] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.52, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
