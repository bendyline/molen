import {
  injectLodFade,
  isLodFading,
  keepViewLevels,
  markLodFadeVariants,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  endOverdueLodFades,
  ScreenSpaceLod,
  type ScreenSpaceLodPolicy,
} from '../../src/client/screen-space-lod';

function fixture(
  policy: ScreenSpaceLodPolicy = { viewportHeight: 1_000, maxPixelError: 1 },
  radius = 10,
) {
  const lod = new ScreenSpaceLod(policy, radius);
  lod.addDetail(new THREE.Group(), 0);
  lod.addDetail(new THREE.Group(), 0.35);
  lod.addDetail(new THREE.Group(), 0.9);
  const root = new THREE.Group();
  root.add(lod);
  const camera = new THREE.PerspectiveCamera(90, 1, 0.1, 10_000);
  function at(distance: number): number {
    root.updateMatrixWorld(true);
    lod.getWorldPosition(camera.position);
    camera.position.z += distance;
    camera.updateMatrixWorld(true);
    lod.update(camera);
    const visible = lod.levels.filter((level) => level.object.visible);
    expect(visible).toHaveLength(1);
    return lod.levels.findIndex((level) => level.object.visible);
  }
  return { lod, root, camera, at, policy };
}

describe('projected screen-space detail', () => {
  it('responds to real pixel count, quality error, camera magnification and field of view', () => {
    const { at, policy, camera } = fixture(undefined, 20);
    expect(at(300)).toBe(1);
    policy.viewportHeight = 2_000;
    at(0);
    expect(at(300)).toBe(0);
    policy.viewportHeight = 1_000;
    policy.maxPixelError = 2;
    at(0);
    expect(at(300)).toBe(2);
    policy.maxPixelError = 1;
    camera.zoom = 2;
    camera.updateProjectionMatrix();
    at(0);
    expect(at(300)).toBe(0);
    camera.zoom = 1;
    camera.fov = 60;
    camera.updateProjectionMatrix();
    at(0);
    expect(at(300)).toBe(0);
  });

  it('keeps conservative near bounds, applies hysteresis, and is invariant under rebasing', () => {
    const { at, lod, root } = fixture();
    expect(at(186)).toBe(1);
    expect(at(180)).toBe(1);
    expect(at(150)).toBe(0);
    expect(at(600)).toBe(2);
    root.position.set(-9_000_000, -400, 4_000_000);
    expect(at(600)).toBe(2);
    expect(lod.getCurrentLevel()).toBe(2);
    expect(at(9)).toBe(0);
  });

  it('scales both object bounds and geometric errors with parent transforms', () => {
    const { at, root } = fixture();
    expect(at(400)).toBe(1);
    root.scale.set(3, 2, 1);
    at(0);
    expect(at(400)).toBe(0);
    expect(at(600)).toBe(1);
  });

  it('uses orthographic magnification independently of distance and reports the visible level', () => {
    const { lod, root } = fixture();
    const camera = new THREE.OrthographicCamera(-100, 100, 100, -100, 0.1, 100_000);
    function update(zoom: number, distance: number): number {
      camera.zoom = zoom;
      camera.position.z = distance;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      root.updateMatrixWorld(true);
      lod.update(camera);
      const index = lod.levels.findIndex((level) => level.object.visible);
      expect(lod.levels.filter((level) => level.object.visible)).toHaveLength(1);
      expect(lod.getCurrentLevel()).toBe(index);
      return index;
    }
    expect(update(1, 10)).toBe(0);
    expect(update(0.5, 10)).toBe(1);
    expect(update(0.2, 10)).toBe(2);
    expect(update(0.2, 10_000)).toBe(2);
    expect(update(0.24, 10_000)).toBe(2);
    expect(update(0.3, 10_000)).toBe(1);
  });

  it('rejects invalid detail ordering before it can disagree with THREE.LOD sorting', () => {
    const lod = new ScreenSpaceLod({ viewportHeight: 1_000, maxPixelError: 1 }, 10);
    lod.addDetail(new THREE.Group(), 0);
    lod.addDetail(new THREE.Group(), 1);
    expect(() => lod.addDetail(new THREE.Group(), 0.5)).toThrow();
    expect(() => lod.addDetail(new THREE.Group(), 1)).toThrow();
    expect(() => lod.addDetail(new THREE.Group(), Number.NaN)).toThrow();
    expect(lod.levels).toHaveLength(2);
  });
});

