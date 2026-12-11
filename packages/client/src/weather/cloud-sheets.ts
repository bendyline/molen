// The middle and high cloud layers: altocumulus and altostratus, cirrus, cirrocumulus and
// cirrostratus, each one shaded sheet at its altitude (CLOUD-V2.md, "Layers and types"). They are
// thin next to the distance they are seen from, so one sheet with the right pattern, opacity and
// light reads as the genus: puffs in rows with sky between, a grey ground-glass veil the sun shows
// through as a blur, fibres combed along the wind, a milky veil ringing the sun with a halo.
//
// WebGL draws them with a shader over one shared pattern (noise.ts sheetPattern): the coverage
// threshold, the genus's channels and its light are uniforms, so changing either rebuilds nothing.
// WebGPU draws a baked plane (the pattern thresholded on the CPU, as v1's cirrus) until the port.

import type { HighCloudType, MiddleCloudType, ResolvedCloudSheet } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { CLOUD_OPTICAL_DEPTH_PER_METER } from './light';
import { CLOUD_SHEET_SIZE, type CloudNoise } from './noise';

type SheetType = MiddleCloudType | HighCloudType;

interface SheetGenus {
  /** Pattern channel weights: fibres, cells, rolls, veil. */
  weights: [number, number, number, number];
  /** Pattern repeats per `scale` (cells are finer for cirrocumulus). */
  frequency: number;
  /** How much the rolls line the cells up, 0–1. */
  rolls: number;
  /** Coverage edge width in pattern units: hard-edged puffs, soft veils. */
  softness: number;
  /** Forward-scattering asymmetry: how much brighter toward the sun. */
  forward: number;
  /** The 22° halo of ice crystals, 0–1. */
  halo: number;
  /** Shading of the elements themselves (grey centres of altocumulus), 0–1. */
  relief: number;
}

const GENERA: Record<SheetType, SheetGenus> = {
  altocumulus: {
    weights: [0, 1, 0, 0],
    frequency: 1,
    rolls: 0.5,
    softness: 0.08,
    forward: 0.5,
    halo: 0,
    relief: 0.6,
  },
  altostratus: {
    weights: [0, 0, 0, 1],
    frequency: 0.5,
    rolls: 0.15,
    softness: 0.35,
    forward: 0.92,
    halo: 0,
    relief: 0.15,
  },
  cirrus: {
    weights: [1, 0, 0, 0],
    frequency: 1,
    rolls: 0,
    softness: 0.2,
    forward: 0.7,
    halo: 0,
    relief: 0,
  },
  cirrocumulus: {
    weights: [0, 1, 0, 0],
    frequency: 4,
    rolls: 0.7,
    softness: 0.08,
    forward: 0.65,
    halo: 0,
    relief: 0,
  },
  cirrostratus: {
    weights: [0.25, 0, 0, 0.75],
    frequency: 0.5,
    rolls: 0,
    softness: 0.45,
    forward: 0.75,
    halo: 1,
    relief: 0,
  },
};

/** Radius of the Earth for the sheets' curvature, meters. */
const EARTH_RADIUS = 6_371_000;
/** The 22° halo's angular radius and width, radians. */
const HALO_RADIUS = 0.384;
const HALO_WIDTH = 0.02;

