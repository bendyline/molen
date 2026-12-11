import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { BoxGeometry, type EventDispatcher, MeshBasicMaterial, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import { installRendererListenerRelease, listenForRenderer } from '../src/three/renderer-listeners';
import { type CloudShadowUniforms, installWebGlCloudShadows } from '../src/weather/cloud-shadows';

type Target = EventDispatcher<{ dispose: object }>;

/**
 * Three's WebGLRenderer, reduced to what matters here: methods assigned in the constructor, one
 * `dispose` listener of its own for everything it draws, and a `dispose()` that leaves it there.
 */
function fakeWebGlRenderer() {
  const freed: object[] = [];
  const onDispose = (event: { target: Target }): void => {
    event.target.removeEventListener('dispose', onDispose);
    freed.push(event.target);
  };
  const renderer = {
    freed,
    onDispose,
    render(...targets: Target[]): void {
      for (const target of targets) target.addEventListener('dispose', onDispose);
    },
    setRenderTarget(target: Target): void {
      target.addEventListener('dispose', onDispose);
    },
    /** A render that sets a render target of its own, as a shadow or transmission pass does. */
    compile(inner: Target, ...targets: Target[]): void {
      renderer.setRenderTarget(inner);
      renderer.render(...targets);
    },
    async renderAsync(first: Target, later: Target): Promise<void> {
      first.addEventListener('dispose', onDispose);
      await Promise.resolve();
      later.addEventListener('dispose', onDispose);
    },
    dispose(): void {},
  };
  return renderer;
}

/** Three's WebGPU renderer keeps its methods on the class. */
class FakeClassRenderer {
  readonly onDispose = (): void => {};
  render(target: Target): void {
    target.addEventListener('dispose', this.onDispose);
  }
  dispose(): void {}
}

function listeners(target: object): unknown[] {
  return (target as { _listeners?: Record<string, unknown[]> })._listeners?.dispose ?? [];
}

/** Node's collector, without a flag on the command line. */
function collector(): () => void {
  setFlagsFromString('--expose-gc');
  return runInNewContext('gc') as () => void;
}

/** A turn of the event loop: what a job has dereferenced is kept until the job ends. */
const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('renderer listener release', () => {
  it('takes a disposed renderer’s listeners off the objects that outlive it', () => {
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const material = new MeshBasicMaterial();
    const geometry = new BoxGeometry();
    const texture = new Texture();
    renderer.render(material, geometry, texture);
    expect(listeners(material)).toEqual([renderer.onDispose]);

    renderer.dispose();
    expect(listeners(material)).toEqual([]);
    expect(listeners(geometry)).toEqual([]);
    expect(listeners(texture)).toEqual([]);
  });

  it('leaves three to free an object that is disposed while its renderer lives', () => {
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const material = new MeshBasicMaterial();
    renderer.render(material);
    material.dispose();
    expect(renderer.freed).toEqual([material]);
    expect(listeners(material)).toEqual([]);
  });

  it('leaves listeners that are not the renderer’s', () => {
    const renderer = fakeWebGlRenderer();
    const other = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    installRendererListenerRelease(other);
    const material = new MeshBasicMaterial();
    const own = (): void => {};
    material.addEventListener('dispose', own);
    renderer.render(material);
    other.render(material);

    renderer.dispose();
    expect(listeners(material)).toEqual([own, other.onDispose]);
    other.dispose();
    expect(listeners(material)).toEqual([own]);
  });

  it('forgets a listener three took off itself', () => {
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const material = new MeshBasicMaterial();
    renderer.render(material);
    material.dispose();
    // The same function, subscribed again by someone else: no longer the renderer's to remove.
    material.addEventListener('dispose', renderer.onDispose as never);
    renderer.dispose();
    expect(listeners(material)).toEqual([renderer.onDispose]);
  });

  it('follows work that nests, in one renderer and across two', () => {
    const outer = fakeWebGlRenderer();
    const inner = fakeWebGlRenderer();
    installRendererListenerRelease(outer);
    installRendererListenerRelease(inner);
    const target = new Texture();
    const material = new MeshBasicMaterial();
    const instrument = new MeshBasicMaterial();
    const late = new MeshBasicMaterial();
    const render = outer.render;
    // A second renderer drawing in the middle of the first one's render.
    outer.render = (...targets: Target[]): void => {
      inner.render(instrument);
      render(...targets);
    };
    outer.compile(target, material);
    outer.setRenderTarget(late);

    inner.dispose();
    expect(listeners(instrument)).toEqual([]);
    expect(listeners(material)).toEqual([outer.onDispose]);
    outer.dispose();
    expect(listeners(target)).toEqual([]);
    expect(listeners(material)).toEqual([]);
    expect(listeners(late)).toEqual([]);
  });

  it('wraps a class renderer’s methods on the instance only', () => {
    const render = FakeClassRenderer.prototype.render;
    const renderer = new FakeClassRenderer();
    installRendererListenerRelease(renderer);
    const material = new MeshBasicMaterial();
    renderer.render(material);
    renderer.dispose();
    expect(listeners(material)).toEqual([]);
    expect(FakeClassRenderer.prototype.render).toBe(render);
  });

  it('leaves a getter-only method alone, as WebGPURenderer’s compile (compileAsync) is', () => {
    class GetterRenderer {
      readonly material = new MeshBasicMaterial();
      async compileAsync(target: Target): Promise<void> {
        target.addEventListener('dispose', () => {});
      }
      get compile(): (target: Target) => Promise<void> {
        return this.compileAsync;
      }
      dispose(): void {}
    }
    const renderer = new GetterRenderer();
    expect(() => installRendererListenerRelease(renderer)).not.toThrow();
    // The alias reaches the wrapped compileAsync.
    expect(renderer.compile).toBe(renderer.compileAsync);
    expect(Object.hasOwn(renderer, 'compileAsync')).toBe(true);
  });

  it('is at work again after a method throws', () => {
    const renderer = fakeWebGlRenderer();
    const material = new MeshBasicMaterial();
    const stray = new MeshBasicMaterial();
    renderer.setRenderTarget = (): void => {
      throw new Error('lost');
    };
    installRendererListenerRelease(renderer);
    expect(() => renderer.setRenderTarget(material)).toThrow('lost');
    const own = (): void => {};
    stray.addEventListener('dispose', own);
    renderer.dispose();
    expect(listeners(stray)).toEqual([own]);
  });

  it('counts an asynchronous method’s listeners up to its first await', async () => {
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const first = new MeshBasicMaterial();
    const later = new MeshBasicMaterial();
    await renderer.renderAsync(first, later);
    renderer.dispose();
    expect(listeners(first)).toEqual([]);
    expect(listeners(later)).toEqual([renderer.onDispose]);
  });

  it('records nothing for a renderer that is used after its disposal', () => {
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    renderer.dispose();
    const material = new MeshBasicMaterial();
    renderer.render(material);
    renderer.dispose();
    expect(listeners(material)).toEqual([renderer.onDispose]);
  });

  it('releases what molen subscribes on a renderer’s behalf', () => {
    const renderer = fakeWebGlRenderer();
    const bare = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const geometry = new BoxGeometry();
    const watch = (): void => {};
    const plain = (): void => {};
    listenForRenderer(renderer, geometry, watch);
    listenForRenderer(bare, geometry, plain);
    expect(listeners(geometry)).toEqual([watch, plain]);
    renderer.dispose();
    bare.dispose();
    expect(listeners(geometry)).toEqual([plain]);
  });

  it('lets a disposed renderer be collected while what it drew lives on', async () => {
    const collect = collector();
    const shared = new MeshBasicMaterial();
    const refs: WeakRef<object>[] = [];
    (() => {
      for (let i = 0; i < 3; i++) {
        const renderer = fakeWebGlRenderer();
        installRendererListenerRelease(renderer);
        renderer.render(shared);
        renderer.dispose();
        refs.push(new WeakRef(renderer));
      }
    })();
    await turn();
    collect();
    expect(refs.map((ref) => ref.deref())).toEqual([undefined, undefined, undefined]);
    expect(listeners(shared)).toEqual([]);
  });

  it('holds the objects a renderer draws weakly', async () => {
    const collect = collector();
    const renderer = fakeWebGlRenderer();
    installRendererListenerRelease(renderer);
    const ref = (() => {
      const material = new MeshBasicMaterial();
      renderer.render(material);
      return new WeakRef(material);
    })();
    await turn();
    collect();
    expect(ref.deref()).toBeUndefined();
    renderer.dispose();
  });
});

describe('cloud shadow hook', () => {
  it('does not keep the first renderer it was installed for', async () => {
    const collect = collector();
    const uniforms = {} as CloudShadowUniforms;
    const ref = (() => {
      const renderer = {};
      const release = installWebGlCloudShadows(renderer as never, uniforms, () => {});
      release();
      return new WeakRef(renderer);
    })();
    await turn();
    collect();
    expect(ref.deref()).toBeUndefined();
  });
});
