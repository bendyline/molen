// Screen effects over a drawn WebGL frame: ambient occlusion, contact shadows, bloom and a grade.
//
// They run on the frame's float depth target (depth-target.ts) once the world is drawn, before the
// camera lens. The frame's color and depth are resolved to one sample a pixel, and from those:
//
// 1. Surfaces, at half resolution: each pixel's distance from the camera, and the direction its
//    surface faces, worked out from depth alone. Across a flat surface stored depth changes by the
//    same step from pixel to pixel, exactly, so on each axis the side whose steps agree is the side
//    on the same surface, and the direction comes out exact on walls seen edge-on too, where
//    a plain difference of neighbors goes wrong. A second draw buffer for normals would have cost
//    every material an output and every sample of the frame four more bytes.
// 2. Occlusion (GTAO: how far the horizon stands up on each side, in two slices through the view),
//    worked out in the same pass, then smoothed along each surface. It takes away sky light only:
//    the materials leave its share of each pixel in the frame's alpha (ambient-share.ts).
//    Contact shadows take the rest, the sun's: the same pass looks a short way toward the sun for
//    something in the way, which grounds what the shadow maps are too coarse to show, or leave out.
//    Where the maps have put a shadow already there is no sun left to take, so none is darker for it.
// 3. Bloom: light over a threshold at a quarter, a sixteenth and a 64th of the size, so a small
//    bright thing glows a little a long way out.
// 4. The combined picture, graded (grade.ts), on the canvas, or back in the target where more is
//    drawn over it (the lens, pins).
//
// The frame holds display colors; the effects turn them back into light and show the result again
// (display-curve.ts). A pixel no effect touches is copied as it is, but for the grade.
//
// Few passes, on purpose: six, and eight for the whole frame where no shadow map is redrawn. On Apple
// GPUs, ANGLE (Chrome's WebGL over Metal) closes a command buffer after sixteen passes, or once its
// passes have touched 400 MB, and its timer query adds up the buffers' own times: where two overlap,
// that time counts twice. On a GPU another program kept busy, bloom in eleven passes finished a frame
// 3 ms later and read as 14, and automatic quality goes by that timer.
//
// Everything is a program and textures of this file's own, built on first use, and lost and built
// again with the context. Half-resolution surfaces need a float texture to draw into: where the
// context has none (EXT_color_buffer_float), there are no effects and frames are drawn as before.
//
// Related: renderer.ts (`setAmbientOcclusion`, `setContactShadows`, `setBloom`, `setColorGrade`),
// webgpu-ambient-occlusion.ts (WebGPU's occlusion), docs-src/guide/sky.md.

import * as THREE from 'three';
import { displayCurve } from './display-curve';
import { screenProgram, screenTexture } from './gl-pass';
import { GRADE, type GradeSettings } from './grade';
import type { SeenFrame } from './screen-reflections';

/** Glow around what is brighter than its surroundings. Every field is optional. */
export interface BloomSettings {
  /** Share of the light over the threshold that spreads out, 0 to 1. */
  strength?: number;
  /**
   * Light a surface must send before any of it spreads, where 1 is a white card in full daylight
   * or so. It fades in from half of it. Lower it at night, when a lit window is far below that.
   */
  threshold?: number;
  /** How far the glow reaches, 0 to 1: how much of it goes to the wider levels. */
  spread?: number;
}

export const BLOOM_DEFAULTS: Readonly<Required<BloomSettings>> = Object.freeze({
  strength: 0.12,
  threshold: 1.1,
  spread: 0.6,
});

const BLOOM_RANGES: { [K in keyof BloomSettings]-?: readonly [number, number] } = {
  strength: [0, 1],
  threshold: [0, 100],
  spread: [0, 1],
};

/** Settings with defaults filled in, or `undefined` for no bloom. Throws RangeError on nonsense. */
export function resolveBloom(
  settings: BloomSettings | undefined,
): Required<BloomSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...BLOOM_DEFAULTS };
  for (const key of Object.keys(BLOOM_RANGES) as (keyof BloomSettings)[]) {
    const value = settings[key];
    if (value === undefined) continue;
    const [low, high] = BLOOM_RANGES[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
      throw new RangeError(`Bloom ${key} must be a number from ${low} to ${high}`);
    resolved[key] = value;
  }
  return resolved;
}

/** Occlusion as this pass takes it: every field given. Lengths in meters. */
export interface OcclusionSettings {
  /** How far away something may stand and still occlude. */
  radius: number;
  /**
   * At a distance the radius is at least this share of it, so a far street still has depth: seen
   * from above. Toward the horizon it does not grow, and what is small there has no occlusion.
   */
  growth: number;
  /** Share of the occlusion applied, 0 to 1. */
  strength: number;
  /** Distance past which there is none; it fades out over the last third. */
  reach: number;
}

export const OCCLUSION_DEFAULTS: Readonly<OcclusionSettings> = Object.freeze({
  radius: 8,
  growth: 0.02,
  strength: 1,
  reach: 2_000,
});

/** Short shadows of the sun, found in the frame itself. Every field is optional. */
export interface ContactShadowSettings {
  /** Share of the sun's light a thing in the way takes, 0 to 1. */
  strength?: number;
  /** How far toward the sun each point looks for something in the way, meters. */
  length?: number;
  /** At a distance it looks at least this share of it, so a far car still stands on the road. */
  growth?: number;
  /** Distance past which there are none, meters; they fade out over the last part of it. */
  reach?: number;
}

export const CONTACT_SHADOW_DEFAULTS: Readonly<Required<ContactShadowSettings>> = Object.freeze({
  strength: 0.9,
  length: 0.4,
  growth: 0.02,
  reach: 250,
});

const CONTACT_RANGES: { [K in keyof ContactShadowSettings]-?: readonly [number, number] } = {
  strength: [0, 1],
  length: [0, 20],
  growth: [0, 1],
  reach: [0, 10_000],
};

/** The longest contact shadow, whatever the distance, meters: the maps show what is larger. */
const CONTACT_MOST = 3;

