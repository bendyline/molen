/**
 * A cockpit's live displays, painted from the flown aircraft's telemetry: every screen the spec's
 * `visual.displays` declares, on two shared canvases and in two draw calls.
 *
 * The model carries each screen's bezel and dark glass with a still picture on it. When the camera
 * comes within `PAINT_RANGE` of the pilot's eye (someone is in the seat, or leaning in at the
 * door), `createAircraftDisplays` makes the canvases, paints every page and lays a mesh over the
 * glasses. The primary pages are repainted and uploaded at every tick (`TICK` seconds). The others
 * have their own sheet: one is repainted a tick, in turn, and the sheet is uploaded once a round,
 * because an upload sends the whole canvas. Farther away nothing is painted and no canvas exists,
 * so parked aircraft and traffic cost nothing. Screens that show the same page at the same size
 * (a captain's and a first officer's) share one picture.
 *
 * `mapScreen` gives a host (the Earth view) a canvas of its own to paint a live map on; it is
 * drawn under the symbols of the page that has a map area.
 *
 * Related: `aircraft-display-pages.ts` (what the pages look like), `vehicle-screen.ts` (a single
 * live surface on a model's own screen, for cars and round-gauge cockpits), `aircraft-hud.ts`,
 * `aircraft-instruments.ts` (`tapeView` stands in for a dial beside the chase camera), the
 * entities package's `glass-screens.mjs` (which declares displays and builds their glass).
 *
 * Gotchas: like a backlit panel the mesh is unlit and not tone mapped; `night` dims it. Without a
 * 2D canvas (Node) the still pictures stay. A paused world (`timeSeconds` standing still) is not
 * repainted.
 */
import type { AircraftDisplaySpec, AircraftSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import {
  type DisplayContext,
  type DisplayMap,
  type DisplayReading,
  displayMapArea,
  paintDisplayPage,
  paintDisplayTape,
} from './aircraft-display-pages';
import type { ModelSignals } from './model-signals';
import type { VehicleScreen } from './vehicle-screen';

/** Camera distance from the pilot's eye within which displays are live, meters. */
const PAINT_RANGE = 3.2;
/** Least time between paintings, seconds: the primary pages run at 15 a second. */
const TICK = 1 / 15;
/** Fewest ticks in a round of the other pages: their sheet uploads at most about 4 times a second. */
const ROUND = 4;
/** Largest canvas, pixels a side, and the detail pages are painted at while it holds. */
const MOST = 1024;
const DENSITY = 2300;
/** Clear border round a page so mipmaps of one do not bleed into the next, pixels. */
const GUTTER = 2;
/** Clearance of the live face in front of the model's glass, meters. */
const PROUD = 0.0012;
const KNOTS = 3600 / 1852;
const FEET = 1 / 0.3048;
const SEA_DENSITY = 1.225;

interface Cell {
  spec: AircraftDisplaySpec;
  x: number;
  y: number;
  w: number;
  h: number;
  map?: DisplayMap;
}

/** Pages that are uploaded together: one canvas, one mesh. */
interface Sheet {
  cells: Cell[];
  context: DisplayContext;
  texture: THREE.Texture;
  material: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
}

export interface AircraftDisplays {
  /** The live faces, the primary pages' first; empty until someone is near enough to read them. */
  readonly meshes: readonly THREE.Mesh[];
  /** Pages painted since the start, for tests and performance checks. */
  readonly painted: number;
  /** Pose and repaint; `near` is the camera's distance from the pilot's eye, meters. */
  update(signals: ModelSignals, near: number, timeSeconds: number): void;
  /**
   * A canvas for a live map under the first page with a map area; undefined where no page has one
   * or there is no 2D canvas. The caller paints it and calls `refresh`, as on a vehicle's screen.
   */
  mapScreen(): VehicleScreen | undefined;
  /** The primary display's speed or altitude scale by itself, on a canvas of its own. */
  tapeView(kind: 'speed' | 'altitude'): AircraftTapeView | undefined;
  dispose(): void;
}

/** One scale of a primary display, for a panel beside the chase camera. */
export interface AircraftTapeView {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  sync(): void;
  dispose(): void;
}

function canvas2d(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement | OffscreenCanvas; context: DisplayContext } | undefined {
  try {
    // Drawn on the CPU: it is uploaded several times a second, and a GPU canvas stalls on that.
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      return context ? { canvas, context } : undefined;
    }
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      return context ? { canvas, context } : undefined;
    }
  } catch {
    // No 2D canvas here.
  }
  return undefined;
}

