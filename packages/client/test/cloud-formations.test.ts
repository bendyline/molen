import { weatherProfile } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { WeatherVisual } from '../src/weather/visual';

const shaftsOf = (weather: WeatherVisual): THREE.InstancedMesh | undefined =>
  weather.object.getObjectByName('molen:rain-shafts') as THREE.InstancedMesh | undefined;
const capsOf = (weather: WeatherVisual): THREE.InstancedMesh | undefined =>
  weather.object.getObjectByName('molen:cap-clouds') as THREE.InstancedMesh | undefined;

describe('cloud formations', () => {
  it('hangs rain shafts under storm cells and nothing in dry weather', () => {
    const weather = new WeatherVisual(weatherProfile('storm'));
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 80000);
    camera.position.set(0, 2, 0);
    weather.update(10, camera, [0, 0, 0]);
    const shafts = shaftsOf(weather);
    expect(shafts?.visible).toBe(true);
    expect(shafts?.count).toBeGreaterThan(0);
    weather.setData(weatherProfile('sunny'));
    weather.update(11, camera, [0, 0, 0]);
    expect(shaftsOf(weather)?.visible).toBe(false);
    weather.dispose();
  });

  it('draws a shaft as a faint veil in the shaded grey, never fogged to the horizon', () => {
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 80000);
    camera.position.set(0, 2, 0);
    const strongest = (kind: 'rain' | 'snow'): { alpha: number; far: number; rgb: number[] } => {
      const storm = weatherProfile('storm');
      const weather = new WeatherVisual({ ...storm, precipitation: { kind, intensity: 1 } });
      weather.update(10, camera, [0, 0, 0]);
      const shafts = shaftsOf(weather) as THREE.InstancedMesh;
      expect((shafts.material as THREE.MeshBasicMaterial).fog).toBe(false);
      const colors = shafts.geometry.getAttribute('color');
      const matrix = new THREE.Matrix4();
      let alpha = 0;
      let far = 0;
      for (let i = 0; i < shafts.count; i++) {
        shafts.getMatrixAt(i, matrix);
        const at = new THREE.Vector3().setFromMatrixPosition(matrix);
        if (Math.hypot(at.x, at.z) > 25_000) far = Math.max(far, colors.getW(i));
        alpha = Math.max(alpha, colors.getW(i));
      }
      const rgb = [colors.getX(0), colors.getY(0), colors.getZ(0)];
      weather.dispose();
      return { alpha, far, rgb };
    };
    const rain = strongest('rain');
    const snow = strongest('snow');
    expect(rain.alpha).toBeGreaterThan(0);
    // Snow hangs fainter than rain, and neither stands out far away.
    expect(snow.alpha).toBeLessThan(rain.alpha * 0.6);
    expect(snow.alpha).toBeLessThan(0.2);
    expect(rain.far).toBeLessThan(0.08);
    // The cloud's shaded base, not its sunlit side.
    for (const channel of rain.rgb) expect(channel).toBeLessThan(0.75);
  });

  it('turns shafts toward the camera and lets one it stands in thin to nothing', () => {
    const weather = new WeatherVisual(weatherProfile('storm'));
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 80000);
    camera.position.set(0, 2, 0);
    weather.update(10, camera, [0, 0, 0]);
    const shafts = shaftsOf(weather) as THREE.InstancedMesh;
    const matrix = new THREE.Matrix4();
    const across = new THREE.Vector3();
    const at = new THREE.Vector3();
    const lean = new THREE.Vector3();
    shafts.getMatrixAt(0, matrix);
    matrix.extractBasis(across, lean, new THREE.Vector3());
    at.setFromMatrixPosition(matrix);
    // The middle of the shaft, half way down its lean, seen square on.
    const middle = at.clone().addScaledVector(lean, -0.5).setY(0);
    expect(Math.abs(across.clone().normalize().dot(middle.clone().normalize()))).toBeLessThan(1e-3);
    // Within the same second, from inside it.
    camera.position.set(middle.x, 2, middle.z);
    weather.update(10.1, camera, [0, 0, 0]);
    expect(shafts.geometry.getAttribute('color').getW(0)).toBeLessThan(1e-3);
    weather.dispose();
  });

  it('stands cap clouds over named peaks only while caps are asked for', () => {
    const weather = new WeatherVisual({ clouds: { caps: 1 } });
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 80000);
    weather.update(0, camera, [0, 0, 0]);
    expect(capsOf(weather)).toBeUndefined();
    weather.setCloudPeaks([{ x: 1000, z: -20000, height: 4392 }]);
    weather.update(1, camera, [0, 0, 0]);
    const caps = capsOf(weather);
    expect(caps?.count).toBe(3);
    const matrix = new THREE.Matrix4();
    caps?.getMatrixAt(0, matrix);
    // Above the summit, at the peak.
    expect(new THREE.Vector3().setFromMatrixPosition(matrix).toArray()).toEqual([
      1000,
      4392 + 350,
      -20000,
    ]);
    weather.setData({ clouds: { caps: 0 } });
    weather.update(2, camera, [0, 0, 0]);
    expect(capsOf(weather)?.visible).toBe(false);
    weather.dispose();
  });
});
