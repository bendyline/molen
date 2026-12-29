/**
 * Shallows, foam and surf along shores, drawn from the water's shore attribute (see
 * water-shore.ts): lighter water near the waterline, foam at the water's edge that swells as each
 * wave runs in, and on the open sea's shores lines of breaking surf that roll in parallel to the
 * shore. Crests follow lines of equal distance to the waterline, so they bend with every bay and
 * point. Lakes and ponds only lap at their edges; still water (canals, rivers, docks and anything
 * narrow, see WATER_CALM_ATTRIBUTE) neither laps nor carries the swell.
 *
 * A reef under the sea (water-reef.ts) is drawn here too, below all of that: paler water over its
 * flat, darker coral heads in it, and a ragged pale rim. It is only color, under the ripples and
 * the sky they reflect, so it shows from above and is lost toward the horizon, as a reef's is.
 */
import type * as THREE from 'three';
import type { Node } from 'three/webgpu';
import { WATER_REEF_ATTRIBUTE } from './water-reef';
import {
  WATER_CALM_ATTRIBUTE,
  WATER_CALM_LINE,
  WATER_SHORE_ATTRIBUTE,
  WATER_SHORE_DETAIL,
  WATER_SHORE_RANGE,
  WATER_SHORE_SURF,
} from './water-shore';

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
// Retain the regional base. Sheltered margins reflect a darker bank, while
// exposed shallows keep their luminous sand. Both occur on one shoreline.
const BANK_TINT = [0.83, 0.96, 0.88] as const;
const BANK_LIFT = [0.007, 0.013, 0.008] as const;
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
/**
 * Waves break only on the open sea's shores: crests and their swell fade in between a lake
 * beach's surf and the sea's (see WATER_SHORE_SURF), so a lake has none.
 */
const BREAKS = [WATER_SHORE_SURF.beach, WATER_SHORE_SURF.sea] as const;
/**
 * Where waves do not break, the water's edge laps: its foam this much as strong, swelling this
 * much as far as the sea's as each wave arrives.
 */
const LAP = { foam: 0.6, wash: 0.35 } as const;
/**
 * The share of the wind ripples' slope still water keeps: a canal is near glassy, its fine
 * ripples showing the facades it mirrors rather than a sea's chop.
 */
export const WATER_STILL_RIPPLES = 0.45;
/**
 * The share of the open water's roughness still water keeps: the sun lies on a pond as a bright
 * patch among reflected sky, where a sea's glare filled a temple tank from bank to bank and drew
 * it as a white slab from the sun's side.
 */
export const WATER_STILL_ROUGHNESS = 0.6;

/**
 * A reef (see water-reef.ts). Two noises, fixed to the world: `bend` (one repeat in 170 m) makes its
 * mapped rim ragged, and `coral` (in 38 m) is its heads. Over its flat the water is lighter and
 * greener by `tint` and `lift`, `flat` of the way; heads darken that by up to `heads`; and along
 * the rim, where the sea shoals onto it, it is paler by `rim` more.
 */
const REEF = {
  bend: 1 / 170,
  coral: 1 / 38,
  ragged: 0.7,
  tint: [1.22, 1.42, 1.26],
  lift: [0.02, 0.05, 0.042],
  flat: 0.6,
  heads: 0.42,
  rim: 0.5,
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
  /** A reef's two noises' offsets from the world origin, wrapped: they stay where they are. */
  reef: THREE.IUniform<THREE.Vector4>;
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
  state.reef.value.set(
    fract(origin[0] * REEF.bend),
    fract(origin[1] * REEF.bend),
    fract(origin[0] * REEF.coral),
    fract(origin[1] * REEF.coral),
  );
}

/**
 * How much higher a waterway's ribbon is drawn for each metre it is from the camera, in metres. Up
 * close it lies a few centimetres over the land cover (WATERWAY_SURFACE_LIFT), which is less than a
 * GPU can tell apart far away: corners snap to a sixteenth of a pixel on some (Apple's), and on a
 * ribbon a pixel wide that shifts its depth by more than the gap, so streams on a hillside a
 * kilometre off were drawn as dashes (December 2026). This stays about a quarter of a pixel at any
 * distance, too little to see as height, and keeps a stream under the road over it to some 400 m.
 */
export const WATERWAY_DISTANCE_LIFT = 0.0002;
/** Between still water's calm (1) and a line's (WATER_CALM_LINE). */
const LINE_CALM = (1 + WATER_CALM_LINE) / 2;

