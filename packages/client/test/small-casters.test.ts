import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { InstanceBatch } from '../src/three/instance-batch';
import { SMALL_CASTER, SmallCasters, type SmallCastersView } from '../src/three/small-casters';

/** [x, y, z, width, height, depth] */
type Placed = readonly [number, number, number, number, number, number];

const unitBox = (): THREE.BufferGeometry => new THREE.BoxGeometry(1, 1, 1);
/** A model that stands on its origin, as a shrub or a rack does. */
const standing = (): THREE.BufferGeometry => unitBox().translate(0, 0.5, 0);

function batch(geometry: THREE.BufferGeometry, placed: readonly Placed[]): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial(), placed.length);
  const matrix = new THREE.Matrix4();
  for (const [i, [x, y, z, width, height, depth]] of placed.entries())
    mesh.setMatrixAt(i, matrix.makeScale(width, height, depth).setPosition(x, y, z));
  mesh.userData[SMALL_CASTER] = true;
  return mesh;
}

/** A renderer whose shadow pass notes where what casts stands (its x), for the near map and others. */
function rig() {
  const scene = new THREE.Scene();
  const world = scene.add(new THREE.Group()).children[0] as THREE.Group;
  const sun = new THREE.DirectionalLight();
  const nearLight = new THREE.DirectionalLight();
  const camera = new THREE.PerspectiveCamera();
  let given: number[] = [];
  let fail = false;
  const shadowMap = {
    render(_lights: THREE.Light[], root: THREE.Object3D, _camera: THREE.Camera): void {
      given = [];
      const at = new THREE.Matrix4();
      root.traverseVisible((object) => {
        const mesh = object as InstanceBatch;
        if (!mesh.isMesh || !mesh.castShadow) return;
        if (!mesh.isInstancedMesh) {
          given.push(mesh.matrixWorld.elements[12] as number);
          return;
        }
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, at);
          given.push(at.premultiply(mesh.matrixWorld).elements[12] as number);
        }
      });
      if (fail) throw new Error('lost');
    },
  };
  const casters = new SmallCasters();
  casters.install({ shadowMap } as unknown as THREE.WebGLRenderer, nearLight);
  const groups: THREE.Object3D[] = [];
  const pass = (light: THREE.Light): number[] => {
    shadowMap.render([light], scene, camera);
    return given.map((x) => Math.round(x * 10) / 10).sort((a, b) => a - b);
  };
  return {
    scene,
    world,
    casters,
    groups,
    failing: (value: boolean) => {
      fail = value;
    },
    /** A tile standing `x` meters east. */
    tile(x: number, ...content: THREE.Object3D[]): THREE.Group {
      const group = new THREE.Group();
      group.position.x = x;
      group.add(...content);
      world.add(group);
      scene.updateMatrixWorld(true);
      groups.push(group);
      return group;
    },
    update: (next: SmallCastersView | undefined, now: number) =>
      casters.update(scene, groups, next, now),
    near: () => pass(nearLight),
    street: () => pass(sun),
  };
}

/**
 * A map of 1.4 cm texels to 14 m around the camera, and one of 10 cm to 100 m. The sun is in the
 * south: along x, what a map takes in is as wide as the map, its slack and the thing's height.
 */
function view(x = 0, overrides: Partial<SmallCastersView> = {}): SmallCastersView {
  const eye = new THREE.Vector3(x, 1.7, 0);
  return {
    direction: new THREE.Vector3(0, 0.9, 0.3).normalize(),
    eye,
    near: { center: eye.clone(), radius: 14, mapSize: 2048 },
    street: { center: eye.clone(), radius: 100, mapSize: 2048 },
    worldOrigin: [0, 0, 0],
    ...overrides,
  };
}

