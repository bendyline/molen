import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createNightUniforms } from '../src/three/night';
import {
  createNightGlow,
  createNightGlowMaterial,
  NIGHT_GLOW_AT,
  NIGHT_GLOW_STRIDE,
  NIGHT_GLOW_TINT,
} from '../src/three/night-glow';

describe('night glow', () => {
  it('draws a quad a light from eight floats each, bounded by every light and its radius', () => {
    const lights = new Float32Array([
      // x, y, z, radius, r, g, b, minimum pixels
      0, 5, 0, 0.5, 2, 1.8, 1.2, 1.6, 100, 6, -40, 1, 1, 1, 1, 2,
    ]);
    const material = createNightGlowMaterial();
    const glow = createNightGlow(lights, material, 2, 'test:glow');
    const geometry = glow.geometry as THREE.InstancedBufferGeometry;
    expect(glow.name).toBe('test:glow');
    expect(geometry.instanceCount).toBe(2);
    expect(geometry.index?.count).toBe(6);
    const at = geometry.getAttribute(NIGHT_GLOW_AT) as THREE.InterleavedBufferAttribute;
    const tint = geometry.getAttribute(NIGHT_GLOW_TINT) as THREE.InterleavedBufferAttribute;
    expect(at.data.stride).toBe(NIGHT_GLOW_STRIDE);
    expect([at.getX(1), at.getY(1), at.getZ(1), at.getW(1)]).toEqual([100, 6, -40, 1]);
    expect(tint.getW(0)).toBeCloseTo(1.6, 6);
    const box = geometry.boundingBox as THREE.Box3;
    expect(box.containsPoint(new THREE.Vector3(100.9, 6, -40))).toBe(true);
    expect(box.containsPoint(new THREE.Vector3(0, 5.45, 0))).toBe(true);
    expect(glow.userData.walkIgnore).toBe(true);
    expect(() => createNightGlow(new Float32Array(7), material, 1)).toThrow();
    material.dispose();
  });

  it('turns each quad to the camera in the shader, at the renderer’s pixel scale', () => {
    const night = createNightUniforms();
    const material = createNightGlowMaterial(night);
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.depthWrite).toBe(false);
    expect(material.defines).toEqual({ MOLEN_FOG_DIMS: '' });
    const shader = {
      uniforms: {},
      vertexShader: '#include <project_vertex>',
      fragmentShader: '#include <color_fragment>',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.molenNight).toBe(night.molenNight);
    expect(shader.vertexShader).not.toContain('#include <project_vertex>');
    expect(shader.vertexShader).toContain('molenNight.w');
    expect(shader.fragmentShader).toContain('vGlowColor');
    expect(material.customProgramCacheKey()).toBe('molen-night-glow@1');
    material.dispose();
  });
});
