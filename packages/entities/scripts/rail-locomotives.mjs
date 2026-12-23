/**
 * Locomotives: GE ES44AC (six-axle wide-cab road freight), EMD GP38-2 (four-axle road switcher)
 * and MPI MP36PH-3C (cab-forward commuter cowl unit). A shared kit builds the frame, pilots,
 * corner steps, walkway railings, hoods, a cab shell with real window openings, lights and the
 * cab interior (desktop or AAR control stand). Front +Z, +X the left side (the engineer sits on
 * the right, at -X), y = 0 top of rail, z = 0 midway between the truck centres.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import {
  coupler,
  endText,
  grab,
  group,
  locoTruck,
  Mesher,
  railMaterials,
  roundedRect,
  sideText,
} from './rail-geometry.mjs';
import { detailKit } from './vehicle-detail.mjs';
import { panelTools } from './vehicle-interiors.mjs';

// --- Kit -----------------------------------------------------------------------------------------

/** Cross-section with rounded upper corners, for hoods and carbodies. */
function roundedSection(hw, bottom, top, r = 0.16, steps = 3) {
  const pts = [
    [-hw, bottom],
    [hw, bottom],
  ];
  for (let i = 0; i <= steps; i++) {
    const a = ((i / steps) * Math.PI) / 2;
    pts.push([hw - r + r * Math.cos(a), top - r + r * Math.sin(a)]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + ((i / steps) * Math.PI) / 2;
    pts.push([-hw + r + r * Math.cos(a), top - r + r * Math.sin(a)]);
  }
  return pts;
}

function hood(m, material, { hw, bottom, top, z0, z1, r = 0.16 }) {
  m.slab(material, roundedSection(hw, bottom, top, r), z1 - z0, 'xy', [0, 0, z0]);
}

/** Door shut lines and latches on both hood sides between z0 and z1. */
function doorSeams(m, M, { hw, y0, y1, z0, z1, pitch = 0.95 }) {
  for (const s of [1, -1]) {
    const x = s * (hw + 0.003);
    const n = Math.max(1, Math.round((z1 - z0) / pitch));
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      m.box(M.dark, [0.006, y1 - y0, 0.016], [x, (y0 + y1) / 2, z]);
      if (i < n) {
        const zc = z + (z1 - z0) / n / 2;
        m.box(M.steel, [0.02, 0.1, 0.03], [s * (hw + 0.01), (y0 + y1) / 2, zc + 0.22]);
      }
    }
    for (const y of [y0, y1]) m.box(M.dark, [0.006, 0.016, z1 - z0], [x, y, (z0 + z1) / 2]);
  }
}

/** Louvred grille on a side face (x plane), its slats level or, with `upright`, standing. */
export function grille(m, M, { x, y0, y1, z0, z1, side = 1, pitch = 0.07, upright = false }) {
  m.box(M.dark, [0.012, y1 - y0, z1 - z0], [x + side * 0.004, (y0 + y1) / 2, (z0 + z1) / 2]);
  if (upright)
    for (let z = z0 + pitch / 2; z < z1; z += pitch)
      m.box(M.frame, [0.03, y1 - y0 - 0.02, 0.022], [x + side * 0.014, (y0 + y1) / 2, z]);
  else
    for (let y = y0 + pitch / 2; y < y1; y += pitch)
      m.box(M.frame, [0.02, 0.014, z1 - z0 - 0.02], [x + side * 0.012, y, (z0 + z1) / 2]);
  for (const z of [z0, z1])
    m.box(M.frame, [0.03, y1 - y0 + 0.03, 0.03], [x + side * 0.012, (y0 + y1) / 2, z]);
}

export function roofGrille(m, M, { x0, x1, y, z0, z1, pitch = 0.08 }) {
  m.box(M.dark, [x1 - x0, 0.012, z1 - z0], [(x0 + x1) / 2, y + 0.004, (z0 + z1) / 2]);
  for (let z = z0 + pitch / 2; z < z1; z += pitch)
    m.box(M.frame, [x1 - x0 - 0.02, 0.014, 0.014], [(x0 + x1) / 2, y + 0.012, z]);
}

/** Radiator or blower fan set into a roof: shroud ring, dark well, guard bars, hub. */
function fan(m, M, { x = 0, y, z, r, tall = 0 }) {
  // A shroud `tall` metres high under the guard; the well floor sits just below its rim.
  m.cyl(M.frame, r + 0.04, r + 0.04, 0.08 + tall, [x, y + 0.03 + tall / 2, z], 'y', 20, true);
  y += tall;
  m.cyl(M.dark, r + 0.035, r + 0.035, 0.02, [x, y + 0.03, z], 'y', 20);
  for (let i = -3; i <= 3; i++)
    m.box(
      M.frame,
      [0.016, 0.016, 2 * r * Math.sqrt(1 - Math.pow(i / 3.6, 2))],
      [x + (i * r) / 3.6, y + 0.06, z],
    );
  m.cyl(M.frame, 0.1, 0.1, 0.05, [x, y + 0.05, z], 'y', 10);
}

export function headlight(m, M, { x, y, z, dir, r = 0.1 }) {
  m.cyl(M.frame, r + 0.025, r + 0.025, 0.1, [x, y, z + dir * 0.03], 'z', 14);
  m.cyl(M.lamp, r, r, 0.02, [x, y, z + dir * 0.085], 'z', 14);
}

export function numberBoard(m, M, { text, x, y, z, dir, w = 0.46, h = 0.2 }) {
  m.box(M.frame, [w + 0.04, h + 0.04, 0.05], [x, y, z + dir * 0.02]);
  m.box(M.board, [w, h, 0.02], [x, y, z + dir * 0.04]);
  endText(m, M.ink, text, dir, x, y, z + dir * 0.052, h * 0.62);
}

/** Stanchions with a top rail and, by default, a knee rail through `posts` ([x, z] pairs). */
function railing(m, M, posts, deckY, { height = 1.0, knee = true } = {}) {
  for (const [x, z] of posts) m.rod(M.safety, [x, deckY, z], [x, deckY + height, z], 0.02, 6);
  m.path(
    M.safety,
    posts.map(([x, z]) => [x, deckY + height, z]),
    0.02,
    6,
  );
  if (!knee) return;
  m.path(
    M.safety,
    posts.map(([x, z]) => [x, deckY + height * 0.52, z]),
    0.016,
    6,
  );
}

/** Corner step well: stringers, three treads, grab irons rising to the walkway railing. */
function cornerSteps(m, M, { x, z, deckY, bottom = 0.42, width = 0.52 }) {
  const s = Math.sign(x);
  for (const dz of [-width / 2 - 0.02, width / 2 + 0.02])
    m.span(
      M.frame,
      [x - s * 0.34, bottom - 0.08, z + dz - 0.015],
      [x, deckY - 0.04, z + dz + 0.015],
    );
  for (let i = 0; i < 3; i++) {
    const y = bottom + (i * (deckY - bottom)) / 3;
    m.span(
      M.steel,
      [x - s * (0.3 - i * 0.02), y - 0.025, z - width / 2],
      [x, y + 0.025, z + width / 2],
    );
    m.box(M.safety, [0.02, 0.02, width], [x + s * 0.005, y + 0.03, z]);
  }
  for (const dz of [-width / 2 - 0.05, width / 2 + 0.05])
    m.path(
      M.safety,
      [
        [x + s * 0.04, bottom + 0.3, z + dz],
        [x + s * 0.04, deckY + 0.2, z + dz],
        [x - s * 0.02, deckY + 1.0, z + dz],
      ],
      0.018,
      6,
    );
}

/** Pilot (end plate with coupler pocket and snowplow), MU receptacles, hoses, ditch lights. */
function pilot(m, M, { dir, zEnd, deckY, hw, ditch = true, plow = true, sill = true }) {
  const z0 = dir > 0 ? zEnd - 0.08 : -zEnd;
  // Body-coloured end sill with a safety stripe over the darker pilot plate.
  const plateTop = sill ? deckY - 0.3 : deckY;
  if (sill) {
    m.span(
      M.body,
      [-hw + 0.04, plateTop, z0 - (dir > 0 ? 0 : 0.01)],
      [hw - 0.04, deckY, z0 + 0.09],
    );
    m.span(
      M.stripe,
      [-hw + 0.04, plateTop + 0.1, dir * (zEnd + 0.012) - 0.003],
      [hw - 0.04, plateTop + 0.2, dir * (zEnd + 0.012) + 0.003],
    );
  }
  m.slab(
    M.frame,
    [
      [-hw + 0.06, 0.3],
      [hw - 0.06, 0.3],
      [hw - 0.06, plateTop],
      [-hw + 0.06, plateTop],
    ],
    0.08,
    'xy',
    [0, 0, z0],
    [
      [
        [-0.32, 0.6],
        [0.32, 0.6],
        [0.32, 1.12],
        [-0.32, 1.12],
      ],
    ],
  );
  const z = dir * zEnd;
  m.span(M.dark, [-0.3, 0.62, z - dir * 0.6], [0.3, 1.1, z - dir * 0.08]);
  if (plow)
    for (const s of [1, -1])
      m.face(
        M.frame,
        [
          [s * (hw - 0.06), 0.14, z - dir * 0.02],
          [0, 0.14, z + dir * 0.26],
          [0, 0.52, z + dir * 0.14],
          [s * (hw - 0.06), 0.52, z - dir * 0.04],
        ],
        [s * 0.3, 0.2, dir],
      );
  for (const s of [1, -1]) {
    m.box(M.frame, [0.22, 0.16, 0.1], [s * 0.62, deckY - 0.2, z + dir * 0.05]);
    for (const xh of [0.42, 0.78])
      m.path(
        M.dark,
        [
          [s * xh, deckY - 0.32, z + dir * 0.04],
          [s * xh, deckY - 0.62, z + dir * 0.12],
          [s * (xh - 0.06), 0.62, z + dir * 0.14],
        ],
        0.022,
        6,
      );
    if (ditch) {
      m.box(M.frame, [0.2, 0.22, 0.14], [s * (hw - 0.3), deckY + 0.13, z - dir * 0.08]);
      m.cyl(M.lamp, 0.07, 0.07, 0.02, [s * (hw - 0.3), deckY + 0.14, z - dir * 0.0], 'z', 12);
    }
  }
}

/**
 * Frame: side sills (striped), walkway plate, centre sills and the couplers. The sills and plate
 * stop at `zSide` where the body's nose narrows ahead of it.
 */
function frame(m, M, { hw, deckY, sillBottom, zEnd, face, stripe = true, zSide = zEnd }) {
  for (const s of [1, -1]) {
    m.span(M.body, [s * (hw - 0.14), sillBottom, -zEnd], [s * hw, deckY - 0.05, zSide]);
    if (stripe)
      m.span(
        M.stripe,
        [s * hw - s * 0.002, (sillBottom + deckY) / 2 - 0.09, -zEnd],
        [s * (hw + 0.004), (sillBottom + deckY) / 2 + 0.09, zSide],
      );
  }
  m.span(M.frame, [-hw, deckY - 0.05, -zEnd], [hw, deckY, zSide]);
  for (const s of [1, -1])
    m.span(M.frame, [s * 0.32, 1.07, -zEnd + 0.4], [s * 0.6, deckY - 0.05, zEnd - 0.4]);
  for (const dir of [1, -1])
    coupler(m, M, dir, face, zEnd, { halfWidth: hw - 0.05, sillY: deckY - 0.2 });
}

function fuelTank(m, M, { hw, y0, y1, z0, z1, r = 0.2 }) {
  m.slab(
    M.frame,
    [
      [-hw, y1],
      [-hw, y0 + r],
      [-hw + r * 0.3, y0 + r * 0.3],
      [-hw + r, y0],
      [hw - r, y0],
      [hw - r * 0.3, y0 + r * 0.3],
      [hw, y0 + r],
      [hw, y1],
    ],
    z1 - z0,
    'xy',
    [0, 0, z0],
  );
  for (const s of [1, -1]) {
    for (const z of [z0 + 0.6, z1 - 0.6])
      m.cyl(M.steel, 0.07, 0.07, 0.06, [s * (hw + 0.02), y1 - 0.18, z], 'x', 10);
    m.cyl(M.lettering, 0.06, 0.06, 0.02, [s * (hw + 0.01), (y0 + y1) / 2, (z0 + z1) / 2], 'x', 10);
    for (const z of [z0 + 1.5, (z0 + z1) / 2, z1 - 1.5])
      m.box(M.dark, [0.008, y1 - y0 - 0.1, 0.02], [s * (hw + 0.003), (y0 + y1) / 2, z]);
  }
}

