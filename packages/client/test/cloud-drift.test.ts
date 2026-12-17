import { type WeatherData, weatherProfile } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CloudDrift } from '../src/weather/cloud-drift';
import { WeatherVisual } from '../src/weather/visual';

type Shaded = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
const uniform = (weather: WeatherVisual, mesh: string, name: string): THREE.Vector4 =>
  (weather.object.getObjectByName(mesh) as Shaded).material.uniforms[name]?.value as THREE.Vector4;
/** Distance between two wrapped texture coordinates. */
const wrapped = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 1;
  return Math.min(d, 1 - d);
};

describe('CloudDrift', () => {
  it('samples absolute time while the wind holds', () => {
    const drift = new CloudDrift();
    drift.set([6, 0, -2], 7, 0);
    expect(drift.at(3600)).toEqual([21600, -7200]);
    // The same wind again (a host re-sending its weather) changes nothing.
    drift.set([6, 0, -2], 7, 1800);
    expect(drift.at(3600)).toEqual([21600, -7200]);
    expect(drift.at(10)).toEqual([60, -20]);
  });

  it('carries the pattern on from where it stands when the wind changes', () => {
    const drift = new CloudDrift();
    drift.set([6, 0, -2], 7, 0);
    drift.set([3, 0, 4], 7, 3600);
    expect(drift.at(3600)).toEqual([21600, -7200]);
    expect(drift.at(3610)).toEqual([21630, -7160]);
    // The heading stays the first wind's.
    const [ax, az] = drift.axis;
    expect(ax).toBeCloseTo(6 / Math.hypot(6, 2), 12);
    expect(az).toBeCloseTo(-2 / Math.hypot(6, 2), 12);
  });

  it('starts a new seed at absolute time with its own heading', () => {
    const drift = new CloudDrift();
    drift.set([6, 0, -2], 7, 0);
    drift.set([3, 0, 4], 7, 3600);
    drift.set([0, 0, 5], 8, 4000);
    expect(drift.at(100)).toEqual([0, 500]);
    expect(drift.axis).toEqual([0, 1]);
  });

  it('takes its heading from the first wind after a calm', () => {
    const drift = new CloudDrift();
    drift.set([0, 0, 0], 7, 0);
    expect(drift.axis).toEqual([1, 0]);
    drift.set([0, 0, -3], 7, 50);
    expect(drift.axis).toEqual([0, -1]);
    expect(drift.at(60)).toEqual([0, -30]);
  });
});

describe('weather visual wind changes', () => {
  const sky = (wind: [number, number, number]): WeatherData => ({
    ...weatherProfile('sunny'),
    atmosphere: { ...weatherProfile('sunny').atmosphere, windVelocity: wind },
    clouds: {
      type: 'cumulus',
      coverage: 0.4,
      density: 0.6,
      baseAltitude: 1200,
      thickness: 900,
      middle: { type: 'altocumulus', coverage: 0.4 },
    },
    seed: 11,
  });

  it('leaves every layer where it stands and moves it on with the new wind', () => {
    const weather = new WeatherVisual(sky([6, 0, -2]), { noiseBudgetMs: Number.POSITIVE_INFINITY });
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 50000);
    camera.position.set(0, 800, 0);
    const origin: [number, number, number] = [-1.09e7, 0, -3.5e6];
    weather.update(3600, camera, origin);
    const deck = uniform(weather, 'molen:cloud-deck', 'cloudMap').clone();
    const sheet = uniform(weather, 'molen:cloud-middle', 'sheetUv').clone();
    const axis = uniform(weather, 'molen:cloud-middle', 'sheetAxis').clone();
    const probes = Array.from({ length: 40 }, (_, i): [number, number, number] => [
      origin[0] + (i % 8) * 900,
      1400,
      origin[2] + Math.floor(i / 8) * 900,
    ]);
    const inside = probes.map((p) => weather.cloudAt(p));
    expect(inside.some((depth) => depth > 0)).toBe(true);

    // An hour in, the wind backs 60° and slows: nothing moves at that instant.
    weather.setData(sky([3, 0, 4]));
    expect(probes.map((p) => weather.cloudAt(p))).toEqual(inside);
    weather.update(3600, camera, origin);
    const deckNow = uniform(weather, 'molen:cloud-deck', 'cloudMap');
    expect(wrapped(deckNow.y, deck.y)).toBeLessThan(1e-9);
    expect(wrapped(deckNow.z, deck.z)).toBeLessThan(1e-9);
    const sheetNow = uniform(weather, 'molen:cloud-middle', 'sheetUv');
    expect(wrapped(sheetNow.y, sheet.y)).toBeLessThan(1e-9);
    expect(wrapped(sheetNow.z, sheet.z)).toBeLessThan(1e-9);
    expect(uniform(weather, 'molen:cloud-middle', 'sheetAxis').toArray()).toEqual(axis.toArray());

    // Ten seconds on, the deck has moved 30 m east and 40 m south with the new wind.
    weather.update(3610, camera, origin);
    const deckLater = uniform(weather, 'molen:cloud-deck', 'cloudMap');
    expect(wrapped(deckLater.y, deck.y - 30 * deck.x)).toBeLessThan(1e-9);
    expect(wrapped(deckLater.z, deck.z - 40 * deck.x)).toBeLessThan(1e-9);
    weather.dispose();
  });
});
