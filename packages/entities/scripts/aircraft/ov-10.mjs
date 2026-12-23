/** North American Rockwell OV-10A Bronco, unarmed: twin booms, tandem greenhouse cockpit.
 * Contours are hand-authored in metres from published dimensions (12.19 m span, 12.67 m length,
 * 4.62 m height, 27.03 m2 wing, 2.59 m three-blade propellers) and public-domain USAF/USMC
 * photographs; see the Bronco entry in AIRCRAFT-EXPANSION.md. Sponsons are faired: no guns,
 * racks or stores. Model z = 4.6 - s, where s is metres aft of the nose tip; z 0 is the centre
 * of mass, ahead of the main wheels.
 */
import { cockpitBulkhead, cockpitLiner, skinSection, wallAt } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  engineMasterGeometry,
  flapSelectorGeometry,
  gearHandleGeometry,
  lathe,
  loftUp,
  parkingBrakeGeometry,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  stickGeometry,
  switchGeometry,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import {
  artBox,
  artText,
  consolePanels,
  controlPanel,
  hood,
  padSection,
  sweep,
} from './console-panels.mjs';
import { consoleShelf } from './fighter-tub.mjs';
import { fuelSignals, instrumentGeometry, POUNDS } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
  fittedFloor,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';
import { breakers, CONSOLE, GULL } from './us-fighter-kit.mjs';

const Z0 = 4.6,
  zs = (s) => Z0 - s,
  SILL = 1.9;

export const ov10Frame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.58,
  cy: 2.05,
  ry: 0.8,
  cabinZ: 2.55,
  cabinWidth: 1,
  // Front ejection seat, over the stick; the rear seat is raised for the observer's view.
  eye: [0, 2.3, 2.55],
  rearEye: [0, 2.46, 1.3],
  panelZ: 3.18,
  floor: 1.12,
});

/** A tyre with rounded shoulders on a dished rim, the axle along X through `at`. */
function wheel(d, at, r, w, tyre, rim) {
  const lathe = (points, segments) =>
    new T.LatheGeometry(
      points.map(([x, y]) => new T.Vector2(x, y)),
      segments,
    ).rotateZ(Math.PI / 2);
  d.add(
    lathe(
      [
        [r * 0.62, -w * 0.5],
        [r * 0.88, -w * 0.5],
        [r * 0.97, -w * 0.4],
        [r, -w * 0.2],
        [r, w * 0.2],
        [r * 0.97, w * 0.4],
        [r * 0.88, w * 0.5],
        [r * 0.62, w * 0.5],
      ],
      20,
    ),
    tyre,
    at,
  );
  for (const side of [-1, 1]) {
    const mirror = (points) => (side > 0 ? points : points.map(([x, y]) => [x, -y]).reverse());
    d.add(
      lathe(
        mirror([
          [r * 0.62, w * 0.5],
          [r * 0.58, w * 0.32],
          [r * 0.26, w * 0.32],
          [r * 0.18, w * 0.44],
          [0.001, w * 0.46],
        ]),
        16,
      ),
      rim,
      at,
    );
  }
}

/** A symmetric fin section lofted through ribs [y, front z, back z, half thickness]. */
function fin(d, ribs, material) {
  const rings = ribs.map(([y, front, back, half]) => {
    const c = front - back,
      right = [
        [half * 0.35, front],
        [half, front - c * 0.3],
        [half * 0.6, front - c * 0.72],
        [half * 0.12, back],
      ];
    return [...right, ...[...right].reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x, y, z]);
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < 8; j++) {
      const q = [rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % 8], rings[i][(j + 1) % 8]],
        mid = (k) => q.reduce((sum, p) => sum + p[k], 0) / 4,
        axis = (ribs[i][1] + ribs[i][2] + ribs[i + 1][1] + ribs[i + 1][2]) / 4;
      quad(d, ...q, material, [mid(0), 0, mid(2) - axis]);
    }
  sheet(d, rings[0], material, [0, -1, 0]);
  sheet(d, rings.at(-1), material, [0, 1, 0]);
}

/** Rounded-rectangle section: half width w, belly yb, waist yc, roof yt (16 points, top first). */
function podRing(w, yb, yc, yt) {
  const n = 2.6;
  return Array.from({ length: 16 }, (_, j) => {
    const a = (j * Math.PI) / 8,
      s = Math.sin(a),
      c = Math.cos(a);
    return [
      w * Math.sign(s) * Math.pow(Math.abs(s), 2 / n),
      yc + (c >= 0 ? yt - yc : yc - yb) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
    ];
  });
}

// Canopy cross-section template (x of the sill half width, y of the sill-to-roof height), from
// the left sill over the roof: the side panels bulge outboard for the downward view.
const CANOPY = [
  [1, 0],
  [1.08, 0.17],
  [1.1, 0.37],
  [1.05, 0.59],
  [0.9, 0.79],
  [0.62, 0.93],
  [0.31, 0.99],
  [0, 1],
];
const canopyArc = (w, top) =>
  [
    ...CANOPY,
    ...CANOPY.slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ].map(([x, y]) => [x * w, SILL + y * (top - SILL)]);

