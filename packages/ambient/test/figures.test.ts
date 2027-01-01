// AmbientFigures beyond ambient pedestrians: a seated body anchored at its eye (a vehicle seat),
// the sitting pose, and a head turned toward a point — the pieces a host uses to draw its own
// characters with the same pooled figures.

import {
  FIGURE_FACE_CHANNELS,
  type FigureData,
  type FigureFaceChannel,
  FigureGeometryCache,
  resolveFigureDescriptor,
} from '@bendyline/molen-figures/client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AmbientFigures, type WalkerView } from '../src/client';

const FIGURE: FigureData = { preset: 'human.adult', height: 1.75 };
const RIG = new FigureGeometryCache().rigFor(resolveFigureDescriptor(FIGURE));
const AT: [number, number, number] = [10, 2, -4];
const CAMERA: [number, number, number] = [10, 3, 0];

function walker(over: Partial<WalkerView> = {}): WalkerView {
  return {
    id: 'w',
    figure: FIGURE,
    pos: AT,
    rot: [0, 0, 0, 1],
    speed: 0,
    since: 0,
    hidden: false,
    ...over,
  };
}

/** Draw one frame of walkers and return the visible skinned body, if any. */
function draw(figures: AmbientFigures, walkers: WalkerView[]): THREE.SkinnedMesh | undefined {
  figures.update(walkers, CAMERA, 30, 30);
  figures.group.updateMatrixWorld(true);
  let found: THREE.SkinnedMesh | undefined;
  figures.group.traverseVisible((object) => {
    if ((object as THREE.SkinnedMesh).isSkinnedMesh) found = object as THREE.SkinnedMesh;
  });
  return found;
}

/** Whether a body is still in the figures group (a disposed body is detached from it). */
function inGroup(figures: AmbientFigures, object: THREE.Object3D): boolean {
  for (let o: THREE.Object3D | null = object; o !== null; o = o.parent)
    if (o === figures.group) return true;
  return false;
}

function joint(mesh: THREE.SkinnedMesh, name: string): THREE.Vector3 {
  const bone = mesh.skeleton.bones[RIG.index[name] as number] as THREE.Bone;
  return bone.getWorldPosition(new THREE.Vector3());
}

function headRotation(mesh: THREE.SkinnedMesh): THREE.Quaternion {
  const bone = mesh.skeleton.bones[RIG.index.head as number] as THREE.Bone;
  return bone.getWorldQuaternion(new THREE.Quaternion());
}

