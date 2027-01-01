/** One continuous skin over a body's rings, shared by the F-14D, F-15C and F/A-18C; and over open
 * strips that share their edges, for bodies that divide into trunks (the Rafale C). */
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
  shadeTogether(d, triangles, crease);
}
/**
 * Skin over several open strips, smoothed as one surface. A strip is `{ rows, material, flip }`:
 * rows of 3D points, each row as long as the one before it, facing out of the side from which the
 * rows run to the left and the points down (`flip` turns it round, for a mirrored strip).
 * `material` is one material, or (row, point) => material, null where the strip is open. Strips
 * that share an edge must share its points.
 */
export function stripSkin(d, strips, { crease = 40 } = {}) {
  const triangles = [];
  for (const { rows, material, flip = false } of strips) {
    const paintAt = typeof material === 'function' ? material : () => material;
    for (let i = 0; i < rows.length - 1; i++)
      for (let j = 0; j < rows[i].length - 1; j++) {
        const paint = paintAt(i, j);
        if (!paint) continue;
        const [a, b, c, e] = [rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]].map(
          (p) => new T.Vector3(...p),
        );
        // The shorter diagonal, so both sides of a symmetric body bend the same way.
        const split =
          a.distanceToSquared(c) <= b.distanceToSquared(e) + 1e-9
            ? [
                [a, e, c],
                [a, c, b],
              ]
            : [
                [a, e, b],
                [e, c, b],
              ];
        for (const points of split) {
          const normal = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
          if (normal.lengthSq() < 1e-14) continue;
          triangles.push({ points: flip ? points.reverse() : points, paint });
        }
      }
  }
  shadeTogether(d, triangles, crease);
}
/** Add triangles to the kit with one set of smooth normals, split only by material. */
function shadeTogether(d, triangles, crease) {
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
