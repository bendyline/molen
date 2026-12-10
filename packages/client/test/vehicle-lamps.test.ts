import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createVehicleLampVisual, HEADLIGHTS_LIT } from '../src/vehicle-lamps';
import { createVehicleVisual } from '../src/vehicles';

/**
 * A 4 m car: body, a lit headlamp pair under `headlights-lit`, red tail lenses, red mid trim and
 * a white reversing lens under each tail lens.
 */
function car(): THREE.Group {
  const model = new THREE.Group();
  const lens = (name: string, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.08, 0.02),
      new THREE.MeshStandardMaterial({ name }),
    );
    mesh.position.set(x, y, z);
    return mesh;
  };
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.4, 4),
    new THREE.MeshStandardMaterial({ name: 'vehicle-paint-and-trim' }),
  );
  body.position.y = 0.7;
  const lit = new THREE.Group();
  lit.name = HEADLIGHTS_LIT;
  lit.add(lens('headlight-emission', 0.65, 0.7, 2), lens('headlight-emission', -0.65, 0.7, 2));
  model.add(
    body,
    lit,
    lens('rear-optics', 0.7, 0.85, -2),
    lens('rear-optics', -0.7, 0.85, -2),
    // A red trim beside the doors is not a tail lamp.
    lens('rear-optics', 0.9, 0.5, -0.3),
    // The centre high-mounted stop lamp, high on the middle at the back: brake only.
    lens('rear-optics', 0, 1.3, -1.95),
    lens('reverse-optics', 0.7, 0.75, -2),
    lens('reverse-optics', -0.7, 0.75, -2),
  );
  return model;
}

