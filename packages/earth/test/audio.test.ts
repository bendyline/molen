import { createRecordingBackend } from '@bendyline/molen-client/audio';
import { AircraftState } from '@bendyline/molen-kernel/aircraft';
import { Mounted } from '@bendyline/molen-kernel/vehicles';
import { World } from '@bendyline/molen-kernel/world';
import { type AircraftStateData, type WeatherData, weatherProfile } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { createEarthAudio } from '../src/client/audio';
import { ENTITY_TYPES } from './entity-types';

const bank = {
  format: 'molen/soundbank@1',
  id: 'molen.sounds',
  sounds: Object.fromEntries(
    [
      'vehicle.engine.car',
      'vehicle.engine.diesel',
      'aircraft.engine.helicopter',
      'vehicle.engine.start',
      'vehicle.engine.stop',
      'vehicle.door.open',
      'vehicle.door.close',
      'aircraft.engine.piston',
      'ambience.wind',
      'ambience.rain',
      'ambience.birds',
      'ambience.city.traffic',
      'ambience.crickets',
    ].map((id) => [id, { clips: [`${id}.mp3`], source: { license: 'CC0-1.0' } }]),
  ),
};

const packs = {
  provided: (role: string) =>
    role === 'soundbank'
      ? [{ pack: { manifest: { id: 'molen.sounds' } }, path: 'sounds.soundbank.json' }]
      : [],
  readJson: async <T>() => bank as T,
  assetProvider: () => ({
    load: async () => new ArrayBuffer(0),
    loadText: async () => '',
  }),
};
const renderer = {
  camera: { matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 2, 0, 1] } },
  getWorldOrigin: () => [0, 0, 0],
};

