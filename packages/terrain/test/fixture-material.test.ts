import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createFixtureMaterial } from '../src/fixture-material';

describe('street fixture material', () => {
  it('reads each box its finish from its color', () => {
    const material = createFixtureMaterial();
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    // Guards three upgrades: both hooks must find their place, after the color is in.
    const { fragmentShader } = shader;
    const color = fragmentShader.indexOf('#include <color_fragment>');
    expect(color).toBeGreaterThan(0);
    expect(
      fragmentShader.indexOf('roughnessFactor = mix(0.50, 0.92, fixtureMatt);'),
    ).toBeGreaterThan(color);
    expect(fragmentShader).toContain('metalnessFactor = 0.25 *');
    material.dispose();
  });
});
