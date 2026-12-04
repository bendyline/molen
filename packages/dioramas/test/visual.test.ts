import * as THREE from 'three';
import { expect, it } from 'vitest';
import { createDioramaVisual } from '../src/client/visual';
import type { DioramaDefinition } from '../src/types';

it('places independent instances in the host root and releases their objects', async () => {
  const root = new THREE.Group();
  const definition: DioramaDefinition = {
    scene: {
      format: 'molen/scene@3',
      name: 'prop',
      entities: [
        {
          id: 'box',
          components: {
            transform: { pos: [1, 0, 0], rot: [0, 0, 0, 1] },
            renderable: { kind: 'primitive', ref: 'box' },
          },
        },
      ],
    },
    bounds: { min: [-2, -2, -2], max: [2, 2, 2] },
  };
  const a = await createDioramaVisual(
    definition,
    { id: 'a', position: [10, 0, 0], yaw: Math.PI / 2, load: async () => definition },
    { root },
  );
  const b = await createDioramaVisual(
    definition,
    { id: 'b', position: [20, 0, 0], load: async () => definition },
    { root },
  );
  expect(root.children.map((child) => child.name)).toEqual(['diorama:a', 'diorama:b']);
  expect(root.children[0]?.localToWorld(new THREE.Vector3(1, 0, 0)).toArray()).toEqual([10, 0, -1]);
  a.update(1 / 30);
  a.setPosition?.([10, 7, 0]);
  expect(root.children[0]?.localToWorld(new THREE.Vector3(1, 0, 0)).toArray()).toEqual([10, 7, -1]);
  a.dispose();
  expect(root.children.map((child) => child.name)).toEqual(['diorama:b']);
  b.dispose();
  expect(root.children).toHaveLength(0);
});

it("keeps a diorama's own lights out of a host scene that asks", async () => {
  const definition: DioramaDefinition = {
    scene: {
      format: 'molen/scene@3',
      name: 'glow',
      entities: [
        {
          id: 'lamp',
          components: {
            transform: { pos: [0, 2, 0], rot: [0, 0, 0, 1] },
            light: { type: 'point', color: '#ffd16c', intensity: 30, range: 18 },
          },
        },
      ],
    },
    bounds: { min: [-2, -2, -2], max: [2, 2, 2] },
  };
  const lights = (root: THREE.Object3D): THREE.Light[] => {
    const found: THREE.Light[] = [];
    root.traverse((object) => {
      if ((object as THREE.Light).isLight) found.push(object as THREE.Light);
    });
    return found;
  };
  const placement = {
    id: 'a',
    position: [0, 0, 0] as [number, number, number],
    load: async () => definition,
  };
  const lit = new THREE.Group();
  const shown = await createDioramaVisual(definition, placement, { root: lit });
  expect(lights(lit).length).toBeGreaterThan(0);
  expect(lights(lit).every((light) => light.visible)).toBe(true);
  shown.dispose();
  const host = new THREE.Group();
  // With a camera, as Earth hosts mount them: the backend shows each light that reaches the view.
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  camera.position.set(0, 2, 10);
  camera.updateMatrixWorld();
  const hidden = await createDioramaVisual(definition, placement, {
    root: host,
    camera,
    localLights: false,
  });
  hidden.update(1 / 30);
  expect(lights(host).length).toBeGreaterThan(0);
  expect(lights(host).some((light) => light.visible)).toBe(false);
  hidden.dispose();
});

it("builds a diorama's shaders through the host before it joins the scene", async () => {
  const root = new THREE.Group();
  const definition: DioramaDefinition = {
    scene: {
      format: 'molen/scene@3',
      name: 'prop',
      entities: [
        {
          id: 'box',
          components: {
            transform: { pos: [1, 0, 0], rot: [0, 0, 0, 1] },
            renderable: { kind: 'primitive', ref: 'box' },
          },
        },
      ],
    },
    bounds: { min: [-2, -2, -2], max: [2, 2, 2] },
  };
  const prepared: { meshes: number; attached: boolean; parent: THREE.Object3D }[] = [];
  const instance = await createDioramaVisual(
    definition,
    { id: 'a', position: [10, 0, 0], load: async () => definition },
    {
      root,
      prepare: async (object, parent) => {
        let meshes = 0;
        object.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) meshes++;
        });
        prepared.push({ meshes, attached: object.parent !== null, parent });
      },
    },
  );
  expect(prepared).toEqual([{ meshes: 1, attached: false, parent: root }]);
  expect(root.children.map((child) => child.name)).toEqual(['diorama:a']);
  instance.dispose();
});

