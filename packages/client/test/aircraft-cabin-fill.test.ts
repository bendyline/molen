import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { cabinFillLevel, createAircraftCabinFill } from '../src/aircraft-cabin-fill';

const standard = (name: string) => new THREE.MeshStandardMaterial({ name });
const mesh = (material: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);

/** A skin and a cabin that share one material, with a lining, glass and a panel. */
function aircraft() {
  const grey = standard('grey');
  const skin = mesh(grey);
  const lining = mesh(standard('cockpit-wall-lining'));
  const cabin = new THREE.Group();
  cabin.name = 'cockpit';
  const wall = mesh(grey);
  const panel = mesh(standard('panel'));
  const glass = mesh(
    new THREE.MeshStandardMaterial({ name: 'glass', transparent: true, opacity: 0.2 }),
  );
  cabin.add(wall, panel, glass);
  const model = new THREE.Group();
  model.add(skin, lining, cabin);
  return { model, grey, skin, lining, wall, panel, glass };
}

function sky(sunHeight: number, intensity: number): THREE.Scene {
  const scene = new THREE.Scene();
  const rig = new THREE.Group();
  const sun = new THREE.DirectionalLight(0xffffff, intensity * 3);
  sun.position.set(Math.cos(sunHeight), Math.sin(sunHeight), 0);
  rig.add(new THREE.HemisphereLight(0xffffff, 0x888888, intensity), sun);
  scene.add(rig);
  return scene;
}

const light = (object: THREE.Mesh) => object.material as THREE.MeshStandardMaterial;

describe('createAircraftCabinFill', () => {
  it('lights the cabin and its linings, not the skin outside or the glass', () => {
    const a = aircraft();
    createAircraftCabinFill(a.model, new Set(['cockpit']));
    for (const lit of [a.wall, a.panel, a.lining]) expect(light(lit).lightMap).not.toBeNull();
    expect(light(a.skin)).toBe(a.grey);
    expect(a.grey.lightMap).toBeNull();
    expect(light(a.wall)).not.toBe(a.grey);
    expect(light(a.glass).lightMap).toBeNull();
  });

  it('follows the sun and sky of the scene the model is put in, down to night', () => {
    const a = aircraft();
    const fill = createAircraftCabinFill(a.model, new Set(['cockpit']));
    const level = () => light(a.panel).lightMapIntensity;
    const noon = sky(1.2, 1);
    noon.add(a.model);
    fill?.update();
    const day = level();
    expect(day).toBeCloseTo(cabinFillLevel(noon), 6);
    const dusk = sky(0.05, 0.3);
    dusk.add(a.model);
    fill?.update();
    expect(level()).toBeLessThan(day / 3);
    const night = sky(-0.5, 0.01);
    night.add(a.model);
    fill?.update();
    expect(level()).toBeLessThan(0.02);
  });

  it('keeps a plain daylight where the scene has no sky', () => {
    expect(cabinFillLevel(new THREE.Scene())).toBeGreaterThan(0);
    expect(createAircraftCabinFill(new THREE.Group(), new Set(['cockpit']))).toBeUndefined();
  });
});
