import * as THREE from 'three';
import { expect, it } from 'vitest';
import { bladeMap } from '../src/ground-blades';
import { createTerrainGroundMaterial } from '../src/ground-material';

it('shares one small, neutral, mipmapped grass tile across prepared land cover', () => {
  const map = bladeMap();
  const pixels = map.image.data as Uint8Array;
  expect(pixels.byteLength).toBe(65536);
  expect(map.format).toBe(THREE.RedFormat);
  expect(map.wrapS).toBe(THREE.RepeatWrapping);
  expect(map.wrapT).toBe(THREE.RepeatWrapping);
  expect(map.generateMipmaps).toBe(true);
  expect(map.minFilter).toBe(THREE.LinearMipmapLinearFilter);
  const mean = pixels.reduce((a, b) => a + b, 0) / pixels.length;
  expect(Math.abs(mean - 128)).toBeLessThan(1);
  expect(pixels.some((v) => v < 65) && pixels.some((v) => v > 180)).toBe(true);
  for (const agriculture of [true, true, false]) {
    const m = createTerrainGroundMaterial({ agriculture });
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    m.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.terrainGrass?.value).toBe(agriculture ? map : undefined);
    m.dispose();
  }
});
