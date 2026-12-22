/** Flight deck of the Beech 18, after the Smithsonian's photograph of N522B, a D18S
 * (NASM2016-03584, Dane Penland, CC0): one dense black panel with the radio controls in its raised
 * middle, green shelves of switches under it, a green pedestal, padded green walls, flat riveted
 * window posts and an olive cloth roof. Panel width checked against Beech Detail Specification
 * 131: 45.75 inches. The photograph is a perspective reference, not a surveyed drawing. */
import {
  cardGyro,
  engineTwin,
  evenSweep,
  fixedDial,
  fused,
  paneFrame,
  ribbon,
} from './classic-twin.mjs';
import { lathe, partPalette, place, roundedBox, tube } from './cockpit-parts.mjs';
import { crewSeat, cushion, strap } from './cockpit-seats.mjs';
import { hood } from './console-panels.mjs';
import { controlPlate, frame, knob, lamp, legend, rule, toggle } from './control-plates.mjs';
import { consoleBlock, headliner, surface } from './ga-interior.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import { beveledBox, detailKit, group, mat, sheet, T } from './mesh-kit.mjs';
import { raisedPlate } from './utility-cabin.mjs';

const BLACK = '#1b1e20',
  STEEL = '#8a9294',
  ROD = '#5d6567',
  DARK_STEEL = '#434a4c',
  RUBBER = '#191c1e',
  BROWN = '#482a1c',
  MAROON = '#5a2420',
  AMBER = '#ad7724',
  TAN = '#8c6b42',
  IVORY = '#bdb7a2',
  RED = '#a8352b',
  PAINT = '#4a5b50',
  PLATE = '#2f3537';

/** The Beech "butterfly" control wheel: one moulded rim that dips to the hub from two tall round
 * lobes, a flat plate with two openings across its middle. About 0.37 m wide, scaled from the
 * photograph against the panel. Hub at the origin, facing -Z. */
