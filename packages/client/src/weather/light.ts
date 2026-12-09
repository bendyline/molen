// The light a sky's clouds let through to the ground, as gains on a clear sky's light rig.
//
// Each layer is a share of the sky (`coverage`) of cloud with a vertical optical depth. The direct
// beam crosses the cloud along the sun's slant path (Beer's law; ice clouds forward-scatter so
// strongly that much of what they scatter stays in the beam's aureole and is counted with it).
// Everything that reaches the ground, beam and diffuse together, follows a two-stream estimate of
// a cloud's transmission. The ground is then held near its clear-sky brightness as the beam goes,
// the way an eye or a camera adapts: an overcast noon is soft and shadowless, not dim.

import type {
  CloudType,
  HighCloudType,
  MiddleCloudType,
  ResolvedWeather,
} from '@bendyline/molen-schema';

/** One layer of cloud as the light budget sees it. */
export interface CloudLightLayer {
  /** Share of the sky the layer covers, 0–1. */
  coverage: number;
  /** Vertical optical depth of the cloud where it stands (not averaged with the gaps). */
  opticalDepth: number;
  /** Ice cloud (cirrus and its kin): more of the beam survives, and more of the light goes on. */
  ice?: boolean;
  /** The renderer draws this layer's shadow on the ground itself (spatial cloud shadows). */
  shadowed?: boolean;
}

/** How a sky's clouds pass the light, for one sun elevation. */
export interface CloudLight {
  /** Share of the direct beam that reaches the ground, averaged over the sky, 0–1. */
  beam: number;
  /** The beam through the layers whose shadows are not drawn on the ground, 0–1. */
  unshadowedBeam: number;
  /** Share of all light, beam and diffuse, that reaches level ground, 0–1. */
  total: number;
  /** Share of the sky dome hidden by cloud, weighted by how opaque it is, 0–1. */
  cover: number;
}

/** Gains on a clear sky's rig, after the exposure hold. */
export interface CloudLightGains {
  /** Multiplier for the sun (and moon) light. */
  direct: number;
  /** Multiplier for the sky's diffuse fill. */
  diffuse: number;
}

/** A clear sky: nothing taken. */
export const CLEAR_CLOUD_LIGHT: Readonly<CloudLight> = Object.freeze({
  beam: 1,
  unshadowedBeam: 1,
  total: 1,
  cover: 0,
});

/**
 * Optical depth per meter of layer at `density` 1, by genus: a fair-weather cumulus about 5 deep,
 * a stratocumulus deck 15-30, nimbostratus and storm towers 30-150, altostratus 5-10, cirrus
 * under 1 (ISCCP classes: thin under 3.6, thick over 23).
 */
export const CLOUD_OPTICAL_DEPTH_PER_METER: Readonly<
  Record<CloudType | MiddleCloudType | HighCloudType, number>
> = Object.freeze({
  cumulus: 0.02,
  stratocumulus: 0.04,
  stratus: 0.03,
  nimbostratus: 0.012,
  cumulonimbus: 0.012,
  altocumulus: 0.02,
  altostratus: 0.008,
  cirrus: 0.0008,
  cirrocumulus: 0.003,
  cirrostratus: 0.001,
});

/** Genera of ice crystals rather than droplets. */
const ICE = new Set<string>(['cirrus', 'cirrocumulus', 'cirrostratus']);

/** Asymmetry of scattering by water droplets and by ice crystals. */
const WATER_G = 0.85;
const ICE_G = 0.77;
/** Share of an ice cloud's optical depth that takes light out of the beam (delta scaling). */
const ICE_BEAM = 0.4;
/** How strongly exposure adapts back as the beam goes: 1 would hold level ground exactly. */
const EXPOSURE_HOLD = 0.9;
/** The sun's slant path is capped as if it stood this high (sine), near and below the horizon. */
const LOW_SUN = 0.1;
/** Visibility below which the murk itself takes light, and where it is complete, meters. */
const MURK_START = 20_000;
const MURK_FULL = 8_000;
/** Depth of the murk when nothing bounds it, meters (as the visibility veil assumes). */
const MURK_DEPTH = 1_500;
/** Depth of fog with a top, for the light (the light budget does not know the ground), meters. */
const SHALLOW_FOG_DEPTH = 200;

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/**
 * How a set of layers passes the light with the sun at `sinElevation` (the sine of its height
 * above the horizon). Layers combine as independent covers: a gap in one is as likely under a
 * gap in another as under cloud.
 */