describe('dissolving between levels', () => {
  /**
   * A level's mesh as a preparing renderer leaves it: each material variant builds when asked,
   * once `built()` says the renderer has got to it.
   */
  function preparedLevel(color: string, built: () => boolean): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color }));
    markLodFadeVariants(mesh);
    mesh.userData.materialReady = (variant: THREE.Material): boolean => {
      if (!built()) return false;
      // The renderer's build: the variant's own hook, then the lit-shader hook.
      const shader = {
        uniforms: {},
        vertexShader: 'void main() {}',
        fragmentShader: 'void main() {\n}\n',
      } as unknown as THREE.WebGLProgramParametersWithUniforms;
      variant.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
      injectLodFade(shader);
      return true;
    };
    return mesh;
  }

  function meshFixture(fadeMilliseconds?: number, built: () => boolean = () => true) {
    const policy: ScreenSpaceLodPolicy = {
      viewportHeight: 1_000,
      maxPixelError: 1,
      ...(fadeMilliseconds === undefined ? {} : { fadeMilliseconds }),
    };
    const lod = new ScreenSpaceLod(policy, 10);
    const near = preparedLevel('#ff0000', built);
    const far = preparedLevel('#0000ff', built);
    lod.addDetail(near, 0);
    lod.addDetail(far, 0.35);
    const camera = new THREE.PerspectiveCamera(90, 1, 0.1, 10_000);
    const at = (distance: number): boolean[] => {
      lod.updateMatrixWorld(true);
      camera.position.set(0, 0, distance);
      camera.updateMatrixWorld(true);
      lod.update(camera);
      return lod.levels.map((level) => level.object.visible);
    };
    return { lod, near, far, at };
  }

  it("asks for its levels' twins ahead, so its first change dissolves", () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const { lod, near, far, at } = meshFixture();
    const nearMaterial = near.material;
    expect(at(100)).toEqual([true, false]);
    expect(lod.fading).toBe(false);
    // Both levels draw while the far one fades in and the near one out.
    expect(at(400)).toEqual([true, true]);
    expect(lod.fading).toBe(true);
    expect(isLodFading(near)).toBe(true);
    expect(isLodFading(far)).toBe(true);
    expect(near.material).not.toBe(nearMaterial);
    expect(lod.getCurrentLevel()).toBe(1);
    now.mockReturnValue(200);
    expect(at(400)).toEqual([true, true]);
    now.mockReturnValue(400);
    expect(at(400)).toEqual([false, true]);
    expect(lod.fading).toBe(false);
    expect(near.material).toBe(nearMaterial);
    expect(isLodFading(far)).toBe(false);
    now.mockRestore();
  });

  it('cuts while the twins are still being built, then dissolves once they are', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    let built = false;
    const { lod, at } = meshFixture(undefined, () => built);
    expect(at(100)).toEqual([true, false]);
    expect(at(400)).toEqual([false, true]);
    expect(lod.fading).toBe(false);
    built = true;
    now.mockReturnValue(1_000);
    expect(at(100)).toEqual([true, true]);
    expect(lod.fading).toBe(true);
    now.mockRestore();
  });

  it('ends a fade at once when the camera turns back', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const { lod, far, at } = meshFixture();
    at(100);
    expect(at(400)).toEqual([true, true]);
    now.mockReturnValue(100);
    expect(at(100)).toEqual([true, false]);
    expect(lod.fading).toBe(false);
    expect(isLodFading(far)).toBe(false);
    now.mockRestore();
  });

  it('ends a fade no update comes for, once its time is a second past', () => {
    // Fades the tests before this one left running.
    endOverdueLodFades(Number.POSITIVE_INFINITY);
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const { lod, near, far, at } = meshFixture();
    const nearMaterial = near.material;
    const farMaterial = far.material;
    at(100);
    expect(at(400)).toEqual([true, true]);
    const twin = far.material;
    // Its tile is hidden mid-fade: three walks it no more, and nothing calls `update`.
    lod.visible = false;
    expect(endOverdueLodFades(400)).toBe(0);
    expect(endOverdueLodFades(1_399)).toBe(0);
    expect(lod.fading).toBe(true);
    expect(endOverdueLodFades(1_400)).toBe(1);
    expect(lod.fading).toBe(false);
    // Each mesh has its own material back, and only the level selected is left shown.
    expect(near.material).toBe(nearMaterial);
    expect(far.material).toBe(farMaterial);
    expect(isLodFading(near)).toBe(false);
    expect(isLodFading(far)).toBe(false);
    expect(lod.levels.map((level) => level.object.visible)).toEqual([false, true]);
    expect(endOverdueLodFades(5_000)).toBe(0);
    // The twins went back to their pool: the next fade draws with the same one.
    lod.visible = true;
    now.mockReturnValue(5_000);
    expect(at(400)).toEqual([false, true]);
    expect(at(100)).toEqual([true, true]);
    expect(far.material).toBe(twin);
    now.mockRestore();
  });

  it("keeps the view's level and fade for a camera that draws beside it", () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const { lod, near, far, at } = meshFixture();
    at(100);
    at(400);
    now.mockReturnValue(400);
    expect(at(400)).toEqual([false, true]);
    // The view comes closer: the far level dissolves into the near one.
    expect(at(100)).toEqual([true, true]);
    // A reflection probe's face (fov -90, as three's CubeCamera has it) draws between two frames.
    // Choosing for it picked the far level, and the view's next frame began the fade again.
    const face = keepViewLevels(new THREE.PerspectiveCamera(-90, 1, 0.5, 350));
    face.position.set(0, 0, 50);
    face.updateMatrixWorld(true);
    now.mockReturnValue(500);
    lod.update(face);
    expect(lod.levels.map((level) => level.object.visible)).toEqual([true, true]);
    expect(lod.getCurrentLevel()).toBe(0);
    now.mockReturnValue(600);
    expect(at(100)).toEqual([true, true]);
    // Done on time, 400 ms after it began.
    now.mockReturnValue(800);
    expect(at(100)).toEqual([true, false]);
    expect(lod.fading).toBe(false);
    expect(isLodFading(near)).toBe(false);
    expect(isLodFading(far)).toBe(false);
    now.mockRestore();
  });

  it('changes at once with no fade time, or while a renderer guards the levels', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const off = meshFixture(0);
    off.at(100);
    expect(off.at(400)).toEqual([false, true]);
    const guarded = meshFixture();
    const update = guarded.lod.update.bind(guarded.lod);
    guarded.lod.update = (camera: THREE.Camera): void => update(camera);
    guarded.at(100);
    expect(guarded.at(400)).toEqual([false, true]);
    now.mockRestore();
  });
});
