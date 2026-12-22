/**
 * An aircraft's own airspeed and altitude instruments, cropped out of its cockpit for a display
 * beside a chase or fly-by view: the needles, faces, units and calibration of the dials (or the
 * digits of a glass cockpit's tapes) exactly as the model draws them, at a size the pilot's seat
 * never shows.
 *
 * `createAircraftInstrumentViews` finds the instruments from the spec's interior bindings: the
 * first binding (author order: the primary station before standby copies) whose source traces
 * back through its derived conversions to airspeed or to altitude, and that turns a needle or
 * lights a digital readout. Each view is a small scene of copies of the cockpit meshes inside
 * that instrument's crop, sharing their geometry and materials, with an orthographic camera
 * square-on to the face. `sync()` poses the copies from the live meshes, so needles follow the
 * cockpit while the aircraft's own position, attitude and distance culling do not matter.
 *
 * `createAircraftInstrumentDisplay` draws views side by side into a host canvas through a small
 * WebGL context of its own, a few times a second, building their programs before the first draw
 * so boarding does not hitch.
 *
 * Related: `vehicle-interior.ts` and `model-signals.ts` (the bindings that move the needles),
 * the Earth view's `setInstrumentCanvas` (which feeds this the flown aircraft), and the World
 * Explorer's flight instrument panel (examples/world-explorer/src/flight-instrument-panel.ts).
 *
 * Gotchas: the copies share the aircraft's geometry and materials and must never be disposed
 * here. `sync()` reads world matrices, so call it after they are current (after a frame renders,
 * or `model.updateWorldMatrix(true, true)`). A disposed display has lost its canvas's context:
 * show the instruments again on a new canvas.
 */
import type { AircraftSpec, ModelSignalSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { AircraftDisplays } from './aircraft-displays';
import { installRendererListenerRelease } from './three/renderer-listeners';
import { compileWebGlAsync } from './three/webgl-compile';

/** A loaded aircraft: its model (as `createAircraftVisual` holds it) and its spec. */
export interface AircraftInstrumentSource {
  model: THREE.Object3D;
  spec: AircraftSpec;
  /**
   * The aircraft's live screens (`AircraftVisual.displays`). A glass cockpit has no dial to crop,
   * so its primary display's speed and altitude scales are shown instead.
   */
  displays?: AircraftDisplays;
}

/** One instrument cropped out of the cockpit, to draw with `camera` (see `sync`). */
export interface AircraftInstrumentView {
  /** Airspeed or altitude. */
  kind: 'speed' | 'altitude';
  /** The needle or readout node the view was found by. */
  node: string;
  /** A digital readout's units ('kt', 'mph', 'ft', …) where its conversion names them; dials carry their own. */
  unit?: string;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  /** Pose the copies from the live cockpit meshes; call once world matrices are current. */
  sync(): void;
  /**
   * Release what the view owns. A cropped dial shares the aircraft's geometry and materials and
   * has none; a dial of the console kit (`createSpeedometerView`) owns its own.
   */
  dispose?(): void;
}

/** Trace authored unit conversions and numeric-display expressions back to their measurement. */
function measurement(
  name: string,
  spec: ModelSignalSpec,
  visiting = new Set<string>(),
): Set<string> {
  if (visiting.has(name)) return new Set();
  const expression = spec.derived?.[name];
  if (expression) {
    const next = new Set(visiting).add(name);
    return new Set(
      expression.args.flatMap((arg) =>
        typeof arg === 'string' ? [...measurement(arg, spec, next)] : [],
      ),
    );
  }
  const source = spec.sources?.[name];
  if (source) {
    if (source.component === 'aircraftState' && source.path.length === 1)
      return new Set([String(source.path[0])]);
    if (source.component === 'transform' && source.path.join('.') === 'pos.1')
      return new Set(['altitude']);
    return new Set([`${source.component}:${source.path.join('.')}`]);
  }
  return new Set([name]);
}

/** Recover a digital readout's units from its authored conversion, without changing its value. */
function displayUnit(
  source: string,
  spec: ModelSignalSpec,
  kind: 'speed' | 'altitude',
): string | undefined {
  const pending = [source];
  const visited = new Set<string>();
  while (pending.length) {
    const name = pending.shift();
    if (!name || visited.has(name)) continue;
    visited.add(name);
    const expression = spec.derived?.[name];
    if (!expression) continue;
    const [input, factor] = expression.args;
    if (
      typeof input === 'string' &&
      typeof factor === 'number' &&
      expression.args.length === 2 &&
      ['multiply', 'divide'].includes(expression.op)
    ) {
      const roots = measurement(input, spec);
      // Only a conversion directly from the physical measurement, not digit extraction.
      if (!spec.derived?.[input] && roots.size === 1) {
        const scale = expression.op === 'multiply' ? factor : 1 / factor;
        const units: [number, string][] =
          kind === 'speed'
            ? [
                [1.9438444924406046, 'kt'],
                [2.2369362920544025, 'mph'],
                [3.6, 'km/h'],
                [1, 'm/s'],
              ]
            : [
                [1 / 0.3048, 'ft'],
                [1, 'm'],
              ];
        const unit = units.find(([expected]) => Math.abs(scale - expected) < 0.00001)?.[1];
        if (unit) return unit;
      }
    }
    pending.push(...expression.args.filter((arg): arg is string => typeof arg === 'string'));
  }
  return undefined;
}

function boundsIn(node: THREE.Object3D, inverse: THREE.Matrix4): THREE.Box3 {
  const result = new THREE.Box3();
  node.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.computeBoundingBox();
    if (child.geometry.boundingBox)
      result.union(
        child.geometry.boundingBox
          .clone()
          .applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, child.matrixWorld)),
      );
  });
  return result;
}

