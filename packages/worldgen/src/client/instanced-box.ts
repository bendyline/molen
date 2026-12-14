/**
 * Instanced unit shapes for degraded buildings (and any `builtin:box` placement set): the box, and
 * `builtin:roof.gable`, the roof that stands on a pitched stand-in's box as its own instance, so
 * it can be as high as the style's slope makes it on that plan and take the roof's color. A
 * neighbourhood seen from above then reads as its roofs, not as boxes.
 *
 * `builtin:box.gable` is the older single shape, a box whose walls stop at `GABLE_BOX_EAVE` of
 * its height under a roof ridged along local x. Its roof is a fixed share of its height (a
 * two-storey house came out at 45 degrees), so it is kept for props only.
 *
 * A flat stand-in whose roof has a color of its own is `builtin:box.walls` (the box open at top
 * and bottom) under a `builtin:roof.flat` cap in that color, so a dark membrane roof or a pale
 * gravel one reads from above as its full roof does. On WebGL a stand-in's walls are drawn with a
 * hint of their storeys (`standInWallMaterial`): a darker band where each floor's windows are and
 * lighter wall between, in proportions that keep the facade's mean, faded out once a storey spans
 * less than about a pixel, so a district of stand-ins does not read as blank blocks and keeps its
 * brightness.
 *
 * `builtin:box.containers` is the unit box drawn as a stack of shipping containers (tiers, rails,
 * corner posts, doors and a paint per tier, in its material: see container-stacks.ts).
 */

import { InstanceBatch } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { GABLE_BOX_EAVE } from '../kernel/building';
import { PLACEMENT_STRIDE, type PlacementSet } from '../kernel/types';
import { containerStackMaterial } from './container-stacks';

let unitBox: THREE.BoxGeometry | undefined;
let gableBox: THREE.BufferGeometry | undefined;
let gableRoof: THREE.BufferGeometry | undefined;
let boxWalls: THREE.BufferGeometry | undefined;
let flatRoof: THREE.BufferGeometry | undefined;

/** Roof shade under a stand-in's wall color: weathered shingle rather than painted wall. */
const GABLE_ROOF_SHADE = 0.46;

/**
 * Shared unit gable house: footprint [-0.5, 0.5]², walls to `GABLE_BOX_EAVE`, ridge along x at
 * height 1, a small overhang, flat-shaded (each face its own vertices).
 */
export function gableBoxGeometry(): THREE.BufferGeometry {
  if (gableBox !== undefined) return gableBox;
  const e = GABLE_BOX_EAVE;
  const o = 0.06;
  const positions: number[] = [];
  const colors: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], shade: number) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < 6; i++) colors.push(shade, shade, shade);
  };
  const tri = (a: number[], b: number[], c: number[], shade: number) => {
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(shade, shade, shade);
  };
  // Long walls (±z) and gable ends (±x), counter-clockwise from outside.
  quad([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, e, 0.5], [-0.5, e, 0.5], 1);
  quad([0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, e, -0.5], [0.5, e, -0.5], 1);
  quad([0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, e, -0.5], [0.5, e, 0.5], 1);
  tri([0.5, e, 0.5], [0.5, e, -0.5], [0.5, 1, 0], 1);
  quad([-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, e, 0.5], [-0.5, e, -0.5], 1);
  tri([-0.5, e, -0.5], [-0.5, e, 0.5], [-0.5, 1, 0], 1);
  // Roof planes, overhanging the walls a little on every side.
  const drop = (o / 0.5) * (1 - e);
  quad(
    [-0.5 - o, e - drop, 0.5 + o],
    [0.5 + o, e - drop, 0.5 + o],
    [0.5 + o, 1, 0],
    [-0.5 - o, 1, 0],
    GABLE_ROOF_SHADE,
  );
  quad(
    [0.5 + o, e - drop, -0.5 - o],
    [-0.5 - o, e - drop, -0.5 - o],
    [-0.5 - o, 1, 0],
    [0.5 + o, 1, 0],
    GABLE_ROOF_SHADE,
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  gableBox = geometry;
  return geometry;
}

