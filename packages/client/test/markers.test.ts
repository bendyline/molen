import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { composeMarkerImage } from '../src/markers/marker-image';
import {
  createMarkerLayer,
  type MarkerHost,
  type MarkerLayerOptions,
  type MarkerSpec,
  projectWorldToScreen,
} from '../src/markers/marker-layer';

const VIEW: [number, number] = [800, 600];

/** A renderer-shaped host: a real camera and world root, like `Renderer`, without WebGL. */
function host(origin: [number, number, number] = [0, 0, 0]): MarkerHost & {
  camera: THREE.PerspectiveCamera;
  worldRoot: THREE.Group;
  look(position: [number, number, number], target: [number, number, number]): void;
} {
  const camera = new THREE.PerspectiveCamera(60, VIEW[0] / VIEW[1], 0.5, 100_000);
  const worldRoot = new THREE.Group();
  worldRoot.position.set(-origin[0], -origin[1], -origin[2]);
  return {
    camera,
    worldRoot,
    getViewportSize: () => VIEW,
    // Mirrors Renderer.setCamera: the camera lives in rebased coordinates.
    look(position, target) {
      camera.position.set(
        position[0] - origin[0],
        position[1] - origin[1],
        position[2] - origin[2],
      );
      camera.lookAt(target[0] - origin[0], target[1] - origin[1], target[2] - origin[2]);
      camera.updateMatrixWorld();
    },
  };
}

const image = { width: 64, height: 64 } as unknown as TexImageSource;
const wide = { width: 128, height: 64 } as unknown as TexImageSource;

function marker(id: string, x: number, z: number, patch: Partial<MarkerSpec> = {}): MarkerSpec {
  return { id, x, z, image, ...patch };
}

/** How high a marker at world X/Z 0 stands: its sprite is on the line from the eye to there. */
function heightAt0(sprite: THREE.Sprite, [, eye, away]: readonly [number, number, number]): number {
  return eye + ((sprite.position.y - eye) * away) / (away - sprite.position.z);
}

describe('world-to-screen projection', () => {
  it('maps the look target to the viewport center through a rebased origin', () => {
    const rebased = host([1_000_000, 0, -2_000_000]);
    rebased.look([1_000_000, 100, -2_000_000 + 300], [1_000_000, 0, -2_000_000]);
    const center = projectWorldToScreen(rebased, [1_000_000, 0, -2_000_000]);
    expect(center.x).toBeCloseTo(400, 6);
    expect(center.y).toBeCloseTo(300, 6);
    expect(center.visible).toBe(true);
    expect(center.distance).toBeCloseTo(Math.hypot(100, 300), 6);
    const behind = projectWorldToScreen(rebased, [1_000_000, 100, -2_000_000 + 1000]);
    expect(behind.visible).toBe(false);
  });
});

