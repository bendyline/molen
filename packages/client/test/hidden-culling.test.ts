import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  HiddenCulling,
  RENDER_SOLIDS,
  type RenderSolids,
  solidSize,
} from '../src/three/hidden-culling';
import { partitionIndex, RENDER_PARTS, type RenderParts } from '../src/three/render-parts';

/** Pixels in the frame's height. */
const HEIGHT = 1000;

type Point = [number, number];
interface Prism {
  ring: Point[];
  bottom: number;
  top: number;
  clear?: number;
  courtyard?: boolean;
}

function pack(prisms: Prism[], seeThrough?: (solid: number) => boolean): RenderSolids {
  const solids = prisms.map(({ ring, bottom, top, clear, courtyard }) => {
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2,
      z = (Math.min(...zs) + Math.max(...zs)) / 2;
    const radius = Math.max(...ring.map((p) => Math.hypot(p[0] - x, p[1] - z)));
    return {
      size: solidSize(top - bottom, radius),
      numbers: [bottom, top, clear ?? bottom, x, z, radius, courtyard ? 0 : 1, ...ring.flat()],
    };
  });
  solids.sort((a, b) => b.size - a.size);
  const data: number[] = [];
  const starts = [0];
  for (const { numbers } of solids) {
    data.push(...numbers);
    starts.push(data.length);
  }
  return {
    data: Float32Array.from(data),
    starts: Uint32Array.from(starts),
    ...(seeThrough ? { seeThrough } : {}),
  };
}

const block = (x0: number, z0: number, x1: number, z1: number, top: number, bottom = 0): Prism => ({
  ring: [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ],
  bottom,
  top,
});

function setting(prisms: Prism[], seeThrough?: (solid: number) => boolean) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  const holder = new THREE.Group();
  holder.userData[RENDER_SOLIDS] = pack(prisms, seeThrough);
  group.add(holder);
  scene.add(group);
  scene.updateMatrixWorld();
  return { scene, group, holder };
}

function camera(at: [number, number, number], to: [number, number, number], aspect = 1.6) {
  const lens = new THREE.PerspectiveCamera(60, aspect, 0.1, 10_000);
  lens.position.set(...at);
  lens.lookAt(...to);
  lens.updateMatrixWorld();
  return lens;
}

/** A pass whose solids have stood long enough to hide things. */
function pass(lens: THREE.PerspectiveCamera, group: THREE.Object3D): HiddenCulling {
  const culling = new HiddenCulling();
  culling.begin(lens, [group], 0, HEIGHT);
  culling.begin(lens, [group], 1000, HEIGHT);
  return culling;
}

const box = (x: number, y: number, z: number, half: number) =>
  new THREE.Box3(
    new THREE.Vector3(x - half, y - half, z - half),
    new THREE.Vector3(x + half, y + half, z + half),
  );

const listOf = (items: unknown[]) => ({
  opaque: items,
  transmissive: [] as unknown[],
  transparent: [] as unknown[],
});
const item = (object: THREE.Mesh, group: unknown = null) => {
  object.geometry.computeBoundingBox();
  object.geometry.computeBoundingSphere();
  object.updateMatrixWorld();
  return {
    id: object.id,
    object,
    geometry: object.geometry,
    material: object.material,
    groupOrder: 0,
    renderOrder: 0,
    z: 0,
    group,
  };
};