/** Horn cluster (five bells on a manifold), bell, antennas. */
export function roofGear(m, M, { x = 0, y, z }) {
  m.box(M.frame, [0.32, 0.08, 0.14], [x, y + 0.06, z]);
  for (let i = 0; i < 5; i++) {
    const dir = i % 2 ? 1 : -1,
      len = 0.18 + i * 0.03;
    m.cyl(
      M.steel,
      0.03,
      0.065,
      len,
      [x - 0.12 + i * 0.06, y + 0.12, z + dir * (len / 2 + 0.05)],
      'z',
      8,
    );
  }
}

const rect = (a0, a1, b0, b1) => [
  [a0, b0],
  [a1, b0],
  [a1, b1],
  [a0, b1],
];

/** Cab end section: upright sides, shoulders sloping in above the eaves to a nearly flat roof. */
function cabSection({ hw, bottom, eave, shoulder, crown }, inset = 0) {
  return [
    [-hw + inset, bottom],
    [hw - inset, bottom],
    [hw - inset, eave - inset * 0.4],
    [shoulder - inset * 0.4, crown - 0.05 - inset],
    [0, crown - inset],
    [-shoulder + inset * 0.4, crown - 0.05 - inset],
    [-hw + inset, eave - inset * 0.4],
  ];
}

/** Shear that leans a cab front back by `rake` metres per metre above height `from`. */
const raked = (rake, from) =>
  new T.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, -rake, 1, rake * from, 0, 0, 0, 1);

/**
 * Cab shell: front and rear walls and both sides as slabs with real window holes, glazing and
 * rubber gaskets, under a shouldered roof. Window rectangles: front [x0, x1, y0, y1], side
 * [z0, z1, y0, y1] (mirrored on both sides). `rake` leans the front wall back above `rakeFrom`.
 */
function cabShell(m, M, cab) {
  const { hw, z0, z1, bottom, eave, front = [], side = [], wall = 0.06, visor = 0.06 } = cab;
  const { rake = 0, rakeFrom = eave } = cab;
  const lean = rake ? raked(rake, rakeFrom) : undefined;
  const section = cabSection(cab);
  m.slab(
    M.body,
    section,
    wall,
    'xy',
    [0, 0, z1 - wall],
    front.map((w) => rect(...w)),
    lean,
  );
  m.slab(M.body, section, wall, 'xy', [0, 0, z0]);
  for (const s of [1, -1])
    m.slab(
      M.body,
      [
        [z0, bottom],
        [z1, bottom],
        ...(rake ? [[z1, rakeFrom]] : []),
        [z1 - rake * (eave - rakeFrom), eave],
        [z0, eave],
      ],
      wall,
      'zy',
      [s > 0 ? hw : -hw + wall, 0, 0],
      side.map((w) => rect(...w)),
    );
  // Roof sheet following the shoulders, with a drip edge along the eaves.
  const sheet = cabSection({ ...cab, hw: hw + 0.03, eave: eave - 0.03 }, -0.015).slice(2);
  m.slab(
    M.body,
    [
      ...sheet,
      ...sheet
        .slice()
        .reverse()
        .map(([x, y]) => [x * 0.975, y - 0.045]),
    ],
    z1 - rake * (cab.crown - rakeFrom) - z0 + visor + 0.03,
    'xy',
    [0, 0, z0 - 0.03],
  );
  const gasket = 0.03;
  const box = (size, at, material) =>
    m.geo(new T.BoxGeometry(...size).translate(...at), material, lean);
  for (const [x0, x1, y0, y1] of front) {
    box([x1 - x0, y1 - y0, 0.012], [(x0 + x1) / 2, (y0 + y1) / 2, z1 - wall / 2], M.glass);
    for (const y of [y0, y1])
      box([x1 - x0 + gasket, gasket, 0.02], [(x0 + x1) / 2, y, z1 + 0.004], M.dark);
    for (const x of [x0, x1]) box([gasket, y1 - y0, 0.02], [x, (y0 + y1) / 2, z1 + 0.004], M.dark);
  }
  for (const s of [1, -1])
    for (const [za, zb, y0, y1] of side) {
      const x = s * (hw - wall / 2);
      m.box(M.glass, [0.012, y1 - y0, zb - za], [x, (y0 + y1) / 2, (za + zb) / 2]);
      for (const y of [y0, y1])
        m.box(M.dark, [0.02, gasket, zb - za + gasket], [s * (hw + 0.004), y, (za + zb) / 2]);
      for (const z of [za, zb])
        m.box(M.dark, [0.02, y1 - y0, gasket], [s * (hw + 0.004), (y0 + y1) / 2, z]);
    }
}

/** Cab side awnings over the windows and the engineer's mirrors at their front edge. */
function cabSideFittings(m, M, { hw, eave, z0, z1, mirrorY }) {
  for (const s of [1, -1]) {
    m.box(
      M.body,
      [0.22, 0.018, z1 - z0],
      [s * (hw + 0.1), eave - 0.08, (z0 + z1) / 2],
      [0, 0, -s * 0.38],
    );
    m.box(M.frame, [0.16, 0.34, 0.03], [s * (hw + 0.12), mirrorY, z1 + 0.05]);
    m.box(M.frame, [0.08, 0.03, 0.03], [s * (hw + 0.03), mirrorY, z1 + 0.05]);
  }
}

/** Wipers parked along the bottom of each windscreen pane (outside). */
export function wipers(m, M, panes, z, dir = 1, tilt = 0) {
  for (const [x0, x1, y0] of panes) {
    const pivot = [(x0 + x1) / 2 + (x1 > 0 ? 0.25 : -0.25), y0 + 0.05, z + dir * 0.025];
    m.rod(
      M.dark,
      pivot,
      [x0 + (x1 > 0 ? 0.08 : 0.4), y0 + 0.08, z + dir * (0.03 + tilt)],
      0.012,
      4,
    );
    m.cyl(M.frame, 0.025, 0.025, 0.04, pivot, 'z', 8);
  }
}

// --- Cab interiors -------------------------------------------------------------------------------

const cabMaterial = (name, color, roughness = 0.75, metalness = 0) =>
  new T.MeshStandardMaterial({ name, color, roughness, metalness, flatShading: true });

/** A detail kit drawing into its own placed frame, in the materials and batches of `d`. */
function placed(d, at, turn = [0, 0, 0], to = d.root) {
  const g = new T.Group();
  g.position.fromArray(at);
  g.rotation.set(...turn);
  to.add(g);
  const into = (part) => {
    g.add(part);
    return part;
  };
  return {
    ...d,
    root: g,
    add: (geometry, material, p) => d.add(geometry, material, p, g),
    box: (size, p, material) => d.box(size, p, material, g),
    rod: (a, b, radius, material) => d.rod(a, b, radius, material, g),
    path: (...args) => into(d.path(...args)),
    text: (...args) => into(d.text(...args)),
  };
}

/** Lever quadrant on a panel facing -Z: plate, slot and notches, `w` wide at (x, y). */
function quadrant(k, x, y, w, notches) {
  k.box([w + 0.04, 0.062, 0.012], [x, y, -0.004], k.ivory);
  k.box([w, 0.02, 0.014], [x, y, -0.005], k.dark);
  for (let i = 0; i < notches; i++)
    k.box(
      [0.004, 0.012, 0.014],
      [x + (i / (notches - 1) - 0.5) * w * 0.9, y + 0.021, -0.005],
      k.dark,
    );
}

/**
 * EMD road-switcher stand: the AAR pedestal at the engineer's left hand, turned to face him. Air
 * and load gauges over breakers and lamps; throttle, dynamic brake and reverser one above another
 * in level quadrants; the automatic brake valve over the independent on the near side.
 */
function standAar({ d, liner, display, eye, floor, zFront }) {
  const at = [eye[0] + 0.6, floor, eye[2] + 0.34],
    turn = [0, 0.5, 0];
  const k = placed(d, at, turn);
  k.box([0.66, 0.98, 0.3], [0, 0.49, 0.16], liner);
  k.box([0.62, 0.42, 0.012], [0, 0.74, 0.006], k.dark);
  k.box([0.68, 0.03, 0.34], [0, 0.03, 0.16], k.dark);
  for (const y of [0.18, 0.4]) k.box([0.5, 0.012, 0.008], [0, y, 0.006], k.dark);
  const p = placed(d, [0, 1.12, 0.05], [0.32, 0, 0], k.root);
  const tools = panelTools(p, { screen: display });
  p.box([0.66, 0.4, 0.1], [0, 0, 0.055], liner);
  p.box([0.62, 0.36, 0.01], [0, 0, 0.002], p.dark);
  for (const x of [0.2, 0, -0.2]) tools.gauge(x, 0.085, -0.004, 0.078);
  tools.buttons(0.12, -0.055, -0.004, 7, 0.04);
  tools.buttons(0.12, -0.095, -0.004, 7, 0.04);
  for (const [i, color] of [p.amber, p.red, p.green, p.ivory].entries())
    p.add(new T.CylinderGeometry(0.014, 0.016, 0.02, 8).rotateX(Math.PI / 2), color, [
      -0.11 - i * 0.05,
      -0.075,
      -0.012,
    ]);
  p.text('AIR', [0.2, -0.015, -0.006], 0.014, Math.PI);
  p.text('LOAD', [0, -0.015, -0.006], 0.014, Math.PI);
  p.text('MPH', [-0.2, -0.015, -0.006], 0.014, Math.PI);
  // Quadrants on the pedestal's face; the throttle's lever is the live node.
  quadrant(k, 0.13, 0.87, 0.28, 9);
  quadrant(k, 0.13, 0.75, 0.28, 9);
  quadrant(k, 0.13, 0.63, 0.16, 3);
  k.text('THROTTLE', [0.13, 0.918, -0.002], 0.014, Math.PI);
  k.text('DYNAMIC', [0.13, 0.798, -0.002], 0.014, Math.PI);
  k.text('REVERSER', [0.13, 0.678, -0.002], 0.014, Math.PI);
  k.rod([0.2, 0.75, 0.02], [0.24, 0.75, -0.14], 0.011);
  k.add(new T.SphereGeometry(0.026, 8, 6), k.dark, [0.243, 0.75, -0.15]);
  k.rod([0.13, 0.63, 0.02], [0.13, 0.63, -0.1], 0.011);
  k.box([0.03, 0.05, 0.03], [0.13, 0.63, -0.11], k.red);
  // Brake valves: the bodies stand off the face, the automatic's handle live on the upper one.
  for (const [y, r] of [
    [0.8, 0.062],
    [0.62, 0.05],
  ]) {
    k.box([0.13, 0.1, 0.02], [-0.2, y, -0.008], k.metal);
    k.add(new T.CylinderGeometry(r, r * 1.1, 0.075, 12), k.metal, [-0.2, y, -0.06]);
  }
  k.rod([-0.2, 0.67, -0.06], [-0.2, 0.67, -0.2], 0.012);
  k.add(new T.SphereGeometry(0.022, 8, 6), k.dark, [-0.2, 0.67, -0.21]);
  // Shelf under the engineer's front window with the radio beside it.
  d.box([0.62, 0.025, 0.2], [eye[0] - 0.12, floor + 0.84, zFront - 0.12], d.dark);
  d.box([0.26, 0.09, 0.18], [eye[0] - 0.2, floor + 0.9, zFront - 0.12], d.dark);
  const lever = (tip) => (h) => {
    h.rod([0, 0, 0], [0, 0, -0.18], 0.012);
    tip(h);
  };
  return {
    frame: { at, turn },
    throttle: {
      at: [0.13, 0.87, 0.03],
      axis: 'y',
      scale: 0.5,
      lever: lever((h) => h.add(new T.SphereGeometry(0.03, 10, 6), h.dark, [0, 0, -0.2])),
    },
    brake: {
      at: [-0.2, 0.855, -0.06],
      axis: 'y',
      scale: 0.7,
      lever: (h) => {
        h.add(new T.CylinderGeometry(0.03, 0.03, 0.03, 10), h.metal, [0, 0, 0]);
        h.box([0.026, 0.02, 0.2], [0, 0.01, -0.09], h.metal);
        h.add(new T.SphereGeometry(0.027, 8, 6), h.red, [0, 0.014, -0.2]);
      },
    },
  };
}