describe('marker layer', () => {
  it('snaps markers to streamed ground and keeps a constant on-screen size', () => {
    const view = host();
    view.look([0, 50, 200], [0, 0, 0]);
    let ground: number | undefined;
    const layer = createMarkerLayer(view, { groundHeight: () => ground });
    layer.set([marker('a', 0, 0, { elevation: 2, size: 40 })]);
    layer.update([0, 50, 200]);
    const sprite = layer.object.children[0] as THREE.Sprite;
    expect(view.worldRoot.children).toContain(layer.object);
    expect(sprite.visible).toBe(false); // ground not loaded yet
    ground = 12;
    layer.update([0, 50, 200]);
    expect(sprite.visible).toBe(true);
    expect(heightAt0(sprite, [0, 50, 200])).toBeCloseTo(14, 9);
    const perPixel = (2 * Math.tan(Math.PI / 6)) / VIEW[1];
    expect(sprite.scale.y).toBeCloseTo(40 * perPixel, 9);
    expect(sprite.center.y).toBe(0);
  });

  it('reads a grounded marker’s ground again only after groundRefreshMs', () => {
    const view = host();
    view.look([0, 50, 200], [0, 0, 0]);
    let now = 1000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    try {
      let ground: number | undefined;
      const reads = vi.fn(() => ground);
      const layer = createMarkerLayer(view, { groundHeight: reads, groundRefreshMs: 250 });
      layer.set([marker('a', 0, 0)]);
      const sprite = layer.object.children[0] as THREE.Sprite;
      // Not grounded yet: it asks at every update.
      layer.update([0, 50, 200]);
      now += 16;
      layer.update([0, 50, 200]);
      expect(reads).toHaveBeenCalledTimes(2);
      ground = 5;
      now += 16;
      layer.update([0, 50, 200]);
      expect(heightAt0(sprite, [0, 50, 200])).toBeCloseTo(5, 9);
      // Grounded: the next reads wait out the interval, and the marker keeps its height meanwhile.
      ground = 9;
      for (let frame = 0; frame < 10; frame++) {
        now += 16;
        layer.update([0, 50, 200]);
      }
      expect(reads).toHaveBeenCalledTimes(3);
      expect(heightAt0(sprite, [0, 50, 200])).toBeCloseTo(5, 9);
      now += 100;
      layer.update([0, 50, 200]);
      expect(reads).toHaveBeenCalledTimes(4);
      expect(heightAt0(sprite, [0, 50, 200])).toBeCloseTo(9, 9);
      // A moved marker reads its new ground at once.
      layer.set([marker('a', 10, 0)]);
      now += 16;
      layer.update([0, 50, 200]);
      expect(reads).toHaveBeenCalledTimes(5);
    } finally {
      clock.mockRestore();
    }
  });

  it('draws only the budgeted nearest markers, preferring higher priority', () => {
    const view = host();
    view.look([0, 100, 0], [0, 0, -1]);
    const layer = createMarkerLayer(view, { groundHeight: () => 0, maxVisible: 2 });
    layer.set([
      marker('near', 0, -10),
      marker('mid', 0, -20),
      marker('far', 0, -30),
      marker('vip', 0, -500, { priority: 1 }),
    ]);
    layer.update([0, 100, 0]);
    const drawn = layer.object.children
      .filter((child) => child.visible)
      .map((child) => child.userData.markerId);
    expect(drawn.sort()).toEqual(['near', 'vip']);
  });

  it('fades markers with distance and hides them past the far limit', () => {
    const view = host();
    view.look([0, 0, 0], [0, 0, -1]);
    const layer = createMarkerLayer(view, { fade: { near: 100, far: 200 } });
    layer.set([marker('half', 0, -150, { y: 0 }), marker('gone', 0, -250, { y: 0 })]);
    layer.update([0, 0, 0]);
    const [half, gone] = layer.object.children as THREE.Sprite[];
    expect((half?.material as THREE.SpriteMaterial).opacity).toBeCloseTo(0.5, 9);
    // Scene haze never applies to markers; the fade above does.
    expect((half?.material as THREE.SpriteMaterial).fog).toBe(false);
    expect(gone?.visible).toBe(false);
  });

  it('declutters overlapping pins by priority, then keeps the ones already shown', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view, { declutter: true });
    // Two pins a meter apart at 100 m overlap on screen; a third far to the side does not.
    layer.set([
      marker('near', 0.5, 0, { y: 0, size: 60 }),
      marker('vip', -0.5, 0, { y: 0, size: 60, priority: 2 }),
      marker('aside', 60, 0, { y: 0, size: 60 }),
    ]);
    layer.update([0, 0, 100]);
    const shown = () =>
      layer.object.children
        .filter((child) => child.visible)
        .map((child) => child.userData.markerId);
    expect(shown().sort()).toEqual(['aside', 'vip']);
    // Equal priority: the pin already on screen stays even when the other comes nearer.
    layer.set([
      marker('first', 0, 0, { y: 0, size: 60 }),
      marker('second', 1, 0, { y: 0, size: 60 }),
    ]);
    layer.update([0, 0, 100]);
    const before = shown();
    expect(before).toHaveLength(1);
    layer.update([0.9, 0, 100]);
    expect(shown()).toEqual(before);
    layer.dispose();
  });

  it('lets a shown pin keep its place through a slight overlap and fades pins out and in', () => {
    let now = 1_000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    try {
      const view = host();
      const layer = createMarkerLayer(view, { declutter: true, fadeMs: 200 });
      const at = (distance: number): void => {
        view.look([0, 0, distance], [0, 0, 0]);
        layer.update([0, 0, distance]);
      };
      const sprite = (id: string) =>
        layer.object.children.find((child) => child.userData.markerId === id) as THREE.Sprite;
      // 14 m apart at 100 m is ~73 px between 60 px pins: both fit.
      layer.set([marker('a', 0, 0, { y: 0, size: 60 }), marker('b', 14, 0, { y: 0, size: 60 })]);
      at(100);
      expect(sprite('a').visible && sprite('b').visible).toBe(true);
      // Backing off to ~60 px apart overlaps the padded footprints a little: b stays.
      now += 16;
      at(121);
      expect(sprite('b').visible).toBe(true);
      expect(sprite('b').material.opacity).toBe(1);
      // A newcomer just as close on the other side needs its whole footprint clear.
      layer.set([
        marker('a', 0, 0, { y: 0, size: 60 }),
        marker('b', 14, 0, { y: 0, size: 60 }),
        marker('c', -14, 0, { y: 0, size: 60 }),
      ]);
      now += 16;
      at(121);
      expect(sprite('c').visible).toBe(false);
      // Deep overlap: b yields, fading out rather than vanishing, and stops taking taps.
      now += 100;
      at(363);
      expect(sprite('b').visible).toBe(true);
      expect(sprite('b').material.opacity).toBeCloseTo(0.5, 5);
      const b = layer.screenPosition('b');
      expect(layer.pick(b?.x ?? 0, (b?.y ?? 0) - 10)).not.toBe('b');
      now += 120;
      at(363);
      expect(sprite('b').visible).toBe(false);
      // Room again: it fades back in.
      now += 16;
      at(100);
      now += 50;
      at(100);
      expect(sprite('b').material.opacity).toBeCloseTo(0.33, 5);
      layer.dispose();
    } finally {
      clock.mockRestore();
    }
  });

  it('picks the front-most marker under a point using its pin footprint', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view);
    layer.set([
      marker('back', 0, -50, { y: 0, size: 60 }),
      marker('front', 0, 0, { y: 0, size: 60, image: wide }),
    ]);
    layer.update([0, 0, 100]);
    // Pins rise above their point: the center pixel row sits at the anchor, the pin above it.
    expect(layer.pick(400, 280)).toBe('front');
    // The wide image extends 60 px each side; the square one only 30.
    expect(layer.pick(455, 280)).toBe('front');
    expect(layer.pick(400, 320)).toBeUndefined();
    expect(layer.screenPosition('front')?.visible).toBe(true);
    layer.setVisible(false);
    expect(layer.pick(400, 280)).toBeUndefined();
  });

  it('reuses textures for shared images, swaps changed ones, and disposes cleanly', () => {
    const view = host();
    const layer = createMarkerLayer(view);
    layer.set([marker('a', 0, 0), marker('b', 1, 0)]);
    const [a, b] = layer.object.children as THREE.Sprite[];
    const shared = (a?.material as THREE.SpriteMaterial).map;
    expect((b?.material as THREE.SpriteMaterial).map).toBe(shared);
    let disposed = 0;
    shared?.addEventListener('dispose', () => {
      disposed++;
    });
    layer.set([marker('a', 0, 0, { image: wide }), marker('b', 1, 0, { image: wide })]);
    expect(disposed).toBe(1);
    layer.set([marker('b', 1, 0, { image: wide })]);
    expect(layer.ids()).toEqual(['b']);
    layer.dispose();
    expect(view.worldRoot.children).not.toContain(layer.object);
    expect(layer.object.children).toHaveLength(0);
  });
});

