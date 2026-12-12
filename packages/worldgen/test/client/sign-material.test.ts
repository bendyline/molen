import { createNightUniforms } from '@bendyline/molen-client';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  createSignMaterial,
  createStreamingSignMaterial,
  signLettersMaterial,
} from '../../src/client/sign-material';

const compile = (material: THREE.Material) => {
  const shader = {
    uniforms: {},
    vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <color_fragment>\n#include <emissivemap_fragment>',
  } as unknown as THREE.WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
  return shader;
};

describe('sign material at night', () => {
  it('fetches once on the first letter draw and releases the replacement with the plates', async () => {
    const read = vi.fn(async () => ({ width: 2, height: 3, data: new Uint8Array(6) }));
    const failed = vi.fn();
    const plates = await createStreamingSignMaterial(
      'webgl',
      read,
      4,
      createNightUniforms(),
      failed,
    );
    const letters = signLettersMaterial(plates) as THREE.Material;
    const shader = compile(letters);
    const atlas = () => shader.uniforms.signAtlas?.value as THREE.Texture;
    const blank = atlas();
    const dropped = vi.fn();
    blank.addEventListener('dispose', dropped);
    expect(read).not.toHaveBeenCalled();
    const draw = () => (letters.onBeforeRender as () => void)();
    draw();
    draw();
    await Promise.resolve();
    expect(read).toHaveBeenCalledTimes(1);
    expect(failed).not.toHaveBeenCalled();
    expect(dropped).toHaveBeenCalledTimes(1);
    expect(atlas()).not.toBe(blank);
    expect(compile(plates).uniforms.signAtlas?.value).toBe(atlas());
    expect(shader.uniforms.signAtlasSize?.value).toEqual(new THREE.Vector2(2, 3));
    atlas().addEventListener('dispose', dropped);
    plates.dispose();
    expect(dropped).toHaveBeenCalledTimes(2);
  });

  it('lights plates and letters from their glow bytes over the shared night uniforms', () => {
    const night = createNightUniforms();
    const atlas = new THREE.DataTexture(new Uint8Array(4), 2, 2, THREE.RedFormat);
    const plates = createSignMaterial(atlas, 4, night);
    const letters = signLettersMaterial(plates) as THREE.Material;
    const plate = compile(plates);
    const letter = compile(letters);
    // One object for every sign program: writing the renderer's night updates them all.
    expect(plate.uniforms.molenNight).toBe(night.molenNight);
    expect(letter.uniforms.molenNight).toBe(night.molenNight);
    expect(plate.fragmentShader).toContain('totalEmissiveRadiance += vSignPlate * vSignGlow;');
    // Letters glow in their ink; a neon tube's core near white, its halo in its color.
    expect(letter.fragmentShader).toContain('mix(vSignInk, vec3(1.0)');
    expect(letter.fragmentShader).toContain('signHalo');
    // Hours and effects are read against the local hour and the clock.
    expect(plate.vertexShader).toContain('SIGN_HOURS[int(signHours)]');
    // A screen's hidden slides collapse; the glow follows the night factor.
    expect(plate.vertexShader).toContain('transformed = vec3(0.0)');
    expect(plate.vertexShader).toContain('molenNight.x');
    expect(plates.customProgramCacheKey()).toBe('worldgen-sign-plates@3');
    expect(letters.customProgramCacheKey()).toBe('worldgen-sign-letters@3');
    plates.dispose();
    atlas.dispose();
  });
});