const VERTEX = /* glsl */ `
varying vec3 vSheetWorld;
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float sheetCurve;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  // The layer follows the Earth's curve, so a high sheet meets the horizon rather than ending
  // above it.
  vec2 away = world.xz - cameraPosition.xz;
  world.y -= dot(away, away) * sheetCurve;
  vSheetWorld = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D sheetPattern;
uniform vec4 sheetUv;
uniform vec4 sheetAxis;
uniform vec4 sheetWeights;
uniform vec4 sheetForm;
uniform vec4 sheetSun;
uniform vec3 sheetSunColor;
uniform vec3 sheetLit;
uniform vec3 sheetShade;
uniform vec4 sheetExtra;
uniform float sheetRelief;
uniform float sheetClosed;
uniform vec4 cloudFog;
uniform vec4 cloudFogColor;
varying vec3 vSheetWorld;
#include <common>
#include <logdepthbuf_pars_fragment>
float sheetPhase(float c, float g) {
  float g2 = g * g;
  return (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * g * c, 1e-4), 1.5);
}
float sheetField(vec2 uv) {
  vec4 w = texture2D(sheetPattern, uv);
  return dot(w, sheetWeights) * mix(1.0, 0.4 + 0.9 * w.b, sheetForm.w);
}
void main() {
  #include <logdepthbuf_fragment>
  vec3 toSheet = vSheetWorld - cameraPosition;
  float distance = length(toSheet);
  vec3 rd = toSheet / distance;
  // Pattern axes along and across the wind.
  vec2 xz = vSheetWorld.xz;
  vec2 uv = vec2(dot(xz, sheetAxis.xy), dot(xz, sheetAxis.zw)) * sheetUv.x + sheetUv.yz;
  float field = sheetField(uv);
  float threshold = sheetForm.x;
  float soft = sheetForm.y;
  float cover = smoothstep(threshold - soft, threshold + soft, field);
  // From high quality: a finer second look breaks the repeat seen from an airliner, and a third
  // toward the sun gives the elements a lit side and a shaded one.
  float relief = 0.0;
  if (sheetExtra.y > 0.5) {
    float fine = sheetField(uv * 3.7 + vec2(0.31, 0.57));
    cover *= mix(0.7, 1.2, fine);
    float toward = sheetField(uv + sheetSun.xz * sheetUv.w);
    relief = clamp((field - toward) * 4.0, -1.0, 1.0);
  }
  float alpha = clamp(cover, 0.0, 1.0) * sheetForm.z * (1.0 - smoothstep(0.55, 1.0, distance / sheetExtra.w));
  if (alpha < 0.003) discard;
  // Thick sheets are grey from below; thin ones take the light through them.
  float c = dot(rd, sheetSun.xyz);
  float forward = sheetPhase(c, sheetSun.w);
  vec3 color = mix(sheetLit, sheetShade, sheetExtra.z * cover);
  // Thick elements (altocumulus) have grey centres under their lit rims.
  float core = smoothstep(threshold + soft, threshold + soft + 0.3, field);
  color *= 1.0 - 0.5 * core * sheetRelief;
  color *= 1.0 + relief * 0.25 * sheetRelief;
  // Through a thick sheet only a blurred disc of the sun shows.
  float through = 1.0 - sheetExtra.z;
  color += sheetSunColor * forward * through * through * 0.25;
  // Ice crystals ring the sun with a halo 22 degrees out.
  if (sheetExtra.x > 0.0) {
    float angle = acos(clamp(c, -1.0, 1.0));
    float k = (angle - ${HALO_RADIUS}) / ${HALO_WIDTH};
    float ring = exp(-k * k);
    color += sheetSunColor * ring * sheetExtra.x * 0.8;
  }
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // The clouds' own haze (cloud-volume.ts): a view climbing to a sheet crosses less of it.
  float depth = distance * mix(1.0, 0.35, smoothstep(0.05, 0.5, abs(rd.y)));
  float fogged = 0.0;
  if (cloudFog.w > 1.5) fogged = 1.0 - exp(-cloudFog.z * cloudFog.z * depth * depth);
  else if (cloudFog.w > 0.5) fogged = smoothstep(cloudFog.x, cloudFog.y, depth);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(cloudFogColor.rgb, 1.0)).rgb, fogged);
  // A closed veil hazes to the murk's grey; a broken one fades to the sky behind it.
  gl_FragColor.a *= 1.0 - fogged * cloudFogColor.w * (1.0 - sheetClosed);
}
`;

