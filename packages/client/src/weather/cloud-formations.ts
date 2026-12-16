// Formations that stand under or over particular places (CLOUDS-V2.md, "Formations"): rain
// shafts and virga under the convective cells of the cell field, and cap clouds over peaks a host
// names. Each is one instanced draw of stock material, so both backends draw them alike; nothing
// is drawn without rain, virga or peaks.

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
/** Rain falls about this fast, m/s: a shaft leans downwind by wind over fall speed. */
const FALL_SPEED = 7;

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
function hash(x: number, y: number): number {
  let h = Math.imul(x ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(y, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/** Streaks of falling rain, fading toward the curtain's foot (green channel: alpha map). */
function curtainTexture(): THREE.DataTexture {
  const width = 64;
  const height = 128;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const v = y / (height - 1);
      // Streaks: per-column strength, slowly varying down the column.
      const streak =
        0.45 +
        0.55 * (0.6 * hash(x, Math.floor(y / 32)) + 0.4 * hash(x * 7 + 3, Math.floor(y / 9)));
      const edge = Math.sin((Math.PI * (x + 0.5)) / width);
      // Fading in below the cloud base (the top) as well as toward the foot: no rim to see.
      const top = 1 - clamp((v - 0.8) / 0.2);
      const alpha = clamp(v * 1.6) * top * top * streak * (0.35 + 0.65 * edge);
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(alpha * 255);
      data[i + 3] = 255;
    }
  const texture = new THREE.DataTexture(data, width, height);
  texture.wrapS = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  texture.name = 'molen:rain-curtain';
  return texture;
}

export class CloudFormations {
  readonly object: THREE.Group = new THREE.Group();
  private shafts: THREE.InstancedMesh | undefined;
  private caps: THREE.InstancedMesh | undefined;
  private peaks: readonly CloudPeak[] = [];
  private readonly matrix = new THREE.Matrix4();
  private readonly color = new THREE.Color();
  /** When the shafts were last placed, weather seconds: placed once a second. */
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
   * origin; `light` scales their color with the daylight; `drift` is how far the wind has carried
   * the clouds (CloudDrift; default the mean wind times `seconds`).
   */
  update(
    weather: ResolvedWeather,
    seconds: number,
    camera: THREE.Vector3,
    origin: Vec3,
    light: THREE.Color,
    drift?: readonly [number, number],
  ): void {
    this.updateShafts(weather, seconds, camera, origin, light, drift);
    this.updateCaps(weather, origin, light);
  }

  private updateShafts(
    weather: ResolvedWeather,
    seconds: number,
    camera: THREE.Vector3,
    origin: Vec3,
    light: THREE.Color,
    drift: readonly [number, number] | undefined,
  ): void {
    const { clouds, precipitation, atmosphere } = weather;
    const cells = cellsOf(clouds.type);
    const raining = precipitation.kind !== 'none' && precipitation.intensity > 0;
    const wanted = cells > 0 && clouds.coverage > 0 && (raining || clouds.virga > 0);
    if (this.shafts) this.shafts.visible = wanted;
    if (!wanted) return;
    if (!this.shafts) {
      const geometry = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
      geometry.translate(0, -0.5, 0);
      this.shafts = new THREE.InstancedMesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          alphaMap: curtainTexture(),
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
        SHAFTS,
      );
      this.shafts.name = 'molen:rain-shafts';
      this.shafts.frustumCulled = false;
      this.object.add(this.shafts);
    }
    // Shafts move with their cells; placing them once a second of weather time is enough.
    if (Math.abs(seconds - this.placedAt) < 1) return;
    this.placedAt = seconds;
    const x = camera.x + origin[0];
    const z = camera.z + origin[2];
    const tile = clouds.scale;
    const cellMeters = tile / cells;
    const threshold = convectionThreshold(cells, clouds.coverage) * cellMeters;
    const near = convectionCellsNear(weather, x, z, seconds, SHAFT_RANGE, drift)
      // Mature cells rain; a disc the coverage shrinks to nothing has no cloud to fall from.
      .filter((cell) => cell.maturity > 0.45 && cell.radius - threshold > 150)
      .sort((a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - ((b.x - x) ** 2 + (b.z - z) ** 2))
      .slice(0, SHAFTS);
    const base = clouds.baseAltitude - origin[1];
    const lean = [
      atmosphere.windVelocity[0] / FALL_SPEED,
      atmosphere.windVelocity[2] / FALL_SPEED,
    ] as const;
    near.forEach((cell, i) => {
      const radius = 0.55 * (cell.radius - threshold);
      // Rain reaches the ground (terrain hides what is below it); virga ends half way down.
      const length = raining ? clouds.baseAltitude + 200 : clouds.baseAltitude * 0.45;
      // A sheared cylinder: x and z drift by the lean for each meter down.
      this.matrix.set(
        radius,
        -lean[0] * length,
        0,
        cell.x - origin[0],
        0,
        length,
        0,
        base,
        0,
        -lean[1] * length,
        radius,
        cell.z - origin[2],
        0,
        0,
        0,
        1,
      );
      (this.shafts as THREE.InstancedMesh).setMatrixAt(i, this.matrix);
    });
    this.shafts.count = near.length;
    this.shafts.instanceMatrix.needsUpdate = true;
    const material = this.shafts.material as THREE.MeshBasicMaterial;
    // Rain curtains are grey; virga, lit from the side, a little paler.
    material.color.copy(light).multiplyScalar(raining ? 0.32 : 0.6);
    material.opacity = raining ? 0.2 + 0.25 * precipitation.intensity : 0.4 * clouds.virga;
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
