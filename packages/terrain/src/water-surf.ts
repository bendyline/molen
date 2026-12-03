/**
 * Shallows, foam and surf along shores, drawn from the water's shore attribute (see
 * water-shore.ts): lighter water near the waterline, foam at the water's edge that swells as each
 * wave runs in, and on exposed shores lines of breaking surf that roll in parallel to the shore.
 * Crests follow lines of equal distance to the waterline, so they bend with every bay and point.
 */
import type * as THREE from 'three';
import type { Node } from 'three/webgpu';
import { WATER_SHORE_ATTRIBUTE, WATER_SHORE_DETAIL, WATER_SHORE_RANGE } from './water-shore';

/** Seconds between breaking waves. */
export const WATER_SURF_PERIOD = 7.5;
/** Metres between crests in the surf zone. */
export const WATER_SURF_SPACING = 13;
/** World frequencies (per metre) of the foam's two noises: broad patches and fine grain. */
const FOAM_PATCH = 0.0025;
const FOAM_GRAIN = 0.085;
/** How fast each noise drifts, in texture repeats a second: patches X, Z, then grain X, Z. */
const FOAM_DRIFT = [0.0003, 0.00016, -0.012, 0.009] as const;
/** Linear foam color: off-white, a little cool. */
const FOAM_COLOR = [0.8, 0.84, 0.86] as const;
/** Shallow water: the water's own color, lighter and greener over sand, at most this strong. */
const SHALLOW_TINT = [1.18, 1.38, 1.28] as const;
const SHALLOW_LIFT = [0.015, 0.04, 0.035] as const;
/** Crest height of the swell surf raises near a beach, metres. */
const SURF_HEIGHT = 0.3;
/**
 * A breaking crest's foam: its steep front (the fraction of a crest spacing it rises over), how
 * fast the foam trailing behind it thins, its mean where crests are finer than a pixel, and the
 * patch noise over which crests break (between low and high), so a crest breaks in sections.
 */
const CREST = {
  front: 0.93,
  trail: 14,
  mean: 0.1,
  breakLow: 0.42,
  breakHigh: 0.74,
  /** How far, in crest spacings, the patch noise bends crests: a little, so they stay parallel. */
  bend: 0.45,
} as const;

const fract = (value: number): number => value - Math.floor(value);
const literal = (value: number): string => value.toFixed(6);
const vec3Literal = (v: readonly number[]): string => `vec3(${v.map(literal).join(', ')})`;

/** The surf uniforms, as plain uniforms (GLSL) or uniform nodes (TSL). */
export interface WaterSurfState {
  /** Fraction of the current wave period: crests depend only on it, so it wraps seamlessly. */
  time: THREE.IUniform<number>;
  /** Foam noise offsets from the world origin and drift, wrapped: patches xy, grain zw. */
  foam: THREE.IUniform<THREE.Vector4>;
}

/** Fold time and the floating origin, in double precision, into the surf uniforms. */
export function updateWaterSurf(
  state: WaterSurfState,
  seconds: number,
  origin: readonly [number, number],
): void {
  state.time.value = fract(seconds / WATER_SURF_PERIOD);
  state.foam.value.set(
    fract(origin[0] * FOAM_PATCH + FOAM_DRIFT[0] * seconds),
    fract(origin[1] * FOAM_PATCH + FOAM_DRIFT[1] * seconds),
    fract(origin[0] * FOAM_GRAIN + FOAM_DRIFT[2] * seconds),
    fract(origin[1] * FOAM_GRAIN + FOAM_DRIFT[3] * seconds),
  );
}

export const WATER_SURF_VERTEX_GLSL: string = /* glsl */ `
  attribute vec4 ${WATER_SHORE_ATTRIBUTE};
  varying vec4 vTerrainWaterShore;
`;

/**
 * Needs WATER_RIPPLES_GLSL (its texture) first. `terrainWaterSurf` returns foam cover, the
 * shallows' strength, and the surf's slope (world X/Z) to add to the water's.
 */
