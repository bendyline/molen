/**
 * OH-6A cabin: a black binnacle under a deep hood on a wide console, J-shaped cyclics out of the
 * console, collectives beside each seat, olive seats on their box structure and a troop bench.
 * Authored in the station frame (STA, WL in inches), so the whole cabin takes the airframe's
 * attitude on its skids from one group. The instruments are the fleet's military gauge kit.
 */
import * as T from 'three';
import { avionicsUnit } from '../../../../../../packages/entities/scripts/aircraft/avionics-units.mjs';
import {
  bar,
  contour,
  lathe,
  loftUp,
  place,
  pushPullGeometry,
  roundedBox,
  stickGeometry,
  tube,
} from '../../../../../../packages/entities/scripts/aircraft/cockpit-parts.mjs';
import { crewSeat } from '../../../../../../packages/entities/scripts/aircraft/cockpit-seats.mjs';
import { finishCockpit } from '../../../../../../packages/entities/scripts/aircraft/cockpit-surfaces.mjs';
import {
  consoleBlock,
  smoothstep,
  surface,
  whiskyCompass,
} from '../../../../../../packages/entities/scripts/aircraft/ga-interior.mjs';
import { switchPanel } from '../../../../../../packages/entities/scripts/aircraft/heli-cockpit.mjs';
import { instrumentGeometry } from '../../../../../../packages/entities/scripts/aircraft/instrument-geometry.mjs';
import {
  collectiveMount,
  crewControl,
  doorFittings,
  evenly,
  filleted,
  footPedals,
  heliDials,
  heliSignals,
  instrumentCase,
  placard,
  postTrim,
  shrunk,
} from '../../../../../../packages/entities/scripts/aircraft/light-heli-cabin.mjs';
import { detailKit } from '../../../../../../packages/entities/scripts/aircraft/mesh-kit.mjs';

const IN = 0.0254;
/** A view of detail kit `d` whose additions land in a posed sub-group of its root. */
const posed = (d, at = [0, 0, 0], rotation = [0, 0, 0]) => {
  const holder = new T.Group();
  holder.position.fromArray(at);
  holder.rotation.set(...rotation);
  d.root.add(holder);
  return { ...d, add: (geometry, material, p = [0, 0, 0]) => d.add(geometry, material, p, holder) };
};
/** Station frame to the cockpit group's local metres; x is already metres. */
const P = (sta, wl, x = 0) => [x, wl * IN, (100 - sta) * IN];
const paint = (name, color, roughness, metalness = 0) =>
  new T.MeshStandardMaterial({ name, color, roughness, metalness });

/**
 * Build the cabin under `parent` and return its `visual.interior`: the nodes, and the bindings,
 * derived readings and world sources that move them. `frame` poses the station frame,
 * `wall(sta, wl)` is the skin's half breadth, `crown(sta)` its top and `onSkin(sta, wl, side,
 * lift)` a point on it in the airframe's metres; `windows` are the side windows' outlines.
 */