it("reads a scene's mounts and where any entity is drawn, and lets moving parts out of walk collision", async () => {
  const root = new THREE.Group();
  const definition: DioramaDefinition = {
    scene: {
      format: 'molen/scene@3',
      name: 'ride',
      tickRate: 30,
      entities: [
        {
          // A hub with no model, turning: what a wheel's spokes hang from.
          id: 'hub',
          components: {
            transform: { pos: [0, 2, 0], rot: [0, 0, 0, 1] },
            tween: {
              tweens: [
                {
                  component: 'transform',
                  path: 'rot',
                  from: [0, 0, 0, 1],
                  to: [0, 0, 0.0871557, 0.9961947],
                  ticks: 30,
                },
              ],
            },
          },
        },
        {
          id: 'car',
          components: {
            transform: { pos: [1, 0, 0], rot: [0, 0, 0, 1] },
            renderable: { kind: 'primitive', ref: 'box' },
            path: { points: [[1, 0, 3]], ticks: 30, loop: 'loop' },
            mountable: {
              title: 'Test ride',
              seats: [
                { id: 'left', role: 'passenger', position: [-0.4, 0.5, 0] },
                { id: 'right', role: 'passenger', position: [0.4, 0.5, 0] },
              ],
              entries: [[0, 0, -1.5]],
              exits: [[0, 0, -1.5]],
              reach: 3,
            },
          },
        },
        {
          id: 'rider',
          components: {
            transform: { pos: [1, 0.5, 0], rot: [0, 0, 0, 1] },
            mounted: { vehicle: 'car', seat: 'left' },
          },
        },
        {
          id: 'floor',
          components: {
            transform: { pos: [0, -0.5, 0], rot: [0, 0, 0, 1] },
            renderable: { kind: 'primitive', ref: 'box' },
          },
        },
      ],
    },
    bounds: { min: [-5, -5, -5], max: [5, 5, 5] },
  };
  const instance = await createDioramaVisual(
    definition,
    { id: 'ride', position: [10, 0, 0], yaw: Math.PI / 2, load: async () => definition },
    { root },
  );
  const [mount] = instance.mounts?.() ?? [];
  expect(mount).toMatchObject({
    entity: 'car',
    title: 'Test ride',
    reach: 3,
    exits: [[0, 0, -1.5]],
    seats: [
      { id: 'left', occupied: true },
      { id: 'right', occupied: false },
    ],
  });
  // The scene's own entry and both seats.
  expect(mount?.entries).toHaveLength(3);
  // Placed at x 10 and turned a quarter: local +X runs to host -Z.
  const start = instance.pose?.('car');
  expect(start?.position[0]).toBeCloseTo(10);
  expect(start?.position[2]).toBeCloseTo(-1);
  expect(instance.pose?.('hub')?.position[1]).toBeCloseTo(2);
  expect(instance.pose?.('nobody')).toBeUndefined();
  for (let i = 0; i < 20; i++) instance.update(1 / 30);
  const later = instance.pose?.('car');
  // The path runs local +Z, which the quarter turn carries to host +X.
  expect(later?.position[0]).toBeGreaterThan(10.5);
  const hub = instance.pose?.('hub');
  expect(Math.abs(hub?.rotation[2] ?? 0)).toBeGreaterThan(0.01);
  const ignored = (name: string): boolean[] => {
    const found: boolean[] = [];
    root.getObjectByName(name)?.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) found.push(object.userData.walkIgnore === true);
    });
    return found;
  };
  expect(ignored('car')).toEqual([true]);
  expect(ignored('floor')).toEqual([false]);
  instance.dispose();
});
