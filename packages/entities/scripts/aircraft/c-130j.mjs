/** Standard, unstretched C-130J. USAF rescue drawing and Lockheed flight-station layout.
 * Forebody crown and window block traced from the Lockheed pocket guide side and plan views and
 * checked against the ZH883 side photograph; the old crown ran up to 0.7 m low and left the
 * flight deck 1.5 m too far aft.
 * Meter geometry, +Y up, +Z nose, +X pilot left. Reference stations remain approximate.
 */
import { cockpitLiner } from './cockpit-fit.mjs';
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
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artText, consolePanels, controlPanel, hazardArt } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  breakerRows,
  bulkhead,
  coaming,
  deckFloor,
  deckSkin,
  fittings,
  grille,
  keyboardDisplay,
  lid,
  roofSkirt,
  rubberTray,
  seatColours,
  sideConsole,
  sideWall,
  stowageLid,
  surface,
  wallFrame,
} from './heavy-deck.mjs';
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

/** Forward travel of the whole flight deck from the stations it was first authored at. */
const deckShift = 1.5;
export const c130Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 1.89,
  cy: 2.83,
  ry: 2.07,
  cabinZ: deckShift + 10.55,
  cabinWidth: 2.5,
  eye: [0.55, 3.97, deckShift + 10.55],
  panelZ: deckShift + 11.42,
  floor: 2.72,
});
const rectangle = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
function hingedWing(root, name, stations, material, bindings, source, scale) {
  const a = stations[0],
    b = stations.at(-1),
    mount = group(root, `${name}-mount`, [a[0], a[1], a[2]]),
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
    n.traverse((mesh) => {
      if (mesh.isMesh) mesh.geometry.applyMatrix4(inv);
    });
    g.add(n);
  }
  bindings.push({ node: g.name, source, property: 'rotation', axis: 'x', scale });
  return g;
}
/** The forebody is a smooth moulding; share area-weighted normals between coincident vertices. */
function smoothNormals(mesh) {
  const g = mesh.geometry,
    p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    index = g.index,
    key = (i) =>
      `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`,
    sums = new Map(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  for (let i = 0; i < index.count; i += 3) {
    const ids = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    a.fromBufferAttribute(p, ids[0]);
    b.fromBufferAttribute(p, ids[1]).sub(a);
    c.fromBufferAttribute(p, ids[2]).sub(a);
    b.cross(c);
    for (const id of ids) {
      const sum = sums.get(key(id)) ?? [0, 0, 0];
      sum[0] += b.x;
      sum[1] += b.y;
      sum[2] += b.z;
      sums.set(key(id), sum);
    }
  }
  for (let i = 0; i < n.count; i++) {
    const [x, y, z] = sums.get(key(i)) ?? [n.getX(i), n.getY(i), n.getZ(i)],
      length = Math.sqrt(x * x + y * y + z * z);
    if (length > 0) n.setXYZ(i, x / length, y / length, z / length);
  }
}
export function buildC130J(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('C130J-airframe', '#929d9b', { side: T.DoubleSide }),
    dark = mat('C130J-trim', '#263136', { side: T.DoubleSide }),
    metal = mat('C130J-alloy', '#9aa9ae', { metalness: 0.7 }),
    rubber = mat('C130J-tire', '#192024'),
    seam = mat('C130J-seam', '#596b6c'),
    glass = mat('C130J-glazing', '#a5c7cf', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    });
  const d = detailKit(root, 'C130J-exterior'),
    noseKit = detailKit(root, 'C130J-forebody'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Blunt lower radome, steep windscreen slope, constant cargo barrel, upswept ramp and tail cone.
  // Forward of 10.65 m: pocket guide p20 side crown and belly, and plan half width. The plan was
  // fitted to a 3.78 m barrel; the barrel is now 4.12 m (CC0 3-view), so it scales by 2.06 / 1.89.
  const plan = 2.06 / 1.89;
  const sections = [
    ...[
      [14.895, 0.04, 2.05, 2.25],
      [14.8, 0.25, 1.81, 2.46],
      [14.65, 0.4, 1.63, 2.65],
      [14.39, 0.54, 1.49, 2.78],
      [14.16, 0.66, 1.39, 2.86],
      [13.93, 0.77, 1.3, 2.92],
      [13.65, 0.91, 1.19, 3.03],
      [13.47, 0.99, 1.13, 3.27],
      [13.24, 1.09, 1.05, 3.57],
      [13.0, 1.2, 0.97, 3.88],
      [12.77, 1.31, 0.9, 4.12],
      [12.41, 1.45, 0.86, 4.4],
      [12.19, 1.53, 0.8, 4.56],
      [11.84, 1.65, 0.77, 4.7],
      [11.36, 1.76, 0.77, 4.83],
      [10.65, 1.84, 0.76, 4.86],
    ].map(([z, w, b, t]) => [z, w * plan, b, t]),
    [9.25, 2.06, 0.76, 4.86],
    [7.4, 2.06, 0.76, 4.86],
    [4.6, 2.06, 0.76, 4.86],
    [1.5, 2.06, 0.76, 4.86],
    [-2.2, 2.06, 0.76, 4.86],
    [-3.6, 2.05, 1.12, 4.87],
    [-5.4, 2.02, 1.82, 4.93],
    [-7.5, 1.9, 2.73, 5.04],
    [-9.8, 1.65, 3.72, 5.1],
    [-12.3, 1.12, 4.16, 5.1],
    [-14.5, 0.55, 4.45, 4.88],
    [-14.895, 0.2, 4.58, 4.72],
  ];
  const rings = sections.map(([z, w, b, t]) => {
    const h = t - b;
    return {
      z,
      points: [
        [0, t],
        [0.58 * w, t - 0.025 * h],
        [0.9 * w, t - 0.115 * h],
        [w, t - 0.28 * h],
        [w, b + 0.25 * h],
        [0.86 * w, b + 0.06 * h],
        [0.5 * w, b],
        [0, b - 0.008 * h],
        [-0.5 * w, b],
        [-0.86 * w, b + 0.06 * h],
        [-w, b + 0.25 * h],
        [-w, t - 0.28 * h],
        [-0.9 * w, t - 0.115 * h],
        [-0.58 * w, t - 0.025 * h],
      ],
    };
  });
  const noseEnd = sections.findIndex(([z]) => z === 10.65);
  loft(d, rings, paint, { skip: (i) => i < noseEnd });
  // Smooth forebody over the same sections: the sides stay flat between a super-elliptic crown
  // (exponent 2.7 fits the ring corners above) and belly (3.4), and it relaxes onto those rings
  // by 10.65 m so the barrel meets it vertex for vertex.
  const section = (z, k) => {
    for (let i = 0; i < noseEnd; i++)
      if (z <= sections[i][0] && z >= sections[i + 1][0]) {
        const t = (sections[i][0] - z) / (sections[i][0] - sections[i + 1][0]);
        return sections[i][k] * (1 - t) + sections[i + 1][k] * t;
      }
    return sections[noseEnd][k];
  };
  const crownBase = (z) => section(z, 3) - 0.28 * (section(z, 3) - section(z, 2));
  const crownHeight = (z) => 0.28 * (section(z, 3) - section(z, 2));
  /** Half width of the skin at a height on the upper body. */
  const skinX = (z, y) => {
    const v = (y - crownBase(z)) / crownHeight(z);
    if (v <= 0) return section(z, 1);
    return section(z, 1) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, v), 2.7)), 1 / 2.7);
  };
  /** Height of the crown skin at a lateral offset. */
  const skinY = (z, x) =>
    crownBase(z) +
    crownHeight(z) *
      Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, x / section(z, 1)), 2.7)), 1 / 2.7);
  // Window block from the guide and the photograph: a level sill, a row divider and a level top
  // ending at one aft post. The glass columns bend onto these lines at every station.
  const sillY = 3.5,
    dividerY = 4.08,
    topY = 4.32,
    frontZ = 12.75,
    midZ = 12.35,
    aftZ = 11.95,
    tipZ = 13.3;
  const upperAngle = (z, y) => {
    const v = Math.max(0, Math.min(1, (y - crownBase(z)) / crownHeight(z)));
    return Math.acos(Math.pow(v, 2.7 / 2));
  };
  const cornerAngles = rings[noseEnd].points.slice(1, 3).map(([, y]) => {
    const [, , b, t] = sections[noseEnd],
      base = t - 0.28 * (t - b);
    return Math.acos(Math.pow((y - base) / (0.28 * (t - b)), 2.7 / 2));
  });
  const crownChords = 6;
  const upperColumns = (z, zone) => {
    if (zone === 'plain') {
      const stops = [0, ...cornerAngles, Math.PI / 2];
      return Array.from({ length: 13 }, (_, k) => {
        const m = Math.min(2, Math.floor(k / 4));
        return stops[m] + ((stops[m + 1] - stops[m]) * (k - m * 4)) / 4;
      });
    }
    const crown =
        zone === 'front' ? 0 : Math.max(upperAngle(z, topY), upperAngle(z, skinY(z, 0.75))),
      divider = Math.max(crown, upperAngle(z, dividerY)),
      sill = Math.max(divider, upperAngle(z, sillY)),
      stops = [0, crown, divider, sill, Math.PI / 2],
      out = [];
    // The roof between the windows takes as many chords as the shell behind it: with two it sagged
    // below that shell, leaving a dark step across the cabin and the overhead's corners outside.
    [crownChords, 2, 3, 5].forEach((count, part) => {
      for (let k = 0; k < count; k++)
        out.push(stops[part] + ((stops[part + 1] - stops[part]) * k) / count);
    });
    out.push(Math.PI / 2);
    return out;
  };
  const ringPoints = (z, zone) => {
    const w = section(z, 1),
      b = section(z, 2),
      t = section(z, 3),
      h = t - b,
      facet = Math.min(1, Math.max(0, (11.6 - z) / (11.6 - 10.65))),
      side = b + 0.25 * h,
      corners = [
        [0, t],
        [0.58 * w, t - 0.025 * h],
        [0.9 * w, t - 0.115 * h],
        [w, t - 0.28 * h],
      ],
      belly = [
        [w, side],
        [0.86 * w, b + 0.06 * h],
        [0.5 * w, b],
        [0, b - 0.008 * h],
      ],
      out = upperColumns(z, zone).map((a, k) => {
        const x = w * Math.pow(Math.sin(a), 2 / 2.7),
          y = crownBase(z) + crownHeight(z) * Math.pow(Math.cos(a), 2 / 2.7);
        if (facet === 0 || zone !== 'plain') return [x, y];
        const m = Math.min(2, Math.floor(k / 4)),
          f = (k - m * 4) / 4,
          cx = corners[m][0] + (corners[m + 1][0] - corners[m][0]) * f,
          cy = corners[m][1] + (corners[m + 1][1] - corners[m][1]) * f;
        return [x + (cx - x) * facet, y + (cy - y) * facet];
      });
    for (let k = 0; k <= 6; k++) {
      const a = (k * Math.PI) / 12,
        x = w * Math.pow(Math.cos(a), 2 / 3.4),
        y = side - 0.25 * h * Math.pow(Math.sin(a), 2 / 3.4),
        m = Math.min(2, Math.floor(k / 2)),
        f = (k - m * 2) / 2,
        cx = belly[m][0] + (belly[m + 1][0] - belly[m][0]) * f,
        cy = belly[m][1] + (belly[m + 1][1] - belly[m][1]) * f;
      out.push([x + (cx - x) * facet, y + (cy - y) * facet]);
    }
    return out;
  };
  const noseStations = [
    ...[...new Set([...sections.slice(0, noseEnd).map((q) => q[0]), 13.3, 13.15, 12.95, 12.85])]
      .filter((z) => z > frontZ)
      .sort((a, b) => b - a)
      .map((z) => [z, 'front']),
    [frontZ, 'front'],
    [frontZ, 'side'],
    [12.55, 'side'],
    [midZ, 'side'],
    [12.15, 'side'],
    [aftZ, 'side'],
    [aftZ, 'plain'],
    [11.84, 'plain'],
    [11.6, 'plain'],
    [11.36, 'plain'],
    [11, 'plain'],
    [10.65, 'plain'],
  ].map(([z, zone]) => ({ z, zone, points: ringPoints(z, zone) }));
  const shell = new Map();
  const facet = (material, a, b, c, centre) => {
    const pa = new T.Vector3(...a),
      n = new T.Vector3(...b).sub(pa).cross(new T.Vector3(...c).sub(pa));
    if (n.lengthSq() < 1e-14) return;
    // A sliver within one station has no inside or outside: it faces forward, where it is seen.
    const out =
      a[2] === b[2] && b[2] === c[2]
        ? n.z
        : (a[0] + b[0] + c[0]) * n.x + (a[1] + b[1] + c[1] - 3 * centre) * n.y;
    const list = shell.get(material) ?? [];
    list.push(...(out >= 0 ? [...a, ...b, ...c] : [...a, ...c, ...b]));
    shell.set(material, list);
  };
  for (const sign of [-1, 1])
    for (let i = 0; i < noseStations.length - 1; i++) {
      const fore = noseStations[i],
        aft = noseStations[i + 1];
      if (fore.z === aft.z) {
        // Two samplings of one section meet at a window station: zip the slivers between their
        // chords shut, or the hold liner shows through an arch of cracks over the roof.
        const c = (section(fore.z, 2) + section(fore.z, 3)) / 2,
          order = (q) => Math.atan2(q[0], q[1] - c),
          at = (q) => [sign * q[0], q[1], fore.z],
          A = fore.points,
          B = aft.points;
        for (let a = 0, b = 0; a < A.length - 1 || b < B.length - 1; )
          if (b >= B.length - 1 || (a < A.length - 1 && order(A[a + 1]) <= order(B[b + 1])))
            facet(paint, at(A[a]), at(A[++a]), at(B[b]), c);
          else facet(paint, at(A[a]), at(B[++b]), at(B[b - 1]), c);
        continue;
      }
      const mid = (fore.z + aft.z) / 2,
        centre = (section(mid, 2) + section(mid, 3)) / 2,
        lit = fore.zone !== 'plain' && aft.zone !== 'plain';
      for (let k = 0; k < fore.points.length - 1; k++) {
        const at = (ring, c) => [sign * ring.points[c][0], ring.points[c][1], ring.z],
          material = lit && k >= crownChords && k < crownChords + 5 ? glass : paint,
          a = at(fore, k),
          b = at(aft, k),
          c = at(aft, k + 1),
          e = at(fore, k + 1);
        facet(material, a, b, c, centre);
        facet(material, a, c, e, centre);
      }
    }
  for (const [material, list] of shell) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(list, 3));
    geometry.computeVertexNormals();
    noseKit.add(geometry, material);
  }
  noseKit.finish();
  // Frames stand on the skin: posts, sills, the row divider and the top rail of the side windows.
  const frame = (points) => outline(d, points, 0.022, dark, false);
  const span = (from, to, count, at) =>
    Array.from({ length: count + 1 }, (_, i) => at(from + ((to - from) * i) / count));
  for (const side of [-1, 1]) {
    const onCrown = (x, z) => [side * x, skinY(z, x) + 0.004, z],
      atLevel = (y) => (z) => [side * (skinX(z, y) + 0.004), y, z],
      topRail = (z) => {
        const y = Math.min(topY, skinY(z, 0.75));
        return [side * (skinX(z, y) + 0.004), y, z];
      };
    // The front sill runs out from the centre at a level height, so it is sampled across the nose.
    const sillStation = (x) => {
      let low = frontZ,
        high = tipZ + 0.1;
      for (let i = 0; i < 24; i++) {
        const middle = (low + high) / 2;
        if (skinY(middle, x) > sillY) low = middle;
        else high = middle;
      }
      return low;
    };
    frame(
      span(0, skinX(frontZ, sillY), 8, (x) => {
        const z = sillStation(x);
        return [side * x, skinY(z, x) + 0.004, z];
      }),
    );
    frame(span(frontZ, aftZ, 4, atLevel(sillY)));
    frame(span(frontZ, aftZ, 4, atLevel(dividerY)));
    frame(span(frontZ, aftZ, 4, topRail));
    // Header across the front panes, then the posts of the centre and flanking panes.
    frame(span(0, skinX(frontZ, sillY), 6, (x) => [side * x, skinY(frontZ, x) + 0.004, frontZ]));
    for (const x of [0.28, 0.8]) {
      let fore = frontZ;
      while (skinY(fore + 0.01, x) > sillY && fore < tipZ) fore += 0.01;
      frame(span(fore, frontZ, 4, (z) => onCrown(x, z)));
    }
    for (const z of [midZ, aftZ]) frame([topRail(z), atLevel(dividerY)(z), atLevel(sillY)(z)]);
    // Wipers on the flanking panes and the two pitot masts on the cheek, as photographed.
    // A slim arm parked beside the outer post (a 2 cm rod read as a post from the seat).
    d.rod(onCrown(0.75, 13.0), onCrown(0.75, 12.82), 0.0065, dark);
    for (const y of [2.02, 2.36]) {
      const root = [side * section(12.85, 1), y, 12.85];
      d.rod(root, [root[0] + side * 0.1, y + 0.03, 13.12], 0.013, metal);
    }
  }
  // Selected seams and fasteners follow the actual faceted shell.
  // Radome joint, carried on the skin itself.
  for (const sign of [-1, 1])
    outline(
      d,
      ringPoints(13.68, 'plain').map(([x, y]) => [
        sign * x * 1.004,
        (section(13.68, 2) + section(13.68, 3)) / 2 +
          (y - (section(13.68, 2) + section(13.68, 3)) / 2) * 1.004,
        13.68,
      ]),
      0.006,
      seam,
      false,
    );
  for (const i of rings.flatMap(({ z }, k) => (z <= 9.3 && z > -12.4 ? [k] : []))) {
    const pts = rings[i].points.map(([x, y]) => [x * 1.002, 2.83 + (y - 2.83) * 1.002, rings[i].z]);
    outline(d, pts, 0.006, seam);
    for (let j = 0; j < pts.length; j++)
      for (let k = 1; k < 5; k++) {
        const a = pts[j],
          b = pts[(j + 1) % pts.length];
        d.add(
          new T.SphereGeometry(0.007, 5, 3),
          metal,
          a.map((v, c) => v + ((b[c] - v) * k) / 5),
        );
      }
  }
  // The right half of the shell at station z (barrel and aft body), and its half width at a
  // height, on its own facets.
  const halfRing = (z) => {
    let i = noseEnd;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i].points,
      b = rings[i + 1].points,
      t = Math.min(1, Math.max(0, (rings[i].z - z) / (rings[i].z - rings[i + 1].z)));
    return a.slice(0, 8).map((p, j) => [p[0] + (b[j][0] - p[0]) * t, p[1] + (b[j][1] - p[1]) * t]);
  };
  const shellX = (y, z) => {
    const r = halfRing(z);
    for (let j = 0; j < 7; j++)
      if (y <= r[j][1] && y >= r[j + 1][1])
        return r[j][0] + ((r[j + 1][0] - r[j][0]) * (y - r[j][1])) / (r[j + 1][1] - r[j][1]);
    return 0;
  };
  for (const side of [-1, 1]) {
    for (const [zz, h, w, yy] of [
      [9.05, 1.65, 0.75, 1.75],
      [-2.6, 1.85, 0.9, 1.95],
    ]) {
      // Door outlines lie on the shell, turning in with it below the flat side. They were flat
      // rectangles at the barrel's full width, so each one's lower third stood up to half a
      // metre outside the lower body.
      const x = side * 2.065,
        [y0, y1, z0, z1] = [yy - h / 2, yy + h / 2, zz - w / 2, zz + w / 2],
        on = (y, z) => [side * (shellX(y, z) + 0.005), y, z],
        post = (z) => [
          y0,
          ...halfRing(z)
            .map((p) => p[1])
            .filter((y) => y > y0 + 0.02 && y < y1 - 0.02)
            .reverse(),
          y1,
        ],
        sill = Array.from({ length: 8 }, (_, k) => z1 + ((z0 - z1) * (k + 1)) / 9);
      outline(
        d,
        [
          ...post(z0).map((y) => on(y, z0)),
          ...post(z1)
            .reverse()
            .map((y) => on(y, z1)),
          ...sill.map((z) => on(y0, z)),
        ],
        0.014,
        seam,
      );
      d.rod([x + side * 0.015, yy, zz + 0.17], [x + side * 0.015, yy, zz + 0.34], 0.016, metal);
    }
    for (const zz of [8.9, 7.45, 6.05, -2.3]) {
      const x = side * 2.065,
        y = 2.46;
      d.add(new T.CircleGeometry(0.12, 20).rotateY((side * Math.PI) / 2), dark, [x, y, zz]);
      d.ring(0.128, 0.012, [x, y, zz], metal, 'x');
    }
    // Main-gear sponsons: tall, flat-sided pods from 0.9 to 2.35m (CC0 3-view front and side).
    const sp = [
      [5.6, 0.06, 1.75, 0.1],
      [5.0, 0.3, 1.66, 0.52],
      [3.9, 0.47, 1.63, 0.72],
      [0.1, 0.48, 1.63, 0.73],
      [-1.6, 0.4, 1.66, 0.62],
      [-2.6, 0.05, 1.75, 0.12],
    ].map(([zz, rx, cy, ry]) => ({
      z: zz,
      points: Array.from({ length: 16 }, (_, j) => {
        const s = Math.sin((j * Math.PI) / 8),
          c = Math.cos((j * Math.PI) / 8);
        return [
          side * 2.07 + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * rx,
          cy + Math.sign(c) * Math.pow(Math.abs(c), 0.6) * ry,
        ];
      }),
    }));
    loft(d, sp, paint);
    d.box([0.03, 0.3, 0.58], [side * 2.55, 1.68, 3.65], dark);
    for (let j = 0; j < 7; j++)
      d.rod(
        [side * 2.57, 1.56 + j * 0.035, 3.4],
        [side * 2.57, 1.56 + j * 0.035, 3.9],
        0.008,
        metal,
      );
  }
  const station = (x) => {
      const t = Math.max(0, (x - 9.6) / (20.205 - 9.6));
      return [x, 4.82 - 0.012 * x, 3.47 - 0.15 * t, -1.42 + 2.25 * t, 0.36 - (0.25 * x) / 20.205];
    },
    split = (a, b, f) => a + (b - a) * f;
  for (const side of [-1, 1]) {
    wing(
      d,
      [0, 9.6, 20.205].map((x) => {
        const [xx, y, le, te, h] = station(x);
        return [side * xx, y, le, split(le, te, 0.73), h];
      }),
      paint,
    );
    const trailing = (x) => {
      const [xx, y, le, te, h] = station(x);
      return [side * xx, y, split(le, te, 0.73), te, h * 0.28];
    };
    // The fixed trailing edge between the wing root and the flap, a finger short of the flap's
    // end rib. Nothing was built there, so sky showed between the body's shoulder and the flap.
    wing(d, [0, 1.91].map(trailing), paint);
    for (const [label, x0, x1, source, scale] of [
      ['flap', 1.92, 13, 'flapPosition', -0.62 * side],
      ['aileron', 13.06, 19.9, 'rollInput', -0.3],
    ])
      hingedWing(
        root,
        `C130J-${label}-${side}`,
        [x0, x1].map(trailing),
        paint,
        bindings,
        source,
        scale,
      );
    wing(
      d,
      [
        [side * 19.9, 4.58, 2.65, 0.77, 0.04],
        [side * 20.205, 4.577, 3.32, 0.83, 0.02],
      ],
      paint,
    );
    const surf = (x, f) => {
      const [xx, y, le, te, h] = station(x),
        q = f < 0.25 ? f / 0.25 : f < 0.75 ? 1 - (f - 0.25) * 0.96 : 0.52 * (1 - (f - 0.75) / 0.25);
      return [side * xx, y + h * q + 0.009, split(le, split(le, te, 0.73), f)];
    };
    for (const f of [0.25, 0.7]) {
      for (const [a, b] of [
        [2, 9.6],
        [9.6, 20],
      ])
        d.rod(surf(a, f), surf(b, f), 0.006, seam);
      for (let x = 2; x < 20; x += 0.26)
        d.add(new T.SphereGeometry(0.006, 5, 3), metal, surf(x, f));
    }
    for (const x of [3.1, 6.8, 9.6, 12.8, 16.8, 19.3])
      outline(d, [surf(x, 0.25), surf(x, 0.7)], 0.006, seam, false);
    ellipsoid(d, [side * 20.15, 4.63, 2.15], [0.06, 0.05, 0.12], side > 0 ? d.red : d.green, 10);
    for (const x of [14.4, 17.4, 19.5]) {
      const st = station(x);
      d.rod([side * x, st[1], st[3]], [side * x, st[1], st[3] - 0.3], 0.006, dark);
    }
    wing(
      d,
      [
        [side * 0.1, 4.77, -8.95, -13.05, 0.22],
        [side * 8.025, 4.77, -11.0, -12.15, 0.08],
      ],
      paint,
    );
    hingedWing(
      root,
      `C130J-elevator-${side}`,
      [
        [side * 0.1, 4.77, -13.05, -14.35, 0.055],
        [side * 8.025, 4.77, -12.15, -12.55, 0.025],
      ],
      paint,
      bindings,
      'pitchInput',
      side * 0.35,
    );
  }
  // The wing crosses the top of the body under one fairing, which stands a finger proud of its
  // upper skin, runs down over the shoulders into the root and fades onto the crown ahead of the
  // leading edge and behind the flaps. Rows: station, the fairing's top there, and how far it has
  // risen from the body's own skin toward that flat-topped section.
  const fairing = [
      [4.58, 4.9, 0],
      [4.35, 4.92, 0.2],
      [4.05, 4.95, 0.52],
      [3.75, 4.99, 0.82],
      [3.45, 5.04, 0.97],
      [3.1, 5.11, 1],
      [2.577, 5.185, 1],
      [1.9, 5.18, 1],
      [1.1, 5.15, 1],
      [0.3, 5.1, 1],
      [-0.5, 5.045, 1],
      [-1.2, 4.99, 0.97],
      [-1.8, 4.95, 0.82],
      [-2.4, 4.92, 0.52],
      [-3, 4.9, 0.2],
      [-3.5, 4.89, 0],
    ],
    fairingHalf = 1.9,
    shellY = (x, z) => {
      const r = halfRing(z),
        j = Math.max(
          1,
          r.findIndex((p) => p[0] >= x),
        );
      return r[j - 1][1] + ((r[j][1] - r[j - 1][1]) * (x - r[j - 1][0])) / (r[j][0] - r[j - 1][0]);
    },
    fairingY = ([z, top, rise], x) => {
      const skin = shellY(Math.abs(x), z) - 0.02,
        foot = shellY(fairingHalf, z) - 0.02,
        drop = Math.pow(1 - Math.pow(Math.abs(x) / fairingHalf, 4.5), 1 / 4.5);
      return skin + (foot + (top - foot) * drop - skin) * rise;
    },
    // Its centreline top, for what stands on it.
    fairingTop = (z) => {
      const i = fairing.findIndex(([q]) => q <= z),
        [a, b] = [fairing[i - 1], fairing[i]];
      return split(fairingY(a, 0), fairingY(b, 0), (a[0] - z) / (a[0] - b[0]));
    };
  loft(
    d,
    fairing.map((row) => ({
      z: row[0],
      points: Array.from({ length: 19 }, (_, j) => {
        const a = (Math.PI * (j - 9)) / 18,
          x = Math.sign(a) * fairingHalf * Math.pow(Math.abs(Math.sin(a)), 2 / 4.5);
        return [x, fairingY(row, x)];
      }),
    })),
    paint,
    { caps: false, skip: (_, j) => j === 18 },
  );
  const fin = [
    [0, 4.86, -2.8],
    [0, 5.85, -7.85],
    [0, 6.4, -8.39],
    [0, 11.6, -11.09],
    [0, 11.84, -11.4],
    [0, 11.84, -12.46],
    [0, 4.72, -12.46],
  ];
  const thick = (p) => (p[1] > 10 ? 0.08 : 0.16);
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * thick(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length],
      n = new T.Vector3(0, b[2] - a[2], a[1] - b[1]);
    quad(
      d,
      [-thick(a), a[1], a[2]],
      [-thick(b), b[1], b[2]],
      [thick(b), b[1], b[2]],
      [thick(a), a[1], a[2]],
      paint,
      n.toArray(),
    );
  }
  // Vertical hinge line; rudder chord tapers from 1.58m at the tail cone to 0.31m at the cap.
  const rg = group(root, 'C130J-rudder', [0, 4.72, -12.46]);
  const rd = detailKit(rg, rg.name),
    len = 7.12;
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        [side * 0.08, 0, 0],
        [side * 0.035, len, 0],
        [side * 0.035, len, -0.31],
        [side * 0.08, 0.1, -1.58],
      ],
      paint,
      [side, 0, 0],
    );
  quad(
    rd,
    [-0.08, 0.1, -1.58],
    [-0.035, len, -0.31],
    [0.035, len, -0.31],
    [0.08, 0.1, -1.58],
    paint,
    [0, 0, -1],
  );
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.44,
  });
  // Four J-model nacelles and independently driven six-blade propellers, 13ft 6in diameter.
  for (const [i, x] of [10.22, 5.15, -5.15, -10.22].entries()) {
    const id = `engine-${i + 1}`,
      cy = Math.abs(x) > 6 ? 4.085 : 3.89;
    // Narrow, deep AE2100 nacelles (front view of the CC0 3-view: 0.95m wide, 1.6m deep with the
    // intake below the spinner), staying deep under the wing before tucking up behind mid-chord.
    const nr = [
      [6.12, 0.42, cy - 0.12, 0.58],
      [5.75, 0.49, cy - 0.15, 0.78],
      [4.9, 0.5, cy - 0.14, 0.82],
      [3.3, 0.49, cy - 0.06, 0.78],
      [2.2, 0.45, cy + 0.06, 0.64],
      [1.1, 0.34, cy + 0.2, 0.42],
      [0.3, 0.16, cy + 0.28, 0.18],
    ].map(([z, rx, y, ry]) => ({
      z,
      points: Array.from({ length: 20 }, (_, j) => [
        x + Math.sin((j * Math.PI) / 10) * rx,
        y + Math.cos((j * Math.PI) / 10) * ry,
      ]),
    }));
    loft(d, nr, paint, { caps: false });
    d.add(new T.CircleGeometry(0.255, 24), dark, [x, cy - 0.5, 6.0]);
    d.ring(0.27, 0.028, [x, cy - 0.5, 6.02], metal);
    d.add(new T.CircleGeometry(0.15, 24).rotateY(Math.PI), dark, [x, cy + 0.28, 0.32]);
    d.ring(0.16, 0.022, [x, cy + 0.28, 0.3], metal);
    for (const [z, rx, y, ry] of [
      [5.6, 0.5, cy - 0.15, 0.8],
      [4.5, 0.51, cy - 0.13, 0.83],
      [3.2, 0.5, cy - 0.05, 0.79],
    ])
      outline(
        d,
        Array.from({ length: 20 }, (_, j) => [
          x + Math.sin((j * Math.PI) / 10) * rx,
          y + Math.cos((j * Math.PI) / 10) * ry,
          z,
        ]),
        0.009,
        seam,
      );
    const pg = group(root, `C130J-propeller-${i + 1}`, [x, cy, 6.2]),
      pd = detailKit(pg, pg.name);
    ellipsoid(pd, [0, 0, 0.22], [0.34, 0.34, 0.5], paint, 20);
    for (let j = 0; j < 6; j++) {
      const bg = group(pg, `C130J-blade-${i + 1}-${j}`);
      bg.rotation.z = (j * Math.PI) / 3;
      const bd = detailKit(bg, bg.name),
        shape = [
          [-0.1, 0.23, 0],
          [-0.16, 0.6, 0.02],
          [-0.2, 1.24, 0.06],
          [-0.06, 1.78, 0.09],
          [0.17, 2.055, 0.11],
          [0.32, 1.98, 0.12],
          [0.23, 1.56, 0.1],
          [0.12, 0.94, 0.06],
          [0.1, 0.26, 0],
        ];
      sheet(bd, shape, dark, [0, 0, 1]);
      sheet(
        bd,
        shape.map(([xx, yy, zz]) => [xx, yy, zz - 0.035]),
        dark,
        [0, 0, -1],
      );
      for (let k = 0; k < shape.length; k++) {
        const a = shape[k],
          b = shape[(k + 1) % shape.length];
        quad(bd, a, b, [b[0], b[1], b[2] - 0.035], [a[0], a[1], a[2] - 0.035], dark, [
          b[1] - a[1],
          a[0] - b[0],
          0,
        ]);
      }
      bd.finish();
    }
    pd.finish();
    rotors.push({ node: pg.name, axis: 'z', multiplier: 1, engine: id });
    enginePoints.push({ id, position: [x, cy, 5.6] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.56, r * 0.56, 0.022, 20).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.008),
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.012, [x + side * (w / 2 + 0.014), y, z], dark, 'x');
    }
  };
  for (const side of [-1, 1])
    for (const [ax, zz] of [
      [0, 2.403],
      [1, 0.879],
    ]) {
      const g = group(root, `C130J-main-gear-${side}-${ax}`, [side * 2.172, 0, zz]),
        dd = detailKit(g, g.name);
      wheel(dd, 0, 0.6, 0, 0.6, 0.39);
      dd.rod([0, 0.6, 0], [0, 1.75, 0], 0.067, metal);
      dd.rod([0, 1.08, 0], [side * -0.22, 1.55, 0.18], 0.045, metal);
      dd.box([0.035, 0.58, 1.21], [side * 0.23, 1.15, 0.03], paint);
      dd.finish();
      bindings.push(
        { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -1.1, offset: 1.1 },
        { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
      );
    }
  const ng = group(root, 'C130J-nose-gear', [0, 0, 11.395]),
    nd = detailKit(ng, ng.name);
  for (const side of [-1, 1]) {
    wheel(nd, side * 0.24, 0.445, 0, 0.445, 0.22);
    nd.rod([side * 0.13, 0.445, 0], [side * 0.1, 0.9, 0.08], 0.035, metal);
    nd.box([0.025, 0.18, 1.1], [side * 0.37, 0.86, -0.18], paint);
  }
  nd.rod([0, 0.7, 0], [0, 1.55, -0.18], 0.055, metal);
  nd.rod([0, 1.1, -0.12], [0, 1.3, -0.85], 0.04, metal);
  nd.finish();
  bindings.push(
    { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1, offset: 1 },
    { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
  );
  for (const side of [-1, 1])
    outline(
      d,
      [
        [side * 1.62, 1.86, -5.2],
        [side * 1.52, 2.87, -7.5],
        [side * 1.32, 3.8, -9.8],
      ],
      0.018,
      seam,
      false,
    );
  d.rod([-1.62, 1.72, -5.2], [1.62, 1.72, -5.2], 0.02, metal);
  for (const [z, y] of [
    [7.5, 4.86],
    [0.3, fairingTop(-0.1)],
    [-6.1, 4.97],
  ])
    sheet(
      d,
      [
        [-0.035, y, z + 0.35],
        [-0.035, y + 0.42, z - 0.1],
        [-0.035, y, z - 0.4],
      ],
      dark,
      [-1, 0, 0],
    );
  ellipsoid(d, [0, fairingTop(3.9) + 0.05, 3.9], [0.11, 0.08, 0.14], d.red, 10);
  ellipsoid(d, [0, 0.72, 3.9], [0.1, 0.06, 0.12], d.red, 10);
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    dark,
    metal,
    glass,
    skinX,
    skinY,
    section,
  });
  cleanGeometry(root);
  smoothNormals(root.getObjectByName('C130J-forebody-C130J-airframe'));
  return {
    root,
    frame: { ...c130Frame(), controlStations },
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
  // Everything is in the model's frame. The panel stands at z 12.92; the flight-deck floor is at
  // 2.745 and each pilot's eye at (0.55, 3.97, 12.05).
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'C130J-cabin'),
    ins = instrumentGeometry(cabin, 'C130J', { style: 'military' }),
    { bindings, derived, black } = ins,
    exclude = ['cockpit'],
    skin = deckSkin(root, exclude),
    floor = 2.745,
    eye = { y: 3.97, z: deckShift + 10.55 };
  const face = mat('C130J-panel', '#444745', { side: T.DoubleSide }),
    liner = mat('C130J-liner', '#828881'),
    ledge = mat('C130J-ledge', '#5b605a'),
    hood = mat('C130J-coaming', '#2c2b28', { roughness: 0.96 }),
    carpet = mat('C130J-carpet', '#46433b', { roughness: 0.96 }),
    green = mat('C130J-display-green', '#70e894', { emissive: '#247747', emissiveIntensity: 0.6 }),
    combiner = mat('C130J-combiner', '#a8e8c8', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.1,
    });
  root.userData.cabinLining = {
    frame: '#828881',
    ceiling: '#828881',
    wall: '#828881',
    floor: '#46433b',
  };
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel gray.
  const P = partPalette({ panel: face }),
    // Brown leather over dark shells, with tan webbing, as in the 40th Airlift Squadron photograph.
    seat = seatColours('C130J', {
      cushion: '#574a3f',
      trim: '#4a4b46',
      shell: '#45443f',
      pad: '#4d4339',
      strap: '#8b7a58',
    });
  const plate = {
      face: '#2f3331',
      line: '#7c817a',
      ink: '#e4e8dc',
      knob: '#181a1a',
      key: '#565c57',
    },
    // Lying flat they are lit by the sky alone, which turns a neutral black navy.
    flat = { face: '#37342d', line: '#85837a', ink: '#ece9de', key: '#5a574d', knob: '#1b1a18' };
  const sources = Object.fromEntries(
    ['airspeed', 'pitch', 'roll', 'yaw', 'verticalSpeed', 'gearPosition', 'flapPosition'].map(
      (k) => [
        { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
        { component: 'aircraftState', path: [k] },
      ],
    ),
  );
  for (const i of [1, 2, 3, 4])
    sources[`prop${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', Math.PI * 2] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // Panel pixels sampled from manufacturer's p22 drawing. Its CMDU bezel is 100 by 138 px of a
  // 717 px panel and the CMDU is 8 x 11 in, which makes the panel 1.456 m wide.
  const z = deckShift + 11.42,
    px = (u) => (270 - u) * 0.0032367,
    py = (v) => 3.4418 + (280 - v) * 0.0032367,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    onPanel = (name, u, v, w, h, options) =>
      controlPanel(cabin, `C130J-${name}`, {
        at: at(u, v, -0.001),
        rotation: [0, 0, 0],
        size: [w, h],
        look: plate,
        density: 0.42,
        ...options,
      });
  sheet(
    d,
    [
      [47, 360],
      [47, 206],
      [138.6, 206],
      [145, 194],
      [395, 194],
      [401.4, 206],
      [495, 206],
      [495, 360],
    ].map(([u, v]) => at(u, v)),
    face,
    [0, 0, -1],
  );
  // Four multifunction displays: each pilot's flight display, the engines and the map.
  for (const [name, u, page] of [
    ['pilot-display', 107, 'pfd'],
    ['map', 303, 'nd'],
    ['engine-display', 237, 'engine'],
    ['copilot-display', 433, 'pfd'],
  ])
    glassScreen(cabin, `C130J-${name}`, {
      at: at(u, 275, -0.003),
      size: [0.166, 0.212],
      page,
      style: 'efis',
      engine: 'turboprop',
      bezel: {
        width: [0.017, 0.016],
        depth: 0.013,
        colour: '#1a1d1c',
        keyColour: '#565c57',
        keys: { left: 7, right: 7 },
      },
    });
  // The coaming row: green radio and reference pages round a keypad.
  for (const [i, [u, title, lines]] of [
    [163, 'COMM', ['V1 124.850', 'V2 121.500', 'U1 311.000']],
    [199, 'REF', ['TOLD 1', 'VREF  118', 'VAPP  124']],
    [235, 'NAV', ['TCN 41Y', 'VOR 113.90', 'ILS 110.30']],
    [307, 'ACAWS', ['ADVISORY', 'APU ON', 'SEAT BELTS']],
    [343, 'COMM', ['V1 124.850', 'V2 121.500', 'U1 311.000']],
  ].entries())
    glassScreen(cabin, `C130J-coaming-display-${i + 1}`, {
      at: at(u, 216, -0.003),
      size: [0.086, 0.054],
      page: 'text',
      style: 'mono',
      title,
      lines,
      bezel: {
        width: [0.012, 0.012],
        depth: 0.012,
        colour: '#1a1d1c',
        keyColour: '#565c57',
        keys: { left: 4, right: 4 },
      },
    });
  onPanel('keypad', 271, 216, 0.084, 0.076, {
    screws: false,
    draw: (w, h) => {
      let art = '';
      for (const [r, line] of ['123', '456', '789', '.0C'].entries())
        for (const [c, key] of [...line].entries()) {
          const x = (c - 1) * w * 0.29,
            y = h * (-0.36 + r * 0.24);
          art += artBox(x, y, w * 0.23, h * 0.18, plate.key) + artText(key, x, y, 6);
        }
      return art;
    },
  });
  onPanel('display-select', 378, 216, 0.084, 0.076, {
    rows: ['k:BRT k:DIM', 'b:REF b:SEL b:TEST'],
  });
  // Outboard of each pilot's display: interphone and warnings.
  for (const [side, u, inner] of [
    ['L', 61, 107],
    ['R', 481, 433],
  ]) {
    onPanel(`interphone-${side}`, u, 280, 0.078, 0.42, {
      title: 'ICS',
      rows: ['k:VOL', 'k:UHF', 'k:VHF', 'k:HF', 't:MIC', { row: 'c:CALL/green', h: 0.5 }],
      density: 0.34,
    });
    onPanel(`warnings-${side}`, inner, 219, 0.19, 0.03, {
      rows: ['c:MASTER_WARNING c:MASTER_CAUTION c:ACAWS'],
      screws: false,
    });
  }
  // Standby flight instruments beside the pilot's display, the radio selectors below them.
  ins.attitude('standby-attitude', at(156, 252, -0.006), 0.04, { roll: 'roll', pitch: 'pitch' });
  ins.dial(
    'standby-speed',
    at(187, 252, -0.006),
    0.04,
    'knots',
    [
      [0, -2.4],
      [100, -1.3],
      [200, 0.2],
      [350, 2.4],
    ],
    [0, 100, 200, 300],
    'KNOTS',
    { square: false, minorStep: 20 },
  );
  ins.altimeter('standby-altitude', at(156, 284, -0.006), 0.04, 'feet');
  onPanel('standby-set', 187, 284, 0.088, 0.09, { rows: ['k:BARO k:SET', 't:PULL c:CAGE'] });
  onPanel('radio-select', 172, 317, 0.19, 0.085, {
    title: 'NAV SELECT',
    rows: [{ row: 'w:113.90 w:110.30', h: 0.8 }, 'k:PILOT t:FD t:ILS k:CPLT'],
  });
  // Three hydraulic pressures over the flap gauge.
  for (const [i, [u, source, label]] of [
    [220, 'prop1', 'BOOST'],
    [237, 'prop2', 'UTIL'],
    [254, 'prop4', 'AUX'],
  ].entries())
    ins.dial(
      `hydraulic-${i + 1}`,
      at(u, 329, -0.005),
      0.022,
      source,
      [
        [0, -2.2],
        [4, 2.2],
      ],
      [0, 2, 4],
      label,
      {
        square: false,
        minorStep: 1,
        reads: [
          [0, 0.1],
          [0.2, 3],
          [1, 3],
        ],
      },
    );
  ins.dial(
    'flap-position',
    at(237, 347, -0.005),
    0.024,
    'flapPosition',
    [
      [0, -2.2],
      [1, 2.2],
    ],
    [0, 0.5, 1],
    'FLAPS',
    { square: false, minorStep: 0.25, tickLabels: ['0', '50', '100'] },
  );
  // The gear lever is a control station; its panel, three lamps and the light switches.
  onPanel('gear-panel', 300, 341, 0.125, 0.115, { title: 'LANDING GEAR' });
  onPanel('landing-lights', 340, 341, 0.115, 0.115, {
    title: 'LANDING LIGHTS',
    rows: ['t:LEFT t:RIGHT', 't:TAXI t:WING'],
  });
  onPanel('defense', 368, 257, 0.185, 0.1, {
    title: 'DEFENSIVE SYSTEMS',
    rows: [{ row: 'c:READY/green c:MWS c:RWR c:CMDS', h: 0.6 }, 'K:MODE t:ARM g:JETT/yellow k:VOL'],
  });
  onPanel('radar', 368, 293, 0.185, 0.1, {
    title: 'RADAR',
    rows: ['k:GAIN K:MODE k:TILT', { row: 'b:WX b:MAP b:TA b:STBY', h: 0.7 }],
  });
  onPanel('copilot-lower', 425, 341, 0.24, 0.1, {
    title: 'ANTI-SKID    HYDRAULICS',
    rows: ['t:SKID t:SUCT1 t:SUCT2 t:SUCT3 t:SUCT4 g:EMER'],
  });
  const lamps = group(cabin, 'C130J-gear-down', at(310, 353, -0.008)),
    ld = detailKit(lamps, lamps.name);
  for (const x of [-0.016, 0, 0.016]) ld.box([0.01, 0.01, 0.003], [x, 0, 0], green);
  ld.finish();
  bindings.push({
    node: lamps.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });

  // ---- coaming, quarter panels and foot wells
  const wall = (zz, yy) => m.skinX(zz, yy) * 0.95,
    turn = 0.42, // how fast the ends of the panel come back toward the crew
    end = 1.42,
    back = (a) => Math.max(0, a - 0.725) * turn,
    top = (a) => (a < 0.415 ? 3.75 : a < 0.73 ? 3.703 : 3.703 - (a - 0.725) * 0.275);
  const across = [0, 0.2, 0.405, 0.425, 0.6, 0.725, 0.9, 1.1, 1.3, end];
  coaming(d, hood, {
    thick: 0.035,
    xs: [
      ...across
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...across,
    ],
    at: (x) => {
      const a = Math.abs(x),
        y = top(a),
        z0 = z + 0.05 - back(a),
        fall = (zz) => y - 0.9 * (zz - z0);
      // Forward and down until it meets the skin under the windscreen's sill.
      let fore = z0 + 0.03;
      while (fore < 13.4 && wall(fore + 0.01, fall(fore + 0.01)) > a) fore += 0.01;
      return {
        under: [y - 0.04, z - 0.002 - back(a)],
        lip: [y, z - 0.035 - back(a)],
        crest: [y + 0.008, z0],
        fore: [fall(fore) - 0.035, fore - 0.015],
      };
    },
  });
  // Under this name the console and wall fittings stand in for the generic ones of cabin-sides.mjs.
  const inside = group(cabin, 'cockpit-side-trim', [0, 0, 0]),
    lower = 3.17,
    toe = 13.2;
  quad(
    d,
    [-wall(z, lower), lower, z],
    [wall(z, lower), lower, z],
    [wall(toe, lower), lower, toe],
    [-wall(toe, lower), lower, toe],
    ledge,
    [0, -1, 0],
  );
  sheet(
    d,
    [
      [-wall(toe, floor), floor, toe],
      [wall(toe, floor), floor, toe],
      [wall(toe, lower), lower, toe],
      [-wall(toe, lower), lower, toe],
    ],
    ledge,
    [0, 0, -1],
  );
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R',
      x = side * 0.55,
      // A point on the quarter panel, `a` metres out from the centreline.
      quarter = (a, y) => [side * a, y, z - back(a)];
    for (const [from, to, material] of [
      [0.718, 1.08, face],
      [1.08, end, liner],
    ])
      surface(
        d,
        [from, to].map((a) => [quarter(a, lower), quarter(a, 3.38), quarter(a, top(a) - 0.03)]),
        material,
        () => [0, 0, -1],
      );
    const spin = Math.atan(turn);
    controlPanel(inside, `C130J-oxygen-${L}`, {
      at: [side * 0.905, 3.4, z - back(0.905) - 0.002],
      rotation: [0, side * spin, 0],
      size: [0.24, 0.3],
      title: 'OXYGEN',
      rows: ['d:PSI d:FLOW', 'g:EMER/red t:100', 't:ON k:MASK'],
      look: plate,
      density: 0.32,
    });
    grille(inside, {
      at: [side * 1.27, 3.36, z - back(1.27) - 0.002],
      rotation: [0, side * spin, 0],
      size: [0.2, 0.16],
      slats: 5,
      colour: '#5b605a',
    });

    // ---- side console, breaker panels and walls
    sideConsole(d, skin, {
      side,
      inner: 1.08,
      top: 3.27,
      floor,
      aft: 11.35,
      fore: 12.62,
      material: liner,
      edge: ledge,
      count: 5,
    });
    consolePanels(
      inside,
      `C130J-console-${L}`,
      { x: side * 1.23, y: 3.271, front: side > 0 ? 12.32 : 12.56, width: 0.22, look: flat },
      [
        [0.24, { title: 'INTERPHONE', rows: ['k:UHF k:VHF', 'k:HF k:SAT'] }],
        [0.24, { title: 'LIGHTS', rows: ['k:PANEL k:MAP', 't:FLOOD t:STORM'] }],
        [0.3, { screws: false, draw: rubberTray() }],
      ],
    );
    for (const [zz, long, far] of [
      [11.9, 0.36, 1.68],
      [11.56, 0.3, 1.78],
    ])
      stowageLid(d, inside, {
        at: [side * ((1.36 + far) / 2), 3.27, zz],
        size: [far - 1.36, long - 0.02],
        material: ledge,
      });
    // Two tall breaker panels low on the wall behind each pilot.
    for (const [i, zz] of [11.05, 10.5].entries())
      controlPanel(
        wallFrame(inside, `C130J-breakers-${L}-${i + 1}`, skin, {
          side,
          y: 3.2,
          z: zz,
          inset: 0.05,
        }),
        `C130J-breaker-panel-${L}-${i + 1}`,
        {
          rotation: [0, 0, 0],
          size: [0.42, 0.68],
          thick: 0.05,
          draw: breakerRows(10, 6),
          look: { face: '#3b3f3c', line: '#7c817a' },
          density: 0.24,
        },
      );
    sideWall(d, skin, {
      side,
      material: liner,
      rail: ledge,
      railTo: 12.5,
      kick: carpet,
      floor,
      inset: 0.035,
      from: 8.62,
      to: 13.18,
      top: 3.46,
      count: 10,
      rows: 3,
    });

    // ---- head-up display
    // A small projector in the roof beside the overhead, and a hinged arm dropping a framed
    // combiner in front of the pilot's eye, 0.33 m ahead of it. Static, deployed glass.
    const c = { y: eye.y + 0.04, z: eye.z + 0.33 },
      tilt = 0.25,
      w = 0.1,
      h = 0.08,
      corner = (dx, dy) => [x + dx, c.y + dy * Math.cos(tilt), c.z + dy * Math.sin(tilt)],
      rim = [corner(-w, -h), corner(w, -h), corner(w, h), corner(-w, h)],
      outboard = x + side * (w + 0.012);
    sheet(d, rim, combiner, [0, Math.sin(tilt), -Math.cos(tilt)]);
    // A hinged C-frame carries the glass on its top and outboard edges only.
    const [low, high, far] = side > 0 ? [rim[1], rim[2], rim[3]] : [rim[0], rim[3], rim[2]];
    outline(d, [low, high, far], 0.005, black, false);
    outline(d, [rim[0], rim[1]], 0.002, hood, false);
    outline(d, [far, side > 0 ? rim[0] : rim[1]], 0.002, hood, false);
    beveledBox(d, [0.14, 0.12, 0.34], [x, 4.375, eye.z + 0.06], hood, 0.02);
    d.box([0.05, 0.05, 0.05], [outboard, 4.3, eye.z + 0.22], hood);
    outline(
      d,
      [
        [outboard, 4.29, eye.z + 0.22],
        [outboard + side * 0.008, 4.23, eye.z + 0.37],
        [outboard + side * 0.008, 4.14, eye.z + 0.37],
        corner(side * (w + 0.012), h * 0.4),
      ],
      0.011,
      hood,
      false,
    );

    // ---- seat, yoke and pedals
    crewSeat(d, 'airline', {
      at: [x, eye.y - 0.78, eye.z - 0.25],
      floor: eye.y - 0.78 - floor,
      width: 0.5,
      palette: seat,
    });
    const yg = group(cabin, `C130J-yoke-${side}`, [x, 3.4, deckShift + 10.97]),
      yd = detailKit(yg, yg.name);
    herculesYoke(yd, P, side);
    yd.finish();
    bindings.push(
      { node: yg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.72 },
      { node: yg.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.09 },
    );
    for (const dx of [-0.16, 0.16]) {
      // Broad hanging pedals with toe brakes, their arms rising to the pedal box under the panel.
      const g = group(cabin, `C130J-pedal-${side}-${Math.sign(dx)}`, [
          x + dx,
          2.9,
          deckShift + 11.46,
        ]),
        dd = detailKit(g, g.name);
      herculesPedal(dd, P, Math.sign(dx));
      dd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.045,
      });
      d.box([0.07, 0.045, 0.26], [x + dx, 2.768, deckShift + 11.47], hood);
    }
  }
  // The augmented crew member's seat, behind the console.
  crewSeat(d, 'airline', {
    at: [0, 3.22, 10.45],
    floor: 3.22 - floor,
    width: 0.48,
    harness: false,
    armrests: 'none',
    palette: seat,
  });
  // The nose wheel's small hand wheel (about 17 cm across, Lockheed flight-station photographs) at
  // the front of the pilot's console: a rim on a hub with a spinner knob.
  const tiller = [1.23, 3.4, 12.46];
  d.ring(0.075, 0.009, tiller, black, 'y');
  d.rod([tiller[0], 3.265, tiller[2]], [tiller[0], 3.405, tiller[2]], 0.016, hood);
  d.rod([tiller[0] - 0.075, 3.4, tiller[2]], [tiller[0] + 0.075, 3.4, tiller[2]], 0.006, black);
  d.rod([tiller[0], 3.4, tiller[2] + 0.075], [tiller[0], 3.45, tiller[2] + 0.075], 0.009, black);

  // ---- centre console, laid on its back: local +Y runs forward, local -Z is up
  const ped = group(cabin, 'C130J-center-console', [0, 3.1, deckShift + 10.53]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    onConsole = (name, x, y, w, h, options) =>
      controlPanel(ped, `C130J-console-${name}`, {
        at: [x, y, 0],
        rotation: [0, 0, 0],
        size: [w, h],
        look: flat,
        density: 0.36,
        ...options,
      });
  beveledBox(td, [0.5, 1.74, 0.36], [0, 0, 0.18], face);
  // Three keyboard units: one each side of the levers and one at the back of the console.
  const route = ['KSDF', '118  62NM', 'BWG', '204  41NM', 'KBNA'];
  for (const [name, x, y] of [
    ['pilot', 0.168, 0.27],
    ['copilot', -0.168, 0.27],
    ['aft', 0, -0.68],
  ])
    keyboardDisplay(ped, `C130J-CNI-${name}`, {
      at: [x, y, -0.002],
      size: [0.15, 0.32],
      title: 'ACT ROUTE 1/2',
      lines: route,
    });
  for (const [name, x, y, w, h, rows] of [
    ['AUTOPILOT', 0.123, 0.76, 0.238, 0.19, ['t:AP t:AT k:HDG', 'b:ALT b:NAV b:APP b:VS']],
    ['FLIGHT DIRECTOR', -0.123, 0.76, 0.238, 0.19, ['t:FD t:HUD k:CRS', 'b:ALT b:NAV b:APP b:GA']],
    ['COMMUNICATIONS', 0.123, 0.545, 0.238, 0.19, ['k:VOL K:NET k:SQL', 't:SEC t:PWR t:TONE']],
    ['IFF', -0.123, 0.545, 0.238, 0.19, [{ row: 'w:1200 w:2541', h: 0.7 }, 'K:MASTER t:M4 t:ID']],
    ['TRIM', 0.123, -0.035, 0.238, 0.19, ['k:RUDDER k:AILERON', 't:NORM t:EMER']],
    ['ENGINE', -0.123, -0.035, 0.238, 0.19, ['g:1/red g:2/red g:3/red g:4/red', 't:LSGI t:ATCS']],
    ['AERIAL DELIVERY', 0.123, -0.28, 0.238, 0.27, ['g:RED/red g:GREEN', 't:RAMP t:DOOR', 'k:CDS']],
    ['ICS', 0.163, -0.68, 0.16, 0.34, ['k:UHF k:VHF', 'k:HF k:SAT', 'k:INT k:PA']],
    ['LIGHTING', -0.163, -0.68, 0.16, 0.34, ['k:PANEL', 'k:DISP k:NVG', 't:DOME t:TEST']],
  ])
    onConsole(name.replaceAll(' ', '-'), x, y, w, h, { title: name, rows });
  onConsole('prop', -0.063, -0.28, 0.115, 0.27, {
    title: 'PROP',
    rows: ['k:SYNC', 't:DE-ICE', 't:AUTO'],
  });
  for (let i = 0; i < 4; i++) {
    const x = 0.072 - i * 0.048;
    td.box([0.016, 0.31, 0.004], [x, 0.272, -0.002], black);
    const g = group(ped, `C130J-throttle-${i + 1}`, [x, 0.128, -0.006]),
      upright = group(g, `${g.name}-lever`);
    // The console is laid on its back: stand the lever upright.
    upright.rotation.x = -Math.PI / 2;
    const dd = detailKit(upright, g.name);
    herculesPowerLever(dd, P, String(i + 1), black);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.68,
      offset: -0.2,
    });
  }
  // Flap lever at the right of the quadrant: an airfoil-section handle on a flat lever, in a
  // gated slot with its settings beside it.
  onConsole('flap-gate', -0.184, -0.28, 0.116, 0.27, {
    title: 'FLAPS',
    draw: (_w, h) =>
      artBox(6, 6, 13, h * 0.8, '#0c0d0d') +
      [
        ['0', -0.36],
        ['50', 0.02],
        ['100', 0.4],
      ]
        .map(([label, v]) => artText(label, -30, v * h + 6, 8, { fill: flat.ink }))
        .join(''),
  });
  const fg = group(ped, 'C130J-flap-lever', [-0.19, -0.286, -0.006]),
    fu = group(fg, `${fg.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  const fd = detailKit(fu, fg.name);
  flapSelectorGeometry(fd, { style: 'lever', height: 0.085, palette: P });
  fd.finish();
  bindings.push({
    node: fg.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.65,
  });
  td.finish();

  // ---- overhead
  // The guide's Dzus rails, 146 mm apart, make it 0.82 x 1.09 m; it was authored a little larger.
  const overhead = group(cabin, 'C130J-overhead', [0, 4.46, deckShift + 10.46]),
    tilt = -Math.PI / 2 + 0.44;
  overhead.rotation.x = tilt;
  overhead.scale.setScalar(0.85);
  const od = detailKit(overhead, overhead.name);
  beveledBox(od, [0.93, 1.4, 0.065], [0, 0, 0], face);
  // It hangs under the roof from a skirt in the lining's colour. `s` runs aft along the panel.
  const edge = (x, s) => [x, 4.46 + s * Math.cos(tilt), deckShift + 10.46 + s * Math.sin(tilt)],
    along = [-0.585, -0.3, 0, 0.3, 0.585];
  roofSkirt(d, root, {
    material: liner,
    outline: [
      ...along.map((s) => edge(0.385, s)),
      edge(0, 0.585),
      ...[...along].reverse().map((s) => edge(-0.385, s)),
      edge(0, -0.585),
    ],
  });
  // The start panel: four fire T-handles in their striped wells over the engine start switches
  // (control stations below). The APU switch takes the first place of the second electrical row.
  for (const [name, x, y, w, h, rows, draw] of [
    [
      'FIRE EMERGENCY',
      0,
      0.42,
      0.4,
      0.27,
      [],
      () => [0, 1, 2, 3].map((i) => hazardArt(-100 + i * 67, -50, 54, 56, 11)).join(''),
    ],
    ['ELECTRICAL', 0, 0.15, 0.4, 0.25, ['t:GEN1 t:GEN2 t:GEN3 t:GEN4', 'x k:BATT k:EXT t:BUS']],
    [
      'FUEL',
      0,
      -0.13,
      0.4,
      0.29,
      [
        't:PUMP1 t:PUMP2 t:PUMP3 t:PUMP4',
        'k:XFEED t:SPR K:XSHIP t:SPR k:XFEED',
        'g:DUMP c:PRESS c:QTY g:DUMP',
      ],
    ],
    [
      'PROPELLER',
      0,
      -0.48,
      0.4,
      0.38,
      ['t:ICE1 t:ICE2 t:ICE3 t:ICE4', 'c:SYNC/green c:NTS c:FTHR c:TEST', 'g:1 g:2 g:3 g:4'],
    ],
    [
      'BLEED AIR',
      0.33,
      0.35,
      0.24,
      0.4,
      ['t:ENG1 t:ENG2 c:OVHT', 't:ENG3 t:ENG4 t:APU', 'k:ISOL k:TEMP t:WING'],
    ],
    [
      'PRESSURIZATION',
      -0.33,
      0.35,
      0.24,
      0.4,
      ['d:CABIN d:DIFF', 'k:RATE t:MAN t:AUTO', 'g:DUMP/red c:CABIN_ALT'],
    ],
    [
      'ICE PROTECTION',
      0.33,
      -0.06,
      0.24,
      0.4,
      ['t:WING t:TAIL t:ENG', 't:PITOT t:NESA t:PROP', 'K:MODE k:RATE'],
    ],
    [
      'EXTERIOR LIGHTS',
      -0.33,
      -0.06,
      0.24,
      0.4,
      ['t:NAV t:STROBE t:BCN', 't:FORM t:LEAD t:TAXI', 'k:BRT k:FLASH'],
    ],
    [
      'AIR CONDITIONING',
      0.33,
      -0.47,
      0.24,
      0.4,
      ['k:DECK k:CARGO', 't:PACK1 t:PACK2 t:RECIRC', 't:FLOOR c:OVHT'],
    ],
    [
      'INTERIOR LIGHTS',
      -0.33,
      -0.47,
      0.24,
      0.4,
      ['k:PANEL k:FLOOD k:MAP', 't:DOME t:NVIS t:TEST', 'k:CARGO t:JUMP'],
    ],
  ])
    controlPanel(overhead, `C130J-overhead-${name.replaceAll(' ', '-')}`, {
      at: [x, y, -0.0325],
      rotation: [0, 0, 0],
      size: [w - 0.008, h - 0.008],
      title: name,
      rows,
      draw,
      look: plate,
      legend: 7,
      density: 0.27,
    });
  fittings(
    overhead,
    [0, 1, 2, 3].flatMap((i) => {
      const x = 0.1 - i * 0.067;
      return [
        [lid(0.046, 0.017, 0.014).translate(x, 0.477, -0.05), '#a32a22'],
        [lid(0.01, 0.01, 0.02).translate(x, 0.477, -0.034), '#9aa09c'],
      ];
    }),
  );
  od.finish();

  // ---- floor, crown, bulkhead and the hold beyond
  deckFloor(d, skin, { y: floor, from: 8.62, to: toe, material: carpet });
  for (const [zTo, yFrom, yTo, ySteps] of [
    [11.93, 3.45, 4.33, 4],
    [12.74, 4.33, 4.8, 4],
  ])
    cockpitLiner(d, root, {
      zFrom: 8.62,
      zTo,
      yFrom,
      yTo,
      material: liner,
      zSteps: 10,
      ySteps,
      inset: 0.035,
    });
  bulkhead(d, skin, {
    z: 8.6,
    floor: 1.1,
    crown: 4.9,
    material: liner,
    facing: 1,
    openings: [rectangle(0, 2.13, 0.68, 1.9, 0)],
  });
  // The crew bunk across the rear bulkhead, over the ladder's hatch.
  beveledBox(d, [2.3, 0.13, 0.62], [0, 3.32, 8.93], seat.cushion, 0.03);
  d.box([2.36, 0.07, 0.66], [0, 3.22, 8.93], ledge);
  for (const side of [-1, 1]) d.box([0.05, 0.45, 0.6], [side * 1.12, 2.965, 8.93], ledge);
  for (let i = 0; i < 4; i++)
    d.box([0.64, 0.08, 0.28], [0, 2.5 - i * 0.35, 8.55 - i * 0.28], m.dark);
  for (const side of [-1, 1])
    d.rod([side * 0.297, 1.1, 7.43], [side * 0.297, 2.75, 8.81], 0.038, m.metal);
  d.box([2.95, 0.04, 10.75], [0, 1.1, 2.775], liner);
  d.finish();
  // Where the real controls are (Lockheed flight-station layout): the landing-gear lever on the
  // centre panel beside its down lamps, the parking-brake T-handle low on the pilot's panel, the
  // four engine start switches under the fire handles on the overhead, the APU switch beside them.
  const onOverhead = (x, y, zz) => [
    0.85 * x,
    4.46 + 0.85 * (y * Math.cos(tilt) - zz * Math.sin(tilt)),
    deckShift + 10.46 + 0.85 * (y * Math.sin(tilt) + zz * Math.cos(tilt)),
  ];
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: at(293, 340, -0.008),
      scale: 1.15,
      label: 'LDG GEAR',
      labelAt: [0, 0.048, -0.002],
    },
    {
      action: 'brake',
      style: 'tee',
      at: at(98, 343, -0.002),
      scale: 1.2,
      label: 'PARK BRAKE',
      labelAt: [0, 0.03, -0.002],
    },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'rotary',
      at: onOverhead(0.1 - i * 0.067, 0.375, -0.05),
      rotation: [tilt, 0, 0],
      label: `ENG ${i + 1}`,
      labelAt: [0, 0.03, -0.002],
      labelHeight: 0.007,
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: onOverhead(0.1026, 0.0678, -0.05),
      rotation: [tilt, 0, 0],
      label: 'APU',
      labelAt: [0, -0.022, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** The Hercules control wheel: a centre hub carrying the trim and autopilot-disconnect switches,
 * swept arms and two tall grips canted outward. Origin at the hub; the column runs down and
 * forward to the floor. */
function herculesYoke(d, P, side) {
  // Column, its collar and the floor boot (the column pivots in the boot).
  const lean = -Math.atan2(0.245, 0.59);
  d.add(bar([0, -0.64, 0.275], [0, -0.05, 0.03], 0.034, 16), P.steel);
  d.add(
    place(
      lathe(
        [
          [0, 0],
          [0.075, 0],
          [0.07, 0.03],
          [0.05, 0.05],
          [0.04, 0.09],
          [0, 0.09],
        ],
        18,
        30,
      ),
      [0, -0.655, 0.282],
      [lean, 0, 0],
    ),
    P.tread,
  );
  d.add(
    place(
      lathe(
        [
          [0.04, 0],
          [0.045, 0.02],
          [0.042, 0.05],
          [0.036, 0.06],
        ],
        16,
      ),
      [0, -0.12, 0.06],
      [lean, 0, 0],
    ),
    P.steel,
  );
  // Hub with the emblem plate.
  d.add(place(roundedBox([0.13, 0.095, 0.065], 0.02), [0, -0.012, -0.01]), P.grip);
  d.add(place(roundedBox([0.07, 0.03, 0.004], 0.004), [0, -0.01, -0.044]), P.alloy);
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.05, -0.03, -0.01],
          [s * 0.13, -0.085, -0.02],
          [s * 0.185, -0.07, -0.028],
          [s * 0.205, -0.035, -0.03],
        ],
        0.016,
        14,
      ),
      P.grip,
    );
    // Grip: a lofted horn, canted outward, swelling under the hand.
    const grip = loftUp([
      { y: 0, points: superEllipse(0, 0, 0.017, 0.02, 16, 2.2) },
      { y: 0.04, points: superEllipse(0, 0.001, 0.019, 0.022, 16, 2.2) },
      { y: 0.09, points: superEllipse(0, 0.002, 0.0195, 0.022, 16, 2.2) },
      { y: 0.125, points: superEllipse(0, 0, 0.021, 0.024, 16, 2.4) },
      { y: 0.14, points: superEllipse(0, -0.002, 0.016, 0.019, 16, 2.4) },
      { y: 0.146, points: superEllipse(0, -0.002, 0.007, 0.008, 16, 2.2) },
    ]);
    d.add(place(grip, [s * 0.21, -0.045, -0.03], [0, 0, -s * 0.16]), P.grip);
  }
  // Pitch trim switch on the outboard grip's thumb head, autopilot disconnect on the inboard one.
  const outboard = side,
    head = (s, y) => [s * (0.21 + y * Math.sin(0.16)), -0.045 + y * Math.cos(0.16), -0.032];
  d.add(place(roundedBox([0.012, 0.008, 0.012], 0.003), head(outboard, 0.146)), P.black);
  d.add(place(new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14), head(-outboard, 0.146)), P.red);
}

