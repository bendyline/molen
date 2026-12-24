/** Flight deck of the DC-3 / C-47, after the photographs of the "Flagship Knoxville" cockpit
 * (American Airlines C.R. Smith Museum) and of a DC-3 radio installation (San Diego Air and Space
 * Museum archive): a black crackle panel under an arched coaming, the electrical panels and
 * ignition switch over the windscreen, the compass on its post, the big centre pedestal, green
 * walls. They supply the layout, not surveyed dimensions. */
import {
  cardGyro,
  enginePair,
  fixedDial,
  fused,
  paneFrame,
  ribbon,
  tachometers,
} from './classic-twin.mjs';
import { lathe, partPalette, place, roundedBox, tube } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { hood } from './console-panels.mjs';
import { controlPlate, frame, knob, lamp, legend, meter, rule, toggle } from './control-plates.mjs';
import { consoleBlock, headliner, surface } from './ga-interior.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import { beveledBox, detailKit, group, mat, quad, sheet, T } from './mesh-kit.mjs';
import { raisedPlate } from './utility-cabin.mjs';

const RIM = '#1c1e1f',
  STEEL = '#7d8587',
  DARK_STEEL = '#3f4548',
  RUBBER = '#191c1e',
  IVORY = '#bdb7a2',
  RED = '#a8352b';

/** The Douglas control wheel (C-47A Le Bourget photo): a rim open across the top, three spokes
 * from a domed hub, the rim's ends rounded off as grips. Hub at the origin, facing -Z. */
function douglasWheel(w) {
  const r = 0.28,
    on = (deg, radius = r, z = 0) => {
      const a = (deg * Math.PI) / 180;
      return [radius * Math.cos(a), radius * Math.sin(a), z];
    },
    arc = (from, to, n) =>
      Array.from({ length: n + 1 }, (_, i) => on(from + ((to - from) * i) / n));
  w.add(tube(arc(140, 400, 24), 0.0145, 8), RIM);
  // Rounded rim ends and the thicker hand grips at the upper corners of the open rim.
  for (const [end, step] of [
    [40, -1],
    [140, 1],
  ]) {
    w.add(new T.SphereGeometry(0.0165, 8, 6), RIM, on(end));
    w.add(tube(arc(end + step * 8, end + step * 44, 4), 0.0175, 8), RUBBER);
  }
  for (const a of [35, 145, 270])
    w.bar(on(a, 0.04), on(a, r - 0.01), 0.0105, DARK_STEEL, 8, 0.0075);
  w.add(
    lathe(
      [
        [0, -0.04],
        [0.03, -0.04],
        [0.05, -0.02],
        [0.052, 0.0],
        [0.042, 0.016],
        [0.022, 0.024],
        [0, 0.026],
      ],
      16,
    ).rotateX(-Math.PI / 2),
    DARK_STEEL,
  );
  w.add(
    new T.CylinderGeometry(0.018, 0.018, 0.004, 12).rotateX(Math.PI / 2).translate(0, 0, -0.026),
    RUBBER,
  );
}

/** Douglas rudder pedal: a broad cast plate with a rubber tread, the toe-brake hinge across its
 * top, on an arm down to its floor pivot. Origin at the middle of the pad. */
function douglasPedal(p, out) {
  const lean = [0.25, 0, 0];
  p.add(roundedBox([0.16, 0.13, 0.014], 0.03, 1), DARK_STEEL, [0, 0, 0], lean);
  p.add(
    new T.CylinderGeometry(1, 1, 0.006, 14).scale(0.062, 1, 0.046).rotateX(Math.PI / 2),
    RUBBER,
    [0, -0.004, -0.009],
    lean,
  );
  p.bar([-0.075, 0.066, 0.02], [0.075, 0.066, 0.02], 0.008, DARK_STEEL, 6);
  p.box([0.15, 0.014, 0.03], [0, -0.066, -0.028], STEEL, lean);
  p.add(
    tube(
      [
        [out * 0.05, -0.03, 0.03],
        [out * 0.05, -0.08, 0.06],
        [out * 0.05, -0.1, 0.1],
      ],
      0.011,
      6,
    ),
    STEEL,
  );
}

/** Convert stations authored in the cockpit group's frame into the model frame that
 * completeCockpitControls expects (the airframe sits pitched on its tail wheel). */
