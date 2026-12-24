/** Embraer E175 (E-Jet E1, Primus Epic) flight deck. Geometry only, original; positions relative to
 * the seated eye, scaled from photographs (C-FFYG, SP-LIN) by the published 8 x 10 in display unit.
 *
 * - Five identical portrait display units (about 203 x 254 mm, 158 x 211 mm of glass): PFD at
 *   0.52 m, MFD at 0.31 m each side, EICAS centred. Standby display and autobrake left of the
 *   EICAS, clock and gear lever right of it.
 * - Guidance panel about 0.6 m wide let into the light grey glareshield, display controllers at its
 *   ends, reversion and lighting knobs outboard. Over the nose, APM figure 4.5's 15 degrees.
 * - Floor-mounted grey columns with ram's-horn wheels. Pedestal: two MCDUs forward with the engine
 *   start selectors between, thrust levers between cursor-control palm rests, speedbrake left,
 *   flaps right, trim, radios and audio aft.
 * - Controls (deck photograph "Cockpit of LOT Embraer ERJ-175LR (SP-LIN)", Oleg Belyakov, CC BY-SA
 *   3.0): light grey deck and glareshield; grey columns whose arms sweep up into raked horns with
 *   switch heads; cream box-shaped thrust lever handles with the A/T disconnect on top and TO/GA
 *   in front; cream speed brake and flap handles either side; ENG 1/2 START/STOP selectors
 *   between the MCDUs, the APU master knob overhead, the EMER/PARK BRAKE handle aft left.
 */
