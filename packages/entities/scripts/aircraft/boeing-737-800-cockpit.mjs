/** Boeing 737-800 (NG) flight deck. Geometry only, original, from published and replica-builder
 * dimensions; positions are relative to the seated eye.
 *
 * - Main panel: one flat plane leaning 15 degrees back, about 1.5 m wide, its lower edge 0.58 m above
 *   the floor (CAD-derived figures, AVSIM thread 133071). Five identical 8 in display units in one
 *   row with level tops, PFD outboard at 0.50 m and ND inboard at 0.29 m each side; the sixth unit
 *   lies on the forward pedestal between the two CDUs, tilted about 30 degrees from horizontal.
 * - Glareshield: mode control panel about 470 x 73 mm, its face 0.31 m aft of the main panel. It is
 *   set so the published 15 degrees over the nose holds and its lower edge clears the display
 *   glass and most of the selector strip over it.
 * - Pedestal: three bays, about 0.47 m wide and 1.1 m long. CDUs 228 x 146 mm. Striped stabilizer
 *   trim wheels either side of the throttle quadrant, speedbrake left, flaps right, fire handles.
 * - Overhead: forward section 0.66 m wide in five columns, the aft section behind it.
 * - Arrangement and controls (FCOM 7.10/9.10 and the ATA Airlines 737-800 deck photograph, Nick
 *   Bartolotta, CC BY-SA 3.0): the integrated standby display over the radio magnetic indicator
 *   left of the upper display, gear lights and lever right of it, flap gauge above; columns rising
 *   from the floor to black wheels with the checklist clip over the hub; thrust levers with
 *   piggyback reversers, TO/GA and A/T disconnect switches; the two start levers aft of them; speed
 *   brake lever left, flap lever in its gate right, parking brake lever left aft with its light,
 *   stabilizer trim cutouts right aft; the APU switch on the forward overhead.
 * Where the model's own eye, floor and nose differ from the aircraft, the eye-relative figures win.
 */
import {
  flapSelectorGeometry,
  handleGeometry,
  leverGeometry,
  parkingBrakeGeometry,
  place,
  roundedBox,
  switchGeometry,
} from './cockpit-parts.mjs';
import {
  breakers,
  digits,
  frame,
  grille,
  key,
  knob,
  lamp,
  legend,
  meter,
  rule,
  spread,
  toggle,
} from './control-plates.mjs';
import { flightDeck } from './flight-deck-kit.mjs';
import { mat } from './mesh-kit.mjs';

const RAD = Math.PI / 180,
  // Boeing knobs: mid grey with a white index.
  GREY = { colour: '#7d7f7c', mark: '#f3f3ec' },
  RED = { fill: '#5c1d19', ink: '#ef9a8c' },
  AMBER = { fill: '#5e4716', ink: '#efc670' };
/** Annunciators in a row, dark while all is normal, from `a` to `b`. */
const lights = (y, a, b, labels, options) =>
    spread(labels.length, a, b).map(
      (x, i) => labels[i] && lamp(x, y, labels[i], { w: 0.0235, h: 0.0095, ...options }),
    ),
  /** Bat-handled switches in a row, those numbered in `off` thrown down. */
  switches = (y, a, b, labels, { off = [], ...options } = {}) =>
    spread(labels.length, a, b).map(
      (x, i) =>
        labels[i] && toggle(x, y, labels[i], { size: 0.0046, on: !off.includes(i), ...options }),
    );