describe('AmbientFigures for host characters', () => {
  it('applies a view style to walkers unless the figure specifies one', () => {
    const figures = new AmbientFigures(undefined, 'stylized1');
    const inherited = draw(figures, [walker()]);
    const explicit = draw(figures, [walker({ figure: { ...FIGURE, style: 'classic' } })]);
    const ordinary = new AmbientFigures();
    const original = draw(ordinary, [walker()]);
    if (!inherited || !explicit || !original) throw new Error('Missing walker');
    expect(inherited.geometry.getAttribute('position').array).not.toEqual(
      original.geometry.getAttribute('position').array,
    );
    expect(explicit.geometry.getAttribute('position').array).toEqual(
      original.geometry.getAttribute('position').array,
    );
    figures.dispose();
    ordinary.dispose();
  });

  it('builds a few new bodies a frame, nearest first, when many come into range at once', () => {
    const figures = new AmbientFigures();
    const crowd = Array.from({ length: 6 }, (_, i) => walker({ id: `w${i}` }));
    figures.update(crowd, CAMERA, 30, 30);
    expect(figures.count).toBe(2);
    figures.update(crowd, CAMERA, 30, 30);
    figures.update(crowd, CAMERA, 30, 30);
    expect(figures.count).toBe(6);
  });

  it('shows an expression on a body of its own, eased in, blinking, and eased away', () => {
    const figures = new AmbientFigures();
    const plain = draw(figures, [walker()]) as THREE.SkinnedMesh;
    expect(plain.morphTargetInfluences).toBeUndefined();
    const at = (ms: number, face: WalkerView['face']): THREE.SkinnedMesh => {
      figures.update([walker({ face })], CAMERA, (ms * 60) / 1000, 60);
      let found: THREE.SkinnedMesh | undefined;
      figures.group.traverseVisible((object) => {
        if ((object as THREE.SkinnedMesh).isSkinnedMesh) found = object as THREE.SkinnedMesh;
      });
      return found as THREE.SkinnedMesh;
    };
    const channel = (mesh: THREE.SkinnedMesh, name: FigureFaceChannel): number =>
      mesh.morphTargetInfluences?.[FIGURE_FACE_CHANNELS.indexOf(name)] as number;
    const faced = at(1_000, 'happy');
    expect(faced).not.toBe(plain);
    expect(faced.geometry).not.toBe(plain.geometry);
    expect(channel(faced, 'smile')).toBe(0);
    expect(channel(at(1_060, 'happy'), 'smile')).toBeGreaterThan(0.2);
    for (let ms = 1_080; ms <= 2_000; ms += 20) at(ms, 'happy');
    expect(channel(faced, 'smile')).toBeCloseTo(0.75, 2);
    // A blink now and then, the lids open in between.
    let closed = 0;
    let last = 0;
    for (let ms = 2_020; ms <= 22_000; ms += 20) {
      const blink = channel(at(ms, 'happy'), 'blink');
      if (blink > 0.9 && last <= 0.9) closed++;
      last = blink;
    }
    expect(closed).toBeGreaterThanOrEqual(3);
    expect(closed).toBeLessThanOrEqual(9);
    // Let go, the face eases back on the same body.
    for (let ms = 22_020; ms <= 23_000; ms += 20) at(ms, {});
    expect(at(23_020, {})).toBe(faced);
    expect(channel(faced, 'smile')).toBe(0);
    // Somebody else with the same body carries no face.
    figures.update(
      [walker({ face: 'happy' }), walker({ id: 'twin' })],
      CAMERA,
      (23_040 * 60) / 1000,
      60,
    );
    const twin = figures.bodyOf('twin');
    let bare = false;
    twin?.traverse((object) => {
      const mesh = object as THREE.SkinnedMesh;
      if (mesh.isSkinnedMesh) bare = mesh.morphTargetInfluences === undefined;
    });
    expect(bare).toBe(true);
    figures.dispose();
  });

  it('keeps showing the old body until one with a face has its shaders', async () => {
    let ready: () => void = () => {};
    const held = new Promise<void>((resolve) => {
      ready = resolve;
    });
    let bodies = 0;
    const figures = new AmbientFigures(() => (++bodies === 1 ? undefined : held));
    const plain = draw(figures, [walker()]);
    expect(draw(figures, [walker({ face: 'cross' })])).toBe(plain);
    ready();
    await held;
    await Promise.resolve();
    const faced = draw(figures, [walker({ face: 'cross' })]);
    expect(faced).not.toBe(plain);
    expect(faced?.morphTargetInfluences).toHaveLength(FIGURE_FACE_CHANNELS.length);
    figures.dispose();
  });

  it('names the body drawn for a walker, while it is on show', () => {
    const figures = new AmbientFigures();
    expect(figures.bodyOf('w')).toBeUndefined();
    const body = draw(figures, [walker()]) as THREE.SkinnedMesh;
    const root = figures.bodyOf('w');
    expect(root?.parent).toBe(figures.group);
    let under = false;
    root?.traverse((object) => {
      if (object === body) under = true;
    });
    expect(under).toBe(true);
    expect(figures.bodyOf('someone else')).toBeUndefined();
    // Hidden by its host, or gone out of range to the pool: none.
    figures.update([walker({ hidden: true })], CAMERA, 30, 30);
    expect(figures.bodyOf('w')).toBeUndefined();
    figures.dispose();
  });

  it('leaves a pooled, hidden body out of the world-matrix walk until it shows again', () => {
    const figures = new AmbientFigures();
    const body = draw(figures, [walker()]) as THREE.SkinnedMesh;
    let root: THREE.Object3D = body;
    while (root.parent !== figures.group && root.parent !== null) root = root.parent;
    // Out of range: the body returns to the pool, hidden.
    figures.update([], CAMERA, 30, 30);
    expect(root.visible).toBe(false);
    const before = body.matrixWorld.clone();
    figures.group.position.set(100, 0, 0);
    figures.group.updateMatrixWorld();
    expect(body.matrixWorld.equals(before)).toBe(true);
    // Shown again, it takes the move.
    root.visible = true;
    figures.group.updateMatrixWorld();
    expect(body.matrixWorld.equals(before)).toBe(false);
  });

  it('anchors a figure at its eye instead of its feet', () => {
    const standing = draw(new AmbientFigures(), [walker()]);
    if (standing === undefined) throw new Error('no figure drawn');
    // Feet at the position: the head is well above it.
    expect(joint(standing, 'head').y - AT[1]).toBeGreaterThan(1.3);
    const anchored = draw(new AmbientFigures(), [walker({ anchor: 'eye' })]);
    if (anchored === undefined) throw new Error('no figure drawn');
    // The eye socket sits at the position, so the head joint is just below it.
    expect(Math.abs(joint(anchored, 'head').y - AT[1])).toBeLessThan(0.25);
    expect(joint(anchored, 'hips').y).toBeLessThan(AT[1] - 0.4);
  });

  it('sits a figure with its knees forward, and never draws a seated stand-in', () => {
    const standing = draw(new AmbientFigures(), [walker()]);
    if (standing === undefined) throw new Error('no figure drawn');
    const standingKnee = joint(standing, 'lowerLeg.l').z - joint(standing, 'upperLeg.l').z;
    expect(Math.abs(standingKnee)).toBeLessThan(0.12);
    const seated = draw(new AmbientFigures(), [walker({ mode: 'sit', anchor: 'eye', speed: 12 })]);
    if (seated === undefined) throw new Error('no figure drawn');
    // Facing +Z, the thighs point forward from the hips.
    expect(joint(seated, 'lowerLeg.l').z - joint(seated, 'upperLeg.l').z).toBeGreaterThan(0.25);
    // Past the animated tiers a standing walker becomes a rigid stand-in; a seated one is not drawn.
    const far = new AmbientFigures();
    // 4.1 m away: past the animated tiers (1.1 × radius), inside the drawn range (1.25 ×).
    far.setBudget({ radius: 3.5 });
    far.update([walker({ id: 'a' })], CAMERA, 30, 30);
    expect(far.count).toBe(1);
    far.update([walker({ id: 'a', mode: 'sit', anchor: 'eye' })], CAMERA, 31, 30);
    expect(far.count).toBe(0);
  });

  it('swims with its head above the surface at its position, and never as a stand-in', () => {
    // A swimmer's position is on the water's surface.
    const swimmer = draw(new AmbientFigures(), [walker({ mode: 'swim', speed: 1.2 })]);
    if (swimmer === undefined) throw new Error('no figure drawn');
    expect(joint(swimmer, 'head').y).toBeGreaterThan(AT[1]);
    expect(joint(swimmer, 'hips').y).toBeLessThan(AT[1]);
    // Lying out: the feet trail behind the hips (facing +Z), not under them.
    expect(joint(swimmer, 'hips').z - joint(swimmer, 'foot.l').z).toBeGreaterThan(0.5);
    // Its culling bounds take in the trailing legs.
    const bounds = (swimmer.boundingSphere as THREE.Sphere).clone();
    expect(bounds.containsPoint(swimmer.worldToLocal(joint(swimmer, 'foot.l')))).toBe(true);
    // Halfway afloat, it is between standing and swimming.
    const half = draw(new AmbientFigures(), [walker({ water: { swim: 0.5 }, speed: 0.6 })]);
    if (half === undefined) throw new Error('no figure drawn');
    expect(joint(half, 'hips').z - joint(half, 'foot.l').z).toBeGreaterThan(0.1);
    // Past the animated tiers, a swimmer is not drawn rigid and upright.
    const far = new AmbientFigures();
    far.setBudget({ radius: 3.5 });
    far.update([walker({ id: 'a' })], CAMERA, 30, 30);
    expect(far.count).toBe(1);
    far.update([walker({ id: 'a', water: { swim: 0.3 } })], CAMERA, 31, 30);
    expect(far.count).toBe(0);
  });

  it('holds a wader’s hands clear of deep water', () => {
    const dry = draw(new AmbientFigures(), [walker()]);
    const wet = draw(new AmbientFigures(), [walker({ water: { depth: 1.1 } })]);
    if (dry === undefined || wet === undefined) throw new Error('no figure drawn');
    expect(joint(dry, 'hand.l').y).toBeLessThan(AT[1] + 1.1);
    expect(joint(wet, 'hand.l').y).toBeGreaterThan(AT[1] + 1.1);
    expect(joint(wet, 'foot.l').y).toBeCloseTo(joint(dry, 'foot.l').y, 4);
  });

  it('keeps seated feet on the floor of the seat', () => {
    const seated = { mode: 'sit', anchor: 'eye' } as const;
    const hanging = draw(new AmbientFigures(), [walker(seated)]);
    const resting = draw(new AmbientFigures(), [walker({ ...seated, floor: 0.88 })]);
    if (hanging === undefined || resting === undefined) throw new Error('no figure drawn');
    expect(joint(hanging, 'foot.l').y).toBeLessThan(AT[1] - 0.95);
    expect(joint(resting, 'foot.l').y).toBeGreaterThan(AT[1] - 0.88);
    expect(joint(resting, 'head').y).toBeCloseTo(joint(hanging, 'head').y, 4);
  });

  it('rebuilds a visible walker whose figure changes (a host changing a look)', () => {
    const figures = new AmbientFigures();
    const before = draw(figures, [walker()]);
    if (before === undefined) throw new Error('no figure drawn');
    const restyled: FigureData = { ...FIGURE, features: { hair: 'bun', legs: 'skirt' } };
    const after = draw(figures, [walker({ figure: restyled })]);
    if (after === undefined) throw new Error('no figure drawn');
    expect(after).not.toBe(before);
    expect(after.geometry).not.toBe(before.geometry);
    expect(figures.count).toBe(1);
    // The old body is disposed, not left in the group or the pool.
    expect(inGroup(figures, before)).toBe(false);
    let bodies = 0;
    figures.group.traverse((object) => {
      if ((object as THREE.SkinnedMesh).isSkinnedMesh) bodies++;
    });
    expect(bodies).toBe(1);
  });

  it('keeps the same body for an equal figure under a new object', () => {
    const figures = new AmbientFigures();
    const before = draw(figures, [walker()]);
    const after = draw(figures, [walker({ figure: { ...FIGURE } })]);
    expect(after).toBe(before);
  });

  it('shows the old body until the new one is ready, so a change never blinks', async () => {
    const pending: (() => void)[] = [];
    const figures = new AmbientFigures(
      () =>
        new Promise<void>((resolve) => {
          pending.push(resolve);
        }),
    );
    const settle = async (): Promise<void> => {
      for (const resolve of pending.splice(0)) resolve();
      await Promise.resolve();
      await Promise.resolve();
    };
    figures.update([walker()], CAMERA, 30, 30);
    await settle();
    const first = draw(figures, [walker()]);
    if (first === undefined) throw new Error('no figure drawn');
    // A new look: its shaders are still building, so the old body is what shows.
    const restyled: FigureData = { ...FIGURE, palette: { top: '#aa2222' } };
    expect(draw(figures, [walker({ figure: restyled })])).toBe(first);
    await settle();
    const second = draw(figures, [walker({ figure: restyled })]);
    if (second === undefined) throw new Error('no figure drawn');
    expect(second).not.toBe(first);
    expect(inGroup(figures, first)).toBe(false);
  });

  it('drops the rig of a descriptor nobody draws any more', () => {
    const cache = new FigureGeometryCache();
    const a = resolveFigureDescriptor(FIGURE);
    const b = resolveFigureDescriptor({ ...FIGURE, height: 1.6 });
    const keys = [cache.acquire(a, 0).key, cache.acquire(a, 1).key, cache.acquire(b, 0).key];
    expect(cache.rigCount).toBe(2);
    cache.release(keys[0] as string);
    expect(cache.rigCount).toBe(2);
    cache.release(keys[1] as string);
    expect(cache.rigCount).toBe(1);
    cache.release(keys[2] as string);
    expect(cache.rigCount).toBe(0);
  });

  it('turns the head toward a look target on either side', () => {
    const neutral = draw(new AmbientFigures(), [walker()]);
    const right = draw(new AmbientFigures(), [
      walker({ lookAt: [AT[0] + 3, AT[1] + 1.6, AT[2] + 3] }),
    ]);
    const left = draw(new AmbientFigures(), [
      walker({ lookAt: [AT[0] - 3, AT[1] + 1.6, AT[2] + 3] }),
    ]);
    if (neutral === undefined || right === undefined || left === undefined)
      throw new Error('no figure drawn');
    const base = headRotation(neutral).invert();
    const towardRight = headRotation(right).multiply(base);
    const towardLeft = headRotation(left).multiply(base);
    // A turn about +Y toward +X (the figure faces +Z) and the mirror turn toward -X.
    expect(towardRight.y).toBeGreaterThan(0.1);
    expect(towardLeft.y).toBeLessThan(-0.1);
  });
});