export const WATER_SURF_GLSL: string = /* glsl */ `
  uniform float terrainWaterSurfTime;
  uniform vec4 terrainWaterFoamOffset;
  varying vec4 vTerrainWaterShore;
  vec4 terrainWaterSurf(vec2 position, float distanceFade) {
    float d = (1.0 - vTerrainWaterShore.x) * ${literal(WATER_SHORE_RANGE)};
    float surf = vTerrainWaterShore.y;
    vec2 away = vTerrainWaterShore.zw;
    float awayLength = length(away);
    away = awayLength > 0.001 ? away / awayLength : vec2(0.0);
    float patches = texture2D(terrainWaterRipples,
      position * ${literal(FOAM_PATCH)} + terrainWaterFoamOffset.xy).b;
    float grain = texture2D(terrainWaterRipples,
      position * ${literal(FOAM_GRAIN)} + terrainWaterFoamOffset.zw).b;
    // Crests where the phase is whole, moving shoreward as time runs; patches bend them.
    float phase = d / ${literal(WATER_SURF_SPACING)} + terrainWaterSurfTime + (patches - 0.5) * ${literal(CREST.bend * 2)};
    float f = fract(phase);
    // A steep front just shoreward of each crest, foam trailing out behind it.
    float lines = max(smoothstep(${literal(CREST.front)}, 1.0, f), exp(-f * ${literal(CREST.trail)}));
    // Crests closer than about two pixels: their mean, not a shimmer.
    float resolved = 1.0 - smoothstep(0.25, 0.6, fwidth(phase));
    lines = mix(${literal(CREST.mean)}, lines, resolved);
    float zone = mix(9.0, ${literal(WATER_SHORE_DETAIL - 4)}, surf);
    float envelope = (1.0 - smoothstep(zone * 0.4, zone, d)) * smoothstep(0.5, 3.0, d);
    float breaking = smoothstep(${literal(CREST.breakLow)}, ${literal(CREST.breakHigh)},
      patches + surf * 0.12);
    float waves = lines * envelope * breaking * (0.3 + 0.7 * surf);
    // The water's edge, its foam swelling as each crest arrives there.
    float wash = exp(-fract(terrainWaterSurfTime + (patches - 0.5) * ${literal(CREST.bend * 2)}) * 2.5);
    float edge = 1.0 - smoothstep(0.0, max(0.7 + surf * (1.0 + 3.0 * wash), fwidth(d) * 1.5), d);
    float foam = clamp(max(waves, edge) * mix(0.6, 1.15, grain), 0.0, 1.0);
    // Sheltered shores' foam fades with distance like the ripples; open beaches keep their surf.
    foam *= mix(distanceFade, 1.0, surf * surf);
    float shallow = (1.0 - smoothstep(0.0, mix(16.0, ${literal(WATER_SHORE_DETAIL)}, surf), d)) *
      (0.25 + 0.45 * surf);
    vec2 slope = away * (-${literal(SURF_HEIGHT * ((2 * Math.PI) / WATER_SURF_SPACING))} *
      sin(phase * 6.2831853) * envelope * surf * resolved);
    return vec4(foam, shallow, slope);
  }
  vec3 terrainWaterShoreColor(vec3 color, vec4 surf) {
    color = mix(color, color * ${vec3Literal(SHALLOW_TINT)} + ${vec3Literal(SHALLOW_LIFT)}, surf.y);
    return mix(color, ${vec3Literal(FOAM_COLOR)}, surf.x);
  }
`;

type Tsl = typeof import('three/tsl');
type F = Node<'float'>;
type V2 = Node<'vec2'>;
type V3 = Node<'vec3'>;

/** The TSL of WATER_SURF_GLSL: foam, shallows and slope, plus the shore color function. */
export function waterSurfNodes(
  tsl: Tsl,
  state: WaterSurfState,
  ripples: THREE.Texture,
  position: V2,
  distanceFade: F,
): { foam: F; shallow: F; slope: V2; color: (color: V3) => V3 } {
  const { attribute, exp, fract, fwidth, max, mix, smoothstep, texture, vec2, vec3, select } = tsl;
  const time = state.time as unknown as F;
  const offset = state.foam as unknown as Node<'vec4'>;
  const shore = attribute(WATER_SHORE_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const d = shore.x.oneMinus().mul(WATER_SHORE_RANGE).toVar() as unknown as F;
  const surf = shore.y.toVar() as unknown as F;
  const awayLength = shore.zw.length();
  const away = select(
    awayLength.greaterThan(0.001),
    shore.zw.div(awayLength),
    vec2(0, 0),
  ) as unknown as V2;
  const patches = (
    texture(
      ripples,
      position.mul(FOAM_PATCH).add(offset.xy) as unknown as V2,
    ) as unknown as Node<'vec4'>
  ).b.toVar() as unknown as F;
  const grain = (
    texture(
      ripples,
      position.mul(FOAM_GRAIN).add(offset.zw) as unknown as V2,
    ) as unknown as Node<'vec4'>
  ).b as unknown as F;
  const bend = patches.sub(0.5).mul(CREST.bend * 2);
  const phase = d.div(WATER_SURF_SPACING).add(time).add(bend).toVar() as unknown as F;
  const f = fract(phase) as unknown as F;
  const resolved = smoothstep(0.25, 0.6, fwidth(phase)).oneMinus().toVar() as unknown as F;
  const lines = mix(
    CREST.mean,
    max(smoothstep(CREST.front, 1, f), exp(f.mul(-CREST.trail))),
    resolved,
  ) as unknown as F;
  const zone = mix(9, WATER_SHORE_DETAIL - 4, surf) as unknown as F;
  const envelope = smoothstep(zone.mul(0.4), zone, d)
    .oneMinus()
    .mul(smoothstep(0.5, 3, d))
    .toVar() as unknown as F;
  const breaking = smoothstep(CREST.breakLow, CREST.breakHigh, patches.add(surf.mul(0.12)));
  const waves = lines.mul(envelope).mul(breaking).mul(surf.mul(0.7).add(0.3));
  const wash = exp(fract(time.add(bend)).mul(-2.5));
  const edge = smoothstep(
    0,
    max(surf.mul(wash.mul(3).add(1)).add(0.7), fwidth(d).mul(1.5)),
    d,
  ).oneMinus() as unknown as F;
  const foam = max(waves, edge)
    .mul(mix(0.6, 1.15, grain))
    .clamp(0, 1)
    .mul(mix(distanceFade, 1, surf.mul(surf)))
    .toVar() as unknown as F;
  const shallow = smoothstep(0, mix(16, WATER_SHORE_DETAIL, surf), d)
    .oneMinus()
    .mul(surf.mul(0.45).add(0.25))
    .toVar() as unknown as F;
  const slope = away
    .mul(
      phase
        .mul(2 * Math.PI)
        .sin()
        .mul(-SURF_HEIGHT * ((2 * Math.PI) / WATER_SURF_SPACING))
        .mul(envelope)
        .mul(surf)
        .mul(resolved),
    )
    .toVar() as unknown as V2;
  const color = (base: V3): V3 => {
    const shallowColor = base.mul(vec3(...SHALLOW_TINT)).add(vec3(...SHALLOW_LIFT));
    return mix(mix(base, shallowColor, shallow), vec3(...FOAM_COLOR), foam) as unknown as V3;
  };
  return { foam, shallow, slope, color };
}
