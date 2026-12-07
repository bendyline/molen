import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  injectLodFade,
  isLodFading,
  LOD_FADE_DEFINE,
  LOD_FADE_UNIFORM,
  LodFade,
  lodFadeOriginal,
  lodFadeReady,
  lodFadeValue,
  markLodFadeVariants,
  setLodFadeMaterial,
} from '../src/three/lod-fade';

const FRAGMENT = 'uniform vec3 diffuse;\nvoid main() {\n\tgl_FragColor = vec4(diffuse, 1.0);\n}\n';

/** What three hands a material's build hook: just enough of it. */
function shaderFor(): THREE.WebGLProgramParametersWithUniforms {
  return {
    uniforms: {},
    vertexShader: 'void main() {}',
    fragmentShader: FRAGMENT,
  } as unknown as THREE.WebGLProgramParametersWithUniforms;
}

/** A build as the renderer makes it: the material's own hook, then the renderer's lit hook. */
function build(material: THREE.Material): THREE.WebGLProgramParametersWithUniforms {
  const shader = shaderFor();
  material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
  injectLodFade(shader);
  return shader;
}

/** A mesh as a preparing renderer leaves it: `materialReady` builds a variant on its first ask. */
function preparedMesh(material: THREE.Material, compile = build): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  markLodFadeVariants(mesh);
  const built = new Set<THREE.Material>();
  mesh.userData.materialReady = (variant: THREE.Material): boolean => {
    if (built.has(variant)) return true;
    compile(variant);
    built.add(variant);
    return false;
  };
  return mesh;
}

