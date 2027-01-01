import { snowCoverAmount } from '@bendyline/molen-client/snow';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { injectSubjectShadow } from '../../../client/src/three/subject-shadow';
import { injectSunShadow } from '../../../client/src/three/sun-shadow';
import { ModelLibrary } from '../../src/client/instanced-models';
import {
  createScatterMaterial,
  createScatterMaterialAsync,
  SCATTER_CANOPY_ATTRIBUTE,
  SCATTER_CARD_UVS,
  SCATTER_FINE_CARD_UVS,
  SCATTER_MASS_UV,
  SCATTER_SOLID_UV,
  SCATTER_SPRAY_UVS,
  scatterFinishCode,
  setScatterCanopy,
} from '../../src/client/scatter-material';

describe('scatter material', () => {
  it('adds leaf speckle and crown occlusion to the WebGL vertex-color material', () => {
    const material = createScatterMaterial();
    expect(material.vertexColors).toBe(true);
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.vertexShader).toContain(`attribute float ${SCATTER_CANOPY_ATTRIBUTE};`);
    expect(shader.vertexShader).toContain('vScatterLocal = transformed;');
    // The factor is told whether the surface is a foliage mass, by its atlas coordinate, and
    // whether it is a blade or bark, by its color.
    expect(shader.fragmentShader).toContain(
      'diffuseColor.rgb *= scatterFactor( vMapUv, diffuseColor.rgb );',
    );
    // Crowns and props take the weather's lying snow, thinner than a roof does; the mark is part
    // of the key, so a WebGPU build is not shared with an unmarked material.
    expect(material.customProgramCacheKey()).toBe(
      'worldgen-scatter@10|molen-snow-cover:0.8:-0.05,0.55',
    );
    expect(snowCoverAmount(material)).toBe(0.8);
    material.dispose();
  });

  it('packs a finish below every canopy height, and unpacks it in the shader', () => {
    for (const [roughness, metalness] of [
      [0.05, 0],
      [0.5, 0.1],
      [0.92, 0],
      [1, 0.4],
      [1, 1],
    ] as const) {
      const code = scatterFinishCode({ roughness, metalness });
      expect(code).toBeLessThan(-1);
      // As the fragment shader takes it apart.
      const finish = -1 - Math.fround(code);
      expect(finish - 2 * Math.floor(finish / 2)).toBeCloseTo(roughness, 5);
      expect(Math.floor(finish / 2) / 10).toBeCloseTo(metalness, 5);
    }
    // Nonsense is matt, not a mirror.
    expect(scatterFinishCode({ roughness: Number.NaN, metalness: 0 })).toBe(-2);
    const material = createScatterMaterial();
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.fragmentShader).toContain('roughnessFactor = scatterFinish - 2.0 *');
    expect(shader.fragmentShader).toContain('metalnessFactor = floor( scatterFinish * 0.5 ) * 0.1');
    material.dispose();
  });

  it('lets the sun through leaves, before it lights their faces', () => {
    const material = createScatterMaterial();
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    const { fragmentShader } = shader;
    // Guards three upgrades: the sun's light must be caught before its own shadow dims it, and
    // the function must stand after three's lighting types.
    const caught = fragmentShader.indexOf('scatterSun = directLight.color');
    const used = fragmentShader.indexOf('scatterThrough(', caught);
    expect(caught).toBeGreaterThan(0);
    expect(used).toBeGreaterThan(caught);
    expect(fragmentShader.indexOf('scatterThrough(')).toBeLessThan(
      fragmentShader.indexOf('void main() {'),
    );
    material.dispose();
  });

  it('shades a crown that does not read the shadow map as one among its neighbours', () => {
    const material = createScatterMaterial();
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    // Guards three upgrades: the unshadowed case of the sun's shadow lookup must still be there.
    // It follows the map's intensity, so a parked map (which shades the near levels no more)
    // leaves the distant ones fully lit as well.
    expect(shader.fragmentShader).toContain(
      'vDirectionalShadowCoord[ i ] ) : mix( 1.0, scatterStandShade(',
    );
    expect(shader.fragmentShader).toContain('directionalLightShadow.shadowIntensity );');
    expect(shader.fragmentShader).not.toContain('#include <lights_fragment_begin>');
    material.dispose();
  });

  it('still does once the renderer has put its own maps around the shadow lookup', () => {
    // As its hook on every material leaves the lighting chunk, before the material's own changes.
    const hook = THREE.Material.prototype.onBeforeCompile;
    THREE.Material.prototype.onBeforeCompile = (shader) => {
      const uniforms = {} as never;
      expect(injectSubjectShadow(shader, uniforms)).toBe(true);
      expect(injectSunShadow(shader, uniforms, uniforms, uniforms)).toBe(true);
    };
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    let material: THREE.Material | undefined;
    try {
      material = createScatterMaterial();
      material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    } finally {
      THREE.Material.prototype.onBeforeCompile = hook;
    }
    const lookup = shader.fragmentShader.match(
      /directLight\.color \*= [^;]*directionalShadowMap[^;]*;/,
    );
    expect(lookup?.[0]).toContain('molenSunShadow(');
    expect(lookup?.[0]).toContain(': mix( 1.0, scatterStandShade(');
    expect(shader.fragmentShader).toContain('scatterOver = molenSunOver(');
    material?.dispose();
  });

  it('shades a foliage mass as leaves, in its tone and in its normal', () => {
    const material = createScatterMaterial();
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    // Guards three upgrades: the normal must still be found where the leaves tilt it, after the
    // color (which is where their slope is worked out).
    const color = shader.fragmentShader.indexOf('diffuseColor.rgb *= scatterFactor(');
    const normal = shader.fragmentShader.indexOf(
      'normal = scatterBump( normal, - vViewPosition, scatterSlope );',
    );
    expect(color).toBeGreaterThan(0);
    expect(normal).toBeGreaterThan(color);
    // Near the camera the pattern is a noise field of leaves, not the lattice of clumps each
    // outlined by its gap that a crown takes over far off: up close that read as a brain or a
    // cauliflower. Both are arithmetic only: in a branchy search of the clump lattice, one more
    // value set in a branch made a Direct3D shader compiler return the wrong clumps, and every
    // crown was drawn as a square grid.
    const noise = shader.fragmentShader.slice(
      shader.fragmentShader.indexOf('float scatterValue('),
      shader.fragmentShader.indexOf('float scatterGrain('),
    );
    expect(noise).toContain('return a + x * u.x');
    expect(noise).not.toMatch(/\bif\s*\(/);
    const search = shader.fragmentShader.slice(
      shader.fragmentShader.indexOf('vec2 scatterPuff('),
      shader.fragmentShader.indexOf('float scatterClumps('),
    );
    expect(search).toContain('float closest = step(d, nearest.x);');
    expect(search).not.toMatch(/\bif\s*\(/);
    // The clumps grow in only as the leaves fade out with distance.
    expect(shader.fragmentShader).toContain('foliage = mix(leafy, clumps, far);');
    // A mass is told from bark and props by where in the atlas's solid block it samples: the
    // same white texels, so neither needs a program of its own.
    expect(SCATTER_MASS_UV[0]).toBe(SCATTER_SOLID_UV[0]);
    expect(SCATTER_MASS_UV[1]).toBeGreaterThan(0.7);
    expect(SCATTER_SOLID_UV[1]).toBeLessThan(0.7);
    const atlas = material.map as THREE.DataTexture;
    const { data, width } = atlas.image as { data: Uint8Array; width: number; height: number };
    const texel = (uv: readonly [number, number]): number[] => {
      const x = Math.floor(uv[0] * width);
      const y = Math.floor(uv[1] * (atlas.image as { height: number }).height);
      return [...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)];
    };
    expect(texel(SCATTER_MASS_UV)).toEqual([255, 255, 255, 255]);
    expect(texel(SCATTER_SOLID_UV)).toEqual([255, 255, 255, 255]);
    material.dispose();
  });

  it('cuts leaf cards from one shared atlas whose solid block leaves other surfaces untouched', () => {
    const material = createScatterMaterial();
    const atlas = material.map as THREE.DataTexture;
    expect(atlas).toBe(createScatterMaterial().map);
    expect(material.alphaTest).toBe(0.5);
    expect(material.alphaToCoverage).toBe(true);
    const levels = atlas.mipmaps as unknown as {
      data: Uint8Array;
      width: number;
      height: number;
    }[];
    const { data, width, height } = levels[0] as (typeof levels)[number];
    const solid =
      (Math.floor(SCATTER_SOLID_UV[1] * height) * width + Math.floor(SCATTER_SOLID_UV[0] * width)) *
      4;
    expect([...data.subarray(solid - 4, solid + 8)].every((v) => v === 255)).toBe(true);
    // Every level keeps the share of texels that pass the alpha test, in each band of the atlas:
    // the leaves and the sprays below, the small leaves above (nothing is beside them).
    const coverage = (
      { data, width, height }: (typeof levels)[number],
      [left, bottom, right, top]: readonly number[],
    ): number => {
      let passed = 0,
        seen = 0;
      for (let y = Math.floor((bottom as number) * height); y < (top as number) * height; y++)
        for (let x = Math.floor((left as number) * width); x < (right as number) * width; x++) {
          seen++;
          if ((data[(y * width + x) * 4 + 3] as number) > 127) passed++;
        }
      return passed / seen;
    };
    const box = (corners: readonly (readonly [number, number])[]): number[] => [
      ...(corners[0] as readonly [number, number]),
      ...(corners[2] as readonly [number, number]),
    ];
    for (const region of [SCATTER_CARD_UVS, SCATTER_SPRAY_UVS, SCATTER_FINE_CARD_UVS].map(box)) {
      const full = coverage(levels[0] as (typeof levels)[number], region);
      expect(full).toBeGreaterThan(0.3);
      for (const level of levels.slice(1, 5))
        expect(Math.abs(coverage(level, region) - full)).toBeLessThan(0.08);
    }
    expect(levels.at(-1)).toMatchObject({ width: 1, height: 1 });
    material.dispose();
  });

  it('builds the same detail as nodes for WebGPU', async () => {
    const material = await createScatterMaterialAsync('webgpu');
    expect('isMeshStandardNodeMaterial' in material).toBe(true);
    expect((material as { colorNode?: unknown }).colorNode).toBeTruthy();
    material.dispose();
  });

  it('writes relative plant height, and zero for props, once per geometry', () => {
    const plant = new THREE.BoxGeometry(1, 4, 1).translate(0, 2, 0);
    const authored = plant.getAttribute('uv');
    setScatterCanopy(plant, true);
    const canopy = plant.getAttribute(SCATTER_CANOPY_ATTRIBUTE);
    const position = plant.getAttribute('position');
    for (let i = 0; i < canopy.count; i++)
      expect(canopy.getX(i)).toBeCloseTo(1 + position.getY(i) / 4, 6);
    setScatterCanopy(plant, false);
    expect(plant.getAttribute(SCATTER_CANOPY_ATTRIBUTE)).toBe(canopy);
    const prop = new THREE.BoxGeometry(1, 1, 1);
    prop.deleteAttribute('uv');
    setScatterCanopy(prop, false);
    expect([...prop.getAttribute(SCATTER_CANOPY_ATTRIBUTE).array].every((v) => v === 0)).toBe(true);
    // Geometry without atlas coordinates samples the solid block; authored ones are kept.
    const uv = prop.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      expect([uv.getX(i), uv.getY(i)]).toEqual(SCATTER_SOLID_UV.map(Math.fround));
    expect(plant.getAttribute('uv')).toBe(authored);
  });

  it('gives every prepared model the attribute and keeps a host material', async () => {
    const host = new THREE.MeshStandardMaterial();
    const dispose = vi.spyOn(host, 'dispose');
    const library = new ModelLibrary(undefined, {}, false, {}, undefined, host);
    const tree = await library.prepare('builtin:tree.deciduous.oak');
    expect(tree.material).toBe(host);
    expect(tree.geometry.getAttribute(SCATTER_CANOPY_ATTRIBUTE)).toBeDefined();
    // Builtin primitives drop their own texture coordinates for the atlas's solid block.
    const box = await library.prepare('builtin:box');
    expect(box.geometry.getAttribute('uv').getX(0)).toBeCloseTo(SCATTER_SOLID_UV[0], 6);
    // The garden shrub is a generated plant: leaf cards sample the atlas off the solid block.
    const shrub = await library.prepare('builtin:shrub');
    const uv = shrub.geometry.getAttribute('uv');
    let cards = 0;
    for (let i = 0; i < uv.count; i++) if (uv.getX(i) < SCATTER_SOLID_UV[0] - 0.05) cards++;
    expect(cards).toBeGreaterThan(0);
    expect(shrub.geometry.getAttribute(SCATTER_CANOPY_ATTRIBUTE)).toBeDefined();
    library.dispose();
    // Caller-owned: the library does not dispose a material it was given.
    expect(dispose).not.toHaveBeenCalled();
    host.dispose();
  });
});