/** Declarations, and the assignments to make after `#include <begin_vertex>`. */
export const WATER_SURF_VERTEX_GLSL: string = /* glsl */ `
  attribute vec4 ${WATER_SHORE_ATTRIBUTE};
  attribute float ${WATER_CALM_ATTRIBUTE};
  attribute float ${WATER_REEF_ATTRIBUTE};
  varying vec4 vTerrainWaterShore;
  varying float vTerrainWaterReef;
  varying float vTerrainWaterCalm;
`;
export const WATER_SURF_VERTEX_MAIN_GLSL: string = /* glsl */ `
  vTerrainWaterShore = ${WATER_SHORE_ATTRIBUTE};
  vTerrainWaterCalm = ${WATER_CALM_ATTRIBUTE};
  vTerrainWaterReef = ${WATER_REEF_ATTRIBUTE};
  if (${WATER_CALM_ATTRIBUTE} > ${literal(LINE_CALM)})
    transformed.y += ${literal(WATERWAY_DISTANCE_LIFT)} * length((modelViewMatrix * vec4(transformed, 1.0)).xyz);
`;

/** The same lift for a node material: its `positionNode`. */
export function waterwayPositionNode(tsl: Tsl): Node<'vec3'> {
  const { attribute, modelViewMatrix, positionLocal, step, vec3, vec4 } = tsl;
  const calm = attribute(WATER_CALM_ATTRIBUTE, 'float') as unknown as Node<'float'>;
  // Not `positionView`: it is computed once, and the vertex's own must be the lifted one.
  const distance = modelViewMatrix.mul(vec4(positionLocal, 1)).xyz.length();
  // No `select`: three would first read the position inside its branch, and all other water, on
  // the other one, was left without a position and not drawn.
  const lift = step(LINE_CALM, calm).mul(distance).mul(WATERWAY_DISTANCE_LIFT);
  return positionLocal.add(vec3(0, lift, 0)) as unknown as Node<'vec3'>;
}

/**
 * Needs WATER_RIPPLES_GLSL (its texture) first. `terrainWaterSurf` returns foam cover, the
 * shallows' strength, and the surf's slope (world X/Z) to add to the water's;
 * `terrainWaterReefColor` the water's color over a reef;
 * `terrainWaterSwell` how much of the swell the water carries (none where it is still), and
 * `terrainWaterRippleShare` how much of the wind ripples' slope.
 */