export function build737Cockpit(ctx) {
  const [ex, ey, ez] = ctx.eye;
  const k = flightDeck(ctx, {
    displays: 'boeing',
    // The windows run from eye u 2.49 less the glazing's uStart 1.2 back to its uEnd 3.4
    // (boeing-737-800.mjs).
    glass: [ez + 2.49 - 3.4, ez + 2.49 - 1.2],
    panel: '#6e6d68',
    plate: '#605f5b',
    face: '#6a6964',
    console: '#7d7c77',
    glareshield: '#2d2d2d',
    seat: {
      cushion: '#70726f',
      trim: '#8d8d88',
      shell: '#7f807c',
      strap: '#4f5254',
      pad: '#33363a',
    },
    liner: '#c9c8c2',
    wall: '#a5a59f',
    door: '#b4b3ad',
    floor: '#57544d',
    lettering: '#f0f0e8',
    cdu: '#34373a',
    parts: {},
  });
  const tilt = 15 * RAD,
    at = [ey - 0.505, ez + 0.76],
    P = k.surface('main-panel', [0, ...at], [0, Math.cos(tilt), Math.sin(tilt)], true),
    half = 0.76,
    foot = -0.155,
    head = 0.153,
    du = [0.175, 0.175];
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    k.display(P, `ND-${tag}`, side * 0.29, 0, du, 'nd');
    k.display(P, `PFD-${tag}`, side * 0.5, 0, du, 'pfd');
  }
  k.display(P, 'upper-DU', 0, 0, du, 'engine', { engine: 'turbofan' });
  k.display(P, 'ISFD', 0.145, 0.043, [0.07, 0.07], 'standby', {
    bezel: { width: [0.008, 0.011], keys: { bottom: 4 } },
  });
  P.ins.directional('RMI', [0.145, -0.055, -0.004], 0.036, 'trueHeading');
  for (const side of [1, -1])
    P.ins.clock(side > 0 ? 'clock-L' : 'clock-R', [side * 0.648, 0.03, -0.004], 0.0305);
  P.ins.dial(
    'flap-indicator',
    [-0.07, 0.1235, -0.004],
    0.021,
    'flapPosition',
    [
      [0, -2.4],
      [1, 2.4],
    ],
    [0, 1],
    'FLAPS',
    { tickLabels: { 0: 'UP', 1: '40' } },
  );
  // Gear lights, the nose's over the mains', then the lever and the limit speeds placard.
  const gearX = -0.145,
    green = [
      [0, 0.0135],
      [-0.018, -0.0115],
      [0.018, -0.0115],
    ];
  k.plate(P, 'gear-panel', gearX, 0.083, 0.082, 0.066, [
    legend(0, 0.0275, 'LANDING GEAR', { size: 0.0048 }),
    green.map(([x, y], i) => [
      lamp(x, y, '', { w: 0.026, h: 0.0125, fill: '#15181a' }),
      legend(x, y - 0.0098, ['NOSE', 'LEFT', 'RIGHT'][i], { size: 0.0036 }),
    ]),
  ]);
  k.gearLights(
    P,
    'gear-indicator',
    green.map(([x, y]) => [gearX - x, 0.083 + y]),
    { w: 0.022, h: 0.0095 },
  );
  k.gearLever(P, gearX, -0.018, { marks: ['UP', 'OFF', 'DN'], scale: 0.62 });
  k.plate(
    P,
    'speeds-placard',
    gearX,
    -0.114,
    0.066,
    0.05,
    [
      legend(0, 0.0185, 'SPEED LIMITS', { size: 0.0042, fill: '#1c1f21' }),
      [
        'GEAR 270',
        'FLAPS 1 250',
        'FLAPS 5 250',
        'FLAPS 15 200',
        'FLAPS 30 175',
        'FLAPS 40 162',
      ].map((t, i) => legend(0, 0.011 - i * 0.0062, t, { size: 0.0036, fill: '#1c1f21' })),
    ],
    { colour: '#c9c8c0', screws: false, depth: 0.0015, density: 1500 },
  );
  // The selector strip over the displays.
  const upper = (name, x, w, items) =>
    k.plate(P, name, x, 0.1235, w, 0.046, items, { density: 1500 });
  upper('engine-select', 0.027, 0.136, [
    knob(-0.05, -0.006, 'N1 SET', { ...GREY, r: 0.0085, turn: -0.6, size: 0.004 }),
    knob(-0.022, -0.006, 'SPD REF', { ...GREY, r: 0.0085, turn: 0.4, size: 0.004 }),
    toggle(0.004, -0.007, 'FUEL FLOW', { size: 0.004, max: 0.022 }),
    knob(0.031, -0.006, 'AUTO BRAKE', { ...GREY, r: 0.0095, turn: -0.8, size: 0.004 }),
    key(0.057, 0.008, 'ENG', { w: 0.015, h: 0.0095 }),
    key(0.057, -0.009, 'SYS', { w: 0.015, h: 0.0095 }),
  ]);
  upper('yaw-damper', 0.145, 0.086, [
    legend(0, 0.0165, 'YAW DAMPER', { size: 0.0042 }),
    (p) => {
      p.rect(0, 0.004, 0.044, 0.009, '#101315', { r: 0.002 });
      p.rect(0, 0.004, 0.0016, 0.008, '#f2f2ea');
    },
    legend(0, -0.0125, 'NOSE WHEEL STEERING', { size: 0.0034 }),
  ]);
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    upper(`autoflight-${tag}`, side * 0.257, 0.12, [
      [-0.036, -0.009, 0.018].map((x, i) =>
        lamp(x, 0.004, ['A/P P/RST', 'A/T P/RST', 'FMC P/RST'][i], {
          w: 0.0235,
          h: 0.016,
          size: 0.0042,
        }),
      ),
      toggle(0.046, -0.003, 'TEST', { size: 0.004 }),
    ]);
    upper(`display-select-${tag}`, side * 0.413, 0.176, [
      knob(-0.03, -0.007, 'MAIN PANEL DUS', { ...GREY, r: 0.0098, size: 0.0042 }),
      knob(0.03, -0.007, 'LOWER DU', { ...GREY, r: 0.0098, size: 0.0042 }),
      legend(-0.067, 0, 'OUTBD', { size: 0.0036 }),
      legend(0.067, 0, 'NORM', { size: 0.0036 }),
    ]);
    upper(`below-gs-${tag}`, side * 0.56, 0.1, [
      lamp(0, 0, 'BELOW G/S P-INHIBIT', { w: 0.052, h: 0.015, ...RED, size: 0.0046 }),
    ]);
    // Panel lighting left, the ground-proximity inhibits right, along the lower edge.
    k.plate(
      P,
      `lower-panel-${tag}`,
      side * 0.45,
      -0.1275,
      0.36,
      0.043,
      side > 0
        ? [
            ['MAP', 'CHART', 'PANEL', 'BACKGND', 'AFDS FLOOD'].map((t, i) =>
              knob(-0.145 + i * 0.05, -0.005, t, { ...GREY, r: 0.0095, turn: 0.5, size: 0.0044 }),
            ),
            toggle(0.115, -0.006, 'NOSE WHEEL', { size: 0.0042 }),
            key(0.15, -0.004, 'RESET', { w: 0.018, h: 0.013 }),
          ]
        : [
            lamp(-0.15, 0, 'GPWS INOP', { w: 0.028, h: 0.016, ...AMBER, size: 0.0046 }),
            key(-0.118, 0, 'TEST', { w: 0.018, h: 0.013 }),
            ['FLAP INHIBIT', 'GEAR INHIBIT', 'TERR INHIBIT'].map((t, i) => [
              toggle(-0.075 + i * 0.03, -0.008, '', { guard: '#26282a' }),
              legend(-0.075 + i * 0.03, 0.0145, t, { size: 0.0036, max: 0.027 }),
            ]),
            ['PANEL', 'CHART', 'MAP'].map((t, i) =>
              knob(0.045 + i * 0.045, -0.005, t, { ...GREY, r: 0.0095, turn: 0.5, size: 0.0044 }),
            ),
          ],
      { density: 1200 },
    );
  }
  // Glareshield: the MCP's face stands 0.31 m aft of the panel; 15 degrees clear over its top.
  const depth = 0.045,
    lipZ = at[1] - 0.31 + depth,
    topY = ey - Math.tan(15.4 * RAD) * (lipZ - ez),
    top = P.world([0, head, 0]),
    gs = k.glareshield({
      lipZ,
      topY,
      height: 0.077,
      panelTopZ: top[2],
      panelTopY: top[1],
      panelHalf: half,
      flat: 0.5,
      slope: 0.45,
      endHeight: 0.045,
    }),
    unit = { depth, density: 1450 },
    // The panel's upper edge follows the glareshield down at its ends.
    edge = (x) => Math.min(head, (gs.panelTop(x) - at[0]) / Math.cos(tilt)),
    // Course, speed and altitude windows glow amber on this deck (the photograph).
    figures = (x, text, w, label) =>
      digits(x, 0.0175, w, 0.0145, text, { colour: 'amber', size: 0.0095, label });
  k.plate(
    gs.S,
    'MCP',
    0,
    gs.middle(0),
    0.472,
    0.071,
    [
      figures(-0.196, '131', 0.03, 'COURSE'),
      figures(-0.112, '250', 0.034, 'IAS/MACH'),
      figures(-0.036, '131', 0.03, 'HEADING'),
      figures(0.041, '10000', 0.046, 'ALTITUDE'),
      figures(0.107, '-0000', 0.044, 'VERT SPEED'),
      figures(0.2, '131', 0.03, 'COURSE'),
      [-0.196, -0.112, -0.036, 0.041, 0.2].map((x, i) =>
        knob(x, -0.0065, '', { ...GREY, style: 'round', r: i % 4 ? 0.0098 : 0.0085, high: 0.016 }),
      ),
      [-0.223, 0.2265].map((x) => toggle(x, -0.017, 'F/D', { ends: ['ON', 'OFF'] })),
      toggle(-0.154, 0.012, 'A/T ARM', { size: 0.004 }),
      ...[
        [-0.166, -0.024, 'N1'],
        [-0.142, -0.024, 'SPEED'],
        [-0.085, -0.024, 'LVL CHG'],
        [-0.075, -0.002, 'VNAV'],
        [-0.036, -0.026, 'HDG SEL'],
        [0.0, 0.004, 'LNAV'],
        [0.0, -0.011, 'VOR LOC'],
        [0.0, -0.026, 'APP'],
        [0.07, -0.018, 'ALT HLD'],
        [0.095, -0.024, 'V/S'],
        [0.15, 0.013, 'CMD A'],
        [0.173, 0.013, 'CMD B'],
        [0.15, -0.005, 'CWS A'],
        [0.173, -0.005, 'CWS B'],
      ].map(([x, y, t, on]) =>
        key(x, y, t, { w: 0.0185, h: 0.0115, ...(on ? { bar: '#54c878' } : {}) }),
      ),
      legend(0.1615, 0.0285, 'A/P ENGAGE', { size: 0.004 }),
      key(0.1615, -0.024, 'DISENGAGE', { w: 0.045, h: 0.0095, high: 0.006 }),
      // Vertical speed thumbwheel.
      (p) => p.block(0.119, -0.012, 0.0085, 0.023, 0, 0.006, '#8d8f8b'),
    ],
    unit,
  );
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R',
      s = (x) => side * x;
    k.plate(
      gs.S,
      `EFIS-${tag}`,
      side * 0.299,
      gs.middle(0.299),
      0.12,
      0.071,
      [
        knob(-0.04, 0.0145, 'MINS', { ...GREY, style: 'round', r: 0.0082, size: 0.0038 }),
        knob(0.04, 0.0145, 'BARO', { ...GREY, style: 'round', r: 0.0082, size: 0.0038 }),
        key(-0.0105, 0.0245, 'FPV', { w: 0.014, h: 0.0095 }),
        key(0.0105, 0.0245, 'MTRS', { w: 0.014, h: 0.0095 }),
        toggle(-0.047, -0.0095, '', { ends: ['VOR1', 'ADF1'] }),
        toggle(0.047, -0.0095, '', { ends: ['VOR2', 'ADF2'] }),
        knob(-0.0195, -0.0065, '', {
          ...GREY,
          r: 0.0088,
          turn: 0.35,
          stops: [
            [-1.1, 'APP'],
            [-0.4, 'VOR'],
            [0.35, 'MAP'],
            [1.1, 'PLN'],
          ],
        }),
        knob(0.0195, -0.0065, '', {
          ...GREY,
          r: 0.0088,
          turn: -0.5,
          stops: [
            [-1.1, '10'],
            [-0.5, '20'],
            [0.1, '40'],
            [0.7, '80'],
          ],
        }),
        spread(7, -0.048, 0.048).map((x, i) =>
          key(x, -0.0282, ['WXR', 'STA', 'WPT', 'ARPT', 'DATA', 'POS', 'TERR'][i], {
            w: 0.0138,
            h: 0.0088,
          }),
        ),
      ],
      unit,
    );
    // Fire warning and master caution outboard, the six system annunciators beside them.
    k.plate(
      gs.S,
      `warnings-${tag}`,
      side * 0.428,
      gs.middle(0.428) - 0.005,
      0.13,
      0.05,
      [
        lamp(s(-0.048), 0, 'FIRE WARN', { w: 0.025, h: 0.025, ...RED, size: 0.0052 }),
        lamp(s(-0.02), 0, 'MASTER CAUTION', { w: 0.025, h: 0.025, ...AMBER, size: 0.0052 }),
        [
          ['FLT CONT', 'ELEC'],
          ['IRS', 'APU'],
          ['FUEL', 'OVHT/DET'],
        ].map((pair, r) =>
          pair.map((t, c) =>
            lamp(s(0.0275) + (c - 0.5) * 0.031, 0.0145 - r * 0.0145, t, {
              w: 0.0285,
              h: 0.0125,
              size: 0.0046,
            }),
          ),
        ),
      ],
      { depth: 0.03 },
    );
  }
  const sides = k.skinContour(P, half, foot, edge(half));
  k.panelSheet(P, [
    ...sides.slice(0, sides.length / 2),
    ...spread(17, -half, half)
      .slice(1, -1)
      .map((x) => [x, edge(x)]),
    ...sides.slice(sides.length / 2),
  ]);
  // The panel's ends carry a loudspeaker each.
  for (const R of k.sideReturns(P, half, foot, edge(half), { low: -0.19 })) {
    const w = Math.min(0.125, R.width * 0.5);
    k.plate(R, 'loudspeaker', 0, -0.02, w, w, [grille(0, 0, w * 0.42, { colour: '#55544f' })], {
      depth: 0.012,
      density: 700,
    });
  }

  // Forward electronic panel: CDU, lower display, CDU at 30 degrees; then the throttle stand
  // between the trim wheels, and the aft electronic panel a step below it.
  const base = P.world([0, foot, 0]),
    cduLen = 0.247,
    fwd = [
      [base[2] - 0.004, base[1]],
      [base[2] - 0.004 - cduLen * Math.cos(30 * RAD), base[1] - cduLen * Math.sin(30 * RAD)],
    ],
    qz = fwd[1][0],
    qY = fwd[1][1] + 0.012,
    qAft = ez + 0.13,
    stand = [
      [qz + 0.03, qY],
      [qAft, qY],
    ],
    rack = [
      [qAft + 0.002, qY - 0.045],
      [ez - 0.46, qY - 0.045],
    ],
    standHalf = 0.147;
  k.prism(fwd, 0, 0.255);
  k.prism(stand, 0, standHalf);
  k.prism(rack, 0, 0.235, k.m.console);
  const F = k.onSegment('pedestal-forward', fwd, 0),
    Q = k.onSegment('throttle-quadrant', stand, 0),
    A = k.onSegment('aft-pedestal', rack, 0),
    qy = (z) => z - (stand[0][0] + stand[1][0]) / 2,
    P2 = k.parts,
    ivory = mat(`${ctx.prefix}-lever-d9d5c9`, '#d9d5c9', { roughness: 0.8 });
  k.display(F, 'lower-DU', 0, 0.006, du, 'systems', { title: 'SYS' });
  for (const side of [1, -1])
    k.cdu(F, side > 0 ? 'CDU-1' : 'CDU-2', side * 0.174, 0, [
      'ACT RTE LEGS',
      '131  WPT 01  12NM',
      '250/ 10000',
      '128  WPT 02  24NM',
      '290/ FL240',
      '126  WPT 03  51NM',
      '.785/ FL350',
    ]);
  // Thrust levers in their housing (the crew's "all throttles"), reversers piggyback, TO/GA under
  // each knob and the A/T disconnect at its outboard end; the start levers aft of them.
  const lever = qy(ez + 0.345);
  k.thrustLevers(Q, {
    xs: [0.034, -0.034],
    y: lever,
    slot: 0.17,
    cover: {
      w: 0.146,
      h: 0.33,
      dy: -0.03,
      t: 0.016,
      items: [
        [-1, 1].map((s) => [
          // The stabilizer trim's green band beside each slot.
          rule(
            [
              [s * 0.06, 0.06],
              [s * 0.06, 0.012],
            ],
            { colour: '#57b96f', wide: 0.006 },
          ),
          legend(s * 0.06, 0.078, 'APL NOSE DOWN', { size: 0.0036, max: 0.022 }),
          legend(s * 0.06, -0.008, 'APL NOSE UP', { size: 0.0036, max: 0.022 }),
        ]),
        [-0.03, 0.03].map((x, i) => [
          (p) => p.rect(x, -0.115, 0.009, 0.058, '#0e1011', { r: 0.003 }),
          legend(x * 1.95, -0.078, `${i + 1}`, { size: 0.009 }),
          legend(x * 1.95, -0.096, 'IDLE', { size: 0.0044 }),
          legend(x * 1.95, -0.137, 'CUTOFF', { size: 0.0044, max: 0.022 }),
        ]),
      ],
    },
    draw: (d, _i, x) =>
      leverGeometry(d, {
        style: 'thrust-boeing',
        height: 0.22,
        rake: -0.012,
        side: x > 0 ? 1 : -1,
        palette: { ...P2, black: ivory },
      }),
  });
  for (const [i, x] of [0.03, -0.03].entries())
    k.live(Q.g, `start-lever-${i + 1}`, [x, lever - 0.15, -0.014], {
      stand: true,
      draw: (d) => leverGeometry(d, { style: 'start-lever', height: 0.05, palette: P2 }),
      control: { action: 'engine', engine: `engine-${i + 1}`, style: 'start-lever' },
    });
  // Speed brake down the left side, DOWN detent forward; flaps in their gate down the right.
  k.speedBrakeLever(Q, {
    x: 0.111,
    y: lever,
    slot: 0.16,
    marks: ['DOWN', 'ARMED', '', 'FLIGHT', 'UP'],
    draw: (d) => handleGeometry(d, { style: 'lever', height: 0.17, palette: P2 }),
  });
  k.flapLever(Q, {
    x: -0.111,
    y: lever,
    slot: 0.18,
    marks: ['UP', '1', '2', '5', '10', '15', '25', '30', '40'],
    draw: (d) => flapSelectorGeometry(d, { style: 'lever', height: 0.15, palette: P2 }),
  });
  // Parking brake lever with its light left aft, the stabilizer trim cutouts right aft.
  k.plate(Q, 'park-brake-plate', 0.111, lever - 0.151, 0.066, 0.086, [
    legend(0, 0.036, 'PARKING BRAKE', { size: 0.0044, max: 0.056 }),
    lamp(0.014, -0.034, '', { w: 0.02, h: 0.01, ...RED }),
  ]);
  k.live(Q.g, 'parking-brake', [0.117, lever - 0.142, -0.003], {
    stand: true,
    draw: (d) => parkingBrakeGeometry(d, { style: 'lever', palette: P2 }),
    control: { action: 'brake', style: 'lever' },
  });
  k.plate(Q, 'stab-trim', -0.111, lever - 0.151, 0.066, 0.086, [
    legend(0, 0.036, 'STAB TRIM', { size: 0.005 }),
    [-0.015, 0.015].map((x, i) => [
      toggle(x, -0.004, '', { guard: '#4a4d4f' }),
      legend(x, 0.024, ['MAIN ELEC', 'AUTO PILOT'][i], { size: 0.0036, max: 0.026 }),
    ]),
    legend(0, -0.034, 'CUTOUT', { size: 0.0044 }),
  ]);
  for (const side of [1, -1])
    k.trimWheel(side * (standHalf + 0.024), qY - 0.062, (qz + qAft) / 2 + 0.005, 0.135, {
      marks: 6,
      wide: 0.014,
    });

  // Aft electronic panel: fire handles across the front, then the radios in three columns.
  const rackL = rack[0][0] - rack[1][0],
    ry = (d) => rackL / 2 - d,
    radioPlate = (name, x, y, h, items) =>
      k.plate(A, name, x, ry(y), 0.149, h, items, { density: 1200 }),
    bothSides = (name, y, h, items) => {
      for (const side of [1, -1])
        radioPlate(`${name}-${side > 0 ? 'L' : 'R'}`, side * 0.153, y, h, items);
    };
  k.plate(A, 'fire-panel', 0, ry(0.06), 0.455, 0.096, [
    frame(0, 0, 0.445, 0.088, 'FIRE', { size: 0.0055 }),
    lights(0.026, -0.2, -0.13, ['OVHT DET', 'FAULT'], { w: 0.027 }),
    switches(-0.018, -0.2, -0.13, ['TEST', 'WARN']),
    lights(0.026, 0.13, 0.2, ['L BOTTLE', 'R BOTTLE'], { w: 0.027 }),
    switches(-0.018, 0.13, 0.2, ['EXT TEST', 'BELL']),
    [-0.08, 0, 0.08].map((x, i) => legend(x, -0.033, ['1', 'APU', '2'][i], { size: 0.009 })),
  ]);
  for (const x of [0.08, 0, -0.08]) k.handle(A, x, ry(0.058), { colour: 'red', width: 0.03 });
  const radio = (kind, active, standby) => [
    digits(-0.043, 0.02, 0.05, 0.016, active, { size: 0.0092, label: 'ACTIVE' }),
    digits(0.043, 0.02, 0.05, 0.016, standby, { size: 0.0092, label: 'STANDBY' }),
    key(0, 0.02, 'TFR', { w: 0.017, h: 0.012 }),
    legend(-0.045, -0.02, kind, { size: 0.0062 }),
    key(-0.002, -0.02, 'TEST', { w: 0.018, h: 0.012 }),
    knob(0.043, -0.016, '', { ...GREY, style: 'round', r: 0.012 }),
  ];
  bothSides('VHF-COMM', 0.144, 0.066, radio('VHF COMM', '118300', '121500'));
  bothSides('NAV', 0.213, 0.066, radio('VHF NAV', '110300', '113900'));
  bothSides('audio', 0.313, 0.128, [
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'FLT', 'SVC', 'PA'].map((t, i) => [
      key(-0.06 + i * 0.0172, 0.045, t, { w: 0.0145, h: 0.0125 }),
      knob(-0.06 + i * 0.0172, 0.021, '', { ...GREY, style: 'round', r: 0.0058, high: 0.009 }),
    ]),
    ['NAV1', 'NAV2', 'ADF1', 'ADF2', 'MKR', 'SPKR'].map((t, i) =>
      knob(-0.06 + i * 0.0172, -0.014, t, {
        ...GREY,
        style: 'round',
        r: 0.0058,
        high: 0.009,
        size: 0.004,
      }),
    ),
    switches(-0.046, -0.055, 0.02, ['R/T', 'MASK', 'ALT']),
    knob(0.052, -0.042, 'V B R', { ...GREY, r: 0.0085 }),
  ]);
  radioPlate('cargo-fire', 0, 0.144, 0.066, [
    frame(0, 0, 0.139, 0.059, 'CARGO FIRE', { size: 0.0045 }),
    [-0.045, -0.018].map((x, i) =>
      key(x, 0.002, ['FWD', 'AFT'][i], { w: 0.02, h: 0.016, label: 'ARM' }),
    ),
    key(0.018, 0.002, 'DISCH', { w: 0.024, h: 0.019, fill: '#6b241e', ink: '#f0c1b6' }),
    toggle(0.05, -0.003, 'TEST'),
  ]);
  radioPlate('weather-radar', 0, 0.213, 0.066, [
    legend(-0.03, 0.024, 'WEATHER RADAR', { size: 0.0045 }),
    spread(5, -0.055, 0.009).map((x, i) =>
      key(x, 0.005, ['TEST', 'WX', 'TURB', 'MAP', 'GC'][i], { w: 0.0142, h: 0.012 }),
    ),
    knob(0.045, 0.004, 'TILT', { ...GREY, r: 0.0098, turn: -0.3 }),
    legend(-0.052, -0.021, 'GAIN', { size: 0.0042 }),
    knob(-0.03, -0.021, '', { ...GREY, r: 0.0065 }),
  ]);
  radioPlate('transponder', 0, 0.313, 0.128, [
    digits(-0.025, 0.045, 0.05, 0.017, '2000', { size: 0.0105, label: 'ATC' }),
    knob(0.047, 0.03, '', {
      ...GREY,
      turn: 0.9,
      stops: [
        [-0.9, 'STBY'],
        [0, 'XPNDR'],
        [0.9, 'TA/RA'],
      ],
    }),
    ['1', '2', '3', '4', '5', '6', '7', '0'].map((t, i) =>
      key(-0.052 + (i % 4) * 0.018, 0.017 - Math.floor(i / 4) * 0.0165, t, {
        w: 0.0145,
        h: 0.013,
        size: 0.006,
      }),
    ),
    frame(0, -0.04, 0.139, 0.038, 'ADF', { size: 0.0042 }),
    digits(-0.03, -0.042, 0.05, 0.015, '0350', { size: 0.0092 }),
    knob(0.035, -0.042, '', { ...GREY, style: 'round', r: 0.01 }),
  ]);
  k.plate(
    A,
    'trim-panel',
    0,
    ry(0.44),
    0.455,
    0.116,
    [
      frame(-0.13, 0, 0.18, 0.106, 'AILERON', { size: 0.005 }),
      switches(-0.008, -0.16, -0.1, ['LEFT WING DOWN', 'RIGHT WING DOWN'], { max: 0.04 }),
      frame(0.02, 0, 0.11, 0.106, 'RUDDER TRIM', { size: 0.005 }),
      (p) => {
        p.rect(0.02, 0.03, 0.08, 0.017, '#101315', { r: 0.002 });
        for (let i = -4; i <= 4; i++) p.rect(0.02 + i * 0.0085, 0.03, 0.0007, 0.009, '#e9e9e0');
        p.rect(0.02, 0.028, 0.0018, 0.013, '#f2a93b');
      },
      knob(0.02, -0.018, '', { ...GREY, r: 0.017, high: 0.02 }),
      legend(-0.018, -0.018, 'L', { size: 0.006 }),
      legend(0.058, -0.018, 'R', { size: 0.006 }),
      frame(0.155, 0.026, 0.13, 0.054, 'FLT DK DOOR', { size: 0.0045 }),
      knob(0.125, 0.019, '', {
        ...GREY,
        stops: [
          [-1, 'UNLKD'],
          [0, 'AUTO'],
          [1, 'DENY'],
        ],
      }),
      lights(0.022, 0.165, 0.198, ['LOCK FAIL', 'AUTO UNLK'], { w: 0.026, h: 0.012 }),
      frame(0.155, -0.031, 0.13, 0.046, 'PANEL FLOOD', { size: 0.0045 }),
      knob(0.13, -0.035, '', { ...GREY, turn: 0.5 }),
      knob(0.18, -0.035, '', { ...GREY, turn: 0.8 }),
    ],
    { density: 1000 },
  );
  k.plate(
    A,
    'handset',
    0,
    ry(0.544),
    0.455,
    0.08,
    [
      (p) => {
        p.rect(-0.12, 0, 0.19, 0.045, '#25282a', { r: 0.012, stroke: '#14171a', line: 0.0015 });
        p.rect(0.11, 0, 0.2, 0.06, '#54534f', { r: 0.004, stroke: '#3a3936', line: 0.0015 });
      },
      legend(0.11, 0, 'PRINTER', { size: 0.006 }),
    ],
    { density: 700 },
  );

  // Crew stations.
  const footZ = ez + 1.08,
    under = P.world([half, foot, 0.05]);
  for (const side of [1, -1]) {
    const x = side * ex;
    // The inboard armrests are folded: the captain's lay over the parking brake lever.
    k.seat(x, { width: 0.48, armrests: side > 0 ? 'left' : 'right' });
    k.yoke(x, {
      wheel: [ey - 0.535, ez + 0.43],
      pivot: [ctx.floor + 0.02, ez + 0.56],
      style: 'boeing',
      width: 0.36,
      color: '#6d7478',
      gripColor: '#1d1f20',
      hubColor: '#3a3d3f',
    });
    k.pedals(x, ez + 0.86, { variant: 'boeing' });
    k.pedalHousing(x, { top: ey - 0.67, zTop: ez + 0.8, zFoot: ez + 0.66 });
    const C = k.sideConsole(side, {
        z0: ez - 0.8,
        z1: ez + 0.5,
        y: ey - 0.62,
        inboard: ex + 0.3,
        material: k.m.wall,
      }),
      cz = (dz) => ez + dz - C.g.position.z,
      cx = (body) => side * body - C.g.position.x;
    // The captain's nosewheel steering wheel.
    if (side > 0) k.tiller(C, cx(0.92), cz(0.33));
    k.plate(
      C,
      'cup-stowage',
      cx(0.95),
      cz(0.12),
      0.15,
      0.2,
      [
        (p) => {
          p.rect(0, 0, 0.138, 0.188, '#5c5b57', { r: 0.006 });
          p.disc(0, 0.045, 0.039, '#141617', { stroke: '#8a8a85', line: 0.003 });
          p.rect(0, -0.045, 0.11, 0.075, '#e2e1d9', { r: 0.002 });
          for (let i = 0; i < 6; i++)
            p.rect(-0.008, -0.018 - i * 0.0105, 0.082 - (i % 3) * 0.013, 0.003, '#8d8f8d');
        },
      ],
      { screws: false, density: 500, depth: 0.005 },
    );
    k.plate(
      C,
      'oxygen',
      cx(0.96),
      cz(-0.17),
      0.17,
      0.27,
      [
        (p) => {
          for (const s of [-1, 1]) {
            p.rect(s * 0.041, 0.01, 0.076, 0.21, '#6a6964', {
              r: 0.004,
              stroke: '#33342f',
              line: 0.0015,
            });
            p.rect(s * 0.01, 0.01, 0.014, 0.045, '#a33129', { r: 0.003 });
          }
          p.text('OXYGEN MASK', 0, 0.123, 0.0085, { max: 0.15 });
          p.disc(0.05, -0.113, 0.012, '#141617', { stroke: '#c9ccc6', line: 0.002 });
          p.disc(-0.05, -0.113, 0.009, '#a33129', { stroke: '#5a1d18', line: 0.0015 });
        },
      ],
      { screws: false, density: 500, depth: 0.012 },
    );
    // The padded armrest along the sidewall behind them.
    C.d.add(
      place(roundedBox([0.12, 0.3, 0.03], 0.012, 1), [cx(0.95), cz(-0.52), -0.012]),
      k.m.grip,
    );
  }
  k.sillLedge(ez - 0.8, lipZ - 0.06);
  k.visors();

  // Overhead: the forward panel's five columns over the crew, the aft panel behind it. Placed as
  // the crew reads them looking up, x to the right and y aft.
  const oh = k.overhead({ zF: ez + 0.47, zA: ez - 0.58, halfWidth: 0.33 }),
    front = -oh.length / 2,
    up = (name, x, y, w, h, items) =>
      k.plate(oh.S, name, -x, front + y, w, h, items, { density: 830, depth: 0.004 }),
    // A module `h` deep from y0, in column c.
    cell = (name, c, y0, h, title, items) =>
      up(name, (c - 2) * 0.1305, y0 + h / 2, 0.127, h - 0.004, [
        frame(0, 0, 0.12, h - 0.012, title, { size: 0.0056 }),
        ...items,
      ]);
  up('OH-landing', -0.163, 0.05, 0.325, 0.078, [
    switches(
      -0.012,
      -0.142,
      0.02,
      ['L RETRACT', 'R RETRACT', 'L FIXED', 'R FIXED', 'L TURNOFF', 'R TURNOFF', 'TAXI'],
      { size: 0.0046, max: 0.025 },
    ),
    legend(-0.06, 0.03, 'LANDING LIGHTS', { size: 0.0054 }),
    frame(0.095, 0, 0.1, 0.068, 'APU', { size: 0.0056 }),
    [-1, 0, 1].map((i) =>
      legend(0.095 + i * 0.026, i ? 0.008 : 0.019, ['OFF', 'ON', 'START'][i + 1], { size: 0.0046 }),
    ),
  ]);
  // The APU switch (OFF ON START): the crew's single engine master here, the start levers being
  // each engine's.
  k.live(oh.S.g, 'apu-switch', [0.163 - 0.095, front + 0.044, -0.006], {
    draw: (d) => switchGeometry(d, { style: 'pointer', scale: 1.1, palette: P2 }),
    control: { action: 'engine', style: 'pointer' },
  });
  up('OH-engine-start', 0.163, 0.05, 0.325, 0.078, [
    frame(-0.085, 0, 0.145, 0.068, 'ENGINE START', { size: 0.0056 }),
    [-0.13, -0.04].map((x, i) =>
      knob(x, -0.01, '', {
        ...GREY,
        r: 0.012,
        turn: -0.4,
        stops: [
          [-1.1, 'GRD'],
          [-0.4, i ? 'AUTO' : 'OFF'],
          [0.4, 'CONT'],
          [1.1, 'FLT'],
        ],
      }),
    ),
    toggle(-0.085, -0.012, 'IGNITION', { size: 0.0046 }),
    switches(-0.012, 0.016, 0.142, ['LOGO', 'POSITION', 'ANTI COLL', 'WING', 'WHEEL WELL'], {
      size: 0.0052,
      off: [3, 4],
    }),
  ]);
  const h = 0.122,
    y = [0, 1, 2, 3, 4].map((i) => 0.094 + i * h);
  // Fuel, navigation and flight controls down the first column.
  cell('OH-fuel', 0, y[0], h, 'FUEL', [
    knob(0, 0.024, 'CROSSFEED', { ...GREY, r: 0.01, turn: Math.PI / 2, size: 0.0044 }),
    switches(0.012, -0.042, 0.042, ['CTR L', 'CTR R'], { off: [0, 1] }),
    switches(-0.036, -0.045, 0.045, ['1 AFT', '1 FWD', '2 FWD', '2 AFT'], { max: 0.024 }),
  ]);
  cell('OH-navigation', 0, y[1], h, 'NAVIGATION', [
    ['VHF NAV', 'IRS', 'FMC'].map((t, i) =>
      knob(-0.038 + i * 0.038, 0.018, t, { ...GREY, r: 0.009, size: 0.0044 }),
    ),
    ['SOURCE', 'CONTROL PANEL'].map((t, i) =>
      knob(-0.025 + i * 0.05, -0.032, t, { ...GREY, r: 0.009, size: 0.0044 }),
    ),
  ]);
  cell('OH-flight-control', 0, y[2], h * 2, 'FLT CONTROL', [
    [-0.03, 0.03].map((x, i) => [
      toggle(x, 0.07, '', { guard: '#4a4d4f' }),
      legend(x, 0.096, `FLT CONTROL ${i ? 'B' : 'A'}`, { size: 0.0044, max: 0.05 }),
      toggle(x, 0.008, '', { guard: '#4a4d4f' }),
      legend(x, 0.032, `SPOILER ${i ? 'B' : 'A'}`, { size: 0.0044, max: 0.05 }),
    ]),
    lights(0.045, -0.03, 0.03, ['LOW PRESS', 'LOW PRESS']),
    toggle(-0.03, -0.042, 'YAW DAMPER', { size: 0.0046 }),
    ['STBY HYD', 'LOW QTY', 'FEEL DIFF'].map((t, i) => lights(-0.022 - i * 0.014, 0.03, 0.03, [t])),
    toggle(-0.03, -0.092, '', { guard: '#8e2a22' }),
    legend(-0.03, -0.07, 'ALTN FLAPS', { size: 0.0044 }),
    toggle(0.03, -0.092, 'FLAPS', { size: 0.0046 }),
  ]);
  // Electrical power, the second column.
  cell('OH-generators', 1, y[0], h, 'BUS SWITCHING', [
    toggle(-0.03, 0.022, 'GRD PWR', { size: 0.0046, on: false }),
    lights(0.022, 0.03, 0.03, ['GRD POWER']),
    lights(-0.004, -0.042, 0.042, ['TRANSFER', 'SOURCE', 'TRANSFER'], { w: 0.026 }),
    switches(-0.036, -0.045, 0.045, ['GEN 1', 'APU GEN', 'APU GEN', 'GEN 2'], { max: 0.024 }),
  ]);
  cell('OH-standby', 1, y[1], h, 'STANDBY POWER', [
    toggle(-0.034, 0.016, '', { guard: '#4a4d4f' }),
    lights(0.022, 0.028, 0.028, ['STBY PWR OFF'], { w: 0.034 }),
    [-0.034, 0.034].map((x, i) => [
      toggle(x, -0.036, '', { guard: '#8e2a22' }),
      legend(x, -0.012, `DISCONNECT ${i + 1}`, { size: 0.0044, max: 0.044 }),
    ]),
    lights(-0.034, 0, 0, ['DRIVE']),
  ]);
  cell('OH-electric', 1, y[2], h, 'DC   AC', [
    digits(-0.028, 0.032, 0.044, 0.015, '26', { colour: 'green', size: 0.009, label: 'VOLTS' }),
    digits(0.028, 0.032, 0.044, 0.015, '115', { colour: 'green', size: 0.009, label: 'VOLTS' }),
    [-0.03, 0.03].map((x) =>
      knob(x, -0.008, '', {
        ...GREY,
        r: 0.0095,
        turn: -0.3,
        stops: [
          [-0.9, 'STBY'],
          [-0.3, 'BAT'],
          [0.3, 'TR1'],
          [0.9, 'TEST'],
        ],
      }),
    ),
    toggle(-0.03, -0.042, '', { guard: '#4a4d4f' }),
    legend(-0.052, -0.04, 'BAT', { size: 0.0044 }),
    toggle(0.03, -0.044, 'CAB/UTIL', { size: 0.0044 }),
  ]);
  cell('OH-apu-gauge', 1, y[3], h, 'APU', [
    meter(0, 0.012, 0.026, 0.35, 'EGT', { band: [0.1, 0.7] }),
    lights(-0.038, -0.042, 0.042, ['MAINT', 'LOW OIL', 'FAULT', 'OVERSPD'], { w: 0.0245 }),
  ]);
  // Cabin signs, wipers and lighting down the middle.
  cell('OH-signs', 2, y[0], h, 'PASS SIGNS', [
    switches(0.02, -0.03, 0.03, ['NO SMOKING', 'FASTEN BELTS']),
    key(-0.03, -0.022, 'ATTEND', { w: 0.026, h: 0.016 }),
    key(0.03, -0.022, 'GRD CALL', { w: 0.026, h: 0.016 }),
    lights(-0.044, -0.03, 0.03, ['CALL', 'PASS OXY ON']),
  ]);
  cell('OH-exit-lights', 2, y[1], h, 'EMER EXIT LIGHTS', [
    toggle(-0.03, 0.01, '', { guard: '#4a4d4f' }),
    legend(-0.03, 0.033, 'ARMED', { size: 0.0046 }),
    lights(0.01, 0.03, 0.03, ['NOT ARMED']),
    switches(-0.04, -0.034, 0.034, ['EQUIP SUPPLY', 'EXHAUST'], { size: 0.0044 }),
  ]);
  cell('OH-panel-lights', 2, y[2], h, 'LIGHTS', [
    ['CIRCUIT BRKR', 'PANEL'].map((t, i) =>
      knob(-0.03 + i * 0.06, 0.018, t, { ...GREY, turn: 0.6, size: 0.0044 }),
    ),
    ['L WIPER', 'R WIPER'].map((t, i) =>
      knob(-0.03 + i * 0.06, -0.032, t, { ...GREY, turn: -0.9, size: 0.0044 }),
    ),
  ]);
  cell('OH-recorder', 2, y[3], h, 'FLIGHT RECORDER', [
    toggle(-0.03, 0.012, '', { guard: '#4a4d4f' }),
    lights(0.012, 0.03, 0.03, ['OFF']),
    switches(-0.04, -0.034, 0.034, ['MACH TEST 1', 'MACH TEST 2'], { size: 0.0042 }),
  ]);
  // Hydraulics, ice protection and doors, the fourth column.
  cell('OH-hydraulic', 3, y[0], h, 'HYD PUMPS', [
    lights(0.03, -0.044, 0.044, ['LOW PRES', 'LOW PRES', 'LOW PRES', 'LOW PRES'], { w: 0.0255 }),
    switches(-0.012, -0.044, 0.044, ['ENG 1', 'ELEC 2', 'ELEC 1', 'ENG 2'], { max: 0.026 }),
    lights(-0.044, -0.03, 0.03, ['OVERHEAT', 'OVERHEAT']),
  ]);
  cell('OH-anti-ice', 3, y[1], h, 'ANTI ICE', [
    lights(0.028, -0.04, 0.04, ['L VALVE', 'COWL 1', 'COWL 2'], { w: 0.027 }),
    switches(-0.016, -0.04, 0.04, ['WING', 'ENG 1', 'ENG 2'], { off: [0, 1, 2] }),
  ]);
  cell('OH-window-heat', 3, y[2], h, 'WINDOW HEAT', [
    lights(0.034, -0.044, 0.044, ['ON', 'ON', 'ON', 'ON'], { fill: '#1d3a26', ink: '#6fd58c' }),
    switches(0.004, -0.044, 0.044, ['L SIDE', 'L FWD', 'R FWD', 'R SIDE'], { max: 0.026 }),
    switches(-0.042, -0.03, 0.03, ['PROBE A', 'PROBE B']),
  ]);
  cell(
    'OH-doors',
    3,
    y[3],
    h,
    'DOORS',
    [
      ['FWD ENTRY', 'EQUIP', 'FWD SERVICE'],
      ['L FWD OVWG', 'FWD CARGO', 'R FWD OVWG'],
      ['L AFT OVWG', 'AFT CARGO', 'R AFT OVWG'],
      ['AFT ENTRY', 'AIRSTAIR', 'AFT SERVICE'],
    ].map((names, r) =>
      lights(0.026 - r * 0.019, -0.038, 0.038, names, { w: 0.0335, h: 0.0135, size: 0.0042 }),
    ),
  );
  // Pressurization, bleed air and air conditioning on the right.
  cell('OH-pressurization', 4, y[0], h, 'PRESSURIZATION', [
    ['35000', '00150'].map((t, i) =>
      digits(-0.026, 0.026 - i * 0.03, 0.044, 0.015, t, {
        colour: 'green',
        size: 0.0085,
        label: ['FLT ALT', 'LAND ALT'][i],
      }),
    ),
    [0.022, -0.006].map((v) => knob(0.034, v, '', { ...GREY, r: 0.0085 })),
    knob(0, -0.04, '', {
      ...GREY,
      r: 0.0095,
      turn: -0.8,
      stops: [
        [-0.8, 'AUTO'],
        [0, 'ALTN'],
        [0.8, 'MAN'],
      ],
    }),
  ]);
  cell('OH-bleed', 4, y[1], h * 1.5, 'BLEED AIR', [
    meter(0, 0.05, 0.021, 0.55, 'DUCT PSI'),
    switches(0.002, -0.042, 0.042, ['L PACK', 'ISOLATION', 'R PACK'], { max: 0.034 }),
    lights(-0.022, -0.036, 0.036, ['PACK', 'WING-BODY', 'BLEED'], { w: 0.027 }),
    switches(-0.058, -0.042, 0.042, ['BLEED 1', 'APU', 'BLEED 2'], { max: 0.034, off: [1] }),
  ]);
  cell('OH-air-temp', 4, y[1] + h * 1.5, h * 1.5, 'AIR TEMP', [
    meter(-0.03, 0.045, 0.021, 0.45, 'C'),
    knob(0.032, 0.04, 'SUPPLY', { ...GREY, turn: 0.8, size: 0.0044 }),
    lights(0.004, -0.038, 0.038, ['ZONE TEMP', 'ZONE TEMP', 'ZONE TEMP'], { w: 0.032 }),
    ['CONT CAB', 'FWD CAB', 'AFT CAB'].map((t, i) =>
      knob(-0.038 + i * 0.038, -0.042, t, { ...GREY, turn: 0.15 * (i - 1), size: 0.0042 }),
    ),
  ]);
  // Aft overhead: inertial units, leading edge devices, crew oxygen and breakers.
  const aftY = y[4] + 0.014,
    aftH = oh.length - aftY - 0.012,
    middle = aftY + aftH / 2;
  up('OH-irs', -0.196, middle, 0.257, aftH - 0.004, [
    frame(0, 0, 0.247, aftH - 0.014, 'IRS', { size: 0.0068 }),
    digits(-0.05, aftH * 0.24, 0.12, 0.022, '47449', { colour: 'green', size: 0.012 }),
    Array.from({ length: 12 }, (_, i) =>
      key(0.045 + (i % 3) * 0.022, aftH * 0.27 - Math.floor(i / 3) * 0.0215, '123456789E0C'[i], {
        w: 0.0175,
        h: 0.0165,
        size: 0.007,
      }),
    ),
    lights(-aftH * 0.02, -0.085, -0.03, ['ALIGN', 'ON DC'], { w: 0.03, h: 0.012 }),
    [-0.085, -0.03].map((x, i) => [
      knob(x, -aftH * 0.24, '', {
        ...GREY,
        r: 0.011,
        turn: 0.4,
        stops: [
          [-0.9, 'OFF'],
          [-0.3, 'ALIGN'],
          [0.4, 'NAV'],
          [1, 'ATT'],
        ],
      }),
      legend(x, -aftH * 0.24 - 0.022, i ? 'R' : 'L', { size: 0.007 }),
    ]),
  ]);
  up('OH-leading-edge', 0.065, middle, 0.257, aftH - 0.004, [
    frame(0, aftH * 0.23, 0.247, aftH * 0.42, 'LE DEVICES', { size: 0.0068 }),
    (p) => {
      for (const s of [-1, 1]) {
        p.line(
          [
            [s * 0.012, aftH * 0.34],
            [s * 0.112, aftH * 0.16],
          ],
          '#e9e9e0',
          0.0012,
        );
        for (let i = 0; i < 6; i++)
          p.rect(
            s * (0.024 + i * 0.016),
            aftH * 0.32 - i * 0.007 - 0.016,
            0.011,
            0.007,
            '#1d3a26',
            {
              stroke: '#0b0c0d',
              line: 0.0007,
            },
          );
      }
    },
    frame(0, -aftH * 0.25, 0.247, aftH * 0.44, 'OXYGEN', { size: 0.0068 }),
    meter(-0.075, -aftH * 0.26, 0.026, 0.7, 'CREW', { band: [0.3, 1] }),
    toggle(0, -aftH * 0.28, '', { guard: '#4a4d4f' }),
    legend(0, -aftH * 0.28 + 0.026, 'PASS OXY', { size: 0.0052 }),
    toggle(0.07, -aftH * 0.28, 'INTERPHONE', { size: 0.0052 }),
  ]);
  up('OH-aft-breakers', 0.261, middle, 0.127, aftH - 0.004, [
    breakers(0, 0.004, 0.092, aftH - 0.09, 6, Math.max(4, Math.round((aftH - 0.09) / 0.03))),
  ]);

  // The footwell: closed ahead of the pedal shaft and under the panel, lined and floored to it.
  k.footwell({ z: footZ, top: under[1], from: under[2] });
  const aft = ez - 1.72;
  k.floorPlate(aft, footZ);
  k.walls({ aft, footZ });
  // Rear bulkhead: the door between the two walls of circuit breakers.
  const B = k.rearBulkhead(aft);
  for (const s of [-1, 1])
    k.plate(
      B,
      `breakers-${s < 0 ? 'L' : 'R'}`,
      s * 0.62,
      1.02,
      0.42,
      0.98,
      [breakers(0, 0, 0.34, 0.86, 10, 22)],
      { density: 360, screws: false, depth: 0.012 },
    );
  return k.finish();
}
