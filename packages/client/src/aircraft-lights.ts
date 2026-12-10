/**
 * Aircraft lights: the glow of every lamp in `spec.visual.lights` (position lights, beacons and
 * strobes, landing, taxi and logo lights), drawn as one additive, vertex-coloured mesh parented
 * to the model, like the afterburner flame (`aircraft-exhaust.ts`): one draw per aircraft, no
 * custom shader, the same on WebGL and WebGPU. The light the lamps throw on the world is the Earth
 * host's (`EarthNightLighting`, through the renderer's lamp field); this module only draws the
 * lamps themselves.
 *
 * Each lamp is a small disc turned to face the camera, bright and nearly white at its centre and
 * its own colour toward the rim. It is lit while its switch group's actuator is on
 * (`aircraftLightGroupOn`), its gear is down if it rides on the gear, and its collision part has
 * not broken off. A flashing lamp is lit for any frame a flash falls in, so a 50 ms strobe still
 * shows at 14 frames a second (`aircraftLightFlash`), and every lamp is seen only from its sector
 * (`aircraftLightVisibility`): the red light on the left wingtip only from ahead and the left.
 *
 * At night a lamp's glare is larger and brighter. Far off it never shrinks below a pixel or two
 * on screen, as a real light at night does not, and dims as it gets farther instead, so a distant
 * aircraft is still its lights. Because a disc that large would be cut by the airframe it sits on,
 * each is drawn a little toward the camera, and the sectors, not the depth buffer, hide a lamp
 * behind its own aircraft.
 *
 * Related: `@bendyline/molen-schema`'s `aircraft-lights.ts` (data and rules), `aircraft.ts`
 * (`createAircraftVisual` creates and updates this), the Earth host's `night-lighting.ts` (beams).
 *
 * Gotchas: the mesh is not frustum culled (a clamped glow outgrows any fixed bounds); it ignores
 * the scene's fog material path and applies haze itself, since fog on an additive material tints
 * it toward the fog colour instead of dimming it; and the camera it faces is the host's
 * (`updateView`) or, for hosts that give none (ambient traffic), the one that last drew it.
 */
import {
  type AircraftInputData,
  type AircraftSpec,
  type AircraftStateData,
  aircraftLightFlash,
  aircraftLightGroupOn,
  aircraftLightVisibility,
  type ResolvedAircraftLight,
  resolveAircraftLights,
} from '@bendyline/molen-schema';
import * as THREE from 'three';

/**
 * Points round each glow, and its rings: radius as a share of the glare, how far toward white,
 * and brightness. The brightness falls as the square of the radius, as glare in the eye or a lens
 * does, so a brighter lamp saturates a wider core but stays a point with a halo, never a disc.
 */
const SEGMENTS = 16;
const RINGS = [
  { radius: 0.06, whiten: 0.6, brightness: 0.8 },
  { radius: 0.15, whiten: 0.25, brightness: 0.16 },
  { radius: 0.3, whiten: 0, brightness: 0.045 },
  { radius: 0.55, whiten: 0, brightness: 0.012 },
  { radius: 1, whiten: 0, brightness: 0 },
] as const;
/** The centre: mostly white. */
const CENTER_WHITEN = 0.7;
const CENTER_BRIGHTNESS = 1;
const VERTICES_PER_LIGHT = 1 + RINGS.length * SEGMENTS;
/** Glow brightness at full night as a multiple of a lamp's own: lamps stand out of the dark. */
const NIGHT_GAIN = 2.5;
/** By day a lamp's glare is this share of its night radius. */
const DAY_RADIUS = 0.3;
/**
 * Smallest bright core on screen (the glow's second ring, RINGS[1]), CSS pixels, by day and at
 * night, for a lamp of intensity 1; a brighter lamp's is larger, up to MIN_PIXELS_BRIGHT times (a
 * landing light seen head-on). The halo beyond it fades over a few pixels more.
 */
const MIN_PIXELS_DAY = 0.6;
const MIN_PIXELS_NIGHT = 1;
const MIN_PIXELS_BRIGHT = 1.8;
/**
 * Once a glow is held at its smallest on screen, it dims as (true size / drawn size) to this
 * power: a lamp's light falls with distance, but a bright point stays visible far longer than its
 * shrinking glare would suggest. Position lights carry a few kilometres at night, landing lights
 * and strobes much farther.
 */