describe('vehicle lamps', () => {
  it('finds the headlamps and tail lamps where the model draws them, one a side', () => {
    const model = car();
    model.updateMatrixWorld(true);
    const lamps = createVehicleLampVisual(model, new THREE.Matrix4());
    expect(lamps?.lamps.head.map((p) => p.map((v) => Math.round(v * 100) / 100))).toEqual([
      [0.65, 0.7, 2],
      [-0.65, 0.7, 2],
    ]);
    // The trim at the doors is left out: only red lenses at the rear end are tail lamps.
    expect(lamps?.lamps.tail.map((p) => p.map((v) => Math.round(v * 100) / 100))).toEqual([
      [0.7, 0.85, -2],
      [-0.7, 0.85, -2],
    ]);
  });

  it('glows the tail lamps with the headlights and brighter on the brake, and only then', () => {
    const model = car();
    model.updateMatrixWorld(true);
    const lamps = createVehicleLampVisual(model, new THREE.Matrix4());
    if (lamps === undefined) throw new Error('no lamps');
    const glows: THREE.Mesh[] = [];
    model.traverse((object) => {
      if (object.name === 'vehicle:tail-glow') glows.push(object as THREE.Mesh);
    });
    expect(glows).toHaveLength(2);
    let stop: THREE.MeshBasicMaterial | undefined;
    model.traverse((object) => {
      if (object.name === 'vehicle:stop-glow')
        stop = (object as THREE.Mesh).material as THREE.MeshBasicMaterial;
    });
    if (stop === undefined) throw new Error('no stop lamp');
    // Tail lamps on, no brake: the stop lamp stays dark.
    lamps.set(true, 0);
    expect(stop.visible).toBe(false);
    lamps.set(true, 1);
    expect(stop.visible).toBe(true);
    lamps.set(false, 0);
    const material = glows[0]?.material as THREE.MeshBasicMaterial;
    expect(glows[0]?.userData.walkIgnore).toBe(true);
    expect(glows[0]?.castShadow).toBe(false);
    lamps.set(false, 0);
    expect(material.visible).toBe(false);
    lamps.set(true, 0);
    expect(material.visible).toBe(true);
    const tail = material.color.r;
    lamps.set(true, 1);
    // Braking is brighter in every channel: it passes the lens's red toward white.
    expect(material.color.r).toBeGreaterThan(tail * 5);
    expect(material.color.g).toBeGreaterThan(0.05);
    // Brake lamps by day, headlights off.
    lamps.set(false, 1);
    expect(material.visible).toBe(true);
    lamps.dispose();
    let left = 0;
    model.traverse((object) => {
      if (object.name === 'vehicle:tail-glow') left++;
    });
    expect(left).toBe(0);
  });

  it('glows the reversing lamps in reverse only, whatever the tail and brake lamps do', () => {
    const model = car();
    model.updateMatrixWorld(true);
    const lamps = createVehicleLampVisual(model, new THREE.Matrix4());
    if (lamps === undefined) throw new Error('no lamps');
    const glows: THREE.Mesh[] = [];
    model.traverse((object) => {
      if (object.name === 'vehicle:reverse-glow') glows.push(object as THREE.Mesh);
    });
    expect(glows).toHaveLength(2);
    // Laid over its own lens, a copy of the lens's triangles.
    expect(((glows[0]?.parent as THREE.Mesh).material as THREE.Material).name).toBe(
      'reverse-optics',
    );
    expect((glows[0]?.parent as THREE.Mesh).geometry).not.toBe(glows[0]?.geometry);
    expect(glows[0]?.geometry.getAttribute('position').count).toBe(36);
    const material = glows[0]?.material as THREE.MeshBasicMaterial;
    // Its lens is not a tail lamp.
    expect(lamps.lamps.tail.every(([, y]) => y > 0.8)).toBe(true);
    lamps.set(false, 0);
    expect(material.visible).toBe(false);
    lamps.set(false, 0, true);
    expect(material.visible).toBe(true);
    // White, past full on the white lens.
    expect(material.color.r).toBeGreaterThan(1);
    expect(material.color.b).toBeGreaterThan(1);
    lamps.set(true, 1, true);
    expect(material.visible).toBe(true);
    lamps.set(true, 1);
    expect(material.visible).toBe(false);
    lamps.dispose();
    let left = 0;
    model.traverse((object) => {
      if (object.name === 'vehicle:reverse-glow') left++;
    });
    expect(left).toBe(0);
  });

  it('lights a vehicle visual from the headlights and brake signals it is posed with', () => {
    const visual = createVehicleVisual(car(), {
      visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'vehicle-paint-and-trim' },
    });
    expect(visual.lamps?.tail).toHaveLength(2);
    const glow = (): THREE.MeshBasicMaterial => {
      let found: THREE.MeshBasicMaterial | undefined;
      visual.object.traverse((object) => {
        if (object.name === 'vehicle:tail-glow')
          found = (object as THREE.Mesh).material as THREE.MeshBasicMaterial;
      });
      if (found === undefined) throw new Error('no glow');
      return found;
    };
    visual.update(0, 0, { headlights: 0, brake: 0 });
    expect(glow().visible).toBe(false);
    visual.update(0, 0, { headlights: 1, brake: 1 });
    expect(glow().visible).toBe(true);
    const reverse = (): boolean => {
      let lit = false;
      visual.object.traverse((object) => {
        if (object.name === 'vehicle:reverse-glow')
          lit ||= ((object as THREE.Mesh).material as THREE.Material).visible;
      });
      return lit;
    };
    expect(reverse()).toBe(false);
    visual.update(0, 0, { headlights: 0, brake: 0, reverse: 1 });
    expect(reverse()).toBe(true);
    visual.update(0, 0, { headlights: 0, brake: 0, reverse: 0 });
    expect(reverse()).toBe(false);
    visual.dispose();
  });

  it('finds nothing on a model without lamps', () => {
    const model = new THREE.Group();
    model.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
    model.updateMatrixWorld(true);
    expect(createVehicleLampVisual(model, new THREE.Matrix4())).toBeUndefined();
  });
});
