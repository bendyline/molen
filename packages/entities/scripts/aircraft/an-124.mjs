/** An-124-100: individual Ruslan stations, ten main struts and six-place analog flight deck.
 * See reference-review.json for diagram discrepancies and estimated cockpit dimensions. */
import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { cockpitBulkhead, cockpitLiner } from './cockpit-fit.mjs';
import {
  bar,
  flapSelectorGeometry,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  contour as superEllipse,
  tube,
} from './cockpit-parts.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

export const an124Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 3.7,
  cy: 6.2,
  ry: 4.1,
  cabinZ: 27.33,
  cabinWidth: 3.0,
  eye: [0.98, 9.38, 27.33],
  panelZ: 28.2,
  floor: 8.01,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
function hinge(root, name, stations, material, bindings, source, scale) {
  const a = stations[0],
    b = stations.at(-1),
    mount = group(root, `${name}-mount`, a.slice(0, 3)),
    g = group(mount, name);
  mount.quaternion.setFromUnitVectors(
    new T.Vector3(1, 0, 0),
    new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
  );
  const inv = new T.Matrix4()
      .compose(mount.position, mount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    temp = new T.Group(),
    d = detailKit(temp, name);
  wing(d, stations, material);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) m.geometry.applyMatrix4(inv);
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
}
/** A loft target whose faces point inward: intake lips and ducts are seen from inside, where an
 * outward-facing, single-sided lip was culled and showed the cowl's inner skin instead. */