const FAR_DIMMING = 0.6;
/** Share of a lamp's light the fog takes at its thickest: lamps carry through haze. */
const HAZE = 0.8;
/** How much of each kind's brightness shows by day, against a bright sky. */
const DAY_GAIN: Readonly<Record<ResolvedAircraftLight['kind'], number>> = {
  navLeft: 0.35,
  navRight: 0.35,
  navTail: 0.3,
  beacon: 0.6,
  strobe: 1,
  landing: 0.8,
  taxi: 0.5,
  turnoff: 0.45,
  logo: 0.1,
  formation: 0.1,
  cockpit: 0,
};
/** Gear position past which lamps on the gear are lit. */
const GEAR_DOWN = 0.99;

export interface AircraftLightsFrame {
  state: AircraftStateData;
  input: AircraftInputData;
  /** The camera in model coordinates; undefined (or not finite) for the one that last drew it. */
  camera: THREE.Vector3 | undefined;
  /** Artificial-light factor, 0 by day to 1 at night (`earthNightFactor`). */
  night: number;
  /** Seconds, for the flash patterns. */
  time: number;
}

export interface AircraftLightsVisual {
  /** The glow mesh (one draw for every lamp), a child of the model; hidden while all are dark. */
  readonly object: THREE.Mesh;
  /** The type's lamps, resolved. */
  readonly lights: readonly ResolvedAircraftLight[];
  /**
   * How lit each lamp (in `lights` order) was at the last `update`, 0..1: switched on, gear and
   * part in place, and its flash. Seen from anywhere, so a host lighting the world around a lamp
   * (a strobe's flash on its wing) flashes in step with the glow.
   */
  readonly levels: Float32Array;
  update(frame: AircraftLightsFrame): void;
}

export interface AircraftCabinLightsVisual {
  /** Overlays on the cabin window glass, one per window mesh, sharing its geometry. */
  readonly objects: readonly THREE.Mesh[];
  /** Light the windows while the cabin lights are on, by the night factor (0 by day). */
  update(on: boolean, night: number): void;
}

/**
 * The cabin windows lit from inside (`spec.visual.cabinLights`): each mesh of the named window
 * materials gets an additive overlay on its own triangles, drawn just in front of them, in a warm
 * cabin white. The overlay shares the window's geometry, so it costs a draw and no memory, and it
 * follows the window through every pose, damage and floating-origin shift. Undefined when the type
 * lights none, or its model has no such material.
 */
export function createAircraftCabinLights(
  model: THREE.Object3D,
  spec: AircraftSpec,
): AircraftCabinLightsVisual | undefined {
  const cabin = spec.visual.cabinLights;
  if (cabin === undefined) return undefined;
  const names = new Set(cabin.materials);
  const material = new THREE.MeshBasicMaterial({
    name: 'aircraft-cabin-lights',
    color: new THREE.Color(cabin.color ?? '#ffe2b0'),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    fog: false,
    opacity: 0,
  });
  const windows: THREE.Mesh[] = [];
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material) || !names.has(mesh.material.name)) return;
    windows.push(mesh);
  });
  if (windows.length === 0) {
    material.dispose();
    return undefined;
  }
  const objects = windows.map((window) => {
    const overlay = new THREE.Mesh(window.geometry, material);
    overlay.name = 'aircraft-cabin-lights';
    overlay.castShadow = false;
    overlay.receiveShadow = false;
    overlay.visible = false;
    overlay.userData.walkIgnore = true;
    overlay.userData.shadowCaster = false;
    overlay.raycast = () => {};
    window.add(overlay);
    return overlay;
  });
  // Windows of an occupied cabin: most lit, as a full flight's are (occupancy, default 0.9).
  const strength = 0.85 * (cabin.occupancy ?? 0.9);
  return {
    objects,
    update(on, rawNight) {
      const night = Math.max(0, Math.min(1, Number.isFinite(rawNight) ? rawNight : 0));
      const lit = on && night > 0;
      material.opacity = lit ? night * strength : 0;
      for (const overlay of objects) overlay.visible = lit;
    },
  };
}

/** A hash of a string to 0..1, for each aircraft's own flash phase. */
function phaseOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10007) / 10007;
}

/** Whether a collision part, or any part it hangs from, has broken off. */
function partGone(spec: AircraftSpec, state: AircraftStateData, part: string | undefined): boolean {
  for (let id = part, depth = 0; id !== undefined && depth < 64; depth++) {
    if (state.damage?.[id]?.detached) return true;
    id = spec.collisionParts?.find((candidate) => candidate.id === id)?.parent;
  }
  return false;
}