describe('lod fade shader', () => {
  it('leaves shaders of materials that do not fade alone', () => {
    const shader = shaderFor();
    expect(injectLodFade(shader)).toBe(false);
    expect(shader.fragmentShader).toBe(FRAGMENT);
  });

  it('drops pixels first thing in a fading twin', () => {
    const material = new THREE.MeshStandardMaterial();
    const fade = new LodFade('in', 0, 400);
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    fade.attach(mesh);
    const twin = mesh.material as THREE.Material;
    const shader = build(twin);
    expect(shader.uniforms[LOD_FADE_UNIFORM]).toBeDefined();
    expect(shader.fragmentShader).toContain(`uniform float ${LOD_FADE_UNIFORM};`);
    expect(shader.fragmentShader).toMatch(
      /void main\(\) \{\n\tif \( molenLodFadeDrops\(\) \) discard;/,
    );
    fade.detach();
  });

  it('encodes fades in from 0 to 1 and fades out from 2 to 3', () => {
    expect(lodFadeValue('in', -1)).toBe(0);
    expect(lodFadeValue('in', 0.25)).toBe(0.25);
    expect(lodFadeValue('out', 0.25)).toBe(2.25);
    expect(lodFadeValue('out', 4)).toBe(3);
  });
});

describe('LodFade', () => {
  it('draws a mesh with a twin of its material and gives it back', () => {
    const material = new THREE.MeshStandardMaterial({ color: '#336699' });
    material.customProgramCacheKey = (): string => 'ground@1';
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const fade = new LodFade('in', 0, 400).attach(mesh);
    const twin = mesh.material as THREE.MeshStandardMaterial;
    expect(twin).not.toBe(material);
    expect(twin.color.getHexString()).toBe('336699');
    expect(twin.defines?.[LOD_FADE_DEFINE]).toBe('');
    expect(twin.customProgramCacheKey()).toBe('ground@1|lod-fade');
    expect(isLodFading(mesh)).toBe(true);
    expect(lodFadeOriginal(mesh)).toBe(material);
    fade.detach();
    expect(mesh.material).toBe(material);
    expect(isLodFading(mesh)).toBe(false);
  });

  it('follows the clock as it is drawn, and a finished fade out hides its twin', () => {
    const now = vi.spyOn(performance, 'now');
    now.mockReturnValue(1000);
    const material = new THREE.MeshBasicMaterial();
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const fade = new LodFade('out', 1000, 400).attach(mesh);
    const twin = mesh.material as THREE.Material;
    const shader = build(twin);
    const uniform = shader.uniforms[LOD_FADE_UNIFORM] as { value: number };
    const draw = (): void =>
      twin.onBeforeRender(
        {} as THREE.WebGLRenderer,
        new THREE.Scene(),
        new THREE.Camera(),
        mesh.geometry,
        mesh,
        null as never,
      );
    now.mockReturnValue(1100);
    draw();
    expect(uniform.value).toBeCloseTo(2.25);
    expect(twin.visible).toBe(true);
    now.mockReturnValue(1400);
    draw();
    expect(uniform.value).toBe(3);
    expect(twin.visible).toBe(false);
    fade.detach();
    now.mockRestore();
  });

  it('shares one twin per material among the meshes of a fade', () => {
    const material = new THREE.MeshBasicMaterial();
    const group = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const b = new THREE.Mesh(new THREE.BufferGeometry(), [material, material]);
    group.add(a, b);
    const fade = new LodFade('in').attach(group);
    expect(fade.size).toBe(2);
    expect((b.material as THREE.Material[])[0]).toBe(a.material);
    expect((b.material as THREE.Material[])[1]).toBe(a.material);
    fade.detach();
    expect(b.material).toEqual([material, material]);
  });

  it('two fades of opposite directions from one start never draw the same pixel', () => {
    // The shader's test, run here for a sweep of thresholds and fades.
    const drops = (value: number, threshold: number): boolean =>
      value <= 1 ? threshold >= value : threshold < value - 2;
    for (let t = 0; t <= 1; t += 0.125)
      for (let threshold = 0; threshold < 1; threshold += 1 / 64) {
        const shownIn = !drops(lodFadeValue('in', t), threshold);
        const shownOut = !drops(lodFadeValue('out', t), threshold);
        expect(shownIn !== shownOut).toBe(true);
      }
  });

  it('holds a fade fully drawn while asked to', () => {
    let held = true;
    const fade = new LodFade('out', 0, 400).holdWhile(() => held);
    expect(fade.value(200)).toBe(2);
    held = false;
    expect(fade.value(200)).toBe(2.5);
  });

  it('releases one object ahead of the rest', () => {
    const material = new THREE.MeshBasicMaterial();
    const a = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const b = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const fade = new LodFade('in').attach(a).attach(b);
    fade.release(a);
    expect(a.material).toBe(material);
    expect(isLodFading(a)).toBe(false);
    expect(isLodFading(b)).toBe(true);
    fade.detach();
    expect(b.material).toBe(material);
  });

  it('takes a material assigned during a fade as the one it returns to', () => {
    const first = new THREE.MeshBasicMaterial();
    const second = new THREE.MeshBasicMaterial({ color: '#ff0000' });
    const mesh = preparedMesh(first);
    const builder = preparedMesh(second);
    lodFadeReady(builder);
    expect(lodFadeReady(builder)).toBe(true);
    const fade = new LodFade('in').attach(mesh);
    setLodFadeMaterial(mesh, second);
    expect(mesh.material).not.toBe(second);
    expect((mesh.material as THREE.MeshBasicMaterial).color.getHexString()).toBe('ff0000');
    fade.detach();
    expect(mesh.material).toBe(second);
    setLodFadeMaterial(mesh, first);
    expect(mesh.material).toBe(first);
  });

  it('lets a mesh leave its fade for a material whose twin is not built', () => {
    const first = new THREE.MeshBasicMaterial();
    const unbuilt = new THREE.MeshBasicMaterial({ color: '#00ff00' });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), first);
    const fade = new LodFade('in').attach(mesh);
    setLodFadeMaterial(mesh, unbuilt);
    expect(mesh.material).toBe(unbuilt);
    expect(isLodFading(mesh)).toBe(false);
    fade.detach();
    expect(mesh.material).toBe(unbuilt);
  });
});