/**
 * GE Evolution console: a low stand along the engineer's left arm whose top tips toward him,
 * with the combined power handle and the two electronic brake levers in fore-and-aft slots, and
 * three screens under one hood below the windscreen.
 */
function standEvolution({ d, liner, display, eye, floor, hw, zFront }) {
  const x0 = -hw + 0.06,
    x1 = 0.1,
    xc = (x0 + x1) / 2,
    deskTop = floor + 0.8;
  d.box([x1 - x0, deskTop - floor, 0.26], [xc, (deskTop + floor) / 2, zFront - 0.2], liner);
  d.box([x1 - x0, 0.035, 0.46], [xc, deskTop, zFront - 0.3], d.dark);
  const f = placed(d, [xc, deskTop + 0.2, zFront - 0.27], [0.36, 0, 0]);
  const tools = panelTools(f, { screen: display });
  f.box([x1 - x0 - 0.04, 0.34, 0.09], [0, 0, 0.055], liner);
  f.box([x1 - x0, 0.022, 0.17], [0, 0.18, 0.0], f.dark);
  [
    [-0.46, 'driver'],
    [0.0, 'map'],
    [0.46, 'route'],
  ].forEach(([x, kind]) => {
    tools.display(x, 0.02, 0.0, 0.36, 0.235, kind);
    tools.buttons(x, -0.13, 0.006, 8, 0.036);
  });
  // The stand, its working top tipped toward the engineer.
  const sx = eye[0] + 0.56,
    sz = eye[2] + 0.18;
  d.box([0.34, 0.74, 0.74], [sx + 0.03, floor + 0.37, sz], liner);
  const at = [sx, floor + 0.8, sz],
    turn = [0, 0, 0.3];
  const k = placed(d, at, turn);
  k.box([0.42, 0.06, 0.8], [0, -0.03, 0], k.dark);
  for (const [x, z, len, color] of [
    [0.02, 0.12, 0.34, k.ivory],
    [-0.1, 0.18, 0.24, k.ivory],
    [0.13, 0.18, 0.24, k.ivory],
  ]) {
    k.box([0.06, 0.008, len], [x, 0.004, z], color);
    k.box([0.018, 0.01, len - 0.03], [x, 0.004, z], k.dark);
  }
  // Independent brake beside the automatic, reverser key, alerter button, emergency mushroom.
  k.rod([0.13, 0, 0.2], [0.13, 0.1, 0.22], 0.011);
  k.box([0.03, 0.05, 0.04], [0.13, 0.11, 0.222], k.dark);
  k.add(new T.CylinderGeometry(0.03, 0.03, 0.014, 12), k.metal, [-0.1, 0.004, -0.04]);
  k.box([0.02, 0.03, 0.06], [-0.1, 0.02, -0.04], k.red);
  k.box([0.09, 0.022, 0.07], [0.06, 0.008, -0.17], k.amber);
  k.add(new T.CylinderGeometry(0.035, 0.028, 0.04, 12), k.red, [0.13, 0.02, -0.3]);
  for (let i = 0; i < 4; i++)
    k.box([0.045, 0.016, 0.03], [-0.1, 0.006, -0.16 - i * 0.045], k.metal);
  const lever = (cap) => (h) => {
    h.rod([0, 0, 0], [0, 0.13, 0], 0.012);
    cap(h);
  };
  return {
    frame: { at, turn },
    throttle: {
      at: [0.02, 0, 0.12],
      axis: 'x',
      scale: 0.5,
      lever: lever((h) => h.box([0.11, 0.035, 0.045], [0, 0.14, 0], h.dark)),
    },
    brake: {
      at: [-0.1, 0, 0.18],
      axis: 'x',
      scale: -0.45,
      lever: lever((h) => h.box([0.034, 0.05, 0.045], [0, 0.13, 0], h.red)),
    },
  };
}

/**
 * Commuter desktop console: the engineer faces it square on. Speedometer between two screens in
 * the fascia, throttle quadrant at the left hand, automatic and independent brakes at the right.
 */
function standDesktop({ d, liner, display, eye, floor, hw, zFront }) {
  const deskTop = floor + 0.86;
  const x0 = -hw + 0.08,
    x1 = -0.1,
    xc = (x0 + x1) / 2;
  const box = (size, at, material = d.dark) => d.box(size, at, material);
  const X = (x) => eye[0] + x;
  box([x1 - x0, 0.84, 0.3], [xc, floor + 0.42, zFront - 0.24]);
  box([x1 - x0, 0.05, 0.62], [xc, deskTop, zFront - 0.42]);
  // The desk's right wing returns along the side wall to the brake valves.
  const face = placed(d, [xc, deskTop + 0.19, zFront - 0.219], [0.31, 0, 0]);
  const instruments = panelTools(face, { screen: display });
  const u = eye[0] - xc;
  face.box([x1 - x0, 0.36, 0.056], [0, 0, 0.028], liner);
  face.box([x1 - x0, 0.017, 0.115], [0, 0.177, -0.002], face.dark);
  instruments.gauge(u, 0.035, -0.003, 0.1);
  instruments.display(u + 0.31, 0.02, -0.021, 0.34, 0.22, 'driver');
  instruments.display(u - 0.31, 0.02, -0.021, 0.34, 0.22, 'map');
  for (const x of [u + 0.31, u - 0.31]) instruments.buttons(x, -0.128, -0.003, 7, 0.039);
  for (const [i, color] of [face.green, face.amber, face.red].entries())
    face.box([0.035, 0.02, 0.012], [u + (1 - i) * 0.05, -0.1, -0.006], color);
  for (const [x, count, z] of [
    [X(-0.05), 6, -0.42],
    [X(0.1), 4, -0.54],
  ]) {
    box([count * 0.045 + 0.024, 0.014, 0.086], [x, deskTop + 0.031, zFront + z], liner);
    for (let i = 0; i < count; i++) {
      const sx = x + (i - (count - 1) / 2) * 0.045;
      box([0.036, 0.017, 0.049], [sx, deskTop + 0.044, zFront + z]).rotation.x = 0.16;
      box([0.016, 0.003, 0.005], [sx, deskTop + 0.056, zFront + z + 0.013], i ? d.ivory : d.amber);
    }
  }
  const tx = X(0.42);
  box([0.134, 0.02, 0.24], [tx, deskTop + 0.032, zFront - 0.5], liner);
  box([0.039, 0.006, 0.204], [tx, deskTop + 0.043, zFront - 0.5]);
  for (let i = -4; i <= 4; i++)
    box(
      [0.025, 0.003, 0.005],
      [tx + 0.044, deskTop + 0.043, zFront - 0.5 + i * 0.021],
      i ? d.dark : d.red,
    );
  d.text('POWER', [tx, deskTop + 0.03, zFront - 0.72], 0.018, Math.PI);
  // Reverser beside the throttle, independent brake outboard of the automatic.
  d.rod(
    [tx - 0.15, deskTop + 0.03, zFront - 0.5],
    [tx - 0.15, deskTop + 0.12, zFront - 0.48],
    0.012,
  );
  box([0.05, 0.03, 0.06], [tx - 0.15, deskTop + 0.13, zFront - 0.48], d.red);
  const bx = X(-0.42);
  d.rod(
    [bx - 0.16, deskTop + 0.03, zFront - 0.5],
    [bx - 0.16, deskTop + 0.14, zFront - 0.5],
    0.014,
  );
  box([0.04, 0.03, 0.12], [bx - 0.16, deskTop + 0.15, zFront - 0.56]);
  d.add(new T.CylinderGeometry(0.069, 0.083, 0.032, 20), d.metal, [
    bx,
    deskTop + 0.03,
    zFront - 0.52,
  ]);
  return {
    throttle: {
      at: [tx, deskTop + 0.03, zFront - 0.5],
      axis: 'x',
      scale: 0.5,
      lever: (h) => {
        h.rod([0, 0, 0], [0, 0.16, 0], 0.014);
        h.box([0.1, 0.04, 0.045], [0, 0.17, 0], h.dark);
      },
    },
    brake: {
      at: [bx, deskTop + 0.03, zFront - 0.52],
      axis: 'y',
      scale: -0.7,
      lever: (h) => {
        h.rod([0, 0, 0], [0, 0.08, 0], 0.016);
        h.box([0.04, 0.03, 0.2], [0, 0.09, -0.08], h.dark);
        h.box([0.05, 0.05, 0.05], [0, 0.1, -0.18], h.red);
      },
    },
  };
}

/**
 * Cab-car stand: a narrow cabinet wedged between the corner post and the end door. One master
 * controller on the desk, gauges and the cab-signal aspects on an upright board over it, the
 * brake valve on a pedestal at the right hand.
 */
function standCompact({ d, liner, display, eye, floor, hw, zFront }) {
  const w = 0.98,
    deskTop = floor + 0.82,
    xc = Math.max(eye[0], -hw + w / 2 + 0.06);
  d.box([w, 0.8, 0.2], [xc, floor + 0.4, zFront - 0.18], liner);
  d.box([w, 0.045, 0.44], [xc, deskTop, zFront - 0.3], d.dark);
  const p = placed(d, [xc, deskTop + 0.17, zFront - 0.18], [0.16, 0, 0]);
  const tools = panelTools(p, { screen: display });
  p.box([w, 0.3, 0.1], [0, 0, 0.055], liner);
  p.box([w - 0.05, 0.26, 0.01], [0, 0, 0.003], p.dark);
  tools.gauge(0.33, 0.01, -0.004, 0.085);
  tools.gauge(0.13, 0.01, -0.004, 0.085);
  // Cab-signal aspects: a column of round lights beside the speed screen.
  for (const [i, color] of [p.green, p.amber, p.red].entries())
    p.add(new T.CylinderGeometry(0.019, 0.019, 0.014, 10).rotateX(Math.PI / 2), color, [
      -0.02,
      0.075 - i * 0.06,
      -0.008,
    ]);
  tools.display(-0.25, 0.025, -0.004, 0.3, 0.17, 'driver');
  tools.buttons(-0.25, -0.1, -0.002, 6, 0.04);
  const tx = eye[0] + 0.28,
    bx = eye[0] - 0.3;
  d.box([0.13, 0.03, 0.2], [tx, deskTop + 0.03, zFront - 0.4], liner);
  d.box([0.03, 0.008, 0.17], [tx, deskTop + 0.045, zFront - 0.4], d.dark);
  d.add(new T.CylinderGeometry(0.07, 0.08, 0.05, 14), d.metal, [bx, deskTop + 0.045, zFront - 0.4]);
  d.box([0.2, 0.02, 0.1], [eye[0], deskTop + 0.03, zFront - 0.42], liner);
  for (let i = 0; i < 4; i++)
    d.box(
      [0.034, 0.022, 0.05],
      [eye[0] + (i - 1.5) * 0.045, deskTop + 0.042, zFront - 0.42],
      i ? d.dark : d.red,
    );
  return {
    throttle: {
      at: [tx, deskTop + 0.04, zFront - 0.4],
      axis: 'x',
      scale: 0.5,
      lever: (h) => {
        h.rod([0, 0, 0], [0, 0.11, 0], 0.013);
        h.add(
          new T.CylinderGeometry(0.02, 0.02, 0.11, 8).rotateZ(Math.PI / 2),
          h.dark,
          [0, 0.12, 0],
        );
      },
    },
    brake: {
      at: [bx, deskTop + 0.07, zFront - 0.4],
      axis: 'y',
      scale: -0.7,
      lever: (h) => {
        h.add(new T.CylinderGeometry(0.028, 0.028, 0.03, 10), h.metal, [0, 0.01, 0]);
        h.box([0.03, 0.02, 0.18], [0, 0.03, -0.08], h.metal);
        h.box([0.04, 0.045, 0.04], [0, 0.045, -0.165], h.red);
      },
    },
  };
}

