import type { VehicleData, VehiclePlacement, VehicleSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createParkedVehicleBatch,
  createParkedVehicleInstances,
  createVehicleVisual,
  isParkedVehicleHidden,
  setParkedVehicleHidden,
  threeWheelerProxyGeometry,
  twoWheelerProxyGeometry,
  vehicleCameraPose,
  vehicleProxyGeometry,
  wheelTravelSignals,
} from '../src/vehicles';

const SPEC: VehicleSpec = {
  label: 'Test car',
  width: 1.82,
  length: 4.65,
  height: 1.45,
  centerOfMass: [0, 0.54, 0],
  wheelbase: 2.75,
  wheelTrack: 1.53,
  wheelRadius: 0.31,
  mass: 1450,
  engineForce: 6200,
  maxSpeed: 42,
  reverseSpeed: 8,
  brakeDeceleration: 9.5,
  maxSteer: 0.56,
  grip: 8,
  driverEye: [0.4, 1.14, 0.25],
  steeringRate: 1.8,
  steeringFadeSpeed: 18,
  rollingResistance: 0.15,
  aerodynamicResistance: 0.0025,
  terrainAlignRate: 1.8,
  supportTolerance: 0.08,
  maxStepHeight: 0.4,
  maxSlope: 0.61,
};
const DATA: VehicleData = {
  kind: 'test.vehicle',
  color: '#566d82',
  spec: SPEC,
  visual: {
    wheelNodes: ['rear-right', 'rear-left', 'front-right', 'front-left'],
    frontWheelNodes: ['front-right', 'front-left'],
    steeringWheelNode: 'steering-wheel',
    paintMaterial: 'body-paint',
  },
};

function model(): THREE.Group {
  const root = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  paint.name = 'body-paint';
  root.add(new THREE.Mesh(new THREE.BoxGeometry(SPEC.width, SPEC.height, SPEC.length), paint));
  for (const [name, x, z] of [
    ['rear-right', -SPEC.wheelTrack / 2, -SPEC.wheelbase / 2],
    ['rear-left', SPEC.wheelTrack / 2, -SPEC.wheelbase / 2],
    ['front-right', -SPEC.wheelTrack / 2, SPEC.wheelbase / 2],
    ['front-left', SPEC.wheelTrack / 2, SPEC.wheelbase / 2],
  ] as const) {
    const pivot = new THREE.Group();
    pivot.name = name;
    pivot.position.set(x, SPEC.wheelRadius, z);
    pivot.add(new THREE.Mesh(new THREE.CylinderGeometry(SPEC.wheelRadius, SPEC.wheelRadius, 0.2)));
    root.add(pivot);
  }
  const steering = new THREE.Group();
  steering.name = 'steering-wheel';
  root.add(steering);
  return root;
}

