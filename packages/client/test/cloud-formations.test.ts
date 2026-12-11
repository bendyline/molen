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
