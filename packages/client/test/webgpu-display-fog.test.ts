import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  ACES_INPUT,
  ACES_OUTPUT,
  DISPLAY_FOG_ACES,
  DISPLAY_FOG_LINEAR,
  DISPLAY_FOG_SRGB,
  type DisplayFogRenderer,
  displayFogMode,
  invert3,
  presentDisplayFogTarget,
  WGSL_DISPLAY_FOG,
} from '../src/three/webgpu-display-fog';

const renderer = (
  target: object | null,
  toneMapping: THREE.ToneMapping = THREE.ACESFilmicToneMapping,
  outputColorSpace: string = THREE.SRGBColorSpace,
): DisplayFogRenderer => ({ getRenderTarget: () => target, toneMapping, outputColorSpace });

describe('WebGPU display-space fog', () => {
  it('blends display colors for a frame on its way to the screen', () => {
    // three draws a tone-mapped frame into its framebuffer target, then its output pass.
    const frame = Object.assign(new THREE.RenderTarget(4, 4), {
      isPostProcessingRenderTarget: true,
    });
    expect(displayFogMode(renderer(frame))).toBe(DISPLAY_FOG_ACES);
    expect(displayFogMode(renderer(null))).toBe(DISPLAY_FOG_ACES);
    expect(displayFogMode(renderer(frame, THREE.AgXToneMapping))).toBe(DISPLAY_FOG_SRGB);
    expect(displayFogMode(renderer(frame, THREE.NoToneMapping))).toBe(DISPLAY_FOG_SRGB);
  });

  it('blends radiance in a capture and in a linear canvas', () => {
    const probe = new THREE.RenderTarget(4, 4);
    expect(displayFogMode(renderer(probe))).toBe(DISPLAY_FOG_LINEAR);
    expect(displayFogMode(renderer(null, THREE.NoToneMapping, THREE.LinearSRGBColorSpace))).toBe(
      DISPLAY_FOG_LINEAR,
    );
  });

  it('treats a target a pipeline presents as the screen', () => {
    const occlusion = new THREE.RenderTarget(4, 4);
    presentDisplayFogTarget(occlusion);
    expect(displayFogMode(renderer(occlusion))).toBe(DISPLAY_FOG_ACES);
  });

  it("inverts three's ACES matrices", () => {
    for (const m of [ACES_INPUT, ACES_OUTPUT]) {
      const inverse = invert3(m);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let k = 0; k < 3; k++) sum += (m[r]?.[k] ?? 0) * (inverse[k]?.[c] ?? 0);
          expect(sum).toBeCloseTo(r === c ? 1 : 0, 9);
        }
    }
  });

  it('writes matrix rows out as dot products, so WGSL cannot transpose them', () => {
    expect(WGSL_DISPLAY_FOG).toContain('dot(vec3f(0.597190000,0.354580000,0.0482300000),c)');
    expect(WGSL_DISPLAY_FOG).not.toContain('mat3x3');
  });
});
