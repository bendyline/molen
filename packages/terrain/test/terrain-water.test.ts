import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createTerrainWaterMaterial,
  createTerrainWaterMaterialAsync,
  setTerrainWaterTime,
  type TerrainWaterMaterial,
  type TerrainWaterMaterialOptions,
} from '../src/semantic-client';
import { ROAD_SURFACE_LIFT, WATERWAY_SURFACE_LIFT } from '../src/transport-features';
import {
  WATER_RIPPLE_AREA,
  WATER_RIPPLE_LAYERS,
  WATER_RIPPLE_SLOPE_VARIANCE,
  waterRippleTexture,
} from '../src/water-ripples';
import { WATER_CALM_LINE } from '../src/water-shore';
import { WATERWAY_DISTANCE_LIFT } from '../src/water-surf';

/** The explorer's floating origin over Seattle, in its metric frame. */
const SEATTLE: [number, number] = [-9_178_687.42054881, -4_074_173.341827275];

function shaderUniforms(material: TerrainWaterMaterial): Map<string, THREE.IUniform<unknown>> {
  const uniforms = new Map<string, THREE.IUniform<unknown>>();
  if ('isMeshPhysicalNodeMaterial' in material) {
    for (const root of [material.colorNode, material.normalNode, material.roughnessNode])
      root?.traverse((node) => {
        if (
          'isUniformNode' in node &&
          'name' in node &&
          typeof node.name === 'string' &&
          'value' in node
        )
          uniforms.set(node.name, node);
      });
  } else {
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>\n#include <roughnessmap_fragment>',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    for (const [name, value] of Object.entries(shader.uniforms)) uniforms.set(name, value);
  }
  return uniforms;
}