describe('small shadow casters', () => {
  it('gives each map what stands near enough and is wide enough to show in it', () => {
    const r = rig();
    // A tile 5 m east: posts, a wire, and models that stand on the ground.
    r.tile(
      5,
      batch(unitBox(), [
        [0, 2, 0, 0.12, 4, 0.12],
        [60, 2, 0, 0.12, 4, 0.12],
        [400, 2, 0, 0.12, 4, 0.12],
        [2, 6, 0, 0.03, 0.03, 20],
      ]),
      batch(standing(), [
        [1, 0, 0, 2, 0.1, 2],
        [3, 0, 0, 0.8, 0.5, 0.8],
        // Half a meter tall: 40 m off it is a few pixels.
        [80, 0, 0, 0.8, 0.5, 0.8],
      ]),
    );
    r.update(view(), 0);
    // The post, the wire and the shrub, and never the mat of leaves.
    expect(r.near()).toEqual([5, 7, 8]);
    expect(r.street()).toEqual([5, 8, 65]);
    expect(r.casters.info).toMatchObject({
      near: { draws: 2, instances: 3, triangles: 36 },
      street: { draws: 2, instances: 3, triangles: 36 },
      builds: 1,
    });
    r.casters.dispose();
  });

  it('is in the scene for the shadow pass alone', () => {
    const r = rig();
    r.tile(0, batch(unitBox(), [[2, 2, 0, 0.12, 4, 0.12]]));
    r.update(view(), 0);
    const before = [...r.scene.children];
    expect(r.near()).toEqual([2]);
    expect(r.scene.children).toEqual(before);
    r.failing(true);
    expect(() => r.near()).toThrow('lost');
    expect(r.scene.children).toEqual(before);
    r.failing(false);
    // Let go of, the pass draws the scene as it stands.
    r.casters.dispose();
    expect(r.near()).toEqual([]);
  });

  it('leaves out what is hidden, not marked, or cast as it stands', () => {
    const r = rig();
    const post: Placed = [2, 2, 0, 0.12, 4, 0.12];
    const unmarked = batch(unitBox(), [post]);
    delete unmarked.userData[SMALL_CASTER];
    const own = batch(unitBox(), [[4, 2, 0, 0.12, 4, 0.12]]);
    own.castShadow = true;
    const hidden = batch(unitBox(), [post]);
    hidden.visible = false;
    r.tile(0, unmarked, own, hidden);
    r.tile(0, batch(unitBox(), [post])).visible = false;
    // A mesh that is no batch is drawn whole.
    const sign = new THREE.Mesh(unitBox(), new THREE.MeshStandardMaterial());
    sign.userData[SMALL_CASTER] = true;
    sign.position.x = 6;
    r.tile(0, sign);
    r.update(view(), 0);
    expect(r.near()).toEqual([4, 6]);
    expect(r.casters.info.near).toMatchObject({ draws: 1, instances: 1 });
    r.casters.dispose();
  });

  it('is made again when it has to be, and otherwise a few times a second for what changed', () => {
    const r = rig();
    const posts = batch(
      unitBox(),
      Array.from({ length: 40 }, (_, i): Placed => [i * 5, 2, 0, 0.12, 4, 0.12]),
    );
    r.tile(0, posts);
    r.update(view(), 0);
    expect(r.near()).toEqual([0, 5, 10, 15, 20, 25]);
    const builds = (): number => r.casters.info.builds;
    // A still camera, and one that moves inside what was gathered.
    r.update(view(), 100);
    r.update(view(6), 1_000);
    expect(builds()).toBe(1);
    r.update(view(30), 1_010);
    expect(builds()).toBe(2);
    expect(r.near()).toEqual([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    // A tile that streams in waits its turn.
    const second = r.tile(1, batch(unitBox(), [[30, 2, 0, 0.12, 4, 0.12]]));
    r.update(view(30), 1_100);
    expect(builds()).toBe(2);
    r.update(view(30), 1_300);
    expect(builds()).toBe(3);
    expect(r.near()).toContain(31);
    // One that leaves takes its buffers with it: its copies go before the next map is drawn.
    second.removeFromParent();
    r.groups.pop();
    r.update(view(30), 1_310);
    expect(builds()).toBe(4);
    expect(r.near()).not.toContain(31);
    // A rebased origin moves everything the copies were taken from.
    r.world.position.x -= 30;
    r.scene.updateMatrixWorld(true);
    r.update(view(0, { worldOrigin: [30, 0, 0] }), 1_320);
    expect(builds()).toBe(5);
    expect(r.near()).toEqual([-25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25]);
    // Instances written again.
    posts.setMatrixAt(6, new THREE.Matrix4().makeScale(0.12, 4, 0.12).setPosition(31, 2, 0));
    posts.instanceMatrix.needsUpdate = true;
    r.update(view(0, { worldOrigin: [30, 0, 0] }), 1_600);
    expect(r.near()).toEqual([-25, -20, -15, -10, -5, 1, 5, 10, 15, 20, 25]);
    r.casters.dispose();
  });

  it('gives nothing to a map too coarse for it, or without a sun', () => {
    const r = rig();
    r.tile(0, batch(unitBox(), [[2, 2, 0, 0.5, 4, 0.5]]));
    const eye = new THREE.Vector3(0, 60, 0);
    // From the air: 40 cm a texel, and no near map.
    const high: SmallCastersView = {
      direction: new THREE.Vector3(0, 1, 0),
      eye,
      street: { center: eye, radius: 400, mapSize: 2048 },
      worldOrigin: [0, 0, 0],
    };
    r.update(high, 0);
    expect(r.street()).toEqual([]);
    expect(r.casters.info.builds).toBe(0);
    r.update(view(), 10);
    expect(r.street()).toEqual([2]);
    r.update(undefined, 20);
    expect(r.street()).toEqual([]);
    expect(r.casters.info.street).toEqual({ draws: 0, instances: 0, triangles: 0 });
    r.casters.dispose();
  });
});
