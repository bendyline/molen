// Formations that stand under or over particular places (CLOUDS-V2.md, "Formations"): rain
// shafts and virga under the convective cells of the cell field, and cap clouds over peaks a host
// names. Each is one instanced draw of stock material, so both backends draw them alike; nothing
// is drawn without rain, virga or peaks.
//
// A shaft is a soft veil, never a beam of light: a card turned to the camera with feathered sides,
// in the grey of the cloud's own shaded base. It takes no fog. The haze is the color of the horizon,
// and a distant shaft fogged to it stood pale (orange at sunset) against the blue sky higher up; a
// shaft thins into the sky behind it with distance instead.

import {
  convectionCells as cellsOf,
  convectionCellsNear,
  convectionThreshold,
  type ResolvedWeather,
  type Vec3,
} from '@bendyline/molen-schema';
import * as THREE from 'three';

/** A peak a cap cloud may stand over: absolute world X and Z, and its summit's height (Y). */
export interface CloudPeak {
  x: number;
  z: number;
  height: number;
}

/** Most shafts drawn at once, and how far around the camera they are looked for, meters. */
const SHAFTS = 16;
const SHAFT_RANGE = 40_000;
/** Most peaks, and lenses stacked over each. */
const PEAKS = 8;
const LENSES = 3;
/** Rain and snow fall about this fast, m/s: a shaft leans downwind by wind over fall speed. */
const FALL_SPEED = { rain: 7, snow: 1.6 };
/** The most a shaft leans, meters across for each meter down (snow in a wind trails far behind). */
const MAX_LEAN = 1.2;
/** Clear air hides about two thirds of a shaft this far off, meters. */
const SHAFT_HAZE = 11_000;

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
function hash(x: number, y: number): number {
  let h = Math.imul(x ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(y, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const smooth = (from: number, to: number, x: number): number => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** Smooth noise along a row: `cycles` random values across 0–1, eased between. */
function ripple(u: number, cycles: number, row: number): number {
  const at = u * cycles;
  const cell = Math.floor(at);
  const from = hash(cell, row);
  return from + (hash(cell + 1, row) - from) * smooth(0, 1, at - cell);
}

/**
 * Faint streaks of falling rain or snow (green channel: alpha map): feathered at both sides, below
 * the cloud and toward the ground, so a shaft shows no outline.
 */
function curtainTexture(): THREE.DataTexture {
  const width = 64;
  const height = 128;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const v = y / (height - 1);
      // Broad folds and finer streaks, both soft: hard columns read as beams of light.
      const streak = 0.55 + 0.3 * ripple(u, 5, 11) + 0.15 * ripple(u, 17, 23);
      // The sides wander a little down the shaft.
      const side = Math.sin(Math.PI * clamp(u + 0.06 * (ripple(v, 4, 37) - 0.5)));
      const top = 1 - smooth(0.72, 1, v);
      const alpha = smooth(0, 0.7, v) * top * streak * side * side;
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(clamp(alpha) * 255);
      data[i + 3] = 255;
    }
  const texture = new THREE.DataTexture(data, width, height);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  texture.name = 'molen:rain-curtain';
  return texture;
}

/** A shaft's cell where it was last placed: absolute world X and Z, radius, and strength 0–1. */
interface ShaftCell {
  x: number;
  z: number;
  radius: number;
  strength: number;
}

export class CloudFormations {
  readonly object: THREE.Group = new THREE.Group();
  private shafts: THREE.InstancedMesh | undefined;
  /** Each shaft's color and opacity (stock vertex colors, one per instance). */
  private readonly shaftColors = new THREE.InstancedBufferAttribute(
    new Float32Array(SHAFTS * 4),
    4,
  ).setUsage(THREE.DynamicDrawUsage);
  private shaftCells: readonly ShaftCell[] = [];
  private caps: THREE.InstancedMesh | undefined;
  private peaks: readonly CloudPeak[] = [];
  private readonly matrix = new THREE.Matrix4();
  private readonly color = new THREE.Color();
  /** When the shafts' cells were last found, weather seconds: once a second. */
  private placedAt = Number.NEGATIVE_INFINITY;

  constructor() {
    this.object.name = 'molen:cloud-formations';
  }

  /** The peaks cap clouds may stand over (absolute world coordinates); empty removes them. */
  setPeaks(peaks: readonly CloudPeak[]): void {
    this.peaks = peaks.slice(0, PEAKS).map((peak) => ({ ...peak }));
  }

  /**
   * Place this frame's formations. `camera` is the rendered camera position, `origin` the floating
   * origin; `light` is a lit cloud's color with the daylight and `shade` its shaded base's (default
   * a third of `light`); `drift` is how far the wind has carried the clouds (CloudDrift; default
   * the mean wind times `seconds`).
   */
  update(
    weather: ResolvedWeather,
    seconds: number,
    camera: THREE.Vector3,
    origin: Vec3,
    light: THREE.Color,
    drift?: readonly [number, number],
    shade: THREE.Color = this.color.copy(light).multiplyScalar(0.32),
  ): void {
    this.updateShafts(weather, seconds, camera, origin, shade, drift);
    this.updateCaps(weather, origin, light);
  }

  private updateShafts(
    weather: ResolvedWeather,
    seconds: number,
    camera: THREE.Vector3,
    origin: Vec3,
    shade: THREE.Color,
    drift: readonly [number, number] | undefined,
  ): void {
    const { clouds, precipitation, atmosphere } = weather;
    const cells = cellsOf(clouds.type);
    const raining = precipitation.kind !== 'none' && precipitation.intensity > 0;
    const wanted = cells > 0 && clouds.coverage > 0 && (raining || clouds.virga > 0);
    if (this.shafts) this.shafts.visible = wanted;
    if (!wanted) return;
    if (!this.shafts) {
      // One card, hung from its top edge: x across the view, y up.
      const geometry = new THREE.PlaneGeometry(2, 1).translate(0, -0.5, 0);
      geometry.setAttribute('color', this.shaftColors);
      this.shafts = new THREE.InstancedMesh(
        geometry,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          alphaMap: curtainTexture(),
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        }),
        SHAFTS,
      );
      this.shafts.name = 'molen:rain-shafts';
      this.shafts.frustumCulled = false;
      this.object.add(this.shafts);
    }
    const x = camera.x + origin[0];
    const z = camera.z + origin[2];
    // Shafts move with their cells; finding them once a second of weather time is enough.
    if (Math.abs(seconds - this.placedAt) >= 1) {
      this.placedAt = seconds;
      const cellMeters = clouds.scale / cells;
      const threshold = convectionThreshold(cells, clouds.coverage) * cellMeters;
      this.shaftCells = convectionCellsNear(weather, x, z, seconds, SHAFT_RANGE, drift)
        // Mature cells rain; a disc the coverage shrinks to nothing has no cloud to fall from.
        .filter((cell) => cell.maturity > 0.45 && cell.radius - threshold > 150)
        .sort((a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - ((b.x - x) ** 2 + (b.z - z) ** 2))
        .slice(0, SHAFTS)
        .map((cell) => ({
          x: cell.x,
          z: cell.z,
          radius: 0.8 * (cell.radius - threshold),
          strength: smooth(0.45, 0.65, cell.maturity),
        }));
    }
    const snowing = raining && precipitation.kind === 'snow';
    const base = clouds.baseAltitude - origin[1];
    const fall = snowing ? FALL_SPEED.snow : FALL_SPEED.rain;
    const wind = Math.hypot(atmosphere.windVelocity[0], atmosphere.windVelocity[2]);
    const slant = Math.min(MAX_LEAN, wind / fall) / Math.max(wind, 1e-6);
    const lean = [atmosphere.windVelocity[0] * slant, atmosphere.windVelocity[2] * slant] as const;
    // Rain reaches the ground (terrain hides what is below it); virga ends half way down.
    const length = raining ? clouds.baseAltitude + 200 : clouds.baseAltitude * 0.45;
    // Snow scatters light every way and hangs as the faintest veil; rain is the darkest.
    const opacity = snowing
      ? 0.08 + 0.1 * precipitation.intensity
      : raining
        ? 0.2 + 0.25 * precipitation.intensity
        : 0.35 * clouds.virga;
    this.shaftCells.forEach((cell, i) => {
      // Turned to face the camera about the shaft's own line; close by, it thins to nothing.
      const dx = cell.x + 0.5 * lean[0] * length - x;
      const dz = cell.z + 0.5 * lean[1] * length - z;
      const distance = Math.hypot(dx, dz);
      const across = distance > 1 ? [-dz / distance, dx / distance] : [1, 0];
      const [ax, az] = across as [number, number];
      this.matrix.set(
        ax * cell.radius,
        -lean[0] * length,
        -az,
        cell.x - origin[0],
        0,
        length,
        0,
        base,
        az * cell.radius,
        -lean[1] * length,
        ax,
        cell.z - origin[2],
        0,
        0,
        0,
        1,
      );
      (this.shafts as THREE.InstancedMesh).setMatrixAt(i, this.matrix);
      const near = smooth(0.6, 2.2, distance / cell.radius);
      const alpha = opacity * cell.strength * near * Math.exp(-distance / SHAFT_HAZE);
      this.shaftColors.setXYZW(i, shade.r, shade.g, shade.b, alpha);
    });
    this.shafts.count = this.shaftCells.length;
    this.shafts.instanceMatrix.needsUpdate = true;
    this.shaftColors.needsUpdate = true;
  }

  private updateCaps(weather: ResolvedWeather, origin: Vec3, light: THREE.Color): void {
    const strength = weather.clouds.caps;
    const wanted = strength > 0 && this.peaks.length > 0;
    if (this.caps) this.caps.visible = wanted;
    if (!wanted) return;
    if (!this.caps) {
      const geometry = new THREE.SphereGeometry(1, 32, 12);
      // Lit above, grey beneath: a gradient in the vertex colors.
      const positions = geometry.getAttribute('position');
      const colors = new Float32Array(positions.count * 3);
      for (let i = 0; i < positions.count; i++) {
        const shade = 0.62 + 0.38 * clamp((positions.getY(i) + 1) / 2);
        colors.set([shade, shade, shade], i * 3);
      }
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      this.caps = new THREE.InstancedMesh(
        geometry,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
        }),
        PEAKS * LENSES,
      );
      this.caps.name = 'molen:cap-clouds';
      this.caps.frustumCulled = false;
      this.object.add(this.caps);
    }
    let count = 0;
    for (const peak of this.peaks)
      for (let lens = 0; lens < LENSES; lens++) {
        // Stacked lenses, the lowest broadest: lenticular "pile of plates".
        const radius = (1700 - 380 * lens) * (0.8 + 0.4 * hash(Math.round(peak.x), lens));
        this.matrix.makeScale(radius, 90 - 15 * lens, radius * 0.82);
        this.matrix.setPosition(
          peak.x - origin[0],
          peak.height + 350 + 230 * lens - origin[1],
          peak.z - origin[2],
        );
        this.caps.setMatrixAt(count, this.matrix);
        count++;
      }
    this.caps.count = count;
    this.caps.instanceMatrix.needsUpdate = true;
    const material = this.caps.material as THREE.MeshBasicMaterial;
    material.color.copy(light);
    material.opacity = 0.9 * clamp(strength);
    this.color.copy(light);
  }

  dispose(): void {
    for (const mesh of [this.shafts, this.caps]) {
      if (!mesh) continue;
      mesh.geometry.dispose();
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.alphaMap?.dispose();
      material.dispose();
      mesh.dispose();
    }
  }
}
