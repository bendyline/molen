/** Rafale C cockpit: a narrow near-black tub around three displays, a wide holographic HUD, the
 * sidestick and throttle on raised blocks and the Mk 16F seat laid back 29 degrees. Source scope and
 * the parts estimated from written descriptions: reference-review.json.
 */
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { fighterTub } from './fighter-tub.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
import { beveledBox, detailKit, group, mat, outline, quad, sheet, skin, T } from './mesh-kit.mjs';
import { glassAt, sillAt } from './rafale-c-shape.mjs';
import { stripSkin } from './ruled-skin.mjs';

export function rafaleCockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Rafale-cabin'),
    bindings = [];
  // Panel, consoles and tub are matt black-gray without a colour cast (EC 1/4 self-portrait). They
  // are authored a little lighter than they look in flight, so the shapes read in cabin shade.
  const matt = (name, color, roughness) =>
      mat(name, color, { metalness: 0, roughness, side: T.DoubleSide }),
    panel = matt('Rafale-panel', '#4d5052', 0.85),
    wall = matt('Rafale-wall', '#595c5d', 0.9),
    pad = matt('Rafale-pad', '#35373a', 0.94),
    housing = matt('Rafale-housing', '#6a6d6e', 0.8),
    black = matt('Rafale-black', '#1b1d1e', 0.75),
    green = mat('Rafale-display', '#89d79c', { emissive: '#27563b', emissiveIntensity: 0.6 });
  root.userData.cabinLining = {
    frame: '#43464a',
    ceiling: '#43464a',
    wall: '#4d5052',
    floor: '#3c3f40',
  };
  const sources = {
      gear: { component: 'aircraftState', path: ['gearPosition'] },
      flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
    },
    derived = {
      gearDown: { op: 'greater', args: ['gear', 0.999] },
      gearExposed: { op: 'greater', args: ['gear', 0.02] },
    };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  const z = 4.92,
    deck = 2.12,
    floor = 1.5,
    look = { face: '#3a3c3d', ink: '#ecede8', line: '#1b1d1e', knob: '#151718', edge: '#454849' },
    flat = { ...look, face: '#434647', line: '#232526' };
  fighterTub(d, root, cabin, {
    z: { aft: 3.42, seat: 3.46, console: 4.74, panel: z, front: 5.17 },
    // The walls stop just under the edge of the skin, where the canopy's rail sits.
    y: { floor, deck, skirt: 2.2, sill: (at) => sillAt(at)[1] - 0.008 },
    inner: 0.272,
    // The skin swells out to the intake shoulders beside the pilot; the tub does not, and above
    // the consoles its walls lean in to the narrower sill.
    half: 0.545,
    lean: { from: 2.16, to: 0.455 },
    pad: { wide: 0.05, deep: 0.05, round: 0.016, from: 3.46, to: 4.84, lift: 0.004 },
    paint: { wall, deck: panel, floor: panel, pad, bulkhead: panel },
  });
  // A dark strip laps the edge of the skin between the sill pads and the canopy's rail.
  for (const side of [-1, 1])
    stripSkin(d, [
      {
        rows: [3.4, 3.7, 4, 4.3, 4.6, 4.9, 5.2].map((at) => {
          const [x, y] = sillAt(at);
          return [
            [side * (x - 0.07), y + 0.004, at],
            [side * (x - 0.03), y + 0.012, at],
            [side * (x + 0.002), y + 0.007, at],
          ];
        }),
        material: pad,
        flip: side < 0,
      },
    ]);
  // The panel between the sills, with the opening of the head-level display.
  const edge = [
    [-0.41, 2.27],
    [-0.4, 2.52],
    [-0.32, 2.69],
    [-0.17, 2.72],
    [0.17, 2.72],
    [0.32, 2.69],
    [0.4, 2.52],
    [0.41, 2.27],
  ];
  const opening = [
    [-0.155, 2.35],
    [0.155, 2.35],
    [0.155, 2.67],
    [-0.155, 2.67],
  ];
  sheet(
    d,
    edge.map((p) => [...p, z]),
    panel,
    [0, 0, -1],
    [opening.map((p) => [...p, z])],
  );
  // Outer ends of the coaming follow the panel's shoulders down to the sills.
  const rim = [[0.408, 2.5], ...edge.slice(1, 7).reverse().slice(1, 5), [-0.408, 2.5]];
  hood(d, {
    edge: rim,
    z,
    over: 0.045,
    thick: 0.02,
    front: rim.map(([x, y]) => [x * 0.74, y - 0.03, z + 0.25]),
    material: pad,
  });
  // Ahead of the coaming a dark deck falls away to the windscreen's foot, and behind the seat one
  // runs back under the fixed rear glass over the equipment bay.
  for (const side of [-1, 1]) {
    const under = (at, share, rise) =>
      [1, 0.8, 0.6, 0.4, 0.2, 0].map((t) => {
        const [x, y] = glassAt(at, t),
          [, sill] = sillAt(at);
        return [side * x * share, sill - 0.012 + (y - sill) * rise, at];
      });
    stripSkin(d, [
      {
        // Under the coaming it sinks out of sight, still lapping the sills beside the panel.
        rows: [
          [5.9, 0.6],
          [5.8, 0.6],
          [5.68, 0.6],
          [5.52, 0.6],
          [5.35, 0.6],
          [5.16, 0.58],
          [5.04, 0.45],
          [4.925, 0.2],
        ].map(([at, rise]) => under(at, 0.985, rise)),
        material: pad,
        flip: side < 0,
      },
      {
        rows: [3.44, 3.1, 2.75, 2.4, 2.06].map((at) => under(at, 0.98, 0.16)),
        material: black,
        flip: side < 0,
      },
    ]);
  }
  // The head-level display: a deep hooded box tilted up at the pilot, its picture focused far
  // away and filling the lens. It carries the tactical page over the moving map.
  const hld = group(cabin, 'Rafale-HLD', [0, 2.51, z - 0.11]);
  hld.rotation.x = 0.38;
  const box = (w, h, depth) =>
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].map(([x, y]) =>
      new T.Vector3(x * w, y * h, depth).applyEuler(hld.rotation).add(hld.position).toArray(),
    );
  const mouth = box(0.304, 0.316, 0),
    face = box(0.292, 0.304, -0.004),
    lens = box(0.268, 0.268, 0.034);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(d, mouth[i], [...opening[i], z], [...opening[j], z], mouth[j], panel, [0, 0, -1]);
    quad(d, mouth[i], face[i], face[j], mouth[j], panel, [0, 0, -1]);
    quad(d, face[i], lens[i], lens[j], face[j], black, [0, 0, -1]);
  }
  glassScreen(hld, 'Rafale-HLD-screen', {
    at: [0, 0, 0.036],
    size: [0.262, 0.262],
    page: 'hsd',
    style: 'fighter',
    bezel: { width: 0.004, depth: 0.003, colour: '#0c0e0f' },
  });
  // The two side displays are touch screens: a plain frame, one knob and no key rows.
  const display = (name, side, page) => {
    beveledBox(d, [0.166, 0.173, 0.05], [side * 0.268, 2.5405, z - 0.027], black, 0.006);
    glassScreen(cabin, `Rafale-${name}`, {
      at: [side * 0.268, 2.545, z - 0.0535],
      size: [0.14, 0.14],
      page,
      style: 'fighter',
      engine: 'fighter',
      bezel: {
        around: { left: 0.014, right: 0.014, top: 0.013, bottom: 0.022 },
        depth: 0.012,
        colour: '#24282a',
        keyColour: '#101314',
        knobs: [[side * -0.06, -0.082, 0.0065]],
        buttons: [-0.02, 0, 0.02].map((x) => [x + side * 0.02, -0.081, 0.013, 0.008]),
      },
    });
  };
  display('side-left', 1, 'pfd');
  display('side-right', -1, 'engine');
  // Keys and warning captions under the side displays; the standby horizon is on the right.
  controlPanel(cabin, 'Rafale-keys', {
    at: [0.288, 2.385, z - 0.012],
    rotation: [0, 0, 0],
    size: [0.2, 0.092],
    thick: 0.01,
    look,
    rows: ['b:COM b:NAV b:IFF b:SPEC', 'b:1 b:2 b:3 b:4'],
  });
  controlPanel(cabin, 'Rafale-captions', {
    at: [-0.232, 2.385, z - 0.012],
    rotation: [0, 0, 0],
    size: [0.09, 0.092],
    thick: 0.01,
    look,
    rows: ['c:FUEL c:HYD', 'c:ELEC c:OXY', 'c:ENG_1 c:ENG_2', 'c:FCS c:ECS/amber'],
  });
  glassScreen(cabin, 'Rafale-standby', {
    at: [-0.335, 2.385, z - 0.02],
    size: [0.066, 0.066],
    page: 'standby',
    style: 'fighter',
    bezel: { width: 0.011, depth: 0.03, colour: '#1a1d1f', knobs: [[0.036, -0.036, 0.006]] },
  });
  for (const side of [-1, 1])
    controlPanel(cabin, `Rafale-master-${side}`, {
      at: [side * 0.235, 2.678, z - 0.05],
      rotation: [0, 0, 0],
      size: [0.07, 0.022],
      thick: 0.012,
      screws: false,
      look,
      rows: [side > 0 ? 'c:ALARM/#8f2d25 c:FIRE' : 'c:CAUT/#b67c28 c:TEST'],
    });
  // The flat-topped housing of the head-level display and the HUD's optics, stepped and narrowing
  // toward the pilot (EC 1/4 self-portrait).
  {
    const ring = ([at, w, y0, y1, chamfer]) => [
      [-w, y0, at],
      [-w, y1 - chamfer, at],
      [-w + chamfer, y1, at],
      [w - chamfer, y1, at],
      [w, y1 - chamfer, at],
      [w, y0, at],
    ];
    skin(
      d,
      [
        [4.752, 0.118, 2.714, 2.733, 0.006],
        [4.757, 0.124, 2.711, 2.738, 0.008],
        [4.845, 0.14, 2.709, 2.741, 0.01],
      ].map(ring),
      housing,
      { crease: 30 },
    );
    skin(
      d,
      [
        [4.845, 0.158, 2.66, 2.726, 0.012],
        [4.93, 0.172, 2.66, 2.733, 0.014],
        [5.12, 0.15, 2.6, 2.725, 0.014],
        [5.16, 0.13, 2.6, 2.7, 0.012],
      ].map(ring),
      panel,
      { crease: 30 },
    );
  }
  // Wide chamfered HUD glass between two rails. No painted marks: the client draws collimated
  // symbology through it (visual.hud). About 28 by 22 degrees from the eye, near the published 30
  // by 22, leaning back under the windscreen's crown so it still reaches above the horizon: a narrow top, long upper chamfers to the widest point, near-vertical sides below.
  const hud = group(cabin, 'Rafale-HUD', [0, 2.72, 4.8]),
    ud = detailKit(hud, hud.name);
  hud.rotation.x = -0.27;
  const hc = [
    [-0.15, 0.024, 0],
    [-0.172, 0.185, 0],
    [-0.086, 0.305, 0],
    [0.086, 0.305, 0],
    [0.172, 0.185, 0],
    [0.15, 0.024, 0],
  ];
  sheet(ud, hc, m.glass, [0, 0, -1]);
  const hudOutline = [hud, hc];
  // A hairline edge: the combiner has no frame of its own, only the rails.
  outline(ud, hc, 0.0012, black);
  for (const side of [-1, 1]) {
    // Each rail is a deep tapered bar along the glass's lower side with a round clamp at its head.
    const bar3 = (y, x0, x1, back, front) => [
      [side * x0, y, back],
      [side * (x0 + 0.005), y, back - 0.005],
      [side * (x1 - 0.005), y, back - 0.005],
      [side * x1, y, back],
      [side * x1, y, front],
      [side * x0, y, front],
    ];
    skin(
      ud,
      [
        bar3(-0.02, 0.136, 0.174, -0.016, 0.062),
        bar3(0.03, 0.142, 0.178, -0.014, 0.05),
        bar3(0.13, 0.157, 0.185, -0.011, 0.03),
        bar3(0.173, 0.163, 0.186, -0.009, 0.02),
      ],
      black,
      { crease: 35 },
    );
    ud.add(
      place(
        new T.CylinderGeometry(0.0135, 0.0135, 0.026, 18),
        [side * 0.172, 0.181, 0.002],
        [Math.PI / 2, 0, 0],
      ),
      pad,
    );
  }
  // The lower edge of the glass sits in a shallow cradle between the rails.
  ud.add(
    tube(
      [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => [u * 0.155, 0.006 + 0.014 * u * u, 0.004]),
      0.008,
      10,
    ),
    black,
  );
  ud.finish();
  // Below the head-level display (Rafale C, redskin83 on Flickr; Rafale B front seat, Gilles
  // Galvao for Master194): a faceted box with three small knobs over a plate, then the housing
  // narrowing between the knees to a silver bar and a small grille.
  d.add(place(roundedBox([0.235, 0.17, 0.155], 0.014), [0, 2.262, 4.8425]), panel);
  controlPanel(cabin, 'Rafale-pedestal-face', {
    at: [0, 2.262, 4.764],
    rotation: [0, 0, 0],
    size: [0.212, 0.148],
    look,
    rows: [
      { row: 'k:LUM k:CTR k:VOL', h: 1 },
      { row: 'w:ILS_110.30 w:TCN_47X', h: 0.6 },
      { row: 'b b b b b', h: 0.65 },
    ],
  });
  d.add(place(roundedBox([0.165, 0.26, 0.13], 0.014), [0, 2.07, 4.85]), panel);
  d.add(place(roundedBox([0.13, 0.36, 0.1], 0.012), [0, 1.8, 4.9]), panel);
  d.add(bar([-0.085, 1.975, 4.779], [0.085, 1.975, 4.779], 0.0045, 10), m.metal);
  d.box([0.01, 0.022, 0.006], [0, 1.958, 4.782], m.metal);
  controlPanel(cabin, 'Rafale-pedestal-grille', {
    at: [0, 2.075, 4.784],
    rotation: [0, 0, 0],
    size: [0.13, 0.13],
    look,
    rows: ['o o', 't:PITOT t:DEFROST'],
  });
  // The strip beside each knee, from under the side displays down to the console (Rafale C
  // photograph, redskin83; Rafale B front seat, Master194). Local y runs up it.
  const lean = 0.22,
    stripAt = [0.335, 2.175, 4.845],
    strips = {};
  for (const side of [-1, 1]) {
    const front = group(cabin, `Rafale-front-console-${side}`, [
      side * stripAt[0],
      stripAt[1],
      stripAt[2],
    ]);
    front.rotation.x = lean;
    strips[side] = front;
    // Its case runs back into the main panel, which carries it.
    beveledBox(
      d,
      [0.15, 0.284, 0.084],
      [side * stripAt[0], stripAt[1] - 0.009, stripAt[2] + 0.041],
      panel,
      0.004,
    ).rotation.x = lean;
    controlPanel(front, `Rafale-front-face-${side}`, {
      rotation: [0, 0, 0],
      size: [0.156, 0.29],
      thick: 0.0125,
      look,
      rows:
        side > 0
          ? [
              // Stores jettison over the gear lever, arrester hook and probe switches; restart
              // selector; the two auxiliary engine levers.
              { row: 'h:EMGY K:STORES', h: 1 },
              { row: 'g:HOOK/yellow x', h: 1.25 },
              { row: 't:RFL t:NWS x', h: 0.8 },
              { row: 'k:FCS b b', h: 0.8 },
              { row: 'g:IDLE_1 g:IDLE_2', h: 0.9 },
            ]
          : [
              { row: 'x h:RECOV', h: 1 },
              { row: 'x', h: 1.25 },
              { row: 'b b b b', h: 0.55 },
              { row: 'k:SPOT k:FLOOD k:NVG', h: 0.95 },
              { row: 'c:PROBE/#5c9c69 c:DOORS c:LIGHTS', h: 0.55 },
            ],
      // The gear lever's slot, inboard of the hook switch.
      draw:
        side > 0
          ? () => artBox(42, -38, 12, 62, '#0b0d0e', 'rx="4"') + artText('TRAIN', 42, -2, 4.4)
          : undefined,
    });
  }
  glassScreen(strips[-1], 'Rafale-radio', {
    at: [0, 0.042, -0.0165],
    size: [0.112, 0.048],
    page: 'text',
    style: 'mono',
    lines: ['V/UHF 251.600', 'UHF   243.000'],
    bezel: { width: 0.006, depth: 0.007, colour: '#121517' },
  });
  // Side consoles. Outboard runs a column of panels; inboard stand the raised blocks of the
  // side-stick (right) and throttles (left), just under the canopy sill, each with an armrest
  // behind it (FlightGlobal flight test; Rafale C cockpit photograph).
  const column = (side, name, x, width, front, list) =>
    consolePanels(
      cabin,
      `Rafale-${name}-${side > 0 ? 'left' : 'right'}`,
      { x: side * x, y: deck, front, width, look: flat },
      list,
    );
  const outer = 0.463,
    outerWide = 0.144,
    inside = 0.334,
    insideWide = 0.112;
  column(1, 'outboard', outer, outerWide, 4.72, [
    [0.17, { title: 'RADIO', rows: ['w:251.6 w:124.8', 'k:V/U k:UHF K:XPDR'] }],
    [0.13, { title: 'CARBURANT', rows: ['k:FEED t:XFER t:DUMP'] }],
    [0.15, { title: 'ELEC', rows: ['t:BAT t:ALT_1 t:ALT_2', 'b b b'] }],
    // Aft of the throttle block, which would hide the switches from the eye beside it.
    [0.15, { title: 'ENGINES', rows: ['x'] }],
    [0.17, { title: 'SOUND', rows: ['k:TACAN k:MISSILE', 'k:ILS k:ALARM'] }],
    [0.24, { rows: ['o', 't t t', 't t t'] }],
    [0.22, { rows: ['b*4', 'b*4', 'b*4', 'b*4'] }],
  ]);
  column(-1, 'outboard', outer, outerWide, 4.72, [
    [0.17, { title: 'LIGHTING', rows: ['k:PANEL k:DISPL', 'k:FORM t:NAV t:LAND'] }],
    [0.16, { title: 'CLIM', rows: ['K:TEMP k:FLOW', 't:RAM t:DEMIST'] }],
    [0.2, { title: 'CANOPY', rows: ['x'] }],
    [0.16, { title: 'OXYGEN', rows: ['d o', 't:100% t:TEST'] }],
    [0.16, { title: 'SPECTRA', rows: ['w:AUTO w:32', 'b b b'] }],
    [0.17, { rows: ['b*4', 'b*4', 'b*4'] }],
    [0.21, { rows: ['o', 'k k', 't t t'] }],
  ]);
  const block = { inboard: [0.115, 0.17, 0.3], y: deck + 0.085 };
  for (const side of [-1, 1]) {
    d.add(place(roundedBox(block.inboard, 0.018), [side * inside, block.y, 4.41]), panel);
    column(side, 'inboard', inside, insideWide, 4.72, [
      [0.13, side > 0 ? { rows: ['t:TRIM t:YAW', 'k k'] } : { rows: ['t:CDVE t:AP', 'b b b'] }],
    ]);
    // The armrest: a padded top on a post, its front edge at the back of the block.
    const from = side > 0 ? 4.13 : 4.17;
    d.add(
      place(roundedBox([0.092, 0.042, 0.29], 0.019), [side * 0.332, deck + 0.128, from - 0.145]),
      pad,
    );
    d.add(
      place(roundedBox([0.05, 0.11, 0.07], 0.012), [side * 0.332, deck + 0.055, from - 0.19]),
      panel,
    );
    column(side, 'aft', inside, insideWide, 3.86, [
      [0.18, { rows: side > 0 ? ['k:G_SUIT', 't t'] : ['d', 't t'] }],
      [0.2, { rows: ['b*3', 'b*3', 'b*3', 'b*3'] }],
    ]);
  }
  // The throttle's slot on its block.
  d.box([0.085, 0.004, 0.17], [0.324, block.y + 0.087, 4.4], black);
  // Mk 16F seat, laid back 29 degrees.
  const seatGroup = group(cabin, 'Rafale-F16F', [0, 2.2, 4.12]),
    sd = detailKit(seatGroup, seatGroup.name);
  crewSeat(sd, 'martin', {
    floor: 2.2 - floor,
    recline: 0.5,
    rake: 0.24,
    palette: {
      cushion: mat('Rafale-cushion', '#3b443c', { roughness: 0.94 }),
      shell: mat('Rafale-seat-shell', '#24282a', { roughness: 0.75 }),
      strap: mat('Rafale-harness', '#7c8278', { roughness: 0.95 }),
    },
  });
  sd.finish();
  // The combined oxygen, air and anti-g hose runs from the aft left console to the seat's port side
  // (in the self-portrait the mask's hose leaves to the pilot's left). Its exact run is an estimate.
  d.add(
    tube(
      [
        [0.335, 2.13, 3.66],
        [0.33, 2.2, 3.67],
        [0.31, 2.255, 3.72],
        [0.285, 2.265, 3.8],
        [0.262, 2.235, 3.88],
        [0.245, 2.19, 3.93],
      ],
      0.017,
      12,
    ),
    black,
  );
  for (const at of [0, 1, 2, 3, 4, 5]) {
    const t = at / 5;
    d.add(
      place(new T.TorusGeometry(0.0175, 0.0028, 6, 14), [
        0.325 - t * 0.06,
        2.225 + Math.sin(t * Math.PI) * 0.036,
        3.69 + t * 0.17,
      ]),
      pad,
    );
  }
  // The seat's mounting, from the floor up into the pan.
  d.box([0.3, 0.62, 0.2], [0, floor + 0.31, 4.22], black);
  // Everything on the blocks turns with its lever, in the materials of the shared grips.
  const lifted = deck + 0.015;
  const stick = group(cabin, 'Rafale-stick', [-0.31, lifted, 4.38]),
    st = detailKit(stick, stick.name);
  // The grip stands on its raised block, 2.5 cm outboard of the pivot, clear of the seat shell.
  rafaleStickGeometry({ add: (g, material) => st.add(place(g, [-0.025, 0.156, 0]), material) });
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.12 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.1 },
  );
  for (let i = 0; i < 2; i++) {
    const g = group(cabin, `Rafale-throttle-${i}`, [0.294 + i * 0.06, lifted, 4.37]),
      gd = detailKit(g, g.name);
    // The Rafale's single throttle grip, split between the two engine levers: each lever carries
    // the half of the grip toward the other, so together they read as one handle.
    rafaleThrottleGeometry(gd, i === 1 ? 1 : -1, 0.165);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
      offset: -0.3,
    });
  }
  for (const side of [-1, 1]) {
    const g = group(cabin, `Rafale-pedal-${side}`, [side * 0.15, 1.66, 4.96]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.08, scale: 1.02, lean: 0.28 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  {
    // Mounted on the left strip, so it pivots in the strip's own tilted frame.
    const gear = group(strips[1], 'Rafale-gear-handle', [-0.042, 0.038, -0.0125]);
    gear.userData.aircraftControl = {
      action: 'gear',
      motion: { property: 'rotation', axis: 'x', scale: -0.7, offset: 0.35 },
    };
    const gk = detailKit(gear, gear.name),
      GP = partPalette();
    gk.add(bar([0, 0, 0], [0, 0, -0.03], 0.0042, 12), GP.alloy);
    for (const x of [-0.0048, 0.0048])
      gk.add(
        place(
          new T.CylinderGeometry(0.0145, 0.0145, 0.0052, 20),
          [x, 0, -0.038],
          [0, 0, Math.PI / 2],
        ),
        GP.red,
      );
    gk.finish();
  }
  {
    // Parking brake handle (AzurPoly Rafale manual, right-console figure, item 16 "Parking Brake
    // Handle"; Rafale B front cockpit photographs, Gilles Galvao/Master194): an unlabelled dark
    // grey grip with finger grooves, lying across a well at the inboard edge of the right console
    // against the seat. It hangs on a tube that runs aft under the console's inboard lip. No
    // source shows how it moves; here it is hinged on that tube and lifts its outboard end to
    // set the brake.
    const KP = partPalette(),
      brakeZ = 4.222,
      hinge = [-0.276, deck + 0.012, brakeZ];
    for (const dz of [-0.026, 0.026])
      d.box([0.108, 0.016, 0.006], [-0.332, deck + 0.012, brakeZ + dz], black);
    d.add(bar([-0.268, deck - 0.004, 4.21], [-0.268, deck - 0.004, 3.98], 0.0055, 8), black);
    const park = group(cabin, 'Rafale-park-brake', hinge);
    park.userData.aircraftControl = {
      action: 'brake',
      motion: { property: 'rotation', axis: 'z', scale: -0.55 },
    };
    const pk = detailKit(park, park.name);
    pk.add(bar([0, 0, -0.019], [0, 0, 0.019], 0.009, 12), KP.panel);
    pk.add(place(roundedBox([0.094, 0.024, 0.034], 0.008), [-0.06, 0.016, 0]), KP.panel);
    // Four finger grooves across the grip's aft face.
    for (let i = 0; i < 4; i++)
      pk.add(
        place(new T.BoxGeometry(0.009, 0.016, 0.004), [-0.03 - i * 0.017, 0.016, -0.0165]),
        KP.tread,
      );
    pk.finish();
  }
  const frontAt = (side, u, v, out = 0.0155) => [
    side * stripAt[0] + u,
    stripAt[1] + v * Math.cos(lean) + out * Math.sin(lean),
    stripAt[2] + v * Math.sin(lean) - out * Math.cos(lean),
  ];
  const lamp = group(cabin, 'Rafale-gear-lamp', frontAt(1, -0.066, 0.05, 0.014)),
    gp = detailKit(lamp, lamp.name);
  lamp.rotation.x = lean;
  gp.box([0.011, 0.011, 0.003], [0, 0, 0], green);
  gp.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.finish();
  // Where the controls are (cockpit sources in reference-review.json and the lower-panel
  // photographs above): the gear lever on the left strip (modelled above), a flap switch at the
  // head of the right strip, the parking brake on the right console beside the seat, the
  // airbrake on the throttle grip, the engine master and start switches behind the throttle
  // on the left console, the canopy handle on the right.
  const top = [Math.PI / 2, 0, 0],
    enginesZ = 4.72 - 0.17 - 0.13 - 0.15 - 0.075 - 0.008,
    stations = [
      {
        action: 'flaps',
        style: 'guarded',
        scale: 0.9,
        at: frontAt(-1, 0.036, 0.1),
        rotation: [lean, 0, 0],
        label: 'FLAPS',
        labelAt: [0, 0.024, -0.002],
        labelHeight: 0.0045,
      },
      {
        action: 'speedBrake',
        style: 'slider',
        parent: 'Rafale-throttle-1',
        at: [0.342, lifted + 0.3035, 4.356],
        rotation: [Math.PI / 2, 0, 0],
      },
      ...[
        [0, 'ENG L', 0.044],
        [1, 'ENG R', 0],
        [undefined, 'START', -0.044],
      ].map(([engine, label, dx]) => ({
        action: 'engine',
        ...(engine === undefined ? {} : { engine }),
        style: 'guarded',
        at: [outer + dx, deck + 0.0045, enginesZ],
        rotation: top,
        label,
        labelAt: [0, 0.03, -0.002],
      })),
      {
        action: 'canopy',
        style: 'canopy',
        at: [-outer, deck + 0.0045, 4.72 - 0.17 - 0.16 - 0.1 - 0.006],
        rotation: top,
      },
    ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'euro', field: [30, 22], center: -6.1 }),
  };
}

