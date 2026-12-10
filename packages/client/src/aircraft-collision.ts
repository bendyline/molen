import type { AircraftCollisionProbe, AircraftContact, VehicleSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { discSphereContact, discTriangleContact } from './aircraft-disc';

export interface AircraftObstacleScene {
  /** Collision tree origin and query, e.g. WalkCollision. */
  origin: THREE.Vector3;
  octree: {
    sphereIntersect(sphere: THREE.Sphere): false | { normal: THREE.Vector3; depth: number };
    getSphereTriangles?(sphere: THREE.Sphere, triangles: THREE.Triangle[]): unknown;
  };
  /**
   * Triangles of the tree the airframe passes through: ground drawn over the ground its wheels
   * stand on (`WalkCollision.isDrape`), which the host's ground contacts already stand for. Land
   * cover is drawn 0.18 m above the terrain's heights: a propeller 0.29 m over the runway grazed
   * the drawn grass of the field beside it whenever the nose dipped. Needs `getSphereTriangles`.
   */
  passThrough?(triangle: THREE.Triangle): boolean;
  cars: ReadonlyArray<{
    transform: { pos: [number, number, number]; rot: [number, number, number, number] };
    spec: Pick<VehicleSpec, 'width' | 'height' | 'length'>;
  }>;
  /** Other aircraft body centers. The host excludes the queried aircraft. */
  aircraft: ReadonlyArray<[number, number, number]>;
}

// Scratch for the queries below: physics asks for every probe of every vehicle each tick, and the
// garbage of a fresh sphere, list and vector per probe and per triangle ran to 14 MiB a second
// for one car on a city street. Nothing here is kept between calls or handed out.
const querySphere = new THREE.Sphere();
const queryTriangles: THREE.Triangle[] = [];
const queryFaces: Array<{ normal: THREE.Vector3; depth: number }> = [];
const faceNormal = new THREE.Vector3();
const nearestPoint = new THREE.Vector3();
const toCenter = new THREE.Vector3();
const offset = new THREE.Vector3();
const contactPoint = new THREE.Vector3();
const carPosition = new THREE.Vector3();
const carOrientation = new THREE.Quaternion();
const carInverse = new THREE.Quaternion();
const carLocal = new THREE.Vector3();
const carBounds = new THREE.Box3();
const carClamp = new THREE.Vector3();
const carNormal = new THREE.Vector3();
const otherCenter = new THREE.Vector3();
const away = new THREE.Vector3();

/** A contact for `probe`: at `at`, or where the probe's surface meets the `normal`. */
function addContact(
  contacts: AircraftContact[],
  probe: AircraftCollisionProbe,
  normal: THREE.Vector3,
  depth: number,
  at?: THREE.Vector3,
): void {
  contacts.push({
    part: probe.part,
    point: (
      at ?? contactPoint.fromArray(probe.center).addScaledVector(normal, -probe.radius)
    ).toArray(),
    normal: normal.toArray(),
    depth,
  });
}

/** Deepest first; ties by normal, so the order never depends on the tree's. */
function deepestFace(
  a: { normal: THREE.Vector3; depth: number },
  b: { normal: THREE.Vector3; depth: number },
): number {
  return (
    b.depth - a.depth ||
    a.normal.x - b.normal.x ||
    a.normal.y - b.normal.y ||
    a.normal.z - b.normal.z
  );
}

/** Contact normals from streamed geometry and nearby parked vehicles, in absolute coordinates. */
export function aircraftObstacleContacts(
  probes: readonly AircraftCollisionProbe[],
  scene: AircraftObstacleScene,
): AircraftContact[] {
  const contacts: AircraftContact[] = [];
  if (probes.length === 0) return contacts;
  // A car has many panel probes. Cull parked bodies once for the whole query instead
  // of repeating a town-sized scan for every sphere on every physics substep.
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity;
  for (const probe of probes) {
    const radius = probe.disc ? Math.hypot(probe.radius, probe.disc.halfThickness) : probe.radius;
    minX = Math.min(minX, probe.center[0] - radius);
    maxX = Math.max(maxX, probe.center[0] + radius);
    minZ = Math.min(minZ, probe.center[2] - radius);
    maxZ = Math.max(maxZ, probe.center[2] + radius);
  }
  const near = (point: readonly number[], reach: number): boolean =>
    (point[0] ?? 0) >= minX - reach &&
    (point[0] ?? 0) <= maxX + reach &&
    (point[2] ?? 0) >= minZ - reach &&
    (point[2] ?? 0) <= maxZ + reach;
  const cars = scene.cars.filter(({ transform, spec }) =>
    near(transform.pos, Math.max(spec.width, spec.length)),
  );
  const aircraft = scene.aircraft.filter((point) => near(point, 1.2));
  for (const probe of probes) {
    const point = probe.center;
    const sphere = querySphere;
    sphere.center.fromArray(point).sub(scene.origin);
    sphere.radius = probe.disc ? Math.hypot(probe.radius, probe.disc.halfThickness) : probe.radius;
    if (scene.octree.getSphereTriangles) {
      const triangles = queryTriangles;
      triangles.length = 0;
      scene.octree.getSphereTriangles(sphere, triangles);
      // Drop pass-through triangles in place: the scratch list stays allocation-free.
      const passThrough = scene.passThrough;
      if (passThrough) {
        let kept = 0;
        for (let i = 0; i < triangles.length; i++) {
          const triangle = triangles[i] as THREE.Triangle;
          if (!passThrough(triangle)) triangles[kept++] = triangle;
        }
        triangles.length = kept;
      }
      if (probe.disc) {
        const localProbe = { ...probe, center: sphere.center.toArray() };
        const hits = triangles
          .flatMap((triangle) => {
            const contact = discTriangleContact(localProbe, triangle);
            return contact ? [contact] : [];
          })
          .sort(
            (a, b) =>
              b.depth - a.depth ||
              a.normal.x - b.normal.x ||
              a.normal.y - b.normal.y ||
              a.normal.z - b.normal.z ||
              a.point.x - b.point.x ||
              a.point.y - b.point.y ||
              a.point.z - b.point.z,
          );
        const contact = hits[0];
        if (contact)
          addContact(
            contacts,
            probe,
            contact.normal,
            contact.depth,
            contact.point.add(scene.origin),
          );
      } else {
        // Octree.sphereIntersect accumulates corrections from both faces of a thin wall,
        // sometimes pushing a sphere through it. Keep the face approached from outside.
        const faces = queryFaces;
        faces.length = 0;
        for (let i = 0; i < triangles.length; i++) {
          const triangle = triangles[i] as THREE.Triangle;
          triangle.getNormal(faceNormal);
          if (faceNormal.dot(toCenter.copy(sphere.center).sub(triangle.a)) < -1e-7) continue;
          triangle.closestPointToPoint(sphere.center, nearestPoint);
          offset.copy(sphere.center).sub(nearestPoint);
          const distance = offset.length();
          if (distance >= probe.radius) continue;
          const normal =
            distance > 1e-7 ? offset.multiplyScalar(1 / distance) : offset.copy(faceNormal);
          const depth = probe.radius - distance;
          let same: { normal: THREE.Vector3; depth: number } | undefined;
          for (let j = 0; j < faces.length && same === undefined; j++) {
            const face = faces[j] as { normal: THREE.Vector3; depth: number };
            if (face.normal.dot(normal) > 0.9999) same = face;
          }
          if (same) same.depth = Math.max(same.depth, depth);
          else faces.push({ normal: normal.clone(), depth });
        }
        // Adjacent coplanar triangles also expose their shared diagonal as an edge contact.
        // The deepest face is the actual closest surface; extra edge impulses create snags.
        faces.sort(deepestFace);
        const nearestFace = faces[0];
        if (nearestFace) addContact(contacts, probe, nearestFace.normal, nearestFace.depth);
        faces.length = 0;
      }
      triangles.length = 0;
    } else {
      const obstacle = scene.octree.sphereIntersect(sphere);
      if (obstacle) {
        // Legacy query supplies only a contact plane. Respect disc thickness instead of
        // treating the broad-phase sphere as a solid rotor-sized ball.
        if (probe.disc) {
          const axial = Math.abs(
            obstacle.normal.dot(new THREE.Vector3().fromArray(probe.disc.normal)),
          );
          const support =
            axial * probe.disc.halfThickness +
            Math.sqrt(Math.max(0, 1 - axial ** 2)) * probe.radius;
          const depth = obstacle.depth - sphere.radius + support;
          if (depth >= 0)
            addContact(
              contacts,
              probe,
              obstacle.normal,
              depth,
              new THREE.Vector3()
                .fromArray(point)
                .addScaledVector(obstacle.normal, -(sphere.radius - obstacle.depth)),
            );
        } else addContact(contacts, probe, obstacle.normal, obstacle.depth);
      }
    }
    for (const { transform, spec } of cars) {
      if (
        Math.hypot(transform.pos[0] - point[0], transform.pos[2] - point[2]) >
        Math.max(spec.width, spec.length) + sphere.radius
      )
        continue;
      const orientation = carOrientation.fromArray(transform.rot);
      const inverse = carInverse.copy(orientation).invert();
      const local = carLocal
        .fromArray(point)
        .sub(carPosition.fromArray(transform.pos))
        .applyQuaternion(inverse);
      const bounds = carBounds;
      bounds.min.set(-spec.width / 2, 0, -spec.length / 2);
      bounds.max.set(spec.width / 2, spec.height, spec.length / 2);
      if (probe.disc) {
        const localProbe: AircraftCollisionProbe = {
          ...probe,
          center: local.toArray(),
          disc: {
            ...probe.disc,
            normal: new THREE.Vector3()
              .fromArray(probe.disc.normal)
              .applyQuaternion(inverse)
              .toArray(),
          },
        };
        const vertices = Array.from(
          { length: 8 },
          (_, i) =>
            new THREE.Vector3(
              i & 1 ? bounds.max.x : bounds.min.x,
              i & 2 ? bounds.max.y : bounds.min.y,
              i & 4 ? bounds.max.z : bounds.min.z,
            ),
        );
        let contact: ReturnType<typeof discTriangleContact>;
        for (const [a, b, c] of BOX_TRIANGLES) {
          const va = vertices[a],
            vb = vertices[b],
            vc = vertices[c];
          if (!va || !vb || !vc) continue;
          const candidate = discTriangleContact(localProbe, new THREE.Triangle(va, vb, vc));
          if (candidate && (!contact || candidate.depth > contact.depth)) contact = candidate;
        }
        if (contact)
          addContact(
            contacts,
            probe,
            contact.normal.applyQuaternion(orientation),
            contact.depth,
            contact.point
              .applyQuaternion(orientation)
              .add(new THREE.Vector3().fromArray(transform.pos)),
          );
        // Fully contained disc: no box surface crosses it, but it is still a collision.
        else if (bounds.containsPoint(local))
          addContact(
            contacts,
            probe,
            new THREE.Vector3(0, 1, 0).applyQuaternion(orientation),
            bounds.max.y - local.y + probe.disc.halfThickness,
            new THREE.Vector3().fromArray(point),
          );
        continue;
      }
      const normal = carNormal.copy(local).sub(bounds.clampPoint(local, carClamp));
      const distance = normal.length();
      if (distance >= probe.radius) continue;
      let depth = probe.radius - distance;
      if (distance > 0.0001) normal.multiplyScalar(1 / distance);
      else {
        const faces = (['x', 'y', 'z'] as const)
          .flatMap((axis) => [
            { axis, sign: -1, distance: local[axis] - bounds.min[axis] },
            { axis, sign: 1, distance: bounds.max[axis] - local[axis] },
          ])
          .sort((a, b) => a.distance - b.distance);
        const face = faces[0];
        if (!face) continue;
        normal.set(0, 0, 0);
        normal[face.axis] = face.sign;
        depth += face.distance;
      }
      addContact(contacts, probe, normal.applyQuaternion(orientation), depth);
    }
    for (const other of aircraft) {
      if (probe.disc) {
        const contact = discSphereContact(probe, new THREE.Vector3().fromArray(other), 1.2);
        if (contact) addContact(contacts, probe, contact.normal, contact.depth, contact.point);
        continue;
      }
      const normal = away.fromArray(point).sub(otherCenter.fromArray(other));
      const distance = normal.length();
      if (distance < 1.2 + probe.radius)
        addContact(
          contacts,
          probe,
          distance > 0.0001 ? normal.multiplyScalar(1 / distance) : normal.set(0, 1, 0),
          1.2 + probe.radius - distance,
        );
    }
  }
  return contacts;
}

/** A box's twelve triangles, by corner (bit 0 x, bit 1 y, bit 2 z), wound outward. */
const BOX_TRIANGLES: readonly (readonly [number, number, number])[] = [
  [0, 2, 3],
  [0, 3, 1],
  [4, 5, 7],
  [4, 7, 6],
  [0, 4, 6],
  [0, 6, 2],
  [1, 3, 7],
  [1, 7, 5],
  [0, 1, 5],
  [0, 5, 4],
  [2, 6, 7],
  [2, 7, 3],
];
