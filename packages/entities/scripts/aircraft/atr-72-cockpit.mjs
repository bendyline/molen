/** ATR 72-600 flight deck and cabin. Panel arrangement after the ATR Training Center V14 poster
 * (11-2015) and photograph VH-FVZ (Commons): five portrait 6 x 8 in displays, the standby left of
 * the engine display and the gear lever right of it, the guidance panel raised in the middle of a
 * glareshield that falls away to either side. It stands in the shared flight deck shell
 * (transport-deck.mjs), fitted to the nose atr-72.mjs builds.
 */
import {
  bar,
  contour,
  flapSelectorGeometry,
  gearHandleGeometry,
  loftUp,
  place,
  roundedBox,
  switchGeometry,
  tube,
} from './cockpit-parts.mjs';
import { artLine } from './gauge-atlas.mjs';
import { beveledBox, detailKit, fittedFloor, mat, sheet, T } from './mesh-kit.mjs';
import { stamp, transportDeck } from './transport-deck.mjs';

const rot = (axis, scale, offset) => ({ property: 'rotation', axis, scale, offset });
/** ATR power lever (-600 quadrant photographs): a cranked arm with the reverse latch under a
 * broad, rounded black head. */
function atrPowerLever(k, P, height) {
  k.add(
    tube(
      [
        // The pivot is 0.04 above the quadrant: the shaft runs on down through its slot.
        [0, -0.055, -0.004],
        [0, height * 0.45, 0.012],
        [0, height * 0.8, -0.004],
        [0, height - 0.02, 0],
      ],
      0.0065,
      10,
    ),
    P.steel,
  );
  k.add(place(roundedBox([0.044, 0.05, 0.05], 0.016), [0, height + 0.004, 0]), P.grip);
  k.add(place(roundedBox([0.03, 0.008, 0.012], 0.003, 1), [0, height - 0.034, -0.014]), P.black);
}
/** ATR condition lever: a square black knob with its lift button on top and a side tab. */
function atrConditionLever(k, P, height, side) {
  k.add(bar([0, 0, 0], [0, height - 0.02, 0], 0.0055, 10), P.steel);
  k.add(place(roundedBox([0.036, 0.042, 0.036], 0.006), [0, height, 0]), P.grip);
  k.add(place(roundedBox([0.022, 0.006, 0.022], 0.002, 1), [0, height + 0.023, 0]), P.black);
  k.add(
    place(roundedBox([0.03, 0.01, 0.012], 0.004, 1), [side * 0.028, height - 0.026, 0]),
    P.grip,
  );
}
/** ATR control wheel (-600 photographs): a deep black hub box carrying the chart clip, arms out
 * of its lower corners and tall horns, gently curved inboard, under rocker-switch heads. Hub at
 * the origin, horns facing -Z. */
function atrYoke(d, P) {
  d.add(roundedBox([0.15, 0.125, 0.06], 0.016).translate(0, 0.0, -0.02), P.grip);
  d.add(roundedBox([0.11, 0.012, 0.012], 0.003).translate(0, 0.066, -0.035), P.alloy);
  d.add(roundedBox([0.12, 0.09, 0.004], 0.006).translate(0, -0.004, -0.052), P.black);
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.06, -0.045, -0.02],
          [s * 0.12, -0.06, -0.022],
          [s * 0.165, -0.045, -0.024],
          [s * 0.185, -0.005, -0.026],
        ],
        0.0175,
        14,
      ),
      P.grip,
    );
    d.add(
      loftUp([
        { y: -0.012, points: contour(s * 0.186, -0.026, 0.0165, 0.019, 14, 2.2) },
        { y: 0.06, points: contour(s * 0.188, -0.027, 0.0175, 0.02, 14, 2.2) },
        { y: 0.12, points: contour(s * 0.182, -0.03, 0.017, 0.02, 14, 2.2) },
        { y: 0.15, points: contour(s * 0.176, -0.032, 0.021, 0.026, 14, 2.6) },
        { y: 0.172, points: contour(s * 0.174, -0.032, 0.02, 0.025, 14, 2.6) },
        { y: 0.18, points: contour(s * 0.174, -0.032, 0.011, 0.014, 14, 2.4) },
      ]),
      P.grip,
    );
    d.add(roundedBox([0.012, 0.006, 0.016], 0.002).translate(s * 0.174, 0.181, -0.034), P.black);
    d.add(
      new T.CylinderGeometry(0.005, 0.005, 0.006, 12)
        .rotateX(Math.PI / 2)
        .translate(s * 0.166, 0.158, -0.06),
      P.red,
    );
  }
}
/** Flight deck stations: the seated eye, the panel face and the raised floor over the nose gear. */
export const atr72Deck = { eye: [0.5, 3.02, 10.92], panelZ: 11.605, floor: 1.78 };