describe('createEarthAudio', () => {
  it('gates generic bird ambience by regional habitat without requiring a species recording', async () => {
    const audio = await createEarthAudio(packs, renderer, { onWarning: () => {} });
    if (!audio) throw new Error('no audio');
    const frame = {
      mode: 'walk',
      position: [0, 2, 0] as [number, number, number],
      heightAboveGround: 2,
    };
    audio.update({ ...frame, nowMs: 0, regionalAmbience: { birds: 0, insects: 0 } });
    expect(
      audio.layer.director.voices().find((voice) => voice.sound === 'ambience.birds'),
    ).toBeUndefined();
    for (let nowMs = 250; nowMs <= 30000; nowMs += 250)
      audio.update({ ...frame, nowMs, regionalAmbience: { birds: 1, insects: 0 } });
    expect(
      audio.layer.director.voices().find((voice) => voice.sound === 'ambience.birds')?.gain,
    ).toBeGreaterThan(0.65);
    for (let nowMs = 30250; nowMs <= 60000; nowMs += 250)
      audio.update({ ...frame, nowMs, regionalAmbience: { birds: 0, insects: 0 } });
    expect(
      audio.layer.director.voices().find((voice) => voice.sound === 'ambience.birds')?.gain ?? 0,
    ).toBeLessThan(0.01);
    audio.dispose();
  });
  it('splashes a wader’s steps, sounds a swim by its speed, and splashes going in', async () => {
    const watery = {
      ...bank,
      sounds: {
        ...bank.sounds,
        ...Object.fromEntries(
          ['footstep.grass', 'footstep.water', 'water.swim', 'water.splash', 'water.climb-out'].map(
            (id) => [id, { clips: [`${id}.mp3`], source: { license: 'CC0-1.0' } }],
          ),
        ),
      },
    };
    const backend = createRecordingBackend();
    const audio = await createEarthAudio(
      { ...packs, readJson: async <T>() => watery as T },
      renderer,
      { onWarning: () => {}, backend },
    );
    if (!audio) throw new Error('no audio');
    const heard = new Set<string>();
    let nowMs = 0;
    /** Walk north for `seconds`, in water as `water` says, noting every sound started. */
    const walk = (seconds: number, water?: { state: 'wading' | 'swimming'; depth: number }) => {
      for (let t = 0; t < seconds * 30; t++) {
        nowMs += 1000 / 30;
        audio.update({
          mode: 'walk',
          nowMs,
          position: [0, 2, -nowMs / 1000],
          heightAboveGround: 1.7,
          grounded: water?.state !== 'swimming',
          ...(water ? { water: { ...water, speed: 1 } } : {}),
        });
        for (const cmd of backend.log) if (cmd.op === 'start') heard.add(cmd.sound);
        backend.log.length = 0;
      }
    };
    walk(2);
    expect(heard.has('footstep.grass')).toBe(true);
    expect(heard.has('footstep.water')).toBe(false);
    // Wading in from the shore: water underfoot, and no splash.
    walk(3, { state: 'wading', depth: 0.3 });
    expect(heard.has('footstep.water')).toBe(true);
    expect(heard.has('water.splash')).toBe(false);
    // Afloat: the swim, and no steps.
    walk(3, { state: 'swimming', depth: 1.25 });
    const swim = audio.layer.director.voices().find((voice) => voice.sound === 'water.swim');
    expect(swim?.gain ?? 0).toBeGreaterThan(0.2);
    // Out onto a bank from the swim, then over the side of a boat into deep water.
    walk(1);
    expect(heard.has('water.climb-out')).toBe(true);
    walk(1, { state: 'swimming', depth: 1.25 });
    expect(heard.has('water.splash')).toBe(true);
    audio.dispose();
  });

  it('is silent without a sound bank', async () => {
    const empty = { ...packs, provided: () => [] };
    expect(await createEarthAudio(empty, renderer)).toBeUndefined();
  });

  it('fades birds and traffic with height above the ground and distance from the street', async () => {
    const audio = await createEarthAudio(packs, renderer, { onWarning: () => {} });
    if (!audio) throw new Error('no audio');
    const world = new World({ tickRate: 60 });
    world.spawnRaw(
      { transform: { pos: [5, 0, 0], rot: [0, 0, 0, 1] }, vehicle: {} as never },
      'parked-1',
    );
    audio.attachWorld(world);
    const gains = (nowMs: number, heightAboveGround: number, x = 0) => {
      audio.update({ nowMs, mode: 'walk', position: [x, heightAboveGround, 0], heightAboveGround });
      return Object.fromEntries(audio.layer.director.voices().map((v) => [v.sound, v.gain]));
    };
    const street = gains(0, 1.7);
    expect(street['ambience.city.traffic']).toBeGreaterThan(0.4);
    expect(street['ambience.birds']).toBeGreaterThan(0.2);
    const above = gains(300, 30);
    expect(above['ambience.city.traffic']).toBeLessThan(
      (street['ambience.city.traffic'] as number) * 0.25,
    );
    expect(above['ambience.birds']).toBeLessThan((street['ambience.birds'] as number) * 0.25);
    const high = gains(600, 100);
    expect(high['ambience.city.traffic']).toBeUndefined();
    expect(high['ambience.birds']).toBeUndefined();
    // Far from any street, on the ground: birds at full voice, no traffic.
    const field = gains(900, 1.7, 400);
    expect(field['ambience.city.traffic']).toBeUndefined();
    expect(field['ambience.birds']).toBeCloseTo(0.7);
    audio.dispose();
  });

  it.each([
    { daylight: 1, wildlife: 'ambience.birds' },
    { daylight: 0, wildlife: 'ambience.crickets' },
  ])('keeps $wildlife and traffic quiet without a known ground height, muffled while driving', async ({
    daylight,
    wildlife,
  }) => {
    const audio = await createEarthAudio(
      packs,
      { ...renderer, sky: { frame: { daylight } } },
      { onWarning: () => {} },
    );
    if (!audio) throw new Error('no audio');
    const world = new World({ tickRate: 60 });
    world.spawnRaw(
      { transform: { pos: [5, 1500, 0], rot: [0, 0, 0, 1] }, vehicle: {} as never },
      'parked-1',
    );
    audio.attachWorld(world);
    let nowMs = 0;
    const after = (mode: string, heightAboveGround?: number) => {
      // Let time-of-day hysteresis and fades settle, as in the rendered frame loop.
      for (const end = nowMs + 6000; nowMs < end; nowMs += 250)
        audio.update({
          nowMs,
          mode,
          position: [0, 1501.7, 0],
          ...(heightAboveGround !== undefined ? { heightAboveGround } : {}),
        });
      return audio.layer.director.voices().map((voice) => voice.sound);
    };
    const expectQuiet = (sounds: string[]) => {
      expect(sounds).not.toContain(wildlife);
      expect(sounds).not.toContain('ambience.city.traffic');
      expect(sounds).toContain('ambience.wind');
    };
    const expectAudible = (sounds: string[]) => {
      expect(sounds).toContain(wildlife);
      expect(sounds).toContain('ambience.city.traffic');
    };
    // In a cabin the beds keep playing, muffled by its enclosure (no longer cut off).
    const expectMuffled = (sounds: string[]) => {
      expectAudible(sounds);
      expect(audio.layer.director.currentEnclosure.isolationDb).toBeGreaterThanOrEqual(20);
    };
    // Unloaded terrain must not default to ground-level volume in an aerial view.
    expectQuiet(after('fly'));
    // Ground level in the mountains is still audible; absolute altitude is irrelevant.
    for (const mode of ['walk', 'fly', 'orbit']) expectAudible(after(mode, 1.7));
    expectMuffled(after('drive', 1.7));
    expectMuffled(after('pilot', 1.7));
    // Leaving the vehicle opens the enclosure again.
    expectAudible(after('walk', 1.7));
    expect(audio.layer.director.currentEnclosure.isolationDb).toBe(0);
    // Losing terrain coverage after a valid sample must not turn the volume back up.
    expectQuiet(after('fly', 3200));
    // A single missing sample after climbing must not restart a loud ground loop, even for
    // the director's condition hysteresis interval.
    audio.update({ nowMs, mode: 'fly', position: [0, 3200, 0] });
    expectQuiet(audio.layer.director.voices().map((voice) => voice.sound));
    expectQuiet(after('fly'));
    expectQuiet(after('fly', Number.NaN));
    audio.dispose();
  });

  it('replaces birdsong with rain while it rains and brings the birds back after', async () => {
    const audio = await createEarthAudio(packs, renderer, { onWarning: () => {} });
    if (!audio) throw new Error('no audio');
    let nowMs = 0;
    // Step past the 4 s ambience fades, as frames would, then report what is still playing.
    const after = (ms: number, weather: WeatherData) => {
      for (const end = nowMs + ms; nowMs < end; nowMs += 250)
        audio.update({
          nowMs,
          mode: 'walk',
          position: [0, 1.7, 0],
          heightAboveGround: 1.7,
          weather,
        });
      return audio.layer.director.voices().map((v) => v.sound);
    };
    const sunny = after(6000, weatherProfile('sunny'));
    expect(sunny).toContain('ambience.birds');
    expect(sunny).not.toContain('ambience.rain');
    const rain = after(6000, weatherProfile('rain'));
    expect(rain).toContain('ambience.rain');
    expect(rain).not.toContain('ambience.birds');
    const cleared = after(6000, weatherProfile('sunny'));
    expect(cleared).toContain('ambience.birds');
    expect(cleared).not.toContain('ambience.rain');
    audio.dispose();
  });

  it('runs the engines the entity types declare: cars while driven, aircraft by rpm', async () => {
    const audio = await createEarthAudio(packs, renderer, { onWarning: () => {} });
    if (!audio) throw new Error('no audio');
    const world = new World({ tickRate: 60 });
    const at = (id: string, pos: [number, number, number]) => {
      const components = ENTITY_TYPES.components(id);
      components.transform = { pos, rot: [0, 0, 0, 1] };
      return components;
    };
    world.spawnRaw(at('molen.entities.vehicle.sedan', [3, 0, 0]), 'car-1');
    world.spawnRaw(at('molen.entities.vehicle.van', [-3, 0, 0]), 'van-1');
    world.spawnRaw(at('molen.entities.aircraft.p51d', [9, 0, 0]), 'aircraft-p51d');
    world.spawnRaw({ transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } }, 'world-player');
    audio.attachWorld(world);
    const playing = (nowMs: number) => {
      audio.update({ nowMs, mode: 'walk', position: [0, 1.7, 0] });
      return audio.layer.director.voices().map((v) => `${v.sound}@${v.entity}`);
    };
    // Parked cars and a cold aircraft are silent.
    expect(playing(0).filter((v) => v.includes('engine'))).toEqual([]);
    world.set('world-player', Mounted, { vehicle: 'car-1', seat: 'driver' });
    playing(100);
    expect(playing(500)).toContain('vehicle.engine.car@car-1');
    expect(playing(600)).not.toContain('vehicle.engine.diesel@van-1');
    world.set('aircraft-p51d', AircraftState, {
      ...(world.get('aircraft-p51d', AircraftState) as AircraftStateData),
      rpm: 0.6,
    });
    expect(playing(700)).toContain('aircraft.engine.piston@aircraft-p51d');
    world.remove('world-player', Mounted);
    playing(800);
    expect(playing(2000)).not.toContain('vehicle.engine.car@car-1');
    audio.dispose();
  });
});