describe('terrain water rendering backends', () => {
  it('lifts water mapped as a line with distance, and no other water, on both backends', async () => {
    const material = createTerrainWaterMaterial();
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>\n#include <project_vertex>',
      fragmentShader: '',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    const threshold = /if \(waterCalm > ([\d.]+)\)\s+transformed\.y \+= ([\d.]+) \* length/.exec(
      shader.vertexShader,
    );
    // Over still water's 1, under a line's mark; before three projects the vertex.
    expect(Number(threshold?.[1])).toBeGreaterThan(1);
    expect(Number(threshold?.[1])).toBeLessThan(WATER_CALM_LINE);
    expect(Number(threshold?.[2])).toBe(WATERWAY_DISTANCE_LIFT);
    expect(threshold?.index).toBeLessThan(shader.vertexShader.indexOf('#include <project_vertex>'));
    // Never as much as half a pixel, 1,080 of them over a 45° view: it cannot be seen as height.
    expect(WATERWAY_DISTANCE_LIFT).toBeLessThan((Math.PI / 4 / 1080) * 0.5);
    // Up close the road over a creek stays over it.
    expect(WATERWAY_SURFACE_LIFT + 300 * WATERWAY_DISTANCE_LIFT).toBeLessThan(ROAD_SURFACE_LIFT);
    const node = await createTerrainWaterMaterialAsync({}, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in node)) throw new Error('Expected node water');
    const values: unknown[] = [];
    const types: unknown[] = [];
    node.positionNode?.traverse((child: { value?: unknown; type?: unknown }) => {
      values.push(child.value);
      types.push(child.type);
    });
    expect(values).toContain(WATERWAY_DISTANCE_LIFT);
    // A branch here left every other water without a position on WebGPU: nothing was drawn.
    expect(types).not.toContain('ConditionalNode');
    for (const each of [material, node]) each.dispose();
  });
  it.each([
    'webgl',
    'webgpu',
  ] as const)('disturbs ripples in rain and recovers the dry water on %s', async (backend) => {
    const material = await createTerrainWaterMaterialAsync({ waveStrength: 0.04 }, backend);
    const uniforms = shaderUniforms(material);
    const strength = uniforms.get('terrainWaterWaveStrength');
    setTerrainWaterTime(material, 100, SEATTLE, 1);
    expect(strength?.value).toBeCloseTo(0.062);
    setTerrainWaterTime(material, 100, SEATTLE, 1);
    expect(strength?.value).toBeCloseTo(0.062);
    setTerrainWaterTime(material, 100, SEATTLE);
    expect(strength?.value).toBeCloseTo(0.04);
    material.dispose();
  });
  it('gives still water a color of its own, read live by both backends', async () => {
    const stillColor = new THREE.Color('#5a4e3a');
    const material = createTerrainWaterMaterial({ stillColor });
    expect(material.customProgramCacheKey()).toBe('terrain-water@12:still:[]');
    const uniform = shaderUniforms(material).get('terrainWaterStillColor');
    // The host's own object: a change to it is the next frame's color.
    expect(uniform?.value).toBe(stillColor);
    expect(shaderUniforms(createTerrainWaterMaterial()).has('terrainWaterStillColor')).toBe(false);
    const node = await createTerrainWaterMaterialAsync({ stillColor }, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in node)) throw new Error('Expected node water');
    const values: unknown[] = [];
    node.colorNode?.traverse((child: { value?: unknown }) => values.push(child.value));
    expect(values).toContain(stillColor);
    node.dispose();
    material.dispose();
  });

  it('gives ponds a color of their own beside still water, on both backends', async () => {
    const stillColor = new THREE.Color('#5a4e3a');
    const pondColor = new THREE.Color('#354732');
    const material = createTerrainWaterMaterial({ stillColor, pondColor });
    expect(material.customProgramCacheKey()).toBe('terrain-water@12:still:pond:[]');
    expect(shaderUniforms(material).get('terrainWaterPondColor')?.value).toBe(pondColor);
    const node = await createTerrainWaterMaterialAsync({ stillColor, pondColor }, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in node)) throw new Error('Expected node water');
    const values: unknown[] = [];
    node.colorNode?.traverse((child: { value?: unknown }) => values.push(child.value));
    expect(values).toContain(pondColor);
    node.dispose();
    material.dispose();
  });

  it('shows the sky it is given at a slant, read live by both backends', async () => {
    const sky = { horizon: new THREE.Color(0.4, 0.5, 0.7), zenith: new THREE.Color(0.1, 0.2, 0.5) };
    const material = createTerrainWaterMaterial({ sky });
    expect(material.customProgramCacheKey()).toBe('terrain-water@12:sky:[]');
    const uniforms = shaderUniforms(material);
    expect(uniforms.get('terrainWaterSkyHorizon')?.value).toBe(sky.horizon);
    expect(uniforms.get('terrainWaterSkyZenith')?.value).toBe(sky.zenith);
    const shader = {
      uniforms: {},
      vertexShader: '',
      fragmentShader: '#include <emissivemap_fragment>',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    // Nothing is added seen from above, where the water's own color was measured.
    expect(shader.fragmentShader).toMatch(
      /totalEmissiveRadiance \+=[^;]*smoothstep\(0\.0, 0\.4\d*, 1\.0 - terrainWaterFacing\)/,
    );
    const node = await createTerrainWaterMaterialAsync({ sky }, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in node)) throw new Error('Expected node water');
    const values: unknown[] = [];
    node.emissiveNode?.traverse((child: { value?: unknown }) => values.push(child.value));
    expect(values).toContain(sky.horizon);
    expect(values).toContain(sky.zenith);
    const plain = await createTerrainWaterMaterialAsync({}, 'webgpu');
    if (!('isMeshPhysicalNodeMaterial' in plain)) throw new Error('Expected node water');
    expect(plain.emissiveNode).toBeNull();
    for (const each of [material, node, plain]) each.dispose();
  });

  it('leaves the sky to the frame reflections while they are on, so it is not shown twice', () => {
    const sky = { horizon: new THREE.Color(0.4, 0.5, 0.7), zenith: new THREE.Color(0.1, 0.2, 0.5) };
    const material = createTerrainWaterMaterial({ sky });
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.physical.vertexShader,
      fragmentShader: THREE.ShaderLib.physical.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    const { fragmentShader } = shader;
    // With them on, the mirror takes the place of all reflected light, the sky's included...
    expect(fragmentShader).toMatch(
      /if \(molenSeenLimits\.x > 0\.0\) \{[\s\S]*reflectedLight\.indirectSpecular = light \* share;/,
    );
    // ...so the sky given as glow is added only on the other side of the same test.
    expect(fragmentShader).toMatch(
      /#ifdef MOLEN_SEEN\s+if \(molenSeenLimits\.x <= 0\.0\)\s+#endif\s+\{[^{}]*totalEmissiveRadiance \+=/,
    );
    expect(fragmentShader.match(/totalEmissiveRadiance \+=/g)).toHaveLength(1);
    material.dispose();
  });

  it('keeps the asynchronous default on the original WebGL material', async () => {
    const material = await createTerrainWaterMaterialAsync();
    expect(material).toBeInstanceOf(THREE.MeshPhysicalMaterial);
    expect(material.customProgramCacheKey()).toBe('terrain-water@12:[]');
    material.dispose();
  });

  it('preserves physical settings and transparent water opacity in the node material', async () => {
    const options: TerrainWaterMaterialOptions = {
      color: '#146080',
      roughness: 0.47,
      clearcoat: 0.63,
      clearcoatRoughness: 0.34,
      opacity: 0.72,
    };
    const legacy = createTerrainWaterMaterial(options);
    const material = await createTerrainWaterMaterialAsync(options, 'webgpu');
    expect('isMeshPhysicalNodeMaterial' in material).toBe(true);
    for (const key of [
      'roughness',
      'metalness',
      'clearcoat',
      'clearcoatRoughness',
      'opacity',
      'transparent',
      'depthWrite',
      'polygonOffset',
      'polygonOffsetFactor',
      'polygonOffsetUnits',
    ] as const) {
      expect(material[key], key).toEqual(legacy[key]);
    }
    expect(material.color.equals(legacy.color)).toBe(true);
    if (!('isMeshPhysicalNodeMaterial' in material)) throw new Error('Expected node water');
    expect(material.colorNode).not.toBeNull();
    expect(material.roughnessNode).not.toBeNull();
    expect(material.normalNode).not.toBeNull();
    expect(material.clearcoatNormalNode).toBe(material.normalNode);
    material.dispose();
    legacy.dispose();
  });

  it.each([
    'webgl',
    'webgpu',
  ] as const)('%s advances the uniforms consumed by its shader and keeps separate water instances independent', async (backend) => {
    const material = await createTerrainWaterMaterialAsync(
      { waveScale: 0.12, waveStrength: 0.07, waveSpeed: 0.9 },
      backend,
    );
    const other = await createTerrainWaterMaterialAsync({}, backend);
    const uniforms = shaderUniforms(material);
    const otherUniforms = shaderUniforms(other);
    const offset = (from: Map<string, THREE.IUniform<unknown>>, name: string): THREE.Vector2 => {
      const value = from.get(name)?.value;
      if (!(value instanceof THREE.Vector2)) throw new Error(`${name} is not a vec2 uniform`);
      return value;
    };
    const layer = offset(uniforms, 'terrainWaterLayerOffset1');
    expect(material.transparent).toBe(false);
    expect(material.depthWrite).toBe(true);
    expect(uniforms.get('terrainWaterWaveScale')?.value).toBe(0.12);
    expect(uniforms.get('terrainWaterWaveStrength')?.value).toBe(0.07);
    // Time and origin never reach the shader as such: only their wrapped contributions do.
    expect(uniforms.has('terrainWaterTime')).toBe(false);
    expect(uniforms.has('terrainWaterWorldOrigin')).toBe(false);
    expect(layer).toEqual(new THREE.Vector2());
    setTerrainWaterTime(material, 42, [10_000, -20_000]);
    expect(layer.equals(new THREE.Vector2())).toBe(false);
    expect(offset(otherUniforms, 'terrainWaterLayerOffset1')).toEqual(new THREE.Vector2());
    setTerrainWaterTime(material, 43);
    // At the origin, only the drift remains: 43 s at speed 0.9.
    const drift = WATER_RIPPLE_LAYERS[1]?.drift ?? [0, 0];
    const turn = (value: number): number => value - Math.floor(value);
    expect(offset(uniforms, 'terrainWaterLayerOffset1')).toBe(layer);
    expect(layer.x).toBeCloseTo(turn(drift[0] * 43 * 0.9), 12);
    expect(layer.y).toBeCloseTo(turn(drift[1] * 43 * 0.9), 12);
    material.dispose();
    other.dispose();
  });

  it.each([
    'webgl',
    'webgpu',
  ] as const)('%s samples the same ripples and swells at a point whatever the floating origin', async (backend) => {
    const options = {
      waveScale: 0.028,
      waveSpeed: 0.5,
      swells: [{ amplitude: 0.18, wavelength: 24, direction: 0.7, speed: 4.5 }],
    };
    const material = await createTerrainWaterMaterialAsync(options, backend);
    const uniforms = shaderUniforms(material);
    const turn = (value: number, period = 1): number => value - Math.floor(value / period) * period;
    // What the shader computes from a camera-relative position plus the uploaded offsets.
    const sample = (local: readonly [number, number]): number[] => {
      const p = [local[0] * options.waveScale, local[1] * options.waveScale] as const;
      const area = uniforms.get('terrainWaterAreaOffset')?.value as THREE.Vector2;
      const values = [
        turn(p[0] * WATER_RIPPLE_AREA.scale + area.x),
        turn(p[1] * WATER_RIPPLE_AREA.scale + area.y),
      ];
      WATER_RIPPLE_LAYERS.forEach(({ scale, direction: [x, y] }, index) => {
        const offset = uniforms.get(`terrainWaterLayerOffset${index}`)?.value as THREE.Vector2;
        values.push(turn((p[0] * x + p[1] * y) * scale + offset.x));
        values.push(turn((p[1] * x - p[0] * y) * 0.65 * scale + offset.y));
      });
      const wave = options.swells[0];
      const start = uniforms.get('terrainWaterSwellPhase0')?.value as number;
      if (wave === undefined) throw new Error('missing swell');
      const k = (2 * Math.PI) / wave.wavelength;
      const along = local[0] * Math.sin(wave.direction) + local[1] * Math.cos(wave.direction);
      values.push(turn(k * along + start, 2 * Math.PI) / (2 * Math.PI));
      return values;
    };
    const point: [number, number] = [SEATTLE[0] + 12.5, SEATTLE[1] - 7.25];
    // Rebased onto Seattle, the point is 12.5 m from the origin...
    setTerrainWaterTime(material, 3_600, SEATTLE);
    const near = sample([12.5, -7.25]);
    for (const value of near) expect(value).toBeGreaterThanOrEqual(0);
    for (const value of near) expect(value).toBeLessThan(1);
    // ...and with no floating origin, it is nine thousand kilometres away.
    setTerrainWaterTime(material, 3_600, [0, 0]);
    const far = sample(point);
    near.forEach((value, index) => {
      const gap = Math.abs(value - (far[index] ?? Number.NaN));
      expect(Math.min(gap, 1 - gap), `coordinate ${index}`).toBeLessThan(1e-6);
    });
    material.dispose();
  });

  it('feeds lost ripple slope back as roughness using the texture measured slope spread', () => {
    const data = waterRippleTexture().image.data as Uint8Array;
    let sum = 0;
    for (let index = 0; index < data.length; index += 4)
      for (const channel of [0, 1]) sum += ((data[index + channel] ?? 0) / 127.5 - 1) ** 2;
    const rms = Math.sqrt(sum / (data.length / 2));
    // An approximate roughness term: catch a regenerated texture, not rounding.
    const measured = rms * rms * (1 + 0.65 * 0.65);
    expect(Math.abs(WATER_RIPPLE_SLOPE_VARIANCE / measured - 1)).toBeLessThan(0.05);
  });

  it('rejects unrelated materials instead of silently leaving water animation frozen', () => {
    const material = new THREE.MeshPhysicalMaterial();
    expect(() => setTerrainWaterTime(material, 1)).toThrow('terrain water material factory');
    material.dispose();
  });
});