/** Settings with defaults filled in, or `undefined` for none. Throws RangeError on nonsense. */
export function resolveContactShadows(
  settings: ContactShadowSettings | undefined,
): Required<ContactShadowSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...CONTACT_SHADOW_DEFAULTS };
  for (const key of Object.keys(CONTACT_RANGES) as (keyof ContactShadowSettings)[]) {
    const value = settings[key];
    if (value === undefined) continue;
    const [low, high] = CONTACT_RANGES[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
      throw new RangeError(`Contact shadow ${key} must be a number from ${low} to ${high}`);
    resolved[key] = value;
  }
  return resolved;
}

/** One frame's contact shadows: the settings, and the sun they are cast by. */
export interface FrameContactShadows extends Required<ContactShadowSettings> {
  /** Toward the sun, in the scene: a unit vector. */
  toSun: THREE.Vector3;
}

/** One frame's effects. */
export interface FrameEffectSettings {
  occlusion: OcclusionSettings | undefined;
  contact?: FrameContactShadows | undefined;
  bloom: Required<BloomSettings> | undefined;
  grade?: Required<GradeSettings> | undefined;
  /** Keep the frame for the next one's reflections (screen-reflections.ts): see `seen`. */
  keep?: boolean;
}

/** The drawn frame: what three drew into, and its size in pixels. */
export interface FrameSource {
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;

/** The camera, as the shaders place a pixel. */
const VIEW = `
// 1 / P00, 1 / P11 and the projection's shift, in that order: x = (ndc + shift) * scale * distance.
uniform vec4 lens;
vec3 viewAt(vec2 uv, float away) {
  return vec3((uv * 2.0 - 1.0 + lens.zw) * lens.xy * away, -away);
}`;

const SURFACE_INPUTS = `
uniform highp sampler2D awayMap;
uniform sampler2D facingMap;
// The frame's size in pixels: a half-resolution texel stands for the pixel at twice its place.
uniform vec2 frameSize;
${VIEW}
float awayAt(ivec2 p) { return texelFetch(awayMap, p, 0).r; }
vec3 facingAt(ivec2 p) { return normalize(texelFetch(facingMap, p, 0).rgb * 2.0 - 1.0); }
vec3 surfaceAt(ivec2 p, float away) { return viewAt((vec2(p) * 2.0 + 0.5) / frameSize, away); }`;

/**
 * How much of the sun a point sees past what stands close to it: a march toward the sun through the
 * frame's own depth. A sample counts where the frame shows something in front of the ray, but not
 * so far in front that the ray more likely passes behind it (a lamp post, a branch), and only where
 * that something stands up out of the point's own surface: open ground never shades itself, however
 * low the sun, nor do a road's paint and paving, laid a few centimeters over each other, outline
 * themselves in black.
 *
 * Nor does one sheet of ground laid over another. A world's paving is draped some way over its grass
 * to keep the two apart in the depth buffer (a street 14 cm, a taxiway 33), with nothing under its
 * edge: it stands for ground that meets flush. Shaded like a thing, every taxiway, path and sidewalk
 * had a dark line along the side away from the sun and seemed to float. What tells a sheet from a
 * thing is that it faces the way the ground does and lies low. A thing as low still has its shadow
 * from its sides: a curb's face, a tire, a blade of grass.
 */
const CONTACT = `
// Toward the sun, in view space, and how much of its light a thing in the way takes (0: no search).
uniform vec4 sun;
// How far the search goes: meters near the camera, as a share of the distance, meters at most; and
// the distance past which there is none.
uniform vec4 contact;
const int MARCH = 8;
// What stands no higher than this over a surface belongs to it, meters.
const float LAID = 0.04;
// A surface no higher than this over another that faces the same way, to this cosine, is a sheet of
// ground laid over it, meters.
const float SHEET = 0.4;
const float LEVEL = 0.97;
bool isSheet(ivec2 q, vec3 there, float high, vec3 n, vec2 size) {
  if (high > SHEET) return false;
  ivec2 last = ivec2(size) - 1;
  float d = depthAt(q);
  vec3 facing = cross(stepAlong(q, ivec2(1, 0), d, there, last, size),
    stepAlong(q, ivec2(0, 1), d, there, last, size));
  return dot(facing, n) > LEVEL * length(facing);
}
float sunAt(ivec2 p, vec3 here, vec3 n, float away, vec2 size) {
  // A face the sun only grazes, or turned away from it, has its shade from its own lighting.
  float share = sun.w * smoothstep(0.04, 0.2, dot(n, sun.xyz)) *
    (1.0 - smoothstep(contact.w * 0.6, contact.w, away));
  if (share <= 0.0) return 1.0;
  float reach = min(max(contact.x, contact.y * away), contact.z);
  // And what a pixel or two of the frame spans here: less is not to be told from the surface.
  float low = LAID + 3.0 * lens.y * away / size.y;
  float thickness = max(0.25, reach * 0.5);
  // Sixteen staggers in squares of 4 x 4, which the smoothing takes the plain mean of.
  int x = p.x ^ p.y;
  float stagger = float(((x & 1) << 3) | ((p.y & 1) << 2) | (x & 2) | ((p.y >> 1) & 1)) / 16.0;
  float hidden = 0.0;
  for (int i = 0; i < MARCH; i++) {
    float t = (float(i) + stagger) / float(MARCH);
    vec3 at = here + sun.xyz * (reach * t);
    if (at.z > -0.05) break;
    vec2 uv = (at.xy / (lens.xy * -at.z) - lens.zw) * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x >= 1.0 || uv.y >= 1.0) break;
    ivec2 q = ivec2(uv * size);
    vec3 there = pointAt(q, depthAt(q), size);
    float before = there.z - at.z;
    if (before <= 0.0 || before >= thickness) continue;
    float high = dot(there - here, n);
    float hides = smoothstep(low, 2.0 * low, high) * min(1.0, (1.0 - t) * 3.0);
    if (hides > hidden && !isSheet(q, there, high, n, size)) hidden = hides;
  }
  return 1.0 - hidden * share;
}`;

/**
 * Depth to distance and direction, one texel for each 2 x 2 pixels of the frame, and from those
 * ground truth ambient occlusion (Jimenez and others, 2016): in each of two slices through the
 * view, the highest thing on either side bounds what the surface sees of the sky, weighted by how
 * squarely it faces it. Things thin out of the horizon over the outer part of the radius.
 *
 * Far off and seen edge-on there is none. From an aircraft low over a town, the ground a kilometer out
 * is so foreshortened that one texel lies 50 m behind the next, and a house is a few of them wide:
 * what a search of 8 or 20 m found there was whichever tree crown or roof a texel happened to fall
 * on. It changed with every meter flown, and shadows seemed to be cast again and again over a far row
 * of houses. From higher up the same distance is laid out for the search to read, and stays: the depth
 * of a city's streets from a kilometer above them is the best of this effect.
 */
const OCCLUSION = `${HEAD}
uniform highp sampler2D depthMap;
// Distance is planes.x / (depth + planes.y).
uniform vec2 planes;
// Radius (m), its least share of the distance, reach (m), half-resolution pixels a meter spans at
// one meter's distance.
uniform vec4 occlusion;
// The world's up, in view space.
uniform vec3 skyward;
${VIEW}
layout(location = 0) out float distanceOut;
layout(location = 1) out vec4 facingOut;
// What a texel sees of the sky, and of the sun.
layout(location = 2) out vec2 open;
float depthAt(ivec2 p) { return texelFetch(depthMap, p, 0).r; }
vec3 pointAt(ivec2 p, float d, vec2 size) {
  return viewAt((vec2(p) + 0.5) / size, planes.x / max(d + planes.y, 1e-12));
}
// The step to the neighbor on this pixel's own surface: the side along which depth goes on as it
// began, two pixels out.
vec3 stepAlong(ivec2 p, ivec2 axis, float d, vec3 here, ivec2 edge, vec2 size) {
  ivec2 before = clamp(p - axis, ivec2(0), edge);
  ivec2 after = clamp(p + axis, ivec2(0), edge);
  float b = depthAt(before);
  float a = depthAt(after);
  float offBefore = abs(2.0 * b - depthAt(clamp(p - 2 * axis, ivec2(0), edge)) - d);
  float offAfter = abs(2.0 * a - depthAt(clamp(p + 2 * axis, ivec2(0), edge)) - d);
  if (before == p || (after != p && offAfter < offBefore)) return pointAt(after, a, size) - here;
  return here - pointAt(before, b, size);
}
${CONTACT}
const float PI = 3.14159265;
const int SLICES = 2;
const int STEPS = 6;
// A rise this small is rounding, or a surface that is not quite flat.
const float SLACK = 0.02;
// Seen edge-on, a surface keeps its occlusion while the radius spans this many texels, and has none
// left once it spans the fewer.
const vec2 SPANNED = vec2(4.0, 10.0);
// How far a view looks down, as the sine of the angle: edge-on up to the first, from above past the
// second.
const vec2 STEEP = vec2(0.1, 0.25);
void main() {
  ivec2 frameSize = textureSize(depthMap, 0);
  vec2 size = vec2(frameSize);
  ivec2 last = frameSize - 1;
  // From here on a texel is a pair of pixels each way, and stands for the first of them.
  ivec2 p = ivec2(gl_FragCoord.xy);
  ivec2 edge = max(frameSize / 2, ivec2(1)) - 1;
  float d = depthAt(p * 2);
  open = vec2(1.0);
  // Reversed depth: 0 is the cleared sky, infinitely far.
  if (d <= 0.0) {
    distanceOut = 1e9;
    facingOut = vec4(0.5, 0.5, 1.0, 1.0);
    return;
  }
  vec3 here = pointAt(p * 2, d, size);
  vec3 across = stepAlong(p * 2, ivec2(1, 0), d, here, last, size);
  vec3 up = stepAlong(p * 2, ivec2(0, 1), d, here, last, size);
  vec3 n = cross(across, up);
  float l = length(n);
  n = l > 0.0 ? n / l : vec3(0.0, 0.0, 1.0);
  float away = -here.z;
  distanceOut = away;
  facingOut = vec4(n * 0.5 + 0.5, 1.0);
  // Interleaved gradient noise turns the slices and staggers the steps; the smoothing takes it out.
  float turn = fract(52.9829189 * fract(dot(vec2(p), vec2(0.06711056, 0.00583715))));
  float stagger = fract(52.9829189 * fract(dot(vec2(p.yx) + 37.0, vec2(0.06711056, 0.00583715))));
  open.y = sunAt(p, here, n, away, size);
  if (away >= occlusion.z) return;
  vec3 v = normalize(-here);
  float steep = smoothstep(STEEP.x, STEEP.y, dot(v, skyward));
  float share = max(steep, smoothstep(SPANNED.x, SPANNED.y, occlusion.x * occlusion.w / away));
  if (share <= 0.0) return;
  float radius = max(occlusion.x, occlusion.y * away * steep);
  // No farther than a quarter of the picture: a wall at arm's length need not search all of it.
  float pixels = min(radius * occlusion.w / away, float(edge.y) * 0.25);
  if (pixels < 1.0) return;
  // The search may end short of the radius: what lies within it then thins out sooner.
  float span = min(radius, pixels * away / occlusion.w);
  float seen = 0.0;
  float whole = 0.0;
  for (int s = 0; s < SLICES; s++) {
    float phi = PI * (float(s) + turn) / float(SLICES);
    vec2 along = vec2(cos(phi), sin(phi));
    vec3 flat3 = vec3(along, 0.0);
    vec3 inSlice = flat3 - dot(flat3, v) * v;
    vec3 axis = normalize(cross(flat3, v));
    vec3 projected = n - axis * dot(n, axis);
    float weight = length(projected);
    float cosine = clamp(dot(projected, v) / max(weight, 1e-5), 0.0, 1.0);
    float tilt = sign(dot(inSlice, projected)) * acos(cosine);
    // The steepest thing on either side, as the sine of its height over the surface's own plane:
    // a sample snapped to a texel lies a little off the slice, but on flat ground never off that.
    float high0 = 0.0;
    float high1 = 0.0;
    for (int j = 0; j < STEPS; j++) {
      float t = (float(j) + stagger) / float(STEPS);
      ivec2 offset = ivec2(round(along * max(t * t * pixels, float(j) + 1.0)));
      ivec2 q0 = clamp(p + offset, ivec2(0), edge);
      ivec2 q1 = clamp(p - offset, ivec2(0), edge);
      vec3 to0 = pointAt(q0 * 2, depthAt(q0 * 2), size) - here;
      vec3 to1 = pointAt(q1 * 2, depthAt(q1 * 2), size) - here;
      float l0 = max(length(to0), 1e-4);
      float l1 = max(length(to1), 1e-4);
      high0 = max(high0, (dot(to0, n) / l0 - SLACK) * clamp((1.0 - l0 / span) * 2.5, 0.0, 1.0));
      high1 = max(high1, (dot(to1, n) / l1 - SLACK) * clamp((1.0 - l1 / span) * 2.5, 0.0, 1.0));
    }
    float h0 = tilt - acos(clamp(high1 / max(weight, 1e-4), 0.0, 1.0));
    float h1 = tilt + acos(clamp(high0 / max(weight, 1e-4), 0.0, 1.0));
    float lean = sin(tilt);
    seen += weight * 0.25 * (2.0 * cosine + 2.0 * (h0 + h1) * lean - cos(2.0 * h0 - tilt) -
      cos(2.0 * h1 - tilt));
    whole += weight * (cosine + tilt * lean);
  }
  // Against what these slices see with nothing in the way: two of them stand for the half sphere
  // only roughly, and open ground must come out open to the last bit.
  open.x = mix(1.0, clamp(seen / max(whole, 1e-4), 0.0, 1.0), share);
}`;

/**
 * Smoothing, along one axis at a time, between texels on one surface: the sky's share over seven
 * texels, the sun's over four, which is what its staggers repeat after.
 */
const SMOOTH = `${HEAD}
${SURFACE_INPUTS}
uniform sampler2D openMap;
uniform ivec2 axis;
uniform float reach;
out vec2 open;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  ivec2 edge = textureSize(awayMap, 0) - 1;
  float away = awayAt(p);
  if (away >= reach) {
    open = vec2(1.0);
    return;
  }
  vec3 here = surfaceAt(p, away);
  vec3 n = facingAt(p);
  vec2 sum = texelFetch(openMap, p, 0).rg;
  vec2 total = vec2(1.0);
  for (int i = -3; i <= 3; i++) {
    if (i == 0) continue;
    ivec2 q = clamp(p + axis * i, ivec2(0), edge);
    // How far off this surface's plane the other texel lies, against what a pixel spans here.
    float off = abs(dot(surfaceAt(q, awayAt(q)) - here, n));
    float apart = abs(float(i));
    vec2 weight = vec2(1.0 - apart * 0.18, clamp(2.5 - apart, 0.0, 1.0)) *
      max(0.0, 1.0 - off / (0.05 + away * 0.004));
    sum += texelFetch(openMap, q, 0).rg * weight;
    total += weight;
  }
  open = sum / total;
}`;

/**
 * The light a pixel spreads round it. The curve is undone for how much there is, but the hue is the
 * one drawn: where a channel is at its brightest already, the light it stood for is anyone's guess,
 * and a warm window's, whose red goes first, comes back green.
 */
const SPREADING = `
uniform float threshold;
// x: the light over the threshold, from half of it up, smoothly; y: its share of all there is.
// Counted up to 4: past that a white of 8 bits says only that it was bright, one step of the frame
// is worth more light than all below it, and a lit screen or a white sign would blaze.
vec2 spreading(vec3 light) {
  float peak = min(max(light.r, max(light.g, light.b)), 4.0);
  float knee = max(threshold * 0.5, 1e-4);
  float soft = clamp(peak - threshold + knee, 0.0, 2.0 * knee);
  float over = max(peak - threshold, soft * soft / (4.0 * knee));
  return vec2(over, over / max(peak, 1e-4));
}`;

/** The light that spreads, at a quarter of the size: nine taps of four texels, in a tent. */
const bright = (curve: string): string => `${HEAD}
${curve}
${SPREADING}
uniform sampler2D frame;
// This level's size in texels.
uniform vec2 size;
out vec3 color;
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 texel = 1.0 / vec2(textureSize(frame, 0));
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 at = vec2(float(i % 3), float(i / 3)) - 1.0;
    vec3 shown = textureLod(frame, uv + at * 2.0 * texel, 0.0).rgb;
    float over = spreading(lightOf(shown)).x;
    vec3 hue = decoded(shown);
    // One tap that outshines its neighbors counts for less, or it would sparkle as it moves.
    float weight = (2.0 - abs(at.x)) * (2.0 - abs(at.y)) / (1.0 + over);
    sum += hue * (over / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * weight;
    total += weight;
  }
  color = sum / total;
}`;

/**
 * The two wider levels, side by side in one texture, each from the first: taps of four texels in a
 * tent, over twice what one texel covers, so that a light crossing from one texel to the next does
 * not flicker.
 */
const SHRINK = `${HEAD}
uniform sampler2D from;
// Where this level lies in its texture: corner and size, texels.
uniform vec4 place;
// Taps on each axis: half as many as the texels of \`from\` under the tent.
uniform int taps;
out vec3 color;
void main() {
  vec2 uv = (gl_FragCoord.xy - place.xy) / place.zw;
  vec2 texel = 1.0 / vec2(textureSize(from, 0));
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int y = 0; y < taps; y++) for (int x = 0; x < taps; x++) {
    vec2 at = vec2(float(x), float(y)) * 2.0 - float(taps - 1);
    vec2 weight = float(taps) - abs(at);
    sum += texture(from, uv + at * texel).rgb * weight.x * weight.y;
    total += weight.x * weight.y;
  }
  color = sum / total;
}`;

/** Bloom's levels in one picture, each enlarged without its texels showing. */
const GLOW = `
uniform sampler2D nearMap;
uniform sampler2D wideMap;
// Where each wider level lies in wideMap: corner and size, texels.
uniform vec4 middle;
uniform vec4 far;
uniform float spread;
// A cubic B-spline, from four taps between texels.
vec3 smoothAt(sampler2D level, vec4 place, vec2 uv) {
  vec2 at = uv * place.zw - 0.5;
  vec2 f = fract(at);
  vec2 base = floor(at) + 0.5;
  vec2 g = 1.0 - f;
  vec2 w0 = g * g * g / 6.0;
  vec2 w1 = (4.0 - 3.0 * f * f * (2.0 - f)) / 6.0;
  vec2 w3 = f * f * f / 6.0;
  vec2 low = w0 + w1;
  vec2 high = 1.0 - low;
  vec2 whole = vec2(textureSize(level, 0));
  vec2 a = (place.xy + clamp(base - 1.0 + w1 / low, vec2(0.5), place.zw - 0.5)) / whole;
  vec2 b = (place.xy + clamp(base + 1.0 + w3 / high, vec2(0.5), place.zw - 0.5)) / whole;
  return (texture(level, a).rgb * low.x + texture(level, vec2(b.x, a.y)).rgb * high.x) * low.y +
    (texture(level, vec2(a.x, b.y)).rgb * low.x + texture(level, b).rgb * high.x) * high.y;
}
vec3 glowAt(vec2 uv) {
  // Each level is two halvings on from the last, and passes on the spread of both.
  float on = spread * spread;
  vec3 wide = mix(smoothAt(wideMap, middle, uv), smoothAt(wideMap, far, uv), on);
  return mix(smoothAt(nearMap, vec4(0.0, 0.0, vec2(textureSize(nearMap, 0))), uv), wide, on);
}`;

const combine = (curve: string): string => `${HEAD}
${curve}
${SPREADING}
${GLOW}
${GRADE}
uniform sampler2D frame;
uniform highp sampler2D depthMap;
uniform highp sampler2D awayMap;
uniform sampler2D openMap;
uniform vec2 planes;
// Occlusion's strength and reach, bloom's strength, and how far sky and sun were looked for.
uniform vec4 amount;
uniform bool grading;
out vec4 color;
// The four half-resolution texels round a pixel, each by how near its distance is to the pixel's.
vec2 openAt(ivec2 p, float away) {
  ivec2 edge = textureSize(awayMap, 0) - 1;
  vec2 at = vec2(p) * 0.5;
  ivec2 base = ivec2(floor(at));
  vec2 f = at - vec2(base);
  vec2 sum = vec2(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    ivec2 corner = ivec2(i & 1, i >> 1);
    ivec2 q = min(base + corner, edge);
    float near = (corner.x == 1 ? f.x : 1.0 - f.x) * (corner.y == 1 ? f.y : 1.0 - f.y) + 1e-3;
    float weight = near / (1e-3 + abs(texelFetch(awayMap, q, 0).r - away) / away);
    sum += texelFetch(openMap, q, 0).rg * weight;
    total += weight;
  }
  vec2 open = sum / total;
  // The sky twice over. The search is short, sky light comes mostly from overhead, which walls and
  // ledges hide first, and what bounces about in a corner is dimmed again: once alone looks timid.
  return vec2(open.x * open.x, open.y);
}
// The highest alpha within two pixels. Beside one that says 1 the frame's alpha is no share of the
// light but how much of a pixel a leaf covers (ambient-share.ts), and half a leaf would read as half
// in the sun: every leaf in a crown would have a dark outline.
float mostAround(ivec2 p, float most) {
  ivec2 last = textureSize(frame, 0) - 1;
  for (int i = 0; i < 8; i++) {
    // Four beside it, then four at the corners, twice as far.
    ivec2 side = ivec2((i & 1) * 2 - 1, (i & 2) - 1);
    ivec2 to = i < 4 ? ((i & 2) == 0 ? ivec2(side.x, 0) : ivec2(0, side.x)) : side * 2;
    most = max(most, texelFetch(frame, clamp(p + to, ivec2(0), last), 0).a);
  }
  return most;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 drawn = texelFetch(frame, p, 0);
  float left = 1.0;
  if (amount.w > 0.0 && drawn.a < 0.998) {
    float away = planes.x / max(texelFetch(depthMap, p, 0).r + planes.y, 1e-12);
    if (away < amount.w) {
      float fade = 1.0 - smoothstep(amount.y * 0.67, amount.y, away);
      vec2 open = openAt(p, away);
      // The alpha is 1 less the sky's share: what is left is the sun's, some 0.6 to 0.85 of a lit
      // surface. Nearer to 1 it is a lamp's own light, or a glint, and stays.
      float direct = open.y < 0.998
        ? drawn.a * (1.0 - smoothstep(0.92, 0.985, mostAround(p, drawn.a)))
        : 0.0;
      left = 1.0 - (1.0 - open.x) * amount.x * fade * (1.0 - drawn.a) - (1.0 - open.y) * direct;
    }
  }
  vec3 light = lightOf(drawn.rgb);
  vec3 glow = vec3(0.0);
  float kept = 1.0;
  if (amount.z > 0.0) {
    glow = glowAt(gl_FragCoord.xy / vec2(textureSize(frame, 0))) * amount.z;
    // What spreads has left where it was: the middle of a bright wall, which gets as much from
    // round it, stays as it is, and only what is beside it brightens.
    kept -= spreading(light).y * amount.z;
  }
  bool touched = left <= 0.998 || kept <= 0.998 || max(glow.r, max(glow.g, glow.b)) >= 0.0005;
  // Untouched: as drawn, to the bit.
  if (!touched && !grading) {
    color = vec4(drawn.rgb, 1.0);
    return;
  }
  vec3 shown = touched ? shownFrom(light * left * kept + glow) : drawn.rgb;
  // Deep shade keeps its hue: a step or two of blue there would turn a lawn navy.
  if (grading)
    shown = mix(shown, graded(shown), smoothstep(0.02, 0.3, dot(shown, vec3(0.2126, 0.7152, 0.0722))));
  // Half a step of noise, so a slow gradient does not turn into bands.
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  color = vec4(shown + noise / 255.0, 1.0);
}`;

/** A program and the places of its uniforms, looked up once each. */
class Pass {
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(
    private readonly gl: WebGL2RenderingContext,
    readonly program: WebGLProgram,
  ) {}

