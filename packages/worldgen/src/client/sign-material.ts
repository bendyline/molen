// Named storefront signs (`SignMeshBuffers`): every vertex carries a plate and a letter color, and
// letters are cut from one shared glyph atlas, a distance field, so a sign is a few quads with no
// texture or material of its own. Plates are opaque and need no texture. Letters are a second,
// blended pass over them: kerning tucks one letter's quad under its neighbour's (the o under a
// T), and opaque quads would paint each other's empty corners over the ink. Neither casts a
// shadow; both receive them.

import { createNightUniforms, type NightUniforms } from '@bendyline/molen-client';
import * as THREE from 'three';
import type { MeshStandardNodeMaterial, Node } from 'three/webgpu';
import {
  SIGN_GLOW_MAX,
  SIGN_HOURS,
  SIGN_HOURS_ORDER,
  SIGN_SLIDE_DWELL,
} from '../kernel/sign-night';

/** A neon tube's halo at its letter's edge, and how near white its core burns. */
const NEON_HALO = 0.55;
const NEON_CORE = 0.2;

/**
 * Per-vertex plate and letter colors: normalized linear RGB, four bytes each. The fourth bytes
 * light the sign at night (kernel sign-night.ts): the plate's is the vertex's glow, the ink's its
 * hours and, on a screen, its slide.
 */
export const SIGN_PLATE_ATTRIBUTE: 'signPlate' = 'signPlate';
export const SIGN_INK_ATTRIBUTE: 'signInk' = 'signInk';
/** The normal with its pad byte, the sign's seed (0-127 as 0-1), read as a fourth component. */
export const SIGN_NORMAL_ATTRIBUTE: 'signNormal' = 'signNormal';

/** A glyph atlas set's combined page image, as `assembleGlyphAtlasPixels` returns it. */
export interface SignAtlasPixels {
  width: number;
  height: number;
  data: Uint8Array;
}

/** Sign material for either renderer backend. */
export type SignMaterial = THREE.MeshStandardMaterial | MeshStandardNodeMaterial;

/** The letters' blended twin of each plate material; disposed with it. */
const letterTwins = new WeakMap<THREE.Material, THREE.Material>();

/** The material a sign material draws its letters with (see the module comment). */
export function signLettersMaterial(material: THREE.Material): THREE.Material | undefined {
  return letterTwins.get(material);
}

function pair<T extends THREE.Material>(plates: T, letters: T): T {
  letters.name = `${plates.name}:letters`;
  letters.transparent = true;
  letters.depthWrite = false;
  letterTwins.set(plates, letters);
  plates.addEventListener('dispose', () => letters.dispose());
  return plates;
}

