/** C-5M: explicit Galaxy stations and AMP flight deck, +Z nose.
 * General-arrangement proportions are checked against the cited drawings/photos;
 * the older drawing's TF39 engines are replaced by CF6/F138 nacelles. */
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

export const c5Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 3.55,
  cy: 5.6,
  ry: 4.1,
  cabinZ: 31.25,
  cabinWidth: 3.1,
  eye: [0.86, 8.76, 31.25],
  panelZ: 32.1,
  floor: 7.45,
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
  return g;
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
export function buildC5M(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('C5-airframe', '#939b9e', { side: T.DoubleSide }),
    dark = mat('C5-trim', '#283137', { side: T.DoubleSide }),
    metal = mat('C5-alloy', '#a7afb0', { metalness: 0.7 }),
    seam = mat('C5-seam', '#637076'),
    rubber = mat('C5-tires', '#171e23'),
    glass = mat('C5-glass', '#b8cdd1', {
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    });
  const d = detailKit(root, 'C5-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side drawing nose15, aftmost tail1075; uniform75.31m calibration. Plan widths follow the
  // Commons 3-view: ogival nose and a 7.24m barrel that stays wide past the ramp hinge. The
  // nose is the broad, blunt visor of the head-on photographs; its upper line follows the side
  // drawing's fuller crown (6.4m high 1m behind the tip) over the unchanged chin.
  const ppm = 1060 / 75.31,
    sz = (u) => 37.655 - (u - 15) / ppm,
    sy = (v) => (308 - v) / ppm;
  const stations = [
    [15, 0.025, 238, 235],
    [28, 1.75, 254, 220],
    [55, 2.75, 266, 203],
    [80, 3.2, 273, 189],
    [105, 3.45, 277, 174],
    [140, 3.6, 282, 171],
    [200, 3.62, 286, 171],
    [300, 3.62, 288, 172],
    [430, 3.62, 289, 174],
    [580, 3.62, 292, 176],
    [650, 3.62, 283, 171],
    [730, 3.55, 268, 167],
    [800, 3.3, 252, 166],
    [865, 2.75, 232, 166],
    [925, 1.85, 214, 173],
    [972, 0.95, 205, 184],
    [999, 0.05, 197, 195],
  ];
  // Egg-shaped Galaxy section (head-on photographs): widest below mid-height, a rounded crown
  // and full lower corners; the nose rings are rounder still. Index order is unchanged.
  const section = (i, w, bottom, top) => {
    const [crown, belly, k] =
        i < 5 ? [2.1, 2.5, 0.42] : i < 13 ? [2.6, 3.2, 0.48] : [2.4, 2.6, 0.5],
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
  const rings = stations.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z],
    lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // Blunt visor tip: domed rings between the tip and the first station instead of a cone point.
  const tip = rings[0],
    first = rings[1],
    tipY = (tip.points[0][1] + tip.points[7][1]) / 2,
    firstY = (first.points[0][1] + first.points[7][1]) / 2,
    dome = [0.02, 0.08, 0.25, 0.52].map((f) => {
      const s = Math.sqrt(1 - (1 - f) * (1 - f)),
        y = tipY + (firstY - tipY) * f;
      return {
        z: tip.z + (first.z - tip.z) * f,
        points: first.points.map(([x, yy]) => [x * s, y + (yy - firstY) * s]),
      };
    });
  const glazed = (i, j) =>
    (i === 3 && [0, 1, 12, 13].includes(j)) || (i === 4 && [1, 12].includes(j));
  loft(d, [tip, ...dome, ...rings.slice(1)], paint, {
    skip: (i, j) => glazed(i - dome.length, j),
  });
  // Glazing is cut into the skin facets themselves, so it follows the rounded crown: two front
  // panes either side of a center post, a quarter pane and two side panes on each side. The cut
  // facet is triangulated in its own (u, v) space with normals blended from the neighbouring
  // stations, so it keeps the shell's smooth shading instead of reading as a flat pale patch.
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
      outline(d, pane, 0.024, dark);
    }
    return at;
  };
  for (const side of [-1, 1]) {
    // The front and quarter panes end at a header about 50 degrees above the pilot's eye (side
    // photograph: the pane's top corner just ahead of and above his head), not over his head.
    const front = glaze(3, 0, side, [[0.06, 0.94, 0.1, 0.76]]);
    glaze(3, 1, side, [[0.06, 0.52, 0.3, 0.78]]);
    glaze(4, 1, side, [
      [0.1, 0.5, 0.05, 0.45],
      [0.1, 0.5, 0.53, 0.92],
    ]);
    // Wiper parked along the sill below the front pane, off the glass the pilot looks through.
    const lift = (q) => [q[0], q[1] + 0.02, q[2] + 0.012];
    d.rod(lift(front(0.22, 0.065)), lift(front(0.47, 0.065)), 0.013, dark);
    d.rod(lift(front(0.47, 0.065)), lift(front(0.72, 0.06)), 0.011, dark);
  }
  // Main plane with five degrees of anhedral, sweep and rounded outer corners.
  const ws = [
    [0, 9.56, 16.2, 2.35, 0.56],
    [3.55, 9.32, 15.0, 2.2, 0.53],
    [11.85, 8.67, 10.75, 0.47, 0.42],
    [18.65, 8.12, 7.1, -1.05, 0.3],
    [31.4, 7.05, 0.5, -4.6, 0.14],
    [33.945, 6.82, -2.45, -5.0, 0.07],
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
    return [side * xx, y, le + (te - le) * 0.74, te, h * 0.3];
  };
  const flaps = [
      [0, 3.56, 11.8],
      [1, 11.84, 20.1],
      [2, 20.14, 27.2],
    ],
    aileron = [27.24, 31.4, 33.945];
  // The fixed wing as lofted: the planform rows and one between each pair of hinged surfaces,
  // and where it ends at each. Each flap is one straight panel, so at a planform kink inside a
  // flap's span the wing ends on that flap's own hinge line, and its edge turns between
  // surfaces. At 0.74 of the chord at the outboard engine's kink, the wing stopped 4 cm short
  // of the middle flap, with sky along its hinge line.
  const hingedSpans = [...flaps.map(([, lo, hi]) => [lo, hi]), aileron],
    lofted = [
      ...ws,
      ...hingedSpans.slice(1).map((span, k) => station((hingedSpans[k].at(-1) + span[0]) / 2)),
    ].sort((a, b) => a[0] - b[0]),
    wingEnd = lofted.map(([x, , le, te]) => {
      const span = hingedSpans.find((s) => x > s[0] && x < s.at(-1));
      if (!span) return le + (te - le) * 0.74;
      const k = span.findIndex((v) => v >= x),
        [a, b] = [span[k - 1], span[k]].map((v) => cut(v, 1)[2]);
      return a + ((b - a) * (x - span[k - 1])) / (span[k] - span[k - 1]);
    });
  const wingBack = (x) => {
    const i = Math.max(
        1,
        lofted.findIndex((a) => a[0] >= x),
      ),
      a = lofted[i - 1][0];
    return wingEnd[i - 1] + ((wingEnd[i] - wingEnd[i - 1]) * (x - a)) / (lofted[i][0] - a);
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
      lofted.map(([x, y, le, , h], i) => [side * x, y, le, wingEnd[i], h]),
      paint,
    );
    for (const [j, lo, hi] of flaps)
      hinge(
        root,
        `C5-flap-${side}-${j}`,
        [lo, hi].map((x) => cut(x, side)),
        paint,
        bindings,
        'flapPosition',
        -side * 0.6,
      );
    hinge(
      root,
      `C5-aileron-${side}`,
      aileron.map((x) => cut(x, side)),
      paint,
      bindings,
      'rollInput',
      -0.3,
    );
    // Seam lines and their fasteners lie on the upper skin of the fixed wing. They were drawn at
    // fixed fractions of the section height: the chordwise rod ran straight from 0.4 m above
    // the leading edge to above the flap, and the aft spanwise line stood up to 0.23 m clear.
    for (const x of [5, 9.3, 14.7, 18.7, 23.5, 27.2, 31.4]) {
      const [, y, le, te] = station(x),
        chord = le - wingBack(x);
      outline(
        d,
        [le - 0.18, le - chord * 0.25, le - chord * 0.75, le - chord + 0.05].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.0045,
          zz,
        ]),
        0.009,
        seam,
        false,
      );
      ellipsoid(d, [side * x, y - 0.08, te - 0.3], [0.1, 0.16, 0.78], paint, 10);
      for (let k = 1; k < 8; k++) {
        const zz = le + ((te - le) * k) / 9;
        if (zz > le - chord + 0.05)
          d.add(new T.SphereGeometry(0.01, 5, 3), metal, [side * x, wingTop(x, zz) + 0.002, zz]);
      }
    }
    for (const frac of [0.12, 0.68])
      outline(
        d,
        ws.slice(1).map(([x, , le, te]) => {
          const zz = le + (te - le) * frac;
          return [side * x, wingTop(x, zz) + 0.005, zz];
        }),
        0.01,
        seam,
        false,
      );
    ellipsoid(d, [side * 33.9, 6.88, -3.35], [0.05, 0.06, 0.2], side > 0 ? d.red : d.green, 10);
  }
  // Tall swept fin and a 68ft9in stabilizer; finite thickness at every exposed edge.
  const fin = [
    [0, 10.13, -21.7],
    [0, 17.38, -26.95],
    [0, 19.35, -26.55],
    [0, 19.25, -34.4],
    [0, 18.1, -33.2],
    [0, 9.15, -28.5],
  ];
  const width = (p) => 0.48 - (p[1] - 9) * 0.032;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * width(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-width(a), a[1], a[2]],
      [-width(b), b[1], b[2]],
      [width(b), b[1], b[2]],
      [width(a), a[1], a[2]],
      paint,
      [0, 1, 1],
    );
  }
  const rm = group(root, 'C5-rudder-mount', [0, 9.15, -28.5]),
    rud = group(rm, 'C5-rudder');
  rm.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 8.95, -4.7).normalize(),
  );
  const inv = new T.Matrix4().compose(rm.position, rm.quaternion, new T.Vector3(1, 1, 1)).invert(),
    rd = detailKit(rud, rud.name),
    rp = [
      [0, 9.15, -28.5],
      [0, 18.1, -33.2],
      [0, 18.13, -35.5],
      [0, 8.6, -30.3],
    ];
  for (const side of [-1, 1])
    sheet(
      rd,
      rp.map((p) => new T.Vector3(side * 0.12, p[1], p[2]).applyMatrix4(inv).toArray()),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < 4; i++) {
    const a = rp[i],
      b = rp[(i + 1) % 4],
      q = [
        [-0.12, a[1], a[2]],
        [-0.12, b[1], b[2]],
        [0.12, b[1], b[2]],
        [0.12, a[1], a[2]],
      ].map((p) => new T.Vector3(...p).applyMatrix4(inv).toArray()),
      n = new T.Vector3(...q[1])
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
    [0.25, 19.21, -28.0, -35.1, 0.24],
    [8.9, 18.55, -33.1, -35.9, 0.1],
    [10.4775, 18.43, -35, -36.25, 0.05],
  ];
  for (const side of [-1, 1]) {
    wing(
      d,
      hs.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.72, h]),
      paint,
    );
    hinge(
      root,
      `C5-elevator-${side}`,
      hs.map(([x, y, le, te, h]) => [side * x, y, le + (te - le) * 0.72, te, h * 0.3]),
      paint,
      bindings,
      'pitchInput',
      side * 0.3,
    );
  }
  ellipsoid(d, [0, 19.3, -31.555], [0.38, 0.54, 6.1], paint, 24);
  // CF6-80C2 nacelles: round intake, visible swept fan and separate aft core cone.
  for (const [i, x] of [18.65, 11.85, -11.85, -18.65].entries()) {
    const outer = Math.abs(x) > 15,
      front = outer ? 14.1 : 17.8,
      cy = outer ? 5.12 : 5.68,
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
        [front, 1.34],
        [front - 0.15, 1.48],
        [front - 1.4, 1.55],
        [front - 4.2, 1.43],
        [front - 5.6, 1.12],
      ].map(([z, r]) => ring(z, r)),
      paint,
      { caps: false },
    );
    loft(
      inward(d),
      [ring(front, 1.34), ring(front - 0.15, 1.21), ring(front - 0.85, 1.18)],
      metal,
      {
        caps: false,
      },
    );
    loft(d, [ring(front - 0.85, 1.18), ring(front - 1.1, 1.14)], dark, { caps: false });
    d.add(new T.CircleGeometry(1.18, 32), dark, [x, cy, front - 1.11]);
    const fan = group(root, `C5-engine-fan-${i + 1}`, [x, cy, front - 0.95]),
      fd = detailKit(fan, fan.name);
    for (let j = 0; j < 38; j++) {
      const a = (j * 2 * Math.PI) / 38,
        at = (r, o = 0) => [Math.sin(a + o) * r, Math.cos(a + o) * r, 0];
      sheet(fd, [at(0.27), at(1.16, 0.09), at(1.16, 0.14), at(0.27, 0.1)], metal, [0, 0, 1]);
    }
    ellipsoid(fd, [0, 0, 0.1], [0.28, 0.28, 0.45], dark, 16);
    fd.finish();
    rotors.push({ node: fan.name, axis: 'z', multiplier: 1, engine: id });
    const rear = front - 5.6;
    loft(d, [ring(rear, 1.12), ring(rear - 0.35, 1.03), ring(rear - 0.6, 0.83)], metal, {
      caps: false,
    });
    d.add(new T.CircleGeometry(0.83, 24).rotateY(Math.PI), dark, [x, cy, rear - 0.61]);
    ellipsoid(d, [x, cy, rear - 0.5], [0.43, 0.43, 1.05], dark, 16);
    const [, wy, le, te] = station(Math.abs(x));
    for (const sign of [-1, 1])
      sheet(
        d,
        [
          [x + sign * 0.18, cy + 0.9, rear + 0.6],
          [x + sign * 0.18, wy, te + 0.3],
          [x + sign * 0.18, wy + 0.1, le + 0.4],
          [x + sign * 0.18, cy + 1.35, front - 1.5],
        ],
        paint,
        [sign, 0, 0],
      );
    for (const [z, r] of [
      [front - 0.4, 1.5],
      [front - 3.6, 1.46],
      [front - 4.4, 1.39],
    ])
      d.ring(r, 0.012, [x, cy, z], seam);
    enginePoints.push({ id, position: [x, cy, front - 2.7] });
  }
  const skin = (side, y, z, off = 0.02) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = (a.z - z) / (a.z - b.z),
      rr = a.points.map((p, j) => lerp(p, b.points[j], t));
    for (let j = 0; j < 7; j++) {
      const p = rr[j],
        q = rr[j + 1];
      if (y <= p[1] && y >= q[1]) {
        const f = (y - p[1]) / (q[1] - p[1]);
        return [side * (p[0] + (q[0] - p[0]) * f + off), y, z];
      }
    }
    throw Error('C5 fitting outside skin');
  };
  // Long low gear fairings, rooted in the lower side skin so they read as the broad lower body
  // of the head-on and fly-over photographs. Four tandem bogies, each two wheels forward/four aft.
  // Each fairing's tail runs to a point inside the body's flank, where the lower body curves in
  // under it. It ended in a small disc on the fairing's own axis, 0.4 m clear of the skin.
  const tailX = Math.abs(skin(1, 2.55, -6.9, -0.13)[0]);
  for (const side of [-1, 1]) {
    const sp = [
      [16, 0.15, 2.45, 0.15],
      [14.6, 0.8, 2.3, 0.75],
      [12, 1.12, 2.22, 0.98],
      [3, 1.2, 2.2, 1.0],
      [-3.2, 1.1, 2.25, 0.92],
      [-5.6, 0.62, 2.4, 0.55],
      [-6.9, 0.05, 2.55, 0.05, tailX],
    ].map(([z, rx, cy, ry, cx = 3.45]) => ({
      z,
      points: Array.from({ length: 16 }, (_, j) => [
        side * cx + Math.sin((j * Math.PI) / 8) * rx,
        cy + Math.cos((j * Math.PI) / 8) * ry,
      ]),
    }));
    loft(d, sp, paint);
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.024, 16).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.008),
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.012, [x + side * (w / 2 + 0.012), y, z], dark, 'x');
    }
  };
  for (const side of [-1, 1])
    for (const [j, z] of [7.8, 2.25].entries()) {
      const g = group(root, `C5-main-gear-${side}-${j}`, [side * 4.15, 0, z]),
        dd = detailKit(g, g.name);
      for (const x of [-0.28, 0.28]) wheel(dd, x, 0.61, 0.86, 0.61, 0.43);
      for (const x of [-0.83, -0.28, 0.28, 0.83]) wheel(dd, x, 0.61, -0.86, 0.61, 0.43);
      dd.rod([-0.35, 0.61, 0.86], [0.35, 0.61, 0.86], 0.11, metal);
      dd.rod([-0.9, 0.61, -0.86], [0.9, 0.61, -0.86], 0.11, metal);
      dd.rod([0, 0.7, -0.9], [0, 0.7, 0.9], 0.14, metal);
      dd.rod([0, 0.75, 0], [0, 2.2, 0.1], 0.14, metal);
      dd.rod([0, 1.2, -0.2], [side * -0.8, 2.2, -0.65], 0.065, metal);
      dd.box([0.04, 0.42, 2.6], [side * 0.98, 1.55, 0], paint);
      // The open door arches out from its hinge line in the pod's flank to that plate over the
      // outer wheels, as the ramp photographs show. The plate used to hang by itself, half a
      // metre outside the pod.
      for (const [a, b] of [
        [
          [0.35, 2.4],
          [0.8, 2.15],
        ],
        [
          [0.8, 2.15],
          [0.98, 1.76],
        ],
      ])
        dd.box(
          [0.04, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, 2.6],
          [(side * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2, 0],
          paint,
        ).rotation.z = side * Math.atan2(b[0] - a[0], a[1] - b[1]);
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
  const ng = group(root, 'C5-nose-gear', [0, 0, 26.85]),
    nd = detailKit(ng, ng.name);
  for (const x of [-0.69, -0.23, 0.23, 0.69]) wheel(nd, x, 0.5, 0, 0.5, 0.36);
  nd.rod([-0.75, 0.5, 0], [0.75, 0.5, 0], 0.12, metal);
  nd.rod([0, 0.65, 0], [0, 2.4, -0.2], 0.12, metal);
  nd.rod([0, 1.2, -0.1], [0, 2, -1.25], 0.065, metal);
  for (const side of [-1, 1]) nd.box([0.04, 0.5, 2.1], [side * 0.91, 1.75, -0.35], paint);
  nd.finish();
  bindings.push(
    { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
    { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
  );
  for (const side of [-1, 1]) {
    for (const [z, y, w, h] of [
      [28.9, 3.75, 0.9, 1.9],
      [21.8, 8.35, 0.65, 1.2],
      [-5.1, 8.2, 0.7, 1.25],
      [-5.1, 3.35, 1.0, 1.9],
    ]) {
      outline(
        d,
        [
          [y - h / 2, z - w / 2],
          [y + h / 2, z - w / 2],
          [y + h / 2, z + w / 2],
          [y - h / 2, z + w / 2],
        ].map(([yy, zz]) => skin(side, yy, zz)),
        0.016,
        seam,
      );
      d.rod(skin(side, y, z - 0.15, 0.03), skin(side, y, z + 0.15, 0.03), 0.018, metal);
    }
    // Visor cargo-door seam follows the actual skin; it is not an operating loading mechanism.
    outline(
      d,
      [
        [3.2, 32.15],
        [4.6, 31.5],
        [6.4, 30.7],
        [7.4, 30.3],
      ].map(([y, z]) => skin(side, y, z)),
      0.02,
      seam,
      false,
    );
    outline(
      d,
      rings.slice(10, 16).map((r) => [side * r.points[5][0] * 1.005, r.points[5][1], r.z]),
      0.016,
      seam,
      false,
    );
    // Exterior operator identifiers are supplied by the selected livery.
  }
  for (const index of [6, 8, 10, 12]) {
    const r = rings[index];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.004, y + 0.006, r.z]),
      0.009,
      seam,
    );
    for (let j = 3; j < 12; j++)
      for (let k = 0; k < 4; k++) {
        const a = r.points[j],
          b = r.points[(j + 1) % 14],
          t = k / 4;
        d.add(new T.SphereGeometry(0.012, 5, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.004,
          r.z + 0.05,
        ]);
      }
  }
  for (const z of [23, 10, -8])
    sheet(
      d,
      [
        [0.025, 9.7, z + 0.3],
        [0.025, 10.2, z - 0.2],
        [0.025, 9.7, z - 0.4],
      ],
      dark,
      [1, 0, 0],
    );
  ellipsoid(d, [0, 9.8, 12], [0.12, 0.08, 0.16], d.red, 10);
  d.finish();
  // The flight-deck rear bulkhead follows the crown at its station instead of a square sheet.
  const bz = 26.95,
    bi = rings.findIndex((r) => r.z < bz),
    bt = (rings[bi - 1].z - bz) / (rings[bi - 1].z - rings[bi].z),
    bring = rings[bi - 1].points.map((q, j) => lerp(q, rings[bi].points[j], bt)),
    bmid = (bring[0][1] + bring[7][1]) / 2,
    bulkhead = [11, 12, 13, 0, 1, 2, 3].map((j) => [
      bring[j][0] * 0.95,
      Math.max(6.4, bmid + (bring[j][1] - bmid) * 0.97),
      bz,
    ]);
  bulkhead.push([bulkhead.at(-1)[0], 6.4, bz], [bulkhead[0][0], 6.4, bz]);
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
    frame: { ...c5Frame(), controlStations },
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
    d = detailKit(cabin, 'C5-cabin'),
    pt = panelTools(d),
    ins = instrumentGeometry(cabin, 'C5'),
    { bindings, derived, ink, black, amber } = ins;
  const face = mat('C5-panel', '#344047', { side: T.DoubleSide }),
    liner = mat('C5-liner', '#afb5b4', { side: T.DoubleSide }),
    seat = mat('C5-seat', '#3f5167'),
    cushion = mat('C5-cushion', '#b9beb9'),
    belt = mat('C5-belt', '#657582'),
    green = mat('C5-display-green', '#84d2a1', { emissive: '#285c38', emissiveIntensity: 0.5 });
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel gray.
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
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // Pixel coordinates from the frontal AMP photograph; panel width3.1m is estimated.
  const px = (u) => ((360 - u) * 3.1) / 690,
    py = (v) => 8.22 + ((170 - v) * 3.1) / 690,
    z = 32.1,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const contour = [
    [15, 237],
    [15, 130],
    [48, 111],
    [205, 105],
    [205, 92],
    [515, 92],
    [515, 105],
    [700, 111],
    [712, 130],
    [712, 237],
    [520, 237],
    [520, 260],
    [205, 260],
    [205, 237],
  ].map(([u, v]) => at(u, v));
  const screens = [
    { u: 83, v: 177, w: 67, h: 94, kind: 'pilot-nav' },
    { u: 164, v: 179, w: 65, h: 94, kind: 'pilot' },
    { u: 289, v: 164, w: 65, h: 91, kind: 'engine' },
    { u: 370, v: 164, w: 65, h: 91, kind: 'systems' },
    { u: 580, v: 175, w: 65, h: 94, kind: 'copilot-nav' },
    { u: 661, v: 175, w: 65, h: 94, kind: 'copilot' },
  ];
  const holes = screens.map((a) => rect(px(a.u), py(a.v), (a.w * 3.1) / 690, (a.h * 3.1) / 690, z));
  holes.push(rect(px(231), py(128), 0.095, 0.09, z));
  sheet(d, contour, face, [0, 0, -1], holes);
  outline(d, contour, 0.014, m.dark);
  function rose(parent, name, x, y, r, dd) {
    const g = group(parent, `C5-${name}-heading`, [x, y, 0.006]),
      rd = detailKit(g, g.name);
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180,
        p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
      rd.rod(p(r * (deg % 30 ? 0.9 : 0.81)), p(r), 0.0008, ink);
      if (deg % 30 === 0)
        rd.text(
          deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
          p(r * 0.64),
          r * 0.14,
          Math.PI,
          ink,
        );
    }
    rd.finish();
    bindings.push({
      node: g.name,
      source: 'trueHeading',
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: 2 * Math.PI,
      responseSeconds: 0.15,
    });
    ins.available(`${name}-heading`, 'trueHeading', g.name);
    dd.rod([x, y + r + 0.006, -0.022], [x, y + r - 0.008, -0.022], 0.0015, amber);
  }
  for (const a of screens) {
    const x = px(a.u),
      y = py(a.v),
      w = (a.w * 3.1) / 690,
      h = (a.h * 3.1) / 690;
    sheet(
      d,
      rect(x, y, w + 0.035, h + 0.035, z - 0.007),
      m.dark,
      [0, 0, -1],
      [rect(x, y, w, h, z - 0.007)],
    );
    for (let j = 0; j < 6; j++)
      d.box(
        [0.016, 0.011, 0.008],
        [x + w * 0.4 - j * w * 0.16, y - h / 2 - 0.017, z - 0.016],
        m.dark,
      );
    pt.knob(x - w / 2 + 0.015, y - h / 2 + 0.015, z - 0.02, 0.012);
    if (['pilot', 'copilot'].includes(a.kind)) {
      const g = group(cabin, `C5-${a.kind}-display`, [x, y, z + 0.016]),
        dd = detailKit(g, g.name),
        ii = instrumentGeometry(g, `C5-${a.kind}`);
      ii.horizon('horizon', [0, 0.065, 0], 0.18, 0.18, { blankBackdrop: true });
      sheet(dd, rect(0, 0, w, h, -0.012), black, [0, 0, -1], [rect(0, 0.065, 0.18, 0.18, -0.012)]);
      ii.readout('speed', [0.115, 0.065, -0.02], 'knots', 3, 0.01, ink, false, true);
      dd.text('TAS', [0.115, 0.119, -0.022], 0.006, Math.PI, ink, 'display');
      ii.readout('altitude', [-0.115, 0.065, -0.02], 'feet', 5, 0.008, ink, true, true);
      dd.text('GEO FT', [-0.115, 0.119, -0.022], 0.006, Math.PI, ink, 'display');
      rose(g, a.kind, 0, -0.09, 0.058, dd);
      dd.text('TRUE', [0, -0.016, -0.022], 0.006, Math.PI, ink, 'display');
      ii.readout('vertical', [-0.1, -0.1, -0.02], 'verticalFpm', 4, 0.008, ink, true, true);
      dd.text('FPM', [-0.1, -0.15, -0.022], 0.006, Math.PI, ink);
      dd.finish();
      bindings.push(...ii.bindings);
      Object.assign(derived, ii.derived);
    } else if (a.kind.endsWith('nav')) {
      const g = group(cabin, `C5-${a.kind}`, [x, y, z]),
        dd = detailKit(g, g.name);
      dd.box([w, h, 0.005], [0, 0, 0.012], black);
      rose(g, a.kind, 0, -0.015, 0.11, dd);
      dd.text('TRUE HEADING', [0, 0.16, 0], 0.01, Math.PI, green, 'display');
      dd.text('NAV --', [0, -0.17, 0], 0.012, Math.PI, green, 'display');
      dd.finish();
    } else {
      sheet(d, rect(x, y, w, h, z + 0.009), black, [0, 0, -1]);
      d.text(
        a.kind === 'engine' ? 'SIM ENGINE RPM' : 'AIRCRAFT STATE',
        [x, y + 0.17, z],
        0.009,
        Math.PI,
        green,
      );
      if (a.kind === 'engine') {
        for (let j = 0; j < 4; j++) {
          const source = `engine${j + 1}`,
            value = `enginePercent${j + 1}`,
            xx = x + 0.102 - j * 0.068;
          sources[source] = {
            component: 'aircraftState',
            path: ['engines', `engine-${j + 1}`, 'rpm'],
          };
          derived[value] = { op: 'multiply', args: [source, 100] };
          ins.dial(
            `rpm-${j + 1}`,
            [xx, y + 0.06, z],
            0.027,
            value,
            [
              [0, -2.2],
              [110, 2.2],
            ],
            [0, 100],
            '%',
            { material: green, responseSeconds: 0.15 },
          );
          d.text(String(j + 1), [xx, y + 0.12, z], 0.009, Math.PI, ink);
          for (const yy of [y - 0.02, y - 0.09]) {
            d.add(new T.RingGeometry(0.019, 0.02, 16).rotateY(Math.PI), green, [xx, yy, z]);
            d.text('--', [xx, yy, z - 0.002], 0.008, Math.PI, green);
          }
        }
        d.text('N2 EGT FF --', [x, y - 0.15, z], 0.009, Math.PI, green);
      } else {
        ins.dial(
          'flaps',
          [x, y + 0.04, z],
          0.06,
          'flapPosition',
          [
            [0, -2],
            [1, 2],
          ],
          [0, 0.5, 1],
          'FLAP',
          { material: green },
        );
        const lg = group(cabin, 'C5-gear-down', [x, y - 0.09, z]),
          ld = detailKit(lg, lg.name);
        for (const [xx, yy] of [
          [0, 0.03],
          [-0.03, 0],
          [0.03, 0],
          [-0.03, -0.03],
          [0.03, -0.03],
        ])
          ld.box([0.016, 0.016, 0.003], [xx, yy, 0], green);
        ld.finish();
        bindings.push({
          node: lg.name,
          source: 'gearDown',
          property: 'visible',
          scale: 1,
          missing: 'hide',
        });
        d.text('GEAR', [x, y - 0.16, z], 0.009, Math.PI, green);
      }
    }
  }
  sheet(
    d,
    rect(px(231), py(128), 0.12, 0.12, z - 0.008),
    m.dark,
    [0, 0, -1],
    [rect(px(231), py(128), 0.095, 0.09, z - 0.008)],
  );
  ins.horizon('standby', [px(231), py(128), z + 0.016], 0.095, 0.09, { blankBackdrop: true });
  ins.dial(
    'standby-speed',
    at(231, 160),
    0.047,
    'knots',
    [
      [0, -2.3],
      [500, 2.3],
    ],
    [0, 100, 200, 300, 400, 500],
    'TAS',
  );
  ins.altimeter('standby-altitude', at(231, 190), 0.047, 'feet');
  ins.dial(
    'standby-vsi',
    at(430, 123),
    0.055,
    'verticalFpm',
    [
      [-4000, -2.3],
      [0, 0],
      [4000, 2.3],
    ],
    [-4000, 0, 4000],
    'FPM',
  );
  for (const [u, v, r] of [
    [468, 132, 0.037],
    [474, 167, 0.033],
    [432, 181, 0.038],
  ]) {
    d.add(new T.CircleGeometry(r, 24).rotateY(Math.PI), black, at(u, v, -0.005));
    d.ring(r, 0.004, at(u, v, -0.006), m.metal);
    d.text('--', at(u, v, -0.01), 0.014, Math.PI, ink);
  }
  for (const [u, v] of [
    [26, 190],
    [26, 220],
    [496, 128],
    [496, 159],
    [464, 211],
    [430, 211],
  ])
    pt.knob(px(u), py(v), z - 0.02, 0.021);
  // High shelf with two radio/autoflight units and four distinctive striped fire-handle plates.
  // C-5M_Cockpit.jpg: the plates are black and yellow, about 0.19 by 0.15 m, and the red handles
  // about 5 cm wide. It ends at the pilot's primary display, which sits outboard of it under a low
  // hood, and the radios stand beside the fire plates.
  d.box([1.64, 0.16, 0.3], [0, 8.54, 32.15], m.dark);
  for (const side of [-1, 1]) {
    d.box([0.36, 0.15, 0.025], [side * 0.61, 8.54, 32], face);
    d.box([0.31, 0.055, 0.006], [side * 0.61, 8.57, 31.981], black);
    d.text('COM --', [side * 0.61, 8.57, 31.975], 0.014, Math.PI, green, 'display');
    for (let j = 0; j < 4; j++) pt.knob(side * 0.61 - 0.12 + j * 0.08, 8.5, 31.97, 0.017);
    sheet(
      d,
      [
        [side * 0.82, 8.53, 31.9],
        [side * 1.5, 8.53, 31.9],
        [side * 1.3, 8.53, 32.34],
        [side * 0.82, 8.53, 32.34],
      ],
      m.dark,
      [0, 1, 0],
    );
  }
  for (let i = 0; i < 4; i++) {
    const x = 0.3 - i * 0.2;
    d.box([0.19, 0.15, 0.022], [x, 8.54, 32], black);
    for (let j = 0; j < 4; j++) {
      const xx = x - 0.066 + j * 0.044;
      d.rod([xx - 0.018, 8.475, 31.986], [xx + 0.018, 8.605, 31.986], 0.007, amber);
    }
    beveledBox(d, [0.05, 0.12, 0.04], [x, 8.54, 31.96], ins.red, 0.008);
    d.text(String(i + 1), [x, 8.54, 31.938], 0.012, Math.PI, ink);
  }
  // Pedestal: wide four-engine quadrant, paired FMS keypads and aft radio panels.
  const ped = group(cabin, 'C5-center-console', [0, 7.83, 30.7]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    tp = panelTools(td);
  beveledBox(td, [1.18, 2.5, 0.42], [0, 0, 0.08], face);
  // C-5M AMP photograph: the throttles stand in a raised black box right under the centre panel,
  // two banks of two under their T-grips either side of a centre control block, with the fuel
  // shutoff levers behind them; the FMS keypads sit just aft of the box.
  const boxTop = -0.27;
  beveledBox(td, [0.84, 0.82, 0.14], [0, 0.81, boxTop + 0.07], black, 0.012);
  for (const side of [-1, 1]) {
    td.box([0.2, 0.5, 0.006], [side * 0.24, 0.84, boxTop - 0.003], face);
    for (const x of [0.19, 0.29])
      td.box([0.016, 0.42, 0.004], [side * x, 0.86, boxTop - 0.008], black);
  }
  td.box([0.2, 0.44, 0.04], [0, 0.85, boxTop - 0.02], face);
  td.box([0.15, 0.06, 0.004], [0, 0.98, boxTop - 0.042], black);
  for (const [x, y] of [
    [-0.05, 0.86],
    [0.05, 0.86],
    [0, 0.74],
  ])
    tp.knob(x, y, boxTop - 0.05, 0.016);
  td.box([0.045, 0.045, 0.012], [0.05, 0.71, boxTop - 0.046], P.white);
  for (let i = 0; i < 4; i++) {
    const x = [0.29, 0.19, -0.19, -0.29][i];
    // The pedestal lies on its back: each lever stands up in its own frame.
    const g = group(ped, `C5-throttle-${i + 1}`, [x, 0.8, boxTop - 0.01]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    const dd = detailKit(upright, g.name);
    galaxyThrottle(dd, P, String(i + 1), ink, 0.16);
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
  for (const x of [-0.41, 0.41]) {
    const fy = 0.07;
    td.box([0.3, 0.64, 0.025], [x, fy, -0.15], m.dark);
    td.box([0.24, 0.13, 0.006], [x, fy + 0.205, -0.17], black);
    td.text('FMS --', [x, fy + 0.205, -0.175], 0.016, Math.PI, green);
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 6; c++)
        td.box([0.026, 0.024, 0.008], [x - 0.11 + c * 0.044, fy + 0.09 - r * 0.043, -0.176], face);
  }
  for (const yy of [0.11, -0.22, -0.54, -0.88]) {
    td.box([0.41, 0.25, 0.02], [0, yy, -0.15], m.dark);
    td.box([0.3, 0.04, 0.006], [0, yy + 0.06, -0.17], black);
    td.text('--', [0, yy + 0.06, -0.176], 0.012, Math.PI, green);
    for (const x of [-0.15, 0, 0.15]) tp.knob(x, yy - 0.04, -0.18, 0.02);
  }
  for (const side of [-1, 1])
    for (const yy of [-0.43, -0.72]) {
      td.box([0.3, 0.23, 0.02], [side * 0.41, yy, -0.15], m.dark);
      for (let i = 0; i < 4; i++) tp.knob(side * 0.41 - 0.1 + i * 0.067, yy, -0.18, 0.017);
    }
  // Flap lever right of the quadrant, the spoiler handle (a control station) mirrored on the left,
  // each in a gated slot; the four fuel shutoff levers (stations) stand behind the throttles.
  for (const xx of [-0.51, 0.51]) td.box([0.022, 0.42, 0.008], [xx, 0.66, -0.135], black);
  for (const [xx, label] of [
    [-0.51, 'FLAPS'],
    [0.51, 'SPOILER'],
  ])
    td.text(label, [xx, 0.42, -0.135], 0.018, Math.PI, ink);
  td.text('FUEL SHUTOFF', [0, 0.43, boxTop - 0.002], 0.014, Math.PI, ink);
  const flap = group(ped, 'C5-flap-lever', [-0.51, 0.58, -0.16]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  const fl = detailKit(fu, flap.name);
  flapSelectorGeometry(fl, { style: 'lever', height: 0.13, scale: 1.15, palette: P });
  fl.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.55,
  });
  td.finish();
  // Wide overhead densely grouped as in Boisvert's photograph, without invented live warnings.
  const over = group(cabin, 'C5-overhead', [0, 9.18, 29.45]);
  over.rotation.x = -Math.PI / 2;
  const od = detailKit(over, over.name),
    op = panelTools(od);
  beveledBox(od, [1.75, 2.05, 0.1], [0, 0, 0.01], face);
  for (const [row, label] of ['ELECTRICAL', 'HYDRAULIC', 'FUEL', 'AIR', 'LIGHTS'].entries())
    for (const side of [-1, 1]) {
      const x = side * 0.43,
        yy = 0.8 - row * 0.39;
      outline(od, rect(x, yy, 0.79, 0.34, -0.05), 0.004, ink);
      od.text(label, [x, yy + 0.13, -0.06], 0.018, Math.PI, ink);
      for (let j = 0; j < 5; j++) {
        const xx = x - 0.29 + j * 0.145;
        od.box([0.07, 0.045, 0.013], [xx, yy + 0.025, -0.06], black);
        // Bat toggles about 2 cm proud (they stood 6 cm out of the panel, 18 mm thick).
        od.rod([xx, yy - 0.045, -0.06], [xx, yy - 0.038, -0.082], 0.0035, m.metal);
        if (row % 2 === 0) op.knob(xx, yy - 0.1, -0.08, 0.018);
      }
    }
  od.finish();
  // Full-height columns, U-shaped handwheels, rudder pedals and cloth-covered seats.
  for (const side of [-1, 1]) {
    const x = side * 0.86;
    const col = group(cabin, `C5-column-${side}`, [x, 7.46, 31.65]),
      cd = detailKit(col, col.name);
    // A tapered column out of a pleated floor boot.
    cd.add(
      lathe(
        [
          [0, 0],
          [0.13, 0],
          [0.125, 0.03],
          [0.095, 0.05],
          [0.1, 0.075],
          [0.075, 0.1],
          [0.08, 0.125],
          [0.058, 0.15],
          [0.055, 0.17],
          [0, 0.17],
        ],
        18,
        28,
      ),
      P.tread,
    );
    cd.add(bar([0, 0.15, 0.003], [0, 0.6, 0.02], 0.05, 16, 0.042), m.dark);
    cd.add(
      place(
        lathe(
          [
            [0.048, 0],
            [0.056, 0.012],
            [0.056, 0.04],
            [0.046, 0.05],
          ],
          16,
        ),
        [0, 0.57, 0.019],
      ),
      P.steel,
    );
    cd.finish();
    bindings.push({
      node: col.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: -0.18,
    });
    const yoke = group(col, `C5-yoke-${side}`, [0, 0.65, 0.02]),
      yd = detailKit(yoke, yoke.name);
    galaxyYoke(yd, P, side, seat);
    yd.finish();
    bindings.push({
      node: yoke.name,
      source: 'rollInput',
      property: 'rotation',
      axis: 'z',
      scale: 0.65,
    });
    for (const dx of [-0.18, 0.18]) {
      const pg = group(cabin, `C5-pedal-${side}-${Math.sign(dx)}`, [x + dx, 7.62, 31.95]),
        pd = detailKit(pg, pg.name);
      galaxyPedal(pd, P, Math.sign(dx));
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
    for (const dx of [-0.37, 0.37])
      d.rod([x + dx * 0.8, 7.98, 30.93], [x + dx, 8.18, 30.93], 0.02, m.metal);
    d.box([0.49, 0.43, 0.57], [x, 7.656, 31.07], m.metal);
    beveledBox(d, [0.67, 0.17, 0.72], [x, 7.95, 31.07], cushion, 0.035);
    const back = group(cabin, `C5-seat-${side}`, [x, 8.48, 30.71]);
    back.rotation.x = -0.12;
    const bd = detailKit(back, back.name);
    beveledBox(bd, [0.67, 1.02, 0.19], [0, 0, 0], seat, 0.035);
    beveledBox(bd, [0.55, 0.88, 0.035], [0, -0.015, 0.12], cushion, 0.015);
    for (const dx of [-0.18, 0.18]) bd.rod([dx, 0.49, 0.13], [dx * 0.4, -0.46, 0.15], 0.027, belt);
    bd.finish();
    for (const dx of [-0.37, 0.37])
      beveledBox(d, [0.08, 0.08, 0.43], [x + dx, 8.18, 31.05], seat, 0.01);
    d.rod([x - 0.27, 8.05, 30.92], [x + 0.22, 8.05, 31.22], 0.027, belt);
    d.box([0.026, 0.32, 0.38], [side * 1.466, 8.467, 30.375], liner);
    d.box([0.18, 0.55, 2.7], [side * 1.55, 8.05, 30.3], liner);
    d.box([0.15, 0.344, 2.59], [side * 1.55, 7.612, 30.3], m.dark);
    for (let j = 0; j < 8; j++)
      d.rod(
        [side * 1.45, 8.4 + j * 0.027, 30.2],
        [side * 1.45, 8.4 + j * 0.027, 30.55],
        0.006,
        m.dark,
      );
  }
  d.box([0.794, 0.118, 2.34], [0, 7.49, 30.7], m.dark);
  d.box([0.19, 0.524, 1.646], [-1.28, 7.685, 28.4], liner);
  for (const side of [-1, 1]) {
    d.box([0.083, 0.067, 0.235], [side * 1.04, 7.476, 31.945], m.dark);
    d.box([0.096, 0.235, 1.87], [side * 0.644, 9.35, 29.45], liner);
  }
  d.box([3.15, 0.08, 5.3], [0, 7.41, 29.7], m.dark);
  // Aft engineer's station keeps the cabin volume and console mass visible from the crew seats.
  const engineer = group(cabin, 'C5-engineer-station', [-1.28, 8.48, 28.4]);
  engineer.rotation.y = -Math.PI / 2;
  const ed = detailKit(engineer, engineer.name),
    ep = panelTools(ed);
  beveledBox(ed, [1.7, 1.1, 0.12], [0, 0, 0], face);
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 7; col++) {
      const x = -0.7 + col * 0.23,
        y = 0.38 - row * 0.25;
      ed.add(new T.CircleGeometry(0.065, 16).rotateY(Math.PI), black, [x, y, -0.066]);
      ed.text('--', [x, y, -0.071], 0.018, Math.PI, ink);
      if (row === 3) ep.knob(x, y - 0.08, -0.08, 0.02);
    }
  ed.finish();
  sheet(d, m.bulkhead, liner, [0, 0, 1], [rect(0.7, 8.05, 0.8, 1.9, 26.95)]);
  d.box([5.75, 0.06, 31], [0, 2.7, 10], liner);
  // Fit: the nose closed ahead of the panel's foot down to the floor, and sidewall liners from the
  // floor to the side windows and round the crown behind them, so no painted skin shows.
  const fit = detailKit(cabin, 'C5-fit');
  cockpitBulkhead(fit, root, { z: 32.14, yFrom: 7.45, yTo: 7.97, material: face });
  cockpitLiner(fit, root, {
    zFrom: 28,
    zTo: 31.6,
    yFrom: 7.45,
    yTo: 8.48,
    material: liner,
    zSteps: 12,
    ySteps: 6,
    inset: 0.025,
  });
  cockpitLiner(fit, root, {
    zFrom: 31.6,
    zTo: 32.12,
    yFrom: 7.45,
    yTo: 7.95,
    material: liner,
    zSteps: 2,
    ySteps: 3,
    inset: 0.025,
  });
  fit.finish();
  d.finish();
  for (const b of bindings) b.source = b.source.replace('C5-copilot.', 'C5-pilot.');
  for (const key of Object.keys(derived)) if (key.startsWith('C5-copilot.')) delete derived[key];
  // Where the real controls are: the gear lever low on the centre panel, the parking brake handle
  // on the pilot's outboard panel strip, the spoiler handle on the pedestal opposite the flap lever,
  // four fuel shutoff levers behind the throttles and the APU master beside them.
  const onPanel = (u, v, dz = 0) => [px(u), py(v), z + dz],
    pedestalTop = 7.96,
    throttleBoxTop = 8.1;
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: onPanel(250, 232, -0.002),
      scale: 1.2,
      label: 'LDG GEAR',
      labelAt: [0, 0.05, -0.002],
    },
    {
      action: 'brake',
      style: 'tee',
      at: onPanel(30, 152, -0.002),
      scale: 1.2,
      label: 'PARK BRK',
      labelAt: [0, 0.03, -0.002],
    },
    {
      action: 'speedBrake',
      style: 'lever',
      at: [0.51, pedestalTop, 30.7 + 0.58],
      height: 0.11,
      scale: 1.15,
    },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'start-lever',
      at: [[0.29, 0.19, -0.19, -0.29][i], throttleBoxTop, 30.7 + 0.52],
      height: 0.06,
      scale: 1.1,
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: [0.51, pedestalTop, 30.7 + 1.08],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.2,
      label: 'APU',
      labelAt: [0, 0.032, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** Galaxy throttle: a flat lever raked forward under a T-handle grip, its engine number on the
 * grip face and the reverse-thrust latch along the lever's front. */
function galaxyThrottle(d, P, label, ink, height = 0.2, rake = 0.07) {
  const tilt = Math.atan2(rake, height),
    length = Math.hypot(height, rake);
  d.add(
    place(roundedBox([0.012, length, 0.024], 0.003, 1), [0, height / 2, rake / 2], [tilt, 0, 0]),
    P.alloy,
  );
  const grip = place(
    loftUp([
      { y: -0.04, points: superEllipse(0, 0, 0.012, 0.014, 16, 2) },
      { y: -0.034, points: superEllipse(0, 0, 0.016, 0.018, 16, 2) },
      { y: 0.034, points: superEllipse(0, 0, 0.017, 0.019, 16, 2.2) },
      { y: 0.04, points: superEllipse(0, 0, 0.012, 0.014, 16, 2) },
    ]),
    [0, 0, 0],
    [0, 0, Math.PI / 2],
  );
  const head = (g) => place(g, [0, height, rake], [tilt, 0, 0]);
  d.add(head(grip), P.grip);
  d.add(head(place(roundedBox([0.016, 0.024, 0.02], 0.004), [0, -0.012, 0])), P.grip);
  // Reverser latch on the lever's front.
  d.add(
    head(
      tube(
        [
          [0.006, -0.025, 0.016],
          [0.006, -0.07, 0.02],
          [0.006, -0.11, 0.016],
        ],
        0.004,
        10,
      ),
    ),
    P.steel,
  );
  const r = 0.0195;
  d.text(
    label,
    [0, height + r * Math.sin(tilt), rake - r * Math.cos(tilt)],
    0.011,
    Math.PI,
    ink,
  ).rotation.x = tilt;
}

/** The Galaxy's U-shaped handwheel: a hub with the chart clip, a swept U-bar and two upright grips
 * capped by switch heads (trim and push-to-talk outboard, autopilot release inboard). Origin at
 * the column head. */
function galaxyYoke(d, P, side, plate) {
  d.add(place(roundedBox([0.15, 0.13, 0.07], 0.022), [0, -0.075, -0.012]), P.grip);
  d.add(place(roundedBox([0.085, 0.09, 0.006], 0.006), [0, -0.07, -0.048]), plate);
  d.add(place(roundedBox([0.07, 0.012, 0.012], 0.004), [0, -0.025, -0.05]), P.alloy);
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.06, -0.1, -0.005],
          [s * 0.15, -0.125, -0.01],
          [s * 0.205, -0.095, -0.014],
          [s * 0.225, -0.03, -0.016],
        ],
        0.017,
        14,
      ),
      P.grip,
    );
    const grip = loftUp([
      { y: 0, points: superEllipse(0, 0, 0.018, 0.021, 16, 2.2) },
      { y: 0.05, points: superEllipse(0, 0.001, 0.02, 0.023, 16, 2.2) },
      { y: 0.12, points: superEllipse(0, 0.002, 0.0205, 0.023, 16, 2.2) },
      { y: 0.15, points: superEllipse(0, 0, 0.018, 0.021, 16, 2.2) },
    ]);
    d.add(place(grip, [s * 0.225, -0.035, -0.016], [0, 0, -s * 0.05]), P.grip);
    d.add(
      place(roundedBox([0.036, 0.03, 0.04], 0.01), [s * 0.232, 0.128, -0.02], [0, 0, -s * 0.05]),
      P.grip,
    );
  }
  d.add(place(roundedBox([0.012, 0.012, 0.008], 0.003), [side * 0.236, 0.146, -0.04]), P.black);
  d.add(place(roundedBox([0.01, 0.014, 0.008], 0.003), [side * 0.218, 0.13, -0.042]), P.black);
  d.add(
    place(
      new T.CylinderGeometry(0.006, 0.006, 0.006, 14),
      [-side * 0.232, 0.14, -0.042],
      [Math.PI / 2, 0, 0],
    ),
    P.red,
  );
}