/** C-130J power lever: a flat lever raked forward under a broad squared light-gray knob (WC-130J
 * flight-deck photograph), its engine number
 * on the face toward the pilot. */
function herculesPowerLever(d, P, label, ink, height = 0.12, rake = 0.085) {
  const tilt = Math.atan2(rake, height),
    length = Math.hypot(height, rake);
  d.add(
    place(roundedBox([0.011, length, 0.02], 0.003, 1), [0, height / 2, rake / 2], [tilt, 0, 0]),
    P.alloy,
  );
  const knob = loftUp([
    { y: -0.014, points: superEllipse(0, 0, 0.014, 0.012, 16, 2.6) },
    { y: -0.004, points: superEllipse(0, 0, 0.026, 0.019, 16, 3) },
    { y: 0.022, points: superEllipse(0, -0.002, 0.028, 0.021, 16, 3.2) },
    { y: 0.032, points: superEllipse(0, -0.003, 0.024, 0.017, 16, 3) },
    { y: 0.036, points: superEllipse(0, -0.003, 0.013, 0.009, 16, 2.4) },
  ]);
  d.add(place(knob, [0, height, rake], [tilt, 0, 0]), P.white);
  const face = [
    0,
    height + 0.012 * Math.cos(tilt) + 0.0235 * Math.sin(tilt),
    rake + 0.012 * Math.sin(tilt) - 0.0235 * Math.cos(tilt),
  ];
  d.text(label, face, 0.011, Math.PI, ink).rotation.x = tilt;
}

