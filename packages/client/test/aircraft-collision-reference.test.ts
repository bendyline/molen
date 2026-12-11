import type { AircraftCollisionProbe, AircraftContact, VehicleSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { Octree } from 'three/addons/math/Octree.js';
import { expect, it } from 'vitest';
import { type AircraftObstacleScene, aircraftObstacleContacts } from '../src/aircraft-collision';
import { discSphereContact, discTriangleContact } from '../src/aircraft-disc';

// aircraftObstacleContacts as it was before it stopped allocating per triangle and probe
// (3db8fff304), kept as the statement of what the engine's version must still produce.
/** Contact normals from streamed geometry and nearby parked vehicles, in absolute coordinates. */
function referenceObstacleContacts(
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
    const hit = (normal: THREE.Vector3, depth: number, at?: THREE.Vector3): void => {
      contacts.push({
        part: probe.part,
        point: (
          at ?? new THREE.Vector3().fromArray(point).addScaledVector(normal, -probe.radius)
        ).toArray(),
        normal: normal.toArray(),
        depth,
      });
    };
    const sphere = new THREE.Sphere(
      new THREE.Vector3().fromArray(point).sub(scene.origin),
      probe.disc ? Math.hypot(probe.radius, probe.disc.halfThickness) : probe.radius,
    );
    if (scene.octree.getSphereTriangles) {
      const triangles: THREE.Triangle[] = [];
      scene.octree.getSphereTriangles(sphere, triangles);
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
        if (contact) hit(contact.normal, contact.depth, contact.point.add(scene.origin));
      } else {
        // Octree.sphereIntersect accumulates corrections from both faces of a thin wall,
        // sometimes pushing a sphere through it. Keep the face approached from outside.
        const faceNormal = new THREE.Vector3(),
          nearest = new THREE.Vector3();
        const faces: Array<{ normal: THREE.Vector3; depth: number }> = [];
        for (const triangle of triangles) {
          triangle.getNormal(faceNormal);
          if (faceNormal.dot(sphere.center.clone().sub(triangle.a)) < -1e-7) continue;
          triangle.closestPointToPoint(sphere.center, nearest);
          const offset = sphere.center.clone().sub(nearest);
          const distance = offset.length();
          if (distance >= probe.radius) continue;
          const normal = distance > 1e-7 ? offset.multiplyScalar(1 / distance) : faceNormal.clone();
          const depth = probe.radius - distance;
          const same = faces.find((face) => face.normal.dot(normal) > 0.9999);
          if (same) same.depth = Math.max(same.depth, depth);
          else faces.push({ normal, depth });
        }
        // Adjacent coplanar triangles also expose their shared diagonal as an edge contact.
        // The deepest face is the actual closest surface; extra edge impulses create snags.
        faces.sort(
          (a, b) =>
            b.depth - a.depth ||
            a.normal.x - b.normal.x ||
            a.normal.y - b.normal.y ||
            a.normal.z - b.normal.z,
        );
        const nearestFace = faces[0];
        if (nearestFace) hit(nearestFace.normal, nearestFace.depth);
      }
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
            hit(
              obstacle.normal,
              depth,
              new THREE.Vector3()
                .fromArray(point)
                .addScaledVector(obstacle.normal, -(sphere.radius - obstacle.depth)),
            );
        } else hit(obstacle.normal, obstacle.depth);
      }
    }
    for (const { transform, spec } of cars) {
      if (
        Math.hypot(transform.pos[0] - point[0], transform.pos[2] - point[2]) >
        Math.max(spec.width, spec.length) + sphere.radius
      )
        continue;
      const orientation = new THREE.Quaternion().fromArray(transform.rot);
      const local = new THREE.Vector3()
        .fromArray(point)
        .sub(new THREE.Vector3().fromArray(transform.pos))
        .applyQuaternion(orientation.clone().invert());
      const bounds = new THREE.Box3(
        new THREE.Vector3(-spec.width / 2, 0, -spec.length / 2),
        new THREE.Vector3(spec.width / 2, spec.height, spec.length / 2),
      );
      if (probe.disc) {
        const localProbe: AircraftCollisionProbe = {
          ...probe,
          center: local.toArray(),
          disc: {
            ...probe.disc,
            normal: new THREE.Vector3()
              .fromArray(probe.disc.normal)
              .applyQuaternion(orientation.clone().invert())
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
        for (const [a, b, c] of [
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
        ]) {
          const va = vertices[a ?? 0],
            vb = vertices[b ?? 0],
            vc = vertices[c ?? 0];
          if (!va || !vb || !vc) continue;
          const candidate = discTriangleContact(localProbe, new THREE.Triangle(va, vb, vc));
          if (candidate && (!contact || candidate.depth > contact.depth)) contact = candidate;
        }
        if (contact)
          hit(
            contact.normal.applyQuaternion(orientation),
            contact.depth,
            contact.point
              .applyQuaternion(orientation)
              .add(new THREE.Vector3().fromArray(transform.pos)),
          );
        // Fully contained disc: no box surface crosses it, but it is still a collision.
        else if (bounds.containsPoint(local))
          hit(
            new THREE.Vector3(0, 1, 0).applyQuaternion(orientation),
            bounds.max.y - local.y + probe.disc.halfThickness,
            new THREE.Vector3().fromArray(point),
          );
        continue;
      }
      const normal = local.clone().sub(bounds.clampPoint(local, new THREE.Vector3()));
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
      hit(normal.applyQuaternion(orientation), depth);
    }
    for (const other of aircraft) {
      if (probe.disc) {
        const contact = discSphereContact(probe, new THREE.Vector3().fromArray(other), 1.2);
        if (contact) hit(contact.normal, contact.depth, contact.point);
        continue;
      }
      const normal = new THREE.Vector3().fromArray(point).sub(new THREE.Vector3().fromArray(other));
      const distance = normal.length();
      if (distance < 1.2 + probe.radius)
        hit(
          distance > 0.0001 ? normal.multiplyScalar(1 / distance) : new THREE.Vector3(0, 1, 0),
          1.2 + probe.radius - distance,
        );
    }
  }
  return contacts;
}

