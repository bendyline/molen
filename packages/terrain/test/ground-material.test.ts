import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  cloneTerrainGroundMaterial,
  createTerrainGroundMaterial,
  createTerrainGroundMaterialAsync,
  createTerrainGroundTextureMaterial,
  createTerrainGroundTextureMaterialAsync,
  createTerrainPavementMaterial,
  createTerrainPavementMaterialAsync,
  isTerrainGroundMaterial,
  setTerrainGroundOrigin,
  setTerrainGroundSnow,
  setTerrainPavementRailFootprint,
  setTerrainPavementRain,
  terrainGroundTurfColor,
} from '../src/ground-material';
import { TERRAIN_PAINT_ON_PARKING } from '../src/linear-features';

function compile(material: THREE.MeshStandardMaterial): THREE.WebGLProgramParametersWithUniforms {
  const shader = {
    uniforms: {},
    vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <color_fragment>\n#include <normal_fragment_maps>',
  } as THREE.WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
  return shader;
}

describe('terrain ground variation', () => {
  it('starts wet, dries slowly and follows a clock restart without rebuilding pavement', () => {
    const road = createTerrainPavementMaterial();
    const tile = cloneTerrainGroundMaterial(road);
    const film = compile(tile).uniforms.terrainWetness;
    const version = road.version;
    expect(film?.value).toBe(0);
    setTerrainPavementRain(road, 1, 10);
    expect(film?.value).toBe(1);
    setTerrainPavementRain(road, 0, 34);
    expect(film?.value).toBeCloseTo(Math.exp(-1));
    setTerrainPavementRain(road, 1, 36);
    expect(film?.value).toBeGreaterThan(0.7);
    setTerrainPavementRain(road, 0, 0);
    expect(film?.value).toBe(0);
    expect(road.version).toBe(version);
    tile.dispose();
    road.dispose();
  });

  it('keeps 3D rails to the footprint a host sets, without rebuilding pavement', () => {
    const road = createTerrainPavementMaterial();
    const tile = cloneTerrainGroundMaterial(road);
    const shader = compile(tile);
    const footprint = shader.uniforms.terrainRailFootprint;
    expect(footprint?.value).toBe(0.05);
    expect(shader.fragmentShader).toContain('terrainRailFootprint - aaAcross');
    const version = road.version;
    setTerrainPavementRailFootprint(road, 0.08);
    expect(footprint?.value).toBe(0.08);
    expect(road.version).toBe(version);
    expect(() => setTerrainPavementRailFootprint(road, 0)).toThrow(/positive/);
    expect(() => setTerrainPavementRailFootprint(createTerrainGroundMaterial(), 0.08)).toThrow(
      /pavement/,
    );
    tile.dispose();
    road.dispose();
  });

  it('fades paint by the pixel across its stroke, not the pixel at its longest', () => {
    const shader = compile(createTerrainPavementMaterial());
    expect(shader.fragmentShader).toContain('length(vec2(dFdx(across), dFdy(across)))');
    expect(shader.fragmentShader).toContain('width / max(strokePixel, 0.0001)');
  });

  it('adds world-space variation to the WebGL vertex-color ground', () => {
    const material = createTerrainGroundMaterial();
    expect(material.vertexColors).toBe(true);
    expect(material.customProgramCacheKey()).not.toBe(
      createTerrainGroundMaterial({ agriculture: true }).customProgramCacheKey(),
    );
    const shader = compile(material);
    expect(shader.vertexShader).toContain('vTerrainGround =');
    expect(shader.fragmentShader).toContain(
      'diffuseColor.rgb *= terrainGroundFactor(diffuseColor.rgb, terrainGroundDistance, terrainGroundRelief, patchDensity);',
    );
    // The relief perturbs the shading normal after three's own normal maps.
    expect(shader.fragmentShader).toContain(
      'normal = terrainGroundBump(-vViewPosition, normal, terrainGroundRelief, faceDirection);',
    );
    expect(shader.fragmentShader).not.toContain('vLandcoverBlend');
    // GLSL ES 3.0 reserves these words; one as an identifier fails the whole ground program.
    for (const word of ['patch', 'sample', 'filter', 'common', 'partition', 'active'])
      expect(shader.fragmentShader, word).not.toMatch(new RegExp(`\\b${word}\\b`));
    material.dispose();
  });

  it('keeps the pattern fixed to the ground across rebases, with small shader numbers', async () => {
    for (const backend of ['webgl', 'webgpu'] as const) {
      const material = await createTerrainGroundMaterialAsync({}, backend);
      expect(isTerrainGroundMaterial(material)).toBe(true);
      const origin = (): THREE.Vector2 => {
        if (backend === 'webgl')
          return (compile(material as THREE.MeshStandardMaterial).uniforms.terrainGroundOrigin
            ?.value ?? new THREE.Vector2()) as THREE.Vector2;
        // The graph shares subtrees heavily (warped noise feeds noise), so walk it once per node.
        type GraphNode = { name?: string; value?: unknown; getChildren(): Iterable<GraphNode> };
        const seen = new Set<GraphNode>();
        const stack = [(material as { colorNode?: GraphNode }).colorNode].filter(
          (node): node is GraphNode => node !== undefined,
        );
        while (stack.length > 0) {
          const node = stack.pop() as GraphNode;
          if (seen.has(node)) continue;
          seen.add(node);
          if (node.name === 'terrainGroundOrigin' && node.value instanceof THREE.Vector2)
            return node.value;
          for (const child of node.getChildren()) stack.push(child);
        }
        return new THREE.Vector2();
      };
      setTerrainGroundOrigin(material, [-9_156_226.5, -4_073_143.25]);
      const first = origin().clone();
      expect(first.x).toBeGreaterThanOrEqual(0);
      expect(first.x).toBeLessThan(4096);
      expect(first.y).toBeGreaterThanOrEqual(0);
      expect(first.y).toBeLessThan(4096);
      // Whole periods apart is the same ground pattern.
      setTerrainGroundOrigin(material, [-9_156_226.5 + 4096 * 3, -4_073_143.25 - 4096]);
      expect(origin().x).toBeCloseTo(first.x, 6);
      expect(origin().y).toBeCloseTo(first.y, 6);
      material.dispose();
    }
  });

  it('builds the WebGPU variation as nodes over the renderer’s own vertex colors', async () => {
    const material = await createTerrainGroundMaterialAsync({ roughness: 0.9 }, 'webgpu');
    expect('isMeshStandardNodeMaterial' in material).toBe(true);
    expect(material.vertexColors).toBe(true);
    expect(material.roughness).toBe(0.9);
    expect((material as { colorNode?: unknown }).colorNode).toBeTruthy();
    material.dispose();
  });

  it('draws ground from a texture on both backends, each tile with its own copy', async () => {
    expect(await createTerrainGroundTextureMaterialAsync({}, 'webgl')).toMatchObject({
      name: 'terrain-ground-texture',
      vertexColors: false,
    });
    const far = await createTerrainGroundTextureMaterialAsync({ roughness: 0.9 }, 'webgpu');
    expect('isMeshStandardNodeMaterial' in far).toBe(true);
    // No vertex colors: the variation is a factor over the material's color, which three
    // multiplies by the copy's `map`.
    expect(far).toMatchObject({ name: 'terrain-ground-texture', vertexColors: false });
    expect(far.roughness).toBe(0.9);
    const nodes = far as { colorNode?: unknown; normalNode?: unknown };
    expect(nodes.colorNode).toBeTruthy();
    const tile = cloneTerrainGroundMaterial(far);
    tile.map = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    tile.alphaTest = 0.5;
    // The copy draws with the same node graph and follows the shared origin.
    expect((tile as typeof nodes).colorNode).toBe(nodes.colorNode);
    expect((tile as typeof nodes).normalNode).toBe(nodes.normalNode);
    expect(far.map).toBeNull();
    expect(isTerrainGroundMaterial(tile)).toBe(true);
    expect(() => setTerrainGroundOrigin(tile, [12_345, -6_789])).not.toThrow();
    tile.map.dispose();
    tile.dispose();
    far.dispose();
  });

  it('blends landcover toward the neighboring class with organic edges', () => {
    const material = createTerrainGroundMaterial({ agriculture: true });
    const shader = compile(material);
    expect(shader.vertexShader).toContain('attribute vec4 landcoverBlend;');
    expect(shader.vertexShader).toContain('vLandcoverBlend = landcoverBlend;');
    expect(shader.fragmentShader).toContain(
      'diffuseColor.rgb = mix(diffuseColor.rgb, vLandcoverBlend.yzw,',
    );
    expect(shader.fragmentShader).toContain('terrainGroundEdge(vLandcoverBlend.x');
    material.dispose();
  });

  it('builds the WebGPU relief as a node normal', async () => {
    const material = await createTerrainGroundMaterialAsync({ agriculture: true }, 'webgpu');
    expect((material as { normalNode?: unknown }).normalNode).toBeTruthy();
    material.dispose();
  });

  it('draws pavement detail from band coordinates on both backends', async () => {
    const webgl = createTerrainPavementMaterial();
    expect(webgl.side).toBe(THREE.DoubleSide);
    expect(isTerrainGroundMaterial(webgl)).toBe(true);
    const shader = compile(webgl);
    expect(shader.vertexShader).toContain('attribute vec4 surfaceDetail;');
    expect(shader.fragmentShader).toContain(
      'vec4 terrainPavement = terrainPavementFactor(diffuseColor.rgb);',
    );
    // Frayed band edges let the ground show through. Not by alpha to coverage: a WebGL material's
    // alpha tells ambient occlusion how much of its light is the sky's, and three gives that word
    // (`OPAQUE`) only to materials without it.
    expect(shader.fragmentShader).toContain('if (terrainPavement.a < 0.0) discard;');
    expect(webgl.alphaToCoverage).toBe(false);
    expect(webgl.transparent).toBe(false);
    // Joints, cracks and stones stand in relief, under whatever water lies on them.
    expect(shader.fragmentShader).toContain('terrainRelief * (1.0 - film)');
    for (const word of ['patch', 'sample', 'filter', 'common', 'partition', 'active'])
      expect(shader.fragmentShader, word).not.toMatch(new RegExp(`\\b${word}\\b`));
    expect(webgl.customProgramCacheKey()).not.toBe(
      createTerrainGroundMaterial().customProgramCacheKey(),
    );
    const webgpu = await createTerrainPavementMaterialAsync({}, 'webgpu');
    expect('isMeshStandardNodeMaterial' in webgpu).toBe(true);
    expect((webgpu as { colorNode?: unknown }).colorNode).toBeTruthy();
    expect((webgpu as { maskNode?: unknown }).maskNode).toBeTruthy();
    expect((webgpu as { opacityNode?: unknown }).opacityNode).toBeTruthy();
    expect(webgpu.alphaToCoverage).toBe(true);
    setTerrainGroundOrigin(webgpu, [12_345, -6_789]);
    webgl.dispose();
    webgpu.dispose();
  });

  it('breaks rock into faces in all three directions, only where the land cover says rock', () => {
    const shader = compile(createTerrainGroundMaterial({ agriculture: true }));
    expect(shader.fragmentShader).toContain(
      'float terrainRock = clamp(-vLandcoverDetail.x, 0.0, 1.0)',
    );
    // Its height is one of them, so a cliff's face is no stretched picture of the plan.
    expect(shader.fragmentShader).toContain('float level = vTerrainSnow.x');
    expect(shader.fragmentShader).toContain('terrainRockFaces(p, level,');
    // Its footprint is measured outside the branch that uses it.
    const at = shader.fragmentShader.indexOf('float terrainRockFootprint');
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(shader.fragmentShader.indexOf('if (terrainRock > 0.0)'));
    // Plain ground has no land cover to say so.
    expect(compile(createTerrainGroundMaterial()).fragmentShader).not.toContain(
      'float terrainRock =',
    );
  });

  it('fades paint under a pixel into the surface its own vertices say it lies on', () => {
    const shader = compile(createTerrainPavementMaterial());
    // The parking flag terrainPaintBeneath packs is the one the shader reads.
    expect(shader.fragmentShader).toContain(`step(${TERRAIN_PAINT_ON_PARKING - 0.5}, paintCode)`);
    expect(shader.fragmentShader).toContain(
      'paint = mix(beneath / max(base, vec3(0.001)) * asphalt, paint,',
    );
    // Paint's packed surface is never read as a fray mask.
    expect(shader.fragmentShader).toContain('* (1.0 - isRoad - isPaint);');
  });

  it('lays snow above a snow line without rebuilding a shader, on both backends', async () => {
    /** The live `terrainGroundSnow` uniform value: line, transition band, amount. */
    const snowOf = (material: THREE.Material, backend: 'webgl' | 'webgpu'): THREE.Vector4 => {
      if (backend === 'webgl')
        return compile(material as THREE.MeshStandardMaterial).uniforms.terrainGroundSnow
          ?.value as THREE.Vector4;
      type GraphNode = { name?: string; value?: unknown; getChildren(): Iterable<GraphNode> };
      const seen = new Set<GraphNode>();
      const stack = [(material as { colorNode?: GraphNode }).colorNode].filter(
        (node): node is GraphNode => node !== undefined,
      );
      while (stack.length > 0) {
        const node = stack.pop() as GraphNode;
        if (seen.has(node)) continue;
        seen.add(node);
        if (node.name === 'terrainGroundSnow' && node.value instanceof THREE.Vector4)
          return node.value;
        for (const child of node.getChildren()) stack.push(child);
      }
      throw new Error('no terrainGroundSnow uniform in the color graph');
    };
    for (const backend of ['webgl', 'webgpu'] as const) {
      for (const material of [
        await createTerrainGroundMaterialAsync({ agriculture: true }, backend),
        await createTerrainPavementMaterialAsync({}, backend),
      ]) {
        const snow = snowOf(material, backend);
        // No snow until a cover is set: an amount of 0 skips the work.
        expect(snow.z).toBe(0);
        const key = material.customProgramCacheKey();
        setTerrainGroundSnow(material, { level: 1500, transition: 200 }, 40);
        // The line is in rendered Y: world height less the floating origin's.
        expect([snow.x, snow.y, snow.z]).toEqual([1460, 200, 1]);
        setTerrainGroundSnow(material, { level: 0 });
        expect([snow.x, snow.y, snow.z]).toEqual([0, 150, 1]);
        setTerrainGroundSnow(material, undefined);
        expect(snow.z).toBe(0);
        expect(material.customProgramCacheKey()).toBe(key);
        material.dispose();
      }
    }
    // WebGL: world height and facing reach the fragment shader, snow is applied after the
    // ground's own variation, and roads keep a worn share of it.
    const ground = compile(createTerrainGroundMaterial());
    expect(ground.vertexShader).toContain('vTerrainSnow = vec2(');
    expect(ground.fragmentShader).toContain(
      'terrainGroundSnowColor(terrainSnowTone, terrainSnowCrest), terrainSnow);',
    );
    // Snow smooths the turf's relief away and lays its own wind drifts in its place.
    expect(ground.fragmentShader).toContain('terrainSnowDrift * terrainSnow;');
    expect(
      ground.fragmentShader.indexOf('terrainGroundSnowCover(terrainGroundDistance)'),
    ).toBeGreaterThan(ground.fragmentShader.indexOf('diffuseColor.rgb *= terrainGroundFactor('));
    const road = compile(createTerrainPavementMaterial());
    expect(road.fragmentShader).toContain('terrainPavementSnow(');
    // A per-tile copy follows the material it was cloned from.
    const far = createTerrainGroundTextureMaterial();
    const tile = cloneTerrainGroundMaterial(far);
    setTerrainGroundSnow(far, { level: 900 });
    expect(snowOf(tile, 'webgl').x).toBe(900);
    expect(() => setTerrainGroundSnow(new THREE.MeshStandardMaterial(), { level: 0 })).toThrow(
      /terrain ground material/,
    );
  });

  it('gives a host the color it settles turf to, for what stands on that ground', () => {
    // A lawn green: muted a little and tinted toward watered turf, as the shader does to it.
    const lawn = new THREE.Color('#7b8b63');
    const settled = terrainGroundTurfColor(lawn.clone());
    expect(settled.g).toBeLessThan(lawn.g);
    expect(settled.r).toBeLessThan(lawn.r);
    expect(settled.g).toBeGreaterThan(Math.max(settled.r, settled.b));
    for (const channel of ['r', 'g', 'b'] as const) {
      expect(settled[channel] / lawn[channel]).toBeGreaterThan(0.75);
      expect(settled[channel] / lawn[channel]).toBeLessThan(1);
    }
    // Bright park greens lose enough chroma to make the yellow tips a small
    // accent. This reference also pins the color used to seed the nearby tufts.
    const park = new THREE.Color('#80a45a');
    const grass = terrainGroundTurfColor(park.clone());
    expect(grass.getHexString()).toBe('7a9664');
    expect(grass.g - grass.b).toBeLessThan(0.75 * (park.g - park.b));
    // In place, and by the material's strength: none of it at zero.
    const same = lawn.clone();
    expect(terrainGroundTurfColor(same, 0)).toBe(same);
    expect(same.equals(lawn)).toBe(true);
    // Ground that is not green (paving, sand, a dry region's olive-tan) keeps its color.
    for (const hex of ['#aaa79e', '#d0bb8c', '#887b63']) {
      const color = new THREE.Color(hex);
      expect(terrainGroundTurfColor(color.clone()).equals(color)).toBe(true);
    }
    // Barely green ground takes a share of the tint in proportion.
    const teal = new THREE.Color('#344947');
    const tinted = terrainGroundTurfColor(teal.clone());
    expect(tinted.g / teal.g).toBeGreaterThan(0.97);
    expect(tinted.g / teal.g).toBeLessThanOrEqual(1);
  });

  it('rejects out-of-range strength and foreign materials', () => {
    expect(() => createTerrainGroundMaterial({ strength: 3 })).toThrow(RangeError);
    expect(() => setTerrainGroundOrigin(new THREE.MeshStandardMaterial(), [0, 0])).toThrow(
      /terrain ground material/,
    );
  });
});