/**
 * Shared unit gable roof, the roof of a pitched stand-in: it stands on a footprint [-0.5, 0.5]²
 * with its eaves at y = 0 along the long sides (±z), its ridge along x at height 1 and a small
 * overhang, flat-shaded. Scaled by a stand-in's plan and its roof's height, so the slope is the
 * style's on a plan of any depth. The instance color is the roof's, and nothing is shaded
 * darker: a stand-in's roof shows the mean color its full roof does.
 */
export function gableRoofGeometry(): THREE.BufferGeometry {
  if (gableRoof !== undefined) return gableRoof;
  const o = 0.06;
  const positions: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[]) =>
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
  // The gable ends, in the walls' planes, counter-clockwise from outside.
  positions.push(0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0);
  positions.push(-0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0);
  // The two slopes, carried past the walls on every side at the same slope.
  const drop = o / 0.5;
  quad([-0.5 - o, -drop, 0.5 + o], [0.5 + o, -drop, 0.5 + o], [0.5 + o, 1, 0], [-0.5 - o, 1, 0]);
  quad([0.5 + o, -drop, -0.5 - o], [-0.5 - o, -drop, -0.5 - o], [-0.5 - o, 1, 0], [0.5 + o, 1, 0]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(new Float32Array(positions.length).fill(1), 3),
  );
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  gableRoof = geometry;
  return geometry;
}

/**
 * Shared unit box walls, a flat stand-in's under its own roof: the unit box's four sides (base at
 * y = 0, top at 1) with no top or bottom, unshaded.
 */
export function boxWallsGeometry(): THREE.BufferGeometry {
  if (boxWalls !== undefined) return boxWalls;
  const positions: number[] = [];
  const normals: number[] = [];
  const side = (corners: number[][], normal: number[]): void => {
    const [a, b, c, d] = corners as [number[], number[], number[], number[]];
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < 6; i++) normals.push(...normal);
  };
  // Counter-clockwise from outside.
  side(
    [
      [-0.5, 0, 0.5],
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
      [-0.5, 1, 0.5],
    ],
    [0, 0, 1],
  );
  side(
    [
      [0.5, 0, -0.5],
      [-0.5, 0, -0.5],
      [-0.5, 1, -0.5],
      [0.5, 1, -0.5],
    ],
    [0, 0, -1],
  );
  side(
    [
      [0.5, 0, 0.5],
      [0.5, 0, -0.5],
      [0.5, 1, -0.5],
      [0.5, 1, 0.5],
    ],
    [1, 0, 0],
  );
  side(
    [
      [-0.5, 0, -0.5],
      [-0.5, 0, 0.5],
      [-0.5, 1, 0.5],
      [-0.5, 1, -0.5],
    ],
    [-1, 0, 0],
  );
  boxWalls = unitShape(positions, normals);
  return boxWalls;
}

/**
 * Shared unit flat roof: a square [-0.5, 0.5]² at y = 0 facing up, unshaded: it caps
 * `builtin:box.walls` in the roof's color, the mean its full roof shows.
 */
export function flatRoofGeometry(): THREE.BufferGeometry {
  if (flatRoof !== undefined) return flatRoof;
  const positions = [
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5,
  ];
  flatRoof = unitShape(
    positions,
    new Array<number>(18).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)),
  );
  return flatRoof;
}

function unitShape(positions: number[], normals: number[]): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(new Float32Array(positions.length).fill(1), 3),
  );
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/** The shared stand-in geometry for a box placement set's model, or undefined for other models. */
export function buildingBoxGeometry(modelRef: string): THREE.BufferGeometry | undefined {
  if (modelRef === 'builtin:box' || modelRef === 'builtin:box.containers') return unitBoxGeometry();
  if (modelRef === 'builtin:box.walls') return boxWallsGeometry();
  if (modelRef === 'builtin:roof.gable') return gableRoofGeometry();
  if (modelRef === 'builtin:roof.flat') return flatRoofGeometry();
  if (modelRef === 'builtin:box.gable') return gableBoxGeometry();
  return undefined;
}

