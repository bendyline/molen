/** Construction utilities for reference-authored airframes. No default vehicle shape. */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { joinedPath } from '../../../worldgen/scripts/joined-path.mjs';
import { smoothSurface } from '../surface-normals.mjs';
import { detailKit } from '../vehicle-detail.mjs';

export { detailKit, T };
export const mat = (name, color, options = {}) =>
  new T.MeshStandardMaterial({
    name,
    color,
    metalness: 0.12,
    roughness: 0.58,
    flatShading: true,
    ...options,
  });
export function group(parent, name, position = [0, 0, 0]) {
  const result = new T.Group();
  result.name = name;
  result.position.fromArray(position);
  parent.add(result);
  return result;
}
/** Triangulate a planar contour and true apertures. Explicit normal controls winding. */
export function sheet(d, contour, material, normal, holes = []) {
  const n = new T.Vector3(...normal).normalize();
  // The requested normal is a winding hint, not necessarily the surface plane
  // (duct walls often supply a forward hint). Project on the actual contour.
  const plane = new T.Vector3();
  for (let i = 0; i < contour.length; i++)
    plane.add(
      new T.Vector3(...contour[i]).cross(new T.Vector3(...contour[(i + 1) % contour.length])),
    );
  if (plane.lengthSq() < 1e-20) return;
  plane.normalize();
  const u = new T.Vector3(...contour[1]).sub(new T.Vector3(...contour[0])).normalize();
  const v = plane.cross(u).normalize();
  const project = (point) => {
    const p = new T.Vector3(...point);
    return new T.Vector2(p.dot(u), p.dot(v));
  };
  const all = [contour, ...holes].flat();
  const indices = T.ShapeUtils.triangulateShape(
    contour.map(project),
    holes.map((h) => h.map(project)),
  ).flat();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(all.flat(), 3));
  for (let i = 0; i < indices.length; i += 3) {
    const a = new T.Vector3(...all[indices[i]]),
      b = new T.Vector3(...all[indices[i + 1]]),
      c = new T.Vector3(...all[indices[i + 2]]);
    if (b.sub(a).cross(c.sub(a)).dot(n) < 0)
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
  }
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return d.add(geometry, material);
}
export function quad(d, a, b, c, e, material, normal) {
  // Loft panels may be warped. Triangulate their ordered boundary directly:
  // flattening against an approximate normal can collapse an entire side wall.
  const points = [a, b, c, e].map((p) => new T.Vector3(...p));
  const indices = [0, 1, 2, 0, 2, 3];
  const area = new T.Vector3();
  for (let i = 0; i < 6; i += 3)
    area.add(
      points[indices[i + 1]]
        .clone()
        .sub(points[indices[i]])
        .cross(points[indices[i + 2]].clone().sub(points[indices[i]])),
    );
  if (area.dot(new T.Vector3(...normal)) < 0)
    for (let i = 0; i < 6; i += 3)
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e].flat(), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return d.add(geometry, material);
}
/** A closed cabin deck trimmed to the authored fuselage cross sections.
 * A rectangular floor can otherwise cut through a rounded belly or tapered aft cabin.
 * Sections and floor coordinates must use the same (unposed) airframe datum.
 */