describe('marker occlusion', () => {
  type DrawHook = (renderer: unknown, scene: THREE.Scene, camera: THREE.Camera) => void;

  /** Run a sprite's draw hooks the way a renderer does around its draw call. */
  function draw(sprite: THREE.Sprite, renderer: unknown, camera: THREE.Camera): void {
    const scene = new THREE.Scene();
    (sprite.onBeforeRender as unknown as DrawHook)(renderer, scene, camera);
    (sprite.onAfterRender as unknown as DrawHook)(renderer, scene, camera);
  }

  /** A WebGL2 renderer with just the query calls; `samples` hands out each query's result. */
  function webgl2Renderer() {
    const log: string[] = [];
    const samples = new Map<object, number>();
    const queries: object[] = [];
    const canvas = new EventTarget();
    const gl = {
      canvas,
      ANY_SAMPLES_PASSED: 0x8c2f,
      QUERY_RESULT: 0x8866,
      QUERY_RESULT_AVAILABLE: 0x8867,
      createQuery: () => {
        const query = { id: queries.length + 1 };
        queries.push(query);
        return query;
      },
      deleteQuery: (query: { id: number }) => log.push(`delete ${query.id}`),
      beginQuery: (_target: number, query: { id: number }) => log.push(`begin ${query.id}`),
      endQuery: () => log.push('end'),
      getQueryParameter: (query: object, name: number) =>
        name === gl.QUERY_RESULT_AVAILABLE ? samples.has(query) : samples.get(query),
    };
    return {
      renderer: { isWebGLRenderer: true, getContext: () => gl },
      log,
      samples,
      queries,
      /** The context comes back: its queries died with the loss and never answer. */
      restore: () => canvas.dispatchEvent(new Event('webglcontextrestored')),
    };
  }

  it('measures with new queries once a lost context is restored', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view, { fadeMs: 0 });
    layer.set([marker('pin', 0, 0, { y: 0, size: 60 })]);
    layer.update([0, 0, 100]);
    const sprite = layer.object.children[0] as THREE.Sprite;
    const { renderer, log, samples, queries, restore } = webgl2Renderer();
    draw(sprite, renderer, view.camera);
    samples.set(queries[0] as object, 0);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')?.occluded).toBe(true);

    // Lost with its result still out, the first query never answers.
    samples.clear();
    draw(sprite, renderer, view.camera);
    restore();
    draw(sprite, renderer, view.camera);
    expect(log).toEqual(['begin 1', 'end', 'begin 1', 'end', 'begin 2', 'end']);
    samples.set(queries[1] as object, 1);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')?.occluded).toBe(false);

    // Disposed, the layer no longer hears the canvas.
    layer.dispose();
    restore();
    expect(log.at(-1)).toBe('delete 2');
  });

  it('reports WebGL2 query results as occluded and leaves taps to what hides a marker', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view, { fadeMs: 0 });
    layer.set([marker('pin', 0, 0, { y: 0, size: 60 })]);
    layer.update([0, 0, 100]);
    const sprite = layer.object.children[0] as THREE.Sprite;
    const { renderer, log, samples, queries } = webgl2Renderer();
    expect(layer.screenPosition('pin')?.occluded).toBeUndefined();

    // A draw for another camera (a reflection, an instrument panel) is not measured.
    draw(sprite, renderer, new THREE.PerspectiveCamera());
    expect(log).toEqual([]);

    // One query brackets the draw; while its result is out, later draws start no other.
    draw(sprite, renderer, view.camera);
    draw(sprite, renderer, view.camera);
    expect(log).toEqual(['begin 1', 'end']);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')?.occluded).toBeUndefined();

    // No samples passed: the scene hides the marker, and a tap there is not the marker's.
    const query = queries[0] as object;
    samples.set(query, 0);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')).toMatchObject({ visible: true, occluded: true });
    expect(layer.pick(400, 280)).toBeUndefined();

    // Off screen nothing is measured, and the last answer says nothing of where it is now.
    view.look([0, 0, 100], [0, 0, 200]);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')).toMatchObject({ visible: false });
    expect(layer.screenPosition('pin')?.occluded).toBeUndefined();
    view.look([0, 0, 100], [0, 0, 0]);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')?.occluded).toBe(true);

    // The next draw measures again with the same query; a passing sample shows it again.
    samples.delete(query);
    draw(sprite, renderer, view.camera);
    expect(log).toEqual(['begin 1', 'end', 'begin 1', 'end']);
    samples.set(query, 1);
    layer.update([0, 0, 100]);
    expect(layer.screenPosition('pin')?.occluded).toBe(false);
    expect(layer.pick(400, 280)).toBe('pin');

    layer.dispose();
    expect(log.at(-1)).toBe('delete 1');
  });

  it('starts no query in WebKit, where ending one can freeze the page', () => {
    // Only WebKit defines GestureEvent (three/webgl-queries.ts).
    vi.stubGlobal('GestureEvent', class {});
    try {
      const view = host();
      view.look([0, 0, 100], [0, 0, 0]);
      const layer = createMarkerLayer(view, { fadeMs: 0 });
      layer.set([marker('pin', 0, 0, { y: 0, size: 60 })]);
      layer.update([0, 0, 100]);
      const sprite = layer.object.children[0] as THREE.Sprite;
      const { renderer, log } = webgl2Renderer();
      draw(sprite, renderer, view.camera);
      draw(sprite, renderer, view.camera);
      layer.update([0, 0, 100]);
      expect(log).toEqual([]);
      // Drawn and on screen, its occlusion unknown: a tap there is still the marker's.
      expect(layer.screenPosition('pin')).toMatchObject({ visible: true });
      expect(layer.screenPosition('pin')?.occluded).toBeUndefined();
      expect(layer.pick(400, 280)).toBe('pin');
      layer.dispose();
      expect(log).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reads a WebGPU renderer’s own occlusion queries, and none when the layer does not occlude', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view);
    layer.set([marker('pin', 0, 0, { y: 0 })]);
    layer.update([0, 0, 100]);
    const sprite = layer.object.children[0] as THREE.Sprite & { occlusionTest?: boolean };
    expect(sprite.occlusionTest).toBe(true);
    // An invisible margin must not count as in sight: near-transparent texels are discarded.
    expect(sprite.material.alphaTest).toBeGreaterThan(0);
    let hidden: Set<object> | undefined;
    const webgpu = { isOccluded: (object: object) => hidden?.has(object) };
    // Until the renderer resolves its first queries the answer stays unknown.
    draw(sprite, webgpu, view.camera);
    expect(layer.screenPosition('pin')?.occluded).toBeUndefined();
    hidden = new Set([sprite]);
    draw(sprite, webgpu, view.camera);
    expect(layer.screenPosition('pin')?.occluded).toBe(true);
    // Another camera's answer does not count.
    hidden = new Set();
    draw(sprite, webgpu, new THREE.PerspectiveCamera());
    expect(layer.screenPosition('pin')?.occluded).toBe(true);
    draw(sprite, webgpu, view.camera);
    expect(layer.screenPosition('pin')?.occluded).toBe(false);
    layer.dispose();

    const flat = createMarkerLayer(view, { occlude: false });
    flat.set([marker('pin', 0, 0, { y: 0 })]);
    flat.update([0, 0, 100]);
    const plain = flat.object.children[0] as THREE.Sprite & { occlusionTest?: boolean };
    expect(plain.occlusionTest).toBeUndefined();
    expect(plain.material.alphaTest).toBe(0);
    draw(plain, { isOccluded: () => true }, view.camera);
    expect(flat.screenPosition('pin')?.occluded).toBeUndefined();
    flat.dispose();
  });
});

