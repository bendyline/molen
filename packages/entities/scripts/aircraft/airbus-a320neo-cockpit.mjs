/** Airbus A320neo flight deck. Geometry only, original, from published and replica-builder
 * dimensions; positions are relative to the seated eye.
 *
 * - Airbus flight deck briefing for pilots (STL 945.7136/97): six interchangeable 7.25 in display
 *   units, side-sticks on the outboard consoles, sliding tables, three-column overhead, 20 degrees of
 *   downward view along the pilot's sightline, eye-position balls on the centre post.
 * - Display units 184 mm square, about 165 mm of glass. PFD outboard at 0.545 m, ND inboard at
 *   0.335 m; upper ECAM centred with the lower ECAM 185 mm below it; ISIS left of the upper ECAM,
 *   gear indication right, gear lever, clock and brake gauge beside the lower ECAM (F-GFKH
 *   photograph; the neo carries the ISIS where that aircraft has round standby instruments).
 * - FCU about 256 x 86 mm with an EFIS control panel each side and master warning and caution
 *   outboard. The FCU's lower edge is set to just clear the display glass from the eye.
 * - Pedestal: two MCDUs forward with the ECAM control panel between, thrust levers with the trim
 *   wheels hugging them, radio and audio panels outboard, engine masters behind, speedbrake left,
 *   flaps right, then rudder trim and the parking brake.
 * - Controls (FCOM and the pedestal photograph "Thrust levers of an Airbus A320", CC BY-SA 3.0):
 *   black thrust levers in a detent housing with the A/THR disconnect outboard, ENG MASTER 1/2
 *   lift-and-throw switches with chrome knobs either side of the ENG MODE rotary, a black speed
 *   brake knob left, the flap handle right in its 0-1-2-3-FULL gate, the PARK BRK handle turned a
 *   quarter, side-sticks with their takeover buttons.
 */
import {
  bar,
  batch,
  emit,
  lathe,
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
  rule,
  spread,
  toggle,
} from './control-plates.mjs';
import { flightDeck } from './flight-deck-kit.mjs';
import { mat } from './mesh-kit.mjs';

const RAD = Math.PI / 180,
  // Airbus knobs are pale grey with a dark index.
  PALE = { colour: '#858b88', mark: '#1c2023' };
/** An overhead push-button switch: a dark square, blank while all is normal, its name above. */
const korry = (x, y, label, options = {}) =>
    key(x, y, '', { w: 0.0165, h: 0.0165, fill: '#20262b', label, labelSize: 0.0042, ...options }),
  /** A row of them, evenly from `a` to `b`. */
  row = (y, a, b, labels, options) =>
    spread(labels.length, a, b).map((x, i) => labels[i] && korry(x, y, labels[i], options));