const STANDS = {
  aar: standAar,
  evolution: standEvolution,
  desktop: standDesktop,
  compact: standCompact,
};

/** Lining over a cab shell's inner faces: sides and front round the windows, rear wall, roof. */
function shellLining(m, material, shell, floor, back) {
  const { hw, z1, eave, wall = 0.06, rake = 0, rakeFrom = eave, front, side } = shell;
  const depth = 0.012,
    hwIn = hw - wall - 0.002,
    zf = z1 - wall - 0.002;
  const open = ([a, b, c, e]) => rect(a, b, c, e);
  // The end panels lap the side linings, so no daylight shows at the corners.
  const section = cabSection({
    ...shell,
    hw: hwIn + 0.02,
    bottom: floor - 0.02,
    crown: shell.crown - 0.06,
  });
  for (const s of [1, -1])
    m.slab(
      material,
      [
        [back, floor],
        [zf, floor],
        ...(rake ? [[zf, rakeFrom]] : []),
        [zf - rake * (eave - rakeFrom), eave],
        [back, eave],
      ],
      depth,
      'zy',
      [s > 0 ? hwIn : -hwIn + depth, 0, 0],
      side.map(open),
    );
  m.slab(
    material,
    section,
    depth,
    'xy',
    [0, 0, zf - depth],
    front.map(open),
    rake ? raked(rake, rakeFrom) : undefined,
  );
  m.slab(material, section, depth, 'xy', [0, 0, back]);
  const roof = section.slice(2);
  m.slab(
    material,
    [
      ...roof,
      ...roof
        .slice()
        .reverse()
        .map(([x, y]) => [x * 0.99, y - 0.015]),
    ],
    zf - rake * (shell.crown - rakeFrom) - back,
    'xy',
    [0, 0, back],
  );
}

/**
 * Cab furniture under `close-detail`, plus the live `throttle-handle` and `brake-handle` beside
 * it. `style` picks the control stand (STANDS); `shell` (cabShell's description) lines the cab
 * round its windows, `linedBy` is a Mesher already holding a lining. Returns the interior signal spec for the entity type.
 */
export function cabInterior(
  root,
  {
    style,
    zFront,
    cabRear,
    floor,
    hw,
    eye,
    lining = '#b9bcb5',
    seatColor = '#3c4a5c',
    label,
    parent = root,
    name = 'close-detail',
    shell,
    linedBy,
    crew = true,
  },
) {
  const d = detailKit(parent, name);
  const liner = cabMaterial('rail-cab-lining', lining);
  const seat = cabMaterial('rail-cab-seat', seatColor, 0.8);
  const display = cabMaterial('instrument-display', '#182d34', 0.4, 0.05);
  const box = (size, at, material = d.dark) => d.box(size, at, material);
  // The cab may be short (a cab car): nothing behind its rear bulkhead.
  const back = Math.max(eye[2] - 1.3, cabRear + 0.08);
  /** Front wall position at height y. */
  const frontAt = (y) => zFront - (shell?.rake ? shell.rake * Math.max(0, y - shell.rakeFrom) : 0);
  // Rubber floor mat and seats (engineer at -X, conductor at +X) on pedestals.
  box([2 * hw - 0.02, 0.03, zFront - back], [0, floor + 0.015, (zFront + back) / 2]);
  for (const x of crew ? [eye[0], -eye[0]] : [eye[0]]) {
    const z = eye[2] - 0.05;
    d.add(new T.CylinderGeometry(0.06, 0.09, 0.45, 10), d.metal, [x, floor + 0.25, z]);
    box([0.5, 0.11, 0.5], [x, floor + 0.53, z], seat);
    const low = style === 'aar';
    box(
      [0.5, low ? 0.46 : 0.66, 0.11],
      [x, floor + (low ? 0.86 : 0.9), z - 0.29],
      seat,
    ).rotation.x = -0.08;
    if (!low) box([0.32, 0.18, 0.09], [x, floor + 1.33, z - 0.33], seat);
    for (const s of [1, -1]) box([0.06, 0.05, 0.36], [x + s * 0.27, floor + 0.76, z - 0.02]);
  }
  // Sliding window channels, pull handle and document pocket under the sill.
  // End the fittings before the forward desk on the shorter cab cars.
  const end = Math.min(zFront - 0.76, eye[2] + 0.45);
  const start = Math.max(back + 0.06, eye[2] - 0.53);
  for (const side of [-1, 1]) {
    const at = (inset, drop, z) => [side * (hw - 0.08 - inset), eye[1] - 0.36 - drop, z];
    const mid = (end + start) / 2;
    const span = end - start;
    if (span < 0.4 || !crew) continue;
    box([0.072, 0.043, span], at(0.034, 0.021, mid));
    box([0.02, 0.006, span], at(0.038, 0, mid), d.metal);
    box([0.035, 0.207, 0.352], at(0.014, 0.282, mid));
    box([0.049, 0.17, 0.368], at(0.033, 0.303, mid), liner);
    box([0.021, 0.044, 0.283], at(0.024, 0.196, mid), d.ivory);
    box([0.011, 0.016, 0.365], at(0.06, 0.227, mid), d.metal);
    d.path(
      [
        at(0, 0.114, mid - 0.122),
        at(0.054, 0.114, mid - 0.096),
        at(0.054, 0.114, mid + 0.096),
        at(0, 0.114, mid + 0.122),
      ],
      0.012,
      d.metal,
    );
  }
  const stand = STANDS[style]({ d, liner, seat, display, eye, floor, hw, zFront });
  if (crew) {
    // Conductor's desk: screen, radio handset and the emergency brake valve.
    const deskTop = floor + 0.82;
    box([hw - 0.4, 0.05, 0.42], [(hw + 0.28) / 2, deskTop, zFront - 0.28]);
    box(
      [hw - 0.4, deskTop - floor, 0.18],
      [(hw + 0.28) / 2, (deskTop + floor) / 2, zFront - 0.14],
      liner,
    );
    if (style !== 'aar')
      panelTools(d, { screen: display }).display(
        -eye[0],
        deskTop + 0.15,
        zFront - 0.2,
        0.3,
        0.18,
        'route',
      );
    box([0.06, 0.14, 0.05], [0.4, deskTop + 0.09, zFront - 0.26]);
    d.rod(
      [hw - 0.2, deskTop + 0.02, zFront - 0.35],
      [hw - 0.2, deskTop + 0.14, zFront - 0.4],
      0.012,
      d.red,
    );
  }
  // Sun visors, cab lights, radio, extinguisher; a locker and the rear door in the back wall.
  const visorY = eye[1] + 0.5;
  for (const s of crew ? [1, -1] : [-1])
    box([0.62, 0.012, 0.26], [s * Math.abs(eye[0]), visorY, frontAt(visorY) - 0.2]);
  for (const s of [1, -1]) box([0.4, 0.03, 0.12], [s * 0.6, eye[1] + 0.82, eye[2] - 0.4], d.ivory);
  box([0.3, 0.16, 0.14], [0.2, eye[1] + 0.62, frontAt(eye[1] + 0.7) - 0.2]);
  d.add(new T.CylinderGeometry(0.07, 0.07, 0.42, 10), d.red, [
    hw - 0.2,
    floor + 0.3,
    Math.max(eye[2] - 0.75, back + 0.1),
  ]);
  if (eye[2] - 1.13 > back) {
    box([hw - 0.2, 1.1, 0.3], [hw / 2 + 0.1, floor + 0.55, back + 0.17]);
    d.text(label, [hw / 2 + 0.1, floor + 0.98, back + 0.325], 0.05, 0);
    for (const x of [-0.42, -1.04]) box([0.03, 1.86, 0.02], [x, floor + 0.95, back + 0.03]);
    box([0.65, 0.03, 0.02], [-0.73, floor + 1.87, back + 0.03]);
    box([0.03, 0.12, 0.05], [-0.5, floor + 0.95, back + 0.04], d.metal);
  }
  d.finish();
  const lin = linedBy ?? new Mesher();
  if (linedBy) {
    // The builder has drawn its own lining.
  } else if (shell) shellLining(lin, liner, shell, floor, back);
  else {
    lin.span(liner, [-hw + 0.06, eye[1] + 0.95, back], [hw - 0.06, eye[1] + 0.98, zFront - 0.07]);
    lin.span(liner, [-hw + 0.06, floor, back], [hw - 0.06, eye[1] + 0.95, back + 0.02]);
    for (const s of [1, -1])
      lin.span(
        liner,
        [s * (hw - 0.065), floor, back],
        [s * (hw - 0.08), eye[1] - 0.28, zFront - 0.07],
      );
    lin.span(liner, [-hw + 0.06, floor, zFront - 0.08], [hw - 0.06, eye[1] - 0.28, zFront - 0.065]);
  }
  lin.emit(d.root, name);
  // Live handles, standing in the control stand's own frame.
  const mount = stand.frame ? group('control-stand', stand.frame.at) : root;
  if (stand.frame) {
    mount.rotation.set(...stand.frame.turn);
    root.add(mount);
  }
  for (const id of ['throttle', 'brake']) {
    const handle = group(`${id}-handle`, stand[id].at);
    mount.add(handle);
    const k = detailKit(handle, `${id}-lever`);
    stand[id].lever(k);
    k.finish();
  }
  return {
    nodes: ['close-detail', 'throttle-handle', 'brake-handle'],
    bindings: [
      {
        node: 'throttle-handle',
        source: 'throttle',
        property: 'rotation',
        axis: stand.throttle.axis,
        scale: stand.throttle.scale,
        min: -0.5,
        max: 0.5,
        responseSeconds: 0.2,
      },
      {
        node: 'brake-handle',
        source: 'brake',
        property: 'rotation',
        axis: stand.brake.axis,
        scale: stand.brake.scale,
        responseSeconds: 0.3,
      },
    ],
  };
}

/** Ditch lamp lens centres at the front end: where the headlamp beams start. */
const ditchLights = (hw, deckY, zEnd) => [
  [hw - 0.3, deckY + 0.14, zEnd + 0.01],
  [-(hw - 0.3), deckY + 0.14, zEnd + 0.01],
];

function mountData(eye, entry, exitX) {
  return {
    seats: [
      { id: 'driver', role: 'driver', position: eye },
      { id: 'conductor', role: 'passenger', position: [-eye[0], eye[1], eye[2]] },
    ],
    entries: [entry, [-entry[0], entry[1], entry[2]]],
    exits: [
      [exitX, 0, entry[2]],
      [-exitX, 0, entry[2]],
    ],
  };
}

function trucks(root, M, recipe, axleZ, style) {
  const tc = recipe.truckCenters / 2;
  const r = recipe.wheelRadius;
  const n = axleZ.length;
  const names = (offset) => axleZ.map((dz, i) => [`axle-${offset + i + 1}`, dz]);
  root.add(locoTruck(M, 'truck-front', tc, names(0), { r, style }));
  root.add(locoTruck(M, 'truck-rear', -tc, names(n), { r, style }));
}

// --- GE ES44AC -----------------------------------------------------------------------------------