/**
 * The glow of every lamp a type declares, or undefined when it declares none. Each instance gets
 * its own flash phase, so two aircraft of a type do not flash in step.
 */
export function createAircraftLights(
  model: THREE.Object3D,
  spec: AircraftSpec,
): AircraftLightsVisual | undefined {
  const lights = resolveAircraftLights(spec).filter((light) => light.intensity > 0);
  if (lights.length === 0) return undefined;
  const count = lights.length * VERTICES_PER_LIGHT;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 4);
  const indices: number[] = [];
  for (let l = 0; l < lights.length; l++) {
    const base = l * VERTICES_PER_LIGHT;
    const ring = (r: number, k: number): number => base + 1 + r * SEGMENTS + (k % SEGMENTS);
    for (let k = 0; k < SEGMENTS; k++) {
      indices.push(base, ring(0, k), ring(0, k + 1));
      for (let r = 0; r + 1 < RINGS.length; r++)
        indices.push(
          ring(r, k),
          ring(r + 1, k),
          ring(r + 1, k + 1),
          ring(r, k),
          ring(r + 1, k + 1),
          ring(r, k + 1),
        );
    }
  }
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const color = new THREE.BufferAttribute(colors, 4).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', color);
  geometry.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({
    name: 'aircraft-lights',
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    // Added light needs no back-to-front pass (three's would re-check the program twice a draw).
    forceSinglePass: true,
    fog: false,
    // Light only adds: nothing behind a lamp is darkened.
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'aircraft-lights';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  // A glow held at its smallest on screen is metres across far off: no fixed bounds hold it.
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  mesh.visible = false;
  mesh.userData.walkIgnore = true;
  mesh.userData.vehicleGeometry = true;
  mesh.userData.shadowCaster = false;
  mesh.raycast = () => {};
  model.add(mesh);

  // What the renderer that last drew the glows tells of the view: where its camera was, how
  // many radians a CSS pixel spans, and its fog.
  let drawnFrom: THREE.Vector3 | undefined;
  let pixelAngle = (2 * Math.tan(Math.PI / 6)) / 900;
  let fog: THREE.Fog | THREE.FogExp2 | null = null;
  const size = new THREE.Vector2();
  mesh.onBeforeRender = (renderer, scene, camera) => {
    drawnFrom = (drawnFrom ?? new THREE.Vector3()).setFromMatrixPosition(camera.matrixWorld);
    const projection = camera.projectionMatrix.elements[5] ?? 0;
    const height = (renderer as { getSize?(target: THREE.Vector2): THREE.Vector2 }).getSize?.(
      size,
    ).y;
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera && projection > 0 && height)
      pixelAngle = 2 / (projection * height);
    fog = scene.fog as THREE.Fog | THREE.FogExp2 | null;
  };

  const phase = phaseOf(model.uuid) * 10;
  const levels = new Float32Array(lights.length);
  let previousTime: number | undefined;
  const lastViewer = new THREE.Vector3();
  const lamp = new THREE.Vector3();
  const toViewer = new THREE.Vector3();
  const across = new THREE.Vector3();
  const upward = new THREE.Vector3();
  const point = new THREE.Vector3();
  const tint = new THREE.Color();
  const core = new THREE.Color();
  const white = new THREE.Color(1, 1, 1);
  const linear = lights.map((light) => new THREE.Color(light.color));
  const toward: [number, number, number] = [0, 0, 0];
  const setVertex = (index: number, p: THREE.Vector3, c: THREE.Color, scale: number): void => {
    positions[index * 3] = p.x;
    positions[index * 3 + 1] = p.y;
    positions[index * 3 + 2] = p.z;
    colors[index * 4] = c.r * scale;
    colors[index * 4 + 1] = c.g * scale;
    colors[index * 4 + 2] = c.b * scale;
    colors[index * 4 + 3] = 0;
  };
  const clear = (l: number): void => {
    const from = l * VERTICES_PER_LIGHT;
    positions.fill(0, from * 3, (from + VERTICES_PER_LIGHT) * 3);
    colors.fill(0, from * 4, (from + VERTICES_PER_LIGHT) * 4);
  };
  const haze = (distance: number): number => {
    if (fog === null) return 1;
    const thick =
      (fog as THREE.FogExp2).isFogExp2 === true
        ? 1 - Math.exp(-(((fog as THREE.FogExp2).density * distance) ** 2))
        : THREE.MathUtils.smoothstep(distance, (fog as THREE.Fog).near, (fog as THREE.Fog).far);
    return 1 - HAZE * thick;
  };

  return {
    object: mesh,
    lights,
    levels,
    update({ state, input, camera: given, night: rawNight, time }) {
      const night = Math.max(0, Math.min(1, Number.isFinite(rawNight) ? rawNight : 0));
      const from = previousTime;
      previousTime = time;
      let camera = given && Number.isFinite(given.x + given.y + given.z) ? given : undefined;
      if (camera === undefined && drawnFrom !== undefined) {
        model.updateWorldMatrix(true, false);
        camera = model.worldToLocal(lastViewer.copy(drawnFrom));
      }
      const scale = Math.max(1e-6, model.scale.x);
      const gear = state.gearPosition ?? Number(input.gear);
      const minPixels = MIN_PIXELS_DAY + (MIN_PIXELS_NIGHT - MIN_PIXELS_DAY) * night;
      let lit = false;
      for (const [l, light] of lights.entries()) {
        const on =
          aircraftLightGroupOn(light.group, state.actuators, input.actuators) &&
          (!light.withGear || gear >= GEAR_DOWN) &&
          !partGone(spec, state, light.part);
        const flash = on
          ? aircraftLightFlash(
              light.pattern,
              from === undefined ? undefined : from + phase,
              time + phase,
            )
          : 0;
        levels[l] = flash;
        if (flash <= 0 || camera === undefined) {
          clear(l);
          continue;
        }
        lamp.fromArray(light.position);
        toViewer.copy(camera).sub(lamp);
        const distance = toViewer.length();
        if (!(distance > 1e-3)) {
          clear(l);
          continue;
        }
        toViewer.divideScalar(distance);
        toward[0] = toViewer.x;
        toward[1] = toViewer.y;
        toward[2] = toViewer.z;
        const seen = aircraftLightVisibility(light, toward);
        const gain = DAY_GAIN[light.kind] + (NIGHT_GAIN - DAY_GAIN[light.kind]) * night;
        // Its glare, and the smallest it is drawn on screen; held there, it dims with distance.
        const glare = light.radius * (DAY_RADIUS + (1 - DAY_RADIUS) * night);
        const metres = distance * scale;
        const smallest =
          (minPixels / RINGS[1].radius) *
          Math.min(MIN_PIXELS_BRIGHT, Math.max(0.8, Math.sqrt(light.intensity * seen))) *
          pixelAngle *
          metres;
        const drawn = Math.max(glare, smallest);
        const far = drawn > glare && glare > 0 ? (glare / drawn) ** FAR_DIMMING : 1;
        const brightness = light.intensity * gain * flash * seen * far * haze(metres);
        if (brightness <= 1e-4) {
          clear(l);
          continue;
        }
        lit = true;
        const radius = drawn / scale;
        // A disc square to the view, drawn a little toward the camera, clear of the skin it is on.
        across.set(0, 1, 0).cross(toViewer);
        if (across.lengthSq() < 1e-8) across.set(1, 0, 0);
        across.normalize();
        upward.crossVectors(toViewer, across).normalize();
        lamp.addScaledVector(toViewer, Math.min(radius, distance * 0.5));
        const own = linear[l] as THREE.Color;
        const base = l * VERTICES_PER_LIGHT;
        core.copy(own).lerp(white, CENTER_WHITEN);
        setVertex(base, lamp, core, brightness * CENTER_BRIGHTNESS);
        for (const [r, ring] of RINGS.entries()) {
          tint.copy(own).lerp(white, ring.whiten);
          for (let k = 0; k < SEGMENTS; k++) {
            const angle = (k * 2 * Math.PI) / SEGMENTS;
            point
              .copy(lamp)
              .addScaledVector(across, Math.cos(angle) * radius * ring.radius)
              .addScaledVector(upward, Math.sin(angle) * radius * ring.radius);
            setVertex(base + 1 + r * SEGMENTS + k, point, tint, brightness * ring.brightness);
          }
        }
      }
      mesh.visible = lit;
      if (lit) {
        position.needsUpdate = true;
        color.needsUpdate = true;
      }
    },
  };
}