describe('HiddenCulling', () => {
  it('hides what a wall covers and keeps what it does not', () => {
    const { group } = setting([block(-20, -30, 20, -20, 15)]);
    const culling = pass(camera([0, 1.7, 0], [0, 1.7, -10]), group);
    expect(culling.hides(box(0, 2, -60, 2))).toBe(true);
    // In front of it, above it, beside it, and the solid's own bounds.
    expect(culling.hides(box(0, 2, -10, 2))).toBe(false);
    expect(culling.hides(box(0, 60, -60, 4))).toBe(false);
    expect(culling.hides(box(70, 2, -60, 4))).toBe(false);
    expect(culling.hides(new THREE.Box3().setFromArray([-20, 0, -30, 20, 15, -20]))).toBe(false);
  });

  it('keeps what shows through a gap between two houses', () => {
    const { group } = setting([block(-20, -30, -0.6, -20, 15), block(0.6, -30, 20, -20, 15)]);
    const culling = pass(camera([0, 1.7, 0], [0, 1.7, -10]), group);
    expect(culling.hides(box(0, 2, -60, 2))).toBe(false);
    expect(culling.hides(box(-14, 2, -60, 2))).toBe(true);
  });

  it('hides nothing from inside a solid, and what a roof hides from above it', () => {
    const { group } = setting([block(-10, -10, 10, 10, 12)]);
    expect(pass(camera([0, 2, 0], [0, 2, -10]), group).hides(box(0, 2, -60, 1))).toBe(false);
    const high = pass(camera([0, 40, 40], [0, 0, 0]), group);
    expect(high.hides(box(0, 2, -13, 1.5))).toBe(true);
    expect(high.hides(box(0, 2, -40, 1.5))).toBe(false);
  });

  it('keeps what stands in a courtyard, seen from above, and hides what is behind the building', () => {
    const lens = camera([0, 60, 40], [0, 0, 0]);
    const tree = box(0, 4, 0, 2);
    const roofed = block(-20, -20, 20, 20, 12);
    expect(pass(lens, setting([roofed]).group).hides(tree)).toBe(true);
    const open = pass(lens, setting([{ ...roofed, courtyard: true }]).group);
    expect(open.hides(tree)).toBe(false);
    expect(open.hides(box(0, 2, -26, 1.5))).toBe(true);
  });

  it('sees through a shop with its rooms shown, below the height it is whole from', () => {
    let open = false;
    const shop = { ...block(-20, -30, 20, -20, 15), clear: 3 };
    const { group } = setting([shop], () => open);
    const lens = camera([0, 1.7, 0], [0, 1.7, -10]);
    expect(pass(lens, group).hides(box(0, 1, -60, 0.8))).toBe(true);
    open = true;
    expect(pass(lens, group).hides(box(0, 1, -60, 0.8))).toBe(false);
    expect(pass(lens, group).hides(box(0, 16, -60, 2))).toBe(true);
  });

  it('waits for a solid to have stood, and drops one hidden or gone', () => {
    const { group, holder } = setting([block(-20, -30, 20, -20, 15)]);
    const lens = camera([0, 1.7, 0], [0, 1.7, -10]);
    const behind = box(0, 2, -60, 2);
    const culling = new HiddenCulling();
    culling.begin(lens, [group], 0, HEIGHT);
    expect(culling.hides(behind)).toBe(false);
    culling.begin(lens, [group], 700, HEIGHT);
    expect(culling.hides(behind)).toBe(true);
    holder.visible = false;
    culling.begin(lens, [group], 710, HEIGHT);
    expect(culling.hides(behind)).toBe(false);
    holder.visible = true;
    culling.begin(lens, [group], 720, HEIGHT);
    expect(culling.hides(behind)).toBe(false);
    culling.begin(lens, [group], 1400, HEIGHT);
    expect(culling.hides(behind)).toBe(true);
    holder.removeFromParent();
    culling.begin(lens, [group], 1410, HEIGHT);
    expect(culling.hides(behind)).toBe(false);
  });

  it('never hides anything a line of sight reaches', () => {
    // A street grid of odd-shaped blocks seen from many places, against lines of sight to points
    // of each box.
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const prisms: Prism[] = [];
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) {
        const x = i * 30 + 6 + random() * 3,
          z = j * 30 + 6 + random() * 3,
          w = 12 + random() * 8,
          d = 12 + random() * 8,
          top = 4 + random() * 30;
        prisms.push(
          random() < 0.5
            ? block(x, z, x + w, z + d, top)
            : {
                // An L: a wall that faces away can stand in front of one that faces the camera.
                ring: [
                  [x, z],
                  [x + w, z],
                  [x + w, z + d * 0.4],
                  [x + w * 0.4, z + d * 0.4],
                  [x + w * 0.4, z + d],
                  [x, z + d],
                ],
                bottom: 0,
                top,
              },
        );
      }
    const { group } = setting(prisms);
    const solid = new THREE.Group();
    for (const { ring, top } of prisms) {
      const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, z)));
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: top, bevelEnabled: false });
      // The shape's plane is x, z; its depth runs up.
      geometry.applyMatrix4(
        new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1),
      );
      solid.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
    }
    solid.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const point = new THREE.Vector3();
    let hidden = 0;
    for (let view = 0; view < 24; view++) {
      const at: [number, number, number] = [
        Math.round(random() * 6 - 3) * 30 + 2,
        view % 3 === 0 ? 45 + random() * 60 : 1.7,
        Math.round(random() * 6 - 3) * 30 + 2,
      ];
      const heading = random() * Math.PI * 2;
      const down = view % 3 === 0 ? -0.7 : 0;
      const lens = camera(at, [at[0] + Math.cos(heading), at[1] + down, at[2] + Math.sin(heading)]);
      // Banked, as an aircraft's view is.
      if (view % 4 === 0) {
        lens.rotateZ(0.5);
        lens.updateMatrixWorld();
      }
      const culling = pass(lens, group);
      const eye = new THREE.Vector3(...at);
      const frustum = new THREE.Frustum().setFromProjectionMatrix(
        new THREE.Matrix4().multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse),
      );
      for (let k = 0; k < 40; k++) {
        const half = 0.5 + random() * 3;
        const target = box(random() * 220 - 110, half + 0.1, random() * 220 - 110, half);
        if (!culling.hides(target)) continue;
        hidden++;
        for (let corner = 0; corner < 9; corner++) {
          point.set(
            corner & 1 ? target.max.x : target.min.x,
            corner & 2 ? target.max.y : target.min.y,
            corner & 4 ? target.max.z : target.min.z,
          );
          if (corner === 8) target.getCenter(point);
          if (!frustum.containsPoint(point)) continue;
          const distance = point.distanceTo(eye);
          ray.set(eye, point.clone().sub(eye).normalize());
          ray.far = distance - 1e-3;
          expect(ray.intersectObject(solid, true).length).toBeGreaterThan(0);
        }
      }
    }
    expect(hidden).toBeGreaterThan(120);
  }, 20_000);

  it('leaves hidden draws out of the list, and keeps what is drawn over everything', () => {
    const { group } = setting([block(-20, -30, 20, -20, 15)]);
    const culling = pass(camera([0, 1.7, 0], [0, 1.7, -10]), group);
    const mesh = (z: number, material = new THREE.MeshBasicMaterial()) => {
      const made = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material);
      made.position.set(0, 2, z);
      return made;
    };
    const near = item(mesh(-8)),
      far = item(mesh(-60)),
      label = item(mesh(-60, new THREE.MeshBasicMaterial({ depthTest: false })));
    const always = item(mesh(-60));
    always.object.frustumCulled = false;
    const wide = item(mesh(-60));
    // Its owner let its parts reach further than its box says.
    (wide.geometry.boundingSphere as THREE.Sphere).radius = 60;
    const list = listOf([near, far, label, always, wide]);
    culling.leaveOut(list);
    expect(list.opaque).toEqual([near, label, always, wide]);
    expect(culling.leftOut).toEqual([far]);
    expect(culling.info).toMatchObject({ draws: 5, hidden: 1, triangles: 12, drawn: 1 });
  });

  it('keeps what says it is never to be culled, by bounds without end', () => {
    const { group } = setting([block(-20, -30, 20, -20, 15)]);
    const material = new THREE.MeshBasicMaterial();
    const endless = () =>
      new THREE.Sphere(new THREE.Vector3(200, 0, -90), Number.POSITIVE_INFINITY);
    const carriers = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2, 2), material, 1);
    carriers.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, 2, -5));
    const single = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material);
    // Turned, so the view looks along no axis: then every term of the sums is endless.
    for (const to of [
      [0, 1.7, -10],
      [6, 1, -10],
      [-6, 4, -10],
    ] as [number, number, number][]) {
      const culling = pass(camera([0, 1.7, 0], to), group);
      const items = [item(carriers), item(single)];
      carriers.boundingSphere = endless();
      single.geometry.boundingSphere = endless();
      const list = listOf([...items]);
      culling.leaveOut(list as never);
      expect(culling.info.drawn).toBeGreaterThan(0);
      expect(list.opaque).toEqual(items);
    }
  });

  it('draws only the parts of a large mesh in sight', () => {
    const { group } = setting([block(-60, -30, 20, -20, 15)]);
    const lens = camera([0, 1.7, 0], [0, 1.7, -10]);
    const ground = new THREE.PlaneGeometry(400, 400, 100, 100).rotateX(-Math.PI / 2);
    const index = ground.index as THREE.BufferAttribute;
    ground.userData[RENDER_PARTS] = partitionIndex(
      index.array as Uint16Array,
      ground.attributes.position?.array as Float32Array,
      3,
      { triangles: 400 },
    );
    const street = item(new THREE.Mesh(ground, new THREE.MeshBasicMaterial()));
    const list = listOf([street]);
    pass(lens, group).leaveOut(list);
    expect(list.opaque.length).toBeGreaterThan(0);
    expect(list.opaque.length).toBeLessThan(8);
    const runs = (list.opaque as (typeof street)[]).map(
      (run) => run.group as { start: number; count: number },
    );
    const drawn = runs.reduce((sum, run) => sum + run.count, 0);
    expect(drawn).toBeLessThan(index.count * 0.6);
    // Every triangle in view that no wall hides is still drawn: those in front of the wall.
    const position = ground.attributes.position as THREE.BufferAttribute;
    const at = new THREE.Vector3();
    for (let t = 0; t < index.count; t += 3) {
      at.set(0, 0, 0);
      for (let k = 0; k < 3; k++)
        at.add(new THREE.Vector3().fromBufferAttribute(position, index.getX(t + k)));
      at.divideScalar(3);
      if (at.z > -4 || at.z < -18 || Math.abs(at.x) > -at.z * 0.5) continue;
      expect(runs.some((run) => t >= run.start && t < run.start + run.count)).toBe(true);
    }
  });

  it('draws far parts of a mesh coarser, near ones as built', () => {
    const { group } = setting([]);
    const lens = camera([0, 30, 0], [0, 0, -120]);
    const ground = new THREE.PlaneGeometry(200, 2000, 80, 1000).rotateX(-Math.PI / 2);
    ground.translate(0, 0, -900);
    const built = (ground.index as THREE.BufferAttribute).array as Uint32Array;
    const parts = partitionIndex(built, ground.attributes.position?.array as Float32Array, 3, {
      triangles: 4000,
    }) as RenderParts;
    const total = parts.starts.length - 1;
    // Each part again with every other triangle, then with every fourth.
    const index = Array.from(built);
    const levels = [2, 4].map((step) => {
      const starts = [index.length];
      for (let part = 0; part < total; part++) {
        for (
          let i = parts.starts[part] as number;
          i < (parts.starts[part + 1] as number);
          i += 3 * step
        )
          index.push(built[i] as number, built[i + 1] as number, built[i + 2] as number);
        starts.push(index.length);
      }
      return { error: step === 2 ? 0.1 : 0.4, starts: Uint32Array.from(starts) };
    });
    ground.setIndex(index);
    ground.setDrawRange(0, built.length);
    ground.userData[RENDER_PARTS] = { ...parts, levels };
    const street = item(new THREE.Mesh(ground, new THREE.MeshBasicMaterial()));
    const list = listOf([street]);
    const culling = pass(lens, group);
    culling.leaveOut(list);
    // The coarser versions lie past the draw range, which is opened for them until `release`.
    expect(ground.drawRange.count).toBe(Infinity);
    expect(culling.info.coarse).toBeGreaterThan(4);
    const versionAt = (at: number) =>
      at < built.length ? 0 : at < (levels[0]?.starts[total] as number) ? 1 : 2;
    const drawn: number[][] = Array.from({ length: total }, () => []);
    for (const { group: run } of list.opaque as { group: { start: number; count: number } }[])
      for (let part = 0; part < total; part++)
        [parts.starts, ...levels.map(({ starts }) => starts)].forEach((starts, version) => {
          const start = starts[part] as number;
          if (start >= run.start && start < run.start + run.count) drawn[part]?.push(version);
          expect(versionAt(run.start)).toBe(versionAt(run.start + run.count - 1));
        });
    const pixels = HEIGHT / 2 / Math.tan(Math.PI / 6);
    for (let part = 0; part < total; part++) {
      const near = -(parts.boxes[part * 6 + 5] as number);
      // In view, once: never twice, never at none.
      if (near > 60) expect(drawn[part]).toHaveLength(1);
      const version = drawn[part]?.[0];
      if (version === undefined || version === 0) continue;
      const error = levels[version - 1]?.error as number;
      expect((error * pixels) / near).toBeLessThan(0.8);
    }
    expect(drawn.flat()).toContain(0);
    expect(drawn.flat()).toContain(2);
    // Another run costs a draw: only where it saves more than one takes.
    expect(list.opaque.length).toBeGreaterThan(1);
    expect(list.opaque.length).toBeLessThan(7);
    culling.release();
    expect(ground.drawRange.count).toBe(built.length);
  });

  it('looks less often where nothing is hidden', () => {
    const { group } = setting([block(-20, -30, 20, -20, 15)]);
    const lens = camera([0, 1.7, 0], [0, 1.7, -10]);
    const culling = pass(lens, group);
    let looked = 0;
    for (let frame = 0; frame < 80; frame++) {
      culling.begin(lens, [group], 1000 + frame * 16, HEIGHT);
      culling.leaveOut(listOf([]));
      if (culling.info.drawn > 0) looked++;
    }
    expect(looked).toBeLessThan(30);
    expect(looked).toBeGreaterThan(20);
  });
});