/** What a sheet is lit by this frame, computed once for both layers. */
export interface SheetLight {
  /** Direction toward the sun (or moon), world axes. */
  sun: readonly [number, number, number];
  /** The sun's radiance at the sheet. */
  sunColor: THREE.Color;
  /** A thin sheet in sky light and sun. */
  lit: THREE.Color;
  /** A thick sheet seen from below. */
  shade: THREE.Color;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const fract = (x: number): number => x - Math.floor(x);
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** One middle or high layer: a camera-centred sheet at its base. */
export class CloudSheet {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.Material>;
  private readonly shader: THREE.ShaderMaterial | undefined;
  private readonly baked: THREE.MeshBasicMaterial | undefined;
  private readonly bakedTexture: THREE.DataTexture | undefined;
  private bakedKey = '';
  private readonly uniforms = {
    sheetPattern: { value: null as THREE.Texture | null },
    sheetUv: { value: new THREE.Vector4() },
    sheetAxis: { value: new THREE.Vector4(1, 0, 0, 1) },
    sheetWeights: { value: new THREE.Vector4() },
    sheetForm: { value: new THREE.Vector4() },
    sheetSun: { value: new THREE.Vector4(0, 1, 0, 0.6) },
    sheetSunColor: { value: new THREE.Color() },
    sheetLit: { value: new THREE.Color() },
    sheetShade: { value: new THREE.Color() },
    sheetExtra: { value: new THREE.Vector4(0, 0, 0, 1) },
    sheetCurve: { value: 1 / (2 * EARTH_RADIUS) },
    sheetRelief: { value: 0 },
    sheetClosed: { value: 0 },
  };