/** Storey height and the share of each storey the window band takes, from its sill up. */
const STOREY = 3.2;
const BAND_FROM = 0.3;
const BAND_TO = 0.72;
/** The band's shade, and the wall's between bands, keeping the storey's mean at 1. */
const BAND_SHADE = 0.62;
const WALL_SHADE = (1 - (BAND_TO - BAND_FROM) * BAND_SHADE) / (1 - (BAND_TO - BAND_FROM));

const STOREY_VERTEX = /* glsl */ `
#ifdef USE_INSTANCING
  vMolenStorey = vec2(position.y * length(instanceMatrix[1].xyz), 1.0 - abs(normal.y));
#else
  vMolenStorey = vec2(position.y, 1.0 - abs(normal.y));
#endif
`;

const STOREY_FRAGMENT = /* glsl */ `
  {
    // Meters up the wall; a storey's window band, softened by the pixel and gone below one.
    float storeyY = vMolenStorey.x;
    float storeyAa = max(fwidth(storeyY), 1e-4);
    float storeyF = fract(storeyY / ${STOREY.toFixed(2)});
    float storeyW = 0.5 * storeyAa / ${STOREY.toFixed(2)};
    float storeyBand = smoothstep(${BAND_FROM.toFixed(2)} - storeyW, ${BAND_FROM.toFixed(2)} + storeyW, storeyF) *
      (1.0 - smoothstep(${BAND_TO.toFixed(2)} - storeyW, ${BAND_TO.toFixed(2)} + storeyW, storeyF));
    float storeyShown = (1.0 - smoothstep(0.35, 0.8, storeyAa / ${STOREY.toFixed(2)})) * vMolenStorey.y;
    diffuseColor.rgb *= mix(1.0, mix(${WALL_SHADE.toFixed(4)}, ${BAND_SHADE.toFixed(2)}, storeyBand), storeyShown);
  }
`;

const storeyed = new WeakMap<THREE.Material, THREE.Material>();

/**
 * Whether `set` is building stand-in walls: a batch's `buildings:` sets or a lone building's
 * (`building`), in the whole box or the walls-only model. Props, scatter and mapped models drawn
 * as boxes are not.
 */
export function standsInForBuildings(set: PlacementSet): boolean {
  return (
    (set.modelRef === 'builtin:box' || set.modelRef === 'builtin:box.walls') &&
    (set.setId === 'building' || set.setId.startsWith('buildings:'))
  );
}

/**
 * `base` (a stand-in's flat wall material) drawing its walls with a hint of storeys (see the
 * header), one per base. WebGL only: a node material, or one whose shader lacks three's color
 * chunk, is returned as it is.
 */
export function standInWallMaterial(base: THREE.Material): THREE.Material {
  if ((base as { isNodeMaterial?: boolean }).isNodeMaterial === true) return base;
  let material = storeyed.get(base);
  if (material !== undefined) return material;
  const own = base.clone();
  const hook = base.onBeforeCompile;
  own.onBeforeCompile = function (this: THREE.Material, shader, renderer): void {
    hook.call(this, shader, renderer);
    if (
      !shader.vertexShader.includes('#include <begin_vertex>') ||
      !shader.fragmentShader.includes('#include <color_fragment>')
    )
      return;
    shader.vertexShader = `varying vec2 vMolenStorey;\n${shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n${STOREY_VERTEX}`,
    )}`;
    shader.fragmentShader = `varying vec2 vMolenStorey;\n${shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>\n${STOREY_FRAGMENT}`,
    )}`;
  };
  const key = base.customProgramCacheKey.bind(base);
  own.customProgramCacheKey = (): string => `${key()}|storeys`;
  own.name = `${base.name}:storeys`;
  base.addEventListener('dispose', () => own.dispose());
  material = own;
  storeyed.set(base, material);
  return material;
}