describe('vehicle visuals', () => {
  it('keeps a lightweight, grounded silhouette with painted roof and sloping glazing', () => {
    for (const spec of [SPEC, { ...SPEC, height: 2.1, width: 2, length: 5.2 }]) {
      const geometry = vehicleProxyGeometry(spec);
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const color = geometry.getAttribute('color');
      expect(position.count / 3).toBeLessThanOrEqual(160);
      expect(geometry.groups).toHaveLength(0);
      expect(geometry.boundingBox?.min.y).toBeCloseTo(0);
      expect(geometry.boundingBox?.max.y).toBeCloseTo(spec.height);
      let paintedRoof = 0;
      let slopedGlass = 0;
      const glass = new THREE.Color('#4d6178');
      for (let i = 0; i < position.count; i++) {
        expect(Number.isFinite(position.getX(i) + position.getY(i) + position.getZ(i))).toBe(true);
        expect(new THREE.Vector3().fromBufferAttribute(normal, i).length()).toBeCloseTo(1);
        if (position.getY(i) > spec.height * 0.99 && normal.getY(i) > 0.9) {
          expect(color.getX(i)).toBe(1);
          expect(color.getY(i)).toBe(1);
          expect(color.getZ(i)).toBe(1);
          paintedRoof++;
        }
        if (
          Math.abs(color.getX(i) - glass.r) < 1e-6 &&
          Math.abs(normal.getZ(i)) > 0.1 &&
          normal.getY(i) > 0.1
        )
          slopedGlass++;
      }
      expect(paintedRoof).toBeGreaterThan(0);
      expect(slopedGlass).toBeGreaterThan(0);
    }
  });

  it('draws parked two-wheelers and auto-rickshaws as their own light silhouettes', () => {
    const scooter: VehicleSpec = {
      ...SPEC,
      width: 0.7,
      length: 1.85,
      height: 1.2,
      wheelbase: 1.39,
      wheelTrack: 0,
      wheelRadius: 0.23,
      bodyStyle: 'scooter',
      cycle: {
        maxLean: 0.6,
        riderLean: 0.2,
        handlebarPivot: [0, 1, 0.36],
        grips: [
          [0.3, 1, 0.22],
          [-0.3, 1, 0.22],
        ],
        footrests: [
          [0.13, 0.34, 0.1],
          [-0.13, 0.34, 0.1],
        ],
      },
    };
    const auto: VehicleSpec = {
      ...SPEC,
      width: 1.3,
      length: 2.63,
      height: 1.76,
      wheelbase: 2,
      wheelTrack: 1.15,
      wheelRadius: 0.205,
      bodyStyle: 'auto-rickshaw',
    };
    for (const [spec, geometry, triangles] of [
      [scooter, twoWheelerProxyGeometry(scooter), 110],
      [auto, threeWheelerProxyGeometry(auto), 170],
    ] as const) {
      const position = geometry.getAttribute('position');
      expect(position.count / 3).toBeLessThanOrEqual(triangles);
      expect(geometry.boundingBox?.min.y).toBeCloseTo(0);
      expect(geometry.boundingBox?.max.y).toBeLessThanOrEqual(spec.height + 0.01);
      expect(geometry.boundingBox?.max.x).toBeLessThanOrEqual(spec.width / 2 + 0.06);
      expect(geometry.userData.bodyVertices).toBeGreaterThan(0);
      expect(geometry.userData.bodyVertices).toBeLessThan(position.count);
      const batch = createParkedVehicleBatch([
        { id: 'parked', kind: 'test', color: '#22aa44', spec, position: [0, 0, 0], yaw: 0 },
      ]);
      const mesh = batch.children[0] as THREE.Mesh;
      expect(mesh.geometry.getAttribute('position').count).toBe(position.count);
      const colors = mesh.geometry.getAttribute('color');
      expect(new THREE.Color().fromBufferAttribute(colors, 0).getHexString()).toBe('22aa44');
    }
    expect(twoWheelerProxyGeometry({ ...scooter })).toBe(twoWheelerProxyGeometry(scooter));
  });

  it('caches all wheel dimensions independently and paints the roof with the parked body', () => {
    const geometry = vehicleProxyGeometry(SPEC);
    expect(vehicleProxyGeometry({ ...SPEC })).toBe(geometry);
    expect(vehicleProxyGeometry({ ...SPEC, wheelRadius: 0.4 })).not.toBe(geometry);
    expect(vehicleProxyGeometry({ ...SPEC, wheelTrack: 1.7 })).not.toBe(geometry);
    const batch = createParkedVehicleBatch([
      { id: 'car', kind: DATA.kind, color: '#aa2222', spec: SPEC, position: [0, 0, 0], yaw: 0 },
    ]);
    const mesh = batch.children[0] as THREE.Mesh;
    // It casts wherever it stands, a street's group that casts nothing included.
    expect([mesh.castShadow, mesh.userData.shadowCaster]).toEqual([true, true]);
    const position = mesh.geometry.getAttribute('position');
    const colors = mesh.geometry.getAttribute('color');
    const templateColors = geometry.getAttribute('color');
    let roof = 0;
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) > SPEC.height * 0.99) {
        expect(new THREE.Color().fromBufferAttribute(colors, i).getHexString()).toBe('aa2222');
        roof++;
      }
      if (templateColors.getX(i) !== 1) {
        expect(colors.getX(i)).toBe(templateColors.getX(i));
        expect(colors.getY(i)).toBe(templateColors.getY(i));
        expect(colors.getZ(i)).toBe(templateColors.getZ(i));
      }
    }
    expect(roof).toBeGreaterThan(0);
    mesh.geometry.dispose();
  });

  it('takes up the body lean as suspension travel so the wheels stay on the road', () => {
    const visual = createVehicleVisual(model(), DATA);
    const bodyRoll = 0.05,
      bodyPitch = -0.03;
    // The simulation leans the whole model about its ground origin (vehicleRotation is YXZ).
    const car = new THREE.Group();
    car.add(visual.object);
    car.quaternion.setFromEuler(new THREE.Euler(bodyPitch, 0, bodyRoll, 'YXZ'));
    const heights = () => {
      car.updateMatrixWorld(true);
      return DATA.visual.wheelNodes.map(
        (name) => visual.object.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()).y,
      );
    };
    visual.update(0, 0);
    // Without the lean signals the wheels lean with the body: the left ones lift, the right sink.
    expect(Math.max(...(heights() as number[])) - SPEC.wheelRadius).toBeGreaterThan(0.03);
    visual.update(0, 0, { bodyRoll, bodyPitch });
    for (const y of heights()) expect(y).toBeCloseTo(SPEC.wheelRadius, 9);
    // Back to level, the wheels return to their authored places.
    car.quaternion.identity();
    visual.update(0, 0, { bodyRoll: 0, bodyPitch: 0 });
    for (const y of heights()) expect(y).toBeCloseTo(SPEC.wheelRadius, 12);
    visual.dispose();
  });

  it('draws each wheel at its own strut travel where the host reports it', () => {
    const visual = createVehicleVisual(model(), DATA);
    const height = (name: string): number => {
      visual.object.updateMatrixWorld(true);
      const wheel = visual.object.getObjectByName(name);
      if (!wheel) throw new Error(`No ${name}`);
      return wheel.getWorldPosition(new THREE.Vector3()).y - SPEC.wheelRadius;
    };
    // Front left over a bump, front right at rest, rear left in a pothole, rear right hanging.
    const travel = [0.06, 0, -0.04, -0.09];
    expect(wheelTravelSignals(travel)).toEqual({
      'wheelTravel.0': 0.06,
      'wheelTravel.1': 0,
      'wheelTravel.2': -0.04,
      'wheelTravel.3': -0.09,
    });
    // The lean signals no longer place the wheels: the travel is the whole answer.
    visual.update(0, 0, { bodyRoll: 0.05, bodyPitch: -0.03, ...wheelTravelSignals(travel) });
    expect(height('front-left')).toBeCloseTo(0.06, 9);
    expect(height('front-right')).toBeCloseTo(0, 9);
    expect(height('rear-left')).toBeCloseTo(-0.04, 9);
    expect(height('rear-right')).toBeCloseTo(-0.09, 9);
    // A reading no strut could give does not throw a wheel off the car.
    visual.update(0, 0, wheelTravelSignals([5, 0, 0, -5]));
    expect(height('front-left')).toBeLessThan(SPEC.wheelRadius);
    expect(height('rear-right')).toBeGreaterThan(-SPEC.wheelRadius);
    // A state without travel (a boat, a cycle) passes nothing, and the wheels are as authored.
    expect(wheelTravelSignals(undefined)).toEqual({});
    expect(wheelTravelSignals([0, 0, 0])).toEqual({});
    visual.update(0, 0);
    for (const name of DATA.visual.wheelNodes) expect(height(name)).toBeCloseTo(0, 12);
    visual.dispose();
  });

  it('gives a wheel that stands between the corners the travel of the struts beside it', () => {
    // Three axles: the middle one rides halfway between the front and rear struts on its side.
    const source = model();
    for (const [name, x] of [
      ['middle-right', -SPEC.wheelTrack / 2],
      ['middle-left', SPEC.wheelTrack / 2],
    ] as const) {
      const pivot = new THREE.Group();
      pivot.name = name;
      pivot.position.set(x, SPEC.wheelRadius, 0);
      pivot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2)));
      source.add(pivot);
    }
    const visual = createVehicleVisual(source, {
      ...DATA,
      visual: {
        ...DATA.visual,
        wheelNodes: [...DATA.visual.wheelNodes, 'middle-right', 'middle-left'],
      },
    });
    visual.update(0, 0, wheelTravelSignals([0.08, 0.02, 0.04, -0.02]));
    visual.object.updateMatrixWorld(true);
    const lift = (name: string): number =>
      (visual.object.getObjectByName(name)?.position.y ?? 0) - SPEC.wheelRadius;
    expect(lift('middle-left')).toBeCloseTo(0.06, 9);
    expect(lift('middle-right')).toBeCloseTo(0, 9);
    visual.dispose();
  });

  it('poses exterior animation bindings from the same signals as the interior', () => {
    const source = model();
    const door = new THREE.Group();
    door.name = 'door-left';
    source.add(door);
    const visual = createVehicleVisual(source, {
      ...DATA,
      visual: {
        ...DATA.visual,
        animation: {
          bindings: [
            {
              node: 'door-left',
              source: 'doorOpen',
              property: 'rotation',
              axis: 'y',
              keys: [
                [0, 0],
                [1, 1.1],
              ],
              ease: 'smooth',
            },
          ],
        },
      },
    });
    expect(visual.animation?.missingNodes).toEqual([]);
    visual.update(0, 0, { doorOpen: 1 });
    expect(door.rotation.y).toBeCloseTo(1.1);
    visual.dispose();
  });

  it('stops casting into a sun shadow map too coarse for its cabin, seen from its seat', () => {
    const visual = createVehicleVisual(model(), DATA);
    const meshes: THREE.Mesh[] = [];
    visual.object.traverse((object) => {
      if (object instanceof THREE.Mesh) meshes.push(object);
    });
    const body = meshes[0] as THREE.Mesh;
    const casting = (): boolean[] => meshes.map((mesh) => mesh.castShadow);
    // A driving view's map (0.14 m texels on High) takes the whole vehicle out.
    visual.updateShadows(0.14);
    expect(casting().every((cast) => !cast)).toBe(true);
    // A part cloned meanwhile (a damage section, debris) comes back with the rest.
    const section = body.clone();
    body.parent?.add(section);
    meshes.push(section);
    // Between the limits it stays out, then casts again once texels are fine enough.
    visual.updateShadows(0.026);
    expect(casting().every((cast) => !cast)).toBe(true);
    visual.updateShadows(0.025);
    expect(casting().every((cast) => cast)).toBe(true);
    expect(section.userData.seatShadowOut).toBeUndefined();
    visual.updateShadows(0.026);
    expect(casting().every((cast) => cast)).toBe(true);
    // A part that never cast stays out; any other view (`undefined`) casts.
    body.castShadow = false;
    visual.updateShadows(0.28);
    visual.updateShadows(undefined);
    expect(body.castShadow).toBe(false);
    expect(section.castShadow).toBe(true);
    visual.dispose();
  });

  it('binds external paint and named wheel nodes', () => {
    const visual = createVehicleVisual(model(), DATA);
    visual.update(0.4, 1.2);
    for (const name of DATA.visual.frontWheelNodes) {
      expect(visual.object.getObjectByName(name)?.rotation.y).toBe(-0.4);
    }
    expect(visual.object.getObjectByName('rear-right')?.rotation.y).toBe(0);
    expect(visual.object.getObjectByName('steering-wheel')?.rotation.z).toBe(1);
    visual.dispose();
  });

  it('keeps single materials single so meshes without groups still draw, and paints only when colored', () => {
    const source = model();
    const singles = new Map<string, THREE.Material>();
    source.traverse((object) => {
      if (object instanceof THREE.Mesh && !Array.isArray(object.material))
        singles.set(object.uuid, object.material);
    });
    expect(singles.size).toBeGreaterThan(0);
    const visual = createVehicleVisual(source, DATA);
    visual.object.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || !singles.has(object.uuid)) return;
      expect(Array.isArray(object.material)).toBe(false);
      // A clone, never the shared original.
      expect(object.material).not.toBe(singles.get(object.uuid));
    });
    visual.dispose();

    const paintOf = (root: THREE.Object3D): THREE.MeshStandardMaterial => {
      let found: THREE.MeshStandardMaterial | undefined;
      root.traverse((object) => {
        if (
          object instanceof THREE.Mesh &&
          (object.material as THREE.Material).name === 'body-paint'
        )
          found = object.material as THREE.MeshStandardMaterial;
      });
      return found as THREE.MeshStandardMaterial;
    };
    const painted = createVehicleVisual(model(), DATA);
    expect(`#${paintOf(painted.object).color.getHexString()}`).toBe(
      new THREE.Color(DATA.color).getHexString().replace(/^/, '#'),
    );
    painted.dispose();
    // Without a color the authored paint (white here) stays.
    const { color: _color, ...uncolored } = DATA;
    const plain = createVehicleVisual(model(), uncolored as VehicleData);
    expect(paintOf(plain.object).color.getHexString()).toBe('ffffff');
    plain.dispose();
  });

  it('merges a tile into one mesh with stable IDs, tile-local coordinates and per-car hiding', () => {
    const placements: VehiclePlacement[] = [0, 1, 2].map((i) => ({
      id: `car${i}`,
      kind: DATA.kind,
      color: i === 1 ? '#aa2222' : DATA.color,
      spec: SPEC,
      position: [1000 + i * 3, 10, 2000],
      yaw: 0,
    }));
    const batch = createParkedVehicleBatch(placements, [1000, 2000]);
    expect(batch.children).toHaveLength(1);
    const mesh = batch.children[0] as THREE.Mesh;
    expect((mesh as THREE.InstancedMesh).isInstancedMesh).toBeUndefined();
    expect(mesh.userData.vehicleIds).toEqual(['car0', 'car1', 'car2']);
    const ranges = mesh.userData.vehicleRanges as Uint32Array;
    const position = mesh.geometry.getAttribute('position');
    const center = (index: number): number[] => {
      const box = new THREE.Box3();
      const start = ranges[index * 2] as number;
      for (let i = start; i < start + (ranges[index * 2 + 1] as number); i++)
        box.expandByPoint(new THREE.Vector3().fromBufferAttribute(position, i));
      const c = box.getCenter(new THREE.Vector3());
      return [c.x, c.z].map((value) => Math.round(value * 1000) / 1000);
    };
    expect(center(2)).toEqual([6, 0]);
    // Bounds gathered while baking match three's own.
    const exact = new THREE.Box3().setFromBufferAttribute(position as THREE.BufferAttribute);
    expect(mesh.geometry.boundingBox?.equals(exact)).toBe(true);
    expect(mesh.geometry.boundingSphere?.distanceToPoint(exact.max)).toBeLessThan(1e-5);
    const color = mesh.geometry.getAttribute('color');
    expect(new THREE.Color().fromBufferAttribute(color, ranges[2] as number).getHexString()).toBe(
      'aa2222',
    );

    const version = position.version;
    expect(setParkedVehicleHidden(mesh, 1, true)).toBe(true);
    expect(setParkedVehicleHidden(mesh, 1, true)).toBe(false);
    expect(isParkedVehicleHidden(mesh, 1)).toBe(true);
    expect(position.version).toBeGreaterThan(version);
    expect(
      new THREE.Vector3().fromBufferAttribute(position, ranges[2] as number).toArray(),
    ).toEqual([0, 0, 0]);
    expect(center(2)).toEqual([6, 0]);
    expect(setParkedVehicleHidden(mesh, 1, false)).toBe(true);
    expect(isParkedVehicleHidden(mesh, 1)).toBe(false);
    expect(center(1)).toEqual([3, 0]);
    expect(setParkedVehicleHidden(mesh, 9, true)).toBe(false);
    mesh.geometry.dispose();
  });
});