/** Galaxy rudder pedal: a broad plate with a rubber face between raised side lips, a heel ledge and
 * the toe-brake hinge across its top, on an outboard arm running forward to the pedal box. */
function galaxyPedal(d, P, side, { w = 0.13, h = 0.21, lean = 0.2 } = {}) {
  const pad = (g) => place(g, [0, 0, 0], [lean, 0, 0]);
  d.add(pad(roundedBox([w, h, 0.016], 0.014, 1)), P.steel);
  d.add(pad(place(new T.BoxGeometry(w * 0.74, h * 0.74, 0.004), [0, h * 0.03, -0.009])), P.tread);
  for (const s of [-1, 1])
    d.add(pad(place(new T.BoxGeometry(0.008, h * 0.8, 0.012), [s * w * 0.45, 0, -0.01])), P.steel);
  d.add(pad(bar([-w * 0.46, h * 0.44, -0.003], [w * 0.46, h * 0.44, -0.003], 0.006, 8)), P.alloy);
  d.add(pad(place(new T.BoxGeometry(w * 0.9, 0.014, 0.05), [0, -h / 2 - 0.005, -0.02])), P.steel);
  d.add(
    pad(
      tube(
        [
          [side * w * 0.3, h * 0.3, 0.012],
          [side * w * 0.3, h * 0.5 + 0.04, 0.05],
          [side * w * 0.3, h * 0.5 + 0.09, 0.11],
        ],
        0.011,
        8,
      ),
    ),
    P.alloy,
  );
}
