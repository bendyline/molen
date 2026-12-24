import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { castFor, castOnly, installShadowOnly } from '../src/three/shadow-only';

describe('casting without being drawn', () => {
  const caster = new THREE.Mesh(new THREE.BoxGeometry());
  castOnly(caster);

  it('leaves a caster out of the view and of raycasts', () => {
    expect(caster.castShadow).toBe(true);
    expect(caster.layers.test(new THREE.PerspectiveCamera().layers)).toBe(false);
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, -1));
    expect(ray.intersectObject(caster)).toHaveLength(0);
    expect(caster.clone().layers.mask).toBe(caster.layers.mask);
  });

  it('shows it to WebGL’s shadow pass, and gives the camera its layers back', () => {
    const camera = new THREE.PerspectiveCamera();
    camera.layers.enable(3);
    const { mask } = camera.layers;
    const wall = new THREE.Mesh();
    let fail = false;
    const seen: boolean[] = [];
    const shadowMap = {
      render(_lights: THREE.Light[], _scene: THREE.Object3D, view: THREE.Camera): void {
        seen.push(caster.layers.test(view.layers), wall.layers.test(view.layers));
        if (fail) throw new Error('context lost');
      },
    };
    installShadowOnly({ shadowMap } as unknown as THREE.WebGLRenderer);
    shadowMap.render([], new THREE.Scene(), camera);
    expect(seen).toEqual([true, true]);
    expect(camera.layers.mask).toBe(mask);
    fail = true;
    expect(() => shadowMap.render([], new THREE.Scene(), camera)).toThrow('context lost');
    expect(camera.layers.mask).toBe(mask);
  });

  it('shows it to a WebGPU light that casts', () => {
    const sun = new THREE.DirectionalLight();
    castFor(sun);
    expect(caster.layers.test(sun.shadow.camera.layers)).toBe(false);
    sun.castShadow = true;
    castFor(sun);
    expect(caster.layers.test(sun.shadow.camera.layers)).toBe(true);
    expect(new THREE.Mesh().layers.test(sun.shadow.camera.layers)).toBe(true);
    // A light without a shadow is passed over.
    expect(() => castFor(new THREE.AmbientLight())).not.toThrow();
  });
});