describe('instanced parked vehicles', () => {
  const car = (id: string, x: number, length = SPEC.length): VehiclePlacement => ({
    id,
    kind: 'car',
    color: '#914c40',
    spec: { ...SPEC, length },
    position: [x, 3, 20],
    yaw: 0,
  });
  it('draws one mesh per body size, owning ids the way a merged batch does', () => {
    const group = createParkedVehicleInstances(
      [car('a', 10), car('b', 14), car('c', 18, 5.2)],
      [10, 20],
    );
    const meshes = group.children as THREE.InstancedMesh[];
    expect(meshes).toHaveLength(2);
    expect(meshes[0]?.userData.vehicleIds).toEqual(['a', 'b']);
    expect(meshes[1]?.userData.vehicleIds).toEqual(['c']);
    expect(meshes[0]?.count).toBe(2);
    const matrix = new THREE.Matrix4();
    meshes[0]?.getMatrixAt(1, matrix);
    // Local to the origin, with the height as given: a car on a deck, not at the ground.
    expect(new THREE.Vector3().setFromMatrixPosition(matrix).toArray()).toEqual([4, 3, 0]);
  });
  it('hides an instance to a point and restores it', () => {
    const [mesh] = createParkedVehicleInstances([car('a', 10), car('b', 14)]).children as [
      THREE.InstancedMesh,
    ];
    const before = new THREE.Matrix4();
    mesh.getMatrixAt(1, before);
    const version = mesh.instanceMatrix.version;
    expect(setParkedVehicleHidden(mesh, 1, true)).toBe(true);
    expect(setParkedVehicleHidden(mesh, 1, true)).toBe(false);
    expect(isParkedVehicleHidden(mesh, 1)).toBe(true);
    expect(mesh.instanceMatrix.version).toBeGreaterThan(version);
    const hidden = new THREE.Matrix4();
    mesh.getMatrixAt(1, hidden);
    expect(hidden.elements.every((value) => value === 0)).toBe(true);
    expect(setParkedVehicleHidden(mesh, 1, false)).toBe(true);
    const restored = new THREE.Matrix4();
    mesh.getMatrixAt(1, restored);
    expect(restored.equals(before)).toBe(true);
    expect(setParkedVehicleHidden(mesh, 9, true)).toBe(false);
  });
});