  at(name: string): WebGLUniformLocation | null {
    let place = this.places.get(name);
    if (place === undefined) {
      place = this.gl.getUniformLocation(this.program, name);
      this.places.set(name, place);
    }
    return place;
  }
}

interface Layer {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

/** A part of a texture: corner and size, texels. */
type Place = readonly [number, number, number, number];

type PassName = 'occlusion' | 'smooth' | 'bright' | 'shrink' | 'combine';

const viewport = new THREE.Vector4();
const sun = new THREE.Vector3();

/** The passes' GL objects, built on first use. One per renderer; `dispose` gives them back. */
export class FrameEffects {
  private readonly passes = new Map<PassName, Pass>();
  private vertexArray: WebGLVertexArrayObject | null = null;
  private textures: WebGLTexture[] = [];
  private framebuffers: WebGLFramebuffer[] = [];
  private width = 0;
  private height = 0;
  /** The curve `bright` and `combine` are built to undo. */
  private curve: THREE.ToneMapping | undefined;
  /** The frame's color and depth at one sample a pixel. */
  private frame: {
    color: WebGLTexture;
    depth: WebGLTexture;
    framebuffer: WebGLFramebuffer;
  } | null = null;
  private surfaces: { away: WebGLTexture; facing: WebGLTexture; layer: Layer } | null = null;
  private open: [Layer, Layer] | null = null;
  /** Bloom's first level, and the two wider ones in one texture: where each lies in it. */
  private near: Layer | null = null;
  private wide: { layer: Layer; middle: Place; far: Place } | null = null;
  /** Whether the frame's color has smaller levels, for reflections. */
  private levels = false;
  private failed = false;
  private readonly onRestored = (): void => this.forget();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    renderer.domElement.addEventListener?.('webglcontextrestored', this.onRestored);
  }