export function dc3FrameStations(root, cabin, stations) {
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

/** `m` carries the airframe's materials and its shell in this cockpit's frame (see dc-3.mjs). */
export function dc3Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'DC3-cockpit'),
    ins = instrumentGeometry(cabin, 'DC3', { style: 'period' }),
    { bindings, derived } = ins,
    P = partPalette(),
    fixed = fused(cabin, { still: true });
  const green = mat('DC3-cockpit-green', '#55604d'),
    quilt = mat('DC3-quilted-lining', '#85856f', { roughness: 0.92 }),
    liner = mat('DC3-cabin-liner', '#b3ac97', { roughness: 0.85 }),
    cloth = mat('DC3-seat-cloth', '#5d4c37', { roughness: 0.82 }),
    webbing = mat('DC3-webbing', '#8d8665', { roughness: 0.95 }),
    black = P.panel,
    matt = P.grip;
  const deck = 2.9,
    mirrored = (half) => [
      ...half,
      ...half
        .slice(0, -1)
        .reverse()
        .map(([x, ...q]) => [-x, ...q]),
    ];

  // ------------------------------------------------------------------ instrument panel
  // Its top follows the windscreen base and falls to the side window sills (Knoxville photo).
  const panelZ = 8.15,
    arch = mirrored([
      [0.972, 3.47],
      [0.93, 3.59],
      [0.87, 3.71],
      [0.78, 3.82],
      [0.64, 3.9],
      [0.451, 3.955],
      [0.235, 3.985],
      [0, 4.0],
    ]);
  sheet(
    d,
    [...arch, [-0.972, 3.27], [-0.3, 3.24], [0.3, 3.24], [0.972, 3.27]].map(([x, y]) => [
      x,
      y,
      panelZ,
    ]),
    black,
    [0, 0, -1],
  );
  // (`hood` wants its edge from the pilot's right.)
  hood(d, {
    edge: arch.toReversed(),
    z: panelZ,
    over: 0.035,
    thick: 0.02,
    front: mirrored([
      [0.965, 3.475, 8.3],
      [0.915, 3.5, 8.462],
      [0.868, 3.64, 8.472],
      [0.8, 3.78, 8.478],
      [0.64, 3.886, 8.49],
      [0.451, 3.958, 8.49],
      [0.235, 3.986, 8.49],
      [0, 4.014, 8.49],
    ]).toReversed(),
    material: matt,
  });
  // Three shock-mounted boards stand off the panel: a flight group each side, the engines between.
  const face = 8.142,
    board = (points) => raised(d, points, panelZ, face, black, matt);
  for (const s of [1, -1])
    board(
      [
        [0.765, 3.478],
        [0.765, 3.79],
        [0.67, 3.866],
        [0.355, 3.866],
        [0.355, 3.478],
      ].map(([x, y]) => [s * x, y]),
    );
  board([
    [0.29, 3.53],
    [0.29, 3.935],
    [-0.29, 3.935],
    [-0.29, 3.53],
  ]);
  const on = (x, y) => [x, y, face - 0.004];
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
    rpm1: { op: 'multiply', args: ['engine1', 2350] },
    rpm2: { op: 'multiply', args: ['engine2', 2350] },
    // Positive turning right, so the needle leans into the turn (yawRate is positive left).
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
    // Bank right (+1): the left aileron's trailing edge goes down and the right one's up, each
    // further up than down. A positive angle lifts the trailing edge.
    rollRight: { op: 'max', args: ['rollInput', 0] },
    rollLeft: { op: 'min', args: ['rollInput', 0] },
    leftUp: { op: 'multiply', args: ['rollLeft', (-27 * Math.PI) / 180] },
    leftDown: { op: 'multiply', args: ['rollRight', (-18 * Math.PI) / 180] },
    rightUp: { op: 'multiply', args: ['rollRight', (27 * Math.PI) / 180] },
    rightDown: { op: 'multiply', args: ['rollLeft', (18 * Math.PI) / 180] },
    aileronL: { op: 'add', args: ['leftUp', 'leftDown'] },
    aileronR: { op: 'add', args: ['rightUp', 'rightDown'] },
    pitchUp: { op: 'max', args: ['pitchInput', 0] },
    pitchDown: { op: 'min', args: ['pitchInput', 0] },
    elevatorUp: { op: 'multiply', args: ['pitchUp', Math.PI / 6] },
    elevatorDown: { op: 'multiply', args: ['pitchDown', Math.PI / 9] },
    elevatorAngle: { op: 'add', args: ['elevatorUp', 'elevatorDown'] },
  });

  const round = { bezel: { segments: 24 } },
    speed = (name, at) =>
      ins.dial(
        name,
        at,
        0.052,
        'mph',
        [
          [0, 0],
          [40, 0.5],
          [80, 1.4],
          [120, 2.4],
          [160, 3.4],
          [200, 4.4],
          [240, 5.4],
          [280, 6.1],
        ],
        [0, 40, 80, 120, 160, 200, 240, 280],
        'TAS MPH',
        { responseSeconds: 0.2, minorStep: 10, ...round },
      ),
    climb = (name, at) =>
      ins.dial(
        name,
        at,
        0.052,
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
      );
  // The same blind-flying group of six before each pilot, read left to right (his right is -X):
  // airspeed, directional gyro, horizon; altimeter, turn and bank, climb.
  for (const [s, suffix] of [
    [1, ''],
    [-1, '-right'],
  ]) {
    const column = [0.122, 0, -0.122].map((x) => s * 0.56 + x),
      [top, low, last] = [3.8, 3.672, 3.545];
    speed(`speed${suffix}`, on(column[0], top));
    cardGyro(cabin, bindings, `DC3-heading${suffix}`, on(column[1], top), 0.052);
    ins.attitude(`attitude${suffix}`, on(column[2], top), 0.052);
    ins.altimeter(`altimeter${suffix}`, on(column[0], low), 0.052, 'feet');
    ins.turnAndSlip(`turn${suffix}`, on(column[1], low), 0.052, {
      turn: 'rightYawRate',
      slip: 'sideslip',
      coordinator: false,
    });
    climb(`vsi${suffix}`, on(column[2], low));
    ins.clock(`clock${suffix}`, on(column[1], last), 0.04, s > 0 ? 10.15 : 10.16);
    if (s > 0) {
      ins.navigation('radio-compass', on(column[0], last), 0.04, 'ADF');
      fixedDial(cabin, 'DC3-suction', on(column[2], last), 0.04, {
        range: [0, 10],
        ticks: [0, 2, 4, 6, 8, 10],
        caption: 'SUCTION',
        reading: 4.2,
      });
    } else {
      ins.dial(
        'flaps',
        on(column[0], last),
        0.04,
        'flapPosition',
        [
          [0, -1.2],
          [1, 1.2],
        ],
        [0, 0.5, 1],
        'FLAPS',
        { tickLabels: { 0: 'UP', 0.5: '1/2', 1: 'DN' }, minorStep: 0.25, ...round },
      );
      fixedDial(cabin, 'DC3-gear-pressure', on(column[2], last), 0.04, {
        range: [0, 2000],
        ticks: [0, 500, 1000, 1500, 2000],
        labels: { 500: '5', 1000: '10', 1500: '15', 2000: '20' },
        caption: 'GEAR PSI',
        reading: 750,
      });
    }
  }
  // Engine gauges in pairs, the left engine's on the left: power over pressures over temperatures.
  const pair = (x, y) => [on(x, y), on(x - 0.105, y)];
  enginePair(ins, 'manifold', [on(0.186, 3.875), on(0.07, 3.875)], 0.05, 24);
  tachometers(ins, [on(-0.07, 3.875), on(-0.186, 3.875)], 0.05, {
    cruise: [1700, 2050],
    limit: 2500,
  });
  enginePair(ins, 'fuel-pressure', pair(0.23, 3.768), 0.04);
  enginePair(ins, 'oil-pressure', pair(-0.125, 3.768), 0.04);
  enginePair(ins, 'oil-temperature', pair(0.23, 3.672), 0.04);
  enginePair(ins, 'cylinder-temperature', pair(-0.125, 3.672), 0.04);
  enginePair(ins, 'carburetor-air', pair(0.23, 3.576), 0.04);
  const tank = {
    range: [0, 200],
    ticks: [0, 50, 100, 150, 200],
    caption: 'FUEL GAL',
  };
  fixedDial(cabin, 'DC3-fuel-left', on(-0.125, 3.576), 0.04, { ...tank, reading: 150 });
  fixedDial(cabin, 'DC3-fuel-right', on(-0.23, 3.576), 0.04, { ...tank, reading: 146 });
  for (const [name, y, options] of [
    [
      'DC3-hydraulic',
      3.768,
      {
        range: [0, 2000],
        ticks: [0, 500, 1000, 1500, 2000],
        labels: { 500: '5', 1000: '10', 1500: '15', 2000: '20' },
        caption: 'HYD PSI',
        reading: 800,
      },
    ],
    [
      'DC3-outside-air',
      3.576,
      { range: [-40, 60], ticks: [-40, -20, 0, 20, 40, 60], caption: 'AIR C', reading: 12 },
    ],
  ])
    fixedDial(cabin, name, on(0, y), 0.036, options);
  const plate = (name, at, size, items, options = {}) =>
    controlPlate(cabin, name, { at, size, items, colour: '#2f3537', density: 900, ...options });
  plate(
    'DC3-warning-lamps',
    [0, 3.672, face - 0.001],
    [0.078, 0.07],
    [
      lamp(-0.018, 0.018, 'FUEL L', { w: 0.03, h: 0.017 }),
      lamp(0.018, 0.018, 'FUEL R', { w: 0.03, h: 0.017 }),
      lamp(-0.018, -0.012, 'GEAR', { w: 0.03, h: 0.017, ink: '#6f9a72', fill: '#1f2a22' }),
      lamp(0.018, -0.012, 'DOOR', { w: 0.03, h: 0.017 }),
    ],
    { screws: false },
  );
  // The gyropilot's control box, low in the middle over the pedestal.
  plate(
    'DC3-gyropilot',
    [0, 3.455, panelZ],
    [0.46, 0.118],
    [
      frame(0, 0.002, 0.43, 0.094, 'AUTOMATIC PILOT', { size: 0.007 }),
      ...['RUDDER', 'AILERON', 'ELEVATOR'].map((name, i) =>
        knob(-0.12 + i * 0.12, -0.012, name, {
          r: 0.015,
          style: 'round',
          high: 0.02,
          size: 0.0065,
        }),
      ),
      ...[-1, 1].map((s) => meter(s * 0.18, -0.008, 0.026, 0.5, s < 0 ? 'OIL' : 'VAC')),
    ],
    { depth: 0.012 },
  );

  // ------------------------------------------------------------------ over the windscreen
  const oh = group(cabin, 'DC3-overhead', [0, 4.432, 7.79]);
  // Local -Z faces down and aft at the crew, local +Y runs aft along the roof.
  oh.rotation.x = -1.335;
  const od = detailKit(oh, oh.name);
  od.add(place(roundedBox([0.96, 0.33, 0.05], 0.05, 2), [0, 0, 0.022]), black);
  od.finish();
  const row = (y, x0, names, options) =>
      names.map((name, i) =>
        toggle(x0 + i * 0.05, y, name, { size: 0.0066, max: 0.044, ...options }),
      ),
    overheadPlate = (name, x, size, items) =>
      controlPlate(oh, name, {
        at: [x, 0, -0.003],
        size,
        items,
        colour: '#2f3537',
        density: 900,
      });
  overheadPlate(
    'DC3-overhead-left',
    0.293,
    [0.325, 0.29],
    [
      row(0.085, -0.13, ['CABIN SEATS', 'CABIN AISLE', 'CABIN DOME', 'NO SMOKE'], {}),
      knob(0.095, 0.08, 'PANEL LTS', { r: 0.017, size: 0.0066, turn: 0.7 }),
      row(0.0, -0.13, ['NAV LTS', 'LANDING L', 'LANDING R', 'PASSING', 'RECOG', 'COMPASS'], {}),
      row(-0.085, -0.13, ['PITOT L', 'PITOT R', 'CARB L', 'CARB R', 'PROP ICE', 'WIPERS'], {
        on: false,
      }),
      rule([
        [-0.155, 0.044],
        [0.155, 0.044],
      ]),
      rule([
        [-0.155, -0.042],
        [0.155, -0.042],
      ]),
    ],
  );
  overheadPlate(
    'DC3-overhead-right',
    -0.293,
    [0.325, 0.29],
    [
      meter(-0.115, 0.08, 0.034, 0.62, 'VOLTS'),
      meter(-0.02, 0.08, 0.034, 0.4, 'AMPS L'),
      meter(0.075, 0.08, 0.034, 0.43, 'AMPS R'),
      row(-0.012, -0.13, ['BATTERY', 'GEN L', 'GEN R', 'INVERTER', 'RADIO', 'HEATER'], {}),
      row(-0.09, -0.13, ['START L', 'START R', 'MESH L', 'MESH R', 'PRIME L', 'PRIME R'], {
        on: false,
      }),
      rule([
        [-0.155, 0.034],
        [0.155, 0.034],
      ]),
    ],
  );
  // The triangular ignition plate between them carries the magneto switches and master.
  overheadPlate(
    'DC3-ignition',
    0,
    [0.238, 0.29],
    [
      rule([
        [-0.108, -0.128],
        [0.108, -0.128],
        [0.036, 0.128],
        [-0.036, 0.128],
        [-0.108, -0.128],
      ]),
      legend(0, 0.035, 'IGNITION', { size: 0.0085 }),
      ...[-1, 1].flatMap((s) =>
        [
          ['OFF', -0.9],
          ['L', -0.3],
          ['R', 0.3],
          ['BOTH', 0.9],
        ].map(([name, a]) =>
          legend(s * 0.055 + Math.sin(a) * 0.041, -0.045 + Math.cos(a) * 0.041, name, {
            size: 0.0055,
          }),
        ),
      ),
    ],
  );
  // The radio control box hangs behind the ignition switch, under the crown.
  const radio = group(cabin, 'DC3-radio-box', [0, 4.52, 7.505]);
  radio.rotation.x = -1.3;
  const rd = detailKit(radio, radio.name);
  rd.add(place(roundedBox([0.27, 0.15, 0.075], 0.008, 1), [0, 0, 0.0375]), black);
  rd.finish();
  controlPlate(radio, 'DC3-radio-face', {
    size: [0.262, 0.142],
    colour: '#24282a',
    density: 1000,
    items: [
      legend(0, 0.056, 'RADIO CONTROL', { size: 0.0075 }),
      knob(-0.09, 0.0, 'RECEIVER', { r: 0.017, size: 0.006, turn: -0.6 }),
      knob(0.09, 0.0, 'COMPASS', { r: 0.017, size: 0.006, turn: 0.5 }),
      row(0.014, -0.025, ['BEACON', 'VOICE'], { size: 0.0055 }),
      row(-0.044, -0.05, ['INTER', 'TRANS', 'LIGHT'], { size: 0.0055, on: false }),
    ],
  });
  // Magnetic compass in its tapered case on the windscreen's centre post, stayed to the sill.
  surface(
    d,
    [
      [4.236, 0.045, 8.27, 8.28],
      [4.23, 0.055, 8.252, 8.296],
      [4.086, 0.066, 8.252, 8.42],
      [4.062, 0.06, 8.262, 8.435],
    ].map(([y, x, aft, front]) => [
      [x, y, front],
      [x, y, aft],
      [-x, y, aft],
      [-x, y, front],
    ]),
    black,
    { toward: (x, _, z) => [x * 3, 0, z > 8.3 ? 0.2 : -1], crease: 30 },
  );
  fixed.box([0.092, 0.006, 0.012], [0, 4.2355, 8.275], RIM);
  cardGyro(cabin, bindings, 'DC3-compass', [0, 4.15, 8.2505], 0.043, { face: false });
  for (const s of [-1, 1])
    fixed.bar([s * 0.05, 4.08, 8.35], [s * 0.2, 4.002, 8.48], 0.0045, STEEL, 6);

  // ------------------------------------------------------------------ centre pedestal
  // Levers from the C-47A photo: white propeller knobs on the captain's side, black throttles in
  // the middle, red mixtures.
  const profile = [
    [8.13, deck],
    [8.13, 3.3],
    [8.04, 3.375],
    [7.93, 3.415],
    [7.8, 3.428],
    [7.67, 3.408],
    [7.57, 3.362],
    [7.5, 3.29],
    [7.42, 3.05],
    [7.44, deck],
  ];
  consoleBlock(d, { profile, width: 0.41, bevel: 0.012, material: black });
  const q = group(cabin, 'DC3-quadrant'),
    slotted = profile.slice(2, 7),
    slots = fused(q, { still: true });
  const pivot = [3.12, 7.8];
  for (const [i, x, colour, length, signal] of [
    [0, 0.16, IVORY, 0.47, null],
    [1, 0.102, IVORY, 0.47, null],
    [2, 0.03, RUBBER, 0.52, 'power'],
    [3, -0.03, RUBBER, 0.52, 'power'],
    [4, -0.102, RED, 0.44, null],
    [5, -0.16, RED, 0.44, null],
  ]) {
    // The slot: a dark strip over the quadrant's curved top.
    for (let k = 0; k + 1 < slotted.length; k++) {
      const [z0, y0] = slotted[k],
        [z1, y1] = slotted[k + 1];
      slots.box(
        [0.013, 0.003, Math.hypot(z1 - z0, y1 - y0) + 0.002],
        [x, (y0 + y1) / 2 + 0.0005, (z0 + z1) / 2],
        '#0c0e0f',
        [Math.atan2(y0 - y1, z0 - z1) * -1, 0, 0],
      );
    }
    const lever = group(q, `DC3-lever-${i}`, [x, ...pivot]),
      l = fused(lever),
      // Throttles rest closed (aft); propeller and mixture levers rest full forward.
      lean = signal ? -0.35 : 0.33,
      along = (r, back = 0) => [
        0,
        r * Math.cos(lean) + back * Math.sin(lean),
        r * Math.sin(lean) - back * Math.cos(lean),
      ];
    // A flat bar cranked aft near the top, as the Douglas levers are.
    l.box([0.01, length - 0.33, 0.02], along(0.27 + (length - 0.33) / 2), DARK_STEEL, [lean, 0, 0]);
    l.box([0.009, 0.085, 0.017], along(length - 0.025, 0.012), DARK_STEEL, [lean - 0.3, 0, 0]);
    l.add(new T.SphereGeometry(0.0245, 12, 8), colour, along(length + 0.022, 0.026));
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
  // Elevator trim wheel on the captain's side of the pedestal, with its winding knob and scale.
  const [wy, wz] = [3.2, 7.68];
  slots.add(new T.TorusGeometry(0.145, 0.0125, 6, 28).rotateY(Math.PI / 2), IVORY, [0.24, wy, wz]);
  for (let i = 0; i < 4; i++) {
    const a = 0.4 + (i * Math.PI) / 2;
    slots.bar(
      [0.24, wy, wz],
      [0.24, wy + Math.sin(a) * 0.14, wz + Math.cos(a) * 0.14],
      0.008,
      IVORY,
      6,
    );
  }
  slots.add(new T.CylinderGeometry(0.028, 0.032, 0.05, 12).rotateZ(-Math.PI / 2), STEEL, [
    0.228,
    wy,
    wz,
  ]);
  slots.add(new T.CylinderGeometry(0.012, 0.012, 0.045, 8).rotateZ(Math.PI / 2), RUBBER, [
    0.272,
    wy + 0.11,
    wz - 0.092,
  ]);
  // Rudder and aileron trim cranks, the tail-wheel lock and the fuel selectors on its aft face.
  slots.finish();
  controlPlate(cabin, 'DC3-pedestal-face', {
    at: [0, 3.17, 7.459],
    rotation: [0.32, 0, 0],
    size: [0.36, 0.215],
    colour: '#2f3537',
    density: 900,
    items: [
      ...[-1, 1].map((s) =>
        knob(s * 0.115, 0.048, s < 0 ? 'FUEL LEFT' : 'FUEL RIGHT', {
          r: 0.026,
          high: 0.024,
          size: 0.0068,
          mark: '#d9b13a',
          turn: s * 0.5,
        }),
      ),
      knob(0, 0.05, 'RUDDER TRIM', { r: 0.022, high: 0.03, style: 'round', size: 0.0068 }),
      knob(0, -0.052, 'AILERON TRIM', { r: 0.022, high: 0.03, style: 'round', size: 0.0068 }),
      row(-0.05, -0.145, ['COWL L', 'COWL R'], {}),
      row(-0.05, 0.095, ['CROSS FEED', 'TAIL LOCK'], { on: false }),
    ],
  });
  controlPlate(cabin, 'DC3-pedestal-legends', {
    at: [0, 3.33, 7.533],
    rotation: [0.8, 0, 0],
    size: [0.36, 0.066],
    colour: '#2f3537',
    density: 900,
    screws: false,
    items: [
      legend(-0.131, 0.012, 'PROPELLER', { size: 0.0085 }),
      legend(0, 0.012, 'THROTTLE', { size: 0.0085 }),
      legend(0.131, 0.012, 'MIXTURE', { size: 0.0085 }),
      ...[-0.066, 0.066].map((x) => knob(x, -0.008, '', { r: 0.013, style: 'round' })),
    ],
  });
  // Landing gear latch and flap lever on the floor between the seats, aft of the pedestal; both
  // swing forward for down.
  const floorQuadrant = group(cabin, 'DC3-floor-quadrant', [-0.1, deck, 7.22]),
    fq = fused(floorQuadrant, { still: true });
  fq.add(roundedBox([0.2, 0.05, 0.16], 0.012, 1), RIM, [0, 0.025, 0]);
  for (const x of [0.045, -0.055]) fq.box([0.012, 0.003, 0.12], [x, 0.051, 0], '#0c0e0f');
  fq.finish();
  for (const [name, x, action, height, colour] of [
    ['DC3-gear-lever', 0.045, 'gear', 0.34, RED],
    ['DC3-flap-lever', -0.055, 'flaps', 0.28, RUBBER],
  ]) {
    const g = group(floorQuadrant, name, [x, 0.04, 0]),
      l = fused(g);
    l.add(new T.CylinderGeometry(0.016, 0.016, 0.028, 10).rotateZ(Math.PI / 2), STEEL);
    l.bar([0, 0, 0], [0, height, -0.02], 0.009, STEEL, 8, 0.007);
    if (action === 'gear') {
      // Ball grip and the hinged latch plate that blocks the lever until lifted.
      l.add(new T.SphereGeometry(0.021, 10, 8), colour, [0, height + 0.012, -0.02]);
      l.box([0.032, 0.06, 0.006], [0, 0.1, -0.02], '#c79a2b', [-0.08, 0, 0]);
    } else l.add(roundedBox([0.03, 0.05, 0.03], 0.01, 1), colour, [0, height + 0.012, -0.02]);
    l.finish();
    g.userData.aircraftControl = {
      action,
      motion: { property: 'rotation', axis: 'x', scale: 0.6, offset: -0.3 },
    };
  }

  // ------------------------------------------------------------------ flying controls and seats
  for (const side of [-1, 1]) {
    const pitch = group(cabin, `DC3-column-${side}`, [side * 0.56, deck, 7.92]),
      p = fused(pitch);
    // Tapered column from its floor boot to a collar under the wheel hub.
    p.add(
      lathe(
        [
          [0.075, 0],
          [0.07, 0.03],
          [0.05, 0.05],
          [0.046, 0.08],
          [0.034, 0.1],
        ],
        14,
      ),
      RUBBER,
    );
    p.bar([0, 0.05, 0], [0, 0.72, -0.046], 0.034, RIM, 12, 0.027);
    p.add(new T.CylinderGeometry(0.036, 0.036, 0.03, 14), DARK_STEEL, [0, 0.715, -0.045]);
    p.finish();
    const roll = group(pitch, `DC3-wheel-${side}`, [0, 0.76, -0.05]),
      w = fused(roll);
    douglasWheel(w);
    w.finish();
    bindings.push(
      // Nose up pulls the column aft; right bank turns the wheel clockwise from the seat.
      { node: pitch.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.16 },
      { node: roll.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.75 },
    );
    for (const sign of [-1, 1]) {
      const x = side * 0.56 + sign * 0.16,
        g = group(cabin, `DC3-pedal-${side}-${sign}`, [x, deck + 0.12, 7.98]),
        f = fused(g);
      douglasPedal(f, sign);
      f.finish();
      // The shoe on the deck that the pedal's arm slides in.
      fixed.box([0.05, 0.034, 0.24], [x + sign * 0.05, deck + 0.015, 8.08], DARK_STEEL);
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -sign * 0.05,
      });
    }
    crewSeat(d, 'vintage', {
      at: [side * 0.56, 3.42, 7.37],
      width: 0.48,
      depth: 0.46,
      back: 0.56,
      floor: 3.42 - deck,
      palette: {
        cushion: cloth,
        trim: cloth,
        shell: green,
        metal: P.steel,
        strap: webbing,
        buckle: P.alloy,
      },
    });
  }

  // ------------------------------------------------------------------ walls, roof and floor
  const { trim, skin: wall } = m,
    aft = 6.62,
    corridor = 5.55,
    toEye = [0, 3.9, 7.2];
  for (const side of [1, -1]) {
    m.sideLining(d, side, green, 0.012, aft);
    // Below the sill the wall steps in to a ledge the length of the seat, and runs to the deck.
    surface(
      d,
      [
        [8.33, 0],
        [8.1, 0],
        [8.02, 1],
        [7.0, 1],
        [6.93, 0],
        [aft, 0],
      ].map(([z, k]) =>
        [
          [0.016, 3.492],
          [0.018, 3.456],
          [0.018 + 0.075 * k, 3.452],
          [0.018 + 0.085 * k, 3.438],
          [0.018 + 0.08 * k, 3.4],
          [0.018 + 0.01 * k, 3.33],
          [0.016, 3.28],
          [0.016, deck],
        ].map(([out, y]) => [side * (wall(z, y) - out), y, z]),
      ),
      green,
      { toward: (x) => [-x, 0.2, 0], crease: 40 },
    );
    const [quarter, sliding] = m.panes(side);
    paneFrame(d, quarter, green, { side, width: 0.026, radius: 0.045 });
    paneFrame(d, sliding, green, { side, width: 0.036, radius: 0.07 });
    // The sliding pane's latch, on the frame's forward upright.
    fixed.box([0.014, 0.075, 0.02], [side * 0.985, 3.8, 7.945], DARK_STEEL, [0, 0, side * 0.12]);
    fixed.box([0.03, 0.02, 0.016], [side * 0.965, 3.8, 7.945], RUBBER);
    // Swivelling map lamp over the pane.
    fixed.bar([side * 0.86, 4.27, 7.86], [side * 0.82, 4.235, 7.86], 0.012, DARK_STEEL, 8);
    fixed.bar([side * 0.83, 4.25, 7.89], [side * 0.79, 4.21, 7.81], 0.017, RUBBER, 10, 0.024);
  }
  const roof = [7.985, 7.257, 7.007, aft, corridor].map((z) => ({
    z,
    half: [0, 1, 2, 3.03].map((v) => trim(1, z, v, 0.024).slice(0, 2)),
  }));
  headliner(d, roof, quilt);
  stitching(d, roof, green);
  // Window posts and header: flat green strips over the frames.
  const [base, head] = m.screen;
  const strip = (points, width) => ribbon(d, points, green, { width, high: 0.026, toward: toEye });
  strip([base[0], head[0]], 0.05);
  for (const s of [1, -1])
    strip(
      [base[3], head[3]].map(([x, y, z]) => [s * x, y, z]),
      0.056,
    );
  strip(mirrored([head[3], head[2], head[1], head[0]]), 0.06);
  strip(mirrored([base[3], base[2], base[1], base[0]]), 0.045);
  // Bulkhead behind the seats, its doorway open to the passage aft.
  const outer = [m.rowAt(aft, deck), 8, 7, 6, 5, 4, 3, 2, 1, 0].map((v) => trim(1, aft, v, 0.008)),
    door = [
      [-0.3, deck, aft],
      [-0.3, 4.46, aft],
      [-0.24, 4.52, aft],
      [0.24, 4.52, aft],
      [0.3, 4.46, aft],
      [0.3, deck, aft],
    ];
  sheet(d, [...mirrored(outer), ...door], green, [0, 0, 1]);
  ribbon(
    d,
    door.map(([x, y, z]) => [x * 1.05, y + (y > 4 ? 0.012 : 0), z]),
    quilt,
    { width: 0.045, high: 0.02, toward: [0, 3.7, 30] },
  );
  for (const s of [1, -1])
    sheet(
      d,
      [
        [s * 0.31, deck, aft],
        [s * 0.31, deck, corridor],
        [s * 0.31, 4.7, corridor],
        [s * 0.31, 4.7, aft],
      ],
      liner,
      [-s, 0, 0],
    );
  // Fuse panel behind the first officer, fire extinguisher behind the captain.
  controlPlate(cabin, 'DC3-fuse-panel', {
    at: [-0.68, 3.95, aft + 0.001],
    rotation: [0, Math.PI, 0],
    size: [0.42, 0.34],
    depth: 0.02,
    colour: '#2f3537',
    density: 700,
    items: [
      legend(0, 0.145, 'FUSES', { size: 0.011 }),
      row(0.09, -0.125, ['MAIN BUS', 'BATT', 'GEN L', 'GEN R', 'RADIO', 'SPARE'], {}),
      ...[0.02, -0.04, -0.1].flatMap((y) =>
        Array.from({ length: 7 }, (_, i) =>
          knob(-0.15 + i * 0.05, y, '', { r: 0.011, style: 'round', colour: '#161819' }),
        ),
      ),
    ],
  });
  fixed.add(
    lathe(
      [
        [0.055, 0],
        [0.055, 0.3],
        [0.035, 0.34],
        [0.018, 0.35],
        [0.018, 0.4],
        [0, 0.4],
      ],
      12,
    ),
    RED,
    [0.62, 3.35, aft + 0.075],
  );
  for (const y of [3.42, 3.6]) fixed.box([0.13, 0.02, 0.09], [0.62, y, aft + 0.045], DARK_STEEL);
  fixed.box([0.02, 0.02, 0.1], [0.62, 3.73, aft + 0.11], RUBBER);
  // The deck runs out to the skin and aft along the passage; the forward cabin bulkhead stands on
  // the step down to the cabin floor.
  const deckHalf = (z) => Math.min(wall(z, deck), wall(z, deck + 0.05)) - 0.008;
  surface(
    d,
    [8.34, 7.994, 7.007, corridor].map((z) => [
      [deckHalf(z), deck, z],
      [-deckHalf(z), deck, z],
    ]),
    black,
    { toward: () => [0, 1, 0] },
  );
  sheet(
    d,
    [deck, 3.2, 3.52]
      .map((y) => [wall(8.34, y) - 0.006, y, 8.34])
      .concat([3.52, 3.2, deck].map((y) => [0.006 - wall(8.34, y), y, 8.34])),
    green,
    [0, 0, -1],
  );
  cabinAft(d, m, { liner, cloth, deck, corridor });
  fixed.finish();
  group(cabin, 'cockpit-side-trim');
  d.finish();

  // Controls without a modeled part, placed where the DC-3 has them (cockpit frame; the builder
  // converts them with dc3FrameStations once the cabin is posed). The ignition selectors turn on
  // the overhead plate, the guarded master under them; the parking brake handle is on the
  // pedestal's left face, clear of the captain's cushion and the trim wheel.
  oh.updateMatrix();
  const overhead = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(oh.matrix).toArray(),
    up = [oh.rotation.x, 0, 0],
    stations = [
      ...[1, -1].map((side, engine) => ({
        action: 'engine',
        engine,
        style: 'rotary',
        scale: 1.15,
        at: overhead(side * 0.055, -0.045, -0.006),
        rotation: up,
      })),
      {
        action: 'engine',
        style: 'guarded',
        scale: 1.3,
        at: overhead(0, 0.078, -0.006),
        rotation: up,
        label: 'MASTER',
        labelAt: [0, 0.04, -0.001],
        labelHeight: 0.0075,
      },
      {
        action: 'brake',
        style: 'tee',
        scale: 1.2,
        at: [0.206, 3.2, 7.96],
        rotation: [0, -Math.PI / 2, 0],
        label: 'PARK BRK',
        labelAt: [0, 0.035, -0.002],
        labelHeight: 0.011,
      },
    ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Diamond stitching over the padded roof, as in the photographed cabin: seams that run on across
 * the lining's facets, by the distance round the roof and along it. */
function stitching(d, roof, material, pitch = 0.2) {
  const n = roof[0].half.length - 1,
    // Distance round the roof to each profile point, from the crown out, on the widest station.
    reach = [0];
  for (let j = 1; j <= n; j++) {
    const [a, b] = [roof[1].half[j - 1], roof[1].half[j]];
    reach.push(reach[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const front = roof[0].z - 0.02,
    back = 6.64,
    at = (s, z) => {
      const side = Math.sign(s) || 1,
        u = Math.min(reach[n], Math.abs(s)),
        j = Math.max(
          1,
          reach.findIndex((v) => v >= u - 1e-9),
        ),
        f = (u - reach[j - 1]) / (reach[j] - reach[j - 1]),
        i = Math.max(
          1,
          roof.findIndex((r) => r.z <= z + 1e-9),
        ),
        g = (roof[i - 1].z - z) / (roof[i - 1].z - roof[i].z),
        point = [0, 1].map((k) => {
          const [a, b] = [i - 1, i].map((r) => {
            const [p, q] = [roof[r].half[j - 1][k], roof[r].half[j][k]];
            return p + (q - p) * f;
          });
          return a + (b - a) * g;
        });
      // Proud of the padding, towards the middle of the cabin.
      const away = 0.0045 / Math.hypot(point[0], point[1] - 3.6);
      return [side * point[0] * (1 - away), point[1] - (point[1] - 3.6) * away, z];
    },
    // Seams bend where the lining does: at the facets' edges and the stations.
    bends = [...reach.slice(1).map((v) => -v), ...reach];
  for (const slope of [1, -1])
    for (let k = -Math.ceil(3 / pitch); k <= Math.ceil(3 / pitch); k++) {
      const zAt = (s) => 7.3 + k * pitch + slope * s,
        cuts = [
          ...bends,
          ...[front, back, ...roof.map((r) => r.z)].map((z) => (z - 7.3 - k * pitch) * slope),
        ]
          .filter((s) => Math.abs(s) <= reach[n] && zAt(s) <= front + 1e-6 && zAt(s) >= back - 1e-6)
          .sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i++) {
        if (cuts[i + 1] - cuts[i] < 1e-4) continue;
        const [a, b] = [at(cuts[i], zAt(cuts[i])), at(cuts[i + 1], zAt(cuts[i + 1]))],
          w = 0.0024;
        quad(
          d,
          [a[0], a[1], a[2] - w],
          [a[0], a[1], a[2] + w],
          [b[0], b[1], b[2] + w],
          [b[0], b[1], b[2] - w],
          material,
          [0, -1, 0],
        );
      }
    }
}

/** A board `points` [x, y] standing off the instrument panel, a dark joint round its foot. */
function raised(d, points, z, face, material, joint) {
  raisedPlate(d, points, z, { out: z - face, radius: 0.025, material, joint });
}

/** The passenger cabin behind the flight deck: 21 seats two and one abreast (the airline
 * manual's plan), hat racks and end bulkheads, kept inside the skin where the tail narrows. */
function cabinAft(d, m, { liner, cloth, deck, corridor }) {
  const wall = m.skin,
    floors = [
      [corridor, 1, 2.19],
      [-0.8, 1, 2.19],
      [-2.1, 0.92, 2.34],
      [-3.8, 0.68, 2.72],
    ],
    floorAt = (z) => {
      const i = Math.max(
          0,
          Math.min(floors.length - 2, floors.findIndex((f) => f[0] <= z + 1e-9) - 1),
        ),
        a = floors[i],
        b = floors[i + 1],
        f = Math.max(0, Math.min(1, (a[0] - z) / (a[0] - b[0])));
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    },
    stations = Array.from({ length: 20 }, (_, i) => corridor + ((-3.8 - corridor) * i) / 19);
  // Trimmed to the skin at its height: straight-edged panels poked out of the belly.
  surface(
    d,
    stations.map((z) => {
      const [half, y] = floorAt(z),
        x = Math.min(half, wall(z, y) - 0.02, wall(z, y + 0.02) - 0.02);
      return [
        [x, y, z],
        [-x, y, z],
      ];
    }),
    m.dark,
    { toward: () => [0, 1, 0] },
  );
  for (let row = 0; row < 7; row++)
    for (const seatX of [0.78, 0.23, -0.78]) {
      const z = 4.7 - row * 0.99,
        foot = floorAt(z)[1],
        // Window-side seats come in where the cabin narrows aft (cushion corners showed outside).
        x = Math.sign(seatX) * Math.min(Math.abs(seatX), wall(z, 2.49) - 0.255);
      beveledBox(d, [0.47, 0.13, 0.55], [x, 2.55, z], cloth, 0.04);
      beveledBox(d, [0.47, 0.78, 0.15], [x, 2.94, z - 0.24], cloth, 0.045);
      for (const dx of [-0.235, 0.235]) d.box([0.045, 0.055, 0.42], [x + dx, 2.84, z], m.dark);
      // A pedestal, set in where the floor narrows, and the head cloth.
      const base = Math.sign(x) * Math.min(Math.abs(x), wall(z, foot + 0.02) - 0.18);
      d.box([0.3, 2.5 - foot, 0.3], [base, (2.5 + foot) / 2, z], m.dark);
      sheet(
        d,
        [
          [x - 0.145, 3.11, z - 0.317],
          [x + 0.145, 3.11, z - 0.317],
          [x + 0.145, 3.29, z - 0.317],
          [x - 0.145, 3.29, z - 0.317],
        ],
        liner,
        [0, 0, -1],
      );
    }
  // Hat racks clear of the skin where the crown narrows aft.
  for (const side of [-1, 1]) d.box([0.24, 0.025, 6.8], [side * 0.93, 4.03, 1.7], liner);
  const heights = [2.19, 2.5, 2.9, 3.3, 3.7, 4.05, 4.38],
    rim = heights.map((y) => [Math.min(1.04, wall(corridor, y) - 0.015), y, corridor]);
  // One face to the cabin, one to the passage.
  for (const facing of [-1, 1])
    sheet(
      d,
      [...rim, ...rim.map(([x, y, z]) => [-x, y, z]).reverse()],
      liner,
      [0, 0, facing],
      [
        [
          [-0.29, deck + 0.01, corridor],
          [-0.29, 4.3, corridor],
          [0.29, 4.3, corridor],
          [0.29, deck + 0.01, corridor],
        ],
      ],
    );
  // The aft bulkhead, joined to the skin all round.
  const back = [2.72, 3, 3.3, 3.6, 3.92].map((y) => [wall(-3.8, y) - 0.008, y, -3.8]);
  sheet(d, [...back, ...back.map(([x, y, z]) => [-x, y, z]).reverse()], liner, [0, 0, 1]);
}
