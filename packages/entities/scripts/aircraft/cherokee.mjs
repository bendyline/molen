/** PA-28-180 Cherokee C. Piper C-series drawing and original handbook panel.
 * Ground datum at main wheels; +Z forward. No later tapered wing or glass cockpit.
 */

import { avionicsStack } from './avionics-units.mjs';
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  leverGeometry,
  loftUp,
  partPalette,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import { cabinLiner, frameTrim, gaPedal, placedKit } from './ga-cabin.mjs';
import {
  armrestDepth,
  armrestRows,
  breakers,
  coaming,
  glassSurround,
  headliner,
  mapPocket,
  panelScrews,
  panelStations,
  smoothstep,
  sunVisor,
  surface,
  toggles,
  wallPanel,
  whiskyCompass,
} from './ga-interior.mjs';
import { AVGAS_KG, fuelSignals, instrumentGeometry } from './instrument-geometry.mjs';
import {
  airfoil,
  cleanGeometry,
  detailKit,
  fittedFloor,
  group,
  loft,
  mat,
  NACA_65_415,
  outline,
  quad,
  sheet,
  skin,
  T,
  wing,
} from './mesh-kit.mjs';
export const cherokeeFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.55,
  cy: 1.1,
  ry: 0.67,
  cabinZ: 0.43,
  cabinWidth: 1.06,
  eye: [0.25, 1.56, 0.43],
  panelZ: 1.04,
  floor: 0.64,
});
export function buildCherokee(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Cherokee-ivory', '#e3e1d6', { side: T.DoubleSide }),
    navy = mat('Cherokee-blue', '#253c53', { side: T.DoubleSide }),
    gold = mat('Cherokee-gold', '#b69d60'),
    trim = mat('Cherokee-trim', '#343b3b'),
    metal = mat('Cherokee-metal', '#a8ada8', { metalness: 0.7 }),
    rubber = mat('Cherokee-rubber', '#242929'),
    glass = mat('Cherokee-glazing', '#b0c9cb', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    });
  const d = detailKit(root, 'Cherokee-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // [z, half width, belly, crown, belt, shoulder, shoulder half width]. Slab lower sides up to
  // the window sill (widest), tall side glass leaning slightly in, a rounded crown and radiused
  // belly corners (C-series three-view, front, 3/4 and rear photos); the cowl and tail cone use
  // the same rounding.
  const measured = [
    [2.36, 0.31, 0.82, 1.41, 1.12, 1.32, 0.26],
    [2.18, 0.41, 0.73, 1.44, 1.12, 1.35, 0.35],
    [1.34, 0.49, 0.62, 1.46, 1.15, 1.37, 0.47],
    [0.56, 0.54, 0.57, 1.79, 1.22, 1.71, 0.47],
    // This station sits on the door/rear-window pillar so each window sheet contains its opening.
    [0, 0.55, 0.54, 1.79, 1.22, 1.71, 0.48],
    [-0.42, 0.53, 0.53, 1.73, 1.2, 1.62, 0.46],
    [-1.15, 0.43, 0.55, 1.61, 1.15, 1.47, 0.37],
    [-2.6, 0.25, 0.61, 1.34],
    [-3.68, 0.13, 0.67, 1.15],
    [-4.1, 0.08, 0.72, 1.06],
  ];
  // Points: 0 crown, 1-3 roof arc, 4 shoulder, 5 belt, 6-8 lower side and belly corner, 9 keel.
  const rings = measured.map(
    ([z, w, b, t, belt = b + (t - b) * 0.55, shoulder = b + (t - b) * 0.84, ws = w * 0.8]) => {
      const right = [
        ...[1, 2, 3].map((k) => [
          ws * Math.pow(Math.sin((k * Math.PI) / 8), 2 / 2.2),
          shoulder + (t - shoulder) * Math.pow(Math.cos((k * Math.PI) / 8), 2 / 2.2),
        ]),
        [ws, shoulder],
        [w, belt],
        [w * 0.985, b + (belt - b) * 0.35],
        [w * 0.9, b + Math.min(0.06, (belt - b) * 0.12)],
        [w * 0.62, b - 0.004],
      ];
      return {
        z,
        points: [[0, t], ...right, [0, b - 0.02], ...right.reverse().map(([x, y]) => [-x, y])],
      };
    },
  );
  const count = rings[0].points.length,
    p = (i, j) => [...rings[i].points[j], rings[i].z];
  const roof = [14, 15, 16, 17, 0, 1, 2, 3];
  loft(d, rings, paint, {
    skip: (i, j) =>
      (i === 2 && roof.includes(j)) || ([2, 3, 4, 5].includes(i) && [4, 13].includes(j)),
  });
  for (const j of roof)
    quad(d, p(2, j), p(3, j), p(3, (j + 1) % count), p(2, (j + 1) % count), glass, [0, 1, 1]);
  // Skin half width at a station and height, so windows, doors and trim follow the curved side.
  const ringAt = (z) => {
    let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const a = rings[i].points,
      b = rings[i + 1].points,
      u = (z - rings[i].z) / (rings[i + 1].z - rings[i].z);
    return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
  };
  const halfWidth = (z, y) => {
    const q = ringAt(z);
    for (let j = 0; j < 9; j++)
      if (y <= q[j][1] && y >= q[j + 1][1])
        return q[j][0] + ((q[j + 1][0] - q[j][0]) * (y - q[j][1])) / (q[j + 1][1] - q[j][1] || 1);
    return q[5][0];
  };
  // Rounded window corners, laid out in side view (z, y).
  const rounded = (corners, r) =>
    corners.flatMap((c, n) => {
      const toward = (o) => {
        const dz = o[0] - c[0],
          dy = o[1] - c[1],
          l = Math.hypot(dz, dy);
        return [c[0] + (dz * r) / l, c[1] + (dy * r) / l];
      };
      const a = toward(corners[(n + corners.length - 1) % corners.length]),
        b = toward(corners[(n + 1) % corners.length]);
      return [a, [(a[0] + b[0]) / 4 + c[0] / 2, (a[1] + b[1]) / 4 + c[1] / 2], b];
    });
  // Each surface-following polyline is subdivided so straight runs stay on the curved skin.
  const along = (points, steps, closed = true) =>
    points.flatMap((a, n) => {
      if (!closed && n === points.length - 1) return [a];
      const b = points[(n + 1) % points.length];
      return Array.from({ length: steps }, (_, k) => a.map((v, m) => v + ((b[m] - v) * k) / steps));
    });
  // The one-piece windscreen wraps down the cabin side to the sill, ending at a raked A pillar
  // parallel to the door window's leading edge (Cherokee C three-view).
  const wrap = (side) => [side * halfWidth(0.85, 1.3), 1.3, 0.85];
  const windscreen = [
      p(2, 14),
      wrap(-1),
      ...[...roof, 4].map((j) => p(3, j)),
      wrap(1),
      ...[...roof.slice(1), 4].reverse().map((j) => p(2, j)),
    ],
    windows = [];
  outline(d, windscreen, 0.013, paint);
  d.rod(p(2, 0), p(3, 0), 0.014, paint);
  for (const side of [-1, 1]) {
    const top = side > 0 ? 4 : 14,
      sill = side > 0 ? 5 : 13,
      point = (z, y) => [side * halfWidth(z, y), y, z];
    sheet(d, [p(2, top), wrap(side), p(3, top)], glass, [side, 0, 0]);
    // Door window centred on the front seats, then the rear window behind a narrow pillar.
    for (const [i, end, corners] of [
      [
        2,
        4,
        [
          [0.764, 1.295],
          [0.5, 1.68],
          [0.03, 1.65],
          [0.054, 1.248],
        ],
      ],
      [
        4,
        6,
        [
          [-0.065, 1.627],
          [-0.695, 1.509],
          [-0.606, 1.208],
          [-0.046, 1.25],
        ],
      ],
    ]) {
      const edge = [];
      for (let n = i; n <= end; n++) {
        edge.push(p(n, top));
        if (n === 2) edge.push(wrap(side));
      }
      for (let n = end; n >= i; n--) edge.push(p(n, sill));
      const h = rounded(corners, 0.045).map((q) => point(...q));
      sheet(d, edge, paint, [side, 0, 0], [h]);
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.008, metal);
      windows.push({ side, loop: h });
    }
    // Original continuous color belt, following each section rather than floating decals.
    for (let i = 0; i < rings.length - 1; i++) {
      const a = measured[i],
        b = measured[i + 1],
        ta = a[2] + Math.min(0.34, (a[3] - a[2]) * 0.5),
        tb = b[2] + Math.min(0.34, (b[3] - b[2]) * 0.5);
      quad(
        d,
        [side * (halfWidth(a[0], a[2] + 0.19) + 0.002), a[2] + 0.19, a[0]],
        [side * (halfWidth(b[0], b[2] + 0.19) + 0.002), b[2] + 0.19, b[0]],
        [side * (halfWidth(b[0], tb) + 0.002), tb, b[0]],
        [side * (halfWidth(a[0], ta) + 0.002), ta, a[0]],
        navy,
        [side, 0, 0],
      );
      d.rod(
        [side * (halfWidth(a[0], a[2] + 0.24) + 0.005), a[2] + 0.24, a[0]],
        [side * (halfWidth(b[0], b[2] + 0.24) + 0.005), b[2] + 0.24, b[0]],
        0.009,
        gold,
      );
    }
    if (side < 0)
      outline(
        d,
        along(
          [
            [0.54, 1.75],
            [0.0, 1.74],
            [0.0, 0.92],
            [0.9, 0.92],
            [0.9, 1.25],
          ],
          6,
        ).map(([z, y]) => [side * (halfWidth(z, y) + 0.002), y, z]),
        0.003,
        trim,
      );
    d.box([0.018, 0.022, 0.085], [side * (halfWidth(0.12, 1.12) + 0.012), 1.12, 0.12], metal);
  }
  for (const i of [1, 2, 6, 7, 8]) {
    const r = rings[i];
    outline(
      d,
      r.points.map((q) => [q[0] * 1.003, q[1], r.z]),
      0.0028,
      metal,
    );
    for (let j = 0; j < count; j++) {
      const a = p(i, j),
        b = p(i, (j + 1) % count);
      for (const t of [1 / 3, 2 / 3])
        d.add(
          // Rivets are 3 mm across: an octahedron reads the same as a ball at a ninth the cost.
          new T.SphereGeometry(0.003, 4, 2),
          metal,
          a.map((v, n) => v + (b[n] - v) * t),
        );
    }
  }
  // Hershey-bar wing: full-span constant 63-inch chord on a NACA 65(2)-415, 5.5-degree dihedral.
  // One section runs from the leading edge to the trailing edge of the flaps and ailerons: the
  // structure stops at a flat rear spar on each hinge line and the surface behind it carries a
  // rounded nose into that spar, so the skin runs on across the hinge. (Both used to close to a
  // knife edge there, which read as a groove along the whole trailing edge.)
  // Each half is laid out in its own frame, raised by the dihedral about the centreline at the
  // chord line's height, so ribs and end faces stand square to the spar and a flap or aileron
  // turns in the plane of its ends without swinging into its neighbour.
  const foil = airfoil(),
    dihedral = Math.atan(0.096),
    cos = Math.cos(dihedral),
    sin = Math.sin(dihedral),
    FRONT = 0.72,
    BACK = -0.9,
    CHORD = FRONT - BACK,
    // Span station where the structure's rear spar steps aft from the flap's hinge line to the
    // aileron's.
    JOIN = 2.705,
    hingeZ = (x) => (Math.abs(x) < JOIN ? -0.48 : -0.57),
    cut = (x) => (FRONT - hingeZ(x)) / CHORD,
    // A station x metres out along the chord line (as seen from the front), in the wing frame.
    station = (side, x, shape = {}) => ({
      x: (side * x) / cos,
      y: 0,
      front: FRONT,
      back: BACK,
      ...shape,
    }),
    toModel =
      (side) =>
      ([x, h, z]) => [x * cos - h * side * sin, 0.75 + x * side * sin + h * cos, z],
    // Upper skin point at body x and chord position z, raised `lift` off it: the main span's
    // section does not change along it, so the frame's x for a body x follows directly.
    onSkin = (side, x, z, lift = 0) => {
      const h = foil.point(station(1, 1), (FRONT - z) / CHORD, 1)[1] + lift;
      return toModel(side)([side * ((x + h * sin) / cos), h, z]);
    },
    // Chord positions from z0 aft to z1 through every section point between, so a line laid on
    // the skin follows its facets instead of cutting under them.
    chordwise = (z0, z1) => [
      z0,
      ...NACA_65_415.u.map((u) => FRONT - CHORD * u).filter((z) => z < z0 - 1e-6 && z > z1 + 1e-6),
      z1,
    ];
  // Flap 0.58 to 2.702 m out, aileron 2.708 to 4.295 m, fixed structure from 4.3 m: gaps of 3 to
  // 6 mm (they were 2 and 4 cm, open to the sky behind the hinge line).
  const FLAP = [0.58, 2.702],
    AILERON = [2.708, 4.295],
    TIP = 4.3,
    SPAN = 4.572;
  // Hershey-bar tip: past a short straight run the leading edge rounds back 28 cm and the section
  // closes to its camber line over the last 24 cm, the lower skin sweeping up faster than the
  // upper. It used to end in a flat cap the full depth of the wing, with a zero-thickness wedge
  // behind the aileron line that read as a sheet of metal.
  const tipStation = (side, degrees) => {
    const a = (degrees * Math.PI) / 180,
      c = Math.cos(a);
    return station(side, 4.33 + (SPAN - 4.33) * Math.sin(a), {
      front: FRONT - 0.28 * (1 - c),
      back: BACK + 0.03 * (1 - c),
      upper: Math.pow(c, 0.6),
      lower: c,
    });
  };
  // Root and the fixed trailing edge inboard of the flap end on the fuselage skin, so nothing
  // shows through it in the cabin.
  const onBody = (side) => (ring) =>
    ring.map(([, py, pz]) => [side * (halfWidth(pz, py) - 0.004), py, pz]);
  for (const side of [-1, 1]) {
    const model = (ring) => ring.map(toModel(side));
    skin(
      d,
      [
        onBody(side)(model(foil.structure(station(side, 0.53), cut(0.53)))),
        model(foil.structure(station(side, JOIN), cut(0.53))),
      ],
      paint,
      { caps: [false, false] },
    );
    skin(
      d,
      [JOIN, TIP].map((x) => model(foil.structure(station(side, x), cut(TIP)))),
      paint,
      { caps: [true, false] },
    );
    skin(
      d,
      [
        station(side, TIP),
        ...[0, 25, 45, 60, 72, 82, 90].map((degrees) => tipStation(side, degrees)),
      ].map((s) => model(foil.structure(s))),
      paint,
      { caps: [true, false] },
    );
    // Fixed trailing edge between the cabin side and the flap's end rib: the flap starts 6 to 12
    // cm out from the body, which narrows aft.
    skin(
      d,
      [
        onBody(side)(model(foil.trailing(station(side, 0.53), cut(0.53), false))),
        model(foil.trailing(station(side, 0.575), cut(0.53), false)),
      ],
      paint,
      { caps: [false, true] },
    );
    for (let x = 0.75; x < 4.3; x += 0.39) {
      outline(
        d,
        chordwise(0.42, hingeZ(x) + 0.012).map((z) => onSkin(side, x, z, 0.003)),
        0.0015,
        metal,
        false,
      );
      for (let z = -0.78; z < 0.42; z += 0.12)
        if (z > hingeZ(x) + 0.012)
          d.add(new T.SphereGeometry(0.0025, 4, 2), metal, onSkin(side, x, z, 0.003));
    }
    // Spanwise lap line on the upper skin ahead of the spar.
    d.rod(onSkin(side, 0.6, 0.48, 0.002), onSkin(side, 4.27, 0.48, 0.002), 0.003, paint);
    d.add(new T.CylinderGeometry(0.045, 0.045, 0.012, 16), metal, onSkin(side, 1.2, 0.36, 0.006));
    // Flaps and ailerons turn about their hinge lines: a pivot on the line carries the dihedral
    // and the named node turns about its own x axis. (Turning about the body's x axis swung the
    // flap's outboard end 13 cm aft and 5 cm down at full flap.)
    for (const [name, span, list, multiplier] of [
      ['flap', FLAP, flaps, (-40 * Math.PI) / 180],
      ['aileron', AILERON, ailerons, -side * 0.35],
    ]) {
      const ends = span.map((x) => station(side, x)),
        u = cut(span[0]),
        pivot = group(
          root,
          `Cherokee-${name}-${side}-hinge`,
          toModel(side)(foil.hinge(ends[0], u).at),
        );
      pivot.rotation.z = side * dihedral;
      pivot.updateMatrix();
      const toLocal = pivot.matrix.clone().invert(),
        local = (p) => new T.Vector3(...p).applyMatrix4(toLocal).toArray(),
        node = group(pivot, `Cherokee-${name}-${side}`),
        kit = detailKit(node, name);
      skin(
        kit,
        ends.map((s) => model(foil.trailing(s, u)).map(local)),
        paint,
      );
      // Rib rivet lines on the upper skin, moving with the surface.
      for (let x = span[0] + 0.17; x < span[1] - 0.08; x += 0.18)
        outline(
          kit,
          chordwise(hingeZ(x) - 0.02, BACK + 0.02).map((z) => local(onSkin(side, x, z, 0.002))),
          0.0015,
          metal,
          false,
        );
      kit.finish();
      list.push({ node: node.name, axis: 'x', multiplier });
    }
    // Navigation light lens at the tip's outboard edge, behind its leading edge.
    {
      const s = { ...tipStation(side, 82), x: (side * (SPAN - 0.012)) / cos },
        u = (s.front - 0.4) / (s.front - s.back),
        [top, bottom] = [foil.point(s, u, 1), foil.point(s, u, -1)];
      d.add(
        new T.SphereGeometry(0.032, 10, 6),
        side > 0 ? d.red : d.green,
        toModel(side)([s.x, (top[1] + bottom[1]) / 2, 0.4]),
      );
    }
    if (side < 0) {
      // Wing walk on the right root, laid on the upper skin from the 25 % ridge to just short of
      // the flap hinge, one strip per skin facet so it follows the section's curve.
      const zs = chordwise(0.42, -0.46),
        inner = (z) => halfWidth(z, onSkin(-1, 0.55, z)[1]) + 0.004;
      for (let i = 0; i < zs.length - 1; i++) {
        const [z0, z1] = [zs[i], zs[i + 1]];
        quad(
          d,
          ...[
            [inner(z0), z0],
            [0.845, z0],
            [0.845, z1],
            [inner(z1), z1],
          ].map(([x, z]) => onSkin(-1, x, z, 0.004)),
          trim,
          [0, 1, 0],
        );
      }
      d.rod([-halfWidth(-0.96, 0.64), 0.64, -0.96], [-0.92, 0.34, -1.05], 0.015, metal);
      d.rod([-0.92, 0.34, -1.05], [-1.11, 0.34, -1.05], 0.015, metal);
    }
  }
  // Low all-moving stabilator, with separate anti-servo trailing tab.
  const st = group(root, 'Cherokee-stabilator', [0, 0.85, -4.0]),
    sd = detailKit(st, 'stabilator');
  for (const side of [-1, 1]) {
    wing(
      sd,
      [
        [0, 0, 0.36, -0.402],
        [side * 1.42, 0, 0.36, -0.402],
        [side * 1.524, 0, 0.28, -0.33],
      ],
      paint,
      0.045,
    );
    sd.rod([side * 0.17, 0.015, -0.25], [side * 1.4, 0.015, -0.25], 0.003, trim);
  }
  sd.finish();
  bindings.push({
    node: st.name,
    source: 'pitchInput',
    property: 'rotation',
    axis: 'x',
    scale: 0.25,
  });
  // The trailing edge runs 1 cm ahead of the rudder's leading edge (it used to stop 5 cm short
  // of it at the tip and 14 cm at the root, daylight between fin and rudder).
  const fin = [
    [-3.02, 1.12],
    [-3.3, 1.32],
    [-4.04, 2.23],
    [-4.354, 2.17],
    [-4.12, 1.0],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.036, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.036, a[1], a[0]],
      [-0.036, b[1], b[0]],
      [0.036, b[1], b[0]],
      [0.036, a[1], a[0]],
      paint,
      [0, 1, 0],
    );
  }
  const rg = group(root, 'Cherokee-rudder', [0, 1.1, -4.13]),
    rd = detailKit(rg, 'rudder');
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        [side * 0.04, -0.1, 0],
        [side * 0.04, 1.05, -0.23],
        [side * 0.04, 1.01, -0.4],
        [side * 0.04, -0.13, -0.16],
      ],
      navy,
      [side, 0, 0],
    );
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  d.add(new T.SphereGeometry(0.026, 8, 6), d.red, [0, 2.254, -4.05]);
  // Roof antenna rooted in the crown skin (its base stood 3 cm over the roof), and no deeper:
  // the headliner lies 12 mm under the skin.
  d.rod([0, ringAt(-0.31)[0][1] - 0.002, -0.31], [0, 2.02, -0.47], 0.008, metal);
  // C-series flat cowl face, separated cheeks, induction inlet, spinner and two-blade propeller.
  // C-series oval nose-bowl mouth around the spinner, with grille slats and a rolled lip, and
  // the landing light below it (Cherokee C front view).
  const mouth = rounded(
    [
      [-0.265, 1.35],
      [0.265, 1.35],
      [0.265, 1.15],
      [-0.265, 1.15],
    ],
    0.09,
  ).map(([x, y]) => [x, y, 2.363]);
  sheet(d, mouth, trim, [0, 0, 1]);
  outline(d, mouth, 0.01, paint);
  for (const y of [1.2, 1.25, 1.3]) d.rod([-0.245, y, 2.365], [0.245, y, 2.365], 0.004, metal);
  d.add(new T.CircleGeometry(0.05, 16), d.ivory, [0, 1.05, 2.364]);
  d.ring(0.05, 0.008, [0, 1.05, 2.365], metal);
  for (const side of [-1, 1]) {
    d.rod([side * 0.28, 0.78, 1.65], [side * 0.29, 0.65, 1.49], 0.025, metal);
    for (let i = 0; i < 9; i++)
      d.box(
        [0.009, 0.04, 0.022],
        [side * (halfWidth(2.05 - i * 0.04, 0.8) + 0.002), 0.8, 2.05 - i * 0.04],
        trim,
      );
  }
  d.box([0.14, 0.075, 0.02], [0, 0.94, 2.377], trim);
  const eg = group(root, 'engine-1', [0, 1.25, 2.37]),
    pg = group(eg, 'Cherokee-propeller'),
    pd = detailKit(pg, 'propeller');
  pd.add(new T.ConeGeometry(0.16, 0.29, 24).rotateX(Math.PI / 2), paint, [0, 0, 0.145]);
  for (const side of [-1, 1]) {
    const pts = [
      [side * 0.08, -0.025, 0],
      [side * 0.32, -0.07, 0.015],
      [side * 0.79, -0.065, -0.005],
      [side * 0.9652, -0.025, -0.02],
      [side * 0.9652, 0.035, -0.02],
      [side * 0.5, 0.075, 0.015],
      [side * 0.1, 0.035, 0],
    ];
    sheet(pd, pts, trim, [0, 0, 1]);
    sheet(
      pd,
      pts.map((p) => [p[0], p[1], p[2] - 0.015]),
      trim,
      [0, 0, -1],
    );
    pd.box([0.07, 0.065, 0.014], [side * 0.91, 0.005, -0.012], paint);
  }
  pd.finish();
  for (const [x, z, r] of [
    [0, 1.896, 0.22],
    [1.524, 0, 0.23],
    [-1.524, 0, 0.23],
  ]) {
    // A main leg and its fairing run on up their own lines into the wing, whose lower skin is
    // at y 0.81 to 0.83 here (they stopped 9 and 13 cm under it); the nose leg ends inside the
    // cowl.
    d.rod(x ? [x, 0.88, z - 0.075] : [x, 0.75, z - 0.06], [x, r, z], 0.028, metal);
    d.rod(x ? [x, 0.88, z - 0.251] : [x, 0.72, z - 0.18], [x, 0.36, z - 0.02], 0.024, paint);
    d.add(new T.CylinderGeometry(r, r, 0.14, 24).rotateZ(Math.PI / 2), rubber, [x, r, z]);
    for (const side of [-1, 1])
      d.add(new T.CircleGeometry(r * 0.51, 18).rotateY((side * Math.PI) / 2), metal, [
        x + side * 0.072,
        r,
        z,
      ]);
    // Smooth teardrop wheel pants, open underneath so tires remain grounded.
    const pant = [
      [-0.4, 0.025, 0.33, 0.37],
      [-0.3, 0.095, 0.27, 0.44],
      [-0.12, 0.135, 0.25, 0.49],
      [0.12, 0.14, 0.25, 0.5],
      [0.27, 0.105, 0.27, 0.45],
      [0.35, 0.035, 0.32, 0.4],
    ].map(([zz, w, b, t]) => ({
      z: z + zz,
      points: Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6,
          c = Math.cos(a),
          s = Math.sin(a);
        return [
          x + w * Math.sign(s) * Math.pow(Math.abs(s), 0.85),
          (b + t) / 2 + ((t - b) / 2) * Math.sign(c) * Math.pow(Math.abs(c), 0.85),
        ];
      }),
    }));
    loft(d, pant, paint);
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    trim,
    metal,
    rings,
    ringAt,
    halfWidth,
    windows,
    windscreen,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...cherokeeFrame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.25, 2.37] }],
    visual: {
      rotors: [{ node: pg.name, axis: 'z', multiplier: 1, engine: 'engine-1' }],
      gearNodes: [],
      flaps,
      ailerons,
      animation: { bindings },
      interior,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}