describe('markers the scene hides', () => {
  type DrawHook = (renderer: unknown, scene: THREE.Scene, camera: THREE.Camera) => void;

  /** A street seen frame by frame: `hidden` names what stands behind a building. */
  function street(options: MarkerLayerOptions = {}) {
    let now = 1_000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view, { declutter: true, fadeMs: 0, ...options });
    const hidden = new Set<string>();
    const answers = new Map<object, number>();
    let drawing = '';
    const gl = {
      ANY_SAMPLES_PASSED: 1,
      QUERY_RESULT: 2,
      QUERY_RESULT_AVAILABLE: 3,
      createQuery: () => ({}),
      deleteQuery: () => undefined,
      beginQuery: (_target: number, query: object) =>
        answers.set(query, hidden.has(drawing) ? 0 : 1),
      endQuery: () => undefined,
      getQueryParameter: (query: object, name: number) => (name === 3 ? true : answers.get(query)),
    };
    const renderer = { isWebGLRenderer: true, getContext: () => gl };
    const sprites = () => layer.object.children as THREE.Sprite[];
    const frame = (ms = 16): void => {
      now += ms;
      layer.update([0, 0, 100]);
      for (const sprite of sprites()) {
        if (!sprite.visible) continue;
        drawing = sprite.userData.markerId as string;
        const scene = new THREE.Scene();
        (sprite.onBeforeRender as unknown as DrawHook)(renderer, scene, view.camera);
        (sprite.onAfterRender as unknown as DrawHook)(renderer, scene, view.camera);
      }
    };
    return {
      layer,
      hidden,
      frame,
      frames: (count: number) => {
        for (let index = 0; index < count; index++) frame();
      },
      /** What has room, whether or not a building stands before it. */
      standing: () =>
        layer
          .ids()
          .filter((id) => layer.screenPosition(id)?.visible)
          .sort(),
      /** Drawn without color. */
      probes: () =>
        sprites()
          .filter((sprite) => sprite.visible && !sprite.material.colorWrite)
          .map((sprite) => sprite.userData.markerId as string),
      end: () => {
        layer.dispose();
        clock.mockRestore();
      },
    };
  }

  const pin = (id: string, x: number, patch: Partial<MarkerSpec> = {}): MarkerSpec =>
    marker(id, x, 0, { y: 0, size: 60, ...patch });

  it('give their room to one in sight, and are still watched without being seen', () => {
    const { layer, hidden, frame, frames, standing, probes, end } = street();
    try {
      layer.set([pin('far', 0, { z: -200 }), pin('near', 1, { priority: -1 })]);
      frames(3);
      expect(standing()).toEqual(['far']);
      // A building comes between: for a moment it keeps its room, then the other has it.
      hidden.add('far');
      frames(10);
      expect(standing()).toEqual(['far']);
      frames(15);
      expect(standing()).toEqual(['near']);
      expect(layer.screenPosition('far')).toMatchObject({ visible: false, occluded: true });
      expect(layer.pick(400, 290)).toBe('near');
      const probed = new Set<string>();
      for (let index = 0; index < 4; index++) {
        frame();
        for (const id of probes()) probed.add(id);
      }
      expect([...probed]).toEqual(['far']);
      // Nobody in the way, it has its room again, in color; out from behind, it is as it was.
      layer.set([pin('far', 0, { z: -200 })]);
      frames(2);
      expect(standing()).toEqual(['far']);
      expect(probes()).toEqual([]);
      hidden.clear();
      frames(3);
      expect(layer.screenPosition('far')).toMatchObject({ visible: true, occluded: false });
    } finally {
      end();
    }
  });

  it('take it back from one of lower priority once they stay in sight, and never flicker', () => {
    const { layer, hidden, frame, frames, standing, end } = street();
    try {
      layer.set([pin('story', 0, { priority: 1 }), pin('place', 1)]);
      frames(3);
      expect(standing()).toEqual(['story']);
      // At a roof's edge the verdict flips from frame to frame: nothing changes hands.
      for (let index = 0; index < 60; index++) {
        if (index % 2 === 0) hidden.add('story');
        else hidden.clear();
        frame();
        expect(standing()).toEqual(['story']);
      }
      hidden.add('story');
      frames(25);
      expect(standing()).toEqual(['place']);
      for (let index = 0; index < 60; index++) {
        if (index % 3 === 0) hidden.clear();
        else hidden.add('story');
        frame();
        expect(standing()).toEqual(['place']);
      }
      hidden.clear();
      frames(3);
      expect(layer.screenPosition('story')).toMatchObject({ visible: false, occluded: false });
      frames(30);
      expect(standing()).toEqual(['story']);
      // Of two alike, the one that stands there stays.
      layer.set([pin('story', 0), pin('place', 1)]);
      hidden.add('story');
      frames(25);
      expect(standing()).toEqual(['place']);
      hidden.clear();
      frames(40);
      expect(standing()).toEqual(['place']);
    } finally {
      end();
    }
  });

  it('stay drawn where they take no one’s room, and leave the budget to those in sight', () => {
    const { layer, hidden, frames, standing, probes, end } = street({ maxVisible: 2 });
    try {
      hidden.add('a').add('b');
      layer.set([pin('a', -40, { priority: 2 }), pin('b', 0, { priority: 2 }), pin('c', 40)]);
      frames(6);
      // One place left over: a hidden marker has it, in color, so it comes into view as it is.
      expect(standing()).toHaveLength(2);
      expect(standing()).toContain('c');
      expect(probes()).not.toContain('c');
    } finally {
      end();
    }
  });

  it('take turns being watched when there are many', () => {
    const { layer, hidden, frame, frames, standing, probes, end } = street();
    try {
      const crowd = Array.from({ length: 90 }, (_, index) => `h${index}`);
      for (const id of crowd) hidden.add(id);
      layer.set([
        pin('seen', 0),
        ...crowd.map((id, index) => pin(id, index / 100, { priority: 1 })),
      ]);
      // All of them go first, and all are hidden: known in a few frames, not one after another.
      frames(12);
      expect(standing()).toEqual(['seen']);
      const probed = new Set<string>();
      let most = 0;
      for (let index = 0; index < 12; index++) {
        frame();
        most = Math.max(most, probes().length);
        for (const id of probes()) probed.add(id);
      }
      expect(most).toBeLessThanOrEqual(24);
      expect(probed.size).toBe(90);
    } finally {
      end();
    }
  });

  it('are not taken to be in sight by a WebGPU renderer that has not drawn them lately', () => {
    const view = host();
    view.look([0, 0, 100], [0, 0, 0]);
    const layer = createMarkerLayer(view, { fadeMs: 0 });
    layer.set([pin('pin', 0)]);
    const sprite = layer.object.children[0] as THREE.Sprite;
    let list = new Set<object>([sprite]);
    const webgpu = { isOccluded: (object: object) => list.has(object) };
    const draw = (): void =>
      (sprite.onAfterRender as unknown as DrawHook)(webgpu, new THREE.Scene(), view.camera);
    const occluded = () => layer.screenPosition('pin')?.occluded;
    layer.update([0, 0, 100]);
    draw();
    expect(occluded()).toBe(true);
    // Passes that left it out: the next answers are about them, and do not name it.
    for (let index = 0; index < 5; index++) layer.update([0, 0, 100]);
    list = new Set();
    draw();
    expect(occluded()).toBe(true);
    for (let index = 0; index < 3; index++) {
      layer.update([0, 0, 100]);
      draw();
    }
    expect(occluded()).toBe(false);
    layer.dispose();
  });
});

