/** Lining fitted to a lofted fuselage, shared by the utility aircraft (Caravan, Beaver, Twin
 * Otter, Porter). Their skins are rings of [x, y] points at stations z, so the trim inside can
 * be laid on the same rings. Model frame: +Y up, +Z forward, +X the pilot's left.
 */
import { surface } from './ga-interior.mjs';
import { quad, sheet, T } from './mesh-kit.mjs';

/** The lofted skin's section at station z (linear between the authored rings, nose first). */
export function ringAt(rings, z) {
  let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
  if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
  const a = rings[i].points,
    b = rings[i + 1].points,
    u = Math.min(1, Math.max(0, (z - rings[i].z) / (rings[i + 1].z - rings[i].z)));
  return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
}
/** Skin half width at station z and height y; cabin trim is kept inside it. */
export function skinHalfWidth(rings, z, y) {
  const q = ringAt(rings, z);
  let x = 0;
  for (let j = 0; j < q.length; j++) {
    const [ax, ay] = q[j],
      [bx, by] = q[(j + 1) % q.length];
    if ((ay - y) * (by - y) <= 0 && ay !== by)
      x = Math.max(x, Math.abs(ax + ((bx - ax) * (y - ay)) / (by - ay)));
  }
  return x;
}
/** Skin roof height at station z and lateral offset x. */
export function skinRoof(rings, z, x) {
  const q = ringAt(rings, z);
  let y = -Infinity;
  for (let j = 0; j < q.length; j++) {
    const [ax, ay] = q[j],
      [bx, by] = q[(j + 1) % q.length];
    if ((ax - x) * (bx - x) <= 0 && ax !== bx)
      y = Math.max(y, ay + ((by - ay) * (x - ax)) / (bx - ax));
  }
  return y;
}

/** A closed outline of [a, b] points with its corners rounded by `radius`; a point may carry its
 * own radius as a third number (0 keeps the corner). */
export function rounded(points, radius, n = 3) {
  return points.flatMap(([a, b, own], i) => {
    const r = own ?? radius;
    if (!r) return [[a, b]];
    const toward = ([p, q]) => {
        const l = Math.hypot(p - a, q - b);
        return [((p - a) / l) * r, ((q - b) / l) * r];
      },
      from = toward(points.at(i - 1)),
      to = toward(points[(i + 1) % points.length]);
    return Array.from({ length: n + 1 }, (_, j) => {
      const t = j / n,
        p = (1 - t) * (1 - t),
        q = t * t;
      return [a + from[0] * p + to[0] * q, b + from[1] * p + to[1] * q];
    });
  });
}

/**
 * Seams in a lining: thin strips where `planes` ([normal, distance]) cut the triangles of
 * `mesh`, a hair proud on the side of `toward`. They are cut from the triangles as drawn, so a
 * seam runs straight over a warped panel or round a window without sinking into it, and the
 * same plane carries on over the next panel.
 */
export function seams(d, mesh, material, planes, { width = 0.004, proud = 0.0014, toward }) {
  const { position } = mesh.geometry.attributes,
    { index } = mesh.geometry,
    to = new T.Vector3(...toward),
    faces = Array.from({ length: (index?.count ?? position.count) / 3 }, (_, i) => {
      const [a, b, c] = [0, 1, 2].map((k) =>
          new T.Vector3().fromBufferAttribute(position, index ? index.getX(i * 3 + k) : i * 3 + k),
        ),
        normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      return { points: [a, b, c], normal: normal.dot(to) < 0 ? normal.negate() : normal };
    });
  for (const [axis, distance] of planes) {
    const across = new T.Vector3(...axis),
      runs = [];
    for (const { points, normal } of faces) {
      const off = points.map((q) => q.dot(across) - distance),
        ends = [0, 1, 2].flatMap((k) => {
          const n = (k + 1) % 3;
          return off[k] < 0 === off[n] < 0
            ? []
            : [points[k].clone().lerp(points[n], off[k] / (off[k] - off[n]))];
        });
      if (ends.length === 2 && ends[0].distanceTo(ends[1]) > 1e-5) runs.push({ ends, normal });
    }
    // Pieces that carry straight on in one plane are drawn as a single strip.
    for (let i = 0; i < runs.length; i++)
      for (let j = i + 1; j < runs.length; j++) {
        const [a, b] = [runs[i], runs[j]];
        if (a.normal.dot(b.normal) < 0.99999) continue;
        const m = a.ends.findIndex((q) => b.ends.some((r) => q.distanceTo(r) < 1e-5));
        if (m < 0) continue;
        const n = b.ends.findIndex((r) => r.distanceTo(a.ends[m]) < 1e-5);
        a.ends = [a.ends[1 - m], b.ends[1 - n]];
        runs.splice(j, 1);
        j = i;
      }
    for (const { ends, normal } of runs) {
      const [from, till] = ends.map((q) => q.clone().addScaledVector(normal, proud)),
        side = till
          .clone()
          .sub(from)
          .cross(normal)
          .normalize()
          .multiplyScalar(width / 2),
        corner = (q, k) => q.clone().addScaledVector(side, k).toArray();
      quad(
        d,
        corner(from, 1),
        corner(till, 1),
        corner(till, -1),
        corner(from, -1),
        material,
        normal.toArray(),
      );
    }
  }
}

/** Diamond stitching over a lining `mesh`: seams at 45 degrees to the cabin's length, `pitch`
 * apart along it. `across` is the model axis the pattern is square to (1 on a wall, 0 on the
 * ceiling), so every panel of one wall shares one pattern. */
export function quilting(d, mesh, material, { pitch = 0.13, across, ...options }) {
  const { position } = mesh.geometry.attributes,
    planes = [];
  for (const slope of [1, -1]) {
    const axis = [0, 0, 1];
    axis[across] = slope;
    let low = Infinity,
      high = -Infinity;
    for (let i = 0; i < position.count; i++) {
      const at = position.getZ(i) + slope * position.getComponent(i, across);
      low = Math.min(low, at);
      high = Math.max(high, at);
    }
    for (let k = Math.ceil(low / pitch); k * pitch < high; k++) planes.push([axis, k * pitch]);
  }
  seams(d, mesh, material, planes, options);
}

/**
 * A plate raised `out` from an instrument panel facing -Z at `z`: a flat face with a rounded
 * edge, over a dark joint line. `points` are its corners [x, y], rounded by `radius`.
 */
export function raisedPlate(d, points, z, { out = 0.008, radius = 0.018, material, joint }) {
  const loop = rounded(points, radius),
    centre = [0, 1].map((k) => loop.reduce((s, p) => s + p[k], 0) / loop.length),
    grown = (by, dz) =>
      loop.map(([x, y]) => {
        const dx = x - centre[0],
          dy = y - centre[1],
          l = Math.hypot(dx, dy);
        return [x + (dx / l) * by, y + (dy / l) * by, z - dz];
      });
  sheet(d, grown(0, out), material, [0, 0, -1]);
  surface(d, [grown(0, out), grown(0.0035, out - 0.002), grown(0.005, 0)], material, {
    toward: (x, y) => [x - centre[0], y - centre[1], 0],
    closed: true,
  });
  if (joint) sheet(d, grown(0.0075, 0.0006), joint, [0, 0, -1]);
  return z - out;
}