/**
 * Small crops of the aircraft's actual cockpit geometry. The live meshes supply needle poses,
 * digit visibility, units, face markings and calibration; there is no second instrument model.
 * Meshes share resources with the aircraft and must never be disposed by this preview.
 */
export function createAircraftInstrumentViews({
  model,
  spec,
  displays,
}: AircraftInstrumentSource): AircraftInstrumentView[] {
  const interior = spec.visual.interior;
  if (!interior) return [];
  model.updateWorldMatrix(true, true);
  const cabins = interior.nodes.flatMap((name) => {
    const node = model.getObjectByName(name);
    return node ? [node] : [];
  });
  const nodes = new Map<string, THREE.Object3D>();
  for (const cabin of cabins) cabin.traverse((node) => nodes.set(node.name, node));
  const result: AircraftInstrumentView[] = [];
  for (const kind of ['speed', 'altitude'] as const) {
    if (spec.visual.displays?.some((display) => display.page === 'pfd')) {
      const tape = displays?.tapeView(kind);
      if (tape !== undefined) {
        result.push({
          kind,
          node: 'aircraft-displays',
          unit: kind === 'speed' ? 'kt' : 'ft',
          ...tape,
        });
        continue;
      }
    }
    const matches = (source: string): boolean => {
      const roots = measurement(source, interior);
      const allowed =
        kind === 'speed' ? ['airspeed', 'trueAirspeed', 'equivalentAirspeed'] : ['altitude'];
      return roots.size > 0 && [...roots].every((root) => allowed.includes(root));
    };
    // Author order selects the primary station before duplicated or standby instruments.
    const binding = interior.bindings.find(
      (b) =>
        nodes.has(b.node) &&
        matches(b.source) &&
        ((b.property === 'rotation' && b.axis === 'z') ||
          (b.property === 'visible' && b.keys?.length === 11 && b.keys[0]?.[0] === -1)),
    );
    if (!binding) continue;
    const target = nodes.get(binding.node);
    const frame = target?.parent;
    if (!target || !frame) continue;
    const inverse = new THREE.Matrix4().copy(frame.matrixWorld).invert();
    let center: THREE.Vector3;
    let half: number;
    if (binding.property === 'rotation') {
      center = target.position.clone();
      const box = boundsIn(target, new THREE.Matrix4().copy(target.matrixWorld).invert());
      if (box.isEmpty()) continue;
      // A needle occupies about three quarters of its face radius. Enclose the complete bezel,
      // including the other pointers of a multi-needle altimeter, at any needle angle.
      half =
        Math.max(
          Math.abs(box.min.x),
          Math.abs(box.max.x),
          Math.abs(box.min.y),
          Math.abs(box.max.y),
        ) * 1.48;
    } else {
      // numericInstrument's segments share the authored readout frame. Keep all digits together.
      const box = boundsIn(frame, inverse);
      if (box.isEmpty()) continue;
      center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      half = Math.max(size.x * 0.65, size.y * 1.4);
    }
    if (!Number.isFinite(half) || half <= 0) continue;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101719');
    scene.add(new THREE.AmbientLight(0xffffff, 3));
    const camera = new THREE.OrthographicCamera(
      -half,
      half,
      half,
      -half,
      Math.max(0.001, half * 2 - 0.012),
      half * 2 + 0.04,
    );
    camera.position.copy(center).add(new THREE.Vector3(0, 0, -half * 2));
    camera.lookAt(center);
    camera.updateMatrixWorld();
    // Only retain meshes intersecting the crop, including hidden digits that may light later.
    const crop = new THREE.Box3(
      center.clone().add(new THREE.Vector3(-half, -half, -0.025)),
      center.clone().add(new THREE.Vector3(half, half, 0.035)),
    );
    const copies: { source: THREE.Mesh; copy: THREE.Mesh }[] = [];
    const seen = new Set<THREE.Object3D>();
    for (const cabin of binding.property === 'visible' ? [frame] : cabins)
      cabin.traverse((source) => {
        if (!(source instanceof THREE.Mesh) || seen.has(source)) return;
        seen.add(source);
        if (!boundsIn(source, inverse).intersectsBox(crop)) return;
        const copy = new THREE.Mesh(source.geometry, source.material);
        copy.name = source.name;
        copy.matrixAutoUpdate = false;
        copies.push({ source, copy });
        scene.add(copy);
      });
    const sync = (): void => {
      inverse.copy(frame.matrixWorld).invert();
      for (const { source, copy } of copies) {
        copy.matrix.multiplyMatrices(inverse, source.matrixWorld);
        copy.matrixWorldNeedsUpdate = true;
        copy.visible = true;
        // Camera-distance culling of the cockpit must not blank a fly-by's mini instruments.
        for (let node: THREE.Object3D | null = source; node && node !== model; node = node.parent)
          if (!node.visible && !cabins.includes(node)) copy.visible = false;
      }
    };
    sync();
    result.push({
      kind,
      node: binding.node,
      ...(binding.property === 'visible'
        ? { unit: displayUnit(binding.source, interior, kind) }
        : {}),
      scene,
      camera,
      sync,
    });
  }
  return result;
}

