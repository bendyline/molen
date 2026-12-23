import { describe, expect, it } from 'vitest';
import {
  selectedAntialias,
  selectedLogarithmicDepth,
  selectedRendererBackend,
  selectedScreenEffects,
  selectedWebGpuOcclusion,
} from './backend-options';

describe('explorer rendering backend selection', () => {
  it('uses the cheaper streaming preparation path by default', () => {
    expect(selectedRendererBackend(new URLSearchParams())).toBe('webgl');
  });

  it.each(['auto', 'webgpu', 'webgl'] as const)('accepts an explicit %s selection', (backend) => {
    expect(selectedRendererBackend(new URLSearchParams({ backend }))).toBe(backend);
  });

  it('rejects typos instead of silently comparing the same backend', () => {
    expect(() => selectedRendererBackend(new URLSearchParams('backend=webgl2'))).toThrow(
      'expected auto, webgpu, or webgl',
    );
    expect(() => selectedRendererBackend(new URLSearchParams('backend='))).toThrow();
  });

  it('leaves WebGPU occlusion off unless asked: with it on, near buildings lose their facades', () => {
    expect(selectedWebGpuOcclusion(new URLSearchParams())).toBe(false);
    expect(selectedWebGpuOcclusion(new URLSearchParams({ ao: '0' }))).toBe(false);
    expect(selectedWebGpuOcclusion(new URLSearchParams({ ao: '1' }))).toBe(true);
    expect(() => selectedWebGpuOcclusion(new URLSearchParams({ ao: 'on' }))).toThrow(
      'expected 0 or 1',
    );
  });

  it('draws the WebGL effects unless one is left out, and reflections when asked', () => {
    const all = {
      occlusion: true,
      contactShadows: true,
      bloom: true,
      grade: true,
      reflections: false,
    };
    expect(selectedScreenEffects(new URLSearchParams())).toEqual(all);
    expect(selectedScreenEffects(new URLSearchParams({ ao: '0', bloom: '1' }))).toEqual({
      ...all,
      occlusion: false,
    });
    expect(selectedScreenEffects(new URLSearchParams({ contact: '0', grade: '0' }))).toEqual({
      ...all,
      contactShadows: false,
      grade: false,
    });
    expect(selectedScreenEffects(new URLSearchParams({ bloom: '0' })).bloom).toBe(false);
    expect(selectedScreenEffects(new URLSearchParams({ reflect: '1' }))).toEqual({
      ...all,
      reflections: true,
    });
    expect(() => selectedScreenEffects(new URLSearchParams({ bloom: 'soft' }))).toThrow(
      'expected 0 or 1',
    );
  });

  it('enables multisampling by default with an explicit comparison opt-out', () => {
    expect(selectedAntialias(new URLSearchParams())).toBe(true);
    expect(selectedAntialias(new URLSearchParams({ antialias: '1' }))).toBe(true);
    expect(selectedAntialias(new URLSearchParams({ antialias: '0' }))).toBe(false);
    expect(() => selectedAntialias(new URLSearchParams({ antialias: 'off' }))).toThrow(
      'expected 0 or 1',
    );
  });

  it('reverses depth by default and draws with logarithmic depth only for a comparison', () => {
    expect(selectedLogarithmicDepth(new URLSearchParams())).toBe(false);
    expect(selectedLogarithmicDepth(new URLSearchParams({ depth: 'reversed' }))).toBe(false);
    expect(selectedLogarithmicDepth(new URLSearchParams({ depth: 'log' }))).toBe(true);
    expect(() => selectedLogarithmicDepth(new URLSearchParams({ depth: '1' }))).toThrow(
      'expected reversed or log',
    );
  });
});