describe('lodFadeReady', () => {
  it('is false without a preparing renderer to build twins', () => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
    expect(lodFadeReady(mesh)).toBe(false);
  });

  it('builds a twin on the first ask and is ready once it is built', () => {
    const mesh = preparedMesh(new THREE.MeshLambertMaterial());
    expect(lodFadeReady(mesh)).toBe(false);
    expect(lodFadeReady(mesh)).toBe(true);
    // Remembered for the material: another mesh of the same kind needs no build.
    const other = new THREE.Mesh(new THREE.BufferGeometry(), mesh.material);
    expect(lodFadeReady(other)).toBe(true);
  });

  it('never fades a material whose build does not take the hook', () => {
    const mesh = preparedMesh(new THREE.MeshPhongMaterial(), (variant) => {
      const shader = shaderFor();
      variant.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
      return shader;
    });
    expect(lodFadeReady(mesh)).toBe(false);
    expect(lodFadeReady(mesh)).toBe(false);
    const fade = new LodFade('in').attach(mesh);
    expect(mesh.material).toBe(lodFadeOriginal(mesh));
    fade.detach();
  });

  it('is false while a mesh is already fading', () => {
    const mesh = preparedMesh(new THREE.MeshToonMaterial());
    lodFadeReady(mesh);
    expect(lodFadeReady(mesh)).toBe(true);
    const fade = new LodFade('in').attach(mesh);
    expect(lodFadeReady(mesh)).toBe(false);
    fade.detach();
    expect(lodFadeReady(mesh)).toBe(true);
  });

  it('can leave out meshes that can never fade, which then draw whole', () => {
    const prepared = preparedMesh(new THREE.MeshLambertMaterial());
    // Added after its object was prepared: nothing can build its twin.
    const late = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhongMaterial());
    const root = new THREE.Group();
    root.add(prepared, late);
    lodFadeReady(root);
    expect(lodFadeReady(root)).toBe(false);
    expect(lodFadeReady(root, { skipUnfadeable: true })).toBe(true);
    const fade = new LodFade('out').attach(root, { builtOnly: true });
    expect(isLodFading(prepared)).toBe(true);
    expect(isLodFading(late)).toBe(false);
    fade.detach();
  });

  it('builds a material once for all the meshes of a kind that ask', () => {
    const material = new THREE.MeshLambertMaterial();
    let builds = 0;
    const counting = (variant: THREE.Material): THREE.WebGLProgramParametersWithUniforms => {
      builds++;
      return build(variant);
    };
    const group = new THREE.Group();
    const meshes = Array.from({ length: 5 }, () => preparedMesh(material, counting));
    group.add(...meshes);
    expect(lodFadeReady(group)).toBe(false);
    expect(builds).toBe(1);
    expect(lodFadeReady(group)).toBe(true);
    expect(builds).toBe(1);
  });

  it('does not wait for hidden meshes, and leaves their unbuilt materials alone', () => {
    const shown = preparedMesh(new THREE.MeshLambertMaterial());
    const lights = preparedMesh(new THREE.MeshBasicMaterial({ color: '#ffee88' }));
    lights.visible = false;
    const root = new THREE.Group();
    root.add(shown, lights);
    // The root's own flag does not count: a layer about to fade in is hidden until it does.
    root.visible = false;
    expect(lodFadeReady(root)).toBe(false);
    expect(lodFadeReady(root)).toBe(true);
    const lit = lights.material as THREE.Material;
    const fade = new LodFade('in').attach(root);
    expect(isLodFading(shown)).toBe(true);
    // The hidden lights' twin was asked for, so it is built and joins the next fade.
    expect(isLodFading(lights)).toBe(true);
    fade.detach();
    const other = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhongMaterial());
    other.visible = false;
    root.add(other);
    expect(lodFadeReady(root)).toBe(true);
    const next = new LodFade('in').attach(root);
    expect(isLodFading(other)).toBe(false);
    expect(other.material).toBeInstanceOf(THREE.MeshPhongMaterial);
    next.detach();
    expect(lights.material).toBe(lit);
  });
});