/** Every number the same to the bit (Object.is: -0 and 0 differ), in the same structure. */
function same(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' || typeof b === 'number') return Object.is(a, b);
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((value, i) => same(value, b[i]));
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) =>
        same((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
      )
    );
  }
  return a === b;
}

it('finds the same contacts as the reference, to the bit, for spheres and discs among walls, cars and aircraft', () => {
  let seed = 11;
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const around = (span: number): number => (random() - 0.5) * span;
  let compared = 0;
  for (let scene = 0; scene < 30; scene++) {
    // Kerbs, walls and slopes near a car-sized cluster of probes, the tree offset from zero.
    const group = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.2 + random() * 6, 0.1 + random() * 3, 0.2 + random() * 6),
        new THREE.MeshBasicMaterial(),
      );
      box.position.set(around(10), around(3), around(10));
      box.rotation.set(around(0.6), around(3), around(0.6));
      group.add(box);
    }
    group.updateMatrixWorld(true);
    const origin = new THREE.Vector3(around(200), around(20), around(200));
    const octree = new Octree().fromGraphNode(group);
    const spec = (width: number, length: number, height: number) =>
      ({ width, length, height }) as Pick<VehicleSpec, 'width' | 'height' | 'length'>;
    const cars = Array.from({ length: 4 }, () => {
      const yaw = around(6);
      return {
        transform: {
          pos: [origin.x + around(8), origin.y + around(1), origin.z + around(8)] as [
            number,
            number,
            number,
          ],
          rot: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] as [number, number, number, number],
        },
        spec: spec(1.6 + random(), 3.5 + random() * 2, 1.2 + random()),
      };
    });
    const aircraft: [number, number, number][] = Array.from({ length: 3 }, () => [
      origin.x + around(6),
      origin.y + around(3),
      origin.z + around(6),
    ]);
    const probes: AircraftCollisionProbe[] = Array.from({ length: 24 }, (_, i) => {
      const center: [number, number, number] = [
        origin.x + around(9),
        origin.y + around(3),
        origin.z + around(9),
      ];
      if (i % 6 !== 5) return { part: `p${i}`, center, radius: 0.15 + random() * 0.6 };
      const normal = new THREE.Vector3(around(1), 1, around(1)).normalize().toArray();
      return {
        part: `d${i}`,
        center,
        radius: 0.5 + random() * 2,
        disc: { normal, halfThickness: 0.03 + random() * 0.1, angularSpeed: 40 },
      };
    });
    const world: AircraftObstacleScene = { origin, octree, cars, aircraft };
    const want = referenceObstacleContacts(probes, world);
    const got = aircraftObstacleContacts(probes, world);
    expect(same(got, want), `scene ${scene}`).toBe(true);
    // The legacy tree without triangle queries takes the other path.
    const legacy: AircraftObstacleScene = {
      ...world,
      octree: { sphereIntersect: (sphere) => octree.sphereIntersect(sphere) },
    };
    expect(
      same(aircraftObstacleContacts(probes, legacy), referenceObstacleContacts(probes, legacy)),
    ).toBe(true);
    compared += want.length;
  }
  // Walls, cars and aircraft were all met.
  expect(compared).toBeGreaterThan(100);
});
