/** Batched streetlamp emitters and terrain-draped light pools, shared by both backends. */
import { createNightGlow, NIGHT_GLOW_STRIDE } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';

/** Tile-local luminaire position and its pavement receiver height above the terrain. */
export interface TerrainStreetLight {
  x: number;
  y: number;
  z: number;
  yaw: number;
  groundLift: number;
  /** A post-top lantern (glowing all round), not a mast arm's downward lens. */
  post?: boolean;
  /**
   * The lit head's size, m (across, up, along `yaw`), centred on the lamp, for a fixture that is
   * not the surface's own (a placed lamp model's lens: molen-worldgen-earth's prop lamps). Absent,
   * the surface's mast arm or post-top head.
   */
  head?: readonly [number, number, number];
}

const HEAD_SIZE = [0.48, 0.12, 0.85] as const;
const HEAD = new THREE.BoxGeometry(...HEAD_SIZE);
/** The lens box stretched round a post-top lantern: just proud of its 0.38 m glass. */
const POST_HEAD_SCALE = new THREE.Vector3(0.42 / 0.48, 0.46 / 0.12, 0.42 / 0.85);
const UNIT_SCALE = new THREE.Vector3(1, 1, 1);
const LIGHT_COLOR = '#ffe1a1';
/**
 * A lamp's pool of light on the ground: its radius, m, its rings (shares of the radius) and the
 * sectors round each, and how strong its middle is at full night. The light falls off as
 * (1 - r²)³, to nothing at the edge: a soft spread rather than a lit disc. (A 9 m pool of
 * (1 - r²)² at 0.38 read from the air as a hard circle under every lamp.)
 */
const POOL_RADIUS = 12;
const POOL_RINGS = [0, 0.25, 0.5, 0.75, 1] as const;
const POOL_SECTORS = 12;
const POOL_STRENGTH = 0.22;

/** No point lights: two draws per tile, bounded by the surface fixture budget. */
export function appendTerrainStreetLights(
  group: THREE.Group,
  lights: readonly TerrainStreetLight[],
  context: TerrainPyramidTileLayerContext,
): void {
  group.userData.streetLights = lights;
  if (!lights.length) return;
  const headMaterial = new THREE.MeshBasicMaterial({
    color: LIGHT_COLOR,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const heads = new THREE.InstancedMesh(HEAD, headMaterial, lights.length);
  heads.name = 'surface:night-lamps';
  heads.userData.terrainOwnedInstances = true;
  heads.userData.terrainOwnedMaterial = true;
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const tint = new THREE.Color(LIGHT_COLOR);
  const rotation = new THREE.Quaternion();
  const matrix = new THREE.Matrix4();
  const headScale = new THREE.Vector3();
  for (const [i, light] of lights.entries()) {
    rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), light.yaw);
    if (light.head !== undefined)
      headScale.set(
        light.head[0] / HEAD_SIZE[0],
        light.head[1] / HEAD_SIZE[1],
        light.head[2] / HEAD_SIZE[2],
      );
    else headScale.copy(light.post ? POST_HEAD_SCALE : UNIT_SCALE);
    heads.setMatrixAt(
      i,
      matrix.compose(new THREE.Vector3(light.x, light.y, light.z), rotation, headScale),
    );
    // Several rings, sampled separately, keep the pool soft and seated on sloping roads.
    const start = positions.length / 3;
    for (const radius of POOL_RINGS) {
      const strength = (1 - radius * radius) ** 3;
      for (let sector = 0; sector < POOL_SECTORS; sector++) {
        const angle = (sector * 2 * Math.PI) / POOL_SECTORS;
        const x = light.x + Math.cos(angle) * radius * POOL_RADIUS;
        const z = light.z + Math.sin(angle) * radius * POOL_RADIUS;
        const y =
          context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z) +
          light.groundLift;
        positions.push(x, y, z);
        colors.push(tint.r * strength, tint.g * strength, tint.b * strength);
      }
    }
    for (let ring = 0; ring < POOL_RINGS.length - 1; ring++)
      for (let sector = 0; sector < POOL_SECTORS; sector++) {
        const a = start + ring * POOL_SECTORS + sector;
        const b = start + ring * POOL_SECTORS + ((sector + 1) % POOL_SECTORS);
        indices.push(a, b + POOL_SECTORS, b, a, a + POOL_SECTORS, b + POOL_SECTORS);
      }
  }
  heads.computeBoundingSphere();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  const poolMaterial = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    // One pass: added light is the same in any order, and three's two-pass draw of a transparent
    // double-sided material marks it for a program check twice a draw, every frame.
    forceSinglePass: true,
    opacity: 0,
  });
  // Added light: the renderer's haze dims it rather than adding its fog color (molen-client haze).
  poolMaterial.defines = { MOLEN_FOG_DIMS: '' };
  const pools = new THREE.Mesh(geometry, poolMaterial);
  pools.name = 'surface:night-pools';
  pools.userData.terrainOwnedGeometry = true;
  pools.userData.terrainOwnedMaterial = true;
  for (const mesh of [heads, pools]) {
    mesh.userData.walkIgnore = true;
    mesh.userData.shadowCaster = false;
    mesh.material.visible = false;
    group.add(mesh);
  }
}