/** Shared unit cube with its base at y = 0 and a darker top face baked into vertex colors. */
export function unitBoxGeometry(): THREE.BoxGeometry {
  if (unitBox === undefined) {
    unitBox = new THREE.BoxGeometry(1, 1, 1);
    unitBox.translate(0, 0.5, 0);
    const normals = unitBox.getAttribute('normal');
    const colors = new Float32Array(normals.count * 3);
    for (let index = 0; index < normals.count; index++) {
      const shade = normals.getY(index) > 0.5 ? 0.72 : normals.getY(index) < -0.5 ? 0.5 : 1;
      colors[index * 3] = shade;
      colors[index * 3 + 1] = shade;
      colors[index * 3 + 2] = shade;
    }
    unitBox.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  return unitBox;
}

/**
 * One instanced mesh for a placement set; geometry is shared, instance buffers are owned. It is an
 * `InstanceBatch`, so on WebGPU every set drawn with one material shares one shader build.
 */
export function createInstancedPlacements(
  set: PlacementSet,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  name = `worldgen:${set.setId}`,
): InstanceBatch {
  // A building stand-in's walls show their storeys (see `standInWallMaterial`), a container stack
  // its tiers and doors (`containerStackMaterial`); a prop drawn as a box (hoarding, a crate) is
  // plain.
  const drawn = standsInForBuildings(set)
    ? standInWallMaterial(material)
    : set.modelRef === 'builtin:box.containers'
      ? containerStackMaterial(material)
      : material;
  const mesh = new InstanceBatch(geometry, drawn, set.count);
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);
  // The batch's bounds, from each placement's turn about the vertical, scale and position as it
  // is written: three's own passes transform eight corners of every instance, and a prop set's
  // batches walked their instances four times, most of assembling them on the main thread.
  if (geometry.boundingBox === null) geometry.computeBoundingBox();
  const model = geometry.boundingBox as THREE.Box3;
  const midX = (model.min.x + model.max.x) / 2,
    midY = (model.min.y + model.max.y) / 2,
    midZ = (model.min.z + model.max.z) / 2,
    halfX = (model.max.x - model.min.x) / 2,
    halfY = (model.max.y - model.min.y) / 2,
    halfZ = (model.max.z - model.min.z) / 2;
  const bounds = new THREE.Box3();
  for (let index = 0; index < set.count; index++) {
    const offset = index * PLACEMENT_STRIDE;
    position.set(
      set.data[offset] as number,
      set.data[offset + 1] as number,
      set.data[offset + 2] as number,
    );
    quaternion.setFromAxisAngle(up, set.data[offset + 3] as number);
    scale.set(
      set.data[offset + 4] as number,
      set.data[offset + 5] as number,
      set.data[offset + 6] as number,
    );
    matrix.compose(position, quaternion, scale);
    mesh.setMatrixAt(index, matrix);
    if (!model.isEmpty()) {
      const yaw = set.data[offset + 3] as number;
      const cos = Math.cos(yaw),
        sin = Math.sin(yaw);
      const cx = scale.x * midX,
        cy = scale.y * midY,
        cz = scale.z * midZ;
      const hx = Math.abs(scale.x) * halfX,
        hy = Math.abs(scale.y) * halfY,
        hz = Math.abs(scale.z) * halfZ;
      const x = position.x + cos * cx + sin * cz,
        y = position.y + cy,
        z = position.z - sin * cx + cos * cz;
      const ex = Math.abs(cos) * hx + Math.abs(sin) * hz,
        ez = Math.abs(sin) * hx + Math.abs(cos) * hz;
      if (x - ex < bounds.min.x) bounds.min.x = x - ex;
      if (x + ex > bounds.max.x) bounds.max.x = x + ex;
      if (y - hy < bounds.min.y) bounds.min.y = y - hy;
      if (y + hy > bounds.max.y) bounds.max.y = y + hy;
      if (z - ez < bounds.min.z) bounds.min.z = z - ez;
      if (z + ez > bounds.max.z) bounds.max.z = z + ez;
    }
    // Placement colors are sRGB-encoded like every procedural color (see SRGB_TO_LINEAR_BYTE).
    color.setRGB(
      set.data[offset + 7] as number,
      set.data[offset + 8] as number,
      set.data[offset + 9] as number,
      THREE.SRGBColorSpace,
    );
    mesh.setColorAt(index, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.boundingBox = bounds;
  mesh.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
  return mesh;
}