export const WATER_SURF_GLSL: string = /* glsl */ `
  uniform float terrainWaterSurfTime;
  uniform vec4 terrainWaterFoamOffset;
  uniform vec4 terrainWaterReefOffset;
  varying vec4 vTerrainWaterShore;
  varying float vTerrainWaterCalm;
  varying float vTerrainWaterReef;
  // Below zero is a pond, as still (see WATER_CALM_ATTRIBUTE).
  float terrainWaterStill() {
    return min(abs(vTerrainWaterCalm), 1.0);
  }
  float terrainWaterSwell() {
    return 1.0 - terrainWaterStill();
  }
  float terrainWaterRippleShare() {
    return mix(1.0, ${literal(WATER_STILL_RIPPLES)}, terrainWaterStill());
  }
  float terrainWaterRoughShare() {
    return mix(1.0, ${literal(WATER_STILL_ROUGHNESS)}, terrainWaterStill());
  }
  vec4 terrainWaterSurf(vec2 position, float distanceFade) {
    float d = (1.0 - vTerrainWaterShore.x) * ${literal(WATER_SHORE_RANGE)};
    float surf = vTerrainWaterShore.y;
    float swell = terrainWaterSwell();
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
    // 1 on the open sea's shores, 0 on a lake's: only the sea breaks and rolls its swell in, and
    // not into a channel narrower than the swell.
    float openSea = smoothstep(${literal(BREAKS[0])}, ${literal(BREAKS[1])}, surf) * swell;
    float waves = lines * envelope * breaking * (0.3 + 0.7 * surf) * openSea;
    // The water's edge, its foam swelling as each crest arrives there (a lake's, a little; still
    // water's not at all).
    float wash = exp(-fract(terrainWaterSurfTime + (patches - 0.5) * ${literal(CREST.bend * 2)}) * 2.5) *
      mix(${literal(LAP.wash)}, 1.0, openSea);
    float edge = (1.0 - smoothstep(0.0, max(0.7 + surf * (1.0 + 3.0 * wash), fwidth(d) * 1.5), d)) *
      mix(${literal(LAP.foam)}, 1.0, openSea) * swell;
    // Let the swash break into patches as it drains. The shallows show
    // through the retreating edge. Keep narrow sheltered shores unchanged.
    float retreat = openSea * (1.0 - wash) * resolved;
    edge *= 1.0 - retreat * (1.0 - smoothstep(0.25, 0.72, grain));
    float foam = clamp(max(waves, edge) * mix(0.6, 1.15, grain), 0.0, 1.0);
    // Sheltered shores' foam fades with distance like the ripples; open beaches keep their surf.
    foam *= mix(distanceFade, 1.0, surf * surf);
    float shallow = (1.0 - smoothstep(0.0, mix(16.0, ${literal(WATER_SHORE_DETAIL)}, surf), d)) *
      (0.25 + 0.45 * surf + 0.16 * retreat * (1.0 - smoothstep(1.0, 6.0, d)));
    vec2 slope = away * (-${literal(SURF_HEIGHT * ((2 * Math.PI) / WATER_SURF_SPACING))} *
      sin(phase * 6.2831853) * envelope * surf * resolved * openSea);
    return vec4(foam, shallow, slope);
  }
  vec3 terrainWaterReefColor(vec3 color, vec2 position) {
    if (vTerrainWaterReef <= 0.0) return color;
    float bend = texture2D(terrainWaterRipples,
      position * ${literal(REEF.bend)} + terrainWaterReefOffset.xy).b;
    float coral = texture2D(terrainWaterRipples,
      position * ${literal(REEF.coral)} + terrainWaterReefOffset.zw).b;
    float reef = clamp(vTerrainWaterReef, 0.0, 1.0);
    // Ragged where it comes up, whole well inside, and nothing past the edge's far side.
    float rise = reef * (1.0 - reef) * 4.0;
    reef = smoothstep(0.2, 0.8, reef + (bend + coral * 0.5 - 0.75) * ${literal(REEF.ragged)} * rise);
    float heads = smoothstep(0.5, 0.72, coral * 0.6 + bend * 0.4) * reef;
    float rim = reef * (1.0 - reef) * 4.0;
    vec3 over = color * ${vec3Literal(REEF.tint)} + ${vec3Literal(REEF.lift)};
    float pale = reef * ${literal(REEF.flat)} * (1.0 - ${literal(REEF.heads)} * heads);
    return mix(color, over, pale + rim * ${literal(REEF.rim)} * (1.0 - pale));
  }
  vec3 terrainWaterShoreColor(vec3 color, vec4 surf) {
    vec3 bank = color * ${vec3Literal(BANK_TINT)} + ${vec3Literal(BANK_LIFT)};
    vec3 sand = color * ${vec3Literal(SHALLOW_TINT)} + ${vec3Literal(SHALLOW_LIFT)};
    color = mix(color, mix(bank, sand, vTerrainWaterShore.y), surf.y);
    return mix(color, ${vec3Literal(FOAM_COLOR)}, surf.x);
  }
`;

type Tsl = typeof import('three/tsl');
type F = Node<'float'>;
type V2 = Node<'vec2'>;
type V3 = Node<'vec3'>;

/**
 * The TSL of WATER_SURF_GLSL: foam, shallows and slope, the shares of the swell and of the wind
 * ripples' slope the water carries, how much of it is a pond, plus the shore color function.
 */
