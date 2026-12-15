import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  ReflectionProbe,
  type ReflectionProbeRenderer,
  reflectsSurroundings,
} from '../src/three/reflection-probe';

/** A renderer double that records each face it is asked to draw and the scene's state then. */
function fakeRenderer() {
  const draws: {
    face: number;
    target: THREE.RenderTarget | null;
    background: unknown;
    subjectVisible: boolean;
    autoUpdate: boolean;
    mapAutoUpdate: boolean | undefined;
    lightAutoUpdate: boolean;
    pruned: boolean;
    held: boolean;
    camera: THREE.Camera;
  }[] = [];
  let target: THREE.RenderTarget | null = null;
  let face = 0;
  const state = {
    subject: undefined as THREE.Object3D | undefined,
    light: undefined as THREE.DirectionalLight | undefined,
    pruned: false,
    held: false,
    releasedWith: undefined as
      | { target: THREE.RenderTarget | null; subjectVisible: boolean; pruned: boolean }
      | undefined,
  };
  const renderer: ReflectionProbeRenderer & { draws: typeof draws } = {
    draws,
    coordinateSystem: THREE.WebGLCoordinateSystem,
    shadowMap: { autoUpdate: true, needsUpdate: false },
    getRenderTarget: () => target,
    getActiveCubeFace: () => face,
    getActiveMipmapLevel: () => 0,
    setRenderTarget(next, nextFace = 0) {
      target = next;
      face = nextFace;
    },
    render(scene, camera) {
      draws.push({
        face,
        target,
        background: (scene as THREE.Scene).background,
        subjectVisible: state.subject?.visible ?? true,
        autoUpdate: (scene as THREE.Scene).matrixWorldAutoUpdate,
        mapAutoUpdate: renderer.shadowMap.autoUpdate,
        lightAutoUpdate: state.light?.shadow.autoUpdate ?? true,
        pruned: state.pruned,
        held: state.held,
        camera,
      });
    },
  };
  return { renderer, state };
}

function setup() {
  const { renderer, state } = fakeRenderer();
  const scene = new THREE.Scene();
  const light = new THREE.DirectionalLight();
  light.castShadow = true;
  scene.add(light);
  const subject = new THREE.Group();
  subject.position.set(10, 0, -4);
  scene.add(subject);
  const metal = new THREE.MeshStandardMaterial({ metalness: 0.95, roughness: 0.15 });
  const paint = new THREE.MeshStandardMaterial({ metalness: 0.1, roughness: 0.5 });
  const lacquer = new THREE.MeshPhysicalMaterial({ metalness: 0.1, roughness: 0.5, clearcoat: 1 });
  const glass = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0.12,
    roughness: 0.1,
  });
  const authored = new THREE.MeshStandardMaterial({ metalness: 1 });
  const ownMap = new THREE.Texture();
  authored.envMap = ownMap;
  for (const material of [metal, paint, lacquer, glass, authored])
    subject.add(new THREE.Mesh(new THREE.BoxGeometry(), material));
  scene.updateMatrixWorld(true);
  state.subject = subject;
  state.light = light;
  const background = new THREE.Texture();
  const cube = new THREE.RenderTarget(4, 4);
  const filtered = new THREE.Texture();
  const driver = { cubeTarget: vi.fn(() => cube), filter: vi.fn(() => filtered), dispose: vi.fn() };
  const prune = vi.fn(() => {
    state.pruned = true;
    return () => {
      state.pruned = false;
    };
  });
  const holdUnbuilt = vi.fn(() => {
    state.held = true;
    return () => {
      // Released last, with the scene the frame's again.
      state.releasedWith = {
        target: renderer.getRenderTarget(),
        subjectVisible: subject.visible,
        pruned: state.pruned,
      };
      state.held = false;
    };
  });
  const probe = new ReflectionProbe(renderer, scene, () => driver, {
    background: () => background,
    shadowLights: () => [light],
    prune,
    holdUnbuilt,
  });
  const view = new THREE.PerspectiveCamera();
  return {
    renderer,
    state,
    scene,
    subject,
    probe,
    view,
    driver,
    prune,
    holdUnbuilt,
    background,
    cube,
    filtered,
    light,
    materials: { metal, paint, lacquer, glass, authored, ownMap },
  };
}

