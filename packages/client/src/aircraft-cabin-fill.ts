/**
 * Light bounced round inside an aircraft's cabin by day.
 *
 * The scene lights a cockpit with the sun through the glass and the sky's even fill, which reach
 * the ceiling, the side walls and an instrument panel facing aft hardly at all: at midday they
 * rendered at 2 to 4% of white, near black beside the runway outside. In a real cabin the sunlit
 * coaming, seats and floor light the rest. This adds that bounce as a flat irradiance on the
 * cabin's own materials, as a one-texel light map, so colours and textures keep their values and
 * no light is added to the scene. It follows the scene's sun and sky, so it dims through dusk
 * and is all but gone at night, when the cockpit's own lighting takes over.
 */
import * as THREE from 'three';
import { isGlass } from './vehicle-glass';

/** Shares of the sun's and the sky's light on level ground that reach a cabin surface. */
const SUN_SHARE = 0.32;
const SKY_SHARE = 0.65;
/** The bounce where the scene has no environment rig (a stage, a thumbnail). */
const DEFAULT_FILL = 1.1;
/** Interior frames lined where the crew sees the airframe's own skin (`lineSeatFrames`). */
const LINING = /cockpit-[\w-]*lining/;

let white: THREE.DataTexture | undefined;
/** One white texel, shared by every cabin for the life of the page. */
function whiteTexel(): THREE.DataTexture {
  if (white === undefined) {
    white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    white.name = 'aircraft-cabin-fill';
    white.needsUpdate = true;
  }
  return white;
}

const luminance = (color: THREE.Color): number =>
  0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;

const rigs = new WeakMap<THREE.Object3D, THREE.Object3D>();
/** The group holding the scene's sky light and sun: the environment rig, or the sky's lights. */
function lightRig(scene: THREE.Object3D): THREE.Object3D | undefined {
  const known = rigs.get(scene);
  const holdsSky = (group: THREE.Object3D): boolean =>
    group.children.some((child) => child instanceof THREE.HemisphereLight);
  if (known !== undefined && known.parent === scene && holdsSky(known)) return known;
  const found = scene.children.find(holdsSky);
  if (found !== undefined) rigs.set(scene, found);
  return found;
}

const toward = new THREE.Vector3();
/** Irradiance bounced round a cabin in `scene`'s light. */
export function cabinFillLevel(scene: THREE.Object3D): number {
  const rig = lightRig(scene);
  if (rig === undefined) return DEFAULT_FILL;
  let level = 0;
  for (const light of rig.children) {
    if (light instanceof THREE.DirectionalLight) {
      toward.copy(light.position).sub(light.target.position).normalize();
      level += SUN_SHARE * light.intensity * luminance(light.color) * Math.max(0, toward.y);
    } else if (light instanceof THREE.HemisphereLight)
      level += SKY_SHARE * light.intensity * luminance(light.color);
  }
  return level;
}

export interface AircraftCabinFill {
  /** Follow the light of the scene the model is in. */
  update(): void;
}

/**
 * Prepare the materials under `cabin` and the airframe's interior linings. A material the
 * exterior shares gets a copy for the cabin, so the skin outside is not brightened. Call it
 * before anything else holds on to the model's materials.
 */
export function createAircraftCabinFill(
  model: THREE.Object3D,
  cabin: ReadonlySet<string>,
): AircraftCabinFill | undefined {
  const inside: THREE.Mesh[] = [];
  const outside = new Set<THREE.Material>();
  const visit = (object: THREE.Object3D, within: boolean): void => {
    const here = within || cabin.has(object.name);
    if (object instanceof THREE.Mesh && !Array.isArray(object.material)) {
      const material = object.material as THREE.Material;
      if (here || LINING.test(material.name)) inside.push(object);
      else outside.add(material);
    }
    for (const child of object.children) visit(child, here);
  };
  visit(model, false);
  const lit = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  for (const mesh of inside) {
    const material = mesh.material as THREE.Material;
    if (!(material instanceof THREE.MeshStandardMaterial)) continue;
    // Glass passes light, and a material with a light map of its own keeps it.
    if (isGlass(mesh) || (material.lightMap !== null && material.lightMap !== white)) continue;
    let own = lit.get(material);
    if (own === undefined) {
      own = outside.has(material) ? material.clone() : material;
      own.lightMap = whiteTexel();
      own.lightMapIntensity = DEFAULT_FILL;
      lit.set(material, own);
    }
    mesh.material = own;
  }
  if (lit.size === 0) return undefined;
  const materials = [...lit.values()];
  let level = DEFAULT_FILL;
  return {
    update() {
      let scene: THREE.Object3D = model;
      while (scene.parent !== null) scene = scene.parent;
      const next = scene === model ? DEFAULT_FILL : cabinFillLevel(scene);
      if (Math.abs(next - level) < 0.002) return;
      level = next;
      for (const material of materials) material.lightMapIntensity = level;
    },
  };
}