/** Hercules rudder pedal: a tall plate with a ribbed rubber face, the toe-brake hinge across its
 * top and a heel ledge, hung from an arm that rises forward into the pedal box. */
function herculesPedal(d, P, side, { w = 0.105, h = 0.2, lean = 0.24 } = {}) {
  const pad = (g) => place(g, [0, 0, 0], [lean, 0, 0]);
  d.add(pad(roundedBox([w, h, 0.016], 0.012, 1)), P.steel);
  for (let j = 0; j < 4; j++)
    d.add(
      pad(place(new T.BoxGeometry(w * 0.78, 0.022, 0.004), [0, -h * 0.3 + j * h * 0.18, -0.009])),
      P.tread,
    );
  d.add(pad(bar([-w * 0.46, h * 0.42, -0.003], [w * 0.46, h * 0.42, -0.003], 0.006, 8)), P.alloy);
  d.add(
    pad(place(new T.BoxGeometry(w * 0.92, 0.012, 0.045), [0, -h / 2 - 0.004, -0.018])),
    P.steel,
  );
  d.add(
    pad(
      tube(
        [
          [side * w * 0.18, h * 0.3, 0.012],
          [side * w * 0.18, h * 0.5 + 0.035, 0.05],
          [side * w * 0.18, h * 0.5 + 0.07, 0.1],
        ],
        0.01,
        8,
      ),
    ),
    P.alloy,
  );
}
