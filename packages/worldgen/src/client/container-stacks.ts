/**
 * Shipping-container stacks drawn as one box each: the `builtin:box.containers` placement model.
 * A yard holds thousands of stacks, so a stack stays one instanced unit box (12 triangles), and
 * what makes it read as containers at street level is drawn in its material, as a stand-in's
 * storeys are (`standInWallMaterial` in instanced-box.ts):
 *
 * - **Tiers.** The box's width is one container's (8 ft, ISO); its height is a whole number of
 *   tiers, each `TIER_OVER_WIDTH` of the width (8 ft 6 in). Each tier's walls show their top and
 *   bottom rails as a darker line, and every tier but the top one wears a paint of its own: one
 *   of the common line colors (`CONTAINER_PAINTS`) or the stack's color, a little lighter or
 *   darker. The top tier keeps the stack's color, so a yard seen from above (its roofs) is what
 *   its placements say.
 * - **Ends and sides.** The long walls (the box's local ±x faces) show corner posts at both ends
 *   and their corrugation; the ends (local ±z) show door frames, the doors' meeting line and
 *   their locking bars. Local z is the container's length: a 20 ft and a 40 ft box differ only in
 *   their z scale.
 *
 * Every line is filtered by the pixel and fades out where a tier, a rib or a bar spans less than
 * about a pixel, and the tier rails are balanced by lighter wall so a far stack keeps its mean,
 * as the storeys do. It is a few arithmetic operations per container pixel: no texture, no
 * extra vertices, no extra draw (the stacks are one set as before).
 *
 * WebGL only (`onBeforeCompile`): a node material (WebGPU) is returned as it is, plain boxes.
 *
 * Related files: instanced-box.ts (the shared unit box, `createInstancedPlacements`, which picks
 * this material for the model). A host lays the stacks out (a port's yard layout).
 *
 * Gotchas:
 * - The tier count is read from the instance's proportions (height over width), so a stack must
 *   be scaled as containers are: width one container's, height tiers × `TIER_OVER_WIDTH` × width.
 * - The per-tier paint is chosen from the instance's position in its own frame (its batch's), so
 *   it is stable for a placement, not tied to the world.
 */

import type * as THREE from 'three';

/** A container tier's height over its width (ISO: 8 ft 6 in over 8 ft). */
export const TIER_OVER_WIDTH: number = 2.59 / 2.44;

/**
 * Paints a lower tier may wear, sRGB: line and lessor colors as they weather (dusty blue, steel
 * blue, rust red, brick, white, grey, beige, olive), muted like the yard's own palette.
 */
export const CONTAINER_PAINTS: ReadonlyArray<readonly [number, number, number]> = [
  [0.42, 0.55, 0.66],
  [0.3, 0.38, 0.5],
  [0.62, 0.27, 0.22],
  [0.55, 0.36, 0.3],
  [0.86, 0.86, 0.84],
  [0.66, 0.67, 0.67],
  [0.76, 0.7, 0.58],
  [0.46, 0.5, 0.4],
];
/** Share of lower tiers wearing one of the paints rather than the stack's own color. */
const PAINTED = 0.6;

/** Each rail's share of its tier, its shade, and the wall's shade between that keeps the mean. */
const RAIL = 0.055;
const RAIL_SHADE = 0.5;
const RAIL_WALL = (1 - 2 * RAIL * RAIL_SHADE) / (1 - 2 * RAIL);
/** Corner posts' share of a container width at each end of a long wall, and their shade. */
const POST = 0.09;
const POST_SHADE = 0.62;
/** Corrugation: ribs per container width along a long wall, and how much they light and shade. */
const RIBS = 8;
const RIB_DEPTH = 0.08;

const linear = (value: number): number =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const vec3 = ([r, g, b]: readonly [number, number, number]): string =>
  `vec3(${linear(r).toFixed(4)}, ${linear(g).toFixed(4)}, ${linear(b).toFixed(4)})`;

const STACK_VERTEX = /* glsl */ `
#ifdef USE_INSTANCING
  vec3 molenStackSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vec2 molenStackAt = floor(instanceMatrix[3].xz * 4.0);
#else
  vec3 molenStackSize = vec3(1.0, ${TIER_OVER_WIDTH.toFixed(4)}, 5.0);
  vec2 molenStackAt = vec2(0.0);
#endif
  float molenStackTiers = max(1.0, floor(molenStackSize.y / (molenStackSize.x * ${TIER_OVER_WIDTH.toFixed(4)}) + 0.5));
  float molenStackLength = molenStackSize.z / max(molenStackSize.x, 1e-6);
  // Tiers up the stack, container widths along its length, its width across (0-1), its hash.
  vMolenStack = vec4(
    position.y * molenStackTiers,
    (position.z + 0.5) * molenStackLength,
    position.x + 0.5,
    fract(sin(mod(molenStackAt.x * 127.1 + molenStackAt.y * 311.7, 6283.0)) * 43758.5453)
  );
  // Long wall, end wall, tiers, length.
  vMolenStackFace = vec4(step(0.5, abs(normal.x)), step(0.5, abs(normal.z)), molenStackTiers, molenStackLength);
#ifdef USE_INSTANCING_COLOR
  vMolenStackColor = instanceColor.rgb;
#else
  vMolenStackColor = vec3(1.0);
#endif
`;