  /** False once a pass or a texture would not build: the renderer then draws without effects. */
  get available(): boolean {
    return !this.failed;
  }

  /** The last frame run with `keep`, as drawn before the effects; undefined without one. */
  get seen(): SeenFrame | undefined {
    if (!this.levels || this.frame === null || this.surfaces === null) return undefined;
    const { width, height } = this;
    return { color: this.frame.color, away: this.surfaces.away, width, height };
  }

  /** Whether `renderer` draws its frames through a curve the effects can undo. */
  static knowsCurve(renderer: THREE.WebGLRenderer): boolean {
    return (
      renderer.outputColorSpace === THREE.SRGBColorSpace &&
      displayCurve(renderer.toneMapping) !== undefined
    );
  }

  /**
   * Run the effects over the frame in `source`. With `toCanvas` the result goes to the canvas,
   * which is three's render target after; otherwise back into the source, whose depth stays as the
   * world left it. False, with the frame untouched, where they cannot run.
   */
  run(
    source: FrameSource,
    settings: FrameEffectSettings,
    camera: THREE.Camera,
    toCanvas: boolean,
  ): boolean {
    if (this.failed || !FrameEffects.knowsCurve(this.renderer)) return false;
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl.isContextLost()) return false;
    const perspective = (camera as THREE.PerspectiveCamera).isPerspectiveCamera === true;
    const occlusion = perspective ? settings.occlusion : undefined;
    const contact = perspective ? settings.contact : undefined;
    const { bloom, grade } = settings;
    // How far away either is looked for: the surfaces are worked out for both together.
    const reach = Math.max(occlusion?.reach ?? 0, contact?.reach ?? 0);
    const keep = perspective && settings.keep === true;
    const surfaced = occlusion !== undefined || contact !== undefined || keep;
    if (!this.build(gl, surfaced, bloom !== undefined)) return this.fail();
    if (this.width !== source.width || this.height !== source.height || this.levels !== keep)
      this.release(gl);
    this.levels = keep;
    this.width = source.width;
    this.height = source.height;
    if (!this.allocate(gl, surfaced, bloom !== undefined)) return this.fail();
    const frame = this.frame as NonNullable<typeof this.frame>;
    const state = renderer.state;
    const { width, height } = source;