export function fittedFloor(d, sections, material, { y, front, back, width, thickness = 0.035 }) {
  const rings = [...sections].sort((a, b) => a.z - b.z);
  const low = Math.max(back, rings[0].z),
    high = Math.min(front, rings.at(-1).z);
  const bottom = y - thickness;
  const bounds = (z) => {
    let i = rings.findIndex((r) => r.z >= z);
    i = Math.max(1, i);
    const a = rings[i - 1],
      b = rings[i],
      t = (z - a.z) / (b.z - a.z);
    const points = a.points.map((p, j) => p.map((v, k) => v + (b.points[j][k] - v) * t));
    let left = -width / 2,
      right = width / 2;
    for (const h of [bottom, y]) {
      const xs = [];
      for (let j = 0; j < points.length; j++) {
        const p = points[j],
          q = points[(j + 1) % points.length];
        if ((p[1] <= h && q[1] > h) || (q[1] <= h && p[1] > h))
          xs.push(p[0] + ((h - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
      }
      if (xs.length < 2) return [0, 0];
      left = Math.max(left, Math.min(...xs) + 0.025);
      right = Math.min(right, Math.max(...xs) - 0.025);
    }
    return left < right ? [left, right] : [0, 0];
  };
  const cuts = [low, high, ...rings.filter((r) => r.z > low && r.z < high).map((r) => r.z)];
  for (let z = low; z < high; z += 0.08) cuts.push(z);
  cuts.sort((a, b) => a - b);
  const zs = cuts.filter((z, i) => !i || z - cuts[i - 1] > 1e-7);
  let open = false,
    last;
  const cap = (z, x, normal) =>
    quad(d, [x[0], bottom, z], [x[1], bottom, z], [x[1], y, z], [x[0], y, z], material, normal);
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i],
      b = zs[i + 1],
      xa = bounds(a),
      xb = bounds(b);
    if (xa[0] === xa[1] || xb[0] === xb[1]) {
      if (open) cap(a, last, [0, 0, 1]);
      open = false;
      continue;
    }
    if (!open) cap(a, xa, [0, 0, -1]);
    quad(d, [xa[0], y, a], [xb[0], y, b], [xb[1], y, b], [xa[1], y, a], material, [0, 1, 0]);
    quad(
      d,
      [xa[0], bottom, a],
      [xb[0], bottom, b],
      [xb[1], bottom, b],
      [xa[1], bottom, a],
      material,
      [0, -1, 0],
    );
    for (const side of [0, 1])
      quad(
        d,
        [xa[side], bottom, a],
        [xb[side], bottom, b],
        [xb[side], y, b],
        [xa[side], y, a],
        material,
        [side ? 1 : -1, 0, 0],
      );
    open = true;
    last = xb;
  }
  if (open) cap(high, last, [0, 0, 1]);
}
/**
 * Each section supplies its measured contour, clockwise as seen from +Z. Sampled curves
 * (12+ points) shade continuously; sparse polygonal profiles retain their planes. Authors
 * can override `smooth` for either case. Caps remain separate hard surfaces.
 */
export function loft(
  d,
  sections,
  material,
  { caps = true, skip = () => false, smooth = sections[0].points.length >= 12 } = {},
) {
  const count = sections[0].points.length;
  const parts = [];
  const target = smooth
    ? {
        add: (geometry) => {
          parts.push(geometry);
        },
      }
    : d;
  const p = (i, j) => [...sections[i].points[(j + count) % count], sections[i].z];
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < count; j++) {
      if (skip(i, j)) continue;
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        e = p(i, j + 1);
      const normal = new T.Vector3(...b)
        .sub(new T.Vector3(...a))
        .cross(new T.Vector3(...e).sub(new T.Vector3(...a)));
      // A nose/pole section can collapse to one point; its surviving triangle
      // still closes the next ring and must not be dropped.
      if (normal.lengthSq() < 1e-14)
        normal
          .copy(new T.Vector3(...b).sub(new T.Vector3(...a)))
          .cross(new T.Vector3(...c).sub(new T.Vector3(...a)));
      // Ring order can be authored either way; orient by the section centroid.
      const center = sections[i].points.reduce(
        (sum, q) => [sum[0] + q[0] / count, sum[1] + q[1] / count],
        [0, 0],
      );
      const nextCenter = sections[i + 1].points.reduce(
        (sum, q) => [sum[0] + q[0] / count, sum[1] + q[1] / count],
        [0, 0],
      );
      const outward = new T.Vector3(
        (a[0] + b[0] + c[0] + e[0]) / 4 - (center[0] + nextCenter[0]) / 2,
        (a[1] + b[1] + c[1] + e[1]) / 4 - (center[1] + nextCenter[1]) / 2,
        0,
      );
      if (normal.dot(outward) < 0) normal.negate();
      if (normal.lengthSq() > 1e-14) quad(target, a, b, c, e, material, normal.toArray());
    }
  if (parts.length) {
    const merged = mergeGeometries(parts);
    d.add(smoothSurface(merged), material);
    merged.dispose();
    for (const geometry of parts) geometry.dispose();
  }
  if (caps) {
    sheet(
      d,
      sections[0].points.map((q) => [...q, sections[0].z]),
      material,
      [0, 0, Math.sign(sections[0].z - sections[1].z)],
    );
    sheet(
      d,
      sections.at(-1).points.map((q) => [...q, sections.at(-1).z]),
      material,
      [0, 0, Math.sign(sections.at(-1).z - sections.at(-2).z)],
    );
  }
}
export function outline(d, points, radius, material, closed = true) {
  const { positions, indices } = joinedPath(points, radius, 6, closed);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return d.add(geometry, material);
}
export function glazing(d, points, glass, frame, radius = 0.018, normal = [0, 0, 1]) {
  sheet(d, points, glass, normal);
  outline(d, points, radius, frame);
}
export function ellipsoid(d, at, scale, material, segments = 20) {
  return d.add(new T.SphereGeometry(1, segments, 12).scale(...scale), material, at);
}
/** Beveled upholstery or housings, retaining a deliberately polygonal edge. */
export function beveledBox(d, size, at, material, bevel = 0.02) {
  const [w, h, depth] = size,
    b = Math.min(bevel, w / 4, h / 4, depth / 3);
  const shape = new T.Shape();
  shape.moveTo(-w / 2 + b, -h / 2 + b);
  shape.lineTo(w / 2 - b, -h / 2 + b);
  shape.lineTo(w / 2 - b, h / 2 - b);
  shape.lineTo(-w / 2 + b, h / 2 - b);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * b,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geometry.translate(0, 0, -depth / 2 + b);
  return d.add(geometry, material, at);
}
/** A tapered lifting surface from explicit leading/trailing-edge stations. */
export function wing(d, stations, material, thickness = 0.06) {
  const sections = stations.map(([x, y, front, back, half]) => {
    const h = half ?? (front - back) * thickness;
    return [
      [x, y, front],
      [x, y + h, front - (front - back) * 0.25],
      [x, y + h * 0.52, back + (front - back) * 0.25],
      [x, y, back],
      [x, y - h * 0.36, back + (front - back) * 0.25],
      [x, y - h * 0.65, front - (front - back) * 0.25],
    ];
  });
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < 6; j++) {
      const a = sections[i][j],
        b = sections[i + 1][j],
        c = sections[i + 1][(j + 1) % 6],
        e = sections[i][(j + 1) % 6];
      const n = new T.Vector3(...b)
        .sub(new T.Vector3(...a))
        .cross(new T.Vector3(...e).sub(new T.Vector3(...a)));
      if (j < 3 ? n.y < 0 : n.y > 0) n.negate();
      quad(d, a, b, c, e, material, n.toArray());
    }
  for (const i of [0, sections.length - 1])
    sheet(d, sections[i], material, [
      i === 0
        ? -Math.sign(stations.at(-1)[0] - stations[0][0])
        : Math.sign(stations.at(-1)[0] - stations[0][0]),
      0,
      0,
    ]);
}
/**
 * NACA 65(2)-415, the PA-28's section: upper and lower ordinates as fractions of chord at chord
 * fractions `u` from the leading edge (65-015 thickness on the a = 1 mean line for cl 0.4).
 */