const PAINT_ARRAY = `vec3[${CONTAINER_PAINTS.length}](${CONTAINER_PAINTS.map(vec3).join(', ')})`;

const STACK_FRAGMENT = /* glsl */ `
  {
    vec4 stack = vMolenStack;
    // Derivatives first, outside any branch.
    float tierAa = max(fwidth(stack.x), 1e-4);
    float alongAa = max(fwidth(stack.y), 1e-4);
    float acrossAa = max(fwidth(stack.z), 1e-4);
    float sideWall = vMolenStackFace.x, endWall = vMolenStackFace.y;
    // Tops and bottoms are the box as it was: the top tier's roof is the stack's color.
    if (sideWall + endWall > 0.5) {
      float tiers = vMolenStackFace.z, lengthW = vMolenStackFace.w;
      // The tier this fragment is on: every tier below the top wears its own paint.
      float tier = clamp(floor(stack.x), 0.0, tiers - 1.0);
      float tierHash = fract(stack.w * 97.0 + tier * 0.6180340);
      if (tier < tiers - 1.5) {
        const vec3 paints[${CONTAINER_PAINTS.length}] = ${PAINT_ARRAY};
        vec3 paint = tierHash < ${PAINTED.toFixed(2)}
          ? paints[int(fract(tierHash * 7.31) * ${CONTAINER_PAINTS.length.toFixed(1)})]
          : vMolenStackColor * (0.88 + fract(tierHash * 13.7) * 0.22);
        diffuseColor.rgb *= paint / max(vMolenStackColor, vec3(0.03));
      }
      // Rails at each tier's top and bottom, filtered by the pixel, gone below one; the wall
      // between is lighter by what they take, so a far stack keeps its mean.
      float tierF = fract(stack.x);
      float rail = 1.0 - smoothstep(${RAIL.toFixed(3)} - 0.5 * tierAa, ${RAIL.toFixed(3)} + 0.5 * tierAa, min(tierF, 1.0 - tierF));
      float tierShown = 1.0 - smoothstep(0.25, 0.6, tierAa);
      float shade = mix(1.0, mix(${RAIL_WALL.toFixed(4)}, ${RAIL_SHADE.toFixed(2)}, rail), tierShown);
      if (sideWall > 0.5) {
        // Long walls: corner posts at both ends, and the corrugation's ribs.
        float postEdge = min(stack.y, lengthW - stack.y);
        float post = 1.0 - smoothstep(${POST.toFixed(3)} - 0.5 * alongAa, ${POST.toFixed(3)} + 0.5 * alongAa, postEdge);
        float postShown = 1.0 - smoothstep(0.1, 0.25, alongAa);
        shade *= mix(1.0, ${POST_SHADE.toFixed(2)}, post * postShown);
        float ribShown = (1.0 - smoothstep(0.35, 0.7, alongAa * ${RIBS.toFixed(1)})) * (1.0 - post);
        shade *= 1.0 + ${RIB_DEPTH.toFixed(3)} * cos(6.2831853 * stack.y * ${RIBS.toFixed(1)}) * ribShown;
      } else {
        // End walls: door frame at each side, the doors' meeting line, four locking bars.
        float frame = 1.0 - smoothstep(0.07 - 0.5 * acrossAa, 0.07 + 0.5 * acrossAa, min(stack.z, 1.0 - stack.z));
        float barF = abs(fract(stack.z * 6.0 + 0.5) - 0.5) / 6.0;
        float bar = 1.0 - smoothstep(0.012 - 0.5 * acrossAa, 0.012 + 0.5 * acrossAa, barF);
        float doorShown = 1.0 - smoothstep(0.03, 0.08, acrossAa);
        shade *= mix(1.0, 0.6, max(frame, bar * 0.8) * doorShown);
      }
      diffuseColor.rgb *= shade;
    }
  }
`;

const stacked = new WeakMap<THREE.Material, THREE.Material>();

/**
 * `base` (the flat material box placements are drawn with) drawing container stacks (see the
 * header), one per base. WebGL only: a node material, or one whose shader lacks three's color
 * chunk, is returned as it is.
 */
export function containerStackMaterial(base: THREE.Material): THREE.Material {
  if ((base as { isNodeMaterial?: boolean }).isNodeMaterial === true) return base;
  let material = stacked.get(base);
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
    const varyings =
      'varying vec4 vMolenStack;\nvarying vec4 vMolenStackFace;\nvarying vec3 vMolenStackColor;\n';
    shader.vertexShader = `${varyings}${shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n${STACK_VERTEX}`,
    )}`;
    shader.fragmentShader = `${varyings}${shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>\n${STACK_FRAGMENT}`,
    )}`;
  };
  const key = base.customProgramCacheKey.bind(base);
  own.customProgramCacheKey = (): string => `${key()}|containers`;
  own.name = `${base.name}:containers`;
  base.addEventListener('dispose', () => own.dispose());
  material = own;
  stacked.set(base, material);
  return material;
}
