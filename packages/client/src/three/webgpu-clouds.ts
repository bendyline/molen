import { CONVECTION_WAVES } from '@bendyline/molen-schema';
import * as THREE from 'three';
import {
  abs,
  dot,
  exp,
  Fn,
  float,
  fract,
  If,
  lightPosition,
  lightTargetPosition,
  max,
  mix,
  normalize,
  positionWorld,
  renderGroup,
  select,
  smoothstep,
  texture,
  uniform,
  vec2,
} from 'three/tsl';
import {
  DirectionalLightNode,
  MeshBasicNodeMaterial,
  type Node,
  type NodeBuilder,
  type WebGPURenderer,
} from 'three/webgpu';
import type { CloudShadowUniforms } from '../weather/cloud-shadows';
import type { CloudTextures, CloudUniforms } from '../weather/clouds';
import { cloudVolume } from './webgpu-cloud-volume';

export { createWebGpuSheetMaterial } from './webgpu-cloud-sheets';

// The cloud deck and cloud shadows as TSL nodes: the same model as the GLSL in clouds.ts and
// cloud-shadows.ts, line for line, reading the same uniform objects. Kept behind the WebGPU
// driver import boundary; WebGL never loads the node runtime.

type F = Node<'float'>;
type V2 = Node<'vec2'>;
type V3 = Node<'vec3'>;
type V4 = Node<'vec4'>;

/** WebGPU deck material reading `u` and `t` by reference. */
export function createWebGpuCloudMaterial(u: CloudUniforms, t: CloudTextures): THREE.Material {
  const cloud = cloudVolume(u, t);
  const material = new MeshBasicNodeMaterial({
    name: 'molen:clouds',
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  material.colorNode = cloud;
  // One pass: the front and back faces of a proxy are the same cloud.
  material.forceSinglePass = true;
  return material;
}

/**
 * Multiply every directional light by the cloud shadow, as the WebGL hook in cloud-shadows.ts
 * does. Call before the renderer builds its first lit material.
 */
export function installWebGpuCloudShadows(
  renderer: WebGPURenderer,
  uniforms: CloudShadowUniforms,
): void {
  const map = uniforms.molenCloudMap.value;
  // In the render group, as three's own light uniforms are: r184 copies an object-group uniform
  // into a plain material's buffer only when its object changes, so a static mesh would keep the
  // values of its first frame (shadows off) for good.
  const shadow = uniform(uniforms.molenCloudShadow.value).setGroup(renderGroup);
  const field = uniform(uniforms.molenCloudCellMap.value).setGroup(renderGroup);
  const body = uniform(uniforms.molenCloudBody.value).setGroup(renderGroup);
  const phases = uniform(uniforms.molenCloudWaves.value).setGroup(renderGroup);
  const fit = uniform(uniforms.molenCloudFit.value).setGroup(renderGroup);
  const factor = (light: THREE.Light): F =>
    Fn(() => {
      const result = float(1).toVar();
      // Off (no clouds, or a cloud quality without their shadows) costs a uniform test, as the
      // GLSL path's early return does. Unbranched, every lit fragment read the cloud map for
      // each directional light whether or not anything cast a shadow.
      If(shadow.x.greaterThan(0), () => {
        const toLight = normalize(lightPosition(light).sub(lightTargetPosition(light))).toVar();
        const world = positionWorld;
        const cast = mix(shadow.y, shadow.z, fit.z);
        const xz = world.xz.add(
          toLight.xz.mul(max(cast.sub(world.y), 0).div(max(toLight.y, 0.05))),
        ) as unknown as V2;
        // An explicit level, so the lookup may sit inside the branch.
        const w = texture(map, xz.mul(field.x).add(field.yz), 0) as unknown as V4;
        // Match the field and slow coverage modulation used by the volume.
        const wave = (i: number, phase: F) => {
          const [period, dx, dz] = CONVECTION_WAVES[i] as readonly [number, number, number];
          return abs(
            fract(dot(xz, vec2(dx / period, dz / period)).add(phase))
              .mul(2)
              .sub(1),
          ).oneMinus();
        };
        const variation = wave(0, phases.x)
          .add(wave(1, phases.y))
          .add(wave(2, phases.z))
          .sub(1.5)
          .div(1.5);
        const inside = mix(w.b, w.r, body.x).sub(body.y).sub(body.w.mul(variation)).mul(body.z);
        const cover = smoothstep(field.w.negate(), field.w, inside).mul(mix(phases.w, 1, w.g));
        // Above the layer there is nothing left to cast it; a light below the horizon casts none.
        const strength = select(
          toLight.y.greaterThan(0),
          shadow.x.mul(smoothstep(shadow.y, shadow.z, world.y).oneMinus()),
          float(0),
        );
        result.assign(mix(float(1), exp(cover.mul(fit.y).negate()), strength));
      });
      return result;
    })() as unknown as F;
  class CloudShadowedLightNode extends DirectionalLightNode {
    override setupDirect(builder: NodeBuilder): { lightDirection: Node; lightColor: Node } {
      const direct = super.setupDirect(builder) as { lightDirection: Node; lightColor: Node };
      const light = this.light as THREE.Light;
      return { ...direct, lightColor: (direct.lightColor as V3).mul(factor(light)) };
    }
  }
  // A renderer without three's node library (a stand-in driver) simply has no cloud shadows.
  renderer.library?.lightNodes?.set(
    THREE.DirectionalLight,
    CloudShadowedLightNode as unknown as new (
      light: THREE.Light,
    ) => DirectionalLightNode,
  );
}