export function addInterior(parent, layout, api) {
  const { group, mesh, silver, dark, green, rubber, red, yellow, frame, wall, windows } = api;
  const cabin = group(parent, layout.root, frame.position);
  cabin.rotation.x = -frame.pitch;
  cabin.updateMatrix();
  const toCabin = cabin.matrix.clone().invert(),
    onSkin = (sta, wl, side, lift) =>
      new T.Vector3(...api.onSkin(sta, wl, side, lift)).applyMatrix4(toCabin).toArray(),
    // Pilot's eye in the cabin's frame: what the trim is turned toward.
    eye = new T.Vector3(...layout.eye).applyMatrix4(toCabin).toArray(),
    middle = [0, eye[1] - 0.1, eye[2]];
  // The Hughes 500M's panel, console, posts and inner skin are all black in the cockpit
  // photograph. A dark gray that still takes shading keeps the cabin's form.
  const LINING = '#3a3f41';
  const face = paint('cabin-gray-enamel', '#2d3133', 0.68, 0.1),
    lining = paint('cabin-lining-black', LINING, 0.75, 0.05),
    floorPaint = paint('cabin-floor-paint', '#33382f', 0.85),
    fabric = paint('seat-olive-fabric', '#474d39', 0.97),
    edge = paint('seat-olive-edge', '#3a4030', 0.97),
    webbing = paint('harness-webbing', '#7d7a5e', 0.9);
  parent.userData.cabinLining = { frame: LINING, ceiling: LINING, wall: LINING, floor: LINING };
  // The airframe builds the inner skin with its window reveals, and the transmission's cover under
  // the roof, before the cabin.
  for (const name of ['cabin-interior', 'cabin-interior-transmission-cover'])
    parent.getObjectByName(name).material = lining;
  const bindings = [];

  // Rolled frames round the side windows and a padded cover down the windshield's center post:
  // over the smooth lining they give the posts their thickness.
  let d = detailKit(cabin, 'cabin-frames');
  for (const loop of windows)
    for (const side of [-1, 1])
      surface(
        d,
        [
          [-0.35, 0],
          [-0.3, 0.021],
          [0.75, 0.023],
          [1, 0.012],
        ].map(([out, deep]) => {
          const rail = shrunk(loop, -out);
          return loop.map(([sta, wl], i) => {
            // It thins to the lining's own depth beside the crew's heads, where the shell comes
            // closest: a helmet needs the room.
            const k = 1 - smoothstep(44, 50, wl);
            return onSkin(
              sta + (rail[i][0] - sta) * (out < 0 ? k : 1),
              wl + (rail[i][1] - wl) * (out < 0 ? k : 1),
              side,
              -Math.min(deep, 0.0155 + (deep - 0.0155) * k),
            );
          });
        }),
        dark,
        { toward: middle, closed: true, crease: 50 },
      );
  postTrim(
    d,
    [30.4, 33.8, 37.3, 40.8, 44.3, 47.8, 51.5, 55.5, 62, 70, 79, 89].map((sta) =>
      P(sta, api.crown(sta)),
    ),
    middle,
    dark,
    { width: 0.052, depth: 0.03 },
  );
  d.finish();

  // The binnacle leans back a little on its console. Its children are in panel-local metres.
  const panel = group(cabin, 'instrument-cluster', P(...layout.panelStation));
  panel.rotation.x = layout.panelTilt;
  const ins = instrumentGeometry(panel, 'OH6', { style: 'military' }),
    { derived } = ins;
  binnacle();
  dials();
  radioConsole();
  seats();
  controls();
  doors();
  bulkhead('aft-bulkhead', 121.5, lining);
  deck('floor', 14, 43.5, 122, floorPaint);

  finishCockpit(cabin, (part) => {
    const { material } = part;
    if (material === face) return 'panel';
    if (material === fabric || material === edge) return 'canvas';
    if (material === webbing) return 'webbing';
    if (material === floorPaint) return 'paint';
  });
  return {
    nodes: [layout.root],
    bindings: [...ins.bindings, ...bindings],
    derived,
    // Fuel is read from the world; the rest is the renderer's built-in telemetry.
    sources: {
      'OH6.fuelKg': { component: 'aircraftState', path: ['fuel'] },
      'OH6.fuelCapacity': { component: 'aircraft', path: ['spec', 'fuel', 'capacity'] },
    },
  };

  /** The case, its hood and what is not a dial on its face. The hood stands 18 cm aft over the top
   * row and dies away down the cheeks, as on the photographed 500M; from either seat the near cheek
   * hides no dial. */
  function binnacle() {
    d = detailKit(panel, 'instrument-panel');
    const top = filleted(
      [
        [0.258, -0.152],
        [0.274, -0.02],
        [0.268, 0.168],
        [0, 0.176],
        [-0.268, 0.168],
        [-0.274, -0.02],
        [-0.258, -0.152],
      ],
      0.07,
      3,
    );
    instrumentCase(d, {
      outline: [[0.258, -0.152], ...top.slice(4, -4), [-0.258, -0.152]],
      z: 0,
      deep: 0.17,
      back: 0.84,
      thickness: 0.011,
      face,
      hood: dark,
      over: (_x, y) => 0.012 + 0.165 * smoothstep(-0.13, 0.15, y),
    });
    for (const side of [-1, 1]) {
      for (const [x, y] of [
        [0.256, 0.13],
        [0.262, 0],
        [0.248, -0.138],
        [0.09, -0.142],
      ])
        d.add(new T.CircleGeometry(0.004, 8).rotateY(Math.PI), silver, [side * x, y, -0.0012]);
    }
    d.finish();
    switchPanel(panel, 'OH6-cautions', {
      at: [0.194, 0.092, -0.001],
      size: [0.112, 0.066],
      rows: [
        ['A !ENG OUT', 'A XMSN OIL'],
        ['A FUEL LOW', 'A GEN'],
        ['A ENG CHIP', 'A XMSN CHIP'],
      ],
      colour: '#24282a',
      depth: 0.004,
    });
    avionicsUnit(panel, 'OH6-fm-radio', 'tuner', {
      at: [0.194, 0.019, -0.001],
      size: [0.118, 0.062],
      lines: ['FM  34.50'],
    });
    placard(panel, 'OH6-limits', [0.194, -0.042, -0.0012], 0.112, 0.036, {
      face: '#24282a',
      ink: '#24282a',
      lines: [
        ['ROTOR 400 - 514 RPM', 5, -8, '#dfe0d8'],
        ['MAX 130 KNOTS', 5, 1, '#dfe0d8'],
        ['NO SMOKING', 5, 10, '#dfe0d8'],
      ],
      detail: 0.8,
    });
  }

  /** Flight instruments before the pilot on the right, engine beside them, small dials below. */
  function dials() {
    const signals = heliSignals('OH6', derived),
      gauge = heliDials(ins, signals),
      at = (x, y) => [x, y, -0.003],
      [big, small] = [0.04, 0.03];
    Object.assign(derived, {
      'OH6.fuelOnBoard': { op: 'coalesce', args: ['OH6.fuelKg', 'OH6.fuelCapacity'] },
      'OH6.fuelPounds': { op: 'multiply', args: ['OH6.fuelOnBoard', 0.0220462] },
    });
    ins.altimeter('altimeter', at(-0.21, 0.085), big, signals.feet);
    ins.attitude('attitude', at(-0.118, 0.085), big);
    gauge.airspeed('airspeed', at(-0.026, 0.085), big);
    ins.dial(
      'torque',
      at(0.066, 0.085),
      big,
      'power',
      evenly(0, 100),
      [0, 20, 40, 60, 80, 100],
      'TORQUE PSI',
      {
        minorStep: 5,
        bands: [
          [0, 64, '#3d9552'],
          [64, 80, '#d8bb37'],
        ],
        marks: [[80, '#d74437']],
        reads: [
          [0, 0],
          [0.08, 11],
          [1, 74],
        ],
        responseSeconds: 0.4,
      },
    );
    gauge.climb('climb', at(-0.21, -0.01), big);
    ins.directional('heading', at(-0.118, -0.01), big, signals.trueHeading);
    gauge.dualTach('tachometer', at(-0.026, -0.01), big);
    gauge.temperature('turbine-temperature', at(0.066, -0.01), big);
    ins.turnAndSlip('turn', at(-0.21, -0.101), small, {
      turn: signals.rightYawRate,
      slip: 'sideslip',
      coordinator: false,
    });
    ins.dial(
      'fuel',
      at(-0.139, -0.101),
      small,
      'OH6.fuelPounds',
      evenly(0, 4),
      [0, 1, 2, 3, 4],
      'FUEL LB X100',
      { minorStep: 0.5, marks: [[0.35, '#d74437']], responseSeconds: 1 },
    );
    gauge.oil('oil', at(-0.068, -0.101), small);
    gauge.gasProducer('gas-producer', at(0.003, -0.101), small);
    ins.clock('clock', at(0.074, -0.101), small);
  }

  /** The console under the binnacle: radios, switches and breakers on its steep face, then a low
   * deck between the seats with the cyclics' boots and the fuel shutoff. */
  function radioConsole() {
    d = detailKit(cabin, 'pedestal-body');
    const deckTop = 14 * IN + 0.03,
      toe = [1.085, 0.592],
      head = [1.222, 0.838];
    consoleBlock(d, {
      profile: [
        [0.5, deckTop - 0.008],
        [0.5, 0.515],
        [1.03, 0.557],
        toe,
        head,
        [1.34, 0.838],
        [1.41, deckTop - 0.008],
      ],
      width: 0.262,
      bevel: 0.007,
      material: face,
    });
    // Lightening holes through the flanks, and cables from the binnacle down its left side.
    for (const side of [-1, 1])
      for (const [z, y, r] of [
        [1.27, 0.7, 0.034],
        [1.22, 0.54, 0.028],
      ])
        d.add(new T.CircleGeometry(r, 16).rotateY((side * Math.PI) / 2).scale(1, 1.25, 1), rubber, [
          side * 0.1316,
          y,
          z,
        ]);
    d.add(
      tube(
        [
          [0.225, 0.9, 1.33],
          [0.236, 0.8, 1.31],
          [0.2, 0.7, 1.29],
          [0.15, 0.62, 1.29],
          [0.125, 0.58, 1.3],
        ],
        0.007,
        6,
      ),
      rubber,
    );
    d.finish();
    const slope = group(cabin, 'OH6-console-face', [
      0,
      (toe[1] + head[1]) / 2,
      (toe[0] + head[0]) / 2,
    ]);
    slope.rotation.x = Math.atan2(head[0] - toe[0], head[1] - toe[1]);
    const printed = { colour: '#24282a', detail: 0.5, depth: 0.006 };
    avionicsUnit(slope, 'OH6-intercom', 'audio', { at: [0, 0.112, -0.001] });
    avionicsUnit(slope, 'OH6-vhf-radio', 'tuner', {
      at: [0, 0.054, -0.001],
      size: [0.146, 0.07],
      lines: ['VHF 122.90'],
    });
    switchPanel(slope, 'OH6-switches', {
      at: [0, -0.014, -0.001],
      size: [0.226, 0.054],
      rows: [['T BATTERY', 'T GEN', 'T INVERTER', 'G START PUMP', 'T ANTI-COLL', 'T PITOT HT']],
      ...printed,
    });
    switchPanel(slope, 'OH6-breakers', {
      at: [0, -0.083, -0.001],
      size: [0.226, 0.074],
      rows: [
        ['C ENG', 'C INST', 'C FUEL', 'C ICS', 'C FM', 'C VHF'],
        ['C LDG', 'C POS', 'C PANEL', 'C HEAT', 'C TRIM', 'C XPDR'],
      ],
      ...printed,
    });
    // The fuel shutoff valve control (TM 55-1520-214-23: the electrical control console carries
    // it): a red T-handle, pushed in to open and pulled up to shut the engine down. It is the
    // engine master.
    const valveMount = group(cabin, 'fuel-valve-mount', [0, 0.5375, 0.775]);
    valveMount.rotation.x = Math.PI / 2 - Math.atan2(0.042, 0.53);
    const valve = group(valveMount, 'fuel-valve');
    valve.userData.aircraftControl = {
      action: 'engine',
      motion: { property: 'position', axis: 'z', scale: 0.04, offset: -0.04 },
    };
    const kit = detailKit(valve, 'fuel-valve-handle');
    pushPullGeometry(kit, { kind: 'tee', reach: 0.022, palette: { grip: red } });
    kit.finish();
    placard(valveMount, 'OH6-fuel-valve-placard', [0, -0.046, -0.0014], 0.09, 0.022, {
      face: '#24282a',
      ink: '#24282a',
      lines: [
        ['FUEL SHUTOFF', 6, -3.5, '#dfe0d8'],
        ['PULL OFF', 5, 4.5, '#d8ae42'],
      ],
    });
    whiskyCompass(cabin, 'OH6', ins, {
      at: [0, 1.395, 1.2],
      size: 0.026,
      mount: [0, 59.4 * IN - 0.028, (100 - 51) * IN],
      source: 'OH6.trueHeading',
    });
  }

  /** Two crew seats on their box structure, and the folding troop bench on the station 124 frame. */
  function seats() {
    const hide = { cushion: fabric, trim: edge, shell: face, strap: webbing },
      deckTop = 14 * IN + 0.03;
    d = detailKit(cabin, 'cabin-seats');
    for (const side of [-1, 1]) {
      crewSeat(d, 'bench', {
        at: [side * 0.38, 0.625, 0.53],
        floor: 0.625 - deckTop,
        width: 0.41,
        depth: 0.42,
        back: 0.6,
        recline: 0.27,
        rake: 0.07,
        headrest: false,
        palette: hide,
      });
      d.box([0.4, 0.13, 0.42], [side * 0.38, deckTop + 0.063, 0.69], floorPaint);
    }
    crewSeat(d, 'bench', {
      at: [0, 0.68, -0.4],
      floor: 0.68 - deckTop,
      places: 2,
      width: 0.46,
      depth: 0.4,
      back: 0.5,
      recline: 0.12,
      headrest: false,
      palette: hide,
    });
    d.box([0.98, 0.19, 0.36], [0, deckTop + 0.093, -0.27], floorPaint);
    d.finish();
  }

  /** Cyclics, collectives and pedals for both seats. */
  function controls() {
    d = detailKit(cabin, 'collective-mounts');
    for (const side of [-1, 1]) {
      const x = side * 0.38,
        // Clear of the left wall, and of the console on the right.
        hinge = [x + (side < 0 ? 0.235 : 0.218), 24 * IN, (100 - 84) * IN];
      crewControl(
        cabin,
        bindings,
        'cyclic',
        `OH6-cyclic-${side}`,
        [side * 0.085, 22 * IN, (100 - 62) * IN],
        (kit) => cyclicGeometry(kit, side),
      );
      crewControl(cabin, bindings, 'collective', `OH6-collective-${side}`, hinge, (kit) =>
        collectiveGeometry(posed(kit, [0, 0, 0], [Math.atan2(0.42, 0.15), 0, 0])),
      );
      collectiveMount(d, hinge, 14 * IN + 0.03, silver, 0.056);
      // Green-painted paddle pedals on posts from the floor, as in the cockpit photographs.
      footPedals(
        cabin,
        bindings,
        (k) => `OH6-pedal-${side}-${k}`,
        [x, 21 * IN, (100 - 47) * IN],
        0.092,
        { drop: 0.095, palette: { steel: green } },
      );
    }
    d.finish();
  }

  /** What is fixed to the doors and side walls, and the extinguisher by the console. */
  function doors() {
    d = detailKit(cabin, 'cockpit-side-trim');
    const flank = (z, y) => wall(100 - z / IN, y / IN);
    for (const side of [-1, 1]) {
      doorFittings(d, {
        side,
        wall: flank,
        inset: 0.014,
        pull: [
          [26 * IN, 30 * IN],
          [20.5 * IN, 30 * IN],
        ],
        latch: [17.5 * IN, 27.5 * IN, -0.07],
        metal: silver,
        dark,
        handle: yellow,
      });
      // Bonded flat on the wall, which curves in under it.
      const [z, y, w] = [17.4 * IN, 32.5 * IN, flank(17.4 * IN, 32.5 * IN)],
        inward = new T.Vector3(
          -side,
          (flank(z, y + 0.02) - flank(z, y - 0.02)) / 0.04,
          (flank(z + 0.03, y) - flank(z - 0.03, y)) / 0.06,
        ).normalize(),
        across = new T.Vector3(0, 1, 0).cross(inward).negate().normalize(),
        turn = new T.Euler().setFromRotationMatrix(
          new T.Matrix4().makeBasis(
            across,
            inward.clone().negate().cross(across),
            inward.clone().negate(),
          ),
        );
      placard(
        cabin,
        `OH6-door-placard-${side}`,
        new T.Vector3(side * w, y, z).addScaledVector(inward, 0.0185).toArray(),
        0.064,
        0.034,
        {
          face: LINING,
          ink: LINING,
          lines: [
            ['OPEN', 11, -8, '#d8ae42'],
            ['CLOSE', 11, 8, '#d8ae42'],
          ],
          rotation: turn.toArray().slice(0, 3),
        },
      );
    }
    const deckTop = 14 * IN + 0.03;
    d.add(
      lathe(
        [
          [0, 0],
          [0.031, 0],
          [0.034, 0.006],
          [0.034, 0.185],
          [0.028, 0.206],
          [0.013, 0.218],
          [0, 0.218],
        ],
        16,
      ).translate(0.168, deckTop, 1.0),
      red,
    );
    d.add(
      place(roundedBox([0.026, 0.036, 0.07], 0.006, 1, 2), [0.168, deckTop + 0.236, 0.99]),
      dark,
    );
    d.box([0.076, 0.018, 0.074], [0.166, deckTop + 0.12, 1.0], dark);
    d.finish();
  }

  /** The J-shaped cyclic: out of the console, sweeping up and outward to the pilot's lap. */
  function cyclicGeometry(kit, side) {
    kit.add(
      lathe(
        [
          [0, -0.012],
          [0.045, -0.012],
          [0.043, 0.002],
          [0.032, 0.014],
          [0.018, 0.024],
          [0.013, 0.03],
          [0, 0.03],
        ],
        14,
        30,
      ),
      rubber,
    );
    const curve = new T.CatmullRomCurve3(
      [
        [0, 0, 0],
        [side * 0.03, 0.1, -0.01],
        [side * 0.14, 0.2, -0.035],
        [side * 0.25, 0.26, -0.06],
        [side * 0.295, 0.33, -0.075],
      ].map((p) => new T.Vector3(...p)),
    );
    kit.add(new T.TubeGeometry(curve, 14, 0.0125, 8, false), dark);
    // The molded grip: trim and radio switches on its cocked head, trigger in front.
    stickGeometry(posed(kit, [side * 0.295, 0.33, -0.075]), {
      style: 'cyclic',
      height: 0.012,
      boot: false,
      shaft: 0.0125,
    });
  }

  /** The collective along +Y from its hinge: tube, ribbed twist-grip throttle behind its light
   * collar and the switch box on the end (starter trigger, idle release, landing light). */
  function collectiveGeometry(kit) {
    const parts = [
      [dark, place(roundedBox([0.04, 0.045, 0.05], 0.008), [0, 0.006, 0])],
      [dark, bar([0, 0.02, 0], [0, 0.4, 0], 0.0135, 12)],
      [
        silver,
        lathe(
          [
            [0.0135, 0],
            [0.018, 0.004],
            [0.018, 0.01],
            [0.015, 0.013],
          ],
          12,
        ).translate(0, 0.39, 0),
      ],
      [
        rubber,
        loftUp(
          [
            [0.403, 0.017],
            [0.413, 0.0205],
            [0.488, 0.0205],
            [0.5, 0.018],
          ].map(([y, r]) => ({ y, points: contour(0, 0, r, r, 12, 2) })),
        ),
      ],
      [dark, place(roundedBox([0.046, 0.04, 0.05], 0.008), [0, 0.52, -0.004], [-0.2, 0, 0])],
      [
        red,
        place(
          new T.CylinderGeometry(0.0055, 0.0055, 0.006, 12),
          [0.01, 0.535, -0.03],
          [Math.PI / 2 - 0.2, 0, 0],
        ),
      ],
      [silver, bar([-0.01, 0.53, -0.026], [-0.01, 0.537, -0.042], 0.0022, 8)],
      [rubber, place(roundedBox([0.012, 0.016, 0.01], 0.003), [0, 0.508, 0.028], [-0.2, 0, 0])],
    ];
    for (const y of [0.43, 0.455, 0.48])
      parts.push([
        dark,
        place(new T.TorusGeometry(0.0207, 0.0012, 3, 12), [0, y, 0], [Math.PI / 2, 0, 0]),
      ]);
    for (const [material, geometry] of parts) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry;
      g.deleteAttribute('uv');
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      kit.add(g, material);
    }
  }

  /** A flat deck following the shell at one waterline. */
  function deck(name, wl, from, to, material) {
    const count = 14,
      stations = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count),
      shape = new T.Shape();
    const left = stations.map((sta) => [wall(sta, wl) - 0.015, (100 - sta) * IN]),
      right = stations.map((sta) => [-(wall(sta, wl) - 0.015), (100 - sta) * IN]).reverse(),
      outline = [...left, ...right];
    shape.moveTo(...outline[0]);
    for (const [x, z] of outline.slice(1)) shape.lineTo(x, z);
    shape.closePath();
    const geometry = new T.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, steps: 1 });
    geometry.rotateX(Math.PI / 2);
    return mesh(cabin, name, geometry, material, [0, wl * IN + 0.03, 0]);
  }
  /** A flat bulkhead closing the shell at one station. */
  function bulkhead(name, sta, material) {
    const shape = new T.Shape(),
      top = 60,
      low = 4;
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const wl = low + ((top - low) * i) / steps,
        x = wall(sta, wl) - 0.012;
      if (i) shape.lineTo(x, wl * IN);
      else shape.moveTo(x, wl * IN);
    }
    for (let i = steps; i >= 0; i--) {
      const wl = low + ((top - low) * i) / steps;
      shape.lineTo(-(wall(sta, wl) - 0.012), wl * IN);
    }
    shape.closePath();
    return mesh(cabin, name, new T.ShapeGeometry(shape), material, [0, 0, (100 - sta) * IN]);
  }
}
