import * as THREE from 'three';
import {
  abs,
  cameraWorldMatrix,
  dot,
  exp,
  Fn,
  max,
  min,
  output,
  positionView,
  renderGroup,
  select,
  smoothstep,
  step,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import type { HazeUniforms } from './haze';
import { displayFogBlend, displayFogInput } from './webgpu-display-fog';

type F = Node<'float'>;
type V4 = Node<'vec4'>;

/** Integral used by both the cloud ray and a surface ray. See the GLSL in haze.ts.
 * Sorting the heights avoids division by zero even with eager WGSL select operands. */
export function aerialExtinction(haze: V4, distance: F, rise: F): F {
  const a = max(haze.z, 0).mul(haze.y).toVar();
  const b = max(haze.z.add(rise), 0).mul(haze.y).toVar();
  const span = abs(b.sub(a)).toVar();
  const column = select(
    span.lessThan(1e-4),
    exp(a.negate()),
    abs(exp(a.negate()).sub(exp(b.negate()))).div(max(span, 1e-4)),
  );
  return exp(haze.x.mul(distance).mul(column).negate()).oneMinus();
}

/** Three applies scene fog before tone mapping on WebGPU: the haze blends display colors as
 * WebGL's does (webgpu-display-fog.ts), from the scene-linear horizon. Render-group uniforms are
 * shared across materials, including objects in a replayed bundle. */
export function createWebGpuHaze(scene: THREE.Scene, u: HazeUniforms): () => void {
  const haze = uniform(u.molenHaze.value).setGroup(renderGroup);
  const sun = uniform(u.molenHazeSun.value).setGroup(renderGroup);
  const top = uniform(u.molenFogTop.value).setGroup(renderGroup);
  const limits = new THREE.Vector4();
  const tint = new THREE.Color();
  const range = uniform(limits).setGroup(renderGroup);
  const color = uniform(tint).setGroup(renderGroup);
  const node = Fn(() => {
    const ray = cameraWorldMatrix.mul(vec4(positionView, 0)).xyz.toVar();
    const distance = ray.length().toVar();
    const end = top.y.add(ray.y);
    const low = min(top.y, end);
    const height = abs(ray.y);
    const below = select(
      height.lessThan(0.001),
      step(low, top.x),
      top.x.sub(low).div(max(height, 0.001)).clamp(0, 1),
    );
    const depth = positionView.z.negate();
    const linear = smoothstep(
      range.x,
      range.y,
      select(top.z.greaterThan(0), distance.mul(below), depth),
    );
    const squared = range.z.mul(depth);
    const base = select(
      range.w.greaterThan(0),
      exp(squared.mul(squared).negate()).oneMinus(),
      linear,
    );
    const factor = max(base, aerialExtinction(haze, distance, ray.y));
    const toward = max(dot(ray.xz.div(max(ray.xz.length(), 1e-4)), sun.xz), 0);
    const warm = sun.w.mul(toward).mul(toward).mul(haze.w);
    const blended = displayFogBlend({
      surface: output.rgb,
      fogColor: color.rgb,
      factor,
      tint: vec3(1, 1, 1).add(vec3(0.1, 0.02, -0.14).mul(warm)),
      display: displayFogInput,
    }) as Node<'vec3'>;
    return vec4(blended, output.a);
  })();
  return () => {
    if (scene.fogNode && scene.fogNode !== node) return;
    const f = scene.fog;
    if (!f || !(u.molenHaze.value.w || u.molenFogTop.value.z)) {
      if (scene.fogNode === node) scene.fogNode = null;
      return;
    }
    tint.copy(f.color);
    if (f instanceof THREE.Fog) limits.set(f.near, f.far, 0, 0);
    else limits.set(0, 1, f.density, 1);
    scene.fogNode = node;
  };
}