export interface AircraftInstrumentDisplayOptions {
  /** Least time between draws in milliseconds (default 50: 20 Hz). */
  frameIntervalMs?: number;
  /** Highest device pixel ratio drawn (default 2). */
  maxPixelRatio?: number;
}

export interface AircraftInstrumentDisplay {
  /**
   * Draw `views` side by side across the canvas, each in a square cell as wide as its share of
   * the canvas (and no taller than it), centered. Call it every frame; it draws at its own rate,
   * and not while the canvas has no size (hidden). The first time it meets a set of views it
   * builds their programs instead of drawing. `prepare` runs just before views are posed, for a
   * host whose world matrices are not current yet (`model.updateWorldMatrix(true, true)`).
   * Returns whether `views` are on show: false while building, without views, or where WebGL is
   * unavailable.
   */
  update(
    views: readonly AircraftInstrumentView[] | undefined,
    nowMs: number,
    prepare?: () => void,
  ): boolean;
  /** Release the WebGL context. The canvas cannot draw again; use a new one. */
  dispose(): void;
}

/**
 * A display for `createAircraftInstrumentViews` in a host canvas, drawn through its own small
 * WebGL context (made on the first update with views, so a canvas never shown costs nothing).
 */
export function createAircraftInstrumentDisplay(
  canvas: HTMLCanvasElement,
  options: AircraftInstrumentDisplayOptions = {},
): AircraftInstrumentDisplay {
  const interval = options.frameIntervalMs ?? 50;
  const maxPixelRatio = options.maxPixelRatio ?? 2;
  let renderer: THREE.WebGLRenderer | undefined;
  let unavailable = false;
  let disposed = false;
  let shown: readonly AircraftInstrumentView[] | undefined;
  // The views whose shaders are built. A first draw would build every program in one frame: a
  // hitch of up to 90 ms when boarding.
  let compiled: readonly AircraftInstrumentView[] | undefined;
  let compiling: readonly AircraftInstrumentView[] | undefined;
  let lastFrame = Number.NEGATIVE_INFINITY;
  return {
    update(views, nowMs, prepare) {
      if (disposed || unavailable || views === undefined || views.length === 0) return false;
      if (!renderer) {
        try {
          renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
          installRendererListenerRelease(renderer);
          renderer.setClearColor(0x000000, 0);
        } catch (error) {
          console.warn('Aircraft instruments unavailable:', error);
          unavailable = true;
          return false;
        }
      }
      if (views !== shown) {
        shown = views;
        renderer.renderLists.dispose();
        lastFrame = Number.NEGATIVE_INFINITY;
      }
      if (compiled !== views) {
        if (compiling !== views) {
          const pending = views;
          compiling = pending;
          prepare?.();
          for (const view of pending) view.sync();
          // Shown once built; a failed build draws anyway.
          const done = (): void => {
            if (compiling === pending) compiled = pending;
          };
          const target = renderer;
          // Not three's compileAsync: views disposed while it polls made it throw from a timer.
          void Promise.all(
            pending.map((view) => compileWebGlAsync(target, view.scene, view.camera)),
          ).then(done, done);
        }
        return false;
      }
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0 || nowMs - lastFrame < interval) return true;
      lastFrame = nowMs;
      prepare?.();
      const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
      const size = renderer.getSize(new THREE.Vector2());
      if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
      const cell = Math.min(width / views.length, height);
      const left = (width - cell * views.length) / 2;
      // WebGL counts the viewport from the bottom.
      const bottom = (height - cell) / 2;
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      for (const [index, view] of views.entries()) {
        view.sync();
        renderer.setViewport(left + index * cell, bottom, cell, cell);
        renderer.setScissor(left + index * cell, bottom, cell, cell);
        renderer.render(view.scene, view.camera);
      }
      renderer.setScissorTest(false);
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      shown = compiled = compiling = undefined;
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer = undefined;
    },
  };
}