export function es44ac(recipe) {
  const M = railMaterials({ body: recipe.color, stripe: recipe.stripe ?? '#d9a43b' });
  const root = group('ge-es44ac');
  const body = group('body');
  root.add(body);
  const m = new Mesher();
  const number = recipe.number ?? '5521';
  const hw = 1.56,
    deckY = 1.68,
    sillBottom = 1.3,
    zEnd = recipe.length / 2,
    face = recipe.couplerLength / 2;
  trucks(root, M, recipe, [2.07, 0, -2.07], 'ge');
  frame(m, M, { hw, deckY, sillBottom, zEnd, face });
  for (const dir of [1, -1]) pilot(m, M, { dir, zEnd, deckY, hw });
  // Slab-sided fuel tank, its lower edges cut back; two air reservoirs lie along its right side.
  m.slab(
    M.frame,
    [
      [-1.12, 1.24],
      [-1.12, 0.78],
      [-1.42, 0.78],
      [-1.42, 0.62],
      [-1.0, 0.24],
      [1.0, 0.24],
      [1.46, 0.62],
      [1.46, 1.24],
    ],
    8.8,
    'xy',
    [0, 0, -4.5],
  );
  for (const z of [-2.3, 0.2]) {
    m.cyl(M.frame, 0.21, 0.21, 2.2, [-1.33, 1.02, z], 'z', 12);
    for (const dz of [-1.12, 1.12])
      m.cyl(M.steel, 0.215, 0.215, 0.04, [-1.33, 1.02, z + dz * 0.6], 'z', 12, true);
  }
  for (const z of [-3.4, 3.2]) m.cyl(M.steel, 0.07, 0.07, 0.06, [1.48, 1.06, z], 'x', 10);
  for (const z of [-2.2, 0, 2.2]) m.box(M.dark, [0.008, 0.54, 0.02], [1.463, 0.93, z]);

  // Wide nose, flush with the cab sides: a narrow centre facet carrying the headlights, side
  // facets folding back to the corners and the top falling away from a central ridge.
  const cabFront = 8.85,
    cabRear = 6.15,
    noseFront = 10.25,
    ridge = 0.17,
    nw = 1.55,
    base = deckY - 0.04;
  const zf = (x, y) => noseFront - 0.24 * Math.max(0, Math.abs(x) - ridge) - 0.07 * (y - base);
  const front = (x, y, off = 0) => [x, y, zf(x, y) + off];
  const cornerY = 2.92,
    ridgeY = 3.2;
  m.face(
    M.body,
    [front(-ridge, base), front(ridge, base), front(ridge, ridgeY), front(-ridge, ridgeY)],
    [0, 0, 1],
  );
  m.face(
    M.body,
    [front(-ridge, ridgeY), front(ridge, ridgeY), [ridge, 3.25, 8.83], [-ridge, 3.25, 8.83]],
    [0, 1, 0],
  );
  for (const s of [1, -1]) {
    m.face(
      M.body,
      [
        front(s * ridge, base),
        front(s * nw, base),
        front(s * nw, cornerY),
        front(s * ridge, ridgeY),
      ],
      [s * 0.2, 0, 1],
    );
    m.face(
      M.body,
      [
        front(s * ridge, ridgeY),
        front(s * nw, cornerY),
        [s * nw, 3.08, 8.83],
        [s * ridge, 3.25, 8.83],
      ],
      [0, 1, 0],
    );
    m.face(
      M.body,
      [[s * nw, base, 8.7], front(s * nw, base), front(s * nw, cornerY), [s * nw, 3.08, 8.7]],
      [s, 0, 0],
    );
    // Stripe round the nose corner, along the cab and the hood.
    m.face(
      M.stripe,
      [
        front(s * ridge, 2.3, 0.004),
        front(s * (nw + 0.004), 2.3, 0.004),
        front(s * (nw + 0.004), 2.46, 0.004),
        front(s * ridge, 2.46, 0.004),
      ],
      [0, 0, 1],
    );
    m.span(M.stripe, [s * nw - s * 0.003, 2.3, cabRear], [s * (nw + 0.004), 2.46, zf(nw, 2.4)]);
    // Grab irons across the nose facets.
    for (const y of [2.02, 2.66])
      m.path(
        M.safety,
        [front(s * 0.78, y), front(s * 0.78, y, 0.07), front(s * 1.2, y, 0.07), front(s * 1.2, y)],
        0.013,
        5,
      );
  }
  m.face(
    M.stripe,
    [
      front(-ridge, 2.3, 0.004),
      front(ridge, 2.3, 0.004),
      front(ridge, 2.46, 0.004),
      front(-ridge, 2.46, 0.004),
    ],
    [0, 0, 1],
  );
  // Stacked headlights in the centre facet, the nose door with its small window beside them.
  m.box(M.dark, [0.26, 0.5, 0.05], [0, 2.86, zf(0, 2.86) + 0.012], [-0.07, 0, 0]);
  for (const y of [2.75, 2.97]) headlight(m, M, { x: 0, y, z: zf(0, y) + 0.01, dir: 1, r: 0.085 });
  const seam = (x0, y0, x1, y1) => m.rod(M.dark, front(x0, y0), front(x1, y1), 0.009, 4);
  seam(0.2, base + 0.06, 0.2, 3.08);
  seam(0.74, base + 0.06, 0.74, 2.98);
  seam(0.2, 3.08, 0.74, 2.98);
  m.face(
    M.dark,
    [
      front(0.36, 2.62, 0.005),
      front(0.58, 2.62, 0.005),
      front(0.58, 2.86, 0.005),
      front(0.36, 2.88, 0.005),
    ],
    [0, 0, 1],
  );
  for (const y of [1.95, 2.8]) m.box(M.steel, [0.05, 0.12, 0.05], [0.75, y, zf(0.75, y) + 0.01]);
  m.box(M.steel, [0.03, 0.1, 0.05], [0.26, 2.1, zf(0.26, 2.1) + 0.02]);

  // Cab: broad raked windscreens under the number boards, two side windows, awnings, a shouldered
  // roof carrying the air conditioner and antennas.
  const shell = {
    hw: 1.55,
    z0: cabRear,
    z1: cabFront,
    bottom: base,
    eave: 3.98,
    shoulder: 1.0,
    crown: 4.58,
    rake: 0.17,
    rakeFrom: 3.2,
    front: [
      [0.1, 1.38, 3.3, 3.92],
      [-1.38, -0.1, 3.3, 3.92],
    ],
    side: [
      [7.98, 8.54, 3.2, 3.84],
      [7.34, 7.9, 3.2, 3.84],
    ],
  };
  cabShell(m, M, shell);
  cabSideFittings(m, M, { ...shell, z0: 7.25, z1: 8.5, mirrorY: 3.5 });
  // Wipers hang from the top edge of the glass.
  const glassZ = (y) => cabFront - 0.17 * (y - 3.2) + 0.03;
  for (const s of [1, -1])
    for (const x of [0.42, 1.0])
      m.rod(M.dark, [s * x, 3.98, glassZ(3.98)], [s * (x + 0.2), 3.5, glassZ(3.5)], 0.011, 4);
  for (const s of [1, -1]) {
    const z = cabFront - 0.17 * (4.22 - 3.2);
    m.box(M.frame, [0.66, 0.27, 0.09], [s * 0.52, 4.22, z + 0.01]);
    numberBoard(m, M, {
      text: number,
      x: s * 0.52,
      y: 4.22,
      z: z + 0.04,
      dir: 1,
      w: 0.56,
      h: 0.18,
    });
    sideText(m, M.lettering, number, s, s * 1.556, 2.74, 7.35, 0.36);
    // Louvred doors low in the cab sides.
    grille(m, M, { x: s * 1.55, side: s, y0: 1.82, y1: 2.2, z0: 6.5, z1: 7.3, pitch: 0.08 });
  }
  m.box(M.frame, [1.1, 0.1, 0.95], [0, 4.62, 7.35]);
  m.rod(M.frame, [-0.8, 4.52, 6.6], [-0.8, 4.74, 6.6], 0.01);
  m.cyl(M.lettering, 0.07, 0.04, 0.05, [-0.4, 4.58, 6.5], 'y', 10);

  // Behind the cab: the auxiliary cabinet, full width to sill height on the left and a low step
  // box on the right, with the dynamic-brake grids in the hood above it.
  const hoodTop = 4.26,
    hhw = 1.12,
    gridsZ = 3.1;
  hood(m, M.body, { hw: hhw, bottom: deckY, top: hoodTop, z0: -5.2, z1: cabRear - 0.04 });
  m.span(M.body, [hhw - 0.02, base, gridsZ], [1.545, 3.02, cabRear]);
  m.span(M.frame, [hhw, 3.02, gridsZ], [1.55, 3.05, cabRear]);
  m.span(M.stripe, [1.54, 2.3, gridsZ], [1.549, 2.46, cabRear]);
  for (const z of [3.9, 4.65, 5.4]) m.box(M.dark, [0.008, 1.24, 0.014], [1.547, 2.36, z]);
  m.span(M.body, [-1.545, base, gridsZ + 0.6], [-hhw + 0.02, 2.24, cabRear]);
  m.span(M.frame, [-1.55, 2.24, gridsZ + 0.6], [-hhw, 2.27, cabRear]);
  for (const z of [4.4, 5.1, 5.8]) m.box(M.dark, [0.008, 0.5, 0.014], [-1.547, 1.95, z]);
  hood(m, M.body, {
    hw: hhw + 0.05,
    bottom: 3.3,
    top: 4.42,
    z0: gridsZ,
    z1: cabRear - 0.04,
    r: 0.2,
  });
  for (const s of [1, -1])
    for (const [z0, z1] of [
      [3.25, 4.55],
      [4.72, 6.0],
    ])
      grille(m, M, { x: s * (hhw + 0.05), side: s, y0: 3.42, y1: 4.18, z0, z1, pitch: 0.09 });
  roofGrille(m, M, { x0: -0.8, x1: 0.8, y: 4.42, z0: 3.3, z1: 5.9, pitch: 0.16 });
  // Engine cab: tall doors, exhaust stack, horns.
  roofGear(m, M, { x: 0.25, y: hoodTop, z: 2.4 });
  m.box(M.frame, [0.4, 0.34, 1.05], [0, hoodTop + 0.1, -1.1]);
  m.box(M.dark, [0.3, 0.02, 0.9], [0, hoodTop + 0.28, -1.1]);
  doorSeams(m, M, { hw: hhw, y0: deckY + 0.12, y1: 3.8, z0: -5.05, z1: 3.0, pitch: 0.9 });
  // Radiator cab: a wing at roof height flaring to full width, solid fascias over screened,
  // braced undersides, radiator cores on top.
  const radFront = -5.15,
    radRear = -10.2;
  const wing = [
    [hhw, 3.56],
    [1.48, 4.06],
    [1.55, 4.1],
    [1.55, 4.5],
    [1.4, 4.62],
  ];
  const ring = (half, z) =>
    [...half, ...half.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => [x, y, z]);
  m.slab(
    M.body,
    [[-hhw, deckY], [hhw, deckY], ...wing, ...wing.map(([x, y]) => [-x, y]).reverse()],
    radFront - radRear,
    'xy',
    [0, 0, radRear],
  );
  m.loft(M.body, [
    ring(
      [
        [hhw - 0.02, 3.86],
        [hhw, 3.9],
        [hhw, 3.95],
        [hhw, 4.12],
        [hhw - 0.12, 4.28],
      ],
      radFront + 0.6,
    ),
    ring(wing, radFront),
  ]);
  const slope = Math.atan2(4.06 - 3.56, 1.48 - hhw);
  for (const s of [1, -1]) {
    const xc = (s * (hhw + 1.48)) / 2;
    m.box(
      M.dark,
      [0.52, 0.012, radFront - radRear - 0.5],
      [xc + s * 0.008, 3.8, (radFront + radRear) / 2],
      [0, 0, s * slope],
    );
    for (let i = 0; i <= 5; i++) {
      const z = radFront - 0.25 - (i * (radFront - radRear - 0.5)) / 5;
      m.face(
        M.body,
        [
          [s * hhw, 3.5, z],
          [s * 1.52, 4.05, z],
          [s * 1.36, 3.62, z],
        ],
        [0, 0, 1],
      );
      m.face(
        M.body,
        [
          [s * hhw, 3.5, z],
          [s * 1.52, 4.05, z],
          [s * 1.36, 3.62, z],
        ],
        [0, 0, -1],
      );
    }
    m.span(M.stripe, [s * 1.55 - s * 0.003, 4.2, radRear], [s * 1.554, 4.34, radFront]);
    // Tall air-intake louvres in the radiator cab's sides.
    for (const z of [-6.4, -7.2, -8.0, -8.8])
      grille(m, M, {
        x: s * hhw,
        side: s,
        y0: 2.6,
        y1: 3.4,
        z0: z - 0.3,
        z1: z + 0.3,
        pitch: 0.12,
      });
    m.span(M.stripe, [s * hhw - s * 0.003, 2.3, radRear], [s * (hhw + 0.004), 2.46, cabRear]);
    sideText(m, M.lettering, 'MLN', s, s * (hhw + 0.006), 3.12, -1.9, 0.62);
  }
  for (const [z0, z1] of [
    [-9.95, -7.8],
    [-7.55, -5.4],
  ])
    roofGrille(m, M, { x0: -1.3, x1: 1.3, y: 4.62, z0, z1, pitch: 0.18 });
  // Rear end: stacked headlights, number boards, sand filler, grab irons.
  m.box(M.dark, [0.26, 0.5, 0.05], [0, 4.12, radRear - 0.01]);
  for (const y of [4.01, 4.23]) headlight(m, M, { x: 0, y, z: radRear - 0.01, dir: -1, r: 0.085 });
  for (const s of [1, -1])
    numberBoard(m, M, { text: number, x: s * 0.66, y: 4.3, z: radRear, dir: -1, w: 0.52, h: 0.18 });
  for (let i = 0; i < 5; i++)
    grab(
      m,
      M.safety,
      [0.5, 2.1 + i * 0.36, radRear],
      [0.92, 2.1 + i * 0.36, radRear],
      [0, 0, -1],
      0.07,
      0.012,
    );
  // Corner steps, walkway and end railings, sand fillers.
  for (const s of [1, -1])
    for (const d of [1, -1]) {
      cornerSteps(m, M, { x: s * hw, z: d * (zEnd - 0.36), deckY });
      m.cyl(M.steel, 0.06, 0.06, 0.06, [s * 1.35, deckY + 0.03, d * (zEnd - 0.75)], 'y', 8);
    }
  for (const s of [1, -1]) {
    railing(
      m,
      M,
      [
        [s * 0.5, zEnd - 0.06],
        [s * 1.0, zEnd - 0.06],
      ],
      deckY,
    );
    const walk = [2.6, 0.7, -1.2, -3.1, -5.0, -6.9, -8.8, -zEnd + 0.06].map((z) => [s * 1.5, z]);
    railing(m, M, s > 0 ? walk.map(([x, z], i) => [x, i ? z : gridsZ - 0.1]) : walk, deckY, {
      knee: false,
    });
    railing(
      m,
      M,
      [
        [s * 1.5, -zEnd + 0.06],
        [s * 0.62, -zEnd + 0.06],
      ],
      deckY,
    );
  }
  // Rails along the tops of the auxiliary cabinet and the step box.
  railing(
    m,
    M,
    [
      [1.5, cabRear - 0.15],
      [1.5, 4.7],
      [1.5, gridsZ + 0.1],
    ],
    3.05,
    { height: 0.7, knee: false },
  );
  for (const z of [cabRear - 0.15, gridsZ + 0.7])
    m.rod(M.safety, [-1.5, 2.27, z], [-1.5, 3.2, z], 0.02, 6);
  m.path(
    M.safety,
    [
      [-1.5, 3.2, cabRear - 0.15],
      [-1.5, 3.2, gridsZ + 0.7],
      [-1.5, deckY + 1.0, 2.6],
    ],
    0.02,
    6,
  );
  m.emit(body);
  const eye = recipe.driverEye;
  const interior = cabInterior(root, {
    style: 'evolution',
    zFront: cabFront - 0.06,
    cabRear,
    floor: eye[1] - 1.45,
    hw: 1.49,
    eye,
    shell,
    label: 'MLN',
    lining: '#c1c2ba',
    seatColor: '#2f3a48',
  });
  return {
    model: root,
    driverEye: eye,
    interior,
    headlamps: ditchLights(hw, deckY, zEnd),
    mount: mountData(eye, [hw + 0.25, 0.45, zEnd - 0.36], hw + 0.9),
  };
}