const inward = (d) => ({
  add: (geometry, material, at) => {
    const normal = geometry.getAttribute('normal');
    if (normal)
      for (let i = 0; i < normal.count; i++)
        normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    if (geometry.index) {
      const a = geometry.index.array;
      for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
    } else
      for (const attribute of Object.values(geometry.attributes))
        for (let i = 0; i < attribute.count; i += 3)
          for (let c = 0; c < attribute.itemSize; c++) {
            const t = attribute.array[(i + 1) * attribute.itemSize + c];
            attribute.array[(i + 1) * attribute.itemSize + c] =
              attribute.array[(i + 2) * attribute.itemSize + c];
            attribute.array[(i + 2) * attribute.itemSize + c] = t;
          }
    return d.add(geometry, material, at);
  },
});
export function buildAn124(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('AN124-airframe', '#dce0df', { side: T.DoubleSide }),
    dark = mat('AN124-trim', '#283237', { side: T.DoubleSide }),
    metal = mat('AN124-alloy', '#acb5b8', { metalness: 0.7 }),
    seam = mat('AN124-seam', '#78858c'),
    rubber = mat('AN124-tire', '#171d20'),
    glass = mat('AN124-glass', '#a5c2ca', {
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'AN124-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side coordinates from the cited public-domain drawing; overall length69.1m. Plan widths follow
  // the Commons PD 3-view: blunt ogival nose, 8m barrel and a broad ramp section.
  const ppm = 1074 / 69.1,
    sz = (u) => 34.55 - (u - 866) / ppm,
    sy = (v) => (1042 - v) / ppm;
  // Windshield station and flight-deck roof follow the side photographs: a steep screen rising
  // about 1.1m to a roof level with the barrel (the drawing's sill is lower, but its cupola dips
  // below the barrel and would cut the authored flight deck).
  const sections = [
    [866, 0.025, 970, 969],
    [880, 1.3, 990, 946],
    [920, 2.75, 1001, 923],
    [950, 3.3, 1007, 906],
    [974, 3.6, 1011, 889],
    [990, 3.72, 1013, 888],
    [1040, 3.92, 1017, 889],
    [1168, 4.0, 1018, 890],
    [1305, 4.0, 1019, 889],
    [1440, 4.0, 1018, 888],
    [1570, 3.95, 1008, 888],
    [1680, 3.6, 987, 888],
    [1770, 3.15, 960, 887],
    [1845, 2.2, 934, 887],
    [1904, 0.95, 918, 893],
    [1940, 0.025, 902, 902],
  ];
  // Round Ruslan section (head-on photographs): a circular nose, a broad flat-topped upper deck
  // over the flight deck and a full, flat lower body aft. Index order is unchanged.
  const section = (i, w, bottom, top) => {
    const [crown, belly, k] =
        i < 3
          ? [2.1, 2.3, 0.45]
          : i < 7
            ? [2.45, 2.6, 0.42]
            : i < 10
              ? [2.4, 2.8, 0.45]
              : [2.3, 3, 0.5],
      mid = bottom + k * (top - bottom),
      up = (a) => [
        w * Math.pow(Math.sin(a), 2 / crown),
        mid + (top - mid) * Math.pow(Math.cos(a), 2 / crown),
      ],
      down = (a) => [
        w * Math.pow(Math.sin(a), 2 / belly),
        mid - (mid - bottom) * Math.pow(Math.cos(a), 2 / belly),
      ],
      right = [up(0), up(0.5), up(0.98), up(1.42), down(1.42), down(0.98), down(0.5), down(0)];
    return [
      ...right,
      ...right
        .slice(1, 7)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ];
  };
  const rings = sections.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z],
    lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // Blunt visor and rounded tail-cone ends: domed rings between each tip and its neighbour.
  const domeRings = (tip, next) => {
    const tipY = (tip.points[0][1] + tip.points[7][1]) / 2,
      nextY = (next.points[0][1] + next.points[7][1]) / 2;
    return [0.02, 0.08, 0.25, 0.52].map((f) => {
      const s = Math.sqrt(1 - (1 - f) * (1 - f)),
        y = tipY + (nextY - tipY) * f;
      return {
        z: tip.z + (next.z - tip.z) * f,
        points: next.points.map(([x, yy]) => [x * s, y + (yy - nextY) * s]),
      };
    });
  };
  const nose = domeRings(rings[0], rings[1]),
    tail = domeRings(rings.at(-1), rings.at(-2)).reverse();
  const glazed = (i, j) =>
    (i === 3 && [0, 1, 12, 13].includes(j)) || ([4, 5].includes(i) && [1, 12].includes(j));
  loft(d, [rings[0], ...nose, ...rings.slice(1, -1), ...tail, rings.at(-1)], paint, {
    skip: (i, j) => glazed(i - nose.length, j),
  });
  // Glazing is cut into the skin facets so it follows the crown: two front panes either side of
  // a center post, a quarter pane and two side windows each side. The cut facet is triangulated
  // in its own (u, v) space with normals blended from the neighbouring stations, so it keeps the
  // shell's smooth shading instead of reading as a flat pale patch.
  const normalAt = (i, j) => {
    const q = p(i, j),
      mid = (rings[i].points[0][1] + rings[i].points[7][1]) / 2,
      n = new T.Vector3(...p(i, j + 1))
        .sub(new T.Vector3(...p(i, j - 1)))
        .cross(new T.Vector3(...p(Math.max(i - 1, 0), j)).sub(new T.Vector3(...p(i + 1, j))))
        .normalize();
    return n.dot(new T.Vector3(q[0], q[1] - mid, 0)) < 0 ? n.negate() : n;
  };
  const glaze = (i, j, side, panes) => {
    const m = (q) => [q[0] * side, q[1], q[2]],
      a = m(p(i, j)),
      b = m(p(i + 1, j)),
      c = m(p(i + 1, j + 1)),
      e = m(p(i, j + 1)),
      [na, nb, nc, ne] = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ].map(([ii, jj]) => m(normalAt(ii, jj).toArray())),
      at = (u, v) => lerp(lerp(a, b, v), lerp(e, c, v), u),
      normal = (u, v) => new T.Vector3(...lerp(lerp(na, nb, v), lerp(ne, nc, v), u)).normalize(),
      outer = [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      holes = panes.map(([u0, u1, v0, v1]) => [
        [u0, v0],
        [u0, v1],
        [u1, v1],
        [u1, v0],
      ]),
      uv = [outer, ...holes].flat(),
      index = T.ShapeUtils.triangulateShape(
        outer.map(([u, v]) => new T.Vector2(u, v)),
        holes.map((h) => h.map(([u, v]) => new T.Vector2(u, v))),
      ).flat();
    for (let k = 0; k < index.length; k += 3) {
      const [pa, pb, pc] = index.slice(k, k + 3).map((n) => new T.Vector3(...at(...uv[n])));
      if (
        pb
          .sub(pa)
          .cross(pc.sub(pa))
          .dot(normal(...uv[index[k]])) < 0
      )
        [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => at(...q)),
        3,
      ),
    );
    geometry.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => normal(...q).toArray()),
        3,
      ),
    );
    geometry.setIndex(index);
    d.add(geometry, paint);
    for (const h of holes) {
      const pane = h.map((q) => at(...q));
      sheet(d, pane, glass, normal(0.5, 0.5).toArray());
      outline(d, pane, 0.028, dark);
    }
    return at;
  };
  for (const side of [-1, 1]) {
    const front = glaze(3, 0, side, [[0.05, 0.93, 0.28, 0.95]]);
    glaze(3, 1, side, [[0.04, 0.4, 0.5, 0.95]]);
    glaze(4, 1, side, [[0.06, 0.4, 0.12, 0.88]]);
    glaze(5, 1, side, [[0.06, 0.4, 0.04, 0.28]]);
    // Wiper parked along the sill below the front pane, off the glass the pilot looks through.
    const lift = (q) => [q[0], q[1] + 0.02, q[2] + 0.012];
    d.rod(lift(front(0.2, 0.24)), lift(front(0.45, 0.24)), 0.012, dark);
    d.rod(lift(front(0.45, 0.24)), lift(front(0.68, 0.23)), 0.01, dark);
  }
  // Plan-view calibrated stations. Anhedral (about 5.5 degrees) is matched to a long-lens frontal
  // photograph (Moffett, visor up): the drawing's front view droops the outer panels too far.
  // Main engine span stations use operator dimensions.
  const ws = [
    [0, 9.55, 15.2, 0.5, 0.5],
    [3.7, 9.45, 13.9, -0.2, 0.48],
    [9.932, 8.89, 9.35, -2.25, 0.4],
    [17.688, 8.1, 4.25, -5.55, 0.3],
    [28.5, 7.05, -3.15, -8.75, 0.17],
    [35.1, 6.41, -7.45, -10.8, 0.1],
    [36.65, 6.26, -9.3, -11.5, 0.055],
  ];
  const station = (x) => {
    const i = ws.findIndex((a) => a[0] >= x),
      a = ws[Math.max(0, i - 1)],
      b = ws[Math.max(1, i)],
      t = (x - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => (j === 0 ? x : v + (b[j] - v) * t));
  };
  const cut = (x, side) => {
    const [xx, y, le, te, h] = station(x);
    return [side * xx, y, le + (te - le) * 0.76, te, h * 0.3];
  };
  const flaps = [
    [0, 3.71, 13.2],
    [1, 13.24, 22.5],
    [2, 22.54, 28.4],
  ];
  // The fixed wing as lofted: the planform rows and one between each pair of flaps, and where it
  // ends at each. Each flap is one straight panel, so at a planform kink inside a flap's span
  // the wing ends on that flap's own hinge line, and its edge turns between flaps. At 0.76 of
  // the chord at the kinks, the wing stopped 0.12 m short of the inner flap at the inboard
  // engine, with sky along the hinge line, and ran 0.2 m into the middle flap at the outboard one.
  const lofted = [
      ...ws,
      ...flaps.slice(1).map(([, lo], k) => station((flaps[k][2] + lo) / 2)),
    ].sort((a, b) => a[0] - b[0]),
    back = lofted.map(([x, , le, te]) => {
      const span = flaps.find(([, lo, hi]) => x > lo && x < hi);
      if (!span) return le + (te - le) * 0.76;
      const [a, b] = [span[1], span[2]].map((v) => cut(v, 1)[2]);
      return a + ((b - a) * (x - span[1])) / (span[2] - span[1]);
    });
  const wingBack = (x) => {
    const i = Math.max(
        1,
        lofted.findIndex((a) => a[0] >= x),
      ),
      a = lofted[i - 1][0];
    return back[i - 1] + ((back[i] - back[i - 1]) * (x - a)) / (lofted[i][0] - a);
  };
  // The wing's upper skin at span x and station zz, as `wing` draws the fixed panel: full
  // section height a quarter of the way back, 0.52 of it at three quarters, none at either edge.
  const wingTop = (x, zz) => {
    const [, y, le, , h] = station(x),
      g = Math.min(1, Math.max(0, (le - zz) / (le - wingBack(x)))),
      rise = g < 0.25 ? g / 0.25 : g < 0.75 ? 1 - 0.96 * (g - 0.25) : (0.52 * (1 - g)) / 0.25;
    return y + h * rise;
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      lofted.map(([x, y, le, , h], i) => [side * x, y, le, back[i], h]),
      paint,
    );
    for (const [j, lo, hi] of flaps)
      hinge(
        root,
        `AN124-flap-${side}-${j}`,
        [lo, hi].map((x) => cut(x, side)),
        paint,
        bindings,
        'flapPosition',
        -side * 0.6,
      );
    hinge(
      root,
      `AN124-aileron-${side}`,
      [28.45, 35.1, 36.65].map((x) => cut(x, side)),
      paint,
      bindings,
      'rollInput',
      -0.3,
    );
    // Seam lines and their fasteners lie on the upper skin of the fixed wing. They were drawn at
    // fixed fractions of the section height: the chordwise rod ran straight from 0.4 m above
    // the leading edge to above the flap, and the aft spanwise line stood up to 0.28 m clear.
    for (const x of [5.1, 9.3, 13.2, 17.7, 22.5, 28.4, 33]) {
      const [, y, le, te] = station(x),
        chord = le - wingBack(x);
      outline(
        d,
        [le - 0.12, le - chord * 0.25, le - chord * 0.75, le - chord + 0.05].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.004,
          zz,
        ]),
        0.008,
        seam,
        false,
      );
      ellipsoid(d, [side * x, y - 0.14, te - 0.25], [0.11, 0.22, 0.7], paint, 8);
      for (let j = 1; j < 8; j++) {
        const zz = le + ((te - le) * j) / 9;
        if (zz > le - chord + 0.05)
          d.add(new T.SphereGeometry(0.011, 5, 3), metal, [side * x, wingTop(x, zz) + 0.002, zz]);
      }
    }
    for (const frac of [0.1, 0.7])
      outline(
        d,
        ws.slice(1).map(([x, , le, te]) => {
          const zz = le + (te - le) * frac;
          return [side * x, wingTop(x, zz) + 0.004, zz];
        }),
        0.009,
        seam,
        false,
      );
    ellipsoid(d, [side * 36.59, 6.35, -10.5], [0.06, 0.07, 0.2], side > 0 ? d.red : d.green, 8);
  }
  // The crown's height at station z.
  const crown = (z) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1];
    return a.points[0][1] + ((b.points[0][1] - a.points[0][1]) * (a.z - z)) / (a.z - b.z);
  };
  // Conventional low horizontal tail, swept tall fin, separate canted rudder hinge.
  // The fin's foot is sunk 0.14 m in the crown, its aft corner on the hinge line produced; at a
  // level 10 m it stood 3 to 9 cm above the crown. The tip cap's underside is level, 2 cm over
  // the rudder: it sloped up aft and left a wedge of sky 0.3 m high over the rudder's top.
  const hingeRun = 3.9 / 10.75,
    finAft = crown(-27.1) - 0.14,
    fin = [
      [0, crown(-17) - 0.14, -17],
      [0, 10.5, -19.2],
      [0, 20.65, -28.6],
      [0, 21.08, -29.7],
      [0, 21.08, -32.8],
      [0, 20.77, -32.8],
      [0, 20.75, -31],
      [0, finAft, -27.1 + (10 - finAft) * hingeRun],
    ],
    fw = (p) => 0.42 - (p[1] - 10) * 0.025;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * fw(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-fw(a), a[1], a[2]],
      [-fw(b), b[1], b[2]],
      [fw(b), b[1], b[2]],
      [fw(a), a[1], a[2]],
      paint,
      [0, 1, 1],
    );
  }
  const rm = group(root, 'AN124-rudder-mount', [0, 10, -27.1]),
    rud = group(rm, 'AN124-rudder');
  rm.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 10.75, -3.9).normalize(),
  );
  const inv = new T.Matrix4().compose(rm.position, rm.quaternion, new T.Vector3(1, 1, 1)).invert(),
    rd = detailKit(rud, rud.name),
    // The rudder's foot follows the tail cone's crown, 3 cm inside it, with a corner where the
    // crown starts to fall. Level at 10 m it stood 3 to 13 cm above the cone.
    rudFore = crown(-27.1) - 0.03,
    cone = rings.at(-3).z,
    rp = [
      [0, rudFore, -27.1 + (10 - rudFore) * hingeRun],
      [0, 20.75, -31],
      [0, 20.75, -32.71],
      [0, crown(-29.6) - 0.03, -29.6],
      [0, crown(cone) - 0.03, cone],
    ];
  for (const side of [-1, 1])
    sheet(
      rd,
      rp.map((p) => new T.Vector3(side * 0.12, p[1], p[2]).applyMatrix4(inv).toArray()),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < rp.length; i++) {
    const a = rp[i],
      b = rp[(i + 1) % rp.length],
      q = [
        [-0.12, a[1], a[2]],
        [-0.12, b[1], b[2]],
        [0.12, b[1], b[2]],
        [0.12, a[1], a[2]],
      ].map((p) => new T.Vector3(...p).applyMatrix4(inv).toArray());
    const n = new T.Vector3(...q[1])
      .sub(new T.Vector3(...q[0]))
      .cross(new T.Vector3(...q[3]).sub(new T.Vector3(...q[0])));
    sheet(rd, q, paint, n.toArray());
  }
  rd.finish();
  bindings.push({
    node: rud.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  const hs = [
    [0.4, 8.3, -21.8, -31.1, 0.28],
    [2.25, 8.35, -22.4, -31.5, 0.26],
    [13.8, 8.8, -31.15, -34.2, 0.09],
    [14.65, 8.84, -32.65, -34.55, 0.045],
  ];
  for (const side of [-1, 1]) {
    wing(
      d,
      hs.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.7, h]),
      paint,
    );
    hinge(
      root,
      `AN124-elevator-${side}`,
      hs.map(([x, y, le, te, h]) => [side * x, y, le + (te - le) * 0.7, te, h * 0.3]),
      paint,
      bindings,
      'pitchInput',
      side * 0.3,
    );
  }
  // D-18T: short round fan cowls, stepped exposed rear core and pylons.
  for (const [i, x] of [17.688, 9.932, -9.932, -17.688].entries()) {
    const outer = Math.abs(x) > 15,
      front = outer ? 10.3 : 14.6,
      // Intake-center heights cross-checked against Massey's frontal photograph.
      // The operator's ambiguous3.3/4m annotations are not treated as centerline heights.
      cy = outer ? 4.65 : 5.25,
      id = `engine-${i + 1}`;
    const ring = (z, r) => ({
      z,
      points: Array.from({ length: 32 }, (_, j) => [
        x + Math.sin((j * Math.PI) / 16) * r,
        cy + Math.cos((j * Math.PI) / 16) * r,
      ]),
    });
    loft(
      d,
      [
        [front, 1.25],
        [front - 0.16, 1.36],
        [front - 1.5, 1.42],
        [front - 4.8, 1.35],
        [front - 5.4, 1.1],
      ].map(([z, r]) => ring(z, r)),
      paint,
      { caps: false },
    );
    // The intake wall runs back past the fan to its backing disc. It used to stop 7 cm ahead of
    // the blades, so fan, spinner and disc hung free inside the cowl with its inside showing.
    loft(
      inward(d),
      [
        ring(front, 1.25),
        ring(front - 0.14, 1.15),
        ring(front - 0.75, 1.12),
        ring(front - 0.91, 1.12),
      ],
      metal,
      {
        caps: false,
      },
    );
    d.add(new T.CircleGeometry(1.12, 32), dark, [x, cy, front - 0.91]);
    const fan = group(root, `AN124-engine-fan-${i + 1}`, [x, cy, front - 0.82]),
      fd = detailKit(fan, fan.name);
    for (let j = 0; j < 33; j++) {
      const a = (j * 2 * Math.PI) / 33,
        p = (r, o = 0) => [Math.sin(a + o) * r, Math.cos(a + o) * r, 0];
      sheet(fd, [p(0.3), p(1.11, 0.08), p(1.11, 0.15), p(0.3, 0.12)], metal, [0, 0, 1]);
    }
    ellipsoid(fd, [0, 0, 0.12], [0.32, 0.32, 0.52], dark, 16);
    fd.finish();
    rotors.push({ node: fan.name, axis: 'z', multiplier: 1, engine: id });
    const rear = front - 5.4;
    loft(d, [ring(rear, 1.1), ring(rear - 0.7, 0.9), ring(rear - 1.25, 0.8)], metal, {
      caps: false,
    });
    d.add(new T.CircleGeometry(0.8, 24).rotateY(Math.PI), dark, [x, cy, rear - 1.26]);
    ellipsoid(d, [x, cy, rear - 1.1], [0.4, 0.4, 0.7], dark, 16);
    const [, wy, le, te] = station(Math.abs(x));
    for (const side of [-1, 1])
      sheet(
        d,
        [
          [x + side * 0.2, cy + 0.9, rear],
          [x + side * 0.2, wy, te + 0.4],
          [x + side * 0.2, wy + 0.05, le + 0.1],
          [x + side * 0.2, cy + 1.3, front - 1.6],
        ],
        paint,
        [side, 0, 0],
      );
    for (const [z, r] of [
      [front - 0.35, 1.39],
      [front - 3.7, 1.39],
      [front - 4.8, 1.36],
    ])
      d.ring(r, 0.013, [x, cy, z], seam);
    enginePoints.push({ id, position: [x, cy, front - 2.8] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.54, r * 0.54, 0.025, 16).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.01),
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.012, [x + side * (w / 2 + 0.015), y, z], dark, 'x');
    }
  };
  const skin = (side, y, z, off = 0.018) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = (a.z - z) / (a.z - b.z),
      rr = a.points.map((p, j) => lerp(p, b.points[j], t));
    for (let j = 0; j < 7; j++) {
      const p = rr[j],
        q = rr[j + 1];
      if (y <= p[1] && y >= q[1])
        return [side * (p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + off), y, z];
    }
    return [side * off, y, z];
  };
  // Five independently suspended twin-wheel axles per side, and two twin-wheel nose struts. The
  // long gear fairings grow out of the lower side skin: the wide lower body seen head-on.
  // Each fairing's tail runs to a point inside the body's flank, where the lower body curves in
  // under it. It ended in a half-metre disc on the fairing's own axis, clear of the skin.
  const tailX = Math.abs(skin(1, 2.95, -10.6, -0.13)[0]);
  for (const side of [-1, 1]) {
    loft(
      d,
      [
        [9.6, 0.2, 2.75, 0.2],
        [8.0, 0.95, 2.5, 0.85],
        [5.6, 1.28, 2.38, 1.12],
        [-4, 1.3, 2.35, 1.15],
        [-8.6, 1.05, 2.5, 0.85],
        [-10.6, 0.06, 2.95, 0.06, tailX],
      ].map(([z, rx, cy, ry, cx = 3.45]) => ({
        z,
        points: Array.from({ length: 16 }, (_, j) => [
          side * cx + Math.sin((j * Math.PI) / 8) * rx,
          cy + Math.cos((j * Math.PI) / 8) * ry,
        ]),
      })),
      paint,
    );
    for (let j = 0; j < 5; j++) {
      const z = 5.35 - j * 1.8,
        g = group(root, `AN124-main-gear-${side}-${j}`, [side * 4, 0, z]),
        dd = detailKit(g, g.name);
      for (const dx of [-0.29, 0.29]) wheel(dd, dx, 0.635, 0, 0.635, 0.48);
      dd.rod([-0.39, 0.635, 0], [0.39, 0.635, 0], 0.13, metal);
      dd.rod([0, 0.72, 0], [0, 2.45, 0.15], 0.14, metal);
      dd.rod([0, 1.25, 0], [-side * 0.65, 2.45, -0.6], 0.07, metal);
      dd.box([0.05, 0.8, 1.55], [side * 0.63, 1.72, 0], paint);
      dd.finish();
      bindings.push(
        {
          node: g.name,
          source: 'gear',
          property: 'position',
          axis: 'y',
          scale: -1.65,
          offset: 1.65,
        },
        { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
      );
    }
    const ng = group(root, `AN124-nose-gear-${side}`, [side * 0.68, 0, 24.65]),
      nd = detailKit(ng, ng.name);
    for (const dx of [-0.25, 0.25]) wheel(nd, dx, 0.5, 0, 0.5, 0.37);
    nd.rod([-0.34, 0.5, 0], [0.34, 0.5, 0], 0.11, metal);
    nd.rod([0, 0.6, 0], [0, 2.5, -0.15], 0.12, metal);
    nd.rod([0, 1.2, -0.1], [0, 2.3, -1], 0.06, metal);
    nd.box([0.04, 0.55, 1.8], [side * 0.58, 1.8, -0.3], paint);
    nd.finish();
    bindings.push(
      { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
      { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  for (const side of [-1, 1]) {
    // Closed visor seam and aft cargo-door boundary follow the skin rather than floating outside it.
    outline(
      d,
      [
        [3.2, 26.7],
        [4.1, 26.7],
        [5.4, 26.7],
        [6.8, 26.7],
        [8.5, 26.7],
        [9.12, 26.65],
      ].map(([y, z]) => skin(side, y, z)),
      0.017,
      seam,
      false,
    );
    outline(
      d,
      [
        [2.4, -3.5],
        [3, -9],
        [3.8, -14],
        [5.4, -21],
        [7.4, -28],
      ].map(([y, z]) => skin(side, y, z)),
      0.017,
      seam,
      false,
    );
    for (const z of [23.1, -5.2, -15.3])
      outline(
        d,
        [
          [3.1, z - 0.55],
          [4.8, z - 0.55],
          [4.8, z + 0.55],
          [3.1, z + 0.55],
        ].map(([y, z]) => skin(side, y, z)),
        0.015,
        seam,
      );
    // Cheatlines, titles and registrations are operator paint: they live in the liveries
    // (packages/entities/scripts/liveries/aircraft/an-124.mjs), not in the geometry.
  }
  for (const i of [6, 7, 9, 11, 13]) {
    const r = rings[i];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.004, y + 0.006, r.z]),
      0.009,
      seam,
    );
    for (let j = 2; j < 13; j++)
      for (let k = 0; k < 4; k++) {
        const a = r.points[j],
          b = r.points[(j + 1) % 14],
          t = k / 4;
        d.add(new T.SphereGeometry(0.012, 5, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.004,
          r.z + 0.045,
        ]);
      }
  }
  // Blade antennas stand 4 cm deep in the crown at their own stations. At one fixed height they
  // hung 0.2 to 0.3 m above it.
  for (const z of [22, 14, -2]) {
    const base = Math.min(crown(z + 0.3), crown(z - 0.5)) - 0.04;
    sheet(
      d,
      [
        [0, base, z + 0.3],
        [0, base + 0.59, z - 0.1],
        [0, base, z - 0.5],
      ],
      dark,
      [1, 0, 0],
    );
  }
  // The beacon sits on the crest of the wing centre section, behind the second blade. It was a
  // red blob on that blade, half a metre above the skin.
  {
    const [, y, le, te, h] = ws[0];
    ellipsoid(d, [0, y + h + 0.04, le - (le - te) * 0.19 - 0.1], [0.14, 0.1, 0.17], d.red, 8);
  }
  d.finish();
  // The flight-deck rear bulkhead follows the crown at its station instead of a square sheet.
  const bz = 20.9,
    bi = rings.findIndex((r) => r.z < bz),
    bt = (rings[bi - 1].z - bz) / (rings[bi - 1].z - rings[bi].z),
    bring = rings[bi - 1].points.map((q, j) => lerp(q, rings[bi].points[j], bt)),
    bmid = (bring[0][1] + bring[7][1]) / 2,
    bulkhead = [11, 12, 13, 0, 1, 2, 3]
      .map((j) => [bring[j][0] * 0.95, bmid + (bring[j][1] - bmid) * 0.97, bz])
      .filter((q) => q[1] > 7.6);
  bulkhead.push([bulkhead.at(-1)[0], 7.525, bz], [bulkhead[0][0], 7.525, bz]);
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    dark,
    metal,
    glass,
    bulkhead,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...an124Frame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'AN124-cabin'),
    pt = panelTools(d),
    ins = instrumentGeometry(cabin, 'AN124'),
    { bindings, derived, ink, black, amber } = ins;
  // The Ruslan's panels are the Soviet turquoise (Petrov's and the Polet flight-deck photographs),
  // a blue-green grey rather than a steel blue.
  const face = mat('AN124-panel', '#5f9490', { side: T.DoubleSide }),
    liner = mat('AN124-liner', '#c4c3ba', { side: T.DoubleSide }),
    seat = mat('AN124-seat', '#343d47'),
    cushion = mat('AN124-cushion', '#697e87'),
    visor = mat('AN124-sun-visor', '#2b2622', {
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    belt = mat('AN124-belt', '#aaa99e'),
    wood = mat('AN124-desktop', '#805332');
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel colour.
  const P = partPalette({ panel: face });
  const sources = Object.fromEntries(
    ['airspeed', 'pitch', 'roll', 'yaw', 'verticalSpeed', 'gearPosition', 'flapPosition'].map(
      (k) => [
        k === 'airspeed' ? 'trueAirspeed' : k === 'gearPosition' ? 'gear' : k,
        { component: 'aircraftState', path: [k] },
      ],
    ),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    unavailable: { op: 'divide', args: [1, 0] },
    kmh: { op: 'multiply', args: ['trueAirspeed', 3.6] },
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // Relative coordinates from RAF-YYC's frontal photograph;3m panel span is an estimate.
  const px = (u) => ((880 - u) * 3) / 1040,
    py = (v) => 8.71 + ((670 - v) * 3) / 1040,
    z = 28.2,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const contour = [
    [360, 810],
    [360, 680],
    [420, 555],
    [760, 550],
    [760, 540],
    [1040, 540],
    [1040, 555],
    [1340, 555],
    [1400, 680],
    [1400, 810],
    [1030, 810],
    [1030, 755],
    [745, 755],
    [745, 810],
  ].map(([u, v]) => at(u, v));
  const horizons = [
      [556, 630],
      [1220, 635],
      [772, 625],
    ],
    holes = horizons.map(([u, v], i) =>
      rect(px(u), py(v), i === 2 ? 0.12 : 0.18, i === 2 ? 0.12 : 0.18, z),
    );
  sheet(d, contour, face, [0, 0, -1], holes);
  outline(d, contour, 0.013, m.dark);
  const blank = (_name, u, v, r = 0.065) => {
    d.add(new T.CylinderGeometry(r, r, 0.012, 24).rotateX(Math.PI / 2), black, at(u, v, -0.009));
    d.ring(r * 0.97, 0.004, at(u, v, -0.017), m.metal);
    d.text('--', at(u, v, -0.02), r * 0.3, Math.PI, ink);
  };
  for (const [i, side] of ['pilot', 'copilot'].entries()) {
    const shift = i ? 664 : 0,
      uu = (u) => u + shift;
    const hg = group(cabin, `AN124-${side}-horizon`, at(uu(556), i ? 635 : 630, 0.018)),
      hi = instrumentGeometry(hg, `AN124-${side}`);
    hi.horizon('attitude', [0, 0, 0], 0.18, 0.18, { round: true, blankBackdrop: true });
    bindings.push(...hi.bindings);
    Object.assign(derived, hi.derived);
    ins.dial(
      `${side}-speed`,
      at(i ? 1140 : 485, i ? 635 : 641),
      0.075,
      'kmh',
      [
        [0, -2.4],
        [200, -1.2],
        [500, 0.5],
        [900, 2.4],
      ],
      [0, 200, 400, 600, 800],
      'TAS KM/H',
      { minorStep: 50 },
    );
    ins.dial(
      `${side}-altitude`,
      at(i ? 1069 : 674, i ? 637 : 603),
      0.074,
      'altitude',
      [
        [0, -2.5],
        [12000, 2.5],
      ],
      [0, 3000, 6000, 9000, 12000],
      'GEO M',
    );
    ins.dial(
      `${side}-vsi`,
      at(i ? 1069 : 672, i ? 703 : 667),
      0.072,
      'verticalSpeed',
      [
        [-30, -2.4],
        [0, 0],
        [30, 2.4],
      ],
      [-30, -15, 0, 15, 30],
      'M/S',
    );
    const hh = group(cabin, `AN124-${side}-heading`, at(uu(556), 711, -0.015)),
      hd = detailKit(hh, hh.name);
    d.add(new T.CircleGeometry(0.086, 32).rotateY(Math.PI), black, at(uu(556), 711, -0.01));
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180,
        p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
      hd.rod(p(deg % 30 ? 0.072 : 0.065), p(0.08), 0.0009, ink);
      if (deg % 30 === 0)
        hd.text(
          deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
          p(0.05),
          0.012,
          Math.PI,
          ink,
        );
    }
    hd.finish();
    bindings.push({
      node: hh.name,
      source: 'trueHeading',
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: 2 * Math.PI,
      responseSeconds: 0.15,
    });
    ins.available(`${side}-heading`, 'trueHeading', hh.name);
    d.rod(at(uu(556), 680, -0.018), at(uu(556), 690, -0.018), 0.002, amber);
    for (const [u, v] of [
      [431, 704],
      [431, 765],
      [619, 700],
      [619, 763],
    ])
      blank(`${side}-${u}`, i ? { 431: 1338, 619: 1134 }[u] : u, v, 0.062);
    for (const [u, v] of [
      [485, 580],
      [550, 580],
      [685, 746],
    ]) {
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++)
          d.box(
            [0.024, 0.013, 0.007],
            at(uu(u) + col * 11, v + row * 7, -0.01),
            row === 2 ? m.dark : liner,
          );
    }
    // The Polet photograph's panel is packed edge to edge: the gaps between the primary
    // instruments carry more (unsimulated, blank) gauges and switch blocks.
    for (const [u, v, r] of i
      ? [
          [1290, 600, 0.05],
          [1290, 655, 0.045],
          [1340, 625, 0.04],
        ]
      : [
          [400, 655, 0.045],
          [430, 595, 0.04],
          [725, 590, 0.045],
          [725, 640, 0.045],
          [725, 690, 0.045],
        ])
      blank(`${side}-${u}-${v}`, u, v, r);
    for (const u of i ? [1165, 1225] : [465, 525])
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++)
          d.box(
            [0.024, 0.013, 0.007],
            at(u + col * 11, 768 + row * 7, -0.01),
            row === 2 ? m.dark : liner,
          );
  }
  ins.horizon('standby', at(772, 625, 0.018), 0.12, 0.12, { round: true, blankBackdrop: true });
  blank('standby-nav', 772, 694, 0.071);
  for (const u of [805, 855, 925, 975]) blank(`centre-${u}`, u, 738, 0.03);
  // Two original vertical instrument housings with four independently driven simulator RPM pointers.
  for (let i = 0; i < 4; i++) {
    sources[`engine${i + 1}`] = {
      component: 'aircraftState',
      path: ['engines', `engine-${i + 1}`, 'rpm'],
    };
    derived[`enginePercent${i + 1}`] = { op: 'multiply', args: [`engine${i + 1}`, 100] };
    const x = px(858 + i * 22),
      y = py(622);
    d.box([0.053, 0.21, 0.015], [x, y, z - 0.013], black);
    for (let k = 0; k <= 10; k++)
      d.rod(
        [x - 0.018, y - 0.085 + k * 0.017, z - 0.024],
        [x + (k % 2 ? -0.005 : 0.006), y - 0.085 + k * 0.017, z - 0.024],
        0.0007,
        ink,
      );
    const g = group(cabin, `AN124-rpm-${i + 1}`, [x, y - 0.085, z - 0.028]),
      dd = detailKit(g, g.name);
    dd.rod([-0.017, 0, 0], [0.017, 0, 0], 0.0025, ink);
    dd.finish();
    bindings.push({
      node: g.name,
      source: `engine${i + 1}`,
      property: 'position',
      axis: 'y',
      scale: 0.17,
      responseSeconds: 0.15,
    });
    ins.available(`rpm-${i + 1}`, `engine${i + 1}`, g.name);
    d.text(String(i + 1), [x, y + 0.127, z - 0.023], 0.015, Math.PI, ink);
  }
  d.text('SIM RPM', at(891, 565, -0.025), 0.014, Math.PI, ink, 'display');
  for (const u of [846, 934]) {
    d.box([0.23, 0.12, 0.015], at(u, 699, -0.006), black);
    d.text('--', at(u, 699, -0.02), 0.018, Math.PI, ink);
  }
  for (const [u, v] of [
    [990, 595],
    [995, 638],
    [997, 680],
    [997, 716],
  ])
    pt.knob(px(u), py(v), z - 0.006, 0.021);
  const lg = group(cabin, 'AN124-gear-down', at(966, 601, -0.02)),
    ld = detailKit(lg, lg.name);
  for (let i = 0; i < 3; i++) ld.box([0.015, 0.02, 0.006], [(i - 1) * 0.025, 0, 0], d.green);
  ld.finish();
  bindings.push({
    node: lg.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Glareshield radios/autoflight housings, separate from the roof-mounted panel.
  // Housings sit under the raked windshield glass, brought aft and up with the panel.
  // The hood sits on the panel's top edge: hung lower, it hid the top instrument row, attitude
  // indicators included, from the pilots' eyes. The radio heads stand on it, inboard of the
  // pilots' line ahead; the navigation head hangs from the windshield header above the centre
  // post, as the upper centre panel does in the flight-deck photograph (at eye height it blocked
  // the view ahead).
  d.box([2.1, 0.12, 0.18], [0, 9.095, 28.11], m.dark);
  d.box([1.12, 0.12, 0.15], [0, 9.215, 28.105], m.dark);
  for (const side of [-1, 1]) {
    d.box([0.54, 0.115, 0.025], [side * 0.29, 9.215, 28.02], side > 0 ? m.dark : face);
    d.box([0.27, 0.045, 0.008], [side * 0.29, 9.235, 28.003], black);
    d.text('--', [side * 0.29, 9.235, 27.998], 0.018, Math.PI, ink);
    for (let j = 0; j < 4; j++) pt.knob(side * 0.29 - 0.2 + j * 0.133, 9.185, 27.995, 0.016);
  }
  d.box([0.25, 0.097, 0.067], [0, 9.765, 27.54], m.dark);
  d.box([0.36, 0.16, 0.09], [0, 9.65, 27.54], m.dark);
  d.text('NAV --', [0, 9.65, 27.49], 0.02, Math.PI, ink, 'display');
  // Long pedestal with four tall ivory levers, low radar scopes and offset flap handle.
  d.box([0.795, 0.17, 2.125], [0, 8.078, 27.05], m.dark);
  const ped = group(cabin, 'AN124-pedestal', [0, 8.37, 27.05]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    tp = panelTools(td);
  beveledBox(td, [0.88, 2.2, 0.3], [0, 0, 0.08], face, 0.035);
  for (let i = 0; i < 4; i++) {
    const x = 0.18 - i * 0.12;
    td.box([0.025, 0.68, 0.009], [x, 0.5, -0.08], black);
    // Tall levers under ivory barrel knobs; the pedestal lies on its back, so each lever stands up
    // in its own frame.
    const g = group(ped, `AN124-throttle-${i + 1}`, [x, 0.54, -0.1]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    const dd = detailKit(upright, g.name);
    ruslanThrottle(dd, P, liner, String(i + 1), m.dark);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.15,
    });
  }
  for (const side of [-1, 1]) {
    td.box([0.36, 0.26, 0.015], [side * 0.22, 0.9, -0.09], black);
    td.text('RADAR --', [side * 0.22, 0.9, -0.103], 0.018, Math.PI, ink, 'display');
  }
  for (const [yy, n] of [
    [-0.1, 5],
    [-0.36, 4],
    [-0.62, 6],
    [-0.86, 4],
  ]) {
    for (let j = 0; j < n; j++) tp.knob(-0.29 + (j * 0.58) / (n - 1), yy, -0.074, 0.018);
    td.rod([-0.38, yy + 0.1, -0.072], [0.38, yy + 0.1, -0.072], 0.003, ink);
  }
  // Flap lever right of the throttles and the spoiler lever (a control station) left of them, each
  // in a gated slot; the parking brake handle and the guarded engine and APU switches (stations)
  // sit behind the throttles.
  for (const [x, label] of [
    [-0.33, 'FLAPS'],
    [0.33, 'SPOILER'],
  ]) {
    td.box([0.022, 0.34, 0.006], [x, 0.5, -0.074], black);
    td.text(label, [x, 0.29, -0.078], 0.016, Math.PI, ink);
  }
  td.text('PARK BRK', [0.33, 0.04, -0.078], 0.013, Math.PI, ink);
  const flap = group(ped, 'AN124-flap-lever', [-0.33, 0.42, -0.076]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  const fl = detailKit(fu, flap.name);
  flapSelectorGeometry(fl, {
    style: 'lever',
    height: 0.17,
    scale: 1.2,
    palette: { ...P, white: liner },
  });
  fl.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.55,
  });
  td.finish();
  // Overhead, two ventilation fans and sun visors. AN-124 flight deck photograph: the three-bladed
  // fans hang from the windshield header beside the center post, about 17 cm across, and the tinted
  // visors stow up against the ceiling at each side.
  // The suspended switch bank spans the gap to the aft headliner.
  d.box([1.94, 0.13, 0.24], [0, 9.544, 24.46], liner);
  const over = group(cabin, 'AN124-overhead', [0, 9.48, 25.2]);
  over.rotation.x = -Math.PI / 2;
  const od = detailKit(over, over.name),
    op = panelTools(od);
  beveledBox(od, [2.3, 1.4, 0.1], [0, 0, 0], face);
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++) {
      const x = side * 0.57,
        y = 0.48 - row * 0.44;
      outline(od, rect(x, y, 1, 0.38, -0.055), 0.003, ink);
      for (let j = 0; j < 6; j++) {
        const xx = x - 0.4 + j * 0.16;
        op.knob(xx, y - 0.055, -0.065, 0.015);
        od.box([0.055, 0.025, 0.009], [xx, y + 0.065, -0.065], m.dark);
      }
    }
  od.finish();
  for (const side of [-1, 1]) {
    const fan = group(cabin, `AN124-cabin-fan-${side}`, [side * 0.34, 9.65, 27.55]),
      fd = detailKit(fan, fan.name);
    fd.rod([0, 0.11, 0.04], [0, 0, 0], 0.012, m.metal);
    for (let j = 0; j < 3; j++) {
      const a = (j * Math.PI * 2) / 3;
      ellipsoid(fd, [Math.sin(a) * 0.045, Math.cos(a) * 0.045, 0], [0.04, 0.05, 0.01], m.dark, 8);
    }
    ellipsoid(fd, [0, 0, -0.01], [0.022, 0.022, 0.03], m.dark, 8);
    fd.finish();
    // Stowed under the roof just behind the windscreen header, above the pilot's head and tilted
    // with the roof's slope (at eye height they hung in front of his forehead).
    d.rod([side * 0.95, 9.58, 27.12], [side * 0.95, 9.647, 27.12], 0.013, m.metal);
    d.box([0.36, 0.012, 0.26], [side * 0.95, 9.59, 27.22], visor).rotation.z = -side * 0.2;
  }
  // Columns, U-shaped handwheels, pedal pairs and six seats.
  // The pilots sit on a raised platform: their eye stands level with the windshield, far above the
  // crew floor. The roof closes in over them, so their seat backs are cut down.
  function seatAt(name, x, z, rotation = 0, rise = 0) {
    const g = group(cabin, `AN124-seat-${name}`, [x, 7.55 + rise, z]),
      backHeight = rise ? 0.72 : 0.94,
      backTop = 0.57 + backHeight;
    g.rotation.y = rotation;
    const dd = detailKit(g, g.name);
    for (const dx of [-0.17, 0.17]) dd.box([0.06, 0.06, 0.65], [dx, 0.026, 0], m.dark);
    dd.box([0.54, 0.055, 0.58], [0, 0.416, 0], m.dark);
    dd.box([0.45, 0.35, 0.55], [0, 0.22, 0], m.metal);
    beveledBox(dd, [0.67, 0.17, 0.7], [0, 0.52, 0], cushion, 0.03);
    beveledBox(dd, [0.67, backHeight, 0.19], [0, 0.57 + backHeight / 2, -0.34], seat, 0.035);
    beveledBox(dd, [0.48, 0.2, 0.2], [0, backTop + 0.02, -0.38], seat, 0.03);
    for (const side of [-1, 1])
      dd.rod([side * 0.3, 0.56, -0.11], [side * 0.36, 0.775, -0.13], 0.021, m.metal);
    for (const dx of [-0.36, 0.36]) beveledBox(dd, [0.08, 0.07, 0.44], [dx, 0.78, 0], seat, 0.012);
    for (const dx of [-0.17, 0.17])
      dd.rod([dx, backTop - 0.01, -0.22], [dx * 0.5, 0.61, -0.21], 0.025, belt);
    dd.rod([-0.26, 0.62, -0.2], [0.24, 0.62, 0.2], 0.025, belt);
    dd.finish();
  }
  for (const side of [-1, 1]) {
    const x = side * 0.98,
      col = group(cabin, `AN124-column-${side}`, [x, 7.7, 27.85]),
      cd = detailKit(col, col.name);
    // A round column out of a pleated boot where it leaves the pilots' platform.
    cd.add(bar([0, 0, 0], [0, 0.91, -0.1], 0.055, 16, 0.048), m.dark);
    cd.add(
      place(
        lathe(
          [
            [0, 0],
            [0.12, 0],
            [0.115, 0.03],
            [0.085, 0.05],
            [0.09, 0.08],
            [0.068, 0.1],
            [0.072, 0.13],
            [0.06, 0.15],
            [0, 0.15],
          ],
          16,
          28,
        ),
        [0, 0.3, -0.033],
        [-0.11, 0, 0],
      ),
      P.tread,
    );
    cd.finish();
    bindings.push({
      node: col.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.18,
    });
    const yoke = group(col, `AN124-yoke-${side}`, [0, 0.96, -0.1]),
      yd = detailKit(yoke, yoke.name);
    ruslanYoke(yd, P, side, m.dark, liner);
    yd.finish();
    bindings.push({
      node: yoke.name,
      source: 'rollInput',
      property: 'rotation',
      axis: 'z',
      scale: 0.65,
    });
    for (const dx of [-0.18, 0.18]) {
      const pg = group(cabin, `AN124-pedal-${side}-${Math.sign(dx)}`, [x + dx, 8.18, 28.08]),
        pd = detailKit(pg, pg.name);
      ruslanPedal(pd, P, Math.sign(dx));
      pd.finish();
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.055,
      });
    }
    seatAt(`pilot-${side}`, x, 27.23, 0, 0.46);
    for (const [j, zz] of [24.3, 22.6].entries())
      seatAt(`crew-${side}-${j}`, side * 1.06, zz, (-side * Math.PI) / 2);
  }
  // Distinct paired radio/navigation and engineer desks; grouped switches follow the cabin photos.
  for (const side of [-1, 1]) {
    // Floor-standing equipment cabinets carry both ranks of instruments and the desk.
    for (const zz of [21.92, 23.93, 25.88]) {
      d.box([0.72, 0.67, 0.075], [side * 1.79, 7.865, zz], face);
      d.box([0.32, 0.47, 0.075], [side * 1.98, 8.48, zz], m.dark);
    }
    d.box([0.75, 0.09, 4.2], [side * 1.64, 8.22, 23.9], wood);
    for (const upper of [false, true]) {
      const g = group(cabin, `AN124-systems-${side}-${upper}`, [
        side * (upper ? 1.74 : 2.14),
        upper ? 8.94 : 8.45,
        23.9,
      ]);
      // Tilt about the panel's fore/aft local axis after mounting it on the sidewall.
      g.rotation.order = 'YXZ';
      g.rotation.y = (side * Math.PI) / 2;
      g.rotation.x = upper ? -0.34 : 0;
      const dd = detailKit(g, g.name),
        pp = panelTools(dd);
      beveledBox(dd, [4.15, upper ? 1.03 : 1.05, 0.1], [0, 0, 0], face, 0.015);
      for (let col = 0; col < 6; col++) {
        const xx = -1.71 + col * 0.68;
        outline(dd, rect(xx, 0, 0.62, 0.94, -0.06), 0.003, ink);
        dd.text(
          side > 0 ? (upper ? 'RADIO' : 'NAV') : upper ? 'ELECTRICAL' : 'ENGINES',
          [xx, 0.41, -0.065],
          0.022,
          Math.PI,
          ink,
        );
        if (!upper && side < 0 && col < 4) {
          for (let row = 0; row < 3; row++) {
            const yy = 0.24 - row * 0.26;
            dd.add(new T.CircleGeometry(0.085, 24).rotateY(Math.PI), black, [
              xx - 0.12,
              yy,
              -0.065,
            ]);
            dd.ring(0.083, 0.004, [xx - 0.12, yy, -0.067], m.metal);
            dd.text('--', [xx - 0.12, yy, -0.07], 0.02, Math.PI, ink);
            pp.knob(xx + 0.17, yy, -0.075, 0.018);
          }
        } else if (!upper && side > 0 && col < 2) {
          dd.box([0.5, 0.43, 0.025], [xx, 0.1, -0.06], m.dark);
          dd.text('--', [xx, 0.1, -0.08], 0.03, Math.PI, ink);
          for (let j = 0; j < 4; j++) pp.knob(xx - 0.2 + j * 0.13, -0.28, -0.052, 0.021);
        } else
          for (let row = 0; row < 4; row++)
            for (let j = 0; j < 4; j++) {
              const x = xx - 0.22 + j * 0.145,
                y = 0.25 - row * 0.18;
              dd.rod([x, y, -0.06], [x, y + 0.008, -0.083], 0.004, m.metal);
              if (row === 3) dd.box([0.06, 0.035, 0.008], [x, y - 0.06, -0.07], m.dark);
            }
      }
      dd.finish();
    }
    for (const zz of [23, 25]) {
      d.box([0.36, 0.012, 0.46], [side * 1.58, 8.28, zz], liner);
      for (let j = 0; j < 6; j++)
        d.rod(
          [side * 1.43, 8.288, zz - 0.16 + j * 0.05],
          [side * 1.71, 8.288, zz - 0.16 + j * 0.05],
          0.003,
          m.dark,
        );
    }
  }
  d.box([4.35, 0.08, 7.7], [0, 7.51, 24.7], m.dark);
  d.box([2.7, 0.05, 3.2], [0, 9.48, 22.8], liner);
  for (const zz of [21.5, 22.7, 23.9]) d.rod([-1.33, 9.445, zz], [1.33, 9.445, zz], 0.008, m.metal);
  sheet(d, m.bulkhead, liner, [0, 0, 1], [rect(0, 8.5, 0.8, 1.9, 20.9)]);
  // Raised pilots' platform and its step. The whole pilot station sits 0.1 m lower than first
  // authored, under the raked windshield and level roof of the rebuilt nose.
  d.box([3, 0.46, 2.55], [0, 7.78, 26.875], m.dark);
  d.box([3, 0.23, 0.32], [0, 7.665, 25.45], m.dark);
  // Fit: the nose closed just ahead of the panel from the crew floor to the lower side windows, and
  // sidewall liners from the floor to the side windows and up the crown behind them, so no painted
  // skin shows beside the panel or the pilots' platform.
  const fit = detailKit(cabin, 'AN124-fit');
  cockpitBulkhead(fit, root, { z: 28.24, yFrom: 7.55, yTo: 8.62, material: face, inset: 0.015 });
  cockpitLiner(fit, root, {
    zFrom: 24,
    zTo: 27.5,
    yFrom: 7.55,
    yTo: 8.88,
    material: liner,
    zSteps: 10,
    ySteps: 6,
    inset: 0.035,
  });
  cockpitLiner(fit, root, {
    zFrom: 27.5,
    zTo: 28.22,
    yFrom: 7.55,
    yTo: 8.55,
    material: liner,
    zSteps: 2,
    ySteps: 4,
    inset: 0.035,
  });
  cockpitLiner(fit, root, {
    zFrom: 24,
    zTo: 26.9,
    yFrom: 8.88,
    yTo: 9.5,
    material: liner,
    zSteps: 6,
    ySteps: 3,
    inset: 0.035,
  });
  fit.finish();
  d.finish();
  // Where the controls are: the landing-gear lever on the centre panel beside its down lamps, the
  // spoiler lever left of the throttles, the parking brake handle and the four guarded engine
  // switches behind the throttles, and the APU switch opposite the brake.
  const pedestalTop = 8.44;
  const stations = [
    {
      action: 'gear',
      style: 'lever',
      at: at(958, 642, -0.002),
      scale: 1.2,
      label: 'LDG GEAR',
      labelAt: [0, 0.05, -0.002],
    },
    {
      action: 'speedBrake',
      style: 'lever',
      at: [0.33, pedestalTop, 27.05 + 0.42],
      height: 0.15,
      scale: 1.2,
    },
    { action: 'brake', style: 'lever', at: [0.33, pedestalTop, 27.05 + 0.12] },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'guarded',
      at: [0.18 - i * 0.12, pedestalTop, 27.05 + 0.08],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.3,
      label: `ENG ${i + 1}`,
      labelAt: [0, 0.034, -0.002],
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: [-0.33, pedestalTop, 27.05 + 0.12],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.3,
      label: 'APU',
      labelAt: [0, 0.034, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Ruslan throttle: a tall round lever raked forward under an ivory barrel knob, the engine number
 * on its face toward the pilot. */
function ruslanThrottle(d, P, ivory, label, ink, height = 0.4, rake = 0.1) {
  const tilt = Math.atan2(rake, height);
  d.add(bar([0, 0, 0], [0, height - 0.01, rake - 0.0025], 0.011, 12, 0.009), P.alloy);
  const knob = lathe(
    [
      [0, -0.012],
      [0.014, -0.012],
      [0.024, -0.004],
      [0.027, 0.012],
      [0.026, 0.034],
      [0.02, 0.046],
      [0, 0.048],
    ],
    16,
    40,
  );
  d.add(place(knob, [0, height, rake], [tilt, 0, 0]), ivory);
  const r = 0.0275;
  d.text(
    label,
    [
      0,
      height + 0.016 * Math.cos(tilt) + r * Math.sin(tilt),
      rake + 0.016 * Math.sin(tilt) - r * Math.cos(tilt),
    ],
    0.013,
    Math.PI,
    ink,
  ).rotation.x = tilt;
}

/** The Ruslan's control wheel ("horns"): a broad hub with the trim boss, a straight crossbar and
 * two horns that rise and flare outward to ivory grips capped with the trim and radio switches.
 * Origin at the column head. */
function ruslanYoke(d, P, side, dark, ivory) {
  d.add(place(roundedBox([0.17, 0.12, 0.08], 0.024), [0, -0.05, -0.02]), dark);
  d.add(
    place(new T.CylinderGeometry(0.035, 0.035, 0.012, 18), [0, -0.05, -0.064], [Math.PI / 2, 0, 0]),
    P.steel,
  );
  d.add(
    tube(
      [
        [-0.23, -0.03, -0.01],
        [-0.2, -0.085, -0.008],
        [0.2, -0.085, -0.008],
        [0.23, -0.03, -0.01],
      ],
      0.02,
      12,
    ),
    dark,
  );
  for (const s of [-1, 1]) {
    d.add(
      place(
        loftUp([
          { y: 0, points: superEllipse(0, 0, 0.021, 0.024, 16, 2.2) },
          { y: 0.06, points: superEllipse(0, 0.002, 0.024, 0.027, 16, 2.2) },
          { y: 0.13, points: superEllipse(0, 0.004, 0.025, 0.028, 16, 2.2) },
          { y: 0.16, points: superEllipse(0, 0.002, 0.022, 0.025, 16, 2.2) },
          { y: 0.17, points: superEllipse(0, 0, 0.012, 0.014, 16, 2.2) },
        ]),
        [s * 0.235, -0.04, -0.012],
        [-0.12, 0, -s * 0.14],
      ),
      ivory,
    );
  }
  const top = (s) => [
    s * (0.235 + 0.165 * Math.sin(0.14)),
    -0.04 + 0.165 * Math.cos(0.14),
    -0.012 - 0.165 * Math.sin(0.12) - 0.012,
  ];
  d.add(place(roundedBox([0.014, 0.012, 0.012], 0.003), top(side)), P.black);
  d.add(
    place(new T.CylinderGeometry(0.006, 0.006, 0.006, 12), top(-side), [Math.PI / 2, 0, 0]),
    P.red,
  );
}

/** Antonov rudder pedal: a rectangular tread plate between side rails with a strap over the toes,
 * on an arm running forward to the pedal box. */
function ruslanPedal(d, P, side, { w = 0.13, h = 0.2, lean = 0.26 } = {}) {
  const pad = (g) => place(g, [0, 0, 0], [lean, 0, 0]);
  d.add(pad(roundedBox([w, h, 0.012], 0.01, 1)), P.steel);
  for (let j = 0; j < 3; j++)
    d.add(
      pad(place(new T.BoxGeometry(w * 0.82, 0.012, 0.004), [0, -h * 0.3 + j * h * 0.3, -0.008])),
      P.tread,
    );
  d.add(
    pad(
      tube(
        [
          [-w * 0.52, h * 0.06, -0.004],
          [0, h * 0.1, -0.034],
          [w * 0.52, h * 0.06, -0.004],
        ],
        0.005,
        8,
      ),
    ),
    P.tread,
  );
  for (const s of [-1, 1])
    d.add(
      pad(bar([s * w * 0.52, -h / 2, -0.004], [s * w * 0.52, h / 2, -0.004], 0.006, 8)),
      P.alloy,
    );
  d.add(pad(place(new T.BoxGeometry(w, 0.014, 0.05), [0, -h / 2 - 0.005, -0.02])), P.steel);
  d.add(
    pad(
      tube(
        [
          [side * w * 0.2, h * 0.3, 0.008],
          [side * w * 0.2, h * 0.5 + 0.03, 0.04],
          [side * w * 0.2, h * 0.5 + 0.05, 0.085],
        ],
        0.011,
        8,
      ),
    ),
    P.alloy,
  );
}