    // Color and depth at one sample a pixel; a multisampled source resolves on the way.
    state.setScissorTest(false);
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, source.framebuffer);
    state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame.framebuffer);
    const buffers = gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT;
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, buffers, gl.NEAREST);
    // Nothing more is drawn into them: a tiling GPU need not write the samples back.
    if (toCanvas)
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);

    state.buffers.depth.setTest(false);
    state.buffers.depth.setMask(false);
    state.buffers.stencil.setTest(false);
    state.buffers.color.setMask(true);
    state.setBlending(THREE.NoBlending);
    state.setCullFace(THREE.CullFaceNone);
    state.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(this.vertexArray);
    if (keep) {
      state.bindTexture(gl.TEXTURE_2D, frame.color);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    // Stored depth to distance: with P the projection, depth = (P22 z + P32) / -z.
    const p = camera.projectionMatrix.elements;
    const planes: [number, number] = [p[14] as number, p[10] as number];
    const lens = [
      1 / (p[0] as number),
      1 / (p[5] as number),
      p[8] as number,
      p[9] as number,
    ] as const;
    if (surfaced) {
      const surfaces = this.surfaces as NonNullable<typeof this.surfaces>;
      const [open, other] = this.open as [Layer, Layer];
      const first = this.use('occlusion', surfaces.layer);
      gl.uniform2f(first.at('planes'), ...planes);
      gl.uniform4f(first.at('lens'), ...lens);
      gl.uniform4f(
        first.at('occlusion'),
        occlusion?.radius ?? 0,
        occlusion?.growth ?? 0,
        occlusion?.reach ?? 0,
        ((p[5] as number) * height) / 4,
      );
      const up = camera.matrixWorldInverse.elements;
      gl.uniform3f(first.at('skyward'), up[4] as number, up[5] as number, up[6] as number);
      const toSun =
        contact && sun.copy(contact.toSun).transformDirection(camera.matrixWorldInverse);
      gl.uniform4f(
        first.at('sun'),
        toSun?.x ?? 0,
        toSun?.y ?? 0,
        toSun?.z ?? 1,
        contact?.strength ?? 0,
      );
      gl.uniform4f(
        first.at('contact'),
        contact?.length ?? 0,
        contact?.growth ?? 0,
        Math.max(contact?.length ?? 0, CONTACT_MOST),
        contact?.reach ?? 1,
      );
      this.read(first, 'depthMap', 0, frame.depth);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (const [axis, from, to] of reach > 0
        ? ([
            [0, open, other],
            [1, other, open],
          ] as const)
        : []) {
        const smooth = this.use('smooth', to);
        gl.uniform4f(smooth.at('lens'), ...lens);
        gl.uniform2f(smooth.at('frameSize'), width, height);
        this.read(smooth, 'awayMap', 0, surfaces.away);
        this.read(smooth, 'facingMap', 1, surfaces.facing);
        gl.uniform2i(smooth.at('axis'), 1 - axis, axis);
        gl.uniform1f(smooth.at('reach'), reach);
        this.read(smooth, 'openMap', 2, from.texture);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    if (bloom !== undefined) {
      const near = this.near as Layer;
      const { layer, middle, far } = this.wide as NonNullable<typeof this.wide>;
      const first = this.use('bright', near);
      gl.uniform2f(first.at('size'), near.width, near.height);
      gl.uniform1f(first.at('threshold'), bloom.threshold);
      gl.uniform1f(first.at('toneMappingExposure'), renderer.toneMappingExposure);
      this.read(first, 'frame', 0, frame.color);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const shrink = this.use('shrink', layer);
      this.read(shrink, 'from', 0, near.texture);
      for (const [place, taps] of [
        [middle, 4],
        [far, 16],
      ] as const) {
        state.viewport(viewport.set(...place));
        gl.uniform4f(shrink.at('place'), ...place);
        gl.uniform1i(shrink.at('taps'), taps);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    const last = this.passes.get('combine') as Pass;
    if (toCanvas) renderer.setRenderTarget(null);
    else {
      state.bindFramebuffer(gl.FRAMEBUFFER, source.framebuffer);
      state.viewport(viewport.set(0, 0, width, height));
    }
    state.setScissorTest(false);
    state.useProgram(last.program);
    gl.uniform2f(last.at('planes'), ...planes);
    gl.uniform4f(
      last.at('amount'),
      occlusion?.strength ?? 0,
      occlusion?.reach ?? 1,
      bloom?.strength ?? 0,
      reach,
    );
    gl.uniform1i(last.at('grading'), grade === undefined ? 0 : 1);
    if (grade !== undefined)
      gl.uniform4f(
        last.at('grade'),
        grade.saturation,
        grade.vibrance,
        grade.contrast,
        grade.splitTone,
      );
    gl.uniform1f(last.at('threshold'), bloom?.threshold ?? 0);
    gl.uniform1f(last.at('toneMappingExposure'), renderer.toneMappingExposure);
    // Every sampler has a texture to read, used or not.
    this.read(last, 'frame', 0, frame.color);
    this.read(last, 'depthMap', 1, frame.depth);
    this.read(last, 'awayMap', 2, this.surfaces?.away ?? frame.color);
    this.read(last, 'openMap', 3, this.open?.[0].texture ?? frame.color);
    this.read(last, 'nearMap', 4, this.near?.texture ?? frame.color);
    this.read(last, 'wideMap', 5, this.wide?.layer.texture ?? frame.color);
    if (bloom !== undefined && this.wide !== null) {
      gl.uniform1f(last.at('spread'), bloom.spread);
      gl.uniform4f(last.at('middle'), ...this.wide.middle);
      gl.uniform4f(last.at('far'), ...this.wide.far);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    // Three tracks the active unit: leave unit 0 active, as three expects after binding.
    state.activeTexture(gl.TEXTURE0);
    return true;
  }

  dispose(): void {
    this.renderer.domElement.removeEventListener?.('webglcontextrestored', this.onRestored);
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      this.release(gl);
      for (const pass of this.passes.values()) gl.deleteProgram(pass.program);
      if (this.vertexArray !== null) gl.deleteVertexArray(this.vertexArray);
    } catch {
      // A lost context: nothing to release.
    }
    this.forget();
  }

  private fail(): false {
    this.release(this.renderer.getContext() as WebGL2RenderingContext);
    this.failed = true;
    return false;
  }

  /** Make a pass current, drawing into `layer`. */
  private use(name: PassName, layer: Layer): Pass {
    const pass = this.passes.get(name) as Pass;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const state = this.renderer.state;
    state.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    state.viewport(viewport.set(0, 0, layer.width, layer.height));
    state.useProgram(pass.program);
    return pass;
  }

  private read(pass: Pass, name: string, unit: number, texture: WebGLTexture): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.renderer.state.bindTexture(gl.TEXTURE_2D, texture, gl.TEXTURE0 + unit);
    gl.uniform1i(pass.at(name), unit);
  }

  /** The programs asked for, built where missing. False where one does not build. */
  private build(gl: WebGL2RenderingContext, surfaced: boolean, bloom: boolean): boolean {
    // Surfaces and bloom are drawn into float textures.
    if (gl.getExtension('EXT_color_buffer_float') === null) return false;
    this.vertexArray ??= gl.createVertexArray();
    if (this.vertexArray === null) return false;
    const toneMapping = this.renderer.toneMapping;
    if (toneMapping !== this.curve) {
      for (const name of ['bright', 'combine'] as const) {
        const pass = this.passes.get(name);
        if (pass !== undefined) gl.deleteProgram(pass.program);
        this.passes.delete(name);
      }
      this.curve = toneMapping;
    }
    const curve = displayCurve(toneMapping) as string;
    const wanted: [PassName, () => string][] = [['combine', () => combine(curve)]];
    if (surfaced) wanted.push(['occlusion', () => OCCLUSION], ['smooth', () => SMOOTH]);
    if (bloom) wanted.push(['bright', () => bright(curve)], ['shrink', () => SHRINK]);
    for (const [name, source] of wanted) {
      if (this.passes.has(name)) continue;
      const program = screenProgram(gl, source());
      if (program === undefined) return false;
      this.passes.set(name, new Pass(gl, program));
    }
    return true;
  }

  /** The textures asked for, at the frame's size. False where the context refuses one. */
  private allocate(gl: WebGL2RenderingContext, surfaced: boolean, bloom: boolean): boolean {
    const { width, height } = this;
    const halfWidth = Math.max(1, width >> 1);
    const halfHeight = Math.max(1, height >> 1);
    if (this.frame === null) {
      // The target's own formats: a blit resolves samples only between identical ones.
      const levels = this.levels ? 1 + Math.floor(Math.log2(Math.max(width, height))) : 1;
      const color = this.texture(gl, gl.RGBA8, width, height, gl.LINEAR, levels);
      const depth = this.texture(gl, gl.DEPTH_COMPONENT32F, width, height, gl.NEAREST);
      if (color === null || depth === null) return false;
      const framebuffer = this.framebuffer(gl, [color], depth);
      if (framebuffer === null) return false;
      this.frame = { color, depth, framebuffer };
    }
    if (surfaced && this.surfaces === null) {
      const away = this.texture(gl, gl.R32F, halfWidth, halfHeight, gl.NEAREST);
      const facing = this.texture(gl, gl.RGB10_A2, halfWidth, halfHeight, gl.NEAREST);
      if (away === null || facing === null) return false;
      const open = [0, 1].map(() => this.layer(gl, gl.RG8, halfWidth, halfHeight, gl.NEAREST));
      if (open.includes(null)) return false;
      const framebuffer = this.framebuffer(gl, [away, facing, (open[0] as Layer).texture]);
      if (framebuffer === null) return false;
      this.surfaces = {
        away,
        facing,
        layer: { texture: away, framebuffer, width: halfWidth, height: halfHeight },
      };
      this.open = open as [Layer, Layer];
    }
    if (bloom && this.wide === null) {
      // However small the canvas, a texel of each: a pane folded away is a pixel or two high.
      const [w, h, middleWidth, middleHeight, farWidth, farHeight] = [4, 16, 64].flatMap((by) => [
        Math.max(1, Math.floor(width / by)),
        Math.max(1, Math.floor(height / by)),
      ]) as [number, number, number, number, number, number];
      const format = gl.R11F_G11F_B10F;
      this.near = this.layer(gl, format, w, h, gl.LINEAR);
      const layer = this.layer(gl, format, middleWidth, middleHeight + farHeight, gl.LINEAR);
      if (this.near === null || layer === null) return false;
      this.wide = {
        layer,
        middle: [0, 0, middleWidth, middleHeight],
        far: [0, middleHeight, farWidth, farHeight],
      };
    }
    return true;
  }

  private texture(
    gl: WebGL2RenderingContext,
    format: number,
    width: number,
    height: number,
    filter: number,
    levels = 1,
  ): WebGLTexture | null {
    const texture = gl.createTexture();
    if (texture === null) return null;
    this.textures.push(texture);
    screenTexture(this.renderer, texture, format, width, height, filter, levels);
    this.renderer.state.unbindTexture();
    return texture;
  }

  private framebuffer(
    gl: WebGL2RenderingContext,
    colors: readonly WebGLTexture[],
    depth?: WebGLTexture,
  ): WebGLFramebuffer | null {
    const framebuffer = gl.createFramebuffer();
    if (framebuffer === null) return null;
    this.framebuffers.push(framebuffer);
    const state = this.renderer.state;
    state.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    colors.forEach((texture, i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
    });
    if (depth !== undefined)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    if (colors.length > 1) gl.drawBuffers(colors.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    // Back to whatever three is drawing into, as three has it.
    this.renderer.setRenderTarget(this.renderer.getRenderTarget());
    return complete ? framebuffer : null;
  }

  private layer(
    gl: WebGL2RenderingContext,
    format: number,
    width: number,
    height: number,
    filter: number,
  ): Layer | null {
    const texture = this.texture(gl, format, width, height, filter);
    if (texture === null) return null;
    const framebuffer = this.framebuffer(gl, [texture]);
    return framebuffer === null ? null : { texture, framebuffer, width, height };
  }

  /** Give back every texture: at a new size, or for good. */
  private release(gl: WebGL2RenderingContext): void {
    try {
      for (const framebuffer of this.framebuffers) gl.deleteFramebuffer(framebuffer);
      for (const texture of this.textures) gl.deleteTexture(texture);
    } catch {
      // A lost context: nothing to release.
    }
    this.forgetTextures();
  }

  private forgetTextures(): void {
    this.framebuffers = [];
    this.textures = [];
    this.frame = null;
    this.surfaces = null;
    this.open = null;
    this.near = null;
    this.wide = null;
    this.width = 0;
    this.height = 0;
  }

  /** Forget every GL object without deleting it: the context they belonged to was lost. */
  private forget(): void {
    this.passes.clear();
    this.vertexArray = null;
    this.curve = undefined;
    this.failed = false;
    this.forgetTextures();
  }
}