  constructor(
    name: string,
    pattern: THREE.Texture,
    private readonly noise: CloudNoise,
    backend: 'webgl' | 'webgpu',
    /** The clouds' fog uniforms (CloudUniforms.fog, .fogColor), shared by reference. */
    fog: THREE.Vector4 = new THREE.Vector4(),
    fogColor: THREE.Vector4 = new THREE.Vector4(),
  ) {
    const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);
    geometry.rotateX(-Math.PI / 2);
    if (backend === 'webgl') {
      this.uniforms.sheetPattern.value = pattern;
      this.shader = new THREE.ShaderMaterial({
        name,
        uniforms: {
          ...this.uniforms,
          cloudFog: { value: fog },
          cloudFogColor: { value: fogColor },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      this.mesh = new THREE.Mesh(geometry, this.shader);
    } else {
      this.bakedTexture = new THREE.DataTexture(
        new Uint8Array(CLOUD_SHEET_SIZE ** 2 * 4),
        CLOUD_SHEET_SIZE,
        CLOUD_SHEET_SIZE,
      );
      this.bakedTexture.wrapS = this.bakedTexture.wrapT = THREE.RepeatWrapping;
      this.bakedTexture.magFilter = THREE.LinearFilter;
      this.bakedTexture.minFilter = THREE.LinearMipmapLinearFilter;
      this.bakedTexture.generateMipmaps = true;
      this.bakedTexture.anisotropy = 8;
      this.bakedTexture.colorSpace = THREE.LinearSRGBColorSpace;
      this.baked = new THREE.MeshBasicMaterial({
        name,
        map: this.bakedTexture,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.mesh = new THREE.Mesh(geometry, this.baked);
    }
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /**
   * Place and light the sheet for one frame. `camera` and `origin` give the rendered camera
   * position and the floating origin; `wind` the mean wind; `fine` whether the quality allows the
   * finer look (high, ultra); `hidden` hides it (a closed deck between it and the camera).
   */
  update(
    layer: ResolvedCloudSheet<SheetType> | undefined,
    seconds: number,
    camera: THREE.Vector3,
    origin: readonly [number, number, number],
    wind: readonly [number, number, number],
    far: number,
    light: SheetLight,
    fine: boolean,
    hidden: boolean,
  ): void {
    const shown = layer !== undefined && layer.coverage > 0 && !hidden && this.noise.has('sheets');
    this.mesh.visible = shown;
    if (!shown || layer === undefined) return;
    const genus = GENERA[layer.type];
    const altitude = layer.baseAltitude - origin[1];
    const size = Math.max(4000, Math.min(400_000, far * 1.8));
    this.mesh.position.set(camera.x, altitude, camera.z);
    this.mesh.scale.set(size, 1, size);
    // Above the camera it lies behind every cloud below it; below the camera, in front.
    this.mesh.renderOrder = altitude > camera.y ? -0.5 : 0.5;
    // High layers ride the jet stream, faster than the wind below.
    const drift = layer.type.startsWith('cirro') || layer.type === 'cirrus' ? 2.5 : 1.6;
    const speed = Math.hypot(wind[0], wind[2]);
    const ax = speed > 0.01 ? wind[0] / speed : 1;
    const az = speed > 0.01 ? wind[2] / speed : 0;
    const px = camera.x + origin[0] - wind[0] * drift * seconds;
    const pz = camera.z + origin[2] - wind[2] * drift * seconds;
    const perMeter = genus.frequency / layer.scale;
    // The pattern position of the rendered origin along and across the wind, wrapped in double.
    const along =
      (origin[0] - wind[0] * drift * seconds) * ax + (origin[2] - wind[2] * drift * seconds) * az;
    const across =
      -(origin[0] - wind[0] * drift * seconds) * az + (origin[2] - wind[2] * drift * seconds) * ax;
    const opticalDepth =
      layer.density * layer.thickness * CLOUD_OPTICAL_DEPTH_PER_METER[layer.type];
    // A sheet's opacity at full cover: 1 - e^-τ, a little less where the eye looks straight up.
    const opacity = clamp(1 - Math.exp(-opticalDepth * 1.3));
    // Thick sheets (altostratus) are grey from below; seen from above they are lit.
    const below = altitude > camera.y;
    const thickness = below ? smooth(2, 12, opticalDepth) : 0;
    if (this.shader) {
      const u = this.uniforms;
      u.sheetUv.value.set(perMeter, fract(along * perMeter), fract(across * perMeter), 0.004);
      u.sheetAxis.value.set(ax, az, -az, ax);
      u.sheetRelief.value = genus.relief;
      u.sheetClosed.value = smooth(0.8, 1, layer.coverage * opacity);
      u.sheetWeights.value.fromArray(genus.weights);
      // Full cover sits below the field's floor by the edge width: no holes in a closed veil.
      const threshold = (1 - layer.coverage) * (1 + 2 * genus.softness) - genus.softness;
      u.sheetForm.value.set(threshold, genus.softness, opacity, genus.rolls);
      u.sheetSun.value.set(light.sun[0], light.sun[1], light.sun[2], genus.forward);
      u.sheetSunColor.value.copy(light.sunColor);
      // Thin sheets scatter less of the light they let through.
      // A sheet lit as brightly as a cumulus top tone-maps to white, leaving its halo and the
      // glow toward the sun no headroom.
      u.sheetLit.value.copy(light.lit).multiplyScalar(0.35 + 0.65 * smooth(1, 6, opticalDepth));
      u.sheetShade.value.copy(light.shade);
      u.sheetExtra.value.set(genus.halo, fine ? 1 : 0, thickness, size * 0.5);
    } else if (this.baked && this.bakedTexture) {
      this.bake(layer, genus, opacity);
      this.baked.color.copy(light.lit).lerp(light.shade, thickness);
      const angle = Math.atan2(-az, ax);
      this.mesh.rotation.y = angle;
      const map = this.bakedTexture;
      const scale = 1 / perMeter;
      map.repeat.set(size / scale, size / scale);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      map.offset.set(
        fract((px * cos - pz * sin) / scale - size / scale / 2),
        fract((-px * sin - pz * cos) / scale - size / scale / 2),
      );
    }
  }

  /** WebGPU: threshold the pattern for this genus and cover into the baked texture's alpha. */
  private bake(layer: ResolvedCloudSheet<SheetType>, genus: SheetGenus, opacity: number): void {
    const key = `${layer.type}:${layer.coverage.toFixed(3)}:${opacity.toFixed(3)}`;
    if (key === this.bakedKey || !this.bakedTexture) return;
    this.bakedKey = key;
    const pattern = this.noise.sheets;
    const pixels = this.bakedTexture.image.data as Uint8Array;
    const threshold = (1 - layer.coverage) * (1 + 2 * genus.softness) - genus.softness;
    const [wr, wg, wb, wa] = genus.weights;
    for (let i = 0; i < CLOUD_SHEET_SIZE ** 2; i++) {
      const r = (pattern[i * 4] as number) / 255;
      const g = (pattern[i * 4 + 1] as number) / 255;
      const b = (pattern[i * 4 + 2] as number) / 255;
      const a = (pattern[i * 4 + 3] as number) / 255;
      const field = (r * wr + g * wg + b * wb + a * wa) * (1 + genus.rolls * (0.9 * b - 0.6));
      const alpha = smooth(threshold - genus.softness, threshold + genus.softness, field) * opacity;
      pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
      pixels[i * 4 + 3] = Math.round(alpha * 255);
    }
    this.bakedTexture.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.bakedTexture?.dispose();
  }
}