export const NACA_65_415 = Object.freeze({
  u: [0, 0.005, 0.0125, 0.025, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  upper: [
    0, 0.0122, 0.0195, 0.0274, 0.0398, 0.0572, 0.0794, 0.0923, 0.0981, 0.0968, 0.0878, 0.0726,
    0.053, 0.0306, 0,
  ],
  lower: [
    0, -0.0102, -0.0152, -0.02, -0.0271, -0.0365, -0.0476, -0.0534, -0.0552, -0.0527, -0.0449,
    -0.0338, -0.0212, -0.0099, 0,
  ],
});
/**
 * One airfoil shared by a wing's fixed structure and the flaps and ailerons behind it, so the
 * skin runs on across each hinge. (`wing()` closes every part to a knife edge, which pinches the
 * skin to nothing on both sides of a hinge and reads as a groove.) A station is
 * `{ x, y, front, back, upper = 1, lower = 1 }`: the chord line at height y from the leading edge
 * (`front`) to the trailing edge of the whole section (`back`, control surface included), with
 * the ordinates drawn toward the camber line by `upper` and `lower` where a tip closes. Rings
 * are 3D point loops for `skin()`; every station of one skin must use the same cut.
 */
export function airfoil(table = NACA_65_415) {
  const lerp = (values, u) => {
    let i = 1;
    while (i < table.u.length - 1 && table.u[i] < u) i++;
    const t = (u - table.u[i - 1]) / (table.u[i] - table.u[i - 1]);
    return values[i - 1] + (values[i] - values[i - 1]) * t;
  };
  const inside = (a, b) => table.u.filter((u) => u > a + 1e-6 && u < b - 1e-6);
  /** Skin point at chord fraction u, on the upper (side > 0) or lower surface. */
  const point = (s, u, side) => {
    const up = lerp(table.upper, u),
      low = lerp(table.lower, u),
      camber = (up + low) / 2,
      ordinate =
        side > 0
          ? camber + (up - camber) * (s.upper ?? 1)
          : camber + (low - camber) * (s.lower ?? 1);
    return [s.x, s.y + ordinate * Math.abs(s.front - s.back), s.front + (s.back - s.front) * u];
  };
  /** Centre and radius of a control surface's rounded nose at chord fraction u (its hinge). */
  const hinge = (s, u) => {
    const top = point(s, u, 1),
      bottom = point(s, u, -1);
    return {
      at: [s.x, (top[1] + bottom[1]) / 2, top[2]],
      radius: (top[1] - bottom[1]) / 2,
    };
  };
  return {
    point,
    hinge,
    /** Fixed structure from the leading edge to chord fraction `to`, short of 1 ending in a flat
     * rear spar face for a control surface's nose to sit against. */
    structure(s, to = 1) {
      const mid = inside(0, to);
      return [
        point(s, 0, 1),
        ...mid.map((u) => point(s, u, 1)),
        ...(to < 1 ? [point(s, to, 1), point(s, to, -1)] : [point(s, 1, 1)]),
        ...[...mid].reverse().map((u) => point(s, u, -1)),
      ];
    },
    /** What lies behind chord fraction `from`: a moving surface's nose is rounded about its hinge
     * so it stays inside the structure's spar as it deflects; fixed trailing edge stays flat. */
    trailing(s, from, nose = true) {
      const mid = inside(from, 1),
        { at, radius } = hinge(s, from),
        ahead = Math.sign(s.front - s.back);
      return [
        point(s, from, 1),
        ...(nose
          ? [60, 30, 0, -30, -60].map((degrees) => {
              const a = (degrees * Math.PI) / 180;
              return [s.x, at[1] + radius * Math.sin(a), at[2] + ahead * radius * Math.cos(a)];
            })
          : []),
        point(s, from, -1),
        ...mid.map((u) => point(s, u, -1)),
        point(s, 1, 1),
        ...[...mid].reverse().map((u) => point(s, u, 1)),
      ];
    },
  };
}
/**
 * Loft rings of 3D points (equal length, in order along the span) into one surface, shaded
 * smooth within `crease` degrees. Each panel faces out of its ring (by the ring's Newell normal),
 * so a ring may collapse to a line (a closed tip) or leave its plane (a root fitted to a
 * fuselage). Caps are flat and hard-edged.
 */
export function skin(d, rings, material, { caps = [true, true], crease = 60 } = {}) {
  const V = (p) => new T.Vector3(...p),
    count = rings[0].length,
    parts = [],
    target = { add: (geometry) => parts.push(geometry) };
  const normals = rings.map((ring) =>
    ring.reduce((n, p, j) => n.add(V(p).cross(V(ring[(j + 1) % count]))), new T.Vector3()),
  );
  for (let i = 0; i < rings.length - 1; i++) {
    const k = normals[i].lengthSq() >= normals[i + 1].lengthSq() ? i : i + 1;
    for (let j = 0; j < count; j++) {
      const next = (j + 1) % count;
      let edge = V(rings[k][next]).sub(V(rings[k][j]));
      if (edge.lengthSq() < 1e-14)
        edge = V(rings[2 * i + 1 - k][next]).sub(V(rings[2 * i + 1 - k][j]));
      quad(
        target,
        rings[i][j],
        rings[i + 1][j],
        rings[i + 1][next],
        rings[i][next],
        material,
        edge.cross(normals[k]).toArray(),
      );
    }
  }
  const merged = mergeGeometries(parts);
  d.add(smoothSurface(merged, crease), material);
  merged.dispose();
  for (const geometry of parts) geometry.dispose();
  const centroid = (ring) =>
    ring.reduce((c, p) => c.add(V(p)), new T.Vector3()).multiplyScalar(1 / count);
  if (caps[0]) sheet(d, rings[0], material, centroid(rings[0]).sub(centroid(rings[1])).toArray());
  if (caps[1])
    sheet(
      d,
      rings.at(-1),
      material,
      centroid(rings.at(-1))
        .sub(centroid(rings.at(-2)))
        .toArray(),
    );
}
export function cleanGeometry(root) {
  root.traverse((object) => {
    if (!object.isMesh) return;
    const g = object.geometry,
      p = g.getAttribute('position'),
      index = g.index,
      kept = [];
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3();
    for (let i = 0; i < (index?.count ?? p.count); i += 3) {
      const ids = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
      a.fromBufferAttribute(p, ids[0]);
      b.fromBufferAttribute(p, ids[1]);
      c.fromBufferAttribute(p, ids[2]);
      if (b.sub(a).cross(c.sub(a)).lengthSq() > 1e-18) kept.push(...ids);
    }
    g.setIndex(kept);
    // Removing degenerate faces does not invalidate authored normals. Recomputing after
    // material batching destroys the smooth normals on disconnected triangle vertices.
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const normals = g.getAttribute('normal');
    for (let i = 0; i < normals.count; i++)
      if (a.fromBufferAttribute(normals, i).lengthSq() < 1e-10) normals.setXYZ(i, 0, 1, 0);
  });
  root.updateMatrixWorld(true);
}