const number = (value: number | undefined, otherwise = 0): number =>
  value !== undefined && Number.isFinite(value) ? value : otherwise;

/** The telemetry the visuals are posed with, in the units a cockpit shows. @internal */
export function displayReading(
  signals: ModelSignals,
  spec: AircraftSpec,
  time: number,
): DisplayReading {
  const airspeed = number(signals.airspeed);
  const density = number(signals.airDensity, SEA_DENSITY);
  const indicated = number(
    signals.equivalentAirspeed,
    airspeed * Math.sqrt(Math.max(0, density) / SEA_DENSITY),
  );
  const heading = number(signals.trueHeading, Math.PI - number(signals.heading, Math.PI));
  const engines = spec.engines ?? (spec.engine ? [{ ...spec.engine, id: 'main' }] : []);
  const degrees = (heading * 180) / Math.PI;
  const tank = spec.fuel?.capacity ?? 0;
  return {
    airspeed: Math.max(0, indicated * KNOTS),
    trueAirspeed: Math.max(0, airspeed * KNOTS),
    groundSpeed: number(signals.groundSpeed, airspeed) * KNOTS,
    mach: number(signals.mach, airspeed / 340),
    altitude: number(signals.altitude) * FEET,
    radioAltitude: Math.max(0, number(signals.altitudeAGL) * FEET),
    verticalSpeed: number(signals.verticalSpeed) * FEET * 60,
    heading: ((degrees % 360) + 360) % 360,
    pitch: number(signals.pitch),
    roll: number(signals.roll),
    slip: Math.max(-1, Math.min(1, number(signals.sideslip) * 5)),
    angleOfAttack: number(signals.angleOfAttack),
    loadFactor: number(signals.loadFactor, 1),
    turnRate: number(signals.yawRate),
    gear: number(signals.gear, 1),
    flaps: number(signals.flaps),
    fuel: tank > 0 ? Math.max(0, Math.min(1, number(signals.fuel, tank) / tank)) : 1,
    fuelCapacity: tank,
    onGround: number(signals.grounded) > 0.5,
    engines: engines.map((engine) => ({
      speed: Math.min(
        1.1,
        number(signals[`engines.${engine.id}.rpmNormalized`], number(signals.rpm)),
      ),
      power: number(signals[`engines.${engine.id}.power`], number(signals.power)),
      afterburner: number(signals[`engines.${engine.id}.afterburner`]),
      failed: number(signals[`engines.${engine.id}.failed`]) > 0.5,
    })),
    time,
  };
}

/** Two screens that show the same thing at the same size share a picture. */
const pictureKey = (d: AircraftDisplaySpec): string =>
  [
    d.page,
    d.style,
    d.size.map((v) => v.toFixed(4)).join('x'),
    d.engine,
    d.engines,
    d.title,
    d.lines?.join('|'),
  ].join('/');

/** Lay the cells out in shelves on the smallest canvas that holds them, shrinking past `MOST`. */
function layOut(specs: readonly AircraftDisplaySpec[]): {
  cells: Cell[];
  width: number;
  height: number;
} {
  for (let density = DENSITY; ; density *= 0.94) {
    const cells = specs
      .map((spec) => ({
        spec,
        x: 0,
        y: 0,
        w: Math.max(48, Math.round(spec.size[0] * density)),
        h: Math.max(48, Math.round(spec.size[1] * density)),
      }))
      .sort((a, b) => b.h - a.h);
    for (const width of [256, 512, MOST]) {
      let x = 0;
      let y = 0;
      let shelf = 0;
      let fits = true;
      for (const cell of cells) {
        const w = cell.w + 2 * GUTTER;
        const h = cell.h + 2 * GUTTER;
        if (w > width) fits = false;
        if (x + w > width) {
          x = 0;
          y += shelf;
          shelf = 0;
        }
        cell.x = x + GUTTER;
        cell.y = y + GUTTER;
        x += w;
        shelf = Math.max(shelf, h);
      }
      const used = y + shelf;
      const height = [128, 256, 512, MOST].find((size) => size >= used);
      if (fits && height !== undefined && height <= width * 2) return { cells, width, height };
    }
  }
}

