/** Instanced, self-lit signal lenses. Placement stays data-only for the surface worker. */
import { InstanceBatch } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';

export type TerrainTrafficSignalColor = 'red' | 'amber' | 'green';

/** World-space junction and outward approach direction, shared by heads on that approach. */
export interface TerrainTrafficSignal {
  junction: readonly [number, number];
  direction: readonly [number, number];
  radius: number;
}

/** Return the simulation's colour, or undefined to use the decorative deterministic cycle. */
export type TerrainTrafficSignalResolver = (
  signal: TerrainTrafficSignal,
) => TerrainTrafficSignalColor | undefined;

export interface TerrainSignalHead extends TerrainTrafficSignal {
  x: number;
  y: number;
  z: number;
  yaw: number;
  group: number;
  groups: number;
  offset: number;
}

const LENS = new THREE.CircleGeometry(0.16, 16);
// Glass, though dark: an unlit lens still catches the sky.
const DARK = new THREE.MeshStandardMaterial({ roughness: 0.3 });
// An illuminated lens remains bright with no sun/ambient light. Basic material works on both
// graphics backends and keeps all illuminated lenses in one instanced draw per tile.
const LIT = new THREE.MeshBasicMaterial({ toneMapped: false });
const COLORS = [new THREE.Color('#ff3425'), new THREE.Color('#ffbd18'), new THREE.Color('#21f581')];
const OFF = COLORS.map((color) => color.clone().multiplyScalar(0.035));
const STATES = new WeakMap<THREE.Object3D, TerrainTrafficSignalColor[]>();
/** Radius of the night glow round a lit lens: a soft disc, brightest at the lens. */
const GLOW_RADIUS = 0.5;
const GLOW = (() => {
  const geometry = new THREE.CircleGeometry(GLOW_RADIUS, 24);
  const position = geometry.getAttribute('position');
  const shade = new Float32Array(position.count * 3);
  // Center vertex full, rim black: additive blending fades the disc out to nothing.
  for (let i = 0; i < position.count; i++) {
    const v = Math.max(0, 1 - Math.hypot(position.getX(i), position.getY(i)) / GLOW_RADIUS);
    shade.set([v, v, v], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  return geometry;
})();

function lensMatrix(head: TerrainSignalHead, lens: number, front: number): THREE.Matrix4 {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(
      head.x + Math.sin(head.yaw) * front,
      head.y + 0.38 - lens * 0.38,
      head.z + Math.cos(head.yaw) * front,
    ),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), head.yaw),
    new THREE.Vector3(1, 1, 1),
  );
}

/**
 * Two shared draws per tile: all unlit lenses, then one illuminated lens per head. A third, the
 * lit lenses' glow (`surface:night-signal-glow`), shows after dark through the night factor.
 */
export function appendTerrainSignalLenses(
  object: THREE.Group,
  heads: readonly TerrainSignalHead[],
): void {
  object.userData.trafficSignalHeads = heads;
  if (!heads.length) return;
  const dark = new InstanceBatch(LENS, DARK, heads.length * 3);
  dark.name = 'surface:signal-lenses';
  const lit = new InstanceBatch(LENS, LIT, heads.length);
  lit.name = 'surface:signal-lit';
  lit.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (const [i, head] of heads.entries())
    for (let lens = 0; lens < 3; lens++) {
      dark.setMatrixAt(i * 3 + lens, lensMatrix(head, lens, 0.205));
      dark.setColorAt(i * 3 + lens, OFF[lens] as THREE.Color);
    }
  // Its own material per tile: the night factor sets its opacity, as for the lamps.
  const glow = new InstanceBatch(
    GLOW,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      opacity: 0,
    }),
    heads.length,
  );
  glow.name = 'surface:night-signal-glow';
  // Added light: the renderer's haze dims it rather than adding its fog color (molen-client haze).
  glow.material.defines = { MOLEN_FOG_DIMS: '' };
  glow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  glow.material.visible = false;
  glow.userData.terrainOwnedMaterial = true;
  glow.userData.walkIgnore = true;
  glow.userData.shadowCaster = false;
  dark.userData.terrainOwnedInstances = true;
  lit.userData.terrainOwnedInstances = true;
  glow.userData.terrainOwnedInstances = true;
  object.add(dark, lit, glow);
  updateTerrainSurfaceSignals(object, 0);
  dark.computeBoundingSphere();
}

