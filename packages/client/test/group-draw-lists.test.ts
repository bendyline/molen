import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GroupDrawLists } from '../src/three/group-draw-lists';
import { RENDER_BOUNDS_STALE, RENDER_MATRICES_STALE } from '../src/three/render-bounds';

type Pushed = [
  object: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  groupOrder: number,
  z: number,
  group: unknown,
];

/**
 * A scene with one render group 1 km ahead of a camera at the origin, and just enough of three's
 * renderer: the render list a frame fills. `frame` plays one frame as the renderer does: the
 * group is taken or left to three, three's walk reaches the stand-in, and (when three walks the
 * group) lists the meshes of it that are on show and in view.
 */
function world() {
  const scene = new THREE.Scene();
  const parent = new THREE.Group();
  parent.matrixAutoUpdate = false;
  scene.add(parent);
  const group = new THREE.Group();
  group.matrixAutoUpdate = false;
  group.position.set(0, 0, -1000);
  group.updateMatrix();
  parent.add(group);
  const camera = new THREE.PerspectiveCamera(60, 1.6, 1, 100_000);
  camera.updateMatrixWorld();
  const list = {
    opaque: [] as { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[],
    transmissive: [] as { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[],
    transparent: [] as { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[],
    pushed: [] as Pushed[],
    push(...args: Pushed) {
      this.pushed.push(args);
    },
  };
  const renderer = { renderLists: { get: () => list } } as unknown as THREE.WebGLRenderer;
  const lists = new GroupDrawLists(renderer, scene);
  const standIn = scene.children.find(
    (child) => child.name === 'molen:group-draw-lists',
  ) as THREE.LOD;
  const bounds = new THREE.Box3(new THREE.Vector3(-50, 0, -1050), new THREE.Vector3(50, 20, -950));
  const frustum = new THREE.Frustum();
  let now = 0;
  const mesh = (
    x: number,
    z = 0,
    material: THREE.Material | THREE.Material[] = solid,
  ): THREE.Mesh => {
    const made = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), material);
    made.matrixAutoUpdate = false;
    made.position.set(x, 5, z);
    made.updateMatrix();
    group.add(made);
    return made;
  };
  const solid = new THREE.MeshBasicMaterial();
  /** What three's own walk would list of the group: its meshes on show, in view. */
  const walked = (): THREE.Mesh[] => {
    frustum.setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    const found: THREE.Mesh[] = [];
    group.traverseVisible((object) => {
      const candidate = object as THREE.Mesh;
      if (!candidate.isMesh) return;
      const materials = Array.isArray(candidate.material)
        ? candidate.material
        : [candidate.material];
      if (!materials.some((material) => material.visible)) return;
      if (!candidate.frustumCulled || frustum.intersectsObject(candidate)) found.push(candidate);
    });
    return found;
  };
  const frame = (advance = 16): { taken: boolean; pushed: Pushed[] } => {
    now += advance;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    for (const source of [list.opaque, list.transmissive, list.transparent]) source.length = 0;
    list.pushed.length = 0;
    lists.begin(camera, now);
    const taken = lists.take(group, bounds);
    // Hidden from three for the walk, as the renderer hides it.
    if (taken) group.visible = false;
    standIn.update(camera);
    if (!taken)
      for (const object of walked()) {
        const transparent = (object.material as THREE.Material).transparent === true;
        (transparent ? list.transparent : list.opaque).push({ object, geometry: object.geometry });
      }
    lists.finish();
    group.visible = true;
    return { taken, pushed: [...list.pushed] };
  };
  return { scene, parent, group, camera, list, lists, standIn, bounds, mesh, solid, frame };
}

describe('GroupDrawLists', () => {
  it('walks a group once, then lists its draws again without three', () => {
    const w = world();
    const a = w.mesh(-20);
    const b = w.mesh(20);
    // Nothing is known of the group: three walks it, and what it listed is kept.
    expect(w.frame()).toEqual({ taken: false, pushed: [] });
    expect(w.lists.info).toMatchObject({ groups: 1, listed: 0, kept: 1, changed: 1 });
    const second = w.frame();
    expect(second.taken).toBe(true);
    expect(second.pushed.map((push) => push[0])).toEqual([a, b]);
    expect(second.pushed[0]?.slice(1, 4)).toEqual([a.geometry, w.solid, 0]);
    expect(second.pushed[0]?.[5]).toBeNull();
    expect(w.lists.info).toMatchObject({ groups: 1, listed: 1, draws: 2, kept: 0 });
    // The depth three sorts by: the bounds' center through projection and view.
    const center = (a.geometry.boundingSphere as THREE.Sphere).center
      .clone()
      .applyMatrix4(a.matrixWorld);
    const projected = new THREE.Vector4(center.x, center.y, center.z, 1).applyMatrix4(
      new THREE.Matrix4().multiplyMatrices(w.camera.projectionMatrix, w.camera.matrixWorldInverse),
    );
    expect(second.pushed[0]?.[4]).toBeCloseTo(projected.z, 6);
  });

  it('culls a kept list against the view of the frame, and has three draw what it never has', () => {
    const w = world();
    const ahead = w.mesh(0);
    // Far off to the side: on show, but outside the view three walked the group for.
    const aside = w.mesh(5000);
    w.frame();
    expect(w.frame().pushed.map((push) => push[0])).toEqual([ahead]);
    // The camera turns to it. Three has never drawn it, so its buffers are not uploaded: three
    // walks the group this frame, and from the next both are listed as the view has them.
    w.camera.lookAt(5000, 5, -1000);
    const turned = w.frame();
    expect(turned).toEqual({ taken: false, pushed: [] });
    expect(w.lists.info).toMatchObject({ unlisted: 1, kept: 1 });
    expect(w.frame().pushed.map((push) => push[0])).toEqual([aside]);
    w.camera.lookAt(0, 0, -1000);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([ahead]);
  });

  it('has three walk the group again after half a second or so, and as the camera moves', () => {
    const w = world();
    w.mesh(0);
    w.frame();
    expect(w.frame().taken).toBe(true);
    expect(w.frame(300).taken).toBe(true);
    // Past the longest a list stands (a group's share of half a second is at most 5/4 of it).
    expect(w.frame(400).taken).toBe(false);
    expect(w.lists.info).toMatchObject({ due: 1, kept: 1 });
    expect(w.frame().taken).toBe(true);
    // 3% of the distance to the group (950 m to its bounds): 20 m is within it, 40 m is not.
    w.camera.position.set(20, 0, 0);
    expect(w.frame().taken).toBe(true);
    w.camera.position.set(40, 0, 0);
    expect(w.frame().taken).toBe(false);
    expect(w.lists.info.due).toBe(1);
    expect(w.frame().taken).toBe(true);
  });

  it('leaves a group within 250 m to three every frame', () => {
    const w = world();
    w.mesh(0);
    w.camera.position.set(0, 0, -800);
    for (let i = 0; i < 3; i++) {
      expect(w.frame().taken).toBe(false);
      expect(w.lists.info).toMatchObject({ near: 1, kept: 0 });
    }
    // Farther off again: one walk to keep a list, then it is used.
    w.camera.position.set(0, 0, 0);
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
  });

  it.each([
    [
      'its owner added content',
      (w: ReturnType<typeof world>) => (w.group.userData[RENDER_MATRICES_STALE] = true),
    ],
    [
      'its content changed size',
      (w: ReturnType<typeof world>) => (w.group.userData[RENDER_BOUNDS_STALE] = true),
    ],
    [
      'what is above it moved',
      (w: ReturnType<typeof world>) => {
        w.parent.position.set(0, 0, 5);
        w.parent.updateMatrix();
      },
    ],
    ['the world origin moved', (w: ReturnType<typeof world>) => w.lists.reset()],
    [
      'the lens changed',
      (w: ReturnType<typeof world>) => {
        w.camera.fov = 30;
        w.camera.updateProjectionMatrix();
      },
    ],
    ['the camera shows other layers', (w: ReturnType<typeof world>) => w.camera.layers.enable(3)],
  ])('has three walk the group at once when %s', (_what, change) => {
    const w = world();
    w.mesh(0);
    w.frame();
    expect(w.frame().taken).toBe(true);
    change(w);
    expect(w.frame().taken).toBe(false);
    expect(w.lists.info).toMatchObject({ changed: 1, kept: 1 });
    // The owner (or the walk) clears its flags, as the terrain stream and three do.
    w.group.userData[RENDER_MATRICES_STALE] = false;
    w.group.userData[RENDER_BOUNDS_STALE] = false;
    w.group.matrixWorldNeedsUpdate = false;
    expect(w.frame().taken).toBe(true);
  });

  it('has three walk a group that a walk above it passed by while it was hidden', () => {
    const w = world();
    w.mesh(0);
    w.frame();
    expect(w.frame().taken).toBe(true);
    // As the terrain stream's tiles record a forced walk (a move above them) made while they
    // were out of three's sight: nothing under the group has its new place yet.
    w.lists.begin(w.camera, 48);
    w.group.matrixWorldNeedsUpdate = true;
    expect(w.lists.take(w.group, w.bounds)).toBe(false);
    w.lists.finish();
    expect(w.lists.info).toMatchObject({ changed: 1, kept: 1 });
  });

  it('has three walk a group whose buffers were written to, until three has uploaded them', () => {
    const w = world();
    const surface = w.mesh(0);
    const signals = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), w.solid, 2);
    signals.matrixAutoUpdate = false;
    w.group.add(signals);
    w.frame();
    expect(w.frame().taken).toBe(true);
    // A surface morphing into place rewrites its positions every frame: only three's walk
    // uploads them, so the group is three's for as long as that goes on.
    for (let i = 0; i < 3; i++) {
      (surface.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      expect(w.frame().taken).toBe(false);
      expect(w.lists.info).toMatchObject({ changed: 1, kept: 1 });
    }
    expect(w.frame().taken).toBe(true);
    // Likewise an instanced mesh's matrices and colors (signal lenses changing), and an index.
    signals.instanceMatrix.needsUpdate = true;
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
    (surface.geometry.index as THREE.BufferAttribute).needsUpdate = true;
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
  });

  it('ends a list with any geometry or instanced mesh it draws', () => {
    const w = world();
    const plain = w.mesh(-20);
    const instanced = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 5, 5), w.solid, 4);
    instanced.matrixAutoUpdate = false;
    instanced.position.set(20, 0, 0);
    instanced.updateMatrix();
    w.group.add(instanced);
    w.frame();
    expect(w.frame().pushed).toHaveLength(2);
    // A disposed geometry has no buffers: drawn from the list, three would fail on it.
    plain.geometry.dispose();
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
    // An instanced mesh's own buffers go with the mesh's dispose event.
    instanced.dispose();
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
  });

  it('does not draw a disposed geometry from a list until three has drawn it again', () => {
    const w = world();
    const ahead = w.mesh(0);
    const aside = w.mesh(5000);
    // Both drawn by three, one view each.
    w.frame();
    w.camera.lookAt(5000, 5, -1000);
    w.frame();
    w.frame();
    w.camera.lookAt(0, 0, -1000);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([ahead]);
    // Disposed while out of view: three walks the group, but does not draw it from here.
    aside.geometry.dispose();
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
    // Back in view it is three's to draw first again.
    w.camera.lookAt(5000, 5, -1000);
    expect(w.frame().taken).toBe(false);
    expect(w.lists.info.unlisted).toBe(1);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([aside]);
  });

  it.each([
    [
      'a part that moves itself',
      (w: ReturnType<typeof world>) => {
        const door = w.mesh(10);
        door.matrixAutoUpdate = true;
      },
    ],
    [
      'a skinned mesh',
      (w: ReturnType<typeof world>) => {
        const skinned = new THREE.SkinnedMesh(new THREE.BoxGeometry(), w.solid);
        skinned.matrixAutoUpdate = false;
        skinned.frustumCulled = false;
        w.group.add(skinned);
      },
    ],
    [
      'a light',
      (w: ReturnType<typeof world>) => {
        const light = new THREE.PointLight();
        light.matrixAutoUpdate = false;
        w.group.add(light);
      },
    ],
    [
      'a sprite',
      (w: ReturnType<typeof world>) => {
        const sprite = new THREE.Sprite();
        sprite.matrixAutoUpdate = false;
        w.group.add(sprite);
      },
    ],
    [
      'a morphed mesh',
      (w: ReturnType<typeof world>) => {
        w.mesh(10).morphTargetInfluences = [0];
      },
    ],
  ])('keeps no list of a group that holds %s', (_what, add) => {
    const w = world();
    w.mesh(0);
    add(w);
    for (let i = 0; i < 3; i++) {
      expect(w.frame().taken).toBe(false);
      expect(w.lists.info).toMatchObject({ kept: 0, walkedForParts: 1 });
    }
  });

  it('keeps what is on show as three lists it: hidden parts out, materials by geometry group', () => {
    const w = world();
    const front = new THREE.MeshBasicMaterial();
    const back = new THREE.MeshBasicMaterial();
    const shown = w.mesh(-20);
    const hidden = w.mesh(0);
    hidden.visible = false;
    const two = w.mesh(20, 0, [front, back]);
    two.geometry.clearGroups();
    two.geometry.addGroup(0, 6, 0);
    two.geometry.addGroup(6, 30, 1);
    // A layer whose order its draws carry, as three's walk hands a group's down.
    const layer = new THREE.Group();
    layer.matrixAutoUpdate = false;
    layer.renderOrder = 7;
    w.group.add(layer);
    const ordered = new THREE.Mesh(shown.geometry, w.solid);
    ordered.matrixAutoUpdate = false;
    layer.add(ordered);
    // On other layers than the camera's: walked through, not drawn.
    const masked = w.mesh(40);
    masked.layers.set(5);
    w.frame();
    const pushed = w.frame().pushed;
    expect(pushed.map((push) => [push[0], push[2], push[3]])).toEqual([
      [shown, w.solid, 0],
      [two, front, 0],
      [two, back, 0],
      [ordered, w.solid, 7],
    ]);
    expect(pushed[1]?.[5]).toBe(two.geometry.groups[0]);
    expect(pushed[2]?.[5]).toBe(two.geometry.groups[1]);
  });

  it('draws nothing with a hidden material, and waits for nothing three would not draw', () => {
    const w = world();
    const glow = new THREE.MeshBasicMaterial({ visible: false });
    const lit = w.mesh(0);
    const dark = w.mesh(20, 0, glow);
    // Three lists nothing with a hidden material, so it never draws `dark`: that does not keep
    // the group from its list.
    w.frame();
    expect(w.frame().pushed.map((push) => push[0])).toEqual([lit]);
    // Shown (night falls): three must draw it first.
    glow.visible = true;
    expect(w.frame().taken).toBe(false);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([lit, dark]);
    // Hidden again: left out of the frame at once, with no walk.
    glow.visible = false;
    const after = w.frame();
    expect(after.taken).toBe(true);
    expect(after.pushed.map((push) => push[0])).toEqual([lit]);
  });

  it('goes on drawing an object hidden since the walk until three walks the group again', () => {
    const w = world();
    const near = w.mesh(-20);
    const far = w.mesh(20);
    w.frame();
    // A level of detail changed hands outside three's walk: what replaces `near` is not in the
    // list, so the list stays whole rather than draw neither.
    near.visible = false;
    expect(w.frame().pushed.map((push) => push[0])).toEqual([near, far]);
    expect(w.frame(700).taken).toBe(false);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([far]);
  });

  it('counts what three drew see-through as drawn too', () => {
    const w = world();
    const water = w.mesh(0, 0, new THREE.MeshBasicMaterial({ transparent: true }));
    w.frame();
    expect(w.list.transparent).toHaveLength(1);
    expect(w.frame().pushed.map((push) => push[0])).toEqual([water]);
  });

  it('lists once a frame, for the camera the frame is drawn with', () => {
    const w = world();
    w.mesh(0);
    w.frame();
    w.frame();
    // Outside a frame (a warm-up choosing levels of detail reaches the stand-in too): nothing.
    w.list.pushed.length = 0;
    w.standIn.update(w.camera);
    expect(w.list.pushed).toHaveLength(0);
    // In a frame: a pass for some other camera lists nothing, and the frame's own lists once.
    w.lists.begin(w.camera, 48);
    expect(w.lists.take(w.group, w.bounds)).toBe(true);
    expect(w.lists.lists(w.group)).toBe(true);
    w.standIn.update(new THREE.PerspectiveCamera());
    expect(w.list.pushed).toHaveLength(0);
    w.standIn.update(w.camera);
    expect(w.list.pushed).toHaveLength(1);
    w.standIn.update(w.camera);
    expect(w.list.pushed).toHaveLength(1);
    w.lists.finish();
    expect(w.lists.lists(w.group)).toBe(false);
  });

  it('lets go of a group that leaves the scene, and of the scene when disposed', () => {
    const w = world();
    w.mesh(0);
    w.frame();
    expect(w.frame().taken).toBe(true);
    w.lists.forget(w.group);
    expect(w.frame().taken).toBe(false);
    expect(w.frame().taken).toBe(true);
    w.lists.dispose();
    expect(w.scene.children).not.toContain(w.standIn);
  });
});