export function buildA320Cockpit(ctx) {
  const [ex, ey, ez] = ctx.eye;
  const k = flightDeck(ctx, {
    displays: 'airbus',
    // The windows run from eye u 2.41 less the glazing's uStart 1.33 back to its uEnd 3.3
    // (airbus-a320neo.mjs).
    glass: [ez + 2.41 - 3.3, ez + 2.41 - 1.33],
    // Airbus blue-grey (Air France F-GFKH flight deck photograph, ledger reference).
    panel: '#6d7d8a',
    plate: '#5d6d7a',
    face: '#647481',
    console: '#4c5862',
    glareshield: '#2c3138',
    seat: {
      cushion: '#464e62',
      trim: '#6b7484',
      shell: '#7c868d',
      strap: '#5a6066',
      pad: '#2d3239',
    },
    liner: '#c4c8c7',
    wall: '#8b969e',
    door: '#a3abb0',
    floor: '#3d434b',
    lettering: '#eef0ea',
    parts: {},
  });
  const tilt = 12 * RAD,
    at = [ey - 0.5, ez + 0.77],
    P = k.surface('main-panel', [0, ...at], [0, Math.cos(tilt), Math.sin(tilt)], true);
  const half = 0.8,
    du = [0.165, 0.165];
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    k.display(P, `ND-${tag}`, side * 0.335, 0, du, 'nd');
    k.display(P, `PFD-${tag}`, side * 0.545, 0, du, 'pfd');
  }
  k.display(P, 'upper-ECAM', 0, 0, du, 'engine', { engine: 'turbofan' });
  k.display(P, 'lower-ECAM', 0, -0.185, du, 'systems', { title: 'CRUISE' });
  k.display(P, 'ISIS', 0.168, 0.035, [0.074, 0.074], 'standby', {
    bezel: { width: [0.007, 0.012], keys: { bottom: 4 } },
  });
  P.ins.directional('DDRMI', [0.168, -0.082, -0.004], 0.034, 'trueHeading');
  P.ins.clock('clock', [-0.217, -0.029, -0.004], 0.0245);
  // Brake accumulator over left and right brake pressure: charged with the engines turning.
  P.ins.twin(
    'brake-pressure',
    [-0.168, -0.243, -0.004],
    0.033,
    [
      {
        label: 'accumulator',
        source: 'rpm1',
        reads: [
          [0, 0.9],
          [20, 3],
          [100, 3],
        ],
      },
      {
        label: 'brakes',
        source: 'rpm2',
        reads: [
          [0, 0],
          [100, 0],
        ],
      },
    ],
    [
      [0, -2.2],
      [4, 2.2],
    ],
    [0, 1, 2, 3, 4],
    'BRAKES',
  );
  // Landing gear indication over the autobrake keys, the L/G lever below.
  k.plate(
    P,
    'gear-panel',
    -0.165,
    0.047,
    0.142,
    0.082,
    [
      legend(-0.022, 0.0335, 'LDG GEAR', { size: 0.005 }),
      [-0.05, -0.022, 0.006].map((x) =>
        lamp(x, 0.017, 'UNLK', {
          w: 0.024,
          h: 0.022,
          fill: '#15181a',
          ink: '#4a4f52',
          size: 0.0045,
        }),
      ),
      legend(-0.022, -0.004, 'AUTO BRK', { size: 0.0046 }),
      ['LO', 'MED', 'MAX'].map((t, i) =>
        key(-0.05 + i * 0.028, -0.0215, t, { w: 0.023, h: 0.017 }),
      ),
      toggle(0.046, 0.002, 'A/SKID', { ends: ['ON', 'OFF'], size: 0.0044 }),
    ],
    { density: 1500 },
  );
  k.gearLights(
    P,
    'gear-indicator',
    [0.05, 0.022, -0.006].map((x) => [-0.165 + x, 0.047 + 0.019]),
    { h: 0.01 },
  );
  k.gearLever(P, -0.13, -0.078, {
    knob: mat(`${ctx.prefix}-gear-knob`, '#a3a9ad', { roughness: 0.5 }),
  });
  // Outboard edges follow the skin; the centre drops to the pedestal under the lower ECAM.
  const foot = -0.118;
  k.panelSheet(P, [
    ...k.skinContour(P, half, foot, 0.1),
    [0.235, foot],
    [0.235, -0.285],
    [-0.235, -0.285],
    [-0.235, foot],
  ]);
  for (const side of [1, -1]) {
    // Brightness knobs and the display transfer key outboard of the PFD.
    k.plate(P, `efis-brightness-${side > 0 ? 'L' : 'R'}`, side * 0.697, 0.012, 0.104, 0.096, [
      knob(-0.03, 0.02, 'PFD', { ...PALE, r: 0.0085, turn: 0.6, size: 0.0046 }),
      knob(0.004, 0.02, 'ND', { ...PALE, r: 0.0085, turn: 0.5, size: 0.0046 }),
      knob(0.036, 0.02, 'WX', { ...PALE, r: 0.0075, turn: 0.2, size: 0.0046 }),
      key(-0.03, -0.024, 'XFR', { label: 'PFD/ND', labelSize: 0.0042 }),
      knob(0.012, -0.026, 'LOUDSPKR', { ...PALE, r: 0.0085, turn: -0.4, size: 0.0044 }),
    ]);
    // The sliding table, stowed under the panel edge in front of each pilot: a shallow case with
    // its latch.
    const x = side * 0.46;
    P.d.add(
      place(roundedBox([0.45, 0.028, 0.05], 0.008, 1, 1), [x, foot - 0.012, 0.006]),
      k.m.console,
    );
    P.d.add(place(roundedBox([0.2, 0.08, 0.05], 0.01, 1, 1), [x, foot - 0.022, -0.002]), k.m.bezel);
    k.plate(
      P,
      `table-${side > 0 ? 'L' : 'R'}`,
      x,
      foot - 0.022,
      0.176,
      0.064,
      [
        (p) => p.disc(0, 0.013, 0.009, '#4d5459', { stroke: '#8c9498', line: 0.001 }),
        legend(0, -0.012, 'PUSH TO OPEN', { size: 0.0055, fill: '#c3c8c6' }),
      ],
      { z: -0.027, colour: '#2f353a', screws: false, depth: 0.002, density: 700 },
    );
  }
  // Glareshield: 20 degrees clear over the FCU; FCU 86 mm tall, its face 0.22 m aft of the panel.
  const depth = 0.04,
    lipZ = at[1] - 0.22 + depth,
    topY = ey - Math.tan(20.5 * RAD) * (lipZ - depth - ez),
    top = P.world([0, 0.1, 0]),
    gs = k.glareshield({
      lipZ,
      topY,
      height: 0.09,
      panelTopZ: top[2],
      panelTopY: top[1],
      panelHalf: half,
      flat: 0.6,
      endHeight: 0.05,
    }),
    unit = { depth, density: 1450, colour: '#586874' };
  const digit = { colour: 'white', size: 0.0105 };
  k.plate(
    gs.S,
    'FCU',
    0,
    gs.middle(0),
    0.268,
    0.082,
    [
      digits(-0.099, 0.0225, 0.05, 0.019, '250', { ...digit, label: 'SPD' }),
      digits(-0.039, 0.0225, 0.05, 0.019, '090', { ...digit, label: 'HDG' }),
      digits(0.04, 0.0225, 0.062, 0.019, '10000', { ...digit, label: 'ALT' }),
      digits(0.1, 0.0225, 0.046, 0.019, '--', { ...digit, label: 'V/S' }),
      [-0.092, -0.038, 0.047, 0.1].map((x) =>
        knob(x, -0.0135, '', { ...PALE, style: 'round', r: 0.0115, high: 0.017 }),
      ),
      key(-0.118, -0.006, '', { w: 0.011, h: 0.011, label: 'MACH' }),
      key(-0.0645, -0.029, 'LOC', { w: 0.017, h: 0.013 }),
      key(0.0025, 0.0235, '', { w: 0.011, h: 0.011, label: 'TRK' }),
      key(-0.0085, -0.001, 'AP1', { w: 0.017, h: 0.0125 }),
      key(0.0125, -0.001, 'AP2', { w: 0.017, h: 0.0125 }),
      key(0.002, -0.0225, 'A/THR', { w: 0.021, h: 0.0125 }),
      key(0.073, -0.029, 'EXPED', { w: 0.02, h: 0.013 }),
      key(0.1235, -0.029, 'APPR', { w: 0.017, h: 0.013 }),
    ],
    unit,
  );
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R',
      // Barometric setting outboard: the first officer's panel mirrors the captain's.
      s = (x) => side * x;
    k.plate(
      gs.S,
      `EFIS-${tag}`,
      side * 0.204,
      gs.middle(0.204),
      0.132,
      0.082,
      [
        digits(s(-0.048), 0.024, 0.032, 0.016, '1013', { ...digit, size: 0.009 }),
        knob(s(-0.048), 0.0015, '', { ...PALE, style: 'round', r: 0.0095 }),
        key(s(-0.056), -0.027, 'FD', { w: 0.015, h: 0.012, bar: '#54c878' }),
        key(s(-0.038), -0.027, 'LS', { w: 0.015, h: 0.012 }),
        spread(5, -0.018, 0.057).map((x, i) =>
          key(s(x), 0.029, ['CSTR', 'WPT', 'VORD', 'NDB', 'ARPT'][i], { w: 0.0155, h: 0.012 }),
        ),
        knob(s(-0.002), 0.0015, '', {
          ...PALE,
          r: 0.01,
          turn: 0.55,
          stops: [
            [-1.1, 'LS'],
            [-0.55, 'VOR'],
            [0, 'NAV'],
            [0.55, 'ARC'],
            [1.1, 'PLN'],
          ],
        }),
        knob(s(0.043), 0.0015, '', {
          ...PALE,
          r: 0.01,
          turn: -0.4,
          stops: [
            [-1.2, '10'],
            [-0.7, '20'],
            [-0.2, '40'],
            [0.3, '80'],
            [0.8, '160'],
            [1.3, '320'],
          ],
        }),
        toggle(s(0.002), -0.0285, '', { ends: ['VOR', ''] }),
        toggle(s(0.043), -0.0285, '', { ends: ['ADF', ''], on: false }),
      ],
      unit,
    );
    // Master warning and caution, autoland and the side-stick priority arrow, chronometer key.
    k.plate(
      gs.S,
      `warnings-${tag}`,
      side * 0.345,
      gs.middle(0.345),
      0.125,
      0.066,
      [
        lamp(s(0.036), 0.0135, 'MASTER WARN', {
          w: 0.036,
          h: 0.023,
          fill: '#5c1d19',
          ink: '#ef9a8c',
          size: 0.0062,
        }),
        lamp(s(0.036), -0.0135, 'MASTER CAUT', {
          w: 0.036,
          h: 0.023,
          fill: '#5e4716',
          ink: '#efc670',
          size: 0.0062,
        }),
        lamp(s(-0.004), 0.0135, 'AUTO LAND', { w: 0.026, h: 0.021, size: 0.005 }),
        lamp(s(-0.004), -0.0135, 'CAPT', { w: 0.026, h: 0.021, size: 0.005 }),
        key(s(-0.04), -0.0135, 'CHR', { w: 0.021, h: 0.017 }),
        key(s(-0.04), 0.0135, 'ATC', { w: 0.021, h: 0.017 }),
      ],
      { colour: '#5a6976', depth: 0.004 },
    );
  }
  // The angled panels outboard: the loudspeaker over a cockpit air outlet.
  for (const R of k.sideReturns(P, half, foot, 0.1, { low: -0.16 })) {
    const w = Math.min(0.2, R.width * 0.62);
    k.plate(R, `loudspeaker`, 0, -0.045, w, w, [grille(0, 0, w * 0.42, { colour: '#4a545d' })], {
      depth: 0.006,
      colour: '#5b6974',
      density: 700,
    });
    R.d.add(
      place(
        lathe(
          [
            [0.012, 0.004],
            [0.012, 0.012],
            [0.026, 0.016],
            [0.033, 0.01],
            [0.034, 0],
          ],
          18,
        ),
        [0, 0.1, 0],
        [-Math.PI / 2, 0, 0],
      ),
      k.m.grip,
    );
  }

  // Pedestal: MCDUs forward, then thrust levers between the trim wheels, then the aft panels.
  const base = P.world([0, -0.285, 0]),
    deckY = base[1] - 0.06,
    ped = [
      [base[2] - 0.01, base[1]],
      [ez + 0.47, deckY],
      [ez - 0.42, deckY],
    ],
    halfWidth = 0.25;
  k.prism(ped, 0, halfWidth);
  const F = k.onSegment('pedestal-forward', ped, 0);
  for (const side of [1, -1])
    k.cdu(F, side > 0 ? 'MCDU-1' : 'MCDU-2', side * 0.164, 0, [
      'F-PLN',
      'FROM  UTC  SPD/ALT',
      'WPT 01  0912 250/FL100',
      'WPT 02  0920 290/FL240',
      'WPT 03  0934 .78/FL360',
      'DEST  DIST  EFOB',
      '0958  142   5.2',
    ]);
  const L = ped[1][0] - ped[2][0],
    Q = k.onSegment('throttle-quadrant', ped, 1),
    qy = (d) => L / 2 - d,
    deck = { density: 1200, colour: '#586874' };
  k.plate(
    F,
    'ECAM-control',
    0,
    0,
    0.17,
    0.215,
    [
      [-0.052, 0.052].map((x, i) =>
        knob(x, 0.074, ['UPPER', 'LOWER'][i], { ...PALE, r: 0.0095, turn: 0.7, size: 0.0056 }),
      ),
      legend(0, 0.092, 'DISPLAY', { size: 0.0056 }),
      key(-0.047, 0.03, 'TO CONFIG', { w: 0.03, h: 0.017 }),
      lamp(0.047, 0.03, 'EMER CANC', {
        w: 0.03,
        h: 0.019,
        fill: '#6b241e',
        ink: '#f0c1b6',
        size: 0.005,
      }),
      [
        ['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL'],
        ['APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'ALL'],
        ['CLR', 'STS', 'RCL', 'CLR'],
      ].flatMap((names, r) =>
        spread(names.length, -0.064, 0.064).map((x, i) =>
          key(x, -0.008 - r * 0.031, names[i], { w: 0.022, h: 0.019, size: 0.0056 }),
        ),
      ),
    ],
    deck,
  );
  const P2 = k.parts;
  // Thrust levers in their detent housing (TOGA, FLX MCT, CL, IDLE marked down each slot), the
  // A/THR instinctive disconnect on each outboard side; the housing is all the throttles together.
  k.thrustLevers(Q, {
    xs: [0.032, -0.032],
    y: qy(0.15),
    slot: 0.19,
    cover: {
      w: 0.13,
      h: 0.27,
      t: 0.024,
      colour: '#3a4249',
      items: [
        [-1, 1].map((s) => [
          rule(
            [
              [s * 0.047, 0.09],
              [s * 0.047, -0.1],
            ],
            { colour: '#57b96f', wide: 0.0022 },
          ),
          ['TOGA', 'FLX', 'CL', '', 'IDLE'].map((t, i) =>
            legend(s * 0.056, 0.09 - i * 0.036, t, { size: 0.0045, max: 0.015 }),
          ),
        ]),
        legend(0, 0.122, 'THR', { size: 0.006 }),
      ],
    },
    draw: (d, _i, x) =>
      leverGeometry(d, { style: 'thrust-airbus', height: 0.17, side: x > 0 ? 1 : -1, palette: P2 }),
  });
  for (const side of [1, -1]) {
    k.trimWheel(side * 0.081, deckY - 0.075, ped[1][0] - 0.15, 0.125, {
      marks: 5,
      wide: 0.01,
      handle: false,
    });
    const tag = side > 0 ? 'L' : 'R',
      x = side * 0.173;
    k.plate(
      Q,
      `RMP-${tag}`,
      x,
      qy(0.055),
      0.146,
      0.098,
      [
        digits(-0.042, 0.032, 0.05, 0.015, '118.30', { label: 'ACTIVE', size: 0.0085 }),
        digits(0.042, 0.032, 0.05, 0.015, '121.50', { label: 'STBY/CRS', size: 0.0085 }),
        key(0, 0.031, '', { w: 0.015, h: 0.011 }),
        spread(5, -0.058, 0.014).map((v, i) =>
          key(v, 0.006, ['VHF1', 'VHF2', 'VHF3', 'HF1', 'AM'][i], {
            w: 0.015,
            h: 0.012,
            size: 0.0044,
          }),
        ),
        spread(5, -0.058, 0.014).map((v, i) =>
          key(v, -0.024, ['NAV', 'VOR', 'LS', 'ADF', 'BFO'][i], {
            w: 0.015,
            h: 0.012,
            size: 0.0044,
          }),
        ),
        knob(0.047, -0.011, '', { ...PALE, style: 'round', r: 0.0135 }),
        toggle(0.047, -0.036, '', { ends: ['ON', ''] }),
      ],
      deck,
    );
    k.plate(
      Q,
      `ACP-${tag}`,
      x,
      qy(0.17),
      0.146,
      0.125,
      [
        ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB'].map((t, i) => [
          key(-0.057 + i * 0.019, 0.046, t, { w: 0.0155, h: 0.013, size: 0.0044 }),
          knob(-0.057 + i * 0.019, 0.021, '', { ...PALE, style: 'round', r: 0.0062, high: 0.009 }),
        ]),
        ['VOR1', 'VOR2', 'MKR', 'LS', 'PA'].map((t, i) =>
          knob(-0.057 + i * 0.022, -0.013, t, {
            ...PALE,
            style: 'round',
            r: 0.0062,
            high: 0.009,
            size: 0.0042,
          }),
        ),
        key(0.055, -0.012, 'VOICE', { w: 0.018, h: 0.013 }),
        toggle(-0.05, -0.044, '', { ends: ['INT', 'RAD'] }),
        key(0.05, -0.042, 'RESET', { w: 0.02, h: 0.013 }),
      ],
      deck,
    );
  }
  k.plate(
    Q,
    'lighting',
    0.173,
    qy(0.277),
    0.146,
    0.076,
    [
      frame(0, 0, 0.136, 0.066, 'LIGHTING', { size: 0.0048 }),
      knob(-0.04, -0.008, 'FLOOD', { ...PALE, turn: 0.4, size: 0.0046 }),
      knob(0.04, -0.008, 'INTEG LT', { ...PALE, turn: 0.8, size: 0.0046 }),
    ],
    deck,
  );
  k.plate(
    Q,
    'transponder',
    -0.173,
    qy(0.277),
    0.146,
    0.076,
    [
      digits(-0.025, 0.019, 0.045, 0.015, '2000', { label: 'ATC/TCAS', size: 0.009 }),
      knob(0.045, 0.012, '', {
        ...PALE,
        turn: 0.5,
        stops: [
          [-0.6, 'STBY'],
          [0.5, 'TA/RA'],
        ],
      }),
      ['1', '2', '3', '4', '5', '6', '7', '0'].map((t, i) =>
        key(-0.06 + i * 0.0145, -0.022, t, { w: 0.0118, h: 0.0118, size: 0.0056 }),
      ),
    ],
    deck,
  );
  // Speed brake lever left (RET forward), flaps right in a five-stop gate (0 1 2 3 FULL).
  k.speedBrakeLever(Q, {
    x: 0.19,
    y: qy(0.41),
    slot: 0.12,
    w: 0.07,
    marks: ['RET', '', '1/2', '', 'FULL'],
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, bar([0, 0, 0], [0, 0.13, -0.012], 0.0055, 10));
      b.add(
        P2.grip,
        place(
          lathe(
            [
              [0, 0],
              [0.011, 0.004],
              [0.016, 0.018],
              [0.015, 0.034],
              [0.01, 0.044],
              [0, 0.047],
            ],
            14,
          ),
          [0, 0.125, -0.011],
        ),
      );
      emit(d, b.map);
    },
  });
  k.flapLever(Q, {
    x: -0.19,
    y: qy(0.41),
    slot: 0.13,
    w: 0.07,
    marks: ['0', '1', '2', '3', 'FULL'],
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, place(roundedBox([0.008, 0.13, 0.014], 0.002, 1), [0, 0.065, 0]));
      b.add(P2.white, bar([0.032, 0.138, 0], [-0.032, 0.138, 0], 0.011, 12));
      b.add(P2.black, place(roundedBox([0.022, 0.006, 0.012], 0.002), [0, 0.12, 0.004]));
      emit(d, b.map);
    },
  });
  // ENG MASTER 1 and 2 (lift and throw: ON forward) either side of the ENG MODE selector.
  k.plate(
    Q,
    'ENG-panel',
    0,
    qy(0.35),
    0.19,
    0.092,
    [
      legend(0, 0.038, 'ENG', { size: 0.0062 }),
      [-0.06, 0.06].map((x, i) => [
        legend(x, 0.034, `${i + 1}`, { size: 0.009 }),
        legend(x + (i ? 0.024 : -0.024), 0.012, 'ON', { size: 0.005 }),
        legend(x + (i ? 0.024 : -0.024), -0.03, 'OFF', { size: 0.005 }),
        legend(x, -0.04, 'MASTER', { size: 0.0046 }),
      ]),
      legend(0, 0.021, 'NORM', { size: 0.0046 }),
      legend(-0.025, 0.012, 'CRANK', { size: 0.0042, max: 0.016 }),
      legend(0.025, 0.012, 'IGN', { size: 0.0042 }),
      legend(0, -0.04, 'MODE', { size: 0.0046 }),
    ],
    { ...deck, depth: 0.004 },
  );
  for (const [i, x] of [0.06, -0.06].entries())
    k.live(Q.g, `eng-master-${i + 1}`, [x, qy(0.36), -0.004], {
      stand: true,
      draw: (d) => {
        const b = batch();
        b.add(
          P2.black,
          lathe(
            [
              [0.013, 0],
              [0.013, 0.005],
              [0.009, 0.008],
              [0.005, 0.008],
            ],
            12,
          ),
        );
        b.add(P2.steel, bar([0, 0, 0], [0, 0.034, 0], 0.0038, 8));
        b.add(
          P2.alloy,
          lathe(
            [
              [0.005, 0.028],
              [0.0105, 0.032],
              [0.0115, 0.048],
              [0.009, 0.056],
              [0, 0.058],
            ],
            12,
          ),
        );
        emit(d, b.map);
      },
      control: {
        action: 'engine',
        engine: `engine-${i + 1}`,
        motion: { property: 'rotation', axis: 'x', scale: 0.7, offset: -0.35 },
      },
    });
  k.live(Q.g, 'eng-mode', [0, qy(0.358), -0.004], {
    draw: (d) => switchGeometry(d, { style: 'chicken', scale: 1.1, palette: P2 }),
    control: { action: 'engine', style: 'chicken' },
  });
  k.plate(
    Q,
    'rudder-trim',
    0,
    qy(0.437),
    0.19,
    0.074,
    [
      frame(0, 0, 0.18, 0.066, 'RUD TRIM', { size: 0.0048 }),
      digits(-0.058, -0.004, 0.044, 0.015, '0.0', { colour: 'white', size: 0.0085 }),
      knob(0, -0.006, '', {
        ...PALE,
        r: 0.0125,
        stops: [
          [-1.1, 'L'],
          [1.1, 'R'],
        ],
      }),
      key(0.058, -0.004, 'RESET', { w: 0.024, h: 0.015 }),
    ],
    deck,
  );
  // PARK BRK: a handle pulled up and turned a quarter.
  k.plate(
    Q,
    'park-brake-plate',
    0,
    qy(0.525),
    0.19,
    0.092,
    [
      frame(0, 0, 0.18, 0.084, 'PARK BRK', { size: 0.0055 }),
      legend(-0.04, -0.004, 'OFF', { size: 0.0055 }),
      legend(0.034, -0.03, 'ON', { size: 0.0055 }),
      legend(-0.066, 0.004, 'GRAVITY GEAR EXTN', { size: 0.0042, max: 0.032 }),
    ],
    { ...deck, depth: 0.004 },
  );
  k.live(Q.g, 'park-brake', [0, qy(0.53), -0.004], {
    stand: true,
    draw: (d) => parkingBrakeGeometry(d, { style: 'rotary', palette: P2 }),
    control: { action: 'brake', motion: { property: 'rotation', axis: 'z', scale: Math.PI / 2 } },
  });
  // The printer's lid and the cockpit door panel, last on the pedestal.
  k.plate(
    Q,
    'printer',
    0.12,
    qy(0.72),
    0.23,
    0.23,
    [
      (p) => {
        p.rect(0, 0.02, 0.2, 0.15, '#4e5c67', { r: 0.008, stroke: '#3a454e', line: 0.0016 });
        p.rect(0, 0.075, 0.15, 0.006, '#15181a');
      },
      legend(0, -0.085, 'PRINTER', { size: 0.007 }),
      key(0.08, -0.085, 'SLEW', { w: 0.026, h: 0.014 }),
    ],
    { ...deck, density: 600 },
  );
  k.plate(
    Q,
    'door-panel',
    -0.12,
    qy(0.72),
    0.23,
    0.23,
    [
      frame(-0.055, 0.045, 0.1, 0.12, 'CKPT DOOR', { size: 0.0056 }),
      toggle(-0.055, 0.045, '', { ends: ['UNLOCK', 'LOCK'] }),
      frame(0.055, 0.045, 0.1, 0.12, 'HANDSET', { size: 0.0056 }),
      (p) => {
        p.rect(0.055, 0.035, 0.034, 0.086, '#22272a', {
          r: 0.012,
          stroke: '#12161a',
          line: 0.0015,
        });
      },
      [-0.075, -0.025, 0.025, 0.075].map((x, i) =>
        knob(x, -0.072, ['AFT', 'FLOOD', 'AISLE', 'SPKR'][i], { ...PALE, size: 0.0054 }),
      ),
    ],
    { ...deck, density: 800 },
  );

  // Crew stations: side-sticks on the outboard consoles, tillers outboard and forward of them.
  const returnZ = lipZ - 0.004,
    footZ = ez + 1.08,
    under = P.world([half, foot, 0.05]);
  for (const side of [1, -1]) {
    const x = side * ex;
    k.seat(x, { width: 0.48, armrests: side > 0 ? 'right' : 'left' });
    k.pedals(x, ez + 0.86, { variant: 'airbus' });
    k.pedalHousing(x, { top: ey - 0.64, zTop: ez + 0.8, zFoot: ez + 0.6 });
    const inboard = ex + 0.27,
      C = k.sideConsole(side, { z0: ez - 0.86, z1: ez + 0.72, y: ey - 0.62, inboard }),
      // Console plates are placed by their distance from the eye station.
      cz = (dz) => ez + dz - C.g.position.z,
      cx = (body) => side * body - C.g.position.x;
    k.sideStick(side * (ex + 0.38), { base: [ey - 0.619, ez + 0.23] });
    k.tiller(C, cx(1.12), cz(0.3));
    // The padded arm support behind the stick, its height wheel at the side.
    C.d.add(
      place(roundedBox([0.1, 0.25, 0.05], 0.018, 1), [cx(0.915), cz(-0.02), -0.075]),
      k.m.grip,
    );
    C.d.box([0.05, 0.12, 0.06], [cx(0.915), cz(-0.06), -0.03], k.m.console);
    // Chart holder and drinks stowage outboard, the oxygen mask box behind them.
    k.plate(
      C,
      `stowage`,
      cx(1.1),
      cz(0.02),
      0.17,
      0.27,
      [
        (p) => {
          p.rect(0, 0, 0.158, 0.258, '#474f56', { r: 0.006 });
          p.rect(0, -0.052, 0.13, 0.13, '#e2e3dc', { r: 0.002 });
          for (let i = 0; i < 9; i++)
            p.rect(
              -0.01 + (i % 3) * 0.004,
              -0.004 - i * 0.012,
              0.09 - (i % 4) * 0.012,
              0.003,
              '#8d9295',
            );
          p.disc(0, 0.078, 0.04, '#14181a', { stroke: '#7f888d', line: 0.003 });
        },
      ],
      { screws: false, density: 500, depth: 0.005 },
    );
    k.plate(
      C,
      `oxygen`,
      cx(1.08),
      cz(-0.33),
      0.2,
      0.3,
      [
        (p) => {
          p.rect(-0.05, 0, 0.09, 0.28, '#4d5962', { r: 0.004, stroke: '#2b3339', line: 0.0015 });
          p.rect(0.05, 0, 0.09, 0.28, '#4d5962', { r: 0.004, stroke: '#2b3339', line: 0.0015 });
          for (const s of [-1, 1]) p.rect(s * 0.012, 0, 0.016, 0.05, '#a33129', { r: 0.003 });
          p.text('OXYGEN MASK', 0, 0.118, 0.0095, { max: 0.17 });
          p.disc(-0.05, -0.09, 0.016, '#14181a', { stroke: '#c9ccc6', line: 0.002 });
        },
      ],
      { screws: false, density: 500, depth: 0.012 },
    );
  }
  k.sillLedge(ez - 0.8, returnZ - 0.05);
  k.visors();

  // Overhead: three columns of push-buttons that show nothing while all is normal. Panels are
  // placed as the crew reads them looking up, x to the right and y aft.
  const oh = k.overhead({ zF: ez + 0.45, zA: ez - 0.55, halfWidth: 0.3 }),
    dark = { density: 820, colour: '#56646f', depth: 0.004 },
    up = (name, x, y, w, h, items) => k.plate(oh.S, name, -x, y, w, h, items, dark),
    pointer = (x, y, label, turn = 0, stops) =>
      knob(x, y, label, { ...PALE, r: 0.009, turn, stops, size: 0.0046 });
  up('OH-lights', -0.098, -0.444, 0.39, 0.096, [
    frame(0, 0, 0.378, 0.088, 'EXT LT', { size: 0.0062 }),
    ['STROBE', 'BEACON', 'WING', 'NAV', 'RWY TURN', 'LAND L', 'LAND R', 'NOSE'].map((t, i) =>
      toggle(-0.162 + i * 0.0463, -0.012, t, { on: i !== 2, size: 0.0052, max: 0.04 }),
    ),
  ]);
  up('OH-signs', 0.198, -0.444, 0.19, 0.096, [
    frame(0, 0, 0.18, 0.088, 'SIGNS', { size: 0.0062 }),
    ['SEAT BELTS', 'NO SMOKING', 'EMER EXIT'].map((t, i) =>
      toggle(-0.058 + i * 0.058, -0.012, t, { on: i !== 2, size: 0.0052, max: 0.036 }),
    ),
  ]);
  up('OH-apu', 0, -0.35, 0.19, 0.082, [
    frame(-0.047, 0, 0.088, 0.074, 'APU', { size: 0.0062 }),
    row(-0.008, -0.068, -0.026, ['MASTER', 'START']),
    frame(0.047, 0, 0.088, 0.074, 'ANTI ICE', { size: 0.0062 }),
    row(-0.008, 0.018, 0.074, ['WING', 'ENG 1', 'ENG 2']),
  ]);
  up('OH-air', 0, -0.249, 0.19, 0.112, [
    frame(0, 0, 0.18, 0.104, 'AIR COND', { size: 0.0062 }),
    ['COCKPIT', 'FWD CAB', 'AFT CAB'].map((t, i) =>
      pointer(-0.058 + i * 0.058, 0.019, t, 0.2 * (i - 1)),
    ),
    row(-0.03, -0.075, 0.075, ['PACK 1', 'BLEED 1', 'HOT AIR', 'APU BLD', 'BLEED 2', 'PACK 2']),
  ]);
  up('OH-elec', 0, -0.117, 0.19, 0.142, [
    frame(0, 0, 0.18, 0.134, 'ELEC', { size: 0.0062 }),
    digits(-0.03, 0.045, 0.034, 0.013, '28.0', { colour: 'green', size: 0.0085, label: 'BAT 1' }),
    digits(0.03, 0.045, 0.034, 0.013, '28.0', { colour: 'green', size: 0.0085, label: 'BAT 2' }),
    row(0.036, -0.074, 0.074, ['BAT 1', '', '', '', '', 'BAT 2']),
    row(-0.002, -0.06, 0.06, ['GALLEY', 'AC ESS', 'BUS TIE', 'IDG 2']),
    row(-0.042, -0.072, 0.072, ['GEN 1', 'APU GEN', 'EXT PWR', 'GEN 2']),
    rule(
      [
        [-0.072, -0.018],
        [0.072, -0.018],
      ],
      { colour: '#c9cdc8' },
    ),
  ]);
  up('OH-fuel', 0, 0.013, 0.19, 0.108, [
    frame(0, 0, 0.18, 0.1, 'FUEL', { size: 0.0062 }),
    rule(
      [
        [-0.076, -0.012],
        [0.076, -0.012],
      ],
      { colour: '#c9cdc8' },
    ),
    row(-0.03, -0.074, 0.074, ['L TK 1', 'L TK 2', 'CTR L', 'CTR R', 'R TK 1', 'R TK 2']),
    row(0.02, -0.03, 0.03, ['X FEED', 'MODE']),
  ]);
  up('OH-hyd', 0, 0.109, 0.19, 0.076, [
    frame(0, 0, 0.18, 0.068, 'HYD', { size: 0.0062 }),
    row(-0.01, -0.074, 0.074, ['ENG 1', 'RAT', 'BLUE', 'PTU', 'YELLOW', 'ENG 2']),
  ]);
  // Red fire push-buttons under their guards.
  up('OH-fire', 0, 0.208, 0.19, 0.112, [
    frame(0, 0, 0.18, 0.104, 'FIRE', { size: 0.0062 }),
    [-0.06, 0, 0.06].map((x, i) => [
      key(x, 0.012, ['ENG 1', 'APU', 'ENG 2'][i], {
        w: 0.034,
        h: 0.026,
        fill: '#8e2a22',
        ink: '#f4d9d2',
        high: 0.012,
        size: 0.0062,
      }),
      row(
        -0.029,
        x - 0.012,
        x + 0.012,
        ['', ''].map(() => 'AGENT'),
        { labelSize: 0.0036 },
      ),
    ]),
  ]);
  up('OH-adirs', -0.198, 0.373, 0.19, 0.226, [
    frame(0, 0, 0.18, 0.218, 'ADIRS', { size: 0.0062 }),
    digits(-0.03, 0.074, 0.09, 0.018, 'N48.51', { colour: 'green', size: 0.0095 }),
    Array.from({ length: 12 }, (_, i) =>
      key(-0.055 + (i % 3) * 0.021, 0.046 - Math.floor(i / 3) * 0.0205, '123456789C0E'[i], {
        w: 0.0165,
        h: 0.0155,
        size: 0.0068,
      }),
    ),
    pointer(0.05, 0.036, 'DATA', 0.5),
    row(0, 0.032, 0.068, ['ON BAT', 'SYS']),
    [-0.058, 0, 0.058].map((x, i) =>
      pointer(x, -0.07, `IR${[1, 3, 2][i]}`, 0, [
        [-0.9, 'OFF'],
        [0, 'NAV'],
        [0.9, 'ATT'],
      ]),
    ),
  ]);
  up('OH-left-aft', -0.198, 0.158, 0.19, 0.192, [
    frame(0, 0.048, 0.18, 0.088, 'FLT CTL', { size: 0.0062 }),
    row(0.036, -0.06, 0.06, ['ELAC 1', 'SEC 1', 'FAC 1']),
    frame(0, -0.046, 0.18, 0.09, 'EVAC', { size: 0.0062 }),
    row(-0.058, -0.06, 0, ['COMMAND', 'HORN']),
    toggle(0.056, -0.058, 'CAPT PURS', { size: 0.0044 }),
  ]);
  up('OH-left-mid', -0.198, -0.039, 0.19, 0.192, [
    frame(0, 0.048, 0.18, 0.088, 'EMER ELEC PWR', { size: 0.0062 }),
    row(0.036, -0.06, 0.06, ['GEN TEST', 'GEN 1 LINE', 'RAT MAN'], { fill: '#2a2f33' }),
    frame(0, -0.046, 0.18, 0.09, 'GPWS', { size: 0.0062 }),
    row(-0.058, -0.072, 0.072, ['TERR', 'SYS', 'G/S', 'FLAP', 'LDG 3']),
  ]);
  up('OH-left-fwd', -0.198, -0.266, 0.19, 0.25, [
    frame(0, 0.079, 0.18, 0.08, 'RCDR', { size: 0.0062 }),
    row(0.068, -0.05, 0.05, ['GND CTL', 'CVR', 'TEST']),
    frame(0, -0.004, 0.18, 0.076, 'OXYGEN', { size: 0.0062 }),
    row(-0.014, -0.05, 0.05, ['MASK MAN', 'PASS', 'CREW']),
    frame(0, -0.083, 0.18, 0.074, 'CALLS', { size: 0.0062 }),
    row(-0.094, -0.066, 0.066, ['MECH', 'ALL', 'FWD', 'AFT']),
  ]);
  up('OH-radio', 0.198, 0.373, 0.19, 0.226, [
    breakers(0, 0.02, 0.14, 0.13, 8, 6),
    legend(0, -0.085, 'AC ESS BUS', { size: 0.0062 }),
  ]);
  up('OH-cvr', 0, 0.376, 0.19, 0.216, [
    breakers(0, 0.02, 0.14, 0.13, 8, 6),
    legend(0, -0.085, 'DC ESS BUS', { size: 0.0062 }),
  ]);
  up('OH-right-aft', 0.198, 0.158, 0.19, 0.192, [
    frame(0, 0.048, 0.18, 0.088, 'FLT CTL', { size: 0.0062 }),
    row(0.036, -0.066, 0.066, ['ELAC 2', 'SEC 2', 'SEC 3', 'FAC 2']),
    frame(0, -0.046, 0.18, 0.09, 'CARGO SMOKE', { size: 0.0062 }),
    row(-0.058, -0.06, 0.06, ['FWD', 'TEST', 'AFT']),
  ]);
  up('OH-right-mid', 0.198, -0.039, 0.19, 0.192, [
    frame(0, 0.048, 0.18, 0.088, 'VENTILATION', { size: 0.0062 }),
    row(0.036, -0.06, 0.06, ['BLOWER', 'EXTRACT', 'CAB FANS']),
    frame(0, -0.046, 0.18, 0.09, 'ENG MAN START', { size: 0.0062 }),
    row(-0.058, -0.06, 0.06, ['ENG 1', 'N1 MODE', 'ENG 2']),
  ]);
  up('OH-right-fwd', 0.198, -0.266, 0.19, 0.25, [
    frame(0, 0.065, 0.18, 0.108, 'CABIN PRESS', { size: 0.0062 }),
    pointer(-0.052, 0.054, 'LDG ELEV', 0.3),
    row(0.054, 0.012, 0.062, ['MODE SEL', 'DITCHING']),
    frame(0, -0.06, 0.18, 0.12, 'INT LT', { size: 0.0062 }),
    [-0.058, 0, 0.058].map((x, i) => pointer(x, -0.06, ['OVHD', 'DOME', 'STBY'][i], 0.4 * (i - 1))),
  ]);
  // The footwell: closed ahead of the pedal shaft and under the panel, lined and floored to it.
  k.footwell({ z: footZ, top: under[1], from: under[2] });
  const aft = ez - 1.72;
  k.floorPlate(aft, footZ);
  k.walls({ aft, footZ });
  // Rear bulkhead: the door, breaker panels behind the first officer, a stowage behind the captain.
  const B = k.rearBulkhead(aft);
  k.plate(B, 'breakers-aft', 0.62, 1.06, 0.4, 0.9, [breakers(0, 0, 0.32, 0.78, 10, 20)], {
    density: 380,
    screws: false,
    depth: 0.012,
  });
  k.plate(
    B,
    'stowage-aft',
    -0.62,
    0.95,
    0.42,
    1.2,
    [
      (p) => {
        for (const y of [0.3, -0.3]) {
          p.rect(0, y, 0.38, 0.56, '#7f8b94', { r: 0.012, stroke: '#4a545c', line: 0.004 });
          p.rect(0.15, y, 0.03, 0.08, '#2c3236', { r: 0.006 });
        }
      },
    ],
    { density: 160, screws: false, depth: 0.02, colour: '#8b969e' },
  );
  return k.finish();
}