describe('vehicle chase camera', () => {
  // A vehicle at the origin facing +Z: the chase camera sits on -Z.
  const chase = (eyeHeight: number, length: number) =>
    vehicleCameraPose(
      { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
      { driverEye: [0.4, eyeHeight, 0.2], length },
      { view: 'chase' },
    );

  it('sits low behind a car so the road ahead fills the view', () => {
    // A compact hatchback (the Clio's eye and length): about 3 m up, 14° down.
    const pose = chase(1.17, 4.233);
    expect(pose.position[1]).toBeCloseTo(2.97, 2);
    expect(pose.position[2]).toBeCloseTo(-7.233, 3);
    expect(pose.pitch).toBeCloseTo(-0.2527, 3);
    // A low sports car keeps the same floor.
    expect(chase(0.855, 4.643).position[1]).toBeCloseTo(2.95, 2);
  });

  it('looks ahead of a short vehicle instead of down at it', () => {
    // Skis: 1.8 m long, the rider's eyes 1.5 m up. The camera stands 4.8 m back and 2.2 m over
    // the point it follows, and looks past the skier at a car's angle, not down at 25°.
    const pose = chase(1.5, 1.8);
    expect(pose.position[1]).toBeCloseTo(3.3, 2);
    expect(pose.position[2]).toBeCloseTo(-4.8, 3);
    expect(pose.pitch).toBeCloseTo((-14.5 * Math.PI) / 180, 3);
    expect(pose.lookAt[1]).toBeCloseTo(1.1, 6);
    expect(pose.lookAt[2]).toBeGreaterThan(3);
  });

  it('shortens to an obstruction behind the vehicle, not behind the point it aims at', () => {
    const asked: Array<[number, number, number]> = [];
    const pose = vehicleCameraPose(
      { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
      { driverEye: [0, 1.5, 0], length: 1.8 },
      {
        view: 'chase',
        obstructionDistance: (from) => {
          asked.push(from);
          return 2.25;
        },
      },
    );
    expect(asked).toEqual([[0, 1.1, 0]]);
    expect(Math.hypot(pose.position[1] - 1.1, pose.position[2])).toBeCloseTo(2, 6);
    expect(pose.position[2]).toBeLessThan(0);
  });

  it('rises over a tall roof, no higher than the old fixed chase', () => {
    // A city bus's camera stays above its ~3.2 m roof.
    expect(chase(1.95, 12).position[1]).toBeCloseTo(3.75, 2);
    expect(chase(2.27, 13.24).position[1]).toBeCloseTo(3.9, 2);
    expect(chase(25.8, 150.2).position[1]).toBeCloseTo(3.9, 2);
  });
});