// --- EMD GP38-2 ----------------------------------------------------------------------------------

export function gp38(recipe) {
  const M = railMaterials({ body: recipe.color, stripe: recipe.stripe ?? '#e3d6a2' });
  const root = group('emd-gp38-2');
  const body = group('body');
  root.add(body);
  const m = new Mesher();
  const number = recipe.number ?? '2210';
  const hw = 1.565,
    deckY = 1.55,
    sillBottom = 1.2,
    zEnd = recipe.length / 2,
    face = recipe.couplerLength / 2;
  trucks(root, M, recipe, [1.37, -1.37], 'blomberg');
  frame(m, M, { hw, deckY, sillBottom, zEnd, face });
  for (const dir of [1, -1]) pilot(m, M, { dir, zEnd, deckY, hw });
  // A short round-bottomed tank between the trucks, an air reservoir under the sill either side.
  fuelTank(m, M, { hw: 1.38, y0: 0.26, y1: 0.92, z0: -2.05, z1: 2.05, r: 0.34 });
  for (const s of [1, -1]) m.cyl(M.frame, 0.14, 0.14, 3.7, [s * 1.32, 1.06, 0], 'z', 10);
  for (const z of [-1.5, 1.5]) m.box(M.frame, [2.3, 0.3, 0.14], [0, 1.06, z]);
  const hhw = 1.0,
    noseFront = 8.0,
    noseTop = 3.08,
    cabFront = 6.3,
    cabRear = 4.05;
  // Low short hood: a square box the width of the long hood, its front edges eased, with grab
  // irons and the sand filler on its face.
  m.loft(
    M.body,
    [
      [cabFront - 0.04, 0],
      [noseFront - 0.12, 0],
      [noseFront, 0.09],
    ].map(([z, inset]) =>
      roundedSection(hhw - inset, deckY, noseTop - inset, 0.14, 2).map(([x, y]) => [x, y, z]),
    ),
    { caps: true },
  );
  m.span(M.stripe, [-hhw + 0.09, 2.32, noseFront - 0.01], [hhw - 0.09, 2.46, noseFront + 0.004]);
  for (const [y, w] of [
    [2.05, 0.5],
    [2.72, 0.5],
  ])
    grab(m, M.safety, [-w, y, noseFront], [w, y, noseFront], [0, 0, 1], 0.07, 0.014);
  m.box(M.dark, [0.34, 0.02, 0.24], [0, noseTop + 0.004, noseFront - 0.35]);
  // Battery boxes stand on the walkway either side of the short hood, their tops a step up to the
  // cab's front door.
  const boxTop = 2.28;
  for (const s of [1, -1]) {
    m.span(M.body, [s * (hhw - 0.02), deckY, cabFront - 0.02], [s * 1.5, boxTop, 7.72]);
    m.span(M.frame, [s * hhw, boxTop, cabFront], [s * 1.51, boxTop + 0.02, 7.73]);
    for (const z of [6.42, 7.02, 7.62])
      m.box(M.dark, [0.008, boxTop - deckY - 0.16, 0.014], [s * 1.502, (boxTop + deckY) / 2, z]);
    for (const z of [6.72, 7.32]) m.box(M.steel, [0.03, 0.05, 0.12], [s * 1.51, boxTop - 0.16, z]);
    m.span(M.stripe, [s * hhw - s * 0.003, 2.32, cabFront], [s * (hhw + 0.004), 2.46, 7.88]);
  }
  // Cab: two small windscreens over the short hood and a tall one either side of it (the
  // conductor's in the front door), sliding side windows under an awning.
  const shell = {
    hw: 1.52,
    z0: cabRear,
    z1: cabFront,
    bottom: deckY - 0.04,
    eave: 3.94,
    shoulder: 0.98,
    crown: 4.5,
    front: [
      [0.07, 0.94, 3.2, 3.72],
      [-0.94, -0.07, 3.2, 3.72],
      [1.04, 1.42, 2.75, 3.72],
      [-1.42, -1.04, 2.75, 3.72],
    ],
    side: [
      [5.3, 5.84, 2.98, 3.7],
      [4.7, 5.24, 2.98, 3.7],
    ],
  };
  cabShell(m, M, shell);
  cabSideFittings(m, M, { ...shell, z0: 4.62, z1: 5.92, mirrorY: 3.3 });
  wipers(m, M, shell.front, cabFront);
  for (const x of [0.99, 1.47]) m.box(M.dark, [0.012, 1.42, 0.012], [x, 3.02, cabFront + 0.003]);
  m.box(M.dark, [0.49, 0.012, 0.012], [1.23, 3.79, cabFront + 0.003]);
  m.box(M.steel, [0.04, 0.09, 0.05], [1.09, 2.6, cabFront + 0.02]);
  // Headlight pair between the number boards over the windscreens; air conditioner and horns on
  // the roof.
  m.box(M.frame, [0.26, 0.46, 0.05], [0, 4.09, cabFront + 0.01]);
  for (const y of [3.98, 4.19]) headlight(m, M, { x: 0, y, z: cabFront + 0.01, dir: 1, r: 0.08 });
  for (const s of [1, -1]) {
    numberBoard(m, M, { text: number, x: s * 0.78, y: 4.06, z: cabFront, dir: 1, w: 0.56, h: 0.2 });
    sideText(m, M.lettering, number, s, s * 1.523, 2.62, 5.2, 0.34);
    m.box(M.dark, [0.008, 0.012, 2.1], [s * 1.523, 2.28, 5.18]);
  }
  m.box(M.frame, [0.95, 0.15, 0.8], [0, 4.55, 5.35]);
  roofGear(m, M, { x: 0.3, y: 4.46, z: 4.45 });
  m.rod(M.frame, [-0.7, 4.44, 4.4], [-0.7, 4.7, 4.4], 0.01);

  // Long hood, level with the cab roof. From the front: inertial filters, the air filter box, the
  // flared dynamic-brake hatch with its fan between two exhaust stacks, then the radiators.
  const hoodTop = 4.34,
    hoodRear = -7.6;
  hood(m, M.body, {
    hw: hhw,
    bottom: deckY,
    top: hoodTop,
    z0: hoodRear,
    z1: cabRear - 0.04,
    r: 0.14,
  });
  for (const s of [1, -1]) {
    grille(m, M, {
      x: s * hhw,
      side: s,
      y0: 3.46,
      y1: 4.16,
      z0: 2.3,
      z1: 3.8,
      pitch: 0.12,
      upright: true,
    });
    grille(m, M, {
      x: s * hhw,
      side: s,
      y0: 3.52,
      y1: 4.14,
      z0: -7.35,
      z1: -4.45,
      pitch: 0.15,
      upright: true,
    });
    m.span(M.stripe, [s * hhw - s * 0.003, 2.32, hoodRear], [s * (hhw + 0.004), 2.46, cabRear]);
    sideText(m, M.lettering, 'MLN', s, s * (hhw + 0.006), 2.98, -2.4, 0.6);
  }
  // Blower duct: the round-shouldered housing under the left-hand filters.
  m.slab(
    M.body,
    [
      [hhw - 0.02, deckY + 0.06],
      [hhw + 0.24, deckY + 0.06],
      [hhw + 0.24, 3.02],
      [hhw + 0.17, 3.24],
      [hhw - 0.02, 3.36],
    ],
    1.3,
    'xy',
    [0, 0, 2.4],
  );
  m.box(M.body, [1.66, 0.34, 1.1], [0, 4.36, 1.42]);
  for (const s of [1, -1]) m.box(M.dark, [0.012, 0.25, 0.9], [s * 0.832, 4.37, 1.42]);
  const hatch = (z, out, low) => {
    const half = [
      [hhw - 0.02, low],
      [out, low + 0.16],
      [out, 4.2],
      [out - 0.16, 4.4],
    ];
    return [...half, ...half.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => [x, y, z]);
  };
  m.loft(
    M.body,
    [
      hatch(-2.1, hhw + 0.002, 3.66),
      hatch(-1.72, 1.24, 3.6),
      hatch(0.12, 1.24, 3.6),
      hatch(0.5, hhw + 0.002, 3.66),
    ],
    { caps: true },
  );
  for (const s of [1, -1])
    grille(m, M, {
      x: s * 1.24,
      side: s,
      y0: 3.82,
      y1: 4.16,
      z0: -1.62,
      z1: 0.02,
      pitch: 0.13,
      upright: true,
    });
  fan(m, M, { y: 4.38, z: -0.8, r: 0.6, tall: 0.1 });
  for (const z of [0.68, -2.3]) {
    m.cyl(M.dark, 0.17, 0.14, 0.2, [0, hoodTop + 0.08, z], 'y', 10);
  }
  for (const z of [-5.15, -6.6]) fan(m, M, { y: hoodTop - 0.01, z, r: 0.61, tall: 0.14 });
  doorSeams(m, M, { hw: hhw, y0: deckY + 0.12, y1: 3.38, z0: -7.42, z1: 2.24, pitch: 0.8 });
  // Rear end: headlight pair between number boards, grab irons up the left corner.
  m.box(M.frame, [0.3, 0.46, 0.05], [0, 3.94, hoodRear - 0.01]);
  for (const y of [3.84, 4.05]) headlight(m, M, { x: 0, y, z: hoodRear - 0.01, dir: -1, r: 0.08 });
  for (const s of [1, -1])
    numberBoard(m, M, {
      text: number,
      x: s * 0.56,
      y: 3.94,
      z: hoodRear,
      dir: -1,
      w: 0.52,
      h: 0.2,
    });
  for (let i = 0; i < 5; i++)
    grab(
      m,
      M.safety,
      [0.45, 1.95 + i * 0.36, hoodRear],
      [0.85, 1.95 + i * 0.36, hoodRear],
      [0, 0, -1],
      0.07,
      0.012,
    );
  for (const s of [1, -1])
    for (const d of [1, -1]) {
      cornerSteps(m, M, { x: s * hw, z: d * (zEnd - 0.4), deckY });
      m.cyl(M.steel, 0.06, 0.06, 0.06, [s * 0.9, deckY + 0.03, d * (zEnd - 0.3)], 'y', 8);
    }
  // Railings: round the end platforms, up over the battery boxes to the cab, and a single top rail
  // on stanchions along the walkways.
  for (const s of [1, -1]) {
    railing(
      m,
      M,
      [
        [s * 0.6, zEnd - 0.06],
        [s * 1.5, zEnd - 0.06],
      ],
      deckY,
    );
    m.rod(M.safety, [s * 1.47, boxTop, 7.66], [s * 1.47, deckY + 1.02, 7.66], 0.02, 6);
    m.path(
      M.safety,
      [
        [s * 1.47, deckY + 1.0, 7.66],
        [s * 1.47, deckY + 1.55, 7.05],
        [s * 1.47, deckY + 1.55, cabFront + 0.02],
      ],
      0.02,
      6,
    );
    railing(
      m,
      M,
      [
        [s * 1.5, cabRear - 0.1],
        [s * 1.5, 2.2],
        [s * 1.5, 0.4],
        [s * 1.5, -1.4],
        [s * 1.5, -3.2],
        [s * 1.5, -5.0],
        [s * 1.5, -6.8],
        [s * 1.5, -zEnd + 0.06],
      ],
      deckY,
      { knee: false },
    );
    railing(
      m,
      M,
      [
        [s * 1.5, -zEnd + 0.06],
        [s * 0.6, -zEnd + 0.06],
      ],
      deckY,
    );
  }
  m.emit(body);
  const eye = recipe.driverEye;
  const interior = cabInterior(root, {
    style: 'aar',
    zFront: cabFront - 0.06,
    cabRear,
    floor: eye[1] - 1.45,
    hw: 1.46,
    eye,
    shell,
    label: 'MLN',
    seatColor: '#5b4637',
    lining: '#a9b3a4',
  });
  return {
    model: root,
    driverEye: eye,
    interior,
    headlamps: ditchLights(hw, deckY, zEnd),
    mount: mountData(eye, [hw + 0.25, 0.45, zEnd - 0.4], hw + 0.9),
  };
}