interface SignalLenses {
  lit: THREE.InstancedMesh | undefined;
  glow: THREE.InstancedMesh | undefined;
}
const LENSES = new WeakMap<THREE.Object3D, SignalLenses>();

/** A surface object's lit lenses and their night glow, found once: they are made with it. */
function signalLenses(object: THREE.Object3D): SignalLenses {
  let lenses = LENSES.get(object);
  if (lenses === undefined) {
    lenses = {
      lit: object.getObjectByName('surface:signal-lit') as THREE.InstancedMesh | undefined,
      glow: object.getObjectByName('surface:night-signal-glow') as THREE.InstancedMesh | undefined,
    };
    // Not before they exist: a later call looks again.
    if (lenses.lit !== undefined) LENSES.set(object, lenses);
  }
  return lenses;
}

/**
 * Whether a surface object's signal lenses are drawn: it has signals, and they are within their
 * draw distance (`TerrainSurfaceRenderer.updateDetail` hides them past it). A renderer advances
 * only these; one coming back into range shows what it last showed until its next advance.
 */
export function terrainSignalLensesShown(object: THREE.Object3D): boolean {
  const heads = object.userData.trafficSignalHeads as TerrainSignalHead[] | undefined;
  if (!heads?.length) return false;
  return signalLenses(object).lit?.visible !== false;
}

/** Advance a direct/static surface object with an absolute time in seconds. */
export function updateTerrainSurfaceSignals(
  object: THREE.Object3D,
  elapsedSeconds: number,
  resolve?: TerrainTrafficSignalResolver,
): void {
  if (!Number.isFinite(elapsedSeconds)) throw new Error('Signal time must be finite');
  const heads = object.userData.trafficSignalHeads as TerrainSignalHead[] | undefined;
  if (!heads?.length) return;
  const { lit, glow } = signalLenses(object);
  if (lit === undefined) return;
  const previous = STATES.get(object) ?? [];
  let changed = false;
  for (const [i, head] of heads.entries()) {
    // 24 s green, 3 s amber, 2 s all-red clearance; opposite approaches share a group.
    const cycle = head.groups * 29;
    const time = (((elapsedSeconds + head.offset) % cycle) + cycle) % cycle;
    const phase = Math.floor(time / 29);
    const within = time % 29;
    const color =
      resolve?.(head) ??
      (phase !== head.group || within >= 27 ? 'red' : within < 24 ? 'green' : 'amber');
    if (previous[i] === color) continue;
    previous[i] = color;
    const lens = color === 'red' ? 0 : color === 'amber' ? 1 : 2;
    lit.setMatrixAt(i, lensMatrix(head, lens, 0.212));
    lit.setColorAt(i, COLORS[lens] as THREE.Color);
    // Just in front of the lit lens, in its colour.
    glow?.setMatrixAt(i, lensMatrix(head, lens, 0.22));
    glow?.setColorAt(i, COLORS[lens] as THREE.Color);
    changed = true;
  }
  STATES.set(object, previous);
  if (changed) {
    lit.instanceMatrix.needsUpdate = true;
    if (lit.instanceColor) lit.instanceColor.needsUpdate = true;
    // A colour change moves the active lens; refresh its bounds at the same low frequency.
    lit.computeBoundingSphere();
    if (glow) {
      glow.instanceMatrix.needsUpdate = true;
      if (glow.instanceColor) glow.instanceColor.needsUpdate = true;
      glow.computeBoundingSphere();
    }
  }
}