/**
 * A lamp's glare as a point of light (`createNightGlow` of molen-client): a warm core about a
 * meter across, never drawn under 1.6 pixels, so a lit street far off is a string of lights.
 */
const GLOW_RADIUS = 0.5;
const GLOW_PIXELS = 1.6;
const GLOW_GAIN = 2.2;

/**
 * A tile's lamps as glows (`surface:night-glow`), drawn with `material`, the surface renderer's
 * (`createNightGlowMaterialAsync`), which the tile borrows. Built where the tile is shown, on the
 * main thread, from `userData.streetLights` alike for direct and worker-built tiles.
 */
export function createTerrainLampGlow(
  lights: readonly TerrainStreetLight[],
  material: THREE.Material,
): THREE.Mesh {
  const tint = new THREE.Color(LIGHT_COLOR).multiplyScalar(GLOW_GAIN);
  const data = new Float32Array(lights.length * NIGHT_GLOW_STRIDE);
  lights.forEach((light, i) => {
    data.set(
      [light.x, light.y, light.z, GLOW_RADIUS, tint.r, tint.g, tint.b, GLOW_PIXELS],
      i * NIGHT_GLOW_STRIDE,
    );
  });
  const glow = createNightGlow(data, material, lights.length, 'surface:night-glow');
  glow.userData.terrainOwnedGeometry = true;
  return glow;
}

/**
 * Sign faces that light up after dark, and how strongly. Street names read as lit panels; the
 * other boards as retroreflective faces caught by lamps and headlights. Blank backs never glow.
 */
const SIGN_GLOW: Readonly<Record<string, number>> = {
  'surface:street-names': 0.85,
  'surface:road-signs': 0.6,
};

/**
 * Night overlays for a surface tile's lettered sign faces: each shares its face mesh's geometry
 * (no copy) and draws it unlit, fading in with the night factor like the lamps. Call after the
 * face meshes are in `group`, on direct and worker-built tiles alike.
 */
export function appendTerrainSignGlow(group: THREE.Object3D): void {
  for (const [name, strength] of Object.entries(SIGN_GLOW)) {
    const faces = group.children.find((child) => child.name === name) as THREE.Mesh | undefined;
    if (!faces?.isMesh) continue;
    const material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      // Coplanar with the lit faces: pull forward so the overlay wins the depth test.
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
      // A flat overlay draws each triangle once either way; three's two-pass draw of a
      // transparent double-sided material would mark it for a program check twice a frame.
      forceSinglePass: true,
    });
    material.visible = false;
    const glow = new THREE.Mesh(faces.geometry, material);
    glow.name = `surface:night-${name.slice('surface:'.length)}`;
    // The face mesh owns (and disposes) the shared geometry.
    glow.userData.terrainOwnedMaterial = true;
    glow.userData.nightStrength = strength;
    glow.userData.walkIgnore = true;
    glow.userData.shadowCaster = false;
    group.add(glow);
  }
}

/** Updates emission only; tile geometry and street-detail distance culling stay intact. */
export function updateTerrainStreetLights(object: THREE.Object3D, factor: number): void {
  if (!Number.isFinite(factor)) throw new Error('Night factor must be finite');
  const night = Math.max(0, Math.min(1, factor));
  for (const child of object.children) {
    if (!child.name.startsWith('surface:night-')) continue;
    const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
    const strength =
      child.name === 'surface:night-pools'
        ? POOL_STRENGTH
        : ((child.userData.nightStrength as number | undefined) ?? 1);
    material.opacity = night * strength;
    material.visible = night > 0;
  }
}