describe('partitionIndex', () => {
  it('keeps every triangle, whole, in parts whose boxes hold them', () => {
    const plane = new THREE.PlaneGeometry(300, 100, 60, 40).rotateX(-Math.PI / 2);
    const positions = plane.attributes.position?.array as Float32Array;
    const index = (plane.index as THREE.BufferAttribute).array as Uint16Array;
    const triangles = (from: Uint16Array) => {
      const keys: string[] = [];
      for (let t = 0; t < from.length; t += 3)
        keys.push(`${from[t]},${from[t + 1]},${from[t + 2]}`);
      return keys;
    };
    const before = triangles(index);
    const parts = partitionIndex(index, positions, 3, { triangles: 300 });
    expect(parts).toBeDefined();
    if (parts === undefined) return;
    expect(triangles(index)).not.toEqual(before);
    expect(triangles(index).sort()).toEqual(before.sort());
    const { boxes, starts } = parts;
    expect(starts.length - 1).toBeGreaterThan(6);
    expect(starts[0]).toBe(0);
    expect(starts[starts.length - 1]).toBe(index.length);
    for (let part = 0; part + 1 < starts.length; part++) {
      expect((starts[part + 1] as number) - (starts[part] as number)).toBeGreaterThan(300);
      const box = new THREE.Box3().setFromArray(boxes.subarray(part * 6, part * 6 + 6));
      // A part is a patch of the ground, not a strip across it.
      expect(box.max.x - box.min.x).toBeLessThan(200);
      for (let i = starts[part] as number; i < (starts[part + 1] as number); i++)
        expect(
          box.containsPoint(new THREE.Vector3().fromArray(positions, (index[i] as number) * 3)),
        ).toBe(true);
    }
  });

  it('leaves a small mesh as it is', () => {
    const plane = new THREE.PlaneGeometry(10, 10, 4, 4);
    const index = (plane.index as THREE.BufferAttribute).array as Uint16Array;
    const before = [...index];
    expect(
      partitionIndex(index, plane.attributes.position?.array as Float32Array, 3),
    ).toBeUndefined();
    expect([...index]).toEqual(before);
  });
});