/** Rafale side-stick (right console): a short pistol grip on a wide fixed base, its head canted
 * forward over the trigger, the thumb switches on the inboard (+X) flank. */
function rafaleStickGeometry(d) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.012],
        [0.044, 0.02],
        [0.03, 0.026],
        [0, 0.026],
      ],
      20,
    ),
    P.steel,
  );
  d.add(
    lathe(
      [
        [0, 0.024],
        [0.026, 0.024],
        [0.022, 0.036],
        [0.016, 0.044],
        [0.014, 0.052],
        [0, 0.052],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const mount = (g) => place(g, [0, 0.048, 0], [0.22, 0, -0.08]);
  const rows = [
    [0, 0.002, 0.016, 0.019, 2.3],
    [0.03, 0.005, 0.019, 0.024, 2.3],
    [0.065, 0.008, 0.02, 0.025, 2.4],
    [0.088, 0.014, 0.022, 0.03, 2.6],
    [0.103, 0.018, 0.021, 0.031, 2.7],
    [0.11, 0.018, 0.013, 0.02, 2.4],
  ];
  d.add(
    mount(loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0, cz, rx, rz, 18, p) })))),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.075, 0.034],
          [0, 0.066, 0.045],
          [0, 0.054, 0.04],
        ],
        0.0055,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.0055, 0.0055, 0.007, 14), [0.004, 0.111, 0.012])),
    P.black,
  );
  d.add(
    mount(place(new T.SphereGeometry(0.004, 10, 6), [0.004, 0.115, 0.012], [0, 0, 0], [1, 0.6, 1])),
    P.black,
  );
  d.add(
    mount(
      place(new T.CylinderGeometry(0.0042, 0.0042, 0.005, 12), [-0.007, 0.109, 0.03], [0.4, 0, 0]),
    ),
    P.red,
  );
  d.add(mount(place(roundedBox([0.006, 0.011, 0.011], 0.002), [0.021, 0.092, 0.006])), P.black);
}
let throttleGray;
const rafaleThrottleGray = () =>
  (throttleGray ??= mat('Rafale-throttle-grip', '#8b9092', { roughness: 0.7 }));