import {
  batch,
  emit,
  lathe,
  parkingBrakeGeometry,
  place,
  roundedBox,
  switchGeometry,
} from './cockpit-parts.mjs';
import {
  breakers,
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
  // Black knobs with a white index, as all of this deck's are.
  BLACK = { colour: '#24282b', mark: '#eef0ea' },
  /** An overhead push-button: a dark square, blank while all is normal, its name above. */
  button = (x, y, label, options = {}) =>
    key(x, y, '', { w: 0.0165, h: 0.0165, fill: '#22282c', label, labelSize: 0.0042, ...options }),
  /** A row of them, evenly from `a` to `b`. */
  row = (y, a, b, labels, options) =>
    spread(labels.length, a, b).map((x, i) => labels[i] && button(x, y, labels[i], options));

export function buildE175Cockpit(ctx) {
  const [ex, ey, ez] = ctx.eye;
  const k = flightDeck(ctx, {
    displays: 'epic',
    // The windows run from eye u 2.92 less the glazing's uStart 1.73 back to its uEnd 3.5
    // (embraer-e175.mjs).
    glass: [ez + 2.92 - 3.5, ez + 2.92 - 1.73],
    // Embraer's light blue-grey (the SP-LIN photograph).
    panel: '#7c848c',
    plate: '#6b737b',
    face: '#868e96',
    console: '#717981',
    glareshield: '#4b5157',
    seat: {
      cushion: '#3f4348',
      trim: '#565b61',
      shell: '#80878d',
      strap: '#5d6268',
      pad: '#2c3034',
    },
    liner: '#c5c9ca',
    wall: '#8f979e',
    door: '#aab1b6',
    floor: '#4c5157',
    lettering: '#f2f4f0',
    cdu: '#3d444a',
    parts: {},
  });
  const tilt = 12 * RAD,
    // Guidance panel face 0.22 m aft of the panel, 15 degrees clear over it; the display tops sit
    // just below its lower edge as the eye sees it.
    panelZ = ez + 0.78,
    depth = 0.012,
    faceZ = panelZ - 0.22,
    topY = ey - Math.tan(15.5 * RAD) * (faceZ - ez),
    height = 0.082,
    unitTop = ey + ((topY - height - ey) * (panelZ + 0.02 - ez)) / (faceZ - ez) - 0.018,
    at = [unitTop - 0.122, panelZ],
    P = k.surface('main-panel', [0, ...at], [0, Math.cos(tilt), Math.sin(tilt)], true),
    half = 0.74,
    foot = -0.15,
    head = 0.14,
    du = [0.158, 0.211],
    bezel = {
      width: [0.0125, 0.012],
      colour: '#3a4046',
      keys: { left: 6, right: 6 },
    };
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    k.display(P, `MFD-${tag}`, side * 0.31, 0, du, 'nd', { bezel });
    k.display(P, `PFD-${tag}`, side * 0.515, 0, du, 'pfd', { bezel });
  }
  k.display(P, 'EICAS', 0, 0, du, 'engine', { engine: 'turbofan', bezel });
  k.display(P, 'IESI', 0.156, 0.062, [0.07, 0.07], 'standby', {
    bezel: { width: [0.008, 0.011], keys: { bottom: 4 } },
  });
  P.ins.clock('clock', [-0.156, 0.074, -0.004], 0.03);
  // Autobrake and steering under the standby display.
  k.plate(P, 'autobrake', 0.156, -0.045, 0.092, 0.1, [
    knob(0, 0.012, '', {
      ...BLACK,
      r: 0.013,
      turn: 0,
      stops: [
        [-1.2, 'RTO'],
        [-0.6, 'OFF'],
        [0, 'LOW'],
        [0.6, 'MED'],
        [1.2, 'HI'],
      ],
    }),
    legend(0, 0.0435, 'AUTOBRAKE', { size: 0.0048 }),
    [-0.024, 0.024].map((x, i) =>
      key(x, -0.034, '', {
        w: 0.017,
        h: 0.014,
        label: ['GND PROX', 'G/S INHIB'][i],
        labelSize: 0.0036,
      }),
    ),
  ]);
  // Landing gear lever and its lights, the warning horn cutout under them.
  k.plate(P, 'gear-panel', -0.156, 0.0215, 0.092, 0.03, [
    legend(0, 0.0095, 'LANDING GEAR', { size: 0.0044 }),
    [-0.027, 0, 0.027].map((x) => lamp(x, -0.003, '', { w: 0.023, h: 0.011, fill: '#15181a' })),
  ]);
  k.gearLights(
    P,
    'gear-indicator',
    [0.027, 0, -0.027].map((x) => [-0.156 + x, 0.0185]),
    { w: 0.02, h: 0.0085 },
  );
  k.gearLever(P, -0.17, -0.06, {
    scale: 0.62,
    knob: mat(`${ctx.prefix}-gear-knob`, '#dfe1dc', { roughness: 0.6 }),
  });
  k.plate(P, 'gear-aux', -0.124, -0.06, 0.028, 0.13, [
    toggle(0, 0.032, 'DN LOCK', { size: 0.0034, max: 0.024, guard: '#8e2a22' }),
    key(0, -0.022, 'WRN INH', { w: 0.019, h: 0.016 }),
  ]);
  for (const side of [1, -1])
    k.plate(P, `reversion-${side > 0 ? 'L' : 'R'}`, side * 0.655, 0.02, 0.078, 0.13, [
      knob(0, 0.03, 'DISPLAYS', {
        ...BLACK,
        r: 0.0105,
        size: 0.0044,
      }),
      knob(0, -0.02, 'ADS', { ...BLACK, r: 0.0085, turn: -0.5, size: 0.0044 }),
      key(0, -0.049, 'EVENT', { w: 0.022, h: 0.013 }),
    ]);

  // Glareshield: a deep light grey face with the guidance panel let into it.
  const lipZ = faceZ + depth,
    top = P.world([0, head, 0]),
    gs = k.glareshield({
      lipZ,
      topY,
      height,
      panelTopZ: top[2],
      panelTopY: top[1],
      panelHalf: half,
      flat: 0.55,
      slope: 0.45,
      endHeight: 0.055,
    }),
    unit = { depth, density: 1350, colour: '#6d757d' },
    edge = (x) => Math.min(head, (gs.panelTop(x) - at[0]) / Math.cos(tilt));
  k.plate(
    gs.S,
    'guidance-panel',
    0,
    gs.middle(0) - 0.006,
    0.6,
    0.05,
    [
      [-0.268, -0.19, -0.118, 0.028, 0.075, 0.19, 0.268].map((x, i) =>
        knob(x, -0.004, ['CRS 1', 'HDG SEL', 'SPD', 'VS/FPA', 'ALT SEL', 'MINIMUMS', 'CRS 2'][i], {
          ...BLACK,
          style: 'round',
          r: 0.0095,
          high: 0.018,
          size: 0.004,
        }),
      ),
      [
        [-0.234, 'NAV', 1],
        [-0.155, 'HDG', 0],
        [-0.082, 'FLCH', 0],
        [-0.008, 'VS', 0],
        [0.112, 'ALT', 1],
        [0.153, 'VNAV', 0],
        [0.234, 'FD', 1],
      ].map(([x, t, on]) =>
        key(x, 0.009, t, { w: 0.021, h: 0.0125, ...(on ? { bar: '#54c878' } : {}) }),
      ),
      [
        [-0.234, 'APPR'],
        [-0.155, 'BANK'],
        [-0.082, 'SPD'],
        [-0.045, 'A/T'],
        [-0.008, 'FPA'],
        [0.112, 'AP'],
        [0.153, 'YD', 1],
        [0.234, 'SRC'],
      ].map(([x, t, on]) =>
        key(x, -0.011, t, { w: 0.021, h: 0.0125, ...(on ? { bar: '#54c878' } : {}) }),
      ),
    ],
    unit,
  );
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R',
      s = (x) => side * x;
    k.plate(
      gs.S,
      `warnings-${tag}`,
      side * 0.345,
      gs.middle(0.345) - 0.006,
      0.066,
      0.042,
      [
        lamp(s(-0.0155), 0, 'WARN', {
          w: 0.027,
          h: 0.022,
          fill: '#5c1d19',
          ink: '#ef9a8c',
          size: 0.0062,
        }),
        lamp(s(0.0155), 0, 'CAUT', {
          w: 0.027,
          h: 0.022,
          fill: '#5e4716',
          ink: '#efc670',
          size: 0.0062,
        }),
      ],
      unit,
    );
    // Display controller: baro set, the map and weather keys, joystick range knob.
    k.plate(
      gs.S,
      `display-controller-${tag}`,
      side * 0.468,
      gs.middle(0.468) - 0.006,
      0.164,
      0.05,
      [
        knob(s(0.064), -0.002, 'BARO', { ...BLACK, style: 'round', r: 0.0088, size: 0.004 }),
        spread(4, -0.018, 0.038).map((x, i) => [
          key(s(x), 0.009, ['HSI', 'PREV', 'BRG', 'MAP'][i], { w: 0.0155, h: 0.0115 }),
          key(s(x), -0.0095, ['FMS', 'V/L', 'WX', 'TERR'][i], { w: 0.0155, h: 0.0115 }),
        ]),
        knob(s(-0.055), -0.002, 'RANGE', { ...BLACK, style: 'round', r: 0.0105, size: 0.004 }),
      ],
      unit,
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
  for (const R of k.sideReturns(P, half, foot, edge(half), { low: -0.18 })) {
    const w = Math.min(0.125, R.width * 0.5);
    k.plate(R, 'loudspeaker', 0, -0.02, w, w, [grille(0, 0, w * 0.42, { colour: '#5d656d' })], {
      depth: 0.012,
      density: 700,
    });
  }

  // Pedestal: MCDUs forward with the start selectors between, then the quadrant and aft panels.
  const base = P.world([0, foot, 0]),
    deckY = base[1] - 0.075,
    ped = [
      [base[2] - 0.006, base[1]],
      [ez + 0.49, deckY],
      [ez - 0.44, deckY],
    ],
    halfWidth = 0.235;
  k.prism(ped, 0, halfWidth);
  const F = k.onSegment('pedestal-forward', ped, 0),
    Q = k.onSegment('throttle-quadrant', ped, 1),
    L = ped[1][0] - ped[2][0],
    qy = (d) => L / 2 - d,
    P2 = k.parts,
    cream = mat(`${ctx.prefix}-lever-e6e3da`, '#e6e3da', { roughness: 0.6 }),
    deck = { density: 1200 };
  for (const side of [1, -1])
    k.cdu(F, side > 0 ? 'MCDU-1' : 'MCDU-2', side * 0.147, 0, [
      'ACTIVE FLT PLAN',
      '131  WPT 01  12NM',
      '250/ 10000',
      '128  WPT 02  24NM',
      '290/ FL240',
      '126  WPT 03  51NM',
      '.78/ FL350',
    ]);
  // ENG 1 and 2 START/STOP selectors between the MCDUs, the ignition selectors above them.
  k.plate(
    F,
    'powerplant',
    0,
    0,
    0.142,
    0.215,
    [
      frame(0, 0, 0.134, 0.207, 'POWERPLANT', { size: 0.0056 }),
      [-0.034, 0.034].map((x, i) => [
        legend(x, 0.085, `IGNITION ${i + 1}`, { size: 0.0048 }),
        knob(x, 0.052, '', {
          ...BLACK,
          r: 0.0105,
          stops: [
            [-0.8, 'OFF'],
            [0, 'AUTO'],
            [0.8, 'OVRD'],
          ],
        }),
        legend(x, 0.012, `ENG ${i + 1}`, { size: 0.0062 }),
        legend(x - 0.021, -0.018, 'STOP', { size: 0.0046 }),
        legend(x, -0.004, 'RUN', { size: 0.0046 }),
        legend(x + 0.022, -0.018, 'START', { size: 0.0046, max: 0.016 }),
        toggle(x, -0.074, `FADEC ${i + 1}`, { size: 0.0044 }),
      ]),
    ],
    deck,
  );
  for (const [i, x] of [0.034, -0.034].entries())
    k.live(F.g, `eng-start-${i + 1}`, [x, -0.03, -0.004], {
      draw: (d) => switchGeometry(d, { style: 'pointer', palette: P2 }),
      control: { action: 'engine', engine: `engine-${i + 1}`, style: 'pointer' },
    });
  // Thrust levers: cream box handles, A/T disconnect on top, TO/GA on the face toward the crew.
  k.thrustLevers(Q, {
    xs: [0.04, -0.04],
    y: qy(0.15),
    slot: 0.17,
    cover: {
      w: 0.15,
      h: 0.25,
      t: 0.02,
      colour: '#5d656d',
      items: [
        [-1, 1].map((s) => [
          ['TO/GA', '', 'IDLE', 'MAX REV'].map((t, i) =>
            legend(s * 0.0635, 0.076 - i * 0.05, t, { size: 0.0042, max: 0.02 }),
          ),
          rule(
            [
              [s * 0.05, 0.08],
              [s * 0.05, -0.02],
            ],
            { colour: '#e9ece8', wide: 0.0014 },
          ),
          rule(
            [
              [s * 0.05, -0.034],
              [s * 0.05, -0.078],
            ],
            { colour: '#c3463c', wide: 0.0022 },
          ),
        ]),
        legend(0, 0.113, 'TLA', { size: 0.006 }),
      ],
    },
    draw: (d, _i, x) => {
      const b = batch(),
        s = x > 0 ? 1 : -1;
      b.add(P2.steel, place(roundedBox([0.012, 0.16, 0.02], 0.003, 1), [0, 0.08, 0]));
      b.add(cream, place(roundedBox([0.07, 0.046, 0.05], 0.012), [s * 0.002, 0.17, -0.004]));
      b.add(P2.black, place(roundedBox([0.026, 0.004, 0.014], 0.002), [s * 0.002, 0.1945, 0.004]));
      b.add(P2.black, place(roundedBox([0.018, 0.012, 0.004], 0.002), [s * 0.002, 0.164, -0.0305]));
      emit(d, b.map);
    },
  });
  for (const side of [1, -1]) k.palmRest(Q, side * 0.155, qy(0.12), 0.1, 0.17);
  // Speed brake (cream grip) left, flaps (cream paddle, 0 to FULL) right.
  k.speedBrakeLever(Q, {
    x: 0.155,
    y: qy(0.3),
    slot: 0.12,
    w: 0.07,
    marks: ['CLOSE', '', '1/2', '', 'FULL'],
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, place(roundedBox([0.008, 0.11, 0.014], 0.002, 1), [0, 0.055, 0]));
      b.add(
        cream,
        place(
          lathe(
            [
              [0.009, 0],
              [0.014, 0.006],
              [0.015, 0.05],
              [0.012, 0.058],
              [0, 0.06],
            ],
            16,
          ),
          [0, 0.1, 0],
        ),
      );
      emit(d, b.map);
    },
  });
  k.flapLever(Q, {
    x: -0.155,
    y: qy(0.3),
    slot: 0.13,
    w: 0.07,
    marks: ['0', '1', '2', '3', '4', '5', 'FULL'],
    // A cream paddle standing fore and aft, a flap profile on its face.
    draw: (d) => {
      const b = batch();
      b.add(P2.alloy, place(roundedBox([0.008, 0.11, 0.014], 0.002, 1), [0, 0.055, 0]));
      b.add(cream, place(roundedBox([0.024, 0.052, 0.046], 0.008), [0, 0.13, 0.002]));
      for (const s of [-1, 1])
        b.add(
          P2.black,
          place(roundedBox([0.002, 0.012, 0.028], 0.001), [s * 0.0125, 0.135, 0.002], [0.2, 0, 0]),
        );
      emit(d, b.map);
    },
  });
  // Trim switches aft of the levers: aileron, rudder and the stabilizer's main and backup.
  k.plate(
    Q,
    'trim-panel',
    0,
    qy(0.35),
    0.2,
    0.12,
    [
      frame(0, 0, 0.192, 0.112, 'TRIM', { size: 0.0056 }),
      knob(-0.052, 0.012, 'YAW', { ...BLACK, r: 0.0125, size: 0.0046 }),
      knob(0.052, 0.012, 'ROLL', { ...BLACK, r: 0.0125, size: 0.0046 }),
      toggle(0, 0.014, 'PITCH BKUP', { size: 0.0044 }),
      [-0.052, 0, 0.052].map((x, i) =>
        key(x, -0.036, '', { w: 0.017, h: 0.014, label: ['SYS 1 CUT', 'PUSH', 'SYS 2 CUT'][i] }),
      ),
    ],
    deck,
  );
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    k.plate(
      Q,
      `audio-${tag}`,
      side * 0.156,
      qy(0.485),
      0.147,
      0.16,
      [
        ['VHF1', 'VHF2', 'VHF3', 'HF', 'SAT', 'PA', 'CAB'].map((t, i) => [
          key(-0.057 + i * 0.019, 0.063, t, { w: 0.0155, h: 0.013, size: 0.0044 }),
          knob(-0.057 + i * 0.019, 0.037, '', { ...BLACK, style: 'round', r: 0.0062, high: 0.009 }),
        ]),
        ['NAV1', 'NAV2', 'ADF', 'DME', 'MKR'].map((t, i) =>
          knob(-0.057 + i * 0.022, 0.001, t, {
            ...BLACK,
            style: 'round',
            r: 0.0062,
            high: 0.009,
            size: 0.0042,
          }),
        ),
        key(0.055, 0.002, 'ID', { w: 0.018, h: 0.013 }),
        frame(0, -0.049, 0.139, 0.05, 'AUDIO', { size: 0.0046 }),
        knob(-0.045, -0.053, 'SPKR', { ...BLACK, r: 0.0085, turn: 0.5, size: 0.004 }),
        knob(-0.005, -0.053, 'HDPH', { ...BLACK, r: 0.0085, turn: 0.3, size: 0.004 }),
        toggle(0.042, -0.056, 'AUTO/MASK', { size: 0.004 }),
      ],
      deck,
    );
  }
  k.plate(
    Q,
    'park-brake-plate',
    0,
    qy(0.485),
    0.155,
    0.14,
    [
      frame(0, 0, 0.147, 0.132, 'EMER/PARK BRAKE', { size: 0.0056 }),
      lamp(0.047, 0.03, 'BRAKE ON', { w: 0.028, h: 0.014, fill: '#5e4716', ink: '#efc670' }),
      legend(0.047, -0.01, 'PULL AND TURN', { size: 0.0044, max: 0.04 }),
    ],
    deck,
  );
  k.live(Q.g, 'park-brake', [0.02, qy(0.5), -0.003], {
    stand: true,
    draw: (d) => parkingBrakeGeometry(d, { style: 'lever', palette: P2 }),
    control: { action: 'brake', style: 'lever' },
  });
  k.plate(
    Q,
    'aft-panel',
    0,
    qy(0.68),
    0.46,
    0.2,
    [
      frame(-0.155, 0, 0.14, 0.19, 'ALTERNATE GEAR', { size: 0.0056 }),
      (p) => {
        p.rect(-0.155, 0.005, 0.1, 0.12, '#59616a', { r: 0.006, stroke: '#343b41', line: 0.0016 });
        p.rect(-0.155, -0.02, 0.05, 0.016, '#a33129', { r: 0.004 });
      },
      legend(-0.155, 0.03, 'PULL', { size: 0.006 }),
      frame(0, 0, 0.14, 0.19, 'DOOR   LIGHTS', { size: 0.0056 }),
      toggle(-0.03, 0.035, 'LOCK', { size: 0.0048 }),
      toggle(0.03, 0.035, 'DENY', { size: 0.0048, on: false }),
      [-0.035, 0.035].map((x, i) =>
        knob(x, -0.035, ['PEDESTAL', 'FLOOD'][i], { ...BLACK, r: 0.0115, turn: 0.5, size: 0.005 }),
      ),
      frame(0.155, 0, 0.14, 0.19, 'PRINTER', { size: 0.0056 }),
      (p) => {
        p.rect(0.155, 0.02, 0.115, 0.1, '#59616a', { r: 0.006, stroke: '#343b41', line: 0.0016 });
        p.rect(0.155, 0.055, 0.09, 0.005, '#15181a');
      },
      key(0.155, -0.065, 'FEED', { w: 0.026, h: 0.015 }),
    ],
    { density: 800 },
  );

  // Crew stations.
  const footZ = ez + 1.08,
    under = P.world([half, foot, 0.05]);
  for (const side of [1, -1]) {
    const x = side * ex;
    k.seat(x, { width: 0.48 });
    k.yoke(x, {
      wheel: [ey - 0.52, ez + 0.43],
      pivot: [ctx.floor + 0.02, ez + 0.57],
      style: 'ram',
      width: 0.4,
      color: '#6a727a',
      gripColor: '#737b83',
      hubColor: '#6a727a',
    });
    k.pedals(x, ez + 0.86, { variant: 'embraer' });
    k.pedalHousing(x, { top: ey - 0.66, zTop: ez + 0.8, zFoot: ez + 0.68 });
    const C = k.sideConsole(side, {
        z0: ez - 0.8,
        z1: ez + 0.48,
        y: ey - 0.6,
        inboard: ex + 0.29,
        material: k.m.wall,
      }),
      cz = (dz) => ez + dz - C.g.position.z,
      cx = (body) => side * body - C.g.position.x;
    if (side > 0) k.tiller(C, cx(0.93), cz(0.32));
    k.plate(
      C,
      'cup-stowage',
      cx(0.96),
      cz(0.1),
      0.15,
      0.2,
      [
        (p) => {
          p.rect(0, 0, 0.138, 0.188, '#5d656d', { r: 0.006 });
          p.disc(0, 0.045, 0.039, '#15181a', { stroke: '#9aa2a9', line: 0.003 });
          p.rect(0, -0.045, 0.11, 0.075, '#e4e6e2', { r: 0.002 });
          for (let i = 0; i < 6; i++)
            p.rect(-0.008, -0.018 - i * 0.0105, 0.082 - (i % 3) * 0.013, 0.003, '#8d9295');
        },
      ],
      { screws: false, density: 500, depth: 0.005 },
    );
    k.plate(
      C,
      'oxygen',
      cx(0.96),
      cz(-0.18),
      0.17,
      0.26,
      [
        (p) => {
          p.rect(0, 0.008, 0.15, 0.2, '#69727a', { r: 0.005, stroke: '#333a40', line: 0.0015 });
          for (const s of [-1, 1]) p.rect(s * 0.011, 0.008, 0.015, 0.045, '#a33129', { r: 0.003 });
          p.text('OXYGEN MASK', 0, 0.118, 0.0085, { max: 0.15 });
          p.disc(0.05, -0.11, 0.011, '#15181a', { stroke: '#cdd2d0', line: 0.002 });
        },
      ],
      { screws: false, density: 500, depth: 0.012 },
    );
    C.d.add(
      place(roundedBox([0.12, 0.3, 0.03], 0.012, 1), [cx(0.96), cz(-0.52), -0.012]),
      k.m.grip,
    );
  }
  k.sillLedge(ez - 0.5, lipZ - 0.06);
  k.visors();

  // Overhead: three columns of push-buttons that show nothing while all is normal, as the crew
  // reads them looking up, x to the right and y aft.
  const oh = k.overhead({ zF: ez + 0.4, zA: ez - 0.56, halfWidth: 0.27, material: k.m.console }),
    front = -oh.length / 2,
    up = (name, x, y0, h, title, items, w = 0.172) =>
      k.plate(
        oh.S,
        name,
        -x,
        front + y0 + h / 2,
        w,
        h - 0.004,
        [frame(0, 0, w - 0.01, h - 0.014, title, { size: 0.0062 }), ...items],
        { density: 830, depth: 0.004 },
      ),
    pointer = (x, y, label, turn = 0, stops) =>
      knob(x, y, label, { ...BLACK, r: 0.0095, turn, stops, size: 0.0046 });
  // The APU master knob (OFF ON START): the crew's single engine master, the START/STOP
  // selectors being each engine's.
  up('OH-apu', -0.177, 0.012, 0.105, 'APU CONTROL', [
    legend(-0.054, 0.0, 'OFF', { size: 0.005 }),
    legend(-0.03, 0.022, 'ON', { size: 0.005 }),
    legend(-0.004, 0.0, 'START', { size: 0.005, max: 0.02 }),
    button(0.045, 0.0, 'EMER STOP', { fill: '#6b241e' }),
  ]);
  k.live(oh.S.g, 'apu-master', [0.177 + 0.03, front + 0.012 + 0.047, -0.006], {
    draw: (d) => switchGeometry(d, { style: 'concentric', scale: 1.1, palette: P2 }),
    control: { action: 'engine', style: 'concentric' },
  });
  up('OH-ext-lights', 0, 0.012, 0.105, 'EXTERNAL LIGHTS', [
    ['NAV', 'STROBE', 'RED BCN', 'LOGO', 'INSP', 'TAXI', 'LAND'].map((t, i) =>
      toggle(-0.066 + i * 0.022, -0.012, t, { on: i < 4, size: 0.0046, max: 0.02 }),
    ),
  ]);
  up('OH-signs', 0.177, 0.012, 0.105, 'PASSENGER SIGNS', [
    ['EMER LT', 'NO SMKG', 'FSTN BELTS'].map((t, i) =>
      toggle(-0.05 + i * 0.05, -0.012, t, { size: 0.0048, max: 0.036 }),
    ),
  ]);
  up('OH-electrical', -0.177, 0.117, 0.21, 'ELECTRICAL', [
    row(0.055, -0.06, 0.06, ['AC BUS TIE 1', 'GPU', 'AC BUS TIE 2']),
    rule(
      [
        [-0.066, 0.034],
        [0.066, 0.034],
      ],
      { colour: '#cdd3d4' },
    ),
    row(0.006, -0.06, 0.06, ['IDG 1', 'APU GEN', 'IDG 2']),
    rule(
      [
        [-0.066, -0.014],
        [0.066, -0.014],
      ],
      { colour: '#cdd3d4' },
    ),
    row(-0.045, -0.06, 0.06, ['TRU 1', 'TRU ESS', 'TRU 2']),
    row(-0.079, -0.06, 0.06, ['BATT 1', 'DC TIE', 'BATT 2']),
  ]);
  up('OH-fuel', 0, 0.117, 0.105, 'FUEL', [
    pointer(0, 0.0, '', 0, [
      [-0.9, 'LOW 1'],
      [0, 'OFF'],
      [0.9, 'LOW 2'],
    ]),
    row(-0.006, -0.058, 0.058, ['AC PUMP 1', '', 'AC PUMP 2']),
  ]);
  up('OH-hydraulic', 0, 0.222, 0.105, 'HYDRAULIC', [
    [-0.055, 0, 0.055].map((x) =>
      pointer(x, -0.006, '', 0, [
        [-0.8, 'OFF'],
        [0, 'AUTO'],
        [0.8, 'ON'],
      ]),
    ),
    ['SYS 1', 'PTU', 'SYS 2'].map((t, i) =>
      legend(-0.055 + i * 0.055, -0.031, t, { size: 0.0048 }),
    ),
  ]);
  // Red fire handles across the middle column.
  up('OH-fire', 0, 0.327, 0.13, 'FIRE EXTINGUISHER', [
    [-0.052, 0.052].map((x, i) =>
      key(x, 0.004, `ENG ${i + 1}`, {
        w: 0.036,
        h: 0.05,
        fill: '#8e2a22',
        ink: '#f4d9d2',
        high: 0.018,
        size: 0.0075,
      }),
    ),
    button(0, 0.012, 'APU', { fill: '#6b241e' }),
    row(-0.042, -0.05, 0.05, ['CARGO FWD', 'CARGO AFT']),
  ]);
  up('OH-pneumatic', 0.177, 0.117, 0.21, 'AIR COND / PNEUMATIC', [
    pointer(-0.045, 0.045, 'CKPT', 0.3),
    pointer(0.045, 0.045, 'PAX CABIN', -0.2),
    row(0.004, -0.06, 0.06, ['PACK 1', 'RECIRC', 'PACK 2']),
    row(-0.038, -0.06, 0.06, ['BLEED 1', 'XBLEED', 'BLEED 2']),
    row(-0.079, 0, 0, ['APU BLEED']),
  ]);
  up('OH-ice', 0.177, 0.327, 0.13, 'ICE PROTECTION', [
    row(0.018, -0.06, 0.06, ['ENGINE 1', 'WING', 'ENGINE 2']),
    row(-0.032, -0.06, 0.06, ['WSHLD 1', '', 'WSHLD 2']),
    pointer(0, -0.034, 'MODE', 0),
  ]);
  up('OH-cockpit-lights', -0.177, 0.327, 0.13, 'COCKPIT LIGHTS', [
    [-0.055, 0, 0.055].map((x, i) =>
      pointer(x, 0.016, ['OVHD', 'MAIN PNL', 'PEDESTAL'][i], 0.4 * (i - 1)),
    ),
    toggle(-0.03, -0.04, 'DOME', { size: 0.0048 }),
    toggle(0.03, -0.04, 'STORM', { size: 0.0048, on: false }),
  ]);
  up('OH-pressurization', 0.177, 0.457, 0.14, 'PRESSURIZATION', [
    pointer(-0.045, 0.022, 'MODE', 0, [
      [-0.8, 'MAN'],
      [0, 'AUTO'],
      [0.8, 'LFE'],
    ]),
    pointer(0.045, 0.022, 'CABIN ALT', 0),
    button(-0.045, -0.04, 'DUMP', { fill: '#6b241e' }),
    toggle(0.045, -0.044, 'LFE CTRL', { size: 0.0046 }),
  ]);
  up('OH-windshield', 0, 0.457, 0.14, 'WINDSHIELD WIPER', [
    [-0.045, 0.045].map((x) =>
      pointer(x, 0.006, '', -0.9, [
        [-0.9, 'OFF'],
        [-0.3, 'TIMER'],
        [0.3, 'LOW'],
        [0.9, 'HIGH'],
      ]),
    ),
  ]);
  up('OH-pax-oxygen', -0.177, 0.457, 0.14, 'PASSENGER OXYGEN', [
    pointer(-0.04, 0.008, '', 0, [
      [-0.8, 'OFF'],
      [0, 'AUTO'],
      [0.8, 'OVRD'],
    ]),
    row(0.004, 0.045, 0.045, ['MASKS DPLY']),
  ]);
  const last = 0.597,
    rest = oh.length - last - 0.01;
  for (const [i, x] of [-0.177, 0, 0.177].entries())
    up(`OH-breakers-${i + 1}`, x, last, rest, ['LEFT ICC', 'EMER ICC', 'RIGHT ICC'][i], [
      breakers(0, -0.004, 0.125, rest - 0.085, 7, Math.max(3, Math.round((rest - 0.085) / 0.03))),
    ]);

  // The footwell: closed ahead of the pedal shaft and under the panel, lined and floored to it.
  k.footwell({ z: footZ, top: under[1], from: under[2] });
  const aft = ez - 1.62;
  k.floorPlate(aft, footZ);
  k.walls({ aft, footZ });
  // Rear bulkhead: the door, circuit breakers one side and a wardrobe the other.
  const B = k.rearBulkhead(aft);
  k.plate(B, 'breakers-aft', 0.58, 1.0, 0.36, 0.86, [breakers(0, 0, 0.29, 0.75, 9, 19)], {
    density: 360,
    screws: false,
    depth: 0.012,
  });
  k.plate(
    B,
    'wardrobe',
    -0.58,
    0.92,
    0.38,
    1.2,
    [
      (p) => {
        p.rect(0, 0, 0.345, 1.16, '#929aa1', { r: 0.012, stroke: '#565e65', line: 0.004 });
        p.rect(0.13, 0.02, 0.03, 0.09, '#2c3236', { r: 0.006 });
      },
    ],
    { density: 160, screws: false, depth: 0.018, colour: '#9ba3aa' },
  );
  return k.finish();
}
