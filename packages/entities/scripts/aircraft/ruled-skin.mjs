/** One continuous skin over a body's rings, shared by the F-14D, F-15C and F/A-18C. */
import { smoothSurface } from '../surface-normals.mjs';
import { T } from './mesh-kit.mjs';

/**
 * Skin between closed rings of 3D points (equal length, nose to tail). Unlike `loft`, each point
 * carries its own z, so a ring can follow a raked intake lip; unlike `skin`, panels can be left out
 * and can differ in paint. All the panels are smoothed together, so curvature runs on across them
 * and across a change of paint such as the radome seam, while a corner sharper than `crease`
 * degrees stays hard. Panels added one by one each keep a single normal and read as planks.
 * `material` is one material, or (ring, point) => material, null where the skin is open.
 */
export function ruledSkin(d, rings, material, { crease = 40 } = {}) {
  const V = (p) => new T.Vector3(...p),
    count = rings[0].length,
    paintAt = typeof material === 'function' ? material : () => material,
    centers = rings.map((ring) =>
      ring.reduce((sum, p) => sum.add(V(p)), new T.Vector3()).multiplyScalar(1 / count),
    ),
    triangles = [];
  let outward = 0;
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const paint = paintAt(i, j);
      if (!paint) continue;
      const next = (j + 1) % count,
        [a, b, c, e] = [rings[i][j], rings[i + 1][j], rings[i + 1][next], rings[i][next]].map(V);
      // A warped panel bends along its shorter diagonal, which is the same one on both sides of
      // the aircraft.
      const split =
        a.distanceToSquared(c) <= b.distanceToSquared(e) + 1e-9
          ? [
              [a, b, c],
              [a, c, e],
            ]
          : [
              [a, b, e],
              [b, c, e],
            ];
      const away = a.clone().add(b).add(c).add(e).multiplyScalar(0.25);
      away
        .sub(
          centers[i]
            .clone()
            .add(centers[i + 1])
            .multiplyScalar(0.5),
        )
        .setZ(0);
      for (const points of split) {
        const normal = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
        // Rings may close to a point or share a stretch of lip; those panels have no area.
        if (normal.lengthSq() < 1e-14) continue;
        outward += normal.dot(away);
        triangles.push({ points, paint });
      }
    }
  // Every panel turns the same way round its ring, so one decision faces the whole skin outward.
  // Deciding panel by panel would leave opposed neighbours, whose normals cannot be shared.
  if (outward < 0) for (const { points } of triangles) points.reverse();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      triangles.flatMap(({ points }) => points.flatMap((p) => p.toArray())),
      3,
    ),
  );
  const smooth = smoothSurface(geometry, crease);
  geometry.dispose();
  for (const paint of new Set(triangles.map((triangle) => triangle.paint))) {
    const part = new T.BufferGeometry();
    for (const name of ['position', 'normal']) {
      const { array } = smooth.getAttribute(name);
      part.setAttribute(
        name,
        new T.Float32BufferAttribute(
          triangles.flatMap((triangle, i) =>
            triangle.paint === paint ? Array.from(array.subarray(i * 9, i * 9 + 9)) : [],
          ),
          3,
        ),
      );
    }
    d.add(part, paint);
  }
  smooth.dispose();
}