/** Upload a glyph atlas image once: single-channel distances, mipmapped. Caller-owned. */
export function createSignAtlasTexture(pixels: SignAtlasPixels): THREE.DataTexture {
  if (pixels.data.byteLength !== pixels.width * pixels.height)
    throw new Error('sign atlas pixels must hold width * height bytes');
  const texture = new THREE.DataTexture(
    pixels.data,
    pixels.width,
    pixels.height,
    THREE.RedFormat,
    THREE.UnsignedByteType,
  );
  texture.name = 'worldgen:sign-atlas';
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.magFilter = THREE.LinearFilter;
  // Mip levels average distances, so small letters soften into their plate rather than sparkle.
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/** Signs read as painted panels: matte, not metal. */
const parameters = (): THREE.MeshStandardMaterialParameters => ({
  color: 0xffffff,
  roughness: 0.65,
  metalness: 0,
});

const GLSL = /* glsl */ `
  uniform sampler2D signAtlas;
  uniform vec2 signAtlasSize;
  uniform float signRange;
  varying vec3 vSignPlate;
  varying vec3 vSignInk;
  varying vec2 vSignUv;

  // Coverage of a letter at this pixel: the atlas distance (texels, positive inside) scaled to
  // screen pixels. Where a pixel spans more than the field's range, coverage falls back to the
  // distance itself, so far letters soften instead of filling their quads.
  float signCoverage() {
    float distance = (texture2D(signAtlas, vSignUv).r - 0.5) * 2.0 * signRange;
    vec2 texels = fwidth(vSignUv) * signAtlasSize;
    float perPixel = max(max(texels.x, texels.y), 1e-4);
    float scale = max(1.0 / perPixel, 0.5 / signRange);
    return clamp(distance * scale + 0.5, 0.0, 1.0);
  }
`;

const glslFloat = (value: number): string => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/**
 * At night a vertex glows in its own color by its glow byte (none by day); a screen's vertices
 * belong to one of its slides, and all but the one showing collapse to a point.
 */
const GLSL_VERTEX = /* glsl */ `
  attribute vec4 ${SIGN_PLATE_ATTRIBUTE};
  attribute vec4 ${SIGN_INK_ATTRIBUTE};
  attribute vec4 ${SIGN_NORMAL_ATTRIBUTE};
  uniform vec4 molenNight;
  varying vec3 vSignPlate;
  varying vec3 vSignInk;
  varying vec2 vSignUv;
  varying float vSignGlow;
  varying float vSignNeon;
  const vec2 SIGN_HOURS[${SIGN_HOURS_ORDER.length}] = vec2[${SIGN_HOURS_ORDER.length}](${SIGN_HOURS_ORDER.map(
    (name) => `vec2(${glslFloat(SIGN_HOURS[name][0])}, ${glslFloat(SIGN_HOURS[name][1])})`,
  ).join(', ')});
`;

const GLSL_BEGIN = /* glsl */ `
  vSignPlate = ${SIGN_PLATE_ATTRIBUTE}.rgb;
  vSignInk = ${SIGN_INK_ATTRIBUTE}.rgb;
  vSignUv = uv;
  float signCode = floor(${SIGN_INK_ATTRIBUTE}.a * 255.0 + 0.5);
  float signSlides = floor(signCode / 64.0) + 1.0;
  if (signSlides > 1.5) {
    float signSlide = mod(floor(signCode / 16.0), 4.0);
    float signSeed = ${SIGN_NORMAL_ATTRIBUTE}.w;
    float signShown = mod(floor(molenNight.z / ${glslFloat(SIGN_SLIDE_DWELL)} + signSeed * signSlides), signSlides);
    if (abs(signShown - signSlide) > 0.5) transformed = vec3(0.0);
  }
  // Not a screen: the code's next two bits are its effect, its low four its hours.
  float signEffect = signSlides > 1.5 ? 0.0 : mod(floor(signCode / 16.0), 4.0);
  float signHours = mod(signCode, 16.0);
  float signSeedValue = ${SIGN_NORMAL_ATTRIBUTE}.w;
  float signOn = 1.0;
  if (signHours > 0.5 && signHours < ${glslFloat(SIGN_HOURS_ORDER.length)}) {
    vec2 signSpan = SIGN_HOURS[int(signHours)];
    float signHour = mod(molenNight.y + signSeedValue - 0.5, 24.0);
    signOn = (signSpan.x < signSpan.y
      ? (signHour >= signSpan.x && signHour < signSpan.y)
      : (signHour >= signSpan.x || signHour < signSpan.y)) ? 1.0 : 0.0;
  }
  // Blinking: off a fifth of a 2.4 s cycle. Pulsing: a slow swell, once in two seconds.
  if (signEffect > 2.5) signOn *= 0.65 + 0.35 * sin(molenNight.z * 3.14159 + signSeedValue * 6.28318);
  else if (signEffect > 1.5) signOn *= step(0.2, fract(molenNight.z / 2.4 + signSeedValue));
  vSignGlow = ${SIGN_PLATE_ATTRIBUTE}.a * ${glslFloat(SIGN_GLOW_MAX)} * molenNight.x * signOn;
  vSignNeon = signEffect > 0.5 ? 1.0 : 0.0;
`;

function glslSign(
  material: THREE.MeshStandardMaterial,
  uniforms: Record<string, { value: unknown }>,
  letters: boolean,
): void {
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's cloud shadows) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `${GLSL_VERTEX}${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       ${GLSL_BEGIN}`,
    );
    shader.fragmentShader = `${GLSL}
    varying float vSignGlow;
    varying float vSignNeon;
    ${shader.fragmentShader}`
      .replace(
        '#include <color_fragment>',
        letters
          ? `#include <color_fragment>
           float signCov = signCoverage();
           // A neon tube glows round its letter after dark, over the distance field's range.
           float signHalo = 0.0;
           if (vSignNeon > 0.5 && vSignGlow > 0.0) {
             signHalo = clamp(1.0 + (texture2D(signAtlas, vSignUv).r - 0.5) * 2.0, 0.0, 1.0);
             signHalo *= signHalo * ${glslFloat(NEON_HALO)} * min(vSignGlow, 1.0);
           }
           diffuseColor = vec4(
             diffuseColor.rgb * vSignInk * (vSignNeon > 0.5 ? signCov : 1.0),
             diffuseColor.a * max(signCov, signHalo));`
          : `#include <color_fragment>
           diffuseColor.rgb *= vSignPlate;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        letters
          ? `#include <emissivemap_fragment>
           // A neon tube's core burns nearly white; its halo is its color.
           totalEmissiveRadiance += (vSignNeon > 0.5
             ? mix(vSignInk, vec3(1.0), ${glslFloat(NEON_CORE)} * signCov)
             : vSignInk) * vSignGlow;`
          : `#include <emissivemap_fragment>
           totalEmissiveRadiance += vSignPlate * vSignGlow;`,
      );
  };
  const key = letters ? 'worldgen-sign-letters@3' : 'worldgen-sign-plates@3';
  material.customProgramCacheKey = (): string => key;
}

/**
 * WebGL sign material: plates in their vertex colors, letters (its twin, see
 * `signLettersMaterial`) from `atlas`, a `createSignAtlasTexture` of a glyph atlas set with that
 * `distanceRange`. Disposing it disposes the twin; the texture stays the caller's.
 */
export function createSignMaterial(
  atlas: THREE.Texture,
  distanceRange: number,
  night: NightUniforms = createNightUniforms(),
): THREE.MeshStandardMaterial {
  return webGlSigns(atlas, distanceRange, night);
}

function webGlSigns(
  atlas: THREE.Texture,
  distanceRange: number,
  night: NightUniforms,
  deferred?: { read: () => Promise<SignAtlasPixels>; failed: (error: unknown) => void },
): THREE.MeshStandardMaterial {
  const image = atlas.image as { width: number; height: number };
  const uniforms = {
    signAtlas: { value: atlas },
    signAtlasSize: { value: new THREE.Vector2(image.width, image.height) },
    signRange: { value: distanceRange },
    molenNight: night.molenNight,
  };
  const plates = new THREE.MeshStandardMaterial(parameters());
  plates.name = 'worldgen:signs';
  glslSign(plates, uniforms, false);
  const letters = new THREE.MeshStandardMaterial(parameters());
  glslSign(letters, uniforms, true);
  if (deferred) {
    // The plate and the ink share these uniform objects, even after shader compilation.
    // Keep the plate readable while loading and never resize an uploaded texture in place.
    let disposed = false;
    let requested = false;
    letters.onBeforeRender = () => {
      if (requested || disposed) return;
      requested = true;
      void deferred
        .read()
        .then((pixels) => {
          if (disposed) return;
          uniforms.signAtlas.value = createSignAtlasTexture(pixels);
          uniforms.signAtlasSize.value.set(pixels.width, pixels.height);
          atlas.dispose();
        })
        .catch((error: unknown) => {
          if (!disposed) deferred.failed(error);
        });
    };
    plates.addEventListener('dispose', () => {
      disposed = true;
      uniforms.signAtlas.value.dispose();
    });
  }
  return pair(plates, letters);
}

/**
 * Signs that own their atlas. WebGL asks for pixels on the first draw of actual lettering,
 * so an overflight can start without the atlas. WebGPU fixes texture size in the node graph.
 * Dispose the returned material to release the plates, lettering and texture together.
 */
export async function createStreamingSignMaterial(
  backend: 'webgl' | 'webgpu',
  read: () => Promise<SignAtlasPixels>,
  distanceRange: number,
  night: NightUniforms,
  failed: (error: unknown) => void,
): Promise<SignMaterial> {
  if (backend === 'webgl') {
    const blank = createSignAtlasTexture({ width: 1, height: 1, data: new Uint8Array(1) });
    return webGlSigns(blank, distanceRange, night, { read, failed });
  }
  const texture = createSignAtlasTexture(await read());
  try {
    const signs = await createSignMaterialAsync(backend, texture, distanceRange, night);
    signs.addEventListener('dispose', () => texture.dispose());
    return signs;
  } catch (error) {
    texture.dispose();
    throw error;
  }
}

/**
 * Sign material for an initialized renderer's backend; WebGPU builds the same as nodes. `night`
 * is the renderer's (`Renderer.night`): signs glow after dark and screens change slides by it.
 */
export async function createSignMaterialAsync(
  backend: 'webgl' | 'webgpu',
  atlas: THREE.Texture,
  distanceRange: number,
  night: NightUniforms = createNightUniforms(),
): Promise<SignMaterial> {
  if (backend === 'webgl') return createSignMaterial(atlas, distanceRange, night);
  const [
    { MeshStandardNodeMaterial },
    {
      abs,
      attribute,
      clamp,
      float,
      floor,
      fract,
      fwidth,
      int,
      max,
      min,
      mix,
      mod,
      positionLocal,
      renderGroup,
      select,
      sin,
      step,
      texture,
      uniform,
      uniformArray,
      uv,
      vec2,
      vec3,
      vec4,
    },
  ] = await Promise.all([import('three/webgpu'), import('three/tsl')]);
  type F = Node<'float'>;
  const image = atlas.image as { width: number; height: number };
  const coords = uv();
  const distance = texture(atlas, coords)
    .r.sub(0.5)
    .mul(2 * distanceRange);
  const texels = fwidth(coords).mul(vec2(image.width, image.height));
  const perPixel = max(max(texels.x, texels.y), 1e-4);
  const scale = max(float(1).div(perPixel), 0.5 / distanceRange);
  const coverage = clamp(distance.mul(scale).add(0.5), 0, 1) as unknown as F;
  const plate = attribute(SIGN_PLATE_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const ink = attribute(SIGN_INK_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const normal4 = attribute(SIGN_NORMAL_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  // The night uniforms are a render group's, refreshed once a render for every object.
  const nightValue = uniform(night.molenNight.value).setGroup(
    renderGroup,
  ) as unknown as Node<'vec4'>;
  // A screen's slides but the one showing collapse to a point.
  const code = floor(ink.w.mul(255).add(0.5));
  const slides = floor(code.div(64)).add(1);
  const slide = mod(floor(code.div(16)), 4);
  const shown = mod(floor(nightValue.z.div(SIGN_SLIDE_DWELL).add(normal4.w.mul(slides))), slides);
  const hidden = slides.greaterThan(1.5).and(abs(shown.sub(slide)).greaterThan(0.5));
  const position = positionLocal.mul(select(hidden, float(0), float(1)));
  // Not a screen: the code's next two bits are its effect, its low four its hours (as GLSL).
  const effect = select(slides.greaterThan(1.5), float(0), slide) as unknown as F;
  const hoursCode = mod(code, 16) as unknown as F;
  const seed = normal4.w as unknown as F;
  const spans = uniformArray(
    SIGN_HOURS_ORDER.map((name) => new THREE.Vector2(...SIGN_HOURS[name])),
    'vec2',
  );
  const span = spans.element(int(hoursCode)) as unknown as Node<'vec2'>;
  const hour = mod(nightValue.y.add(seed).sub(0.5), 24) as unknown as F;
  const within = select(
    span.x.lessThan(span.y),
    hour.greaterThanEqual(span.x).and(hour.lessThan(span.y)),
    hour.greaterThanEqual(span.x).or(hour.lessThan(span.y)),
  );
  const coded = hoursCode.greaterThan(0.5).and(hoursCode.lessThan(SIGN_HOURS_ORDER.length));
  const open = select(coded.and(within.not()), float(0), float(1));
  const pulse = sin(nightValue.z.mul(Math.PI).add(seed.mul(2 * Math.PI)))
    .mul(0.35)
    .add(0.65);
  const blink = step(0.2, fract(nightValue.z.div(2.4).add(seed)));
  const animated = select(
    effect.greaterThan(2.5),
    pulse,
    select(effect.greaterThan(1.5), blink, float(1)),
  );
  const glow = plate.w.mul(SIGN_GLOW_MAX).mul(nightValue.x).mul(open).mul(animated) as unknown as F;
  const neon = effect.greaterThan(0.5);
  // A neon tube glows round its letter after dark, its core nearly white.
  const halo = clamp(texture(atlas, coords).r.sub(0.5).mul(2).add(1), 0, 1) as unknown as F;
  const lit = select(
    neon.and(glow.greaterThan(0)),
    halo
      .mul(halo)
      .mul(NEON_HALO)
      .mul(min(glow, float(1))),
    float(0),
  ) as unknown as F;
  const plates = new MeshStandardNodeMaterial(parameters());
  plates.name = 'worldgen:signs';
  plates.colorNode = vec4(plate.rgb, 1);
  plates.emissiveNode = plate.rgb.mul(glow);
  plates.positionNode = position;
  const letters = new MeshStandardNodeMaterial(parameters());
  letters.colorNode = vec4(ink.rgb.mul(select(neon, coverage, float(1))), 1);
  letters.opacityNode = max(coverage, lit);
  letters.emissiveNode = select(
    neon,
    mix(ink.rgb, vec3(1, 1, 1), coverage.mul(NEON_CORE)),
    ink.rgb,
  ).mul(glow);
  letters.positionNode = position;
  // No uniforms of their own (the night's are a render group's, shared): replayed render bundles
  // need not refresh every batch each frame.
  plates.userData.bundleStatic = true;
  letters.userData.bundleStatic = true;
  return pair(plates, letters);
}