export function cloudLight(layers: readonly CloudLightLayer[], sinElevation: number): CloudLight {
  const mu = Math.max(LOW_SUN, sinElevation);
  let beam = 1;
  let unshadowedBeam = 1;
  let total = 1;
  let clear = 1;
  for (const layer of layers) {
    const c = clamp(layer.coverage);
    const tau = Math.max(0, layer.opticalDepth);
    if (c <= 0 || tau <= 0) continue;
    const through = 1 - c * (1 - Math.exp((-(layer.ice ? ICE_BEAM : 1) * tau) / mu));
    beam *= through;
    if (!layer.shadowed) unshadowedBeam *= through;
    const t = 1 / (1 + ((1 - (layer.ice ? ICE_G : WATER_G)) * tau) / 2);
    total *= 1 - c * (1 - t);
    clear *= 1 - c * (1 - Math.exp(-tau));
  }
  // Diffuse light never falls below what the beam alone brings.
  return { beam, unshadowedBeam, total: Math.max(total, beam), cover: 1 - clear };
}

/**
 * How far exposure adapts back toward a clear day under these clouds (1 under a clear sky): the
 * factor the rig's lights, and the clouds' own light seen from under them, are raised by.
 */
export function cloudExposure(light: CloudLight): number {
  return light.total ** (-EXPOSURE_HOLD * (1 - light.beam));
}

/**
 * Gains on a clear rig whose sun puts `sun` on level ground (its intensity times the sine of its
 * elevation) and whose sky fill puts `fill` there. Level ground keeps `total` of its clear-sky
 * light, then exposure adapts back toward clear as the beam fades: sunlit gaps in a broken sky stay
 * close to clear, and an overcast is nearly as bright as a clear day, but evenly lit. With spatial
 * cloud shadows the shadowed layers' share of the beam is drawn on the ground, so the sun keeps it.
 */
export function cloudLightGains(light: CloudLight, sun: number, fill: number): CloudLightGains {
  if (light.cover <= 0 && light.beam >= 1) return { direct: 1, diffuse: 1 };
  const exposure = cloudExposure(light);
  const s = Math.max(0, sun);
  const diffuse =
    fill > 1e-6 ? Math.max(0, (s + fill) * light.total - s * light.beam) / fill : light.total;
  return { direct: light.unshadowedBeam * exposure, diffuse: diffuse * exposure };
}

/**
 * The layers of a resolved weather for the light budget: the main layer, cirrus, and the murk of
 * poor visibility (fog, rain, snow), which takes the beam and greys the sky as a layer would.
 * `shadowed` marks the main layer when the renderer draws its shadow on the ground.
 */
export function weatherLightLayers(weather: ResolvedWeather, shadowed = false): CloudLightLayer[] {
  const layers: CloudLightLayer[] = [];
  const { clouds } = weather;
  if (clouds.coverage > 0 && clouds.density > 0)
    layers.push({
      coverage: clouds.coverage,
      opticalDepth: clouds.density * clouds.thickness * CLOUD_OPTICAL_DEPTH_PER_METER[clouds.type],
      shadowed,
    });
  for (const sheet of [clouds.middle, clouds.high])
    if (sheet && sheet.coverage > 0 && sheet.density > 0)
      layers.push({
        coverage: sheet.coverage,
        opticalDepth: sheet.density * sheet.thickness * CLOUD_OPTICAL_DEPTH_PER_METER[sheet.type],
        ice: ICE.has(sheet.type),
      });
  const murk = smooth(MURK_START, MURK_FULL, weather.visibility);
  // Fog with a top lies shallow: radiation fog is tens to a few hundred meters deep.
  const depth = weather.fogTop === undefined ? MURK_DEPTH : SHALLOW_FOG_DEPTH;
  if (murk > 0) layers.push({ coverage: murk, opticalDepth: (3 * depth) / weather.visibility });
  return layers;
}