function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Cherokee-cockpit'),
    sideTrim = detailKit(cabin, 'cockpit-side-trim'),
    instruments = instrumentGeometry(cabin, 'Cherokee');
  const { bindings, derived, ink, black, red } = instruments;
  const face = mat('Cherokee-panel', '#a4a394'),
    vinyl = mat('Cherokee-seats', '#b09f80'),
    welt = mat('Cherokee-seat-trim', '#84765c', { roughness: 0.9 }),
    sidewall = mat('Cherokee-sidewall', '#bdb196'),
    insert = mat('Cherokee-side-insert', '#9d8f74'),
    ceiling = mat('Cherokee-headliner', '#d6cfbc'),
    carpet = mat('Cherokee-carpet', '#5b4c3f', { roughness: 1 }),
    belt = mat('Cherokee-belts', '#6a6252');
  root.userData.cabinLining = {
    frame: '#bdb196',
    ceiling: '#d6cfbc',
    wall: '#bdb196',
    floor: '#5b4c3f',
  };
  // The handbook's panel drawing, in its own pixels: a 3 1/8 inch dial is 110 across.
  const k = 0.079375 / 110,
    px = (u) => (750 - u) * k,
    py = (v) => 1.38 - (v - 100) * k,
    z = 1.04,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const fit = ([x, y, zz], margin = 0.012) => {
    const limit = m.halfWidth(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  // Roof skin height over x, from the section at a station.
  const roofAt = (zz, x) => {
    const ring = m.ringAt(zz).slice(0, 5),
      a = Math.abs(x);
    for (let i = 0; i < 4; i++)
      if (a <= ring[i + 1][0])
        return (
          ring[i][1] +
          ((ring[i + 1][1] - ring[i][1]) * (a - ring[i][0])) / (ring[i + 1][0] - ring[i][0])
        );
    return ring[4][1];
  };
  // The handbook's outline, its bends rounded: level shoulders and a step up over the radios.
  const base = 0.985,
    crown = [
      [0.49, 1.21],
      [0.487, 1.27],
      [0.47, 1.318],
      [0.43, 1.35],
      [0.36, 1.37],
      [0.24, 1.39],
      [0.12, 1.403],
      [0.06, 1.409],
      [0.03, 1.418],
      [0, 1.434],
      [-0.04, 1.444],
      [-0.1, 1.447],
      [-0.165, 1.444],
      [-0.2, 1.432],
      [-0.23, 1.416],
      [-0.27, 1.402],
      [-0.36, 1.382],
      [-0.43, 1.352],
      [-0.47, 1.318],
      [-0.487, 1.27],
      [-0.49, 1.21],
    ];
  sheet(
    d,
    [
      ...[base, 1.08, 1.15].map((y) => fit([0.6, y, z])),
      ...crown.map(([x, y]) => fit([x, y, z])),
      ...[1.15, 1.08, base].map((y) => fit([-0.6, y, z])),
    ],
    face,
    [0, 0, -1],
  );
  // The lower edge rolls under and forward, so the panel has a thickness from the seat.
  surface(
    d,
    [
      [base, 0],
      [base - 0.008, 0.003],
      [base - 0.01, 0.012],
      [base - 0.002, 0.1],
    ].map(([y, dz]) => [-0.6, 0.6].map((x) => fit([x, y, z + dz]))),
    face,
    { toward: () => [0, -1, -0.6], crease: 40 },
  );
  // Padded coaming, its deck running on to the foot of the windscreen.
  coaming(d, {
    // It ends at the windscreen's trim, a hand below the panel's shoulders.
    outline: crown.slice(2, -2),
    z,
    overhang: (_, y) => 0.01 + 0.036 * smoothstep(1.26, 1.38, y),
    thickness: 0.021,
    fit,
    material: m.trim,
    middle: [0, 1.25],
    sill: (x, y) => fit([x, Math.min(y + 0.02, roofAt(1.32, x) - 0.006), 1.325], 0.016),
  });
  const sources = {
    trueAirspeed: { component: 'aircraftState', path: ['airspeed'] },
    altitude: { component: 'transform', path: ['pos', 1] },
    roll: { component: 'aircraftState', path: ['roll'] },
    pitch: { component: 'aircraftState', path: ['pitch'] },
    yaw: { component: 'aircraftState', path: ['yaw'] },
    yawRate: { component: 'aircraftState', path: ['yawRate'] },
    sideslip: { component: 'aircraftState', path: ['sideslip'] },
    propNormalized: { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] },
    verticalSpeed: { component: 'aircraftState', path: ['verticalSpeed'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    // Two equal wing tanks, drawn on by turns: each gauge shows half of what is on board.
    ...fuelSignals('Cherokee', derived, { tankGallons: 0.5 / AVGAS_KG }),
  };
  Object.assign(derived, {
    mph: { op: 'divide', args: ['trueAirspeed', 0.44704] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    propHundreds: { op: 'multiply', args: ['propNormalized', 27] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
    climbHundreds: { op: 'multiply', args: ['verticalSpeed', 0.6 / 0.3048] },
    // The turn needle follows rate of turn, not bank: right is positive on the instrument.
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
  });
  // Flight instruments in two rows, in the order the early Cherokees had them: the directional
  // gyro beside the airspeed and the horizon to its right, the altimeter under the airspeed.
  const big = 55 * k,
    small = 0.0265,
    top = 212,
    second = 350,
    gauge = -0.004;
  instruments.dial(
    'airspeed',
    at(240, top, gauge),
    big,
    'mph',
    [
      [0, 0],
      [40, 0.35],
      [60, 0.85],
      [80, 1.45],
      [100, 2.1],
      [120, 2.75],
      [140, 3.45],
      [160, 4.15],
      [180, 4.8],
      [200, 5.45],
    ],
    [40, 60, 80, 100, 120, 140, 160, 180, 200],
    'TAS MPH',
    {
      minorStep: 10,
      responseSeconds: 0.2,
      // Handbook limits: flaps 57 to 115, normal 66 to 140, caution to 171.
      bands: [
        [57, 115, '#e9e9dc', 0.93],
        [66, 140, '#3d9552', 0.86],
        [140, 171, '#d8bb37', 0.86],
      ],
      marks: [[171, '#d74437']],
    },
  );
  instruments.directional('heading', at(407, top, gauge), big, 'trueHeading');
  instruments.attitude('attitude', at(575, top, gauge), big);
  instruments.navigation('vor-1', at(712, top, gauge), big, 'VOR ILS');
  instruments.altimeter('altimeter', at(240, second, gauge), big, 'feet');
  instruments.turnAndSlip('turn', at(407, second, gauge), big, {
    turn: 'rightYawRate',
    slip: 'sideslip',
    coordinator: false,
  });
  instruments.dial(
    'climb',
    at(575, second, gauge),
    big,
    'climbHundreds',
    [
      [-20, -4.2],
      [0, -Math.PI / 2],
      [20, 1.05],
    ],
    [-20, -15, -10, -5, 0, 5, 10, 15, 20],
    'FT/M X100',
    { responseSeconds: 0.7 },
  );
  instruments.navigation('vor-2', at(712, second, gauge), big, 'VOR');
  instruments.clock('clock', at(143, 232, gauge), small);
  const running = (idle, cruise, full) => [
      [0, 0],
      [0.25, idle],
      [0.85, cruise],
      [1, full],
    ],
    sweep = (lo, hi) => [
      [lo, -2.2],
      [hi, 2.2],
    ];
  instruments.dial(
    'suction',
    at(143, 350, gauge),
    small,
    'propNormalized',
    sweep(0, 10),
    [0, 2, 4, 6, 8, 10],
    'SUCTION',
    { reads: running(3.6, 5, 5.2), bands: [[4.8, 5.2, '#3d9552']] },
  );
  // Right of the radios: tachometer, exhaust and cylinder temperatures.
  instruments.dial(
    'tachometer',
    at(1084, 178, gauge),
    big,
    'propHundreds',
    [
      [0, -2.45],
      [35, 2.45],
    ],
    [0, 5, 10, 15, 20, 25, 30, 35],
    'RPM X100',
    {
      minorStep: 1,
      responseSeconds: 0.1,
      bands: [[5, 27, '#3d9552']],
      marks: [[27, '#d74437']],
    },
  );
  instruments.dial(
    'exhaust',
    at(1198, 178, gauge),
    small,
    'propNormalized',
    sweep(7, 17),
    [7, 9, 11, 13, 15, 17],
    'EGT X100',
    {
      reads: [
        [0, 7],
        [0.25, 10],
        [0.85, 14],
        [1, 14.6],
      ],
    },
  );
  instruments.dial(
    'cylinder',
    at(1290, 196, gauge),
    small,
    'propNormalized',
    sweep(1, 5),
    [1, 2, 3, 4, 5],
    'CYL X100',
    {
      reads: [
        [0, 1],
        [0.25, 2.4],
        [0.85, 3.6],
        [1, 3.9],
      ],
      bands: [[2, 4.75, '#3d9552']],
      marks: [[5, '#d74437']],
    },
  );
  // The engine cluster: six small movements under one cover plate.
  const plate = at(1140, 330, -0.003);
  d.add(place(roundedBox([0.138, 0.088, 0.006], 0.003, 1, 1), plate), m.trim);
  const arc = (lo, hi) => [
    [lo, -1.05],
    [hi, 1.05],
  ];
  for (const [i, [label, range, ticks, caption, reads, bands]] of [
    ['fuel-left', [0, 25], [0, 10, 25], 'FUEL L'],
    ['fuel-right', [0, 25], [0, 10, 25], 'FUEL R'],
    ['fuel-pressure', [0, 8], [0, 4, 8], 'FUEL PSI', running(3, 4.6, 5), [[0.5, 8, '#3d9552']]],
    ['oil-pressure', [0, 100], [0, 50, 100], 'OIL PSI', running(38, 74, 80), [[60, 90, '#3d9552']]],
    [
      'oil-temperature',
      [60, 245],
      [60, 150, 245],
      'OIL F',
      [
        [0, 60],
        [0.25, 130],
        [0.85, 185],
        [1, 195],
      ],
      [[75, 245, '#3d9552']],
    ],
    ['ammeter', [0, 60], [0, 30, 60], 'AMPS', running(12, 18, 18)],
  ].entries())
    instruments.dial(
      label,
      [plate[0] + 0.044 - (i % 3) * 0.044, plate[1] + (i < 3 ? 0.0212 : -0.0212), z - 0.0085],
      0.0185,
      // The fuel is simulated; the others follow the engine's speed.
      reads ? 'propNormalized' : 'Cherokee.tankGallons',
      arc(...range),
      ticks,
      caption,
      {
        reads,
        bands,
        bezel: { width: 0.05 },
      },
    );
  // 1960s radios in the middle: audio, two navcoms, the ADF receiver and the transponder, with
  // the ADF needle over them. It points as if tuned to a far beacon in the north.
  avionicsStack(
    cabin,
    'Cherokee-radio',
    [
      'audio',
      'navcom',
      ['navcom', { lines: ['122.80 126.70  113.90 109.30'] }],
      'adf',
      'transponder',
    ],
    { at: [px(892), 1.342, z - 0.003] },
  );
  instruments.dial(
    'adf',
    [px(892), 1.383, z + gauge],
    0.03,
    'trueHeading',
    [
      [0, 0],
      [2 * Math.PI, -2 * Math.PI],
    ],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => (n * Math.PI) / 6),
    'ADF',
    {
      minorStep: Math.PI / 18,
      period: 2 * Math.PI,
      // The scale runs with bearing, the needle against heading: letter it by its angle.
      tickLabels: Object.fromEntries(
        Array.from({ length: 12 }, (_, i) => [
          (i * Math.PI) / 6,
          i % 3 ? '' : ['N', 'W', 'S', 'E'][i / 3],
        ]),
      ),
    },
  );
  // Compass on the windscreen's centre post.
  whiskyCompass(cabin, 'Cherokee', instruments, {
    at: [0, 1.6, 0.83],
    mount: [0, 1.655, 0.862],
  });

  // Rows of switches left of the quadrant, breakers at the panel's left end and lower right.
  const switches = ['MASTER', 'PUMP', 'LANDING', 'BEACON', 'NAV', 'PITOT'];
  const switchX = (i) => 0.318 - i * 0.031;
  d.add(place(roundedBox([0.19, 0.036, 0.004], 0.003, 1, 1), [0.2405, 1.031, z - 0.001]), m.trim);
  toggles(
    d,
    switches.map((_, i) => [switchX(i), 1.026]),
    z - 0.003,
    { metal: m.metal },
  );
  switches.forEach((text, i) => {
    d.text(text, [switchX(i), 1.042, z - 0.0036], 0.0042, Math.PI, ink);
  });
  const buttons = (columns, rows, x0, y0, dx, dy) =>
    Array.from({ length: columns * rows }, (_, i) => [
      x0 - (i % columns) * dx,
      y0 - Math.floor(i / columns) * dy,
    ]);
  breakers(d, buttons(3, 3, 0.468, 1.128, 0.021, 0.022), z, {
    collar: m.metal,
    button: black,
    ink,
  });
  breakers(d, buttons(9, 1, -0.29, 1.03, 0.0205, 0), z, { collar: m.metal, button: black, ink });
  // Primer, cabin heat and defroster on push rods.
  for (const [x, label] of [
    [-0.13, 'PRIMER'],
    [-0.18, 'CABIN HEAT'],
    [-0.23, 'DEFROST'],
  ]) {
    d.add(bar([x, 1.022, z], [x, 1.022, z - 0.014], 0.0026, 6), m.metal);
    d.add(
      place(
        lathe(
          [
            [0.004, 0],
            [0.0088, 0.004],
            [0.0082, 0.011],
            [0, 0.0125],
          ],
          12,
        ),
        [x, 1.022, z - 0.012],
        [-Math.PI / 2, 0, 0],
      ),
      black,
    );
    d.text(label, [x, 1.046, z - 0.001], 0.0042, Math.PI, black);
  }
  // Glove box door with the type's name.
  d.add(place(roundedBox([0.172, 0.082, 0.005], 0.004, 1, 1), at(1282, 484, -0.002)), m.trim);
  d.add(place(roundedBox([0.024, 0.01, 0.008], 0.003, 1, 1), at(1282, 446, -0.007)), m.metal);
  d.text('CHEROKEE 180', at(1282, 488, -0.0055), 0.012, Math.PI, d.ivory);
  // Hour meter beside the cluster.
  d.add(place(roundedBox([0.046, 0.026, 0.006], 0.003, 1, 1), at(1330, 322, -0.002)), m.trim);
  d.text('1843 2', at(1330, 322, -0.0056), 0.009, Math.PI, ink);
  panelScrews(
    d,
    [
      [0.455, 1.32],
      [0.3075, 1.36],
      [0.187, 1.375],
      [0.077, 1.385],
      [0.012, 1.385],
      [-0.198, 1.385],
      [-0.29, 1.372],
      [-0.44, 1.32],
      [0.47, 1.05],
      [0.1, 1.09],
      [-0.27, 1.06],
      [-0.47, 1.16],
      [-0.47, 1.055],
    ],
    z,
    m.metal,
  );

  // Twin Piper yokes: a squared U of black tube, the horns rising straight from a cross bar,
  // on a chrome column with a round hub boss (PA-28 cockpit photograph, C-FGMX). The wheel rides
  // about 15 cm out of the panel (the G-BOYH photograph), and the column runs 9 cm on into it,
  // past the wheel's 4 cm of aft travel.
  const P = partPalette();
  for (const u of [409, 1084]) {
    const x = px(u),
      y = py(460),
      g = group(cabin, `Cherokee-yoke-${u}`, [x, y, 1.05]),
      dd = detailKit(g, 'yoke'),
      w = 0.13,
      r = 0.025;
    dd.add(
      place(
        lathe(
          [
            [0.0165, 0],
            [0.0165, 0.28],
            [0, 0.28],
          ],
          16,
        ),
        [0, 0, 0.08],
        [-Math.PI / 2, 0, 0],
      ),
      m.metal,
    );
    // The column's gland in the panel.
    d.add(
      place(
        lathe(
          [
            [0.018, 0],
            [0.03, 0],
            [0.028, 0.006],
            [0.02, 0.011],
            [0.018, 0.011],
          ],
          16,
        ),
        [x, y, z],
        [-Math.PI / 2, 0, 0],
      ),
      black,
    );
    const corner = (sx) =>
      Array.from({ length: 4 }, (_, i) => {
        const a = (i / 3) * (Math.PI / 2);
        return [sx * (w - r + Math.sin(a) * r), -0.045 + r - Math.cos(a) * r, -0.2];
      });
    dd.add(
      tube(
        [
          [w, 0.085, -0.2],
          [w, -0.045 + r, -0.2],
          ...corner(1).reverse(),
          ...corner(-1),
          [-w, -0.045 + r, -0.2],
          [-w, 0.085, -0.2],
        ],
        0.0115,
        12,
      ),
      P.grip,
    );
    for (const sx of [-1, 1])
      dd.add(
        place(
          loftUp(
            [0, 0.06, 0.1, 0.11].map((yy, i) => ({
              y: yy,
              points: contour(
                0,
                0,
                [0.015, 0.0155, 0.015, 0.008][i],
                [0.016, 0.017, 0.016, 0.009][i],
                14,
                2.2,
              ),
            })),
          ),
          [sx * w, 0.005, -0.2],
        ),
        P.grip,
      );
    dd.add(
      place(
        lathe(
          [
            [0, 0],
            [0.034, 0],
            [0.036, 0.008],
            [0.03, 0.016],
            [0, 0.018],
          ],
          18,
        ),
        [0, -0.035, -0.188],
        [-Math.PI / 2, 0, 0],
      ),
      P.grip,
    );
    dd.add(place(new T.CircleGeometry(0.02, 18).rotateY(Math.PI), [0, -0.035, -0.2065]), m.metal);
    dd.text('PIPER', [0, -0.035, -0.207], 0.005, Math.PI, P.grip);
    dd.finish();
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.04 },
    );
  }

  // Throttle quadrant at the foot of the center panel: the levers pivot behind the panel and
  // come out through a slotted face, throttle (black) then mixture (red); carburetor heat on the
  // right. The Johnson-bar flap handle lies on the floor between the front seats.
  const quadrant = [0.015, 0.985, 1.04];
  d.add(
    place(roundedBox([0.2, 0.078, 0.07], 0.01, 1, 2), [quadrant[0], 1.005, quadrant[2] - 0.03]),
    m.trim,
  );
  for (const x of [0.065, 0.005, -0.06])
    d.add(place(roundedBox([0.013, 0.052, 0.002], 0.002, 1, 1), [x, 1.0, 0.9745]), black);
  for (const [x, label] of [
    [0.065, 'THROTTLE'],
    [0.005, 'MIXTURE'],
    [-0.06, 'CARB HEAT'],
  ])
    d.text(label, [x, 1.034, 0.9743], 0.0052, Math.PI, ink);
  const throttle = group(cabin, 'Cherokee-throttle', [0.065, 0.93, 1.07]),
    td = detailKit(throttle, throttle.name);
  leverGeometry(td, { style: 'throttle', height: 0.15, rake: -0.15, scale: 1.15 });
  throttle.userData.aircraftControl = {
    action: 'power',
    motion: { property: 'rotation', axis: 'x', scale: 0.6, offset: -0.3 },
  };
  td.finish();
  leverGeometry(placedKit(d, [-0.06, 0.95, 1.07]), {
    style: 'condition',
    height: 0.12,
    rake: -0.12,
    scale: 0.7,
  });
  const flapLever = group(cabin, 'Cherokee-flap-lever', [0, 0.675, 0.47]);
  const fd = detailKit(flapLever, flapLever.name);
  flapSelectorGeometry(fd, { style: 'johnson', height: 0.22 });
  flapLever.userData.aircraftControl = {
    action: 'flaps',
    motion: { property: 'rotation', axis: 'x', scale: 0.55 },
  };
  fd.finish();

  // Floor, firewall, and the bulkhead behind the baggage bay.
  const floor = 0.6575,
    aft = -1.02;
  fittedFloor(d, m.rings, carpet, { y: floor, front: 1.3, back: aft, width: 1.0 });
  cockpitBulkhead(d, root, {
    z: 1.31,
    yFrom: 0.62,
    yTo: 1.0,
    material: m.trim,
    steps: 8,
  });
  cockpitBulkhead(d, root, {
    z: aft + 0.005,
    yFrom: 0.62,
    yTo: 1.6,
    material: insert,
    steps: 14,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  // Vinyl seats: two on rails and the rear bench, sewn in upright channels.
  const palette = { cushion: vinyl, trim: welt, metal: m.metal, strap: belt, buckle: m.metal };
  for (const x of [-0.25, 0.25])
    crewSeat(d, 'light', {
      at: [x, 0.84, 0.25],
      width: 0.42,
      depth: 0.45,
      back: 0.52,
      headrest: false,
      floor: 0.84 - floor,
      palette,
    });
  crewSeat(d, 'bench', {
    at: [0, 0.86, -0.66],
    places: 2,
    width: 0.42,
    depth: 0.43,
    back: 0.48,
    headrest: false,
    harness: false,
    floor: 0.86 - floor,
    palette,
  });

  // Side walls: vinyl over a darker insert with an armrest, a map pocket by each knee. The only
  // door is on the right, with its lever ahead of the armrest and the second latch at its top.
  const sill = (zz) =>
      (zz > -0.03 ? 1.248 + (zz - 0.054) * 0.066 : 1.25 + (zz + 0.046) * 0.075) - 0.026,
    lowest = 0.69,
    arm = 1.03,
    rows = armrestRows(arm, 0.11);
  for (const side of [-1, 1]) {
    for (const [front, back, from, to, marks] of [
      [1.02, -0.015, -0.01, 0.42, [0.42, 0.385, 0.35, 0.06, 0.025]],
      [-0.028, aft + 0.02, -0.62, -0.1, [-0.1, -0.135, -0.17, -0.55, -0.585]],
    ]) {
      const high = (zz) => (zz < -0.62 ? sill(-0.62) - (-0.62 - zz) * 0.2 : sill(zz));
      wallPanel(sideTrim, {
        side,
        wall: m.halfWidth,
        inset: 0.01,
        material: insert,
        split: [11, sidewall],
        zs: panelStations(front, back, marks),
        ys: (zz) => rows(lowest, high(zz)),
        depth: armrestDepth({
          front,
          back,
          bottom: lowest,
          top: high,
          armrest: { y: arm, from, to, reach: 0.038 },
        }),
      });
    }
    mapPocket(sideTrim, {
      side,
      wall: m.halfWidth,
      front: 0.9,
      back: 0.56,
      bottom: 0.75,
      top: 0.94,
      inset: 0.024,
      material: sidewall,
      dark: m.trim,
    });
  }
  const latchX = -(m.halfWidth(0.52, 1.12) - 0.028);
  sideTrim.add(place(roundedBox([0.008, 0.045, 0.14], 0.003, 1, 2), [latchX, 1.12, 0.52]), m.trim);
  sideTrim.add(
    place(roundedBox([0.012, 0.018, 0.115], 0.005, 1, 2), [latchX + 0.013, 1.12, 0.505]),
    m.metal,
  );
  // The fuel selector stands on the left wall by the pilot's knee: LEFT, RIGHT and OFF.
  const cock = m.halfWidth(0.96, 0.99) - 0.03;
  d.add(place(roundedBox([0.006, 0.1, 0.1], 0.003, 1, 1), [cock, 0.985, 0.965]), m.trim);
  d.add(
    place(new T.CylinderGeometry(0.03, 0.033, 0.012, 20).rotateZ(Math.PI / 2), [
      cock - 0.008,
      0.985,
      0.965,
    ]),
    red,
  );
  d.add(
    place(roundedBox([0.016, 0.014, 0.07], 0.004, 1, 1), [cock - 0.02, 0.985, 0.957], [0.5, 0, 0]),
    ink,
  );

  for (const side of [-1, 1])
    for (const j of [-1, 1]) {
      const pedal = group(cabin, `Cherokee-pedal-${side}-${j}`, [
        side * 0.25 + j * 0.08,
        0.77,
        1.2,
      ]);
      const pd = detailKit(pedal, pedal.name);
      gaPedal(pd, { side: j, drop: 0.07 });
      pedal.userData.aircraftControl = {
        action: 'yaw',
        // Right rudder pushes the right pedal (-X) forward.
        motion: { property: 'position', axis: 'z', scale: -j * 0.035 },
      };
      pd.finish();
    }

  // Behind the panels: the footwell sides, then the posts and headers round the windows.
  cabinLiner(d, root, {
    zFrom: 1.32,
    zTo: 1.0,
    yFrom: 0.6,
    yTo: 1.34,
    material: sidewall,
    zSteps: 3,
    rows: 3,
    reach: 0.62,
  });
  for (const [zFrom, zTo, yTo, zSteps] of [
    [1.02, -0.045, 1.675, 7],
    [-0.045, -0.35, 1.59, 2],
    [-0.35, aft, 1.47, 4],
  ])
    cabinLiner(d, root, {
      zFrom,
      zTo,
      yFrom: 1.0,
      yTo,
      from: 0.3,
      material: sidewall,
      zSteps,
      rows: 2,
      depth: 4,
      reach: 0.62,
      inset: 0.012,
    });
  // The headliner rolls down to the window tops and runs from the windscreen header to the
  // bulkhead.
  const eaves = (zz) =>
    (zz > -0.03 ? 1.655 + (zz - 0.03) * 0.064 : 1.627 + (zz + 0.065) * 0.187) + 0.024;
  headliner(
    d,
    [0.575, 0.5, 0.3, 0.05, -0.04, -0.2, -0.42, -0.7, aft].map((zz) => {
      const low = Math.min(eaves(zz), roofAt(zz, 0) - 0.06),
        wall = m.halfWidth(zz, low) - 0.018,
        topAt = (f) => roofAt(zz, wall * f) - 0.016;
      return {
        z: zz,
        half: [
          [0, topAt(0)],
          [wall * 0.35, topAt(0.35)],
          [wall * 0.65, topAt(0.65)],
          [wall * 0.85, topAt(0.85) - 0.004],
          [wall * 0.955, (topAt(0.95) + low) / 2 + 0.008],
          [wall, low],
        ],
      };
    }),
    ceiling,
  );
  for (const { side, loop } of m.windows)
    glassSurround(d, loop, sidewall, {
      normal: [-side, 0, 0],
      inset: 0.02,
      lap: 0.004,
      width: 0.03,
    });
  glassSurround(d, m.windscreen, sidewall, {
    toward: [0, 1.25, 0.3],
    inset: 0.03,
    lap: 0.01,
    width: 0.045,
    // The foot of the windscreen is the coaming's.
    skip: (i) => m.windscreen[i][2] > 1.2 && m.windscreen[(i + 1) % m.windscreen.length][2] > 1.2,
  });
  // The centre post, trimmed inside.
  frameTrim(
    d,
    [2, 3].map((i) => [...m.rings[i].points[0], m.rings[i].z]),
    sidewall,
    { center: 0.6, inset: 0.016, radius: 0.013 },
  );
  for (const side of [-1, 1])
    sunVisor(d, {
      at: [side * 0.24, 1.735, 0.55],
      size: [0.32, 0.13],
      rotation: [-0.1, 0, 0],
      material: insert,
      metal: m.metal,
    });
  // The stabilator trim crank and its indicator between the front seats, overhead.
  const crank = roofAt(0.2, 0) - 0.016;
  d.add(place(roundedBox([0.07, 0.014, 0.16], 0.006, 1, 2), [0, crank - 0.004, 0.2]), sidewall);
  d.add(bar([0, crank, 0.2], [0, crank - 0.045, 0.2], 0.009, 10), m.metal);
  d.add(
    tube(
      [
        [0, crank - 0.045, 0.2],
        [0.085, crank - 0.05, 0.2],
      ],
      0.007,
      8,
    ),
    m.metal,
  );
  d.add(bar([0.085, crank - 0.045, 0.2], [0.085, crank - 0.1, 0.2], 0.011, 10), m.trim);
  // The door's upper latch.
  const upper = [-0.36, roofAt(0.27, 0.36) - 0.028, 0.27];
  d.add(place(roundedBox([0.05, 0.012, 0.09], 0.004, 1, 1), upper), m.trim);
  d.add(
    place(roundedBox([0.014, 0.014, 0.075], 0.004, 1, 1), [upper[0], upper[1] - 0.012, upper[2]]),
    m.metal,
  );
  d.finish();
  sideTrim.finish();
  finishCockpit(cabin, (mesh) => {
    if ([vinyl, welt, sidewall, insert, ceiling, carpet].some((x) => x.name === mesh.material.name))
      return 'vinyl';
  });
  // Ignition key below the flight instruments, left of center; the parking brake pull handle
  // under the center panel.
  const stations = [
    {
      action: 'engine',
      style: 'key',
      at: [0.395, 1.04, z - 0.001],
      label: 'MAGS',
      labelAt: [0, 0.028, -0.001],
      labelHeight: 0.0055,
    },
    {
      action: 'brake',
      style: 'tee',
      at: [0.17, 0.994, z - 0.001],
      label: 'PARK',
      labelAt: [0.036, 0.0, -0.001],
      labelHeight: 0.0045,
    },
    {
      action: 'mixture',
      style: 'mixture',
      at: [0.005, 0.93, 1.07],
      height: 0.15,
      rake: -0.15,
      scale: 1.15,
      motion: { property: 'rotation', axis: 'x', scale: 0.6, offset: -0.3 },
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