describe('reflection probe', () => {
  it('picks metal, lacquer and clear glass, not matt paint', () => {
    expect(reflectsSurroundings(new THREE.MeshStandardMaterial({ metalness: 0.72 }))).toBe(true);
    expect(reflectsSurroundings(new THREE.MeshStandardMaterial({ metalness: 0.12 }))).toBe(false);
    expect(reflectsSurroundings(new THREE.MeshPhysicalMaterial({ clearcoat: 0.6 }))).toBe(true);
    expect(
      reflectsSurroundings(
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.12, roughness: 0.12 }),
      ),
    ).toBe(true);
    expect(reflectsSurroundings(new THREE.MeshBasicMaterial())).toBe(false);
  });

  it('draws one face every fourth frame around the subject, then hands the map over', () => {
    const {
      renderer,
      state,
      probe,
      subject,
      view,
      driver,
      holdUnbuilt,
      background,
      cube,
      filtered,
      scene,
      materials,
    } = setup();
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    expect(renderer.draws.map((draw) => draw.face)).toEqual([0, 1, 2, 3, 4, 5]);
    const reference = new THREE.CubeCamera(0.5, 350, new THREE.WebGLCubeRenderTarget(1));
    expect((renderer.draws[0]?.camera as THREE.PerspectiveCamera).fov).toBe(
      (reference.children[0] as THREE.PerspectiveCamera).fov,
    );
    reference.renderTarget.dispose();
    expect(driver.filter).toHaveBeenCalledTimes(1);
    expect(driver.filter).toHaveBeenCalledWith(cube.texture);
    for (const draw of renderer.draws) {
      expect(draw.target).toBe(cube);
      expect(draw.background).toBe(background);
      expect(draw.subjectVisible).toBe(false);
      expect(draw.autoUpdate).toBe(false);
      expect(draw.mapAutoUpdate).toBe(false);
      expect(draw.lightAutoUpdate).toBe(false);
      expect(draw.pruned).toBe(true);
      // Nothing drawn mid-face waits for a program built for the face's target.
      expect(draw.held).toBe(true);
      // From the subject's middle, with the near plane past whoever sits in it.
      expect(draw.camera.position.toArray()).toEqual([10, 1, -4]);
      expect((draw.camera as THREE.PerspectiveCamera).near).toBe(1.5);
    }
    expect(holdUnbuilt).toHaveBeenCalledTimes(6);
    expect(state.held).toBe(false);
    expect(state.releasedWith).toEqual({ target: null, subjectVisible: true, pruned: false });
    // All put back after each face.
    expect(renderer.getRenderTarget()).toBeNull();
    expect(scene.background).toBeNull();
    expect(subject.visible).toBe(true);
    expect(scene.matrixWorldAutoUpdate).toBe(true);
    expect(renderer.shadowMap.autoUpdate).toBe(true);
    expect(materials.metal.envMap).toBe(filtered);
    expect(materials.lacquer.envMap).toBe(filtered);
    expect(materials.glass.envMap).toBe(filtered);
    expect(materials.paint.envMap).toBeNull();
    expect(materials.authored.envMap).toBe(materials.ownMap);
    expect(probe.info).toMatchObject({ refreshes: 1, faces: 6, materials: 3 });
  });

  it('draws again when the subject moves, and every two seconds when it stands', () => {
    const { renderer, probe, subject, view } = setup();
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    expect(renderer.draws).toHaveLength(6);
    // Still: nothing more until two seconds after the map was finished.
    for (let frame = 21; frame < 120; frame++) probe.capture(frame / 60, view);
    expect(renderer.draws).toHaveLength(6);
    probe.capture(2.5, view);
    expect(renderer.draws).toHaveLength(7);
    for (let frame = 0; frame < 20; frame++) probe.capture(2.5 + (frame + 1) / 60, view);
    expect(renderer.draws).toHaveLength(12);
    // Moving: the next map a quarter second after the last, not two seconds.
    const finished = 2.5 + 20 / 60;
    subject.position.x += 1;
    subject.updateMatrixWorld(true);
    probe.capture(finished + 0.1, view);
    expect(renderer.draws).toHaveLength(12);
    probe.capture(finished + 0.3, view);
    expect(renderer.draws).toHaveLength(13);
  });

  it('publishes the fastest changing faces freshest, and restarts across a jump', () => {
    const { probe, renderer, subject, view, materials } = setup();
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let i = 0; i < 21; i++) probe.capture(i / 60, view);
    subject.position.z += 10;
    subject.updateMatrixWorld(true);
    for (let i = 0; i < 21; i++) probe.capture(1 + i / 60, view);
    expect(renderer.draws.slice(-6).map((d) => d.face)).toEqual([2, 4, 5, 3, 0, 1]);
    expect(probe.info.refreshes).toBe(2);
    subject.position.x += 10;
    subject.updateMatrixWorld(true);
    probe.capture(2, view);
    subject.position.x += 1000;
    subject.updateMatrixWorld(true);
    probe.capture(2.01, view);
    expect(materials.metal.envMap).toBeNull();
    for (let i = 1; i <= 20; i++) probe.capture(2.01 + i / 60, view);
    expect(renderer.draws.slice(-6).map((d) => d.face)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(probe.info.refreshes).toBe(3);
    expect(materials.metal.envMap).not.toBeNull();
  });

  it('keeps its map, and the cube under way, across a floating-origin rebase', () => {
    const { probe, renderer, scene, subject, view, materials } = setup();
    // As the renderer's world root: a rebase moves everything in the world by moving this group.
    const root = new THREE.Group();
    scene.add(root);
    root.add(subject);
    scene.updateMatrixWorld(true);
    const rebase = (meters: number): void => {
      root.position.x -= meters;
      root.updateMatrixWorld(true);
      probe.shiftOrigin(root, [-meters, 0, 0]);
    };
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    const map = materials.metal.envMap;
    expect(map).not.toBeNull();
    expect(probe.info.refreshes).toBe(1);
    // Earth moves its origin a kilometre at a time, past the probe's 350 m range. The subject is
    // still, so its map stands until the idle refresh: no restart, no faces drawn.
    rebase(1000);
    probe.capture(0.5, view);
    expect(materials.metal.envMap).toBe(map);
    expect(renderer.draws).toHaveLength(6);
    // A rebase between faces of the next map: the cube carries on, in the still subject's order,
    // and the map stays on the materials throughout.
    probe.capture(3, view);
    rebase(1000);
    for (let frame = 1; frame <= 20; frame++) {
      probe.capture(3 + frame / 60, view);
      expect(materials.metal.envMap).toBe(map);
    }
    expect(renderer.draws.slice(-6).map((draw) => draw.face)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(probe.info.refreshes).toBe(2);
  });

  it('ignores a rebase of a root its subject is not under', () => {
    const { probe, scene, subject, view, materials } = setup();
    const elsewhere = new THREE.Group();
    scene.add(elsewhere);
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    const map = materials.metal.envMap;
    // The subject stands in the scene itself, which the rebase did not move.
    probe.shiftOrigin(elsewhere, [-1000, 0, 0]);
    probe.capture(0.5, view);
    expect(materials.metal.envMap).toBe(map);
  });

  it('hands the materials back when the subject changes or goes', () => {
    const { probe, subject, view, materials } = setup();
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    expect(materials.metal.envMap).not.toBeNull();
    probe.setSubject(undefined);
    expect(materials.metal.envMap).toBeNull();
    expect(materials.glass.envMap).toBeNull();
    expect(materials.authored.envMap).toBe(materials.ownMap);
    expect(probe.info.materials).toBe(0);
  });

  it('shares one capture with a nearby subject and hands its materials back separately', () => {
    const { probe, subject, view, materials } = setup();
    const borrower = new THREE.Mesh(
      new THREE.BoxGeometry(),
      new THREE.MeshStandardMaterial({ metalness: 1 }),
    );
    const primary = { object: subject, center: [0, 1, 0] as [number, number, number], radius: 5 };
    probe.setSubject({ ...primary, companion: { ...primary, object: borrower } });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    expect(probe.info.faces).toBe(6);
    expect(borrower.material.envMap).toBe(materials.metal.envMap);
    expect(borrower.visible).toBe(true);
    probe.setSubject(primary);
    expect(borrower.material.envMap).toBeNull();
    expect(materials.metal.envMap).not.toBeNull();
    probe.dispose();
  });

  it('lets go of a material its subject no longer has', () => {
    const { probe, subject, view, materials } = setup();
    probe.setSubject({ object: subject, center: [0, 1, 0], radius: 5 });
    for (let frame = 0; frame < 21; frame++) probe.capture(frame / 60, view);
    const mesh = subject.children.find(
      (child) => (child as THREE.Mesh).material === materials.metal,
    ) as THREE.Mesh;
    const replaced = new THREE.MeshStandardMaterial({ metalness: 0.9 });
    mesh.material = replaced;
    probe.capture(3, view);
    for (let frame = 0; frame < 20; frame++) probe.capture(3 + (frame + 1) / 60, view);
    expect(materials.metal.envMap).toBeNull();
    expect(replaced.envMap).not.toBeNull();
  });

  it('waits while there is no sky map to stand behind the surroundings', () => {
    const { renderer } = fakeRenderer();
    const scene = new THREE.Scene();
    const subject = new THREE.Group();
    scene.add(subject);
    const driver = vi.fn();
    const probe = new ReflectionProbe(renderer, scene, driver as never, {
      background: () => undefined,
      shadowLights: () => [],
    });
    probe.setSubject({ object: subject, center: [0, 0, 0], radius: 2 });
    probe.capture(0, new THREE.Camera());
    expect(renderer.draws).toHaveLength(0);
    expect(driver).not.toHaveBeenCalled();
  });
});
