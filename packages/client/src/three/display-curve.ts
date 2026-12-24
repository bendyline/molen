// The way back from a drawn frame to light.
//
// Every WebGL material tone-maps and encodes its own color, and everything after that is tuned to
// it: haze, glass, glows and clouds blend display colors, and antialiasing averages them. An
// effect needs light instead: occlusion takes some of it away, bloom adds some. So the frame is
// kept as drawn, and each effect turns a pixel back into the light that was tone-mapped, works on
// it, and shows it again. The curves are three's own, and each can be undone: a white pixel under
// ACES at exposure 1.05 stands for light of 14.7, so a frame of 8 bits holds that much range,
// finely up to about 2 and coarsely above it.
//
// Keeping linear light in the frame, and tone-mapping once at the end, is the usual way round. It
// costs WebGL its antialiasing: samples are averaged when the frame is resolved, WebGL 2 lets no
// shader do that, and an average of light puts the pixel where a lit window meets a dark wall at
// nearly the window's white. (WebGPU works that way here: webgpu-display-fog.ts undoes the curve
// for its haze alone.)
//
// Related: frame-effects.ts (the effects), environment.ts (which curve a scene asks for).

import * as THREE from 'three';
import { ACES_INPUT, ACES_OUTPUT, invert3 } from './aces';

/** three's AgX and Rec. 2020 matrices (tonemapping_pars_fragment), as rows. */
const REC2020_TO_SRGB = [
  [1.6605, -0.5876, -0.0728],
  [-0.1246, 1.1329, -0.0083],
  [-0.0182, -0.1006, 1.1187],
];
const SRGB_TO_REC2020 = [
  [0.6274, 0.3293, 0.0433],
  [0.0691, 0.9195, 0.0113],
  [0.0164, 0.088, 0.8956],
];
const AGX_INSET = [
  [0.856627153315983, 0.0951212405381588, 0.0482516061458583],
  [0.137318972929847, 0.761241990602591, 0.101439036467562],
  [0.11189821299995, 0.0767994186031903, 0.811302368396859],
];
const AGX_OUTSET = [
  [1.1271005818144368, -0.11060664309660323, -0.016493938717834573],
  [-0.1413297634984383, 1.157823702216272, -0.016493938717834257],
  [-0.14132976349843826, -0.11060664309660294, 1.2519364065950405],
];

/** A matrix given as rows, as GLSL writes one (by columns). */
function mat3(rows: readonly (readonly number[])[]): string {
  const at = (row: number, column: number): string =>
    ((rows[row] as readonly number[])[column] as number).toPrecision(9);
  const columns = [0, 1, 2].map((c) => `vec3(${at(0, c)}, ${at(1, c)}, ${at(2, c)})`);
  return `mat3(${columns.join(', ')})`;
}

