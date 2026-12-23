import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FarShadow, type FarShadowView } from '../src/three/far-shadow';
import { MOVING_CASTERS } from '../src/three/moving-casters';

/** three's shadow pass, as far as the far map uses it: a map for each light it is given. */
function fakeRenderer(): {
  renderer: THREE.WebGLRenderer;
  render: ReturnType<typeof vi.fn>;
  frame(scene: THREE.Object3D): void;
} {
  const render = vi.fn((lights: THREE.DirectionalLight[]) => {
    for (const light of lights) {
      light.shadow.map ??= {
        depthTexture: new THREE.DepthTexture(4, 4),
        dispose: () => {},
      } as unknown as THREE.WebGLRenderTarget;
      light.shadow.updateMatrices(light);
    }
  });
  const shadowMap = { render };
  const renderer = { shadowMap } as unknown as THREE.WebGLRenderer;
  return {
    renderer,
    render,
    // The scene's own lights first, as three's render() does.
    frame: (scene) => (shadowMap.render as unknown as (...a: unknown[]) => void)([], scene, null),
  };
}

const view = (overrides: Partial<FarShadowView> = {}): FarShadowView => ({
  direction: new THREE.Vector3(0.3, 0.8, 0.5).normalize(),
  center: new THREE.Vector3(0, 0, 0),
  radius: 2_000,
  mapSize: 2048,
  biasAddsTowardLight: false,
  worldOrigin: [0, 0, 0],
  now: 0,
  ...overrides,
});

describe('the far shadow map', () => {
  it('draws from the static root alone, and again only when it has to', () => {
    const { renderer, render, frame } = fakeRenderer();
    const far = new FarShadow(renderer);
    const scene = new THREE.Scene();
    const casters = new THREE.Group();
    far.setCasters(scene, casters);
    const state = far.uniforms.molenFarShadow.value;

    far.update(view());
    expect(state.x).toBe(0);
    // Another scene's render (a sky, a reflection) leaves it alone.
    frame(new THREE.Scene());
    expect(render).toHaveBeenCalledTimes(1);
    frame(scene);
    expect(render).toHaveBeenCalledTimes(3);
    const [lights, root] = render.mock.calls[2] as unknown as [THREE.Light[], THREE.Object3D];
    expect(lights).toHaveLength(1);
    expect(lights[0]?.parent).toBeNull();
    expect(root).toBe(casters);
    expect(state.x).toBe(1);
    expect(far.info).toMatchObject({ radius: 2_048, draws: 1 });
    expect((far.uniforms.molenFarShadowMap.value as THREE.DepthTexture).image.width).toBe(4);

    // The same view a moment later: the map stands.
    far.update(view({ now: 400 }));
    frame(scene);
    expect(far.info?.draws).toBe(1);
    // A short move stays inside it; an eighth of its radius does not.
    far.update(view({ now: 500, center: new THREE.Vector3(200, 0, 0) }));
    frame(scene);
    expect(far.info?.draws).toBe(1);
    far.update(view({ now: 600, center: new THREE.Vector3(300, 0, 0) }));
    frame(scene);
    expect(far.info?.draws).toBe(2);
    // Scenery that streamed in is picked up within a second, and a moved sun at once.
    far.update(view({ now: 1_700, center: new THREE.Vector3(300, 0, 0) }));
    frame(scene);
    expect(far.info?.draws).toBe(3);
    far.update(
      view({
        now: 1_800,
        center: new THREE.Vector3(300, 0, 0),
        direction: new THREE.Vector3(0.32, 0.8, 0.5).normalize(),
      }),
    );
    frame(scene);
    expect(far.info?.draws).toBe(4);

    // Shadows off or parked: no lookups, and nothing kept that would be stale on return.
    far.update(undefined);
    expect(state.x).toBe(0);
    expect(far.info).toBeUndefined();
    far.dispose();
  });

  it('leaves out what moves, for its drawing alone', () => {
    const { renderer, render, frame } = fakeRenderer();
    const far = new FarShadow(renderer);
    const scene = new THREE.Scene();
    const casters = new THREE.Group();
    const [ground, traffic, parked] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
    traffic.userData[MOVING_CASTERS] = true;
    parked.userData[MOVING_CASTERS] = true;
    parked.visible = false;
    casters.add(ground, traffic, parked);
    far.setCasters(scene, casters);
    let drawn: boolean[] = [];
    const draw = render.getMockImplementation() as (...args: unknown[]) => void;
    render.mockImplementation((lights, root) => {
      if (root === casters) drawn = casters.children.map((child) => child.visible);
      draw(lights);
    });
    far.update(view());
    frame(scene);
    expect(drawn).toEqual([true, false, false]);
    // On show again for the view, but for what its owner had hidden.
    expect(casters.children.map((child) => child.visible)).toEqual([true, true, false]);
    far.dispose();
  });

  it('keeps an absolute point at the same place in the map through an origin rebase', () => {
    const { renderer, frame } = fakeRenderer();
    const far = new FarShadow(renderer);
    const scene = new THREE.Scene();
    far.setCasters(scene, new THREE.Group());
    far.update(view({ worldOrigin: [10_000, 0, 0], center: new THREE.Vector3(100, 0, 0) }));
    frame(scene);
    const matrix = far.uniforms.molenFarShadowMatrix.value;
    // Absolute (10 150, 5, 40), seen from the origin the map was drawn at.
    const before = new THREE.Vector3(150, 5, 40).applyMatrix4(matrix);
    far.update(
      view({
        now: 100,
        worldOrigin: [10_123.5, 10, -20],
        center: new THREE.Vector3(100 - 123.5, -10, 20),
      }),
    );
    // Not redrawn (the camera has not moved): the stored matrix follows the new origin.
    expect(far.info?.draws).toBe(1);
    const after = new THREE.Vector3(150 - 123.5, 5 - 10, 40 + 20).applyMatrix4(matrix);
    expect(after.distanceTo(before)).toBeLessThan(1e-9);
    far.dispose();
  });
});