/** One half of the Rafale throttle grip: the lever, and the grip half that leans toward the other
 * lever (`toward` +1 for the outboard half reaching -X, -1 for the inboard half reaching +X),
 * raised `lift` above the pivot so it stands out of the quadrant block. */
function rafaleThrottleGeometry(d0, toward, lift = 0) {
  const P = partPalette(),
    d = { add: (g, material) => d0.add(place(g, [0, lift, 0]), material) };
  d0.add(place(roundedBox([0.011, 0.08 + lift, 0.02], 0.003), [0, (0.08 + lift) / 2, 0]), P.steel);
  const cx = -toward * 0.012;
  const rows = [
    [0.075, cx * 0.5, 0, 0.017, 0.028],
    [0.09, cx, -0.004, 0.022, 0.04],
    [0.112, cx, -0.01, 0.023, 0.046],
    [0.13, cx, -0.014, 0.02, 0.04],
    [0.138, cx, -0.015, 0.012, 0.026],
  ];
  // The grip is a light gray molding with black switches (Rafale C cockpit photograph).
  d.add(
    loftUp(rows.map(([y, x, z, rx, rz]) => ({ y, points: contour(x, z, rx, rz, 16, 2.8) }))),
    rafaleThrottleGray(),
  );
  if (toward > 0) {
    d.add(place(roundedBox([0.009, 0.012, 0.01], 0.002), [0.012, 0.11, -0.05]), P.black);
    d.add(
      place(
        new T.CylinderGeometry(0.005, 0.005, 0.007, 14),
        [0.013, 0.095, -0.032],
        [0, 0, Math.PI / 2],
      ),
      P.black,
    );
    d.add(place(roundedBox([0.012, 0.01, 0.008], 0.002), [-0.004, 0.11, 0.028]), P.black);
  } else
    d.add(
      place(
        new T.CylinderGeometry(0.0045, 0.0045, 0.006, 12),
        [-0.013, 0.1, -0.02],
        [0, 0, Math.PI / 2],
      ),
      P.red,
    );
}