export function buildOV10(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Bronco-gray', s.color ?? '#a2a79f', { side: T.DoubleSide }),
    accent = mat('Bronco-antiglare', s.accent ?? '#2c3134', { side: T.DoubleSide }),
    frame = mat('Bronco-canopy-frame', '#3a4044', { side: T.DoubleSide }),
    metal = mat('Bronco-alloy', '#aab1b3', { metalness: 0.7, roughness: 0.38 }),
    oleo = mat('Bronco-oleo', '#d4d8da', { metalness: 0.85, roughness: 0.2 }),
    dark = mat('Bronco-intake', '#22282b', { side: T.DoubleSide }),
    rubber = mat('Bronco-tyres', '#1b1f21', { roughness: 0.9 }),
    blade = mat('Bronco-propeller', '#25292b'),
    tip = mat('Bronco-prop-tip', '#c4462f'),
    glass = mat('Bronco-glazing', '#9fbfca', {
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.1,
    });
  const d = detailKit(root, 'Bronco-shell'),
    bindings = [],
    rotors = [],
    enginePoints = [];

  // ---- Fuselage pod: [s, half width, belly, waist, roof]. Between the windshield base
  // (s 1.25) and the canopy end (s 4.25) the waist is the canopy sill and the roof is glazing.
  const stations = [
    [0, 0.05, 1.5, 1.56, 1.62],
    [0.07, 0.22, 1.3, 1.56, 1.79],
    [0.25, 0.37, 1.12, 1.58, 1.93],
    [0.65, 0.47, 1.02, 1.64, 2.0],
    [1.25, 0.52, 1.0, SILL, 2.04],
    [1.8, 0.56, 0.98, SILL, 2.1],
    [2.6, 0.58, 0.98, SILL, 2.1],
    [3.4, 0.58, 1.0, SILL, 2.1],
    [4.25, 0.58, 1.02, SILL, 2.66],
    [5.2, 0.58, 1.05, SILL, 2.7],
    [6.2, 0.55, 1.12, 1.92, 2.66],
    [7.0, 0.45, 1.32, 2.0, 2.5],
    [7.7, 0.29, 1.6, 2.04, 2.32],
    [8.0, 0.1, 1.86, 2.02, 2.14],
  ];
  const rings = stations.map(([u, w, yb, yc, yt]) => ({
    z: zs(u),
    points: podRing(w, yb, yc, yt),
  }));
  const top = (j) => j <= 3 || j >= 12;
  const open = (i) => i >= 4 && i <= 7;
  // Anti-glare panel on the nose ahead of the windshield, as a separate dark band.
  const glare = (i, j) => (i === 2 || i === 3) && (j <= 1 || j >= 15);
  loft(d, rings, paint, { skip: (i, j) => (open(i) && top(j)) || glare(i, j) });
  loft(d, rings, accent, { caps: false, skip: (i, j) => !glare(i, j) });
  const podAt = (u) => {
    for (let i = 0; i < stations.length - 1; i++)
      if (u >= stations[i][0] && u <= stations[i + 1][0]) {
        const t = (u - stations[i][0]) / (stations[i + 1][0] - stations[i][0]);
        return stations[i].map((v, k) => v + (stations[i + 1][k] - v) * t);
      }
    return stations.at(-1);
  };
  // Half width of the pod's lower section at station u and height y: the superellipse podRing
  // draws (the lofted facets lie up to 2 cm inside it).
  const podHalf = (u, y) => {
    const [, w, yb, yc] = podAt(u),
      c = Math.min(1, Math.max(0, (yc - y) / (yc - yb)));
    return w * Math.pow(1 - Math.pow(c, 2.6), 1 / 2.6);
  };

  // ---- Greenhouse canopy: windshield, front and rear cockpits, bulged side panels.
  const canopyStations = [
    [1.25, 2.04],
    [1.45, 2.32],
    [1.65, 2.52],
    [1.86, 2.66],
    [2.7, 2.72],
    [3.5, 2.78],
    [4.05, 2.8],
    [4.25, 2.78],
  ].map(([u, yTop]) => ({ u, z: zs(u), arc: canopyArc(podAt(u)[1], yTop) }));
  for (let i = 0; i < canopyStations.length - 1; i++) {
    const a = canopyStations[i],
      b = canopyStations[i + 1];
    for (let k = 0; k < a.arc.length - 1; k++)
      quad(
        d,
        [...a.arc[k], a.z],
        [...b.arc[k], b.z],
        [...b.arc[k + 1], b.z],
        [...a.arc[k + 1], a.z],
        glass,
        [(a.arc[k][0] + a.arc[k + 1][0]) / 2, (a.arc[k][1] + a.arc[k + 1][1]) / 2 - SILL, 0.2],
      );
  }
  // Frames: windshield base and arch, the hoop between the cockpits, the rear hoop and the sill
  // rails. The windshield centre panel is unbroken, so the pilot's sightline has no post.
  for (const i of [0, 3, 4, 6, 7])
    outline(
      d,
      canopyStations[i].arc.map(([x, y]) => [x, y, canopyStations[i].z]),
      i === 0 ? 0.02 : 0.012,
      frame,
      false,
    );
  for (const k of [0, 4, 10, 14])
    outline(
      d,
      canopyStations.map(({ arc, z }) => [arc[k][0], arc[k][1], z]),
      k === 0 || k === 14 ? 0.016 : 0.008,
      frame,
      false,
    );
  // Windshield base frame: the canopy's base arc bulges outboard of the nose's last ring, which
  // left a crescent opening at each corner of the coaming (sky showed past the panel's top
  // corners from the front seat). Close it with the frame.
  {
    const base = canopyStations[0],
      ring = rings[4].points;
    sheet(
      d,
      [
        ...base.arc.map(([x, y]) => [x, y, base.z]),
        ...[12, 13, 14, 15, 0, 1, 2, 3, 4].map((j) => [ring[j][0], ring[j][1], base.z]),
      ],
      frame,
      [0, 0, 1],
    );
  }
  // Door frames of the two side-opening panels, on both sides.
  for (const k of [2, 12])
    for (const [a, b] of [
      [3, 4],
      [4, 6],
    ])
      outline(
        d,
        [canopyStations[a], canopyStations[b]].map(({ arc, z }) => [arc[k][0], arc[k][1], z]),
        0.009,
        frame,
        false,
      );
  // The canopy's aft end closes against the wing root fairing.
  {
    const end = canopyStations.at(-1),
      ring = rings[8].points,
      roof = [13, 14, 15, 0, 1, 2, 3].map((j) => ring[j]);
    sheet(
      d,
      [...end.arc.map(([x, y]) => [x, y, end.z]), ...roof.map(([x, y]) => [x, y, end.z])],
      paint,
      [0, 0, -1],
    );
  }

  // ---- Faired sponsons (stub wings) on the lower fuselage: no guns, racks or stores.
  const sponson = [
      [0.45, 1.2, zs(3.25), zs(6.0), 0.085],
      [1.5, 1.04, zs(3.55), zs(5.85), 0.06],
      [1.56, 1.035, zs(3.75), zs(5.75), 0.035],
    ],
    // The sponson's own section [x, y, front, back, half] at span x of its inner panel, and its
    // skin there at station z as `wing` draws it: the upper skin at full height a quarter of the
    // way back and 0.52 of it at three quarters, the lower skin at -0.65 and -0.36.
    sponsonAt = (x) => {
      const t = (x - sponson[0][0]) / (sponson[1][0] - sponson[0][0]);
      return sponson[0].map((v, k) => v + (sponson[1][k] - v) * t);
    },
    sponsonSkin = (x, z, lower = false) => {
      const [, y, front, back, half] = sponsonAt(x),
        g = Math.min(1, Math.max(0, (front - z) / (front - back))),
        [fore, aft] = lower ? [-0.65, -0.36] : [1, 0.52];
      return (
        y +
        half *
          (g < 0.25
            ? (fore * g) / 0.25
            : g < 0.75
              ? fore + ((aft - fore) * (g - 0.25)) / 0.5
              : (aft * (1 - g)) / 0.25)
      );
    },
    quarter = (x) => {
      const [, , front, back] = sponsonAt(x);
      return [x, front - (front - back) * 0.25];
    };
  for (const side of [-1, 1]) {
    wing(
      d,
      sponson.map(([x, ...section]) => [side * x, ...section]),
      paint,
    );
    // Faired-over gun bay doors: the seam lies on the sponson's upper skin, bent over its
    // quarter-chord ridge. It was drawn at two fixed heights, 3 to 9 cm above the tapering skin.
    outline(
      d,
      [
        [0.62, zs(3.7)],
        [1.25, zs(3.85)],
        quarter(1.25),
        [1.25, zs(4.9)],
        [0.62, zs(5.05)],
        quarter(0.62),
      ].map(([x, z]) => [side * x, sponsonSkin(x, z) + 0.003, z]),
      0.004,
      frame,
    );
    // Root fillet over the aft half: both skins run on inboard at their own height, 3 cm into
    // the pod's side. The pod's belly rises behind the cockpit, so from mid chord back the root
    // rib stood 3 to 9 cm out from the pod with sky between.
    const root = sponson[0][0],
      fillet = [4.9, 5.2, 5.3125, 5.55, 5.8, 6].map((u) =>
        [false, true].map((lower) => {
          const y = sponsonSkin(root, zs(u), lower);
          return [podHalf(u, y) - 0.03, y, zs(u)];
        }),
      );
    for (let i = 0; i < fillet.length - 1; i++)
      for (const k of [0, 1]) {
        const [xa, ya, za] = fillet[i][k],
          [xb, yb, zb] = fillet[i + 1][k];
        quad(
          d,
          [side * root, ya, za],
          [side * root, yb, zb],
          [side * xb, yb, zb],
          [side * xa, ya, za],
          paint,
          [0, k ? -1 : 1, 0],
        );
      }
  }
  // Boarding step on the left: its strut leans in to a root 5 cm inside the lower side skin. It
  // hung straight down 0.2 m outboard of the rounded lower pod, touching nothing.
  d.rod([podHalf(2.3, 1.32) - 0.05, 1.32, zs(2.3)], [0.6, 0.62, zs(2.3)], 0.02, metal);
  d.box([0.2, 0.025, 0.12], [0.6, 0.62, zs(2.3)], metal);

  // ---- Wing: constant 2.22 m chord, no dihedral, 15 % section; rounded tips. Flaps inboard and
  // outboard of the booms; ailerons outboard.
  const WY = 2.78,
    LE = zs(4.0),
    TE = zs(6.22),
    HINGE = zs(5.65),
    TIP = 6.095;
  wing(
    d,
    [
      [TIP, WY + 0.01, LE - 0.12, HINGE + 0.03, 0.1],
      [TIP - 0.12, WY, LE - 0.02, HINGE, 0.17],
      [-(TIP - 0.12), WY, LE - 0.02, HINGE, 0.17],
      [-TIP, WY + 0.01, LE - 0.12, HINGE + 0.03, 0.1],
    ],
    paint,
  );
  // Fixed trailing edge over the fuselage and behind each nacelle.
  for (const [a, b] of [
    [-0.62, 0.62],
    [1.82, 2.58],
    [-2.58, -1.82],
  ])
    wing(
      d,
      [
        [b, WY, HINGE, TE, 0.05],
        [a, WY, HINGE, TE, 0.05],
      ],
      paint,
    );
  const surfaces = [];
  for (const side of [-1, 1]) {
    for (const [kind, a, b] of [
      ['flap', 0.62, 1.82],
      ['flap', 2.58, 4.3],
      ['aileron', 4.32, 5.95],
    ]) {
      const name = `Bronco-${kind}-${side > 0 ? 'left' : 'right'}-${a < 2 ? 'inner' : 'outer'}`,
        g = group(root, kind === 'aileron' ? `Bronco-aileron-${side}` : name, [
          side * a,
          WY,
          HINGE,
        ]),
        gd = detailKit(g, `${g.name}-skin`);
      wing(
        gd,
        [
          [0, 0, 0, TE - HINGE, 0.045],
          [side * (b - a), 0, 0, TE - HINGE, 0.045],
        ],
        paint,
      );
      gd.finish();
      surfaces.push(g.name);
      bindings.push({
        node: g.name,
        source: kind === 'flap' ? 'flapPosition' : 'rollInput',
        property: 'rotation',
        axis: 'x',
        scale: kind === 'flap' ? -0.7 : -side * 0.3,
      });
    }
    ellipsoid(
      d,
      [side * (TIP - 0.02), WY, LE - 0.55],
      [0.05, 0.04, 0.09],
      side > 0 ? d.red : d.green,
      10,
    );
    // Pitot-static boom on the left wing tip's leading edge is not on the A; a static port strip.
    for (let x = 0.7; x < TIP - 0.2; x += 0.6)
      d.box([0.004, 0.003, 0.02], [side * x, WY + 0.155, LE - 0.55], metal);
  }

  // ---- Nacelles and tail booms, one continuous loft each. Main wheels stow in the deep boom
  // section behind the nacelle; T76 intakes sit under the spinners.
  const BOOM = 2.2,
    THRUST_Y = 2.28,
    PROP_S = 2.95;
  const boom = [
    [3.0, 0.27, 2.0, 2.56],
    [3.25, 0.33, 1.9, 2.66],
    // Deep enough over the main-gear bay (u 4.95-7.0) to stow the 0.74 m wheel and its trailing
    // link; the thinner booms left the tyre shoulders and the link poking out with the gear up.
    [3.9, 0.35, 1.84, 2.7],
    [5.2, 0.36, 1.82, 2.72],
    [6.2, 0.36, 1.82, 2.74],
    [7.0, 0.33, 1.86, 2.72],
    [7.6, 0.25, 2.06, 2.65],
    [8.8, 0.2, 2.2, 2.6],
    [10.4, 0.17, 2.25, 2.6],
    [11.6, 0.15, 2.28, 2.6],
    [12.3, 0.11, 2.32, 2.56],
    [12.55, 0.04, 2.4, 2.5],
  ];
  const boomRings = boom.map(([u, w, yb, yt]) => ({
    z: zs(u),
    points: Array.from({ length: 16 }, (_, j) => {
      const a = (j * Math.PI) / 8,
        c = (yb + yt) / 2,
        h = (yt - yb) / 2;
      return [w * Math.sin(a), c + h * Math.cos(a) * (Math.cos(a) < 0 ? 1 : 0.96)];
    }),
  }));
  for (const [i, side] of [1, -1].entries()) {
    const x = side * BOOM;
    loft(
      d,
      boomRings.map((r) => ({ z: r.z, points: r.points.map(([px, py]) => [px + x, py]) })),
      paint,
    );
    // Main gear bay: a dark slot under the boom, open while the gear is down. A pair of doors
    // hinged on the slot's edges closes it once the gear is up (it stayed an open black slot in
    // flight).
    sheet(
      d,
      [
        [x + 0.15, 1.843, zs(4.95)],
        [x - 0.15, 1.843, zs(4.95)],
        [x - 0.15, 1.878, zs(7.0)],
        [x + 0.15, 1.878, zs(7.0)],
      ],
      dark,
      [0, -1, 0],
    );
    for (const edge of [-1, 1]) {
      const door = group(root, `Bronco-bay-door-${i + 1}-${edge > 0 ? 'outer' : 'inner'}`, [
          x + side * edge * 0.15,
          1.837,
          zs(4.95),
        ]),
        dd = detailKit(door, door.name),
        w = -side * edge * 0.149;
      quad(dd, [0, 0, 0], [w, 0, 0], [w, 0.035, -2.05], [0, 0.035, -2.05], paint, [0, -1, 0]);
      dd.finish();
      const open = side * edge * 1.45;
      bindings.push({
        node: door.name,
        source: 'gear',
        property: 'rotation',
        axis: 'z',
        keys: [
          [0, 0],
          [0.2, open],
          [1, open],
        ],
      });
    }
    // Exhaust on the outboard side of the nacelle, above the wing's lower surface line.
    const ex = group(root, `Bronco-exhaust-${i}`, [x + side * 0.32, 2.42, zs(4.55)]);
    ex.rotation.y = side * 0.35;
    const exd = detailKit(ex, ex.name);
    exd.add(new T.CylinderGeometry(0.075, 0.09, 0.32, 14, 1, true).rotateX(Math.PI / 2), metal);
    exd.add(new T.CircleGeometry(0.07, 14).rotateY(Math.PI), dark, [0, 0, -0.14]);
    exd.finish();
    // Cowling panel lines, on the loft's own sections (below the wing's lower surface).
    for (const k of [2, 3])
      outline(
        d,
        boomRings[k].points
          .filter(([, py]) => py < WY - 0.13)
          .map(([px, py]) => [x + px * 1.012, py, boomRings[k].z]),
        0.003,
        frame,
        false,
      );
    const eg = group(root, `engine-${i + 1}`, [x, THRUST_Y, zs(PROP_S)]),
      nd = detailKit(eg, `Bronco-cowl-${i}`);
    // Chin intake under the spinner: a lipped, dark mouth.
    const mouth = Array.from({ length: 18 }, (_, j) => {
      const a = (j * Math.PI * 2) / 18;
      return [Math.cos(a) * 0.15, -0.24 + Math.sin(a) * 0.075, -0.04];
    });
    sheet(nd, mouth, dark, [0, 0, 1]);
    outline(nd, mouth, 0.016, paint);
    nd.box([0.5, 0.04, 0.04], [0, 0.27, -0.04], paint);
    nd.finish();
    const hand = side > 0 ? 1 : -1;
    const prop = group(eg, `Bronco-propeller-${i}`, [0, 0, 0.04]),
      pd = detailKit(prop, prop.name);
    pd.add(
      new T.LatheGeometry(
        Array.from({ length: 10 }, (_, k) => {
          const t = k / 9;
          return new T.Vector2(0.2 * Math.pow(1 - t * t, 0.7), t * 0.5);
        }),
        24,
      ).rotateX(Math.PI / 2),
      metal,
    );
    for (let j = 0; j < 3; j++) {
      const b = group(prop, `Bronco-blade-${i}-${j}`);
      b.rotation.z = (j * Math.PI * 2) / 3;
      const bd = detailKit(b, b.name),
        pts = [
          [0.15, -0.06, 0],
          [0.5, -0.12, 0.02],
          [1.1, -0.1, 0.01],
          [1.285, -0.06, 0],
          [1.295, 0.02, 0],
          [1.2, 0.08, -0.01],
          [0.62, 0.12, -0.02],
          [0.15, 0.06, 0],
        ].map(([px, py, pz]) => [px, py * hand, pz]);
      sheet(bd, pts, blade, [0, 0, 1]);
      sheet(
        bd,
        pts.map((q) => [q[0], q[1], q[2] - 0.022]),
        blade,
        [0, 0, -1],
      );
      bd.box([0.17, 0.17, 0.026], [1.2, 0.01 * hand, -0.011], tip);
      bd.rod([0.05, 0, -0.011], [0.2, 0, -0.011], 0.05, metal);
      bd.finish();
    }
    pd.finish();
    enginePoints.push({ id: eg.name, position: [x, THRUST_Y, zs(PROP_S)] });
    rotors.push({ node: prop.name, axis: 'z', multiplier: hand, engine: eg.name });
  }

  // ---- Twin fins and rudders on the boom ends; the tailplane sits on top of both fins.
  const lean = Math.atan2(0.24, 2.1),
    hingeLength = Math.hypot(0.24, 2.1);
  for (const side of [-1, 1]) {
    const x = side * BOOM,
      fd = detailKit(
        group(root, `Bronco-fin-${side > 0 ? 'left' : 'right'}`, [x, 0, 0]),
        `Bronco-fin-${side}`,
      );
    fin(
      fd,
      [
        [2.5, zs(10.55), zs(12.0), 0.065],
        [3.0, zs(10.78), zs(12.06), 0.06],
        [4.0, zs(11.24), zs(12.18), 0.05],
        [4.5, zs(11.47), zs(12.24), 0.045],
      ],
      paint,
    );
    // Dorsal fillet where the fin leading edge meets the boom.
    fin(
      fd,
      [
        [2.52, zs(9.9), zs(10.9), 0.05],
        [2.78, zs(10.66), zs(10.95), 0.03],
      ],
      paint,
    );
    fd.finish();
    const rudder = group(root, `Bronco-rudder-hinge-${side}`, [x, 2.4, zs(12.0)]);
    rudder.rotation.x = -lean;
    const moving = group(rudder, `Bronco-rudder-${side > 0 ? 'left' : 'right'}`),
      rd = detailKit(moving, `${moving.name}-skin`);
    fin(
      rd,
      [
        [0, 0, -0.42, 0.04],
        [hingeLength, 0, -0.42, 0.034],
      ],
      paint,
    );
    rd.finish();
    bindings.push({
      node: moving.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.4,
    });
    // Formation light strip and the fin-tip position light.
    d.box([0.006, 0.4, 0.04], [x + side * 0.05, 3.4, zs(11.6)], d.green);
  }
  const STAB_Y = 4.53;
  wing(
    d,
    [
      [2.34, STAB_Y, zs(11.42), zs(12.26), 0.08],
      [-2.34, STAB_Y, zs(11.42), zs(12.26), 0.08],
    ],
    paint,
  );
  const elevator = group(root, 'Bronco-elevator', [0, STAB_Y, zs(12.26)]),
    ed = detailKit(elevator, 'Bronco-elevator-skin');
  wing(
    ed,
    [
      [2.34, 0, 0, -0.41, 0.035],
      [-2.34, 0, 0, -0.41, 0.035],
    ],
    paint,
  );
  ed.finish();
  bindings.push({
    node: elevator.name,
    source: 'pitchInput',
    property: 'rotation',
    axis: 'x',
    scale: 0.35,
  });

  // ---- Landing gear. Trailing-link nose leg folds forward into the nose; the long main legs
  // fold aft into the booms. `gear` is 1 when down.
  for (const [index, x, pivot, wheelAt, r, retract] of [
    [0, 0, [1.3, zs(1.75)], [0.28, zs(1.88)], 0.28, -1.72],
    [1, BOOM, [2.29, zs(4.65)], [0.37, zs(5.35)], 0.37, 1.2],
    [2, -BOOM, [2.29, zs(4.65)], [0.37, zs(5.35)], 0.37, 1.2],
  ]) {
    const g = group(root, `Bronco-gear-${index}`, [x, pivot[0], pivot[1]]),
      gd = detailKit(g, g.name),
      axle = [0, wheelAt[0] - pivot[0], wheelAt[1] - pivot[1]],
      // Main trailing links are short enough to fold up inside the boom with the wheel.
      knee = [0, axle[1] + r * (index ? 0.45 : 0.75), axle[2] + (index ? 0.42 : 0.24)];
    // The nose leg's pivot is above the front cockpit's floor: draw it from under the floor, or
    // its top stands beside the stick.
    const head = index ? 0.05 : -0.2;
    gd.rod([0, head, 0], [0, knee[1] + 0.25, knee[2]], index ? 0.075 : 0.05, metal);
    gd.rod([0, knee[1] + 0.3, knee[2]], knee, index ? 0.055 : 0.04, oleo);
    for (const side of [-1, 1]) {
      const off = side * (index ? 0.16 : 0.12);
      gd.rod([off, knee[1], knee[2]], [off, axle[1], axle[2]], index ? 0.04 : 0.03, metal);
    }
    gd.rod(
      [-(index ? 0.17 : 0.13), knee[1], knee[2]],
      [index ? 0.17 : 0.13, knee[1], knee[2]],
      0.035,
      metal,
    );
    gd.rod(
      [-(index ? 0.17 : 0.13), axle[1], axle[2]],
      [index ? 0.17 : 0.13, axle[1], axle[2]],
      0.03,
      metal,
    );
    // Drag brace back up into the bay.
    gd.rod(
      [0, Math.min(-0.05, head), index ? -0.55 : 0.32],
      [0, knee[1] + 0.4, knee[2]],
      0.025,
      metal,
    );
    wheel(gd, axle, r, index ? 0.25 : 0.19, rubber, metal);
    if (!index)
      // Nose leg door, carried on the leg, up to the belly.
      gd.box([0.02, 0.38, 0.26], [0.16, -0.38, 0.02], paint);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: 'x',
      offset: retract,
      scale: -retract,
    });
    if (index)
      bindings.push({
        node: g.name,
        source: 'gear',
        property: 'position',
        axis: 'y',
        keys: [
          [0, 0.04],
          [1, 0],
        ],
      });
  }

  // ---- Small fittings: nose pitot, antennas, step, lights.
  d.rod([0, 1.56, zs(-0.02)], [0, 1.56, zs(-0.32)], 0.011, metal);
  d.rod([0, 1.56, zs(-0.02)], [0, 1.56, zs(0.1)], 0.022, metal);
  // The whip, the belly blades and the belly beacon are rooted in the pod's own roof and keel
  // lines. They were drawn at fixed heights: the whip 12 cm above the roof behind the wing, the
  // aft blade 9 cm and the beacon 3 cm under the rising belly.
  const whip = podAt(6.6)[4] - 0.03;
  d.rod([0, whip, zs(6.6)], [0, whip + 0.65, zs(6.95)], 0.008, dark);
  for (const u of [3.8, 5.6]) {
    const keel = podAt(u)[2];
    d.rod([0, keel + 0.03, zs(u)], [0, keel - 0.14, zs(u) - 0.08], 0.01, dark);
  }
  d.box([0.08, 0.02, 0.18], [0, podAt(4.6)[2] - 0.005, zs(4.6)], d.red);
  d.finish();

  const interior = broncoCockpit(root, { paint, accent, frame, metal, dark }, rings);
  cleanGeometry(root);
  return {
    root,
    frame: ov10Frame(),
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

const RATED_SHAFT_W = 533000;

/** A Bronco power lever: a flat lever under a tall, slightly flared grip; the outboard (engine 1)
 * grip carries the microphone and flap-trim thumb switches on its outboard face. */
function powerLever(kit, P, height, outboard) {
  kit.add(place(roundedBox([0.007, height, 0.014], 0.002, 1), [0, height / 2, 0.004]), P.alloy);
  const g = loftUp([
    { y: 0, points: contour(0, 0, 0.008, 0.013, 16, 2.4) },
    { y: 0.012, points: contour(0, -0.002, 0.0105, 0.018, 16, 2.4) },
    { y: 0.034, points: contour(0, -0.004, 0.011, 0.02, 16, 2.6) },
    { y: 0.046, points: contour(0, -0.004, 0.0095, 0.017, 16, 2.4) },
    { y: 0.051, points: contour(0, -0.003, 0.005, 0.009, 16, 2.2) },
  ]);
  kit.add(place(g, [0, height, 0]), P.grip);
  if (outboard) {
    kit.add(
      place(roundedBox([0.004, 0.012, 0.01], 0.0015), [0.011, height + 0.032, -0.006]),
      P.black,
    );
    kit.add(
      place(
        new T.CylinderGeometry(0.0035, 0.0035, 0.004, 12),
        [0.011, height + 0.018, -0.01],
        [0, 0, Math.PI / 2],
      ),
      P.red,
    );
  }
}
/** A condition lever: a thin lever under a slim knob with a grip ring. */
function conditionLever(kit, P, height, knob) {
  kit.add(bar([0, 0, 0], [0, height, 0.008], 0.0035, 12), P.alloy);
  kit.add(
    place(
      lathe(
        [
          [0, 0],
          [0.006, 0],
          [0.0085, 0.006],
          [0.0085, 0.022],
          [0.007, 0.027],
          [0, 0.028],
        ],
        16,
      ),
      [0, height, 0.008],
    ),
    knob,
  );
  kit.add(
    place(
      new T.TorusGeometry(0.0086, 0.0012, 4, 18),
      [0, height + 0.015, 0.008],
      [Math.PI / 2, 0, 0],
    ),
    P.black,
  );
}

/** A raised lever quadrant: a black housing with a curved top over the levers' pivots (`zc`),
 * `half` long either way, a slot under each lever at `slots`. */
function leverQuadrant(d, { x0, x1, y, zc, half, rise, slots, material, slotMaterial }) {
  const R = (half * half + rise * rise) / (2 * rise),
    A = Math.asin(half / R),
    n = 10,
    at = (a, x, out = 0) => [
      x,
      y + rise - R + (R + out) * Math.cos(a),
      zc + (R + out) * Math.sin(a),
    ];
  for (let i = 0; i < n; i++) {
    const a = -A + (2 * A * i) / n,
      b = -A + (2 * A * (i + 1)) / n;
    quad(d, at(a, x0), at(a, x1), at(b, x1), at(b, x0), material, [0, 1, 0]);
    for (const x of [x0, x1]) {
      const low = (p) => [x, y, p[2]];
      quad(d, at(a, x), at(b, x), low(at(b, x)), low(at(a, x)), material, [
        x === x0 ? -1 : 1,
        0,
        0,
      ]);
    }
    if (i > 0 && i < n - 1)
      for (const x of slots)
        quad(
          d,
          at(a, x - 0.004, 0.0006),
          at(a, x + 0.004, 0.0006),
          at(b, x + 0.004, 0.0006),
          at(b, x - 0.004, 0.0006),
          slotMaterial,
          [0, 1, 0],
        );
  }
}

function broncoCockpit(root, m, sections) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Bronco-cabin'),
    ins = instrumentGeometry(cabin, 'Bronco', { style: 'military', flange: true }),
    { bindings, derived, black } = ins;
  // OV-10A tub, consoles and liners are dark gull gray under black panels (CHECO "OV-10
  // Operation in SEAsia" fig. 10 and the Hermeskeil OV-10B); the old blue-black read as navy.
  const face = mat('Bronco-panel', '#33383b', { roughness: 0.85, side: T.DoubleSide }),
    consoleMat = mat('Bronco-console', '#5d6468', { side: T.DoubleSide }),
    pad = mat('Bronco-pad', '#24282a', { roughness: 0.95, side: T.DoubleSide }),
    green = mat('Bronco-cockpit-green', '#5e6b63'),
    P = partPalette();
  root.userData.cabinLining = {
    frame: '#2a2f31',
    ceiling: '#5d6468',
    wall: '#5d6468',
    floor: '#3b4145',
  };
  const sources = {};
  for (const [name, component, path] of [
    ['trueAirspeed', 'aircraftState', ['airspeed']],
    ['altitude', 'transform', ['pos', 1]],
    ['yaw', 'aircraftState', ['yaw']],
    ['yawRate', 'aircraftState', ['yawRate']],
    ['roll', 'aircraftState', ['roll']],
    ['pitch', 'aircraftState', ['pitch']],
    ['loadFactor', 'aircraftState', ['loadFactor']],
    ['verticalSpeed', 'aircraftState', ['verticalSpeed']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['gear', 'aircraftState', ['gearPosition']],
    ['power', 'aircraftInput', ['power']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
    ['engine1', 'aircraftState', ['engines', 'engine-1', 'rpm']],
    ['engine2', 'aircraftState', ['engines', 'engine-2', 'rpm']],
    ['shaft1', 'aircraftState', ['engines', 'engine-1', 'shaftPower']],
    ['shaft2', 'aircraftState', ['engines', 'engine-2', 'shaftPower']],
  ])
    sources[name] = { component, path };
  Object.assign(sources, fuelSignals('Bronco', derived, { fuelPounds: POUNDS }));
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    rpm1: { op: 'multiply', args: ['engine1', 100] },
    rpm2: { op: 'multiply', args: ['engine2', 100] },
    // Hundreds of foot-pounds at 2,000 propeller rpm, from the rated shaft power.
    torque1: { op: 'multiply', args: ['shaft1', 18.8 / RATED_SHAFT_W] },
    torque2: { op: 'multiply', args: ['shaft2', 18.8 / RATED_SHAFT_W] },
    gearLocked: { op: 'greater', args: ['gear', 0.999] },
    gearOffStop: { op: 'greater', args: ['gear', 0.001] },
    gearNotLocked: { op: 'less', args: ['gear', 0.999] },
    gearInTransit: { op: 'and', args: ['gearOffStop', 'gearNotLocked'] },
  });
  const airspeed = [
      [0, 0],
      [50, 0.55],
      [100, 1.75],
      [150, 2.9],
      [200, 3.95],
      [300, 5.3],
      [400, 6],
    ],
    knots = {
      responseSeconds: 0.2,
      minorStep: 10,
      tickLabels: { 0: '', 50: 5, 100: 10, 150: 15, 200: 20, 300: 30, 400: 40 },
    },
    vsi = [
      [-4000, -1.5 * Math.PI + 0.3],
      [0, -Math.PI / 2],
      [4000, Math.PI / 2 - 0.3],
    ],
    climb = {
      minorStep: 500,
      tickLabels: { '-4000': 4, '-2000': 2, 0: 0, 2000: 2, 4000: 4 },
    },
    percent = [
      [0, -2.4],
      [110, 2.4],
    ];

  // ---- Front cockpit: the black panel of round instruments in square cases that nearly touch,
  // laid out from CHECO fig. 10, under a deep hood.
  const PZ = 3.18,
    on = (x, y, out = 0.004) => [x, y, PZ - out],
    unit = (name, x, y, w, h, options, out = 0.001) =>
      controlPanel(cabin, `Bronco-${name}`, {
        at: on(x, y, out),
        rotation: [0, 0, 0],
        size: [w, h],
        look: CONSOLE,
        legend: 3,
        ...options,
      });
  const crown = [
      [0.476, 1.935],
      [0.448, 1.992],
      [0.38, 2.03],
      [0.24, 2.046],
      [0, 2.05],
    ],
    rim = [
      ...crown,
      ...crown
        .slice(0, -1)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ],
    outlined = [
      [0.478, 1.62],
      ...rim,
      [-0.478, 1.62],
      [-0.27, 1.62],
      [-0.25, 1.705],
      [0.25, 1.705],
      [0.27, 1.62],
    ];
  sheet(
    d,
    outlined.map(([x, y]) => [x, y, PZ]),
    face,
    [0, 0, -1],
  );
  sheet(
    d,
    outlined.map(([x, y]) => [x, y, PZ + 0.06]),
    black,
    [0, 0, 1],
  );
  hood(d, {
    edge: rim,
    z: PZ,
    over: 0.085,
    thick: 0.024,
    // Its front corners tuck under the windshield's base arch.
    front: rim.map(([x, y]) => [x * 0.96, Math.min(y, 1.985) + 0.012, 3.345]),
    material: pad,
  });
  // Two panel lights on the hood's underside.
  for (const x of [0.13, -0.05])
    for (const dx of [-0.013, 0.013])
      d.add(new T.CylinderGeometry(0.0085, 0.01, 0.02, 10).rotateX(Math.PI / 2 - 0.5), P.alloy, [
        x + dx,
        2.034,
        PZ - 0.05,
      ]);
  // Flight group: airspeed over altimeter, attitude over heading, vertical speed over course,
  // with the turn needle above and accelerometer and clock to the left.
  ins.attitude('front-ADI', on(-0.024, 1.868), 0.0395);
  ins.dial(
    'front-airspeed',
    on(0.066, 1.868),
    0.0395,
    'knots',
    airspeed,
    [0, 50, 100, 150, 200, 300, 400],
    'KNOTS',
    knots,
  );
  ins.altimeter('front-altimeter', on(0.066, 1.765), 0.0395, 'feet');
  ins.directional('front-heading', on(-0.024, 1.765), 0.0395, 'trueHeading');
  ins.turnAndSlip('turn', on(-0.112, 1.957), 0.03, { turn: 'rightYawRate', coordinator: false });
  ins.dial(
    'front-VSI',
    on(-0.112, 1.875),
    0.035,
    'verticalFpm',
    vsi,
    [-4000, -2000, 0, 2000, 4000],
    'FPM X1000',
    climb,
  );
  ins.navigation('course', on(-0.114, 1.77), 0.0375, 'COURSE');
  ins.attitude('standby', on(0.15, 1.95), 0.03);
  ins.dial(
    'accelerometer',
    on(0.147, 1.866),
    0.0295,
    'loadFactor',
    [
      [-4, -2.2],
      [0, -0.6],
      [8, 2.6],
    ],
    [-4, -2, 0, 2, 4, 6, 8],
    'G',
  );
  ins.clock('clock', on(0.146, 1.768), 0.0315, 9.6);
  unit('test-strip', 0.018, 1.956, 0.135, 0.044, {
    rows: ['t:ALT/TCN t:FIRE_DET t:WARN_LTS'],
  });
  // Engine instruments right of the flight group, a column per engine: torque over RPM over
  // turbine temperature, the fire and master caution capsules above, fuel and oil outboard.
  for (const [j, x] of [
    [1, -0.2],
    [2, -0.2715],
  ]) {
    ins.dial(
      `torque-${j}`,
      on(x, 1.915),
      0.0315,
      `torque${j}`,
      [
        [0, -2.5],
        [24, 2.5],
      ],
      [0, 4, 8, 12, 16, 20, 24],
      'LB-FT X100',
      { minorStep: 1, bands: [[18, 20, '#d8402f']] },
    );
    ins.dial(
      `rpm-${j}`,
      on(x, 1.84),
      0.0315,
      `rpm${j}`,
      percent,
      [0, 20, 40, 60, 80, 100],
      'RPM %',
      { minorStep: 5, bands: [[96, 101, '#4fae62']] },
    );
    ins.dial(
      `TIT-${j}`,
      on(x, 1.765),
      0.0315,
      `engine${j}`,
      [
        [0, -2.5],
        [12, 2.5],
      ],
      [0, 2, 4, 6, 8, 10, 12],
      'C X100',
      {
        reads: [
          [0, 0.4],
          [0.5, 6.2],
          [1, 9.4],
        ],
        bands: [[9.9, 12, '#d8402f']],
      },
    );
    unit(`capsule-${j}`, x, 1.971, 0.06, 0.02, {
      screws: false,
      rows: [j === 1 ? 'c:FIRE/#d9d9cd' : 'c:CAUTION/#d9d9cd'],
    });
  }
  ins.dial(
    'fuel',
    on(-0.346, 1.765),
    0.0315,
    'Bronco.fuelPounds',
    [
      [0, -2.3],
      [1700, 2.44], // full tanks are 1,687 lb
    ],
    [0, 400, 800, 1200, 1600],
    'FUEL LB',
    { minorStep: 100, tickLabels: { 0: 0, 400: 4, 800: 8, 1200: 12, 1600: 16 } },
  );
  ins.dial(
    'oil',
    on(-0.42, 1.765),
    0.0315,
    'engine1',
    [
      [0, -2.3],
      [16, 2.3],
    ],
    [0, 4, 8, 12, 16],
    'OIL',
    {
      reads: [
        [0, 0],
        [0.4, 9],
        [1, 10.5],
      ],
    },
  );
  // The caution-light grid, unlit capsules, under the take-off checklist.
  unit('caution', -0.386, 1.862, 0.15, 0.098, {
    screws: false,
    look: { ...CONSOLE, line: '#5a6265' },
    rows: [
      'c:L_FUEL c:R_FUEL c:HYD',
      'c:L_GEN c:R_GEN c:INV',
      'c:L_OIL c:R_OIL c:BETA',
      'c:DOOR c:ICE c:OXY',
    ],
  });
  unit('takeoff', -0.385, 1.949, 0.13, 0.066, {
    draw: () =>
      ['1 SEATS', '2 FUEL', '3 FLAPS', '4 TRIM', '5 HARNESS', '6 COND LEVER']
        .map((line, i) =>
          artText(line, i < 3 ? -28 : 27, -14 + (i % 3) * 14, 4.8, { fill: CONSOLE.ink }),
        )
        .join(''),
  });
  unit('fuel-control', -0.372, 1.705, 0.2, 0.042, {
    screws: false,
    rows: ['K:GAGE t:TEST t:XFER g:SHUTOFF_L g:SHUTOFF_R'],
  });
  // UHF radio and landing checklist left of the flight group; gear and flaps outboard of them.
  unit('radio', 0.234, 1.868, 0.108, 0.19, {
    rows: [
      { row: 't:LDG_LT c:CHECK/#d9d9cd', h: 0.8 },
      { row: 'w:239.60/#e8e8dc', h: 0.8 },
      { row: 'k k k k', h: 0.7 },
      { row: 'k:VOL t:SQ K:MODE', h: 1 },
    ],
  });
  unit('gear', 0.382, 1.845, 0.166, 0.235, {
    rows: [
      { row: 'x', h: 3 },
      { row: 'x x t:HORN', h: 1 },
    ],
  });
  ins.dial(
    'flap-position',
    on(0.347, 1.915, 0.0055),
    0.03,
    'flapPosition',
    [
      [0, -2],
      [1, 2],
    ],
    [0, 0.5, 1],
    'FLAPS',
    { minorStep: 0.25, tickLabels: { 0: 'UP', 0.5: 20, 1: 40 } },
  );
  const lampsAt = [0.417, 1.915],
    lamps = group(cabin, 'Bronco-gear-lamps', on(...lampsAt, 0.0066)),
    ld = detailKit(lamps, lamps.name);
  for (const [x, y] of [
    [0, 0.016],
    [0.016, -0.008],
    [-0.016, -0.008],
  ]) {
    d.add(
      new T.CircleGeometry(0.0085, 12).rotateY(Math.PI),
      black,
      on(lampsAt[0] + x, lampsAt[1] + y, 0.0058),
    );
    ld.add(new T.CircleGeometry(0.0065, 12).rotateY(Math.PI), d.green, [x, y, 0]);
  }
  ld.finish();
  bindings.push({
    node: lamps.name,
    source: 'gearLocked',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  const gearHandle = group(cabin, 'Bronco-gear-handle', on(0.417, 1.822, 0.012)),
    // The wheel-knob gear handle; down (gear down, rest pose) it points down and aft.
    gearArm = group(gearHandle, 'Bronco-gear-handle-arm');
  gearArm.rotation.x = -0.4;
  const gh = detailKit(gearArm, gearHandle.name);
  gearHandleGeometry(gh, { style: 'jet', scale: 0.62 });
  gh.finish();
  // Its slotted escutcheon on the panel face.
  d.add(place(roundedBox([0.026, 0.07, 0.004], 0.003), on(0.417, 1.822, 0.006)), black);
  const transit = group(cabin, 'Bronco-gear-transit', on(0.347, 1.84, 0.0066)),
    td = detailKit(transit, transit.name);
  td.add(new T.CircleGeometry(0.0075, 12).rotateY(Math.PI), ins.red);
  td.finish();
  bindings.push(
    {
      node: transit.name,
      source: 'gearInTransit',
      property: 'visible',
      scale: 1,
      missing: 'hide',
    },
    {
      node: gearHandle.name,
      source: 'gear',
      property: 'rotation',
      axis: 'x',
      offset: 0.6,
      scale: -0.6,
    },
  );
  // TACAN control box hanging below the panel's centre, over the grey pedestal that carries the
  // emergency and parking-brake handles (fig. 10).
  beveledBox(d, [0.146, 0.112, 0.09], on(0, 1.648, -0.045), face, 0.006);
  unit('TACAN', 0, 1.648, 0.14, 0.106, {
    title: 'TACAN',
    rows: ['K:CHAN w:47 k:VOL', 'K:MODE x t:ID'],
  });
  for (const [wide, foot, depth, top, low] of [
    [0.13, 0.1, 0.12, 1.592, 1.42],
    [0.1, 0.084, 0.1, 1.42, 1.13],
  ]) {
    const near = PZ - 0.012,
      corner = (s, y, w, z) => [(s * w) / 2, y, z];
    quad(
      d,
      corner(-1, low, foot, near),
      corner(1, low, foot, near),
      corner(1, top, wide, near),
      corner(-1, top, wide, near),
      consoleMat,
      [0, 0, -1],
    );
    for (const s of [-1, 1])
      quad(
        d,
        corner(s, low, foot, near),
        corner(s, low, foot, PZ + depth),
        corner(s, top, wide, PZ + depth),
        corner(s, top, wide, near),
        consoleMat,
        [s, 0, 0],
      );
  }
  // Standby compass on the coaming, offset so the windshield centre stays clear.
  ins.headingDrum('standby-compass', [-0.2, 2.1, 3.21], 0.022, 'trueHeading');
  d.box([0.06, 0.044, 0.05], [-0.2, 2.086, 3.236], black);

  // Floors: the rear cockpit sits 0.2 m higher than the front.
  fittedFloor(d, sections, m.dark, { y: 1.12, front: 3.55, back: 1.72, width: 1.04 });
  fittedFloor(d, sections, m.dark, { y: 1.32, front: 1.72, back: 0.45, width: 1.04 });
  // Riser between the two floor levels, tapered to the pod's rounded belly (a full-width box's
  // lower corners stood out of the skin below the sponson roots).
  sheet(
    d,
    [
      [-0.34, 1.12, 1.72],
      [0.34, 1.12, 1.72],
      [0.47, 1.32, 1.72],
      [-0.47, 1.32, 1.72],
    ],
    m.dark,
    [0, 0, -1],
  );
  // Aft bulkhead between the rear seat and the cargo bay.
  sheet(
    d,
    [4, 5, 6, 7, 8, 9, 10, 11, 12].map((j) => [...sections[8].points[j], sections[8].z + 0.02]),
    green,
    [0, 0, 1],
  );

  // LW-3B seats: olive cushions in a grey frame, the yellow firing handle between the thighs.
  const seatPaint = {
      cushion: mat('Bronco-seat-cushion', '#565d49', { roughness: 0.94 }),
      shell: mat('Bronco-seat-frame', '#3f4648', { roughness: 0.75 }),
      strap: mat('Bronco-harness', '#8a8b78', { roughness: 0.95 }),
    },
    INNER = 0.285,
    decks = { front: 1.62, rear: 1.78 };
  const wallX = (z, y) => (wallAt(skinSection(root, z), y, 1) ?? 0.53) - 0.012;
  const cockpit = (tag, z, floor, eyeY) => {
    // Stick, pedals and the ejection seat.
    // The stick is a straight tube in a rubber boot under the US fighter-style grip (trim hat,
    // trigger, bomb button), as in the OV-10A flight manual's cockpit figures.
    const stick = group(cabin, `Bronco-stick-${tag}`, [0, floor + 0.04, z + 0.42]),
      sd = detailKit(stick, `${stick.name}-moving`);
    stickGeometry(sd, { style: 'b8', height: 0.49, rake: -0.05, shaft: 0.012 });
    sd.finish();
    // The boot's floor ring, bolted through the cockpit floor.
    d.add(
      lathe(
        [
          [0.05, 0],
          [0.07, 0],
          [0.07, 0.006],
          [0.052, 0.012],
        ],
        20,
      ),
      black,
      [0, floor + 0.016, z + 0.42],
    );
    bindings.push(
      { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.14 },
    );
    for (const side of [-1, 1]) {
      const pedal = group(cabin, `Bronco-pedal-${tag}-${side > 0 ? 'left' : 'right'}`, [
          side * 0.15,
          floor + 0.16,
          z + 0.78,
        ]),
        pd = detailKit(pedal, `${pedal.name}-moving`);
      // Fighter-type pedal with toe-brake tread and outboard boot guard; its arm runs down and
      // forward to the rudder bar under the floor line.
      pedalGeometry(pd, { style: 'fighter', side, drop: 0.07, scale: 1.05 });
      pd.finish();
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -side * 0.04,
      });
    }
    crewSeat(d, 'martin', {
      at: [0, eyeY - 0.795, z - 0.29],
      floor: eyeY - 0.795 - floor,
      recline: 0.24,
      palette: seatPaint,
    });
    // The seat's rails end just above the floor: stand them on their mount.
    d.box([0.28, 0.08, 0.09], [0, floor + 0.035, z - 0.4], P.metal);
    // Side consoles from the seat's side out to the skin, on inboard webs to the floor.
    const top = decks[tag],
      [aft, fore] = [z - 0.45, z + (tag === 'front' ? 0.36 : 0.4)];
    consoleShelf(d, root, {
      zFrom: aft,
      zTo: fore,
      y: top,
      x: INNER,
      material: consoleMat,
      steps: 4,
      inset: 0.004,
    });
    for (const side of [-1, 1]) {
      quad(
        d,
        [side * INNER, floor, aft],
        [side * INNER, floor, fore],
        [side * INNER, top, fore],
        [side * INNER, top, aft],
        consoleMat,
        [-side, 0, 0],
      );
      for (const [end, facing] of [
        [aft, -1],
        [fore, 1],
      ])
        sheet(
          d,
          [
            [side * INNER, floor, end],
            [side * (wallX(end, floor + 0.02) - 0.01), floor, end],
            [side * wallX(end, top), top, end],
            [side * INNER, top, end],
          ],
          consoleMat,
          [0, 0, facing],
        );
    }
  };
  cockpit('front', 2.55, 1.12, 2.3);
  cockpit('rear', 1.3, 1.32, 2.46);

  // The sloping boxes ahead of the front consoles (fig. 10): battery, generators and engine start
  // on the left; pitot heat, wiper, exterior lights and cockpit air on the right.
  const tilt = Math.atan2(0.255, 0.055),
    slope = (s, u, v, out = 0) => [
      s * 0.4 + u,
      1.65 + v * Math.cos(tilt) + out * Math.sin(tilt),
      3.035 + v * Math.sin(tilt) - out * Math.cos(tilt),
    ];
  for (const s of [-1, 1]) {
    controlPanel(cabin, `Bronco-slope-${s}`, {
      at: slope(s, 0, 0),
      rotation: [tilt, 0, 0],
      size: [0.216, 0.262],
      look: CONSOLE,
      rows:
        s > 0
          ? [
              { row: 't:GEN_1 t:GEN_2 t:INVERTER t:EXT_PWR', h: 1 },
              { row: 'x', h: 1.4 },
              { row: 't:IGN_1 t:IGN_2 k:AIR_START', h: 1 },
              { row: 'c:START/#d9d9cd x c:BATTERY', h: 0.5 },
            ]
          : [
              { row: 't:PITOT b:CKPT_AIR/grey', h: 1 },
              { row: 'K:WIPER b:RAM_AIR/grey', h: 1 },
              { row: 't:ANTI_COL t:FORM k:DIM', h: 1 },
              { row: 't:TAXI t:LAND k:PANEL', h: 1 },
            ],
    });
    const edge = [-0.134, 0.15].map((v) => slope(s, 0, v, -0.002));
    quad(
      d,
      ...[
        [INNER, edge[0]],
        [INNER, edge[1]],
        [0.512, edge[1]],
        [0.518, edge[0]],
      ].map(([x, [, y, zz]]) => [s * x, y, zz]),
      consoleMat,
      [0, 1, -0.3],
    );
    sheet(
      d,
      [
        [s * INNER, 1.45, 2.91],
        [s * INNER, decks.front, 2.91],
        [s * INNER, edge[1][1], edge[1][2]],
        [s * INNER, 1.45, PZ],
      ],
      consoleMat,
      [-s, 0, 0],
    );
  }
  // The caution placard on the box's inboard side (fig. 10).
  controlPanel(cabin, 'Bronco-placard', {
    at: [INNER - 0.001, 1.57, 3.02],
    rotation: [0, Math.PI / 2, 0],
    size: [0.15, 0.07],
    thick: 0.002,
    look: { ...CONSOLE, face: '#d5d6cd', ink: '#1a1d1e', edge: '#d5d6cd' },
    title: 'CAUTION',
    draw: () =>
      ['PLACE CONDITION LEVERS', 'IN NORMAL FLIGHT BEFORE', 'MOVING POWER LEVERS']
        .map((t, i) => artText(t, 0, -8 + i * 11, 5.4, { fill: '#1a1d1e' }))
        .join(''),
  });

  // Left console, front: the twin power levers outboard and the condition levers inboard of them,
  // each pair white-gripped in its own raised quadrant (fig. 10); flap lever aft.
  const deck = decks.front,
    LEVERS = 2.74;
  for (const [x0, x1, slots] of [
    [0.408, 0.488, [0.435, 0.462]],
    [0.312, 0.386, [0.336, 0.362]],
  ])
    leverQuadrant(d, {
      x0,
      x1,
      slots,
      y: deck,
      zc: LEVERS,
      half: 0.125,
      rise: 0.036,
      material: pad,
      slotMaterial: P.black,
    });
  const engineIds = ['engine-1', 'engine-2'];
  for (const [i, x] of [0.462, 0.435].entries()) {
    const lever = group(cabin, `Bronco-power-lever-${i + 1}`, [x, deck, LEVERS]),
      ld = detailKit(lever, `${lever.name}-moving`);
    powerLever(ld, { ...P, grip: P.white }, 0.1, i === 0);
    ld.finish();
    bindings.push({
      node: lever.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      offset: -0.45,
      scale: 0.9,
    });
  }
  for (const [i, x] of [0.362, 0.336].entries()) {
    const lever = group(cabin, `Bronco-condition-lever-${i + 1}`, [x, deck, LEVERS]),
      ld = detailKit(lever, `${lever.name}-moving`);
    conditionLever(ld, P, 0.085, P.white);
    ld.finish();
    lever.userData.aircraftControl = {
      action: 'propeller',
      engine: engineIds[i],
      motion: { property: 'rotation', axis: 'x', scale: 0.65, offset: -0.65 },
    };
  }
  const bank = (tag, s, front, list) =>
    consolePanels(
      cabin,
      `Bronco-${tag}-${s > 0 ? 'left' : 'right'}`,
      { x: s * 0.398, y: decks[tag], front, width: 0.216, look: CONSOLE },
      list,
    );
  bank('front', 1, 2.612, [
    [
      0.15,
      {
        rows: [
          { row: 'k:RUD_TRIM x k:AIL_TRIM', h: 1 },
          { row: 't:TRIM x t:EMER', h: 1 },
        ],
        draw: () =>
          artBox(0, 4, 12, 96, '#08090a', 'rx="4"') +
          artText('UP', 13, -38, 4, { fill: CONSOLE.ink }) +
          artText('DN', 13, 44, 4, { fill: CONSOLE.ink }) +
          artText('FLAPS', 0, -60, 4.4, { fill: CONSOLE.ink }),
      },
    ],
    [0.16, { title: 'FM RADIO', rows: ['k w:47.50 k', 'K:MODE k:SQ k:VOL'] }],
    [
      0.19,
      {
        title: 'INTERCOM',
        rows: ['k:VOL K:SEL k:HOT', 't:UHF t:VHF t:FM t:HF', 't:NAV t:MKR t:ADF o'],
      },
    ],
  ]);
  bank('front', -1, 2.905, [
    [0.17, { title: 'OXYGEN REGULATOR', rows: ['g/green t:100% g/red', 'd:FLOW w:SUPPLY o'] }],
    [0.17, { title: 'UHF', rows: ['k k k k', 'w:239.60 k:VOL', 'K:MODE t:SQ K:CHAN'] }],
    [0.17, { title: 'COMPASS', rows: ['K:MODE k:SYNC', 'd:ANN t:N/S k:LAT'] }],
    [0.14, { title: 'IFF', rows: ['w:4 w:1200', 't t t K:MODE'] }],
    [0.13, { title: 'LIGHTS', rows: ['k:INST k:CONSL k:FLOOD'] }],
  ]);
  bank('rear', 1, 1.36, [
    [0.2, { title: 'INTERCOM', rows: ['k:VOL K:SEL k:HOT', 't:UHF t:VHF t:FM t:HF'] }],
    [0.2, { rows: ['k:INST k:CONSL', 't t o'] }],
  ]);
  bank('rear', -1, 1.69, [
    [0.2, { title: 'OXYGEN REGULATOR', rows: ['g/green t:100% g/red', 'd:FLOW o'] }],
    [0.2, { title: 'UHF', rows: ['k k k k', 'w:239.60 k:VOL'] }],
    [0.2, { title: 'LIGHTS', rows: ['k:INST k:CONSL k:FLOOD'] }],
  ]);
  const flapLever = group(cabin, 'Bronco-flap-lever', [0.398, deck, 2.532]),
    fl = detailKit(flapLever, `${flapLever.name}-moving`);
  // A short lever under a wing-section knob, the shape-coded flap control.
  flapSelectorGeometry(fl, { style: 'lever', height: 0.06, scale: 0.62 });
  fl.finish();
  bindings.push({
    node: flapLever.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.6,
  });
  // Rear cockpit power levers follow the front pair (mechanically linked).
  leverQuadrant(d, {
    x0: 0.375,
    x1: 0.455,
    slots: [0.4, 0.43],
    y: decks.rear,
    zc: 1.5,
    half: 0.12,
    rise: 0.034,
    material: pad,
    slotMaterial: P.black,
  });
  for (const [i, x] of [0.43, 0.4].entries()) {
    const lever = group(cabin, `Bronco-rear-pwr-${i + 1}`, [x, decks.rear, 1.5]),
      ld = detailKit(lever, `${lever.name}-moving`);
    powerLever(ld, { ...P, grip: P.white }, 0.09, i === 0);
    ld.finish();
    bindings.push({
      node: lever.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      offset: -0.45,
      scale: 0.9,
    });
  }
  // Battery and engine start switches on the left sloping box.
  for (const [name, engine, u] of [
    ['Bronco-engine-master', undefined, 0.065],
    ['Bronco-start-1', 'engine-1', 0],
    ['Bronco-start-2', 'engine-2', -0.065],
  ]) {
    const mount = group(cabin, `${name}-mount`, slope(1, u, 0.012, 0.004));
    mount.rotation.x = tilt - Math.PI / 2;
    const sw = group(mount, name);
    // Each switch lies on the box's face (the part frame's -Z turned up): the master under a
    // red guard, the starters as plain toggles in their bezels.
    const part = group(sw, `${name}-switch`);
    part.rotation.x = Math.PI / 2;
    const sd = detailKit(part, `${name}-moving`);
    if (engine) switchGeometry(sd, { style: 'toggle', scale: 1.2 });
    else engineMasterGeometry(sd, { style: 'guarded', scale: 1.2 });
    sd.add(place(roundedBox([0.03, 0.026, 0.003], 0.002), [0, 0, 0.0005]), P.panel);
    sd.finish();
    sw.userData.aircraftControl = {
      action: 'engine',
      ...(engine ? { engine } : {}),
      motion: { property: 'rotation', axis: 'x', scale: -0.5 },
    };
  }
  const brake = group(cabin, 'Bronco-parking-brake', [-0.045, 1.55, PZ - 0.026]),
    bk = detailKit(brake, `${brake.name}-moving`);
  // The parking brake is a T-handle pulled aft out of the centre pedestal under the TACAN box
  // (CHECO fig. 10), above the emergency flap handle, clear of the stick grip from the seat.
  parkingBrakeGeometry(bk, { style: 'tee', scale: 0.9 });
  bk.finish();
  brake.userData.aircraftControl = {
    action: 'brake',
    motion: { property: 'position', axis: 'z', scale: -0.022 },
  };
  for (const [x, y, turn] of [
    [0.05, 1.5, 0.25],
    [-0.03, 1.475, -0.7],
  ]) {
    d.rod([x, y, PZ - 0.012], [x, y, PZ - 0.045], 0.005, P.alloy);
    d.add(place(roundedBox([0.014, 0.05, 0.012], 0.005), [x, y, PZ - 0.05], [0, 0, turn]), P.alloy);
  }

  // ---- Rear cockpit: two instrument pods either side of the front seat's headbox.
  const RZ = 1.94,
    inPod = (x, y) => [x, y, RZ - 0.004];
  for (const side of [-1, 1])
    beveledBox(d, [0.31, 0.28, 0.07], [side * 0.325, 1.94, RZ + 0.035], face, 0.012);
  ins.attitude('rear-ADI', inPod(0.265, 2.0), 0.036);
  ins.dial(
    'rear-airspeed',
    inPod(0.39, 2.0),
    0.036,
    'knots',
    airspeed,
    [0, 50, 100, 150, 200, 300, 400],
    'KNOTS',
    knots,
  );
  ins.directional('rear-heading', inPod(0.265, 1.88), 0.036, 'trueHeading');
  ins.dial(
    'rear-VSI',
    inPod(0.39, 1.88),
    0.036,
    'verticalFpm',
    vsi,
    [-4000, -2000, 0, 2000, 4000],
    'FPM X1000',
    climb,
  );
  ins.altimeter('rear-altimeter', inPod(-0.265, 2.0), 0.036, 'feet');
  for (const [i, y] of [
    [1, 2.0],
    [2, 1.88],
  ])
    ins.dial(
      `rear-rpm-${i}`,
      inPod(-0.39, y),
      0.036,
      `rpm${i}`,
      percent,
      [0, 20, 40, 60, 80, 100],
      'RPM %',
    );
  ins.dial(
    'rear-fuel',
    inPod(-0.265, 1.88),
    0.036,
    'Bronco.fuelPounds',
    [
      [0, -2.3],
      [1700, 2.44], // full tanks are 1,687 lb
    ],
    [0, 400, 800, 1200, 1600],
    'FUEL LB',
    { tickLabels: { 0: 0, 400: 4, 800: 8, 1200: 12, 1600: 16 } },
  );
  // Fit the tubs to the pod: the painted skin showed between the consoles, the sills and the
  // floors, and past the panel's sides into the nose. Gray liners follow the skin from each floor
  // to the sill; a closeout behind the panel fills its sides up to the sill, and a footwell
  // bulkhead under the coaming ends the front floor ahead of the pedals.
  cockpitLiner(d, root, {
    zFrom: 1.72,
    zTo: 3.55,
    yFrom: 1.03,
    yTo: SILL - 0.002,
    material: consoleMat,
    inset: 0.005,
    zSteps: 12,
    ySteps: 8,
  });
  cockpitLiner(d, root, {
    zFrom: 0.47,
    zTo: 1.72,
    yFrom: 1.22,
    yTo: SILL - 0.002,
    material: consoleMat,
    inset: 0.005,
    zSteps: 8,
    ySteps: 5,
  });
  cockpitBulkhead(d, root, { z: PZ + 0.004, yFrom: 1.62, yTo: SILL - 0.004, material: face });
  // Under the coaming's outer edges the nose skin ahead of the windshield showed past the
  // panel's top corners: close the windshield base from the sill to its arch, just aft of the
  // frame (the coaming hides its middle).
  sheet(
    d,
    canopyArc(0.512, 2.034).map(([x, y]) => [x, Math.max(y, SILL - 0.004), 3.343]),
    black,
    [0, 0, -1],
  );
  cockpitBulkhead(d, root, { z: 3.55, yFrom: 1.1, yTo: 1.5, material: consoleMat });
  // Padded sills under the canopy rails. The node's name tells cabin-sides.mjs that this cockpit
  // needs no generic side fittings.
  const trim = detailKit(cabin, 'cockpit-side-trim');
  for (const side of [-1, 1])
    sweep(
      trim,
      side,
      [0.62, 1.1, 1.7, 2.2, 2.7, 3.12].map((z) => [
        side * (wallX(z, SILL - 0.03) + 0.006),
        SILL - 0.012,
        z,
      ]),
      padSection(0.036, 0.032, 0.01),
      pad,
      { crease: 60 },
    );
  trim.finish();
  // On the walls between console and sill.
  for (const [name, side, z, y, options] of [
    ['breakers', -1, 2.62, 1.75, { size: [0.34, 0.15], draw: breakers(13, 5, 24) }],
    ['map-case', -1, 2.26, 1.75, { size: [0.28, 0.15], look: GULL, title: 'MAPS' }],
    ['canopy', 1, 2.98, 1.79, { size: [0.13, 0.12], look: GULL, rows: ['K:DOOR'] }],
    [
      'lights',
      1,
      2.44,
      1.76,
      { size: [0.3, 0.12], look: CONSOLE, rows: ['t:STROBE t:NAV t:FORM t:LAND', 'k k k'] },
    ],
    ['cover', 1, 2.15, 1.76, { size: [0.22, 0.13], look: GULL }],
    ['cover-fore', -1, 2.95, 1.78, { size: [0.2, 0.13], look: GULL }],
    ['rear-left', 1, 1.2, 1.835, { size: [0.4, 0.09], look: GULL }],
    ['rear-right', -1, 1.2, 1.835, { size: [0.4, 0.09], look: GULL }],
  ])
    controlPanel(cabin, `Bronco-wall-${name}`, {
      at: [side * (wallX(z, y - 0.06) - 0.004), y, z],
      rotation: [0, (side * Math.PI) / 2, 0],
      thick: 0.003,
      look: CONSOLE,
      ...options,
    });
  d.finish();
  return { nodes: ['cockpit'], sources, derived, bindings };
}