/** The green flow line that joins the switches of a system panel. */
const flow = (w, h) =>
  artLine([-w * 0.36, h * 0.13], [w * 0.36, h * 0.13], 1.4, '#4fae62') +
  artLine([0, h * 0.13], [0, h * 0.2], 1.4, '#4fae62');

export const atr72Layout = {
  style: 'airbus',
  colors: {
    panel: '#5f6d7a',
    console: '#5a6875',
    glare: '#23272b',
    lining: '#adb2b1',
    ceiling: '#c4c7c3',
    overhead: '#525f6b',
    partition: '#a9aeae',
    door: '#8f979a',
    floor: '#2f3438',
    bezel: '#1b1e21',
  },
  look: { face: '#55636f', ink: '#eef0ea', edge: '#3d4953' },
  seat: { palette: { cushion: '#4d565d', trim: '#414a50', shell: '#8a9195', pad: '#343a3f' } },
  fascia: 0.092,
  gable: { flat: 0.235, fall: 0.13 },
  overhead: { length: 0.66, width: 0.84 },
  partition: { behind: 0.76, door: { half: 0.28, height: 1.6 } },
  pedals: { style: 'airliner', scale: 1.1, lean: 0.26 },
  leverSpacing: 0.07,
  control: (c, { P }) => atrYoke(c, P),
  // The column: a broad grey post rising from the floor and leaning aft to the wheel hub.
  column(d, { x, floor, eye: [, ey, ez], m }) {
    const section = (y, z, w, depth) => ({ y, points: contour(x, z, w, depth, 14, 3) });
    d.add(
      loftUp([
        section(floor, ez + 0.47, 0.06, 0.07),
        section(floor + 0.3, ez + 0.45, 0.05, 0.06),
        section(ey - 0.68, ez + 0.4, 0.044, 0.05),
        section(ey - 0.58, ez + 0.34, 0.036, 0.034),
      ]),
      m.console,
    );
  },
  powerLever: (k, { P }) => atrPowerLever(k, P, 0.15),
  build(c) {
    const { d, P, sy, floor, overhead: o, fascia } = c,
      [ex, ey, ez] = c.eye,
      z = c.boardZ,
      face = z - 0.005;
    // PFD, MFD, engine display, MFD, PFD.
    const size = [0.154, 0.201],
      bezel = { width: 0.013, keys: { bottom: 6 } },
      Y = sy + 0.035;
    for (const [i, x] of [0.323, -0.323].entries())
      c.screen(`ATR72-mfd-${i}`, { at: [x, Y, face], size, page: i ? 'systems' : 'nd', bezel });
    c.screen('ATR72-engine', {
      at: [0, Y - 0.012, face],
      size,
      page: 'engine',
      engine: 'turboprop',
      bezel,
    });
    for (const [i, x] of [0.507, -0.507].entries())
      c.screen(`ATR72-pfd-${i}`, { at: [x, Y, face], size, page: 'pfd', bezel });
    c.screen('ATR72-standby', {
      at: [0.158, sy + 0.1, face],
      size: [0.07, 0.066],
      page: 'standby',
    });
    c.plate('ATR72-icing', {
      at: [0.158, sy - 0.045, z],
      size: [0.112, 0.17],
      rows: ['b:FAULT K:PWR_MGT', 'b:AOA b:ICING b:APM', 'g:STICK_PUSHER'],
    });
    c.gearPlate('ATR72-gear-plate', {
      at: [-0.158, sy + 0.055, z],
      size: [0.112, 0.17],
      rows: [
        't:ANTISKID b:TEST',
        { row: 'c:LEFT/green c:NOSE/green c:RIGHT/green', h: 0.5, live: 'lit' },
        { row: 'x', h: 2 },
      ],
    });
    c.plate('ATR72-auto-press', {
      at: [-0.158, sy - 0.085, z],
      size: [0.112, 0.09],
      title: 'AUTO PRESS',
      rows: ['w:0500', 'k:ELEV b:DUMP/red'],
    });
    const gear = c.control('cockpit-gear', [-0.158, sy + 0.03, z - 0.006], [0, 0, 0], {
      action: 'gear',
      motion: rot('x', -0.7, 0.35),
    });
    stamp(gear, [0, 0, 0], [0, 0, 0], (t) =>
      gearHandleGeometry(t, { style: 'jet', scale: 0.7, palette: { ...P, white: P.grip } }),
    );
    for (const side of [-1, 1])
      c.plate(`ATR72-outboard-${side}`, {
        // Under the low end of the sloping glareshield.
        at: [side * 0.654, Y - 0.024, z],
        size: [0.09, 0.177],
        rows: ['k:PFD', 'k:MFD', 'k:FLOOD', 'b b'],
      });
    // Glareshield: the guidance panel on the flat, then down either slope the display controls and
    // the warning lights.
    for (const [i, rows] of [
      ['k:CRS1 b:FD b:NAV b:APP k:HDG', 'K:SPD b:IAS b:VS b:BC b:VNAV'],
      ['w:15000 b:YD b:AP k:ALT k:CRS2', 'b:ALT b:STBY b:CPL K:PTW b:FD'],
    ].entries())
      c.plate(`ATR72-guidance-${i}`, {
        ...fascia.pose(i ? -0.112 : 0.112),
        size: [0.218, fascia.h],
        rows,
      });
    for (const side of [-1, 1]) {
      c.plate(`ATR72-display-control-${side}`, {
        ...fascia.pose(side * 0.345),
        size: [0.19, fascia.h - 0.008],
        rows: ['k:RANGE x b:ARC b:RDR k:BARO', 'b:VOR b:ADF b:FMS b:TCAS b:STD'],
      });
      c.plate(`ATR72-warning-${side}`, {
        ...fascia.pose(side * 0.527),
        size: [0.15, fascia.h - 0.008],
        rows: ['x c:WARN', 'b:SMOKE b:FIRE c:CAUT'],
      });
    }
    // Pedestal: the FMS keypads either side of the radar panel on the forward slope, then the
    // quadrant and the radio, audio and trim heads.
    const half = 0.225,
      top = c.consoleY + 0.02,
      foot = [ez + 0.5, top],
      head = [z - 0.005, sy - 0.12];
    c.pedestal(
      [[ez - 0.36, floor], [ez - 0.36, top - 0.03], [ez - 0.33, top], foot, head, [head[0], floor]],
      half,
    );
    const lean = Math.atan2(head[1] - foot[1], head[0] - foot[0]),
      length = Math.hypot(head[1] - foot[1], head[0] - foot[0]) - 0.01,
      slope = c.face(
        'ATR72-pedestal-slope',
        [0, (foot[1] + head[1]) / 2, (foot[0] + head[0]) / 2],
        [Math.PI / 2 - lean, 0, 0],
      ).root.parent;
    for (const [i, x] of [0.146, -0.146].entries())
      c.keypad(
        `ATR72-fms-${i}`,
        {
          at: [x, 0, 0],
          size: [0.146, length],
          screen: [0.112, 0.07],
          lines: ['ACT FPLN   1/2', 'LFBO  RWY 14L', 'AGN    FL170', 'LMG    FL170', 'DIST 212 NM'],
          keys: Array(4).fill('b*7'),
        },
        slope,
      );
    c.plate(
      'ATR72-radar',
      {
        at: [0, 0, 0],
        size: [0.136, length],
        title: 'RADAR',
        rows: ['b:STBY b:WX b:MAP', 'k:TILT K:MODE k:GAIN', 'b:TERR b:TFC b:TEST', 'k:BRT1 k:BRT2'],
      },
      slope,
    );
    c.plate('ATR72-quadrant', {
      at: [0, top, ez + 0.3],
      rotation: [Math.PI / 2, 0, 0],
      size: [2 * half - 0.01, 0.36],
      thick: 0.002,
      rows: [{ row: 'x', h: 8 }, 'x:PARKING x:POWER x:POWER x:COND x:COND x:FLAPS'],
      legend: 5,
    });
    for (const [x, long, dz] of [
      [0.17, 0.13, 0.36],
      [0.035, 0.24, 0.32],
      [-0.035, 0.24, 0.32],
      [-0.1, 0.2, 0.32],
      [-0.14, 0.2, 0.32],
      [-0.19, 0.2, 0.32],
    ])
      d.box([0.011, 0.004, long], [x, top + 0.002, ez + dz], P.black);
    for (const [i, x] of [-0.1, -0.14].entries()) {
      const lever = c.control(`cockpit-propeller-${i}`, [x, top, ez + 0.34], [0, 0, 0], {
        action: 'propeller',
        engine: i,
        motion: rot('x', 0.65, -0.65),
      });
      atrConditionLever(lever, P, 0.14, i ? -1 : 1);
    }
    const flap = c.control('cockpit-flaps', [-0.19, top, ez + 0.36], [0, 0, 0], {
      action: 'flaps',
      motion: rot('x', -0.7, 0.35),
    });
    stamp(flap, [0, 0, 0], [0, 0, 0], (t) =>
      flapSelectorGeometry(t, { style: 'lever', height: 0.12, palette: P }),
    );
    // The striped parking brake lever at the quadrant's left side.
    const park = c.control('cockpit-brake', [0.17, top, ez + 0.4], [0, 0, 0], {
      action: 'brake',
      motion: rot('x', -0.5),
    });
    park.add(bar([0, 0, 0], [0, 0.05, 0], 0.005, 10), P.steel);
    park.add(place(roundedBox([0.02, 0.11, 0.024], 0.006), [0, 0.1, 0]), P.black);
    for (let j = 0; j < 3; j++)
      park.add(
        place(roundedBox([0.0206, 0.012, 0.0246], 0.001, 1), [0, 0.075 + j * 0.026, 0]),
        P.yellow,
      );
    const deckPlate = (name, x, at, sizes, options) =>
      c.plate(name, {
        at: [x, top + 0.001, ez + at],
        rotation: [Math.PI / 2, 0, 0],
        size: sizes,
        ...options,
      });
    for (const side of [-1, 1])
      deckPlate(`ATR72-audio-${side}`, side * 0.148, -0.03, [0.142, 0.27], {
        rows: ['b:VHF1 b:VHF2 b:HF', 'k k k', 'b:NAV1 b:NAV2 b:ADF', 'k k k', 't:INT t:PA t:MASK'],
      });
    deckPlate('ATR72-trim', 0, -0.03, [0.146, 0.27], {
      title: 'TRIM',
      rows: ['K:ROLL K:YAW', 't:PITCH g:STBY', 'b:VHF b:ATC b:TCAS', 'w:2000', 'k:VOL k:DIM'],
    });
    deckPlate('ATR72-recorder', 0, -0.25, [0.44, 0.15], {
      rows: ['b:ELV b:DATA b:EVENT', 'k:FLOOR k:PED k:PRINT b:CALL'],
    });
    // Outboard consoles, the captain's nosewheel tiller on his.
    for (const side of [-1, 1]) {
      const inner = Math.abs(ex) + 0.39,
        shelf = ey - 0.665;
      c.sideConsole(side, { inner, top: shelf, aft: ez - 0.42, fore: ez + 0.56 });
      c.plate(`ATR72-side-${side}`, {
        at: [side * (inner + 0.12), shelf + 0.001, ez + 0.42],
        rotation: [Math.PI / 2, 0, 0],
        size: [0.17, 0.12],
        rows: ['k:MAP K:VENT', 'b:OXY b:TEST'],
      });
    }
    const [tx, ty, tz] = [ex + 0.5, ey - 0.6, ez + 0.24];
    d.add(new T.TorusGeometry(0.06, 0.011, 8, 22).rotateX(Math.PI / 2), P.grip, [tx, ty, tz]);
    d.add(bar([tx - 0.055, ty, tz], [tx + 0.055, ty, tz], 0.007, 8), P.grip);
    d.add(bar([tx, ey - 0.665, tz], [tx, ty, tz], 0.012, 10), P.grip);
    // Overhead: four columns of push-lights joined by green flow lines, toggles and the start
    // controls along the forward edge.
    const panels = [
      ['DOORS', ['b:CABIN b:SVCE b:CARGO', 'b:OK b:PLUG b:FWD']],
      ['HYD PWR', ['c:BLUE b:AUX c:GREEN', 'b:PUMP b:XFEED b:PUMP'], flow],
      ['DE ICING', ['b:AIRFRM b:ENG1 b:ENG2', 'b:PROP1 b:MODE b:PROP2']],
      ['AIR FLOW', ['b:PACK1 b:XVALVE b:PACK2', 'k:FLT_DECK b:HIGH k:CABIN'], flow],
      ['FUEL', ['b:PUMP1 b:XFEED b:PUMP2', 'c:LP c:LP'], flow],
      ['DC PWR', ['b:GEN1 b:BTC b:GEN2', 'x b:EXT b:OVRD'], flow],
      ['ANTI ICING', ['b:PROP1 b:HORNS b:PROP2', 'b:L_WS b:SIDE b:R_WS']],
      ['AC WILD', ['b:GEN1 b:BTC b:GEN2', 'b:BUS1 b:EXT b:BUS2'], flow],
      ['EXT LT', ['t:LAND_L t:TAXI t:LAND_R', 't:NAV t:BEACON t:STROBE']],
      ['ENG START', ['x K:ROTARY x', 't:WING t:LOGO t:STBY']],
      ['ENG FIRE', ['g:ENG1 b:TEST g:ENG2', 'b:AGENT1 b:SQUIB b:AGENT2']],
      ['SIGNS', ['t:BELTS t:SMOKE t:EMER', 'k:DOME k:PANEL k:STORM']],
    ];
    const cw = (o.w - 0.04) / 4,
      cl = (o.l - 0.05) / 3,
      cell = (i) => [(1.5 - (i % 4)) * cw, o.l / 2 - 0.025 - (Math.floor(i / 4) + 0.5) * cl, 0];
    for (const [i, [title, rows, draw]] of panels.entries())
      c.plate(
        `ATR72-overhead-${i}`,
        {
          at: cell(i),
          size: [cw - 0.004, cl - 0.004],
          title,
          rows,
          draw,
          legend: 5,
          density: 0.3,
        },
        o.face,
      );
    const master = cell(5),
      start = cell(9);
    const battery = c.control(
      'cockpit-engine-common',
      [master[0] + cw * 0.32, master[1] - cl * 0.2, -0.004],
      [0, 0, 0],
      { action: 'engine', motion: rot('x', 0.7, -0.7) },
      o.face,
    );
    stamp(battery, [0, 0, 0], [0, 0, 0], (t) =>
      switchGeometry(t, { style: 'toggle', scale: 1.3, palette: P }),
    );
    for (const i of [0, 1]) {
      const run = c.control(
        `cockpit-engine-${i}`,
        [start[0] + (i ? -1 : 1) * cw * 0.32, start[1] + cl * 0.12, -0.004],
        [0, 0, 0],
        { action: 'engine', engine: i, motion: { property: 'position', axis: 'z', scale: 0.003 } },
        o.face,
      );
      stamp(run, [0, 0, 0], [0, 0, 0], (t) =>
        switchGeometry(t, { style: 'korry', scale: 1.3, lit: P.lamp, palette: P }),
      );
    }
  },
};