describe('a raised marker as the camera nears', () => {
  const height = (away: number, eye: number, patch: Partial<MarkerSpec> = {}): number => {
    const view = host();
    view.look([0, eye, away], [0, 0, 0]);
    const layer = createMarkerLayer(view, { groundHeight: () => 10 });
    layer.set([
      marker('pin', 0, 0, { elevation: 18, approach: { elevation: 4, angle: 12 }, ...patch }),
    ]);
    layer.update([0, eye, away]);
    return heightAt0(layer.object.children[0] as THREE.Sprite, [0, eye, away]) - 10;
  };

  it('comes down to stay in the picture, and no lower than it may', () => {
    // Eye height on the same ground: full height from across town, lower across the street.
    expect(height(400, 12)).toBeCloseTo(18, 9);
    expect(height(50, 12)).toBeCloseTo(2 + 50 * Math.tan(Math.PI / 15), 6);
    expect(height(3, 12)).toBeCloseTo(4, 9);
    // Uphill it may not sink into the slope.
    expect(height(50, -40)).toBeCloseTo(4, 9);
    // From above, and with no `approach`, nothing changes.
    expect(height(5, 200)).toBeCloseTo(18, 9);
    expect(height(3, 12, { approach: undefined })).toBeCloseTo(18, 9);
    // One that stands lower than that anyway stays where it is.
    expect(height(3, 12, { elevation: 2 })).toBeCloseTo(2, 9);
  });
});