// --- MPI MP36PH-3C -------------------------------------------------------------------------------

/**
 * Skin of a rounded cab front as a grid of flat facets: `rows` are rings of points running from
 * the left side round the nose to the right. Cells named by `glazed(r, c)` become windows (a
 * painted frame, a rubber gasket and glass set back in it); every other cell takes
 * `paint(r, c)`. An inner skin `depth` metres in lines the cab, open at the same windows.
 */
function noseSkin(m, M, rows, { glazed, paint, inner, liner, lined, depth = 0.05, frame = 0.07 }) {
  const V = (p) => new T.Vector3(...p);
  const out = (list) => list.map((v) => v.toArray());
  for (let r = 0; r + 1 < rows.length; r++)
    for (let c = 0; c + 1 < rows[r].length; c++) {
      const quad = [rows[r][c], rows[r][c + 1], rows[r + 1][c + 1], rows[r + 1][c]].map(V);
      // Rows run left to right and upward: bottom edge × rising edge points into the cab.
      const n = quad[1]
        .clone()
        .sub(quad[0])
        .cross(quad[3].clone().sub(quad[0]))
        .negate()
        .normalize();
      if (n.lengthSq() === 0) continue;
      const normal = n.toArray(),
        inward = n.clone().negate().toArray();
      const back = (v, d = depth) => v.clone().addScaledVector(n, -d);
      if (!glazed(r, c)) {
        m.face(paint(r, c), out(quad), normal);
        if (lined(r)) inner.face(liner, out(quad.map((v) => back(v))), inward);
        continue;
      }
      const centre = quad.reduce((sum, v) => sum.add(v), new T.Vector3()).multiplyScalar(0.25);
      // Inset the opening evenly from each corner, whatever the pane's size.
      const hole = quad.map((v) => {
        const d = centre.clone().sub(v);
        return v.clone().addScaledVector(d, (frame * Math.SQRT2) / d.length());
      });
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        m.face(paint(r, c), out([quad[i], quad[j], hole[j], hole[i]]), normal);
        inner.face(liner, out([quad[i], quad[j], hole[j], hole[i]].map((v) => back(v))), inward);
        // Reveal between the two skins, and the gasket's proud lip.
        const middle = hole[i].clone().add(hole[j]).multiplyScalar(0.5);
        m.face(
          M.dark,
          out([hole[i], hole[j], back(hole[j]), back(hole[i])]),
          centre.clone().sub(middle).toArray(),
        );
        m.rod(M.dark, hole[i].toArray(), hole[j].toArray(), 0.014, 4);
      }
      m.face(M.glass, out(hole.map((v) => back(v, 0.02))), normal);
    }
}