/** Each curve undone: display-linear color, 0 to 1, to the light it came from, times exposure. */
const UNDO: Partial<Record<THREE.ToneMapping, { name: string; glsl: string }>> = {
  // Its fit is a quotient of quadratics: the positive root of what is left after multiplying out.
  [THREE.ACESFilmicToneMapping]: {
    name: 'ACESFilmic',
    glsl: `vec3 undoCurve(vec3 shown) {
  vec3 y = clamp(${mat3(invert3(ACES_OUTPUT))} * shown, 0.0, 1.0);
  vec3 a = 1.0 - 0.983729 * y;
  vec3 b = 0.0245786 - 0.4329510 * y;
  vec3 c = 0.000090537 + 0.238081 * y;
  vec3 v = (sqrt(b * b + 4.0 * a * c) - b) / (2.0 * a);
  return max(${mat3(invert3(ACES_INPUT))} * v, 0.0) * 0.6;
}`,
  },
  // Its contrast is a polynomial of the sixth degree, rising over 0 to 1: found by halving.
  [THREE.AgXToneMapping]: {
    name: 'AgX',
    glsl: `vec3 undoCurve(vec3 shown) {
  vec3 y = pow(max(${mat3(invert3(REC2020_TO_SRGB))} * shown, 0.0), vec3(1.0 / 2.2));
  y = ${mat3(invert3(AGX_OUTSET))} * y;
  vec3 low = vec3(0.0);
  vec3 high = vec3(1.0);
  for (int i = 0; i < 12; i++) {
    vec3 middle = (low + high) * 0.5;
    vec3 over = step(y, agxDefaultContrastApprox(middle));
    low = mix(middle, low, over);
    high = mix(high, middle, over);
  }
  vec3 v = exp2((low + high) * 0.5 * (4.026069 + 12.47393) - 12.47393);
  return max(${mat3(invert3(SRGB_TO_REC2020))} * (${mat3(invert3(AGX_INSET))} * v), 0.0);
}`,
  },
  // Straight but for a lift near black, up to a shoulder on the brightest channel.
  [THREE.NeutralToneMapping]: {
    name: 'Neutral',
    glsl: `vec3 undoCurve(vec3 shown) {
  vec3 c = shown;
  float peak = min(max(c.r, max(c.g, c.b)), 0.995);
  if (peak >= 0.76) {
    float was = 0.0576 / (1.0 - peak) - 0.24 + 0.76;
    float g = 1.0 - 1.0 / (0.15 * (was - peak) + 1.0);
    c = (min(c, peak) - g * peak) / (1.0 - g) * (was / peak);
  }
  float low = max(min(c.r, min(c.g, c.b)), 0.0);
  return max(c + (low < 0.04 ? sqrt(low / 6.25) - low : 0.04), 0.0);
}`,
  },
};

/**
 * GLSL for `vec3 name(vec3 shown)`, the light a pixel of the frame stands for, inside a shader of
 * three's own that shows its color through the same curve (and so has its functions and exposure).
 */
export function lightOfDisplay(toneMapping: THREE.ToneMapping, name: string): string | undefined {
  const undo = UNDO[toneMapping];
  if (undo === undefined) return undefined;
  return `${undo.glsl.replace('vec3 undoCurve(', 'vec3 molenUndoCurve(')}
vec3 ${name}(vec3 shown) {
  return molenUndoCurve(sRGBTransferEOTF(vec4(clamp(shown, 0.0, 1.0), 1.0)).rgb) / toneMappingExposure;
}`;
}

/**
 * GLSL for `vec3 lightOf(vec3 shown)`, the light a pixel of the frame stands for, and
 * `vec3 shownFrom(vec3 light)`, the pixel that shows some light: each the other's inverse for
 * every color a display shows. They read a uniform, `toneMappingExposure`. Undefined for a curve
 * three has and this does not know how to undo (its Reinhard, Cineon and custom ones).
 */
export function displayCurve(toneMapping: THREE.ToneMapping): string | undefined {
  const transfer = `${THREE.ShaderChunk.colorspace_pars_fragment}
vec3 encoded(vec3 c) { return sRGBTransferOETF(vec4(c, 1.0)).rgb; }
vec3 decoded(vec3 c) { return sRGBTransferEOTF(vec4(c, 1.0)).rgb; }`;
  if (toneMapping === THREE.NoToneMapping)
    return `${transfer}
uniform float toneMappingExposure;
vec3 lightOf(vec3 shown) { return decoded(clamp(shown, 0.0, 1.0)); }
vec3 shownFrom(vec3 light) { return encoded(clamp(light, 0.0, 1.0)); }`;
  const undo = UNDO[toneMapping];
  if (undo === undefined) return undefined;
  return `${THREE.ShaderChunk.tonemapping_pars_fragment}
${transfer}
${undo.glsl}
vec3 lightOf(vec3 shown) {
  return undoCurve(decoded(clamp(shown, 0.0, 1.0))) / toneMappingExposure;
}
vec3 shownFrom(vec3 light) { return encoded(${undo.name}ToneMapping(light)); }`;
}