describe('a marker before a wall', () => {
  const SIZE = 56;
  const PLACE: [number, number, number] = [0, 28, 0];
  /** How far from the camera (view depth, m) the marker's top draws, and a pole's there. */
  function seenFrom(eye: [number, number, number], target: [number, number, number]) {
    const view = host();
    view.look(eye, target);
    const layer = createMarkerLayer(view);
    layer.set([marker('pin', 0, 0, { y: PLACE[1], size: SIZE })]);
    layer.update(eye);
    const sprite = layer.object.children[0] as THREE.Sprite;
    const depthOf = (at: THREE.Vector3): number =>
      -at.clone().applyMatrix4(view.camera.matrixWorldInverse).z;
    const at = projectWorldToScreen(view, PLACE);
    // Up the pole until it reaches as high on the screen as the image.
    let [low, high] = [0, 2_000];
    for (let step = 0; step < 60; step++) {
      const up = (low + high) / 2;
      const { x: _x, y } = projectWorldToScreen(view, [0, PLACE[1] + up, 0]);
      if (at.y - y < SIZE && depthOf(new THREE.Vector3(0, PLACE[1] + up, 0)) > 0) low = up;
      else high = up;
    }
    const drawn = projectWorldToScreen(view, sprite.position.toArray());
    return {
      moved: Math.hypot(drawn.x - at.x, drawn.y - at.y),
      place: depthOf(new THREE.Vector3(...PLACE)),
      image: depthOf(sprite.position),
      pole: depthOf(new THREE.Vector3(0, PLACE[1] + low, 0)),
      reported: layer.screenPosition('pin')?.distance,
    };
  }

  it('draws as near as the top of an upright one, and in the same place on the screen', () => {
    for (const [eye, target] of [
      [[0, 240, 420], PLACE], // in the middle of the picture
      [
        [0, 240, 420],
        [0, 0, 200],
      ], // near its top
      [
        [0, 240, 420],
        [0, 0, -500],
      ], // near its foot
      [
        [300, 180, 300],
        [-80, 0, 40],
      ], // off to one side
      [[0, 60, 60], PLACE],
    ] as [[number, number, number], [number, number, number]][]) {
      const { moved, place, image, pole, reported } = seenFrom(eye, target);
      expect(moved).toBeLessThan(1e-6);
      expect(image).toBeLessThan(place - 1);
      expect(image).toBeCloseTo(pole, 4);
      expect(reported).toBeCloseTo(Math.hypot(eye[0], eye[1] - PLACE[1], eye[2]), 6);
    }
  });

  it('stays at its place for a level eye or one below, and comes no nearer than that from overhead', () => {
    for (const eye of [
      [0, 28, 50],
      [0, 2, 50],
    ] as [number, number, number][]) {
      const { place, image } = seenFrom(eye, PLACE);
      expect(image).toBe(place);
    }
    const { moved, place, image } = seenFrom([0, 500, 0.01], PLACE);
    expect(moved).toBeLessThan(1e-3);
    expect(image).toBeLessThan(place);
    expect(image).toBeGreaterThan(place * 0.8);
  });
});

describe('marker images', () => {
  it('frames the image with a border and a tail whose tip is the bottom-center', () => {
    const calls: string[] = [];
    const context = new Proxy(
      {},
      {
        get:
          (_target, name) =>
          (...args: unknown[]) => {
            calls.push(`${String(name)}(${args.length})`);
          },
        set: () => true,
      },
    );
    let size: [number, number] = [0, 0];
    const canvas = composeMarkerImage({ width: 200, height: 100 } as unknown as HTMLCanvasElement, {
      size: 40,
      borderWidth: 2,
      tail: 8,
      shadow: 4,
      pixelRatio: 1,
      createCanvas: (width, height) => {
        size = [width, height];
        return { width, height, getContext: () => context } as unknown as HTMLCanvasElement;
      },
    });
    expect(canvas).toBeDefined();
    expect(size).toEqual([44 + 8, 4 + 44 + 8]);
    // A centered square crop of the 200x100 source.
    expect(calls).toContain('drawImage(9)');
    expect(calls.filter((call) => call === 'fill(0)')).toHaveLength(2);
  });
});