export function mp36(recipe) {
  const M = railMaterials({
    body: recipe.color,
    stripe: recipe.stripe ?? '#2b4f86',
    accent: recipe.accent ?? '#c4493a',
  });
  const root = group('mpi-mp36ph-3c');
  const body = group('body');
  root.add(body);
  const m = new Mesher();
  const number = recipe.number ?? '901';
  const hw = 1.6,
    deckY = 1.3,
    skirt = 1.22,
    eave = 3.95,
    roof = 4.72,
    zEnd = recipe.length / 2,
    face = recipe.couplerLength / 2;
  const rear = -9.75,
    cabRear = 4.55;
  trucks(root, M, recipe, [1.37, -1.37], 'blomberg');
  frame(m, M, {
    hw: hw - 0.04,
    deckY,
    sillBottom: 1.12,
    zEnd,
    face,
    stripe: false,
    zSide: 8.5,
  });
  // The front pilot stands under the nose, narrower than the body.
  pilot(m, M, { dir: 1, zEnd, deckY: skirt + 0.02, hw: 1.42, sill: false, ditch: false });
  pilot(m, M, { dir: -1, zEnd, deckY: skirt + 0.02, hw: hw - 0.04, sill: false });
  m.span(M.frame, [-1.36, 1.0, 8.4], [1.36, skirt, zEnd - 0.05]);
  fuelTank(m, M, { hw: 1.38, y0: 0.34, y1: 1.12, z0: -3.9, z1: 1.9, r: 0.34 });
  // HEP and air equipment hung behind the front truck.
  for (const s of [1, -1]) {
    m.cyl(M.frame, 0.2, 0.2, 1.1, [s * 1.15, 0.86, 3.1], 'z', 12);
    m.box(M.frame, [0.5, 0.5, 0.7], [s * 1.15, 0.86, 2.15]);
  }

  // Cowl: upright sides, shoulders sloping in to a nearly flat roof, with the grilles and hatches
  // let into the shoulders.
  const cowl = [
    [hw, eave],
    [1.52, 4.1],
    [1.06, 4.58],
    [0.6, 4.69],
    [0, roof],
  ];
  const roofRear = 6.35;
  m.slab(
    M.body,
    [
      [-hw, skirt],
      [hw, skirt],
      ...cowl,
      ...cowl
        .slice(0, -1)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ],
    cabRear - rear,
    'xy',
    [0, 0, rear],
  );
  // Cab roof and sides ahead of the bulkhead, real openings for the side windows.
  const sideWin = [5.62, 6.72, 3.0, 3.72];
  const across = [
    ...cowl,
    ...cowl
      .slice(0, -1)
      .map(([x, y]) => [-x, y])
      .reverse(),
  ];
  m.slab(
    M.body,
    [...across, ...across.map(([x, y]) => [x * 0.975, y - 0.05]).reverse()],
    roofRear - cabRear,
    'xy',
    [0, 0, cabRear],
  );

  // Nose rings from sill to roof. Each is an ellipse in plan: `front` its centre, `side` where it
  // meets the flat of the side, both leaning back with height.
  const plan = [
    [1, 0],
    [0.965, 0.27],
    [0.86, 0.52],
    [0.5, 0.87],
    [0.0, 1],
  ];
  const ring = (y, front, side, w = hw) => {
    const half = plan.map(([u, v]) => [u * w, y, side + v * (front - side)]);
    return [
      ...half,
      ...half
        .slice(0, -1)
        .map(([x, yy, z]) => [-x, yy, z])
        .reverse(),
    ];
  };
  const levels = [
    [skirt, 9.84, 8.62],
    [1.95, 9.8, 8.6],
    [2.5, 9.68, 8.5],
    [2.56, 9.66, 8.48],
    [2.62, 9.64, 8.46],
    [3.12, 9.3, 8.12],
    [eave, 8.16, 6.85],
  ];
  const dome = (list) => [
    ...list,
    ...list
      .slice(0, -1)
      .map(([x, y, z]) => [-x, y, z])
      .reverse(),
  ];
  const rows = [
    ...levels.map(([y, f, s]) => ring(y, f, s)),
    dome([
      [1.585, 3.99, 6.6],
      [1.5, 4.16, 6.95],
      [1.18, 4.36, 7.25],
      [0.7, 4.45, 7.5],
      [0, 4.48, 7.58],
    ]),
    dome([
      [hw, eave + 0.01, roofRear],
      [1.52, 4.1, roofRear],
      [1.06, 4.58, roofRear],
      [0.6, 4.69, roofRear],
      [0, roof, roofRear],
    ]),
  ];
  const liner = cabMaterial('rail-cab-lining', '#b4b7b6');
  const inside = new Mesher();
  const last = rows[0].length - 2;
  noseSkin(m, M, rows, {
    glazed: (r, c) => r === 5 && c >= 2 && c <= last - 2,
    paint: (r) => (r === 1 ? M.stripe : r === 3 ? M.accent : M.body),
    inner: inside,
    liner,
    lined: (r) => r >= 5,
  });
  // Side walls between the cab bulkhead and the nose, following its slope.
  for (const s of [1, -1]) {
    m.slab(
      M.body,
      [[cabRear, skirt], ...levels.map(([y, , z]) => [z, y]), [roofRear, eave], [cabRear, eave]],
      0.05,
      'zy',
      [s > 0 ? hw : -hw + 0.05, 0, 0],
      [
        [
          [sideWin[0], sideWin[2]],
          [sideWin[1] + 0.32, sideWin[2]],
          [sideWin[1] - 0.12, sideWin[3]],
          [sideWin[0], sideWin[3]],
        ],
      ],
    );
    const x = s * (hw - 0.025);
    const opening = [
      [sideWin[2], sideWin[0]],
      [sideWin[2], sideWin[1] + 0.32],
      [sideWin[3], sideWin[1] - 0.12],
      [sideWin[3], sideWin[0]],
    ];
    m.face(
      M.glass,
      opening.map(([y, z]) => [x, y, z]),
      [s, 0, 0],
    );
    m.path(
      M.dark,
      opening.map(([y, z]) => [s * (hw + 0.002), y, z]),
      0.018,
      4,
      true,
    );
    m.box(M.dark, [0.03, sideWin[3] - sideWin[2], 0.035], [s * hw, 3.36, 6.18]);
    // Mirror at the window's front edge.
    m.box(M.frame, [0.14, 0.42, 0.04], [s * (hw + 0.14), 3.42, 6.9]);
    m.box(M.frame, [0.1, 0.03, 0.03], [s * (hw + 0.04), 3.42, 6.9]);
  }
  m.span(M.body, [-hw + 0.06, skirt, cabRear - 0.02], [hw - 0.06, eave + 0.1, cabRear + 0.04]);

  // Livery: a band with a pinstripe above it, carried round the nose by its own facets.
  const doorZ = [4.75, 5.4];
  for (const s of [1, -1]) {
    m.span(M.stripe, [s * hw - s * 0.003, 1.95, rear], [s * (hw + 0.004), 2.5, 8.6]);
    m.span(M.accent, [s * hw - s * 0.003, 2.56, rear], [s * (hw + 0.004), 2.62, 8.46]);
    sideText(m, M.lettering, number, s, s * (hw + 0.006), 2.225, 7.1, 0.36);
    sideText(m, M.lettering, 'MLN', s, s * (hw + 0.006), 2.225, -2.4, 0.4);
    // Cab door behind the side window, with steps and grab irons down past the rear wheel.
    for (const z of doorZ) m.box(M.dark, [0.012, 2.3, 0.016], [s * (hw + 0.004), 2.62, z]);
    m.box(M.dark, [0.012, 0.016, doorZ[1] - doorZ[0]], [s * (hw + 0.004), 3.77, 5.075]);
    m.box(M.dark, [0.014, 0.62, 0.34], [s * (hw + 0.003), 3.32, 5.075]);
    m.box(M.steel, [0.03, 0.12, 0.03], [s * (hw + 0.012), 2.7, 5.28]);
    for (const z of [doorZ[0] - 0.09, doorZ[1] + 0.09])
      m.rod(M.safety, [s * (hw + 0.06), 1.3, z], [s * (hw + 0.06), 3.5, z], 0.018, 6);
    for (let i = 0; i < 3; i++)
      m.span(
        M.steel,
        [s * (hw - 0.26), 0.42 + i * 0.32, doorZ[0] + 0.03],
        [s * (hw - 0.02), 0.46 + i * 0.32, doorZ[1] - 0.03],
      );
    for (const z of doorZ)
      m.span(M.frame, [s * (hw - 0.28), 0.36, z - 0.015], [s * hw, skirt, z + 0.015]);
    // Equipment louvres under the side window.
    grille(m, M, { x: s * hw, side: s, y0: 1.42, y1: 1.88, z0: 5.75, z1: 6.75, pitch: 0.09 });
    m.span(M.steel, [s * (hw - 0.01), skirt, rear], [s * (hw + 0.008), skirt + 0.05, 8.6]);
  }

  // Lamps: a headlight pair behind one dark panel under the windscreens, the number board low on
  // the centre line and a clear-and-red pair in a pod on each front corner.
  const at = (y) => {
    const i = Math.max(0, levels.findIndex(([v]) => v > y) - 1);
    const [y0, f0, s0] = levels[i],
      [y1, f1, s1] = levels[i + 1];
    const t = (y - y0) / (y1 - y0);
    return [f0 + (f1 - f0) * t, s0 + (s1 - s0) * t];
  };
  /** Frame standing on the nose facet between plan points `a` and `a + 1`, `t` along it. */
  const onNose = (y, a, t, s) => {
    const [f, side] = at(y);
    const [u, v] = [0, 1].map((k) => plan[a][k] + (plan[a + 1][k] - plan[a][k]) * t);
    const [f2, side2] = at(y + 0.1);
    const p = new T.Vector3(s * u * hw, y, side + v * (f - side)),
      up = new T.Vector3(s * u * hw, y + 0.1, side2 + v * (f2 - side2)).sub(p).normalize();
    const along = new T.Vector3(
      s * (plan[a][0] - plan[a + 1][0]) * hw,
      0,
      (plan[a][1] - plan[a + 1][1]) * (f - side),
    )
      .multiplyScalar(s)
      .normalize();
    const n = along.clone().cross(up).normalize();
    return new T.Matrix4().makeBasis(along, n.clone().cross(along), n).setPosition(p);
  };
  const lens = (matrix, x, y, r, material) => {
    m.geo(
      new T.CylinderGeometry(r + 0.022, r + 0.022, 0.05, 14)
        .rotateX(Math.PI / 2)
        .translate(x, y, 0.01),
      M.dark,
      matrix,
    );
    m.geo(
      new T.CylinderGeometry(r, r, 0.012, 14).rotateX(Math.PI / 2).translate(x, y, 0.04),
      material,
      matrix,
    );
  };
  const [centreZ] = at(2.8);
  const lean = Math.atan2(9.64 - 9.3, 3.12 - 2.62);
  const panel = new T.Matrix4()
    .makeTranslation(0, 2.83, centreZ - 0.05)
    .multiply(new T.Matrix4().makeRotationX(-lean));
  m.geo(new T.BoxGeometry(0.66, 0.32, 0.06), M.dark, panel);
  for (const x of [-0.14, 0.14]) lens(panel, x, 0, 0.085, M.lamp);
  const headlamps = [];
  for (const s of [1, -1]) {
    const pod = onNose(1.66, 2, 0.42, s);
    m.geo(
      new T.ShapeGeometry(
        new T.Shape(roundedRect(0, 0, 0.5, 0.25, 0.12, 3).map(([x, y]) => new T.Vector2(x, y))),
      ).translate(0, 0, 0.012),
      M.steel,
      pod,
    );
    lens(pod, s * 0.12, 0, 0.075, M.lamp);
    lens(pod, -s * 0.12, 0, 0.06, M.marker);
    headlamps.push(new T.Vector3(s * 0.12, 0, 0.05).applyMatrix4(pod).toArray());
  }
  // The board's narrow facets meet at the centre line: it stands proud of them.
  numberBoard(m, M, {
    text: number,
    x: 0,
    y: 1.66,
    z: at(1.66)[0] - 0.03,
    dir: 1,
    w: 0.46,
    h: 0.2,
  });
  m.box(M.steel, [1.5, 0.1, 0.05], [0, skirt + 0.07, 9.82]);
  // Wipers parked down the panes.
  for (const s of [1, -1])
    for (const [x0, x1] of [
      [0.66, 0.44],
      [1.0, 1.02],
    ]) {
      const [fa, sa] = at(3.82),
        [fb, sb] = at(3.3);
      const depth = (x) => Math.sqrt(Math.max(0, 1 - Math.pow(x / hw, 2)));
      m.rod(
        M.dark,
        [s * x0, 3.84, sa + depth(x0) * (fa - sa) + 0.02],
        [s * x1, 3.32, sb + depth(x1) * (fb - sb) + 0.02],
        0.011,
        4,
      );
    }

  // Cowl sides: engine-room doors, and the grilles and hatches in the roof shoulders.
  doorSeams(m, M, { hw, y0: 1.36, y1: 3.6, z0: -9.3, z1: 4.3, pitch: 1.7 });
  const shoulder = Math.atan2(4.58 - 4.1, 1.52 - 1.06),
    run = Math.hypot(0.46, 0.48);
  const slope = (s) =>
    new T.Matrix4()
      .makeTranslation(s * 1.29, 4.34, 0)
      .multiply(new T.Matrix4().makeRotationZ(-s * shoulder));
  for (const s of [1, -1]) {
    for (const [z0, z1, pitch] of [
      [-9.4, -7.1, 0.16],
      [-6.8, -4.5, 0.16],
      [-1.9, 0.3, 0.2],
      [2.3, 4.1, 0.16],
    ]) {
      m.geo(
        new T.BoxGeometry(run - 0.08, 0.02, z1 - z0).translate(0, 0.002, (z0 + z1) / 2),
        M.dark,
        slope(s),
      );
      for (let z = z0 + pitch / 2; z < z1; z += pitch)
        m.geo(new T.BoxGeometry(run - 0.1, 0.02, 0.03).translate(0, 0.016, z), M.frame, slope(s));
    }
    // A shallow louvre strip under the eaves over the cab bulkhead.
    grille(m, M, { x: s * hw, side: s, y0: 3.68, y1: 3.88, z0: 2.2, z1: 4.2, pitch: 0.06 });
  }
  for (const z of [-7.2, -8.7]) fan(m, M, { y: roof - 0.07, z, r: 0.55 });
  fan(m, M, { y: roof - 0.07, z: -0.8, r: 0.45 });
  for (const z of [-3.2, 1.4]) {
    m.box(M.frame, [0.34, 0.1, 0.7], [0, roof - 0.01, z]);
    m.box(M.dark, [0.26, 0.02, 0.6], [0, roof + 0.045, z]);
  }
  roofGear(m, M, { x: 0, y: roof - 0.14, z: 3.4 });
  // Rear end: door, headlights, number board, marker lights.
  for (const x of [-0.42, 0.42]) m.box(M.dark, [0.016, 2.0, 0.012], [x, 2.6, rear - 0.004]);
  m.box(M.dark, [0.84, 0.016, 0.012], [0, 3.6, rear - 0.004]);
  m.box(M.dark, [0.5, 0.5, 0.012], [0, 3.15, rear - 0.004]);
  for (const x of [-0.12, 0.12]) headlight(m, M, { x, y: 4.3, z: rear, dir: -1, r: 0.09 });
  numberBoard(m, M, { text: number, x: 0, y: 3.9, z: rear, dir: -1, w: 0.5, h: 0.17 });
  for (const x of [-1.3, 1.3]) m.cyl(M.marker, 0.06, 0.06, 0.04, [x, 3.8, rear - 0.02], 'z', 10);
  for (const s of [1, -1])
    m.rod(M.safety, [s * 0.55, 1.7, rear - 0.08], [s * 0.55, 3.3, rear - 0.08], 0.018, 6);

  const eye = recipe.driverEye;
  const floor = eye[1] - 1.45;
  // Lining: side walls below and round the windows, ceiling, bulkhead and the ledge between the
  // desk and the glass.
  const lw = hw - 0.055;
  for (const s of [1, -1])
    inside.slab(
      liner,
      [
        [cabRear + 0.05, floor],
        [8.3, floor],
        [8.4, 2.62],
        [8.07, 3.12],
        [6.8, eave],
        [cabRear + 0.05, eave],
      ],
      0.012,
      'zy',
      [s > 0 ? lw : -lw + 0.012, 0, 0],
      [
        [
          [sideWin[0], sideWin[2]],
          [sideWin[1] + 0.32, sideWin[2]],
          [sideWin[1] - 0.12, sideWin[3]],
          [sideWin[0], sideWin[3]],
        ],
      ],
    );
  inside.slab(
    liner,
    [
      ...across.map(([x, y]) => [x * 0.965, y - 0.06]),
      ...across.map(([x, y]) => [x * 0.955, y - 0.075]).reverse(),
    ],
    roofRear + 0.03 - cabRear,
    'xy',
    [0, 0, cabRear],
  );
  inside.span(liner, [-lw, floor, cabRear + 0.04], [lw, eave + 0.2, cabRear + 0.055]);
  inside.face(
    liner,
    [
      [-1.5, 3.0, 8.38],
      [1.5, 3.0, 8.38],
      [1.32, 3.0, 8.7],
      [0.78, 3.0, 9.15],
      [0, 3.0, 9.3],
      [-0.78, 3.0, 9.15],
      [-1.32, 3.0, 8.7],
    ],
    [0, 1, 0],
  );
  inside.span(liner, [-1.5, floor, 8.38], [1.5, 3.0, 8.4]);
  m.emit(body);
  const interior = cabInterior(root, {
    style: 'desktop',
    zFront: 8.4,
    cabRear,
    floor,
    hw: 1.52,
    eye,
    label: 'MLN',
    lining: '#b4b7b6',
    seatColor: '#38465a',
    linedBy: inside,
  });
  return {
    model: root,
    driverEye: eye,
    interior,
    headlamps,
    mount: mountData(eye, [hw + 0.2, 0.45, 5.075], hw + 0.9),
  };
}