/** The live displays of `spec`, or undefined when the type declares none. */
export function createAircraftDisplays(
  model: THREE.Object3D,
  spec: AircraftSpec,
): AircraftDisplays | undefined {
  const declared = spec.visual.displays;
  if (declared === undefined || declared.length === 0) return undefined;
  const pictures = new Map<string, AircraftDisplaySpec>();
  for (const display of declared)
    if (!pictures.has(pictureKey(display))) pictures.set(pictureKey(display), display);
  const mapSpec = [...pictures.values()].find((display) => displayMapArea(display).w > 0);
  const primary = (display: AircraftDisplaySpec): boolean =>
    display.page === 'pfd' || (display.page === 'standby' && pictures.size < 3);
  let live: { first?: Sheet; rest?: Sheet } | undefined;
  let unavailable = false;
  let last: number | undefined;
  let turn = 0;
  let painted = 0;
  let reading: DisplayReading | undefined;
  let map:
    | { screen: VehicleScreen; state: DisplayMap & { painted: boolean }; dispose(): void }
    | undefined;
  const tapes: AircraftTapeView[] = [];

  const paint = (sheet: Sheet, cell: Cell, at: DisplayReading): void => {
    const c = sheet.context;
    c.save();
    c.beginPath();
    c.rect(cell.x, cell.y, cell.w, cell.h);
    c.clip();
    c.translate(cell.x, cell.y);
    paintDisplayPage(
      c,
      {
        spec: cell.spec,
        reading: at,
        ...(map !== undefined && cell.spec === mapSpec ? { map: map.state } : {}),
      },
      cell.w,
      cell.h,
    );
    c.restore();
    painted++;
  };

  const sheetOf = (specs: readonly AircraftDisplaySpec[]): Sheet | undefined => {
    const plan = layOut(specs);
    const surface = canvas2d(plan.width, plan.height);
    if (surface === undefined) return undefined;
    const texture = new THREE.CanvasTexture(surface.canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const byPicture = new Map(plan.cells.map((cell) => [pictureKey(cell.spec), cell]));
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const out = new THREE.Vector3();
    const up = new THREE.Vector3();
    const right = new THREE.Vector3();
    const corner = new THREE.Vector3();
    for (const display of declared) {
      const cell = byPicture.get(pictureKey(display));
      if (cell === undefined) continue;
      out.fromArray(display.normal).normalize();
      up.fromArray(display.up ?? [0, 1, 0]);
      right.crossVectors(up, out).normalize();
      up.crossVectors(out, right);
      const base = positions.length / 3;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as const) {
        corner
          .fromArray(display.center)
          .addScaledVector(out, PROUD)
          .addScaledVector(right, (u - 0.5) * display.size[0])
          .addScaledVector(up, (0.5 - v) * display.size[1]);
        positions.push(corner.x, corner.y, corner.z);
        uvs.push((cell.x + u * cell.w) / plan.width, 1 - (cell.y + v * cell.h) / plan.height);
      }
      indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
    material.name = 'aircraft-displays';
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'aircraft-displays';
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.walkIgnore = true;
    mesh.userData.vehicleGeometry = true;
    mesh.userData.vehicleScreen = true;
    // Under the cabin, so it hides and moves with it; declared places are in the model's frame.
    const parent = model.getObjectByName(spec.visual.interior?.nodes[0] ?? '') ?? model;
    model.updateMatrixWorld(true);
    mesh.applyMatrix4(
      new THREE.Matrix4().copy(parent.matrixWorld).invert().multiply(model.matrixWorld),
    );
    parent.add(mesh);
    return { cells: plan.cells, context: surface.context, texture, material, mesh };
  };

  const start = (): void => {
    const all = [...pictures.values()];
    const [first, rest] = [all.filter(primary), all.filter((display) => !primary(display))].map(
      (specs) => (specs.length > 0 ? sheetOf(specs) : undefined),
    );
    if (first === undefined && rest === undefined) unavailable = true;
    else live = { ...(first ? { first } : {}), ...(rest ? { rest } : {}) };
  };
  const sheets = (): Sheet[] =>
    [live?.first, live?.rest].filter((sheet): sheet is Sheet => sheet !== undefined);

  return {
    get meshes() {
      return sheets().map((sheet) => sheet.mesh);
    },
    get painted() {
      return painted;
    },
    update(signals, near, timeSeconds) {
      if (near > PAINT_RANGE || unavailable) {
        // A scale shown beside the chase camera still reads the flight.
        if (tapes.length > 0) reading = displayReading(signals, spec, timeSeconds);
        return;
      }
      const fresh = live === undefined;
      if (fresh) start();
      if (live === undefined) return;
      if (!fresh && last !== undefined && timeSeconds >= last && timeSeconds - last < TICK) return;
      last = timeSeconds;
      reading = displayReading(signals, spec, timeSeconds);
      const night = Math.max(0, Math.min(1, number(signals.night)));
      for (const sheet of sheets()) {
        sheet.material.color.setScalar(1 - 0.45 * night);
        if (!fresh && sheet === live.rest) continue;
        for (const cell of sheet.cells) paint(sheet, cell, reading);
        sheet.texture.needsUpdate = true;
      }
      if (fresh || live.rest === undefined) return;
      const round = Math.max(ROUND, live.rest.cells.length);
      const slot = turn++ % round;
      const next = live.rest.cells[slot];
      if (next !== undefined) paint(live.rest, next, reading);
      if (slot === round - 1) live.rest.texture.needsUpdate = true;
    },
    mapScreen() {
      if (map !== undefined) return map.screen;
      if (mapSpec === undefined) return undefined;
      const area = displayMapArea(mapSpec);
      const width = mapSpec.size[0] * area.w;
      const height = mapSpec.size[1] * area.h;
      const long = Math.max(width, height);
      const surface = canvas2d(
        Math.max(16, Math.round((512 * width) / long)),
        Math.max(16, Math.round((512 * height) / long)),
      );
      if (surface === undefined) return undefined;
      const state = { image: surface.canvas, painted: false };
      const out = new THREE.Vector3().fromArray(mapSpec.normal).normalize();
      const upright = mapSpec.up ?? [0, 1, 0];
      const object = new THREE.Mesh();
      const entry = {
        state,
        dispose(): void {
          map = undefined;
        },
        screen: {
          object,
          display: {
            center: [...mapSpec.center] as [number, number, number],
            normal: out.toArray() as [number, number, number],
            up: [...upright] as [number, number, number],
            width,
            height,
            relief: PROUD,
            parent: model,
          },
          width: surface.canvas.width,
          height: surface.canvas.height,
          context: surface.context,
          refresh(): void {
            state.painted = true;
          },
          dispose(): void {
            entry.dispose();
          },
        } satisfies VehicleScreen,
      };
      map = entry;
      return entry.screen;
    },
    tapeView(kind) {
      const style = (declared.find((display) => display.page === 'pfd') ?? declared[0])?.style;
      const surface = style === undefined ? undefined : canvas2d(256, 256);
      if (style === undefined || surface === undefined) return undefined;
      const texture = new THREE.CanvasTexture(surface.canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(geometry, material));
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      camera.position.z = 1;
      camera.updateMatrixWorld();
      const view: AircraftTapeView = {
        scene,
        camera,
        sync() {
          if (reading === undefined) return;
          paintDisplayTape(surface.context, style, kind, reading, 256);
          texture.needsUpdate = true;
        },
        dispose() {
          const at = tapes.indexOf(view);
          if (at >= 0) tapes.splice(at, 1);
          geometry.dispose();
          material.dispose();
          texture.dispose();
        },
      };
      tapes.push(view);
      return view;
    },
    dispose() {
      for (const view of [...tapes]) view.dispose();
      map = undefined;
      if (live === undefined) return;
      for (const sheet of sheets()) {
        sheet.mesh.removeFromParent();
        sheet.mesh.geometry.dispose();
        sheet.material.dispose();
        sheet.texture.dispose();
      }
      live = undefined;
      unavailable = true;
    },
  };
}