export function waterSurfNodes(
  tsl: Tsl,
  state: WaterSurfState,
  ripples: THREE.Texture,
  position: V2,
  distanceFade: F,
): {
  foam: F;
  shallow: F;
  slope: V2;
  swell: F;
  rippleShare: F;
  /** The share of open water's roughness the water keeps (WATER_STILL_ROUGHNESS where still). */
  roughShare: F;
  pond: F;
  color: (color: V3) => V3;
} {
  const { attribute, exp, fract, fwidth, max, mix, smoothstep, texture, vec2, vec3, select } = tsl;
  const time = state.time as unknown as F;
  const offset = state.foam as unknown as Node<'vec4'>;
  const shore = attribute(WATER_SHORE_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const written = attribute(WATER_CALM_ATTRIBUTE, 'float') as unknown as F;
  const pond = written.negate().clamp(0, 1).toVar() as unknown as F;
  const calm = written.abs().min(1).toVar() as unknown as F;
  const swell = calm.oneMinus().toVar() as unknown as F;
  const rippleShare = mix(1, WATER_STILL_RIPPLES, calm).toVar() as unknown as F;
  const roughShare = mix(1, WATER_STILL_ROUGHNESS, calm).toVar() as unknown as F;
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
  const openSea = smoothstep(BREAKS[0], BREAKS[1], surf).mul(swell).toVar() as unknown as F;
  const waves = lines.mul(envelope).mul(breaking).mul(surf.mul(0.7).add(0.3)).mul(openSea);
  const wash = exp(fract(time.add(bend)).mul(-2.5)).mul(mix(LAP.wash, 1, openSea));
  const edge = smoothstep(0, max(surf.mul(wash.mul(3).add(1)).add(0.7), fwidth(d).mul(1.5)), d)
    .oneMinus()
    .mul(mix(LAP.foam, 1, openSea))
    .mul(swell) as unknown as F;
  const retreat = openSea.mul(wash.oneMinus()).mul(resolved).toVar();
  const draining = edge.mul(retreat.mul(smoothstep(0.25, 0.72, grain).oneMinus()).oneMinus());
  const foam = max(waves, draining)
    .mul(mix(0.6, 1.15, grain))
    .clamp(0, 1)
    .mul(mix(distanceFade, 1, surf.mul(surf)))
    .toVar() as unknown as F;
  const shallow = smoothstep(0, mix(16, WATER_SHORE_DETAIL, surf), d)
    .oneMinus()
    .mul(
      surf
        .mul(0.45)
        .add(0.25)
        .add(retreat.mul(0.16).mul(smoothstep(1, 6, d).oneMinus())),
    )
    .toVar() as unknown as F;
  const slope = away
    .mul(
      phase
        .mul(2 * Math.PI)
        .sin()
        .mul(-SURF_HEIGHT * ((2 * Math.PI) / WATER_SURF_SPACING))
        .mul(envelope)
        .mul(surf)
        .mul(resolved)
        .mul(openSea),
    )
    .toVar() as unknown as V2;
  const color = (base: V3): V3 => {
    const shallowColor = base.mul(vec3(...SHALLOW_TINT)).add(vec3(...SHALLOW_LIFT));
    const bank = base.mul(vec3(...BANK_TINT)).add(vec3(...BANK_LIFT));
    return mix(
      mix(base, mix(bank, shallowColor, surf), shallow),
      vec3(...FOAM_COLOR),
      foam,
    ) as unknown as V3;
  };
  return { foam, shallow, slope, swell, rippleShare, roughShare, pond, color };
}

/**
 * The TSL of `terrainWaterReefColor`: the water's color, given its color over the open sea. The
 * attribute is on a tile's water only where a reef is, and a material's program is made for the
 * attributes its geometry has, so the rest reads 0.
 */
export function waterReefNode(
  tsl: Tsl,
  state: WaterSurfState,
  ripples: THREE.Texture,
  position: V2,
): (color: V3) => V3 {
  const { attribute, float, Fn, mix, smoothstep, texture, vec3 } = tsl;
  const offset = state.reef as unknown as Node<'vec4'>;
  const noise = (scale: number, from: V2): F =>
    (texture(ripples, position.mul(scale).add(from) as unknown as V2) as unknown as Node<'vec4'>)
      .b as unknown as F;
  const under = (
    Fn((_: unknown, builder: { hasGeometryAttribute(name: string): boolean }) =>
      builder.hasGeometryAttribute(WATER_REEF_ATTRIBUTE)
        ? attribute(WATER_REEF_ATTRIBUTE, 'float')
        : float(0),
    ) as unknown as () => F
  )()
    .clamp(0, 1)
    .toVar() as unknown as F;
  const bend = noise(REEF.bend, offset.xy as unknown as V2).toVar() as unknown as F;
  const coral = noise(REEF.coral, offset.zw as unknown as V2).toVar() as unknown as F;
  const rise = under.mul(under.oneMinus()).mul(4);
  const ragged = bend.add(coral.mul(0.5)).sub(0.75).mul(REEF.ragged).mul(rise);
  const reef = smoothstep(0.2, 0.8, under.add(ragged)).toVar() as unknown as F;
  const heads = smoothstep(0.5, 0.72, coral.mul(0.6).add(bend.mul(0.4))).mul(reef);
  const rim = reef.mul(reef.oneMinus()).mul(4);
  const pale = reef.mul(REEF.flat).mul(heads.mul(-REEF.heads).add(1)).toVar() as unknown as F;
  const share = pale.add(rim.mul(REEF.rim).mul(pale.oneMinus()));
  return (color) =>
    mix(color, color.mul(vec3(...REEF.tint)).add(vec3(...REEF.lift)), share) as unknown as V3;
}