function butterflyWheel(w, rim) {
  const shape = [
    [0, 0.044],
    [0.066, 0.062],
    [0.132, 0.1],
    [0.168, 0.092],
    [0.184, 0.028],
    [0.184, -0.028],
    [0.168, -0.092],
    [0.132, -0.1],
    [0.066, -0.062],
    [0, -0.044],
  ];
  const loop = [
    ...shape,
    ...shape
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const points = new T.CatmullRomCurve3(
    loop.map(([x, y]) => new T.Vector3(x, y, 0)),
    true,
    'centripetal',
  )
    .getSpacedPoints(36)
    .slice(0, 36)
    .map((p) => p.toArray());
  w.add(tube(points, 0.0145, 8, true), rim);
  // Thicker where the hands hold it.
  for (const s of [-1, 1])
    w.add(
      tube(
        [
          [s * 0.1765, -0.066, 0],
          [s * 0.1845, -0.028, 0],
          [s * 0.1845, 0.028, 0],
          [s * 0.1765, 0.066, 0],
        ],
        0.0168,
        8,
      ),
      rim,
    );
  const plate = new T.Shape(
    [
      [0.1, 0.075],
      [0, 0.044],
      [-0.1, 0.075],
      [-0.1, -0.075],
      [0, -0.044],
      [0.1, -0.075],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  for (const s of [-1, 1]) {
    const hole = new T.Path();
    hole.absarc(s * 0.068, 0, 0.026, 0, 2 * Math.PI, true);
    plate.holes.push(hole);
  }
  w.add(
    new T.ExtrudeGeometry(plate, { depth: 0.006, bevelEnabled: false, curveSegments: 6 }),
    DARK_STEEL,
    [0, 0, -0.003],
  );
  w.add(
    lathe(
      [
        [0, -0.03],
        [0.03, -0.03],
        [0.043, -0.01],
        [0.043, 0.01],
        [0.036, 0.018],
        [0, 0.018],
      ],
      14,
    ).rotateX(-Math.PI / 2),
    BLACK,
  );
  w.add(new T.CircleGeometry(0.03, 14).rotateY(Math.PI), STEEL, [0, 0, -0.0185]);
}

/** Beech rudder pedal: a curved, ribbed alloy plate with the toe-brake lip across its top, on an
 * arm that runs down into the floor. Origin at the middle of the plate. */
function beechPedal(p) {
  const radius = 0.11,
    arc = Array.from({ length: 6 }, (_, i) => -0.72 + (i * 1.44) / 5),
    at = (a, r) => [-r * Math.cos(a) + radius, r * Math.sin(a)],
    section = new T.Shape(
      [...arc.map((a) => at(a, radius)), ...arc.toReversed().map((a) => at(a, radius - 0.006))].map(
        ([z, y]) => new T.Vector2(z, y),
      ),
    );
  p.add(
    new T.ExtrudeGeometry(section, { depth: 0.108, bevelEnabled: false })
      .rotateY(-Math.PI / 2)
      .translate(0.054, 0, 0),
    STEEL,
  );
  // Moulded ribs, running with the foot.
  for (let i = 0; i < 6; i++)
    for (let k = 0; k < 3; k++) {
      const a = -0.48 + k * 0.48,
        [z, y] = at(a, radius + 0.001);
      p.box([0.005, 0.054, 0.004], [-0.04 + i * 0.016, y, z], DARK_STEEL, [a, 0, 0]);
    }
  p.add(roundedBox([0.076, 0.03, 0.008], 0.008, 1), STEEL, [0, 0.092, 0.03], [0.5, 0, 0]);
  p.bar([0, -0.02, 0.012], [0, -0.13, 0.05], 0.0095, DARK_STEEL, 8);
}

/** Convert stations authored in the cockpit group's frame into the model frame that
 * completeCockpitControls expects (the airframe sits pitched on its tail wheel). */
export function cockpitFrameStations(root, cabin, stations) {
  root.updateMatrixWorld(true);
  const frame = root.matrixWorld.clone().invert().multiply(cabin.matrixWorld),
    turn = new T.Quaternion();
  frame.decompose(new T.Vector3(), turn, new T.Vector3());
  return stations.map((station) => {
    const local = new T.Quaternion().setFromEuler(new T.Euler(...(station.rotation ?? [0, 0, 0])));
    const e = new T.Euler().setFromQuaternion(turn.clone().multiply(local), 'XYZ');
    return {
      ...station,
      at: new T.Vector3(...station.at).applyMatrix4(frame).toArray(),
      rotation: [e.x, e.y, e.z],
    };
  });
}

/** `m` carries the airframe's materials and its shell in this cockpit's frame (beech-18.mjs). */
export function beech18Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Beech18-cockpit'),
    ins = instrumentGeometry(cabin, 'Beech18', { style: 'period' }),
    { bindings, derived } = ins,
    P = partPalette(),
    fixed = fused(cabin, { still: true });
  const green = mat('Beech18-cabin-green', PAINT),
    leather = mat('Beech18-leather', '#41524a', { roughness: 0.62 }),
    cloth = mat('Beech18-headliner', '#857a5c', { roughness: 0.95 }),
    tweed = mat('Beech18-tweed', '#5c5e49', { roughness: 0.95 }),
    liner = mat('Beech18-liner', '#aaa58a', { roughness: 0.85 }),
    // The matt cover over the panel; it takes the shared rubber finish (cockpit-materials).
    padding = mat('Beech18-padding', '#222a2b', { roughness: 0.92 }),
    webbing = mat('Beech18-webbing', '#33383a', { roughness: 0.95 }),
    black = P.panel;
  const deck = 0.93,
    back = 1.89,
    wall = m.skin,
    toEye = [0, 1.95, 2.3],
    mirrored = (half) => [
      ...half,
      ...half
        .slice(0, -1)
        .reverse()
        .map(([x, ...q]) => [-x, ...q]),
    ],
    plate = (parent, name, at, size, items, options = {}) =>
      controlPlate(parent, name, { at, size, items, colour: PLATE, density: 900, ...options }),
    row = (y, x0, names, options = {}) =>
      names.map((name, i) =>
        toggle(x0 + i * (options.step ?? 0.036), y, name, { size: 0.0058, max: 0.033, ...options }),
      );

  // ------------------------------------------------------------------ instrument panel
  // Scaled from the photograph (0.857 mm to a pixel of the panel's own width).
  const panelZ = 3,
    arch = mirrored([
      [0.583, 1.66],
      [0.581, 1.7],
      [0.568, 1.735],
      [0.54, 1.762],
      [0.5, 1.782],
      [0.4, 1.808],
      [0.318, 1.82],
      [0.3, 1.835],
      [0.286, 1.872],
      [0.262, 1.892],
      [0.225, 1.8975],
      [0, 1.8975],
    ]);
  sheet(
    d,
    [...arch, [-0.583, 1.411], [0.583, 1.411]].map(([x, y]) => [x, y, panelZ]),
    black,
    [0, 0, -1],
  );
  // The matt cover runs from the panel's lip out to the walls and forward to the windscreen's
  // foot (`hood` wants its edge from the pilot's right).
  hood(d, {
    edge: [
      [-(wall(panelZ, 1.652) - 0.013), 1.652],
      ...arch.toReversed(),
      [wall(panelZ, 1.652) - 0.013, 1.652],
    ],
    z: panelZ,
    over: 0.03,
    thick: 0.016,
    front: mirrored([
      [0.606, 1.628, 3.322],
      [0.604, 1.66, 3.322],
      [0.594, 1.7, 3.324],
      [0.576, 1.742, 3.325],
      [0.55, 1.784, 3.326],
      [0.51, 1.803, 3.326],
      [0.41, 1.845, 3.326],
      [0.33, 1.854, 3.326],
      [0.305, 1.855, 3.326],
      [0.286, 1.855, 3.326],
      [0.262, 1.855, 3.326],
      [0.225, 1.855, 3.326],
      [0, 1.855, 3.326],
    ]).toReversed(),
    material: padding,
  });
  // Green returns close the corner between the panel and the walls.
  for (const s of [1, -1])
    sheet(
      d,
      [
        [s * 0.57, 1.24, panelZ + 0.004],
        ...[1.24, 1.4, 1.55, 1.665].map((y) => [s * (wall(panelZ, y) - 0.012), y, panelZ + 0.004]),
        [s * 0.57, 1.665, panelZ + 0.004],
      ],
      green,
      [0, 0, -1],
    );
  const sources = {};
  for (const [name, component, path] of [
    ['trueAirspeed', 'aircraftState', ['airspeed']],
    ['altitude', 'transform', ['pos', 1]],
    ['yaw', 'aircraftState', ['yaw']],
    ['pitch', 'aircraftState', ['pitch']],
    ['roll', 'aircraftState', ['roll']],
    ['verticalSpeed', 'aircraftState', ['verticalSpeed']],
    ['yawRate', 'aircraftState', ['yawRate']],
    ['sideslip', 'aircraftState', ['sideslip']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['gearPosition', 'aircraftState', ['gearPosition']],
    ['engine1', 'aircraftState', ['engines', 'engine-1', 'rpm']],
    ['engine2', 'aircraftState', ['engines', 'engine-2', 'rpm']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
    ['power', 'aircraftInput', ['power']],
  ])
    sources[name] = { component, path };
  Object.assign(derived, {
    mph: { op: 'multiply', args: ['trueAirspeed', 2.2369362920544] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
    rpm1: { op: 'multiply', args: ['engine1', 2300] },
    rpm2: { op: 'multiply', args: ['engine2', 2300] },
    // Positive turning right, so the needle leans into the turn (yawRate is positive left).
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
    // Bank right (+1): the left aileron's trailing edge goes down and the right one's up, each
    // further up than down. A positive angle lifts the trailing edge.
    rollRight: { op: 'max', args: ['rollInput', 0] },
    rollLeft: { op: 'min', args: ['rollInput', 0] },
    leftUp: { op: 'multiply', args: ['rollLeft', (-37.5 * Math.PI) / 180] },
    leftDown: { op: 'multiply', args: ['rollRight', (-20 * Math.PI) / 180] },
    rightUp: { op: 'multiply', args: ['rollRight', (37.5 * Math.PI) / 180] },
    rightDown: { op: 'multiply', args: ['rollLeft', (20 * Math.PI) / 180] },
    aileronL: { op: 'add', args: ['leftUp', 'leftDown'] },
    aileronR: { op: 'add', args: ['rightUp', 'rightDown'] },
    pitchUp: { op: 'max', args: ['pitchInput', 0] },
    pitchDown: { op: 'min', args: ['pitchInput', 0] },
    elevatorUp: { op: 'multiply', args: ['pitchUp', (35 * Math.PI) / 180] },
    elevatorDown: { op: 'multiply', args: ['pitchDown', (25 * Math.PI) / 180] },
    elevatorAngle: { op: 'add', args: ['elevatorUp', 'elevatorDown'] },
  });

  const on = (x, y) => [x, y, panelZ - 0.004],
    round = { bezel: { segments: 24 } },
    speed = (name, at) =>
      ins.dial(
        name,
        at,
        0.045,
        'mph',
        [
          [0, 0],
          [60, 0.9],
          [100, 1.9],
          [140, 2.9],
          [180, 3.8],
          [220, 4.7],
          [300, 5.9],
        ],
        [0, 60, 100, 140, 180, 220, 300],
        'TAS MPH',
        { responseSeconds: 0.2, ...round },
      ),
    climb = (name, at) =>
      ins.dial(
        name,
        at,
        0.045,
        'verticalFpm',
        [
          [-2000, -4.2],
          [0, -Math.PI / 2],
          [2000, 1.06],
        ],
        [-2000, -1000, 0, 1000, 2000],
        'CLIMB X1000',
        {
          responseSeconds: 0.5,
          minorStep: 200,
          tickLabels: { '-2000': '2', '-1000': '1', 0: '0', 1000: '1', 2000: '2' },
          ...round,
        },
      ),
    turn = (name, at) =>
      ins.turnAndSlip(name, at, 0.045, {
        turn: 'rightYawRate',
        slip: 'sideslip',
        coordinator: false,
      });
  // The captain's six: airspeed, directional gyro, horizon over altimeter, turn and climb.
  const [top, low, last] = [1.707, 1.602, 1.497];
  speed('speed', on(0.466, top));
  cardGyro(cabin, bindings, 'Beech18-heading', on(0.346, top), 0.045);
  ins.attitude('attitude', on(0.206, top), 0.052);
  ins.altimeter('altimeter', on(0.466, 1.578), 0.045, 'feet');
  turn('turn', on(0.346, 1.578));
  climb('vsi', on(0.226, 1.578));
  // Radio needles and engine gauges in the middle, one dial with two needles for both engines;
  // the first officer's instruments at the right.
  const column = [0.077, -0.03, -0.137, -0.244, -0.351, -0.458];
  ins.navigation('radio-range', on(column[0], top), 0.045, 'VOR');
  ins.navigation('radio-compass', on(column[1], top), 0.045, 'ADF');
  ins.clock('clock', on(column[2], top), 0.045, 10.15);
  engineTwin(ins, 'carburetor-air', on(column[3], top), 0.045);
  speed('speed-right', on(column[4], top));
  ins.attitude('attitude-right', on(column[5], top), 0.045);
  const hundreds = [0, 5, 10, 15, 20, 25, 30].map((n) => n * 100);
  ins.twin(
    'rpm',
    on(column[0], low),
    0.045,
    [
      { label: 'left', source: 'rpm1' },
      { label: 'right', source: 'rpm2', kind: 'thin' },
    ],
    evenSweep(0, 3000),
    hundreds,
    'RPM X100',
    {
      tickLabels: Object.fromEntries(hundreds.map((v) => [v, String(v / 100)])),
      minorStep: 100,
      bands: [[1600, 2000, '#4f9a58']],
      marks: [[2300, '#c23b2c']],
      responseSeconds: 0.25,
      ...round,
    },
  );
  engineTwin(ins, 'manifold', on(column[1], low), 0.045);
  engineTwin(ins, 'cylinder-temperature', on(column[3], low), 0.045);
  cardGyro(cabin, bindings, 'Beech18-heading-right', on(column[4], low), 0.045);
  ins.altimeter('altimeter-right', on(column[5], low), 0.045, 'feet');
  engineTwin(ins, 'fuel-pressure', on(column[2], last), 0.045);
  turn('turn-right', on(column[3], last));
  climb('vsi-right', on(-0.475, last));
  // The row of small dials along the bottom, parted where the captain's column goes through.
  ins.dial(
    'flaps',
    on(0.5, 1.4585),
    0.031,
    'flapPosition',
    [
      [0, -1.2],
      [1, 1.2],
    ],
    [0, 0.5, 1],
    'FLAPS',
    { tickLabels: { 0: 'UP', 0.5: '1/2', 1: 'DN' }, minorStep: 0.25, bezel: { segments: 18 } },
  );
  const tank = { range: [0, 80], ticks: [0, 20, 40, 60, 80], caption: 'FUEL GAL' };
  for (const [name, x, options] of [
    [
      'suction',
      0.43,
      { range: [0, 10], ticks: [0, 2, 4, 6, 8, 10], caption: 'SUCTION', reading: 4.2 },
    ],
    ['fuel-left', 0.29, { ...tank, reading: 58 }],
    ['fuel-right', 0.222, { ...tank, reading: 56 }],
    ['volts', 0.154, { range: [0, 40], ticks: [0, 10, 20, 30, 40], caption: 'VOLTS', reading: 28 }],
    [
      'amperes',
      0.086,
      { range: [0, 100], ticks: [0, 25, 50, 75, 100], caption: 'AMPS', reading: 34 },
    ],
  ])
    fixedDial(cabin, `Beech18-${name}`, on(x, 1.4585), 0.031, { segments: 18, ...options });
  plate(
    cabin,
    'Beech18-marker-beacon',
    [column[2], low, panelZ - 0.001],
    [0.084, 0.084],
    [
      legend(0, 0.031, 'MARKER BEACON', { size: 0.0058 }),
      lamp(-0.024, 0.012, 'O', { w: 0.018, h: 0.014, size: 0.007 }),
      lamp(0, 0.012, 'M', { w: 0.018, h: 0.014, size: 0.007 }),
      lamp(0.024, 0.012, 'Z', { w: 0.018, h: 0.014, size: 0.007 }),
      toggle(-0.018, -0.024, 'HIGH', { size: 0.0052 }),
      toggle(0.018, -0.024, 'TONE', { size: 0.0052 }),
    ],
    { depth: 0.006 },
  );
  plate(
    cabin,
    'Beech18-warning-lamps',
    [0.024, 1.515, panelZ - 0.001],
    [0.16, 0.034],
    ['GEAR DN', 'GEAR UP', 'FUEL L', 'FUEL R'].map((text, i) =>
      lamp(-0.057 + i * 0.038, 0, text, {
        w: 0.032,
        h: 0.018,
        size: 0.0055,
        ...(i === 0 ? { ink: '#6f9a72', fill: '#1f2a22' } : {}),
      }),
    ),
    { screws: false },
  );
  // Jewelled lamps on the panel's shoulders, and its fasteners.
  for (const [x, colour] of [
    [0.372, RED],
    [0.338, RED],
    [-0.341, AMBER],
    [-0.378, AMBER],
  ])
    fixed.add(
      new T.SphereGeometry(0.0085, 8, 4, 0, 2 * Math.PI, 0, Math.PI / 2).rotateX(-Math.PI / 2),
      colour,
      [x, 1.776, panelZ],
    );
  const stud = (x, y, z, radius = 0.004) =>
    fixed.add(new T.CircleGeometry(radius, 6).rotateY(Math.PI), DARK_STEEL, [x, y, z]);
  for (const s of [1, -1])
    for (const [x, y] of [
      [0.56, 1.7],
      [0.56, 1.56],
      [0.56, 1.425],
      [0.406, 1.765],
      [0.406, 1.64],
      [0.276, 1.64],
    ])
      stud(s * x, y, panelZ - 0.0012);

  // The raised middle: four sets of receiver controls under a row of knobs, the tuning crank at
  // the right (no maker's names or frequencies).
  const radioZ = raisedPlate(
    d,
    [
      [0.283, 1.784],
      [0.283, 1.872],
      [0.262, 1.889],
      [-0.262, 1.889],
      [-0.283, 1.872],
      [-0.283, 1.784],
    ],
    panelZ,
    { out: 0.012, radius: 0.012, material: black, joint: m.dark },
  );
  plate(
    cabin,
    'Beech18-radio-controls',
    [0, 1.836, radioZ],
    [0.54, 0.096],
    [
      ...['RANGE', 'BEACON', 'V H F', 'LIAISON'].flatMap((name, i) => {
        const x = -0.15 + i * 0.096;
        return [
          frame(x, -0.017, 0.086, 0.052, name, { size: 0.0062 }),
          ...[-1, 1].map((s) => knob(x + s * 0.025, -0.024, '', { r: 0.0095, turn: s * 0.7 })),
        ];
      }),
      ...[-0.17, -0.102, -0.034, 0.034, 0.102, 0.17].map((x) =>
        knob(x, 0.031, '', { r: 0.0075, style: 'round', high: 0.01 }),
      ),
      knob(-0.237, 0, 'AUDIO', { r: 0.016, size: 0.0062, turn: -0.6 }),
      knob(0.232, 0.006, '', { r: 0.024, style: 'round', high: 0.018 }),
      legend(0.232, -0.03, 'TUNING', { size: 0.0062 }),
    ],
    { screws: false },
  );

  // ------------------------------------------------------------------ switch shelves
  // Green shelves under the panel, their faces tipped up toward the crew: switches at the left,
  // the oil gauges and the radio master switches at the right.
  const tip = 0.588,
    shelves = new Map();
  for (const s of [1, -1]) {
    consoleBlock(d, {
      profile: [
        [3.01, 1.302],
        [3.01, 1.42],
        [2.958, 1.412],
        [2.902, 1.328],
        [2.912, 1.302],
      ],
      x: s * 0.369,
      width: 0.428,
      bevel: 0.004,
      material: green,
    });
    const shelf = group(cabin, `Beech18-shelf-${s}`, [s * 0.369, 1.37, 2.93]);
    shelf.rotation.x = tip;
    shelf.updateMatrix();
    shelves.set(s, shelf);
  }
  const left = shelves.get(1),
    right = shelves.get(-1),
    paint = { colour: PAINT, screws: false };
  plate(
    left,
    'Beech18-switches',
    [0, 0, -0.0035],
    [0.41, 0.09],
    [
      row(0.018, -0.185, [
        'NAV LTS',
        'LAND L',
        'LAND R',
        'PANEL LTS',
        'CABIN LTS',
        'PITOT',
        'PROP ICE',
      ]),
      row(-0.028, -0.185, ['BATTERY', 'GEN L', 'GEN R', 'INVERTER', 'RADIO', 'HEATER', 'PRIMER']),
      frame(0.121, -0.004, 0.142, 0.07, 'ENGINE', { size: 0.0062, fill: PAINT }),
      legend(0.078, 0.018, 'START L', { size: 0.0055 }),
      legend(0.112, 0.018, 'START R', { size: 0.0055 }),
      legend(0.16, 0.018, 'MASTER', { size: 0.0055 }),
    ],
    paint,
  );
  // The starters are controls of their own; up for on, as the shared toggle stations move.
  for (const [x, name, engine] of [
    [0.078, 'Beech18-starter-1', 'engine-1'],
    [0.112, 'Beech18-starter-2', 'engine-2'],
  ]) {
    const g = group(left, name, [-x, -0.012, -0.0065]),
      f = fused(g);
    f.add(
      lathe(
        [
          [0.0085, 0],
          [0.0085, 0.003],
          [0.005, 0.004],
          [0.0028, 0.006],
          [0.0045, 0.024],
          [0, 0.0265],
        ],
        8,
      ).rotateX(-Math.PI / 2),
      IVORY,
    );
    f.finish();
    g.userData.aircraftControl = {
      action: 'engine',
      engine,
      motion: { property: 'rotation', axis: 'x', scale: 0.7, offset: -0.7 },
    };
  }
  const oil = instrumentGeometry(right, 'Beech18', { style: 'period' });
  engineTwin(oil, 'oil-pressure', [0.15, 0, -0.005], 0.041);
  engineTwin(oil, 'oil-temperature', [0.05, 0, -0.005], 0.041);
  bindings.push(...oil.bindings);
  Object.assign(derived, oil.derived);
  plate(
    right,
    'Beech18-radio-switches',
    [-0.105, 0, -0.0035],
    [0.2, 0.09],
    [
      row(0.018, -0.075, ['RANGE', 'BEACON', 'V H F', 'LIAISON', 'MARKER']),
      row(-0.028, -0.075, ['COWL L', 'COWL R', 'CARB L', 'CARB R', 'WIPERS'], { on: false }),
    ],
    paint,
  );

  // ------------------------------------------------------------------ pedestal
  const head = [
    [3, deck],
    [3, 1.3],
    [2.96, 1.335],
    [2.88, 1.35],
    [2.8, 1.345],
    [2.72, 1.32],
    [2.655, 1.275],
    [2.62, 1.21],
    [2.585, 1.02],
    [2.585, deck],
  ];
  consoleBlock(d, { profile: head, width: 0.3, bevel: 0.01, material: green });
  // It narrows between the seats, under a sloping plate of small controls.
  consoleBlock(d, {
    profile: [
      [2.61, deck],
      [2.61, 1.062],
      [2.575, 1.055],
      [2.49, 1],
      [2.455, 0.955],
      [2.45, deck],
    ],
    width: 0.236,
    bevel: 0.008,
    material: green,
  });
  // The strip of panel frame that shows between the shelves, over the pedestal.
  d.box([0.32, 0.09, 0.006], [0, 1.372, 2.999], green);
  const q = group(cabin, 'Beech18-quadrant'),
    slots = fused(q, { still: true }),
    slotted = head.slice(2, 8),
    pivot = [1.1, 2.8];
  // Thin steel rods with ball knobs: amber propellers, dark red throttles, small dark red mixtures.
  for (const [i, x, colour, ball, length, signal] of [
    [0, 0.122, AMBER, 0.0165, 0.425, null],
    [1, 0.078, AMBER, 0.0165, 0.425, null],
    [2, 0.026, MAROON, 0.0215, 0.43, 'power'],
    [3, -0.026, MAROON, 0.0215, 0.43, 'power'],
    [4, -0.078, MAROON, 0.015, 0.41, null],
    [5, -0.122, MAROON, 0.015, 0.41, null],
  ]) {
    for (let k = 0; k + 1 < slotted.length; k++) {
      const [z0, y0] = slotted[k],
        [z1, y1] = slotted[k + 1];
      slots.box(
        [0.009, 0.003, Math.hypot(z1 - z0, y1 - y0) + 0.002],
        [x, (y0 + y1) / 2 + 0.0005, (z0 + z1) / 2],
        '#0f1213',
        [Math.atan2(y1 - y0, z0 - z1), 0, 0],
      );
    }
    const lever = group(q, `Beech18-lever-${i}`, [x, ...pivot]),
      l = fused(lever),
      // Throttles rest closed (aft); propeller and mixture levers rest full forward.
      lean = signal ? -0.35 : 0.24,
      along = (r) => [0, r * Math.cos(lean), r * Math.sin(lean)];
    l.bar(along(0.2), along(length), 0.0052, ROD, 6, 0.0045);
    l.add(new T.CylinderGeometry(0.0085, 0.0065, 0.026, 8), STEEL, along(length - 0.012), [
      lean,
      0,
      0,
    ]);
    l.add(new T.SphereGeometry(ball, 12, 8), colour, along(length + ball * 0.8));
    l.finish();
    if (signal)
      bindings.push({
        node: lever.name,
        source: signal,
        property: 'rotation',
        axis: 'x',
        scale: 0.7,
      });
  }
  // The short cowl flap and oil shutter levers in front of them.
  for (const [x, colour] of [
    [0.13, BROWN],
    [0.082, BROWN],
    [-0.062, TAN],
    [-0.108, TAN],
  ]) {
    slots.bar([x, 1.235, 2.64], [x, 1.262, 2.575], 0.004, STEEL, 6);
    slots.add(new T.SphereGeometry(0.0155, 10, 6), colour, [x, 1.267, 2.562]);
  }
  slots.finish();
  // Elevator trim wheel over the fuel selectors on the pedestal's face.
  plate(
    cabin,
    'Beech18-pedestal-face',
    [0, 1.112, 2.6],
    [0.27, 0.17],
    [
      ...[-1, 1].flatMap((s) => [
        (p) => p.disc(s * 0.093, -0.036, 0.037, '#15181a', { stroke: '#8a9190' }),
        knob(s * 0.093, -0.036, '', { r: 0.023, high: 0.022, colour: RED, turn: s * 0.25 }),
        legend(s * 0.093, 0.009, s < 0 ? 'FUEL LEFT' : 'FUEL RIGHT', { size: 0.0062 }),
      ]),
      knob(0, 0.024, '', { r: 0.041, high: 0.02, style: 'round', colour: '#83703f' }),
      knob(0, 0.024, '', { r: 0.024, high: 0.027, style: 'round', colour: '#2c302f' }),
      legend(0, 0.074, 'ELEVATOR TRIM', { size: 0.0062 }),
      knob(0, -0.052, 'TAIL LOCK', { r: 0.014, high: 0.02, colour: STEEL, size: 0.0056 }),
      toggle(-0.1, 0.043, 'COWL L', { size: 0.0056 }),
      toggle(0.1, 0.043, 'COWL R', { size: 0.0056 }),
    ],
    { ...paint, rotation: [0.182, 0, 0] },
  );
  plate(
    cabin,
    'Beech18-pedestal-foot',
    [0, 1.029, 2.5315],
    [0.212, 0.092],
    [
      ...[-0.08, -0.04, 0, 0.04, 0.08].map((x) =>
        knob(x, 0.03, '', {
          r: 0.0095,
          style: 'round',
          high: 0.016,
          colour: IVORY,
          mark: '#2b2f31',
        }),
      ),
      knob(0, -0.016, '', { r: 0.022, high: 0.016 }),
      ...[-1, 1].map((s) => knob(s * 0.062, -0.014, '', { r: 0.013, high: 0.02, colour: STEEL })),
      legend(0, 0.009, 'CABIN HEAT', { size: 0.0052 }),
    ],
    { rotation: [0.997, 0, 0], colour: '#59625e', screws: false },
  );
  // Fire extinguisher pull handle at its foot.
  fixed.box([0.1, 0.062, 0.006], [0, 0.972, 2.466], BLACK, [0.66, 0, 0]);
  fixed.bar([0, 0.975, 2.464], [0, 1, 2.432], 0.007, RED, 8);
  fixed.bar([-0.026, 1.001, 2.431], [0.026, 1.001, 2.431], 0.008, RED, 8);
  // Landing gear and flap levers on the pedestal's left face, each with a pale grip.
  plate(
    cabin,
    'Beech18-gear-placard',
    [0.15, 1.11, 2.79],
    [0.2, 0.28],
    [
      legend(-0.02, 0.122, 'LANDING GEAR', { size: 0.0078 }),
      legend(0.07, 0.104, 'UP', { size: 0.007 }),
      legend(0.07, 0.022, 'DOWN', { size: 0.007 }),
      rule([
        [-0.09, 0.006],
        [0.09, 0.006],
      ]),
      legend(-0.02, -0.01, 'FLAPS', { size: 0.0078 }),
      legend(0.07, -0.012, 'UP', { size: 0.007 }),
      legend(0.07, -0.094, 'DOWN', { size: 0.007 }),
      legend(-0.05, -0.092, 'PARK BRAKE', { size: 0.0066, max: 0.06 }),
    ],
    { ...paint, rotation: [0, -Math.PI / 2, 0] },
  );
  for (const [name, action, at] of [
    ['Beech18-gear-switch', 'gear', [0.157, 1.175, 2.78]],
    ['Beech18-flap-lever', 'flaps', [0.157, 1.058, 2.78]],
  ]) {
    const g = group(cabin, name, at),
      f = fused(g);
    f.add(new T.CylinderGeometry(0.012, 0.012, 0.012, 12).rotateZ(Math.PI / 2), STEEL);
    f.add(
      tube(
        [
          [0.004, 0, 0],
          [0.02, 0, -0.02],
          [0.024, 0, -0.07],
        ],
        0.0055,
        8,
      ),
      STEEL,
    );
    f.add(
      lathe(
        [
          [0, 0],
          [0.009, 0],
          [0.012, 0.012],
          [0.012, 0.04],
          [0.009, 0.05],
          [0, 0.052],
        ],
        10,
      ).rotateX(-Math.PI / 2),
      action === 'gear' ? IVORY : TAN,
      [0.024, 0, -0.066],
    );
    f.finish();
    // The grip points aft and drops for gear or flaps down.
    g.userData.aircraftControl = {
      action,
      motion: { property: 'rotation', axis: 'x', scale: -0.6, offset: 0.3 },
    };
  }

  // ------------------------------------------------------------------ flying controls and seats
  // Hub height, low enough that the rim leaves the switches and lever knobs in the pilot's sight.
  const hub = 1.535,
    slope = Math.atan2(hub - 1.497, 0.34);
  for (const side of [-1, 1]) {
    // The wheel's shaft slides in a sleeve that runs down into the panel, between the dials.
    const run = group(cabin, `Beech18-column-run-${side}`, [side * 0.36, hub, 2.66]),
      pitch = group(run, `Beech18-column-${side}`),
      p = fused(pitch),
      r = fused(run, { still: true });
    run.rotation.x = slope;
    p.bar([0, 0, 0.016], [0, 0, 0.46], 0.0145, ROD, 12);
    p.finish();
    r.bar([0, 0, 0.27], [0, 0, 0.35], 0.021, BLACK, 12);
    r.finish();
    fixed.add(
      lathe(
        [
          [0.02, 0],
          [0.03, 0],
          [0.03, 0.005],
          [0.022, 0.011],
          [0.02, 0.011],
        ],
        16,
      ).rotateX(-Math.PI / 2),
      DARK_STEEL,
      [side * 0.36, 1.497, panelZ],
    );
    const roll = group(pitch, `Beech18-wheel-${side}`),
      w = fused(roll);
    butterflyWheel(w, side > 0 ? BROWN : BLACK);
    w.finish();
    bindings.push(
      { node: pitch.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.08 },
      // Right bank turns the wheel clockwise from the seat.
      { node: roll.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.7 },
    );
    for (const sign of [-1, 1]) {
      const x = side * 0.298 + sign * 0.082,
        g = group(cabin, `Beech18-pedal-${side}-${sign}`, [x, deck + 0.145, 3.05]),
        f = fused(g);
      beechPedal(f);
      f.finish();
      // The slot in the floor plate that the pedal's arm slides in.
      fixed.box([0.03, 0.003, 0.16], [x, deck + 0.0065, 3.1], '#101314');
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -sign * 0.035,
      });
    }
    fixed.box([0.29, 0.005, 0.5], [side * 0.3, deck + 0.0025, 2.95], '#4d5455');
    // Green leather seats with tweed middles.
    const seat = [side * 0.34, 1.335, 2.13];
    crewSeat(d, 'vintage', {
      at: seat,
      width: 0.42,
      depth: 0.42,
      back: 0.5,
      floor: seat[1] - deck,
      harness: false,
      palette: {
        cushion: leather,
        trim: leather,
        shell: green,
        metal: P.steel,
        strap: webbing,
        buckle: P.alloy,
      },
    });
    const pad = (size, at, lean) =>
      d.add(place(cushion(size, { radius: 0.008, across: 2, along: 2 }), at, lean), tweed, seat);
    pad([0.24, 0.02, 0.28], [0, 0.006, 0.21], [-0.08, 0, 0]);
    pad([0.25, 0.02, 0.35], [0, 0.265, -0.031], [Math.PI / 2 - 0.16, 0, 0]);
    // The lap belt lies fastened across the tweed.
    for (const s of [-1, 1])
      d.add(
        strap(
          [
            [s * 0.205, 0.012, 0.02],
            [s * 0.15, 0.027, 0.085],
            [s * 0.075, 0.028, 0.14],
            [0, 0.031, 0.165],
          ],
          0.045,
        ),
        webbing,
        seat,
      );
    d.add(roundedBox([0.055, 0.012, 0.045], 0.004, 1), P.alloy, [seat[0], seat[1] + 0.037, 2.297]);
    // Cooling fan with bare rubber blades at the panel's corner.
    const fan = [side * 0.592, 1.722, 2.925];
    fixed.bar([side * 0.592, 1.6, 2.998], [side * 0.592, 1.71, 2.955], 0.006, DARK_STEEL, 6);
    fixed.bar([fan[0], fan[1], 2.975], [fan[0], fan[1], 2.93], 0.02, TAN, 10, 0.013);
    for (let j = 0; j < 3; j++) {
      const a = 0.4 + (j * 2 * Math.PI) / 3;
      fixed.add(
        new T.SphereGeometry(1, 8, 4).scale(0.024, 0.017, 0.003),
        RUBBER,
        [fan[0] + Math.cos(a) * 0.027, fan[1] + Math.sin(a) * 0.027, fan[2]],
        [0.25, 0, a],
      );
    }
  }

  // ------------------------------------------------------------------ walls, roof and floor
  const { trim } = m;
  for (const side of [1, -1]) {
    m.sideLining(d, side, leather, 0.012, [99, back]);
    // Padded panels from the window sill down, falling back to the skin at both ends.
    surface(
      d,
      [
        [3.31, 0],
        [3.02, 0],
        [2.93, 1],
        [2.4, 1],
        [1.97, 1],
        [1.9, 0],
      ].map(([z, k]) =>
        [
          [0.016, 1.66],
          [0.02, 1.645],
          [0.02 + 0.03 * k, 1.638],
          [0.02 + 0.042 * k, 1.615],
          [0.018 + 0.036 * k, 1.5],
          [0.017 + 0.018 * k, 1.36],
          [0.016, 1.25],
          [0.016, deck],
        ].map(([out, y]) => [side * (wall(z, y) - out), y, z]),
      ),
      leather,
      { toward: (x) => [-x, 0.2, 0], crease: 40 },
    );
    const [quarter, sliding] = m.panes(side);
    paneFrame(d, quarter, green, { side, width: 0.026, radius: 0.035 });
    paneFrame(d, sliding, green, { side, width: 0.03, radius: 0.045 });
    // The wing root passes through the cabin at knee height: boxed in, padded beside the crew and
    // lined beyond the partition, with the photographed roll of padding up its front edge.
    for (const [from, to, material, floor] of [
      [2.8, back, leather, deck],
      [back, -0.62, liner, 0.72],
    ]) {
      surface(
        d,
        [from, to].map((z) =>
          [
            [wall(z, 1.262) - 0.012, 1.262],
            [0.425, 1.262],
            [0.399, 1.25],
            [0.392, 1.225],
            [0.392, floor],
          ].map(([x, y]) => [side * x, y, z]),
        ),
        material,
        { toward: (x, y) => [-x, y > 1.24 ? 2 : 0, 0], crease: 40 },
      );
    }
    sheet(
      d,
      [
        [0.392, deck],
        [0.392, 1.262],
        ...[1.262, 1.1, deck].map((y) => [wall(2.8, y) - 0.012, y]),
      ].map(([x, y]) => [side * x, y, 2.8]),
      leather,
      [0, 0, 1],
    );
    d.add(new T.CylinderGeometry(0.036, 0.036, 1.29 - deck, 12), leather, [
      side * 0.412,
      (1.29 + deck) / 2,
      2.795,
    ]);
    // A microphone hung on top of it, and a map lamp by the radio box.
    fixed.add(new T.CylinderGeometry(0.026, 0.026, 0.022, 12).rotateX(1.1), RUBBER, [
      side * 0.412,
      1.312,
      2.785,
    ]);
    fixed.bar([side * 0.17, 2.21, 2.56], [side * 0.168, 2.15, 2.585], 0.012, DARK_STEEL, 10, 0.014);
    fixed.bar([side * 0.168, 2.152, 2.584], [side * 0.1675, 2.143, 2.588], 0.0155, RUBBER, 10);
  }
  // One olive cloth roof from the windscreen header to the back of the cabin.
  const sections = [2.64, 2.053, back, 1.2, 0.544, -0.437, -1.229, -1.6];
  headliner(
    d,
    sections.map((z) => ({
      z,
      half: [0, 1, 1.5, 2.02].map((v) => trim(1, z, v, 0.014).slice(0, 2)),
    })),
    cloth,
  );
  // Flat riveted strips over the windscreen's posts, header and foot.
  const [base, header] = m.screen,
    strip = (points, width) => ribbon(d, points, green, { width, high: 0.012, toward: toEye }),
    rivets = (a, b, n) => {
      const along = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),
        out = new T.Vector3(...toEye).sub(new T.Vector3(...a));
      out.addScaledVector(along, -out.dot(along)).normalize();
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        fixed.box(
          [0.007, 0.007, 0.007],
          a.map((v, k) => v + (b[k] - v) * t + out.getComponent(k) * 0.0125),
          STEEL,
        );
      }
    };
  for (const s of [1, -1]) {
    const centre = [base[0], header[0]].map(([, y, z]) => [s * m.post, y, z]),
      corner = [base[2], header[2]].map(([x, y, z]) => [s * x, y, z]);
    strip(centre, 0.034);
    strip(corner, 0.046);
    rivets(...centre, 7);
    rivets(...corner, 7);
  }
  strip(mirrored([header[2], header[1], header[0]]), 0.05);
  strip(mirrored([base[2], base[1], base[0]]), 0.03);
  // The radio box under the roof at the header, with the compass hung beneath it between the two
  // posts, out of both pilots' way.
  consoleBlock(d, {
    profile: [
      [2.622, 2.118],
      [2.64, 2.196],
      [2.478, 2.222],
      [2.482, 2.19],
      [2.598, 2.112],
    ],
    width: 0.29,
    bevel: 0.004,
    material: black,
  });
  const overhead = group(cabin, 'Beech18-overhead-radio', [0, 2.15, 2.539]);
  overhead.rotation.x = -0.979;
  plate(
    overhead,
    'Beech18-overhead-face',
    [0, 0, -0.004],
    [0.272, 0.126],
    [
      frame(-0.06, 0, 0.13, 0.1, 'RADIO COMPASS', { size: 0.0068 }),
      knob(-0.095, 0.012, 'BAND', { r: 0.013, size: 0.0056, turn: -0.5 }),
      knob(-0.028, 0.012, 'TUNE', { r: 0.016, size: 0.0056, style: 'round' }),
      row(-0.036, -0.095, ['LOOP', 'ANT', 'COMP'], { size: 0.0052, step: 0.034 }),
      frame(0.07, 0, 0.11, 0.1, 'INTERPHONE', { size: 0.0068 }),
      knob(0.047, 0.012, 'PILOT', { r: 0.012, size: 0.0056, turn: 0.4 }),
      knob(0.094, 0.012, 'COPILOT', { r: 0.012, size: 0.0056, turn: 0.4 }),
      row(-0.036, 0.047, ['CALL', 'MIX'], { size: 0.0052, step: 0.046, on: false }),
    ],
  );
  d.add(place(roundedBox([0.08, 0.078, 0.05], 0.01, 2), [0, 2.07, 2.625]), black);
  fixed.box([0.03, 0.02, 0.03], [0, 2.114, 2.62], DARK_STEEL);
  cardGyro(cabin, bindings, 'Beech18-compass', [0, 2.07, 2.5985], 0.034, { face: false });
  // Outside air thermometer in the roof before the captain.
  const air = group(cabin, 'Beech18-air', [0.31, 2.217, 2.5]);
  air.rotation.x = -1.35;
  fixedDial(air, 'Beech18-outside-air', [0, 0, 0], 0.028, {
    range: [-40, 60],
    ticks: [-40, -20, 0, 20, 40, 60],
    caption: 'AIR C',
    reading: 12,
    segments: 18,
  });
  // The partition behind the seats, its doorway open to the cabin.
  const outer = [
      ...[0.715, 0.8, 1, 1.3].map((y) => [wall(back, y) - 0.008, y, back]),
      ...[3.5, 3, 2.5, 2, 1.5, 1, 0.5, 0].map((v) => trim(1, back, v, 0.008)),
    ],
    door = mirrored([
      [0.25, deck + 0.004],
      [0.25, 2.12],
      [0.2, 2.19],
      [0, 2.19],
    ]).map(([x, y]) => [x, y, back]);
  for (const facing of [1, -1])
    sheet(d, mirrored(outer), facing > 0 ? leather : liner, [0, 0, facing], [door]);
  ribbon(
    d,
    door.map(([x, y, z]) => [x * 1.05, y + (y > 2 ? 0.01 : 0), z]),
    green,
    { width: 0.03, high: 0.012, toward: [0, 1.6, 30] },
  );
  // The deck between the walls, and the foot of the nose bulkhead ahead of the pedals.
  surface(
    d,
    [3.3, 2.656, 2.053, back].map((z) => {
      const half = Math.min(wall(z, deck), wall(z, deck + 0.05)) - 0.008;
      return [
        [half, deck, z],
        [-half, deck, z],
      ];
    }),
    m.dark,
    { toward: () => [0, 1, 0] },
  );
  sheet(
    d,
    mirrored(
      [deck, 1.2, 1.45, 1.66].map((y) => [wall(3.3, y) - 0.006, y, 3.3]).concat([[0, 1.66, 3.3]]),
    ),
    green,
    [0, 0, -1],
  );
  passengerCabin(d, m, { liner, leather, tweed, back });
  fixed.finish();
  // The walls above are the cabin's own (see `cabinSides`).
  group(cabin, 'cockpit-side-trim');
  d.finish();

  // Controls without a modeled part, placed where the D18S has them (cockpit frame; the builder
  // converts them with cockpitFrameStations once the cabin is posed).
  const stations = [
    // Guarded ignition master beside the starters on the captain's shelf.
    {
      action: 'engine',
      style: 'guarded',
      at: new T.Vector3(-0.16, -0.012, -0.0065).applyMatrix4(left.matrix).toArray(),
      rotation: [tip, 0, 0],
    },
    // Parking brake handle low on the pedestal's left face, under the flap lever.
    {
      action: 'brake',
      style: 'tee',
      at: [0.154, 0.985, 2.83],
      rotation: [0, -Math.PI / 2, 0],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** The passenger cabin beyond the partition: three rows of two seats on a floor that rises with
 * the narrowing tail, the walls and window reveals lined, a bulkhead across its end. */
function passengerCabin(d, m, { liner, leather, tweed, back }) {
  const { skin: wall, trim } = m,
    end = -1.6,
    floors = [
      [back, 0.64, 0.71],
      [0.6, 0.64, 0.74],
      [-0.8, 0.55, 0.91],
      [end, 0.45, 1.07],
    ],
    floorAt = (z) => {
      const i = Math.max(
          0,
          Math.min(floors.length - 2, floors.findIndex((f) => f[0] <= z + 1e-9) - 1),
        ),
        [za, wa, ya] = floors[i],
        [zb, wb, yb] = floors[i + 1],
        f = Math.max(0, Math.min(1, (za - z) / (za - zb))),
        y = ya + (yb - ya) * f;
      // Kept inside the curved lower sides at that height.
      return [Math.min(wa + (wb - wa) * f, wall(z, y) - 0.012, wall(z, y + 0.02) - 0.012), y];
    },
    stations = Array.from({ length: 10 }, (_, i) => back + ((end - back) * i) / 9);
  surface(
    d,
    stations.map((z) => {
      const [half, y] = floorAt(z);
      return [
        [half, y, z],
        [-half, y, z],
      ];
    }),
    m.dark,
    { toward: () => [0, 1, 0] },
  );
  for (const side of [1, -1]) {
    m.sideLining(d, side, liner, 0.012, [back, end]);
    surface(
      d,
      stations.map((z) => {
        const [half, y] = floorAt(z),
          [x, sill] = trim(side, z, 3.98, 0.013);
        return [
          [x, sill, z],
          ...[0.6, 0.25].map((k) => {
            const h = y + (sill - y) * k;
            return [side * (wall(z, h) - 0.013), h, z];
          }),
          [side * half, y, z],
        ];
      }),
      liner,
      { toward: (x) => [-x, 0.1, 0] },
    );
  }
  for (const z of [1.05, -0.05, -1.15])
    for (const side of [-1, 1]) {
      const x = side * (z < 0 ? 0.26 : 0.32),
        foot = floorAt(z)[1];
      d.box([0.28, 0.24, 0.3], [x, foot + 0.12, z], m.dark);
      beveledBox(d, [0.42, 0.12, 0.45], [x, foot + 0.29, z], tweed, 0.04);
      beveledBox(d, [0.42, 0.65, 0.13], [x, foot + 0.6, z - 0.21], leather, 0.04);
    }
  // Lamps in the ceiling, let into the lining.
  for (const z of [1.1, 0, -1.1]) {
    const [, y] = trim(1, z, 0, 0.014);
    d.box([0.16, 0.024, 0.06], [0, y - 0.004, z], liner);
  }
  const rim = [
    ...[1.075, 1.2, 1.4].map((y) => [wall(end, y) - 0.008, y, end]),
    ...[3.5, 3, 2.5, 2, 1, 0].map((v) => trim(1, end, v, 0.008)),
  ];
  sheet(
    d,
    [
      ...rim,
      ...rim
        .slice(0, -1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
    ],
    liner,
    [0, 0, 1],
  );
}