/** The flight deck in the shared shell, then the passenger cabin behind it. */
export function buildATR72Cockpit(root, s, { sections, shell, trim, metal }) {
  const { eye, floor } = atr72Deck;
  const interior = transportDeck(root, s, {
    eye,
    floor,
    cabinWidth: 2.57,
    large: false,
    deck: { panelWidth: 1.5 },
    layout: atr72Layout,
    shell,
  });
  // The airframe's own animation reads these beside the deck's control inputs.
  for (const [name, component, path] of [
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['gearPosition', 'aircraftState', ['gearPosition']],
    ['engine1', 'aircraftState', ['engines', 'engine-1', 'rpm']],
    ['engine2', 'aircraftState', ['engines', 'engine-2', 'rpm']],
  ])
    interior.sources[name] = { component, path };
  interior.derived.gearExposed = { op: 'greater', args: ['gearPosition', 0.02] };
  const cd = detailKit(root.getObjectByName('cockpit'), 'ATR72-cabin'),
    liner = mat('ATR72-liner', '#d2d7d3', { side: T.DoubleSide }),
    seat = mat('ATR72-upholstery', '#677477'),
    m = { dark: trim, metal };
  // Cabin follows the manufacturer's 29-inch-pitch plan and 2.57 m cross section: 17 rows (68
  // seats) between the forward baggage bulkhead and the aft entry door. An 18th row, and the bins
  // over it, stood in the door and out through the tapering tail cone.
  const ROWS = 17,
    ROW0 = 7,
    LAST = ROW0 - (ROWS - 1) * 0.7366;
  fittedFloor(cd, sections, m.dark, { y: 1.57, front: 10.15, back: -8.25, width: 2.24 });
  cd.box([0.05, 1.5, 0.055], [1.04, 2.31, 8.75], liner);
  cd.box([0.05, 1.5, 0.055], [-1.04, 2.31, 8.75], liner);
  for (const side of [-1, 1]) {
    // Forward baggage compartment separates flight deck from passenger rows.
    sheet(
      cd,
      [
        [side * 0.39, 1.56, 8.1],
        [side * 1.06, 1.56, 8.1],
        [side * 1.06, 3.12, 8.1],
        [side * 0.39, 3.4, 8.1],
      ],
      liner,
      [0, 0, 1],
    );
    cd.box([0.3, 0.3, ROW0 - LAST + 1.2], [side * 0.8, 2.98, (ROW0 + LAST) / 2], liner);
    for (let row = 0; row < ROWS; row++) {
      const zz = ROW0 - row * 0.7366;
      cd.rod([side * 0.71, 3.04, zz], [side * 1.06, 3.04, zz], 0.002, m.dark);
    }
  }
  for (let row = 0; row < ROWS; row++)
    for (const x of [-0.94, -0.44, 0.44, 0.94]) {
      const w = 0.44,
        zz = ROW0 - row * 0.7366;
      beveledBox(cd, [w, 0.1, 0.44], [x, 1.94, zz], seat, 0.025);
      beveledBox(cd, [w, 0.64, 0.1], [x, 2.28, zz - 0.21], seat, 0.025);
      beveledBox(cd, [w * 0.72, 0.16, 0.11], [x, 2.67, zz - 0.21], seat, 0.025);
      for (const side of [-1, 1]) {
        cd.rod([x + side * w * 0.4, 1.57, zz], [x + side * w * 0.4, 1.89, zz], 0.014, m.metal);
        cd.box([0.045, 0.04, 0.33], [x + side * w * 0.52, 2.15, zz - 0.015], liner);
      }
      cd.rod([x - w * 0.38, 2.003, zz - 0.13], [x + w * 0.36, 2.003, zz + 0.13], 0.009, m.dark);
      cd.box([0.04, 0.011, 0.03], [x + 0.04, 2.015, zz + 0.04], m.metal);
    }
  cd.finish();
  return interior;
}
