import { readFileSync } from 'node:fs';
import {
  curve,
  evalWhen,
  mergeSoundProfiles,
  resolveSignal,
  type SignalContext,
} from '@bendyline/molen-client/audio';
import {
  audioSignalBindings,
  type SoundbankDoc,
  type SoundProfilesDoc,
  validate,
} from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { soundscapeEntryIssue, soundscapeSettlement } from '../src/client/soundscape-catalog';

const read = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(`../../../content/${path}`, import.meta.url), 'utf8')) as T;
const bank = read<SoundbankDoc>('sounds/sounds.soundbank.json');
const profilesDoc = read<SoundProfilesDoc>('sounds/sound-profiles.json');
const catalog = read<{ entries: { sound: string }[] }>('sounds/soundscape.json');
const TYPE_FILES = [
  'aircraft.types.json',
  'vehicle.types.json',
  'cycle.types.json',
  'rail.types.json',
  'transit.types.json',
  'watercraft.types.json',
];

/** The signals of one entity with these components, heard from a listener at the origin. */
function entityContext(id: string, components: Record<string, unknown>): SignalContext {
  return {
    listener: {
      position: [0, 0, 0],
      forward: [0, 0, -1],
      up: [0, 1, 0],
      speed: 0,
      distance: 0,
    },
    signals: {},
    source: {
      tick: 0,
      each: () => [],
      get: (_: string, c: string) => components[c] as never,
    },
    entity: id,
    motion: new Map(),
    occupied: new Set(),
    seconds: 0,
  } as unknown as SignalContext;
}

/** The sounds a profile, the catalog or the Earth host may play, by where they are named. */
function referencedSounds(): Map<string, string> {
  const out = new Map<string, string>();
  for (const [id, p] of Object.entries(profilesDoc.profiles)) {
    for (const layer of p.layers ?? []) {
      out.set(layer.sound, `profile ${id}/${layer.name}`);
      if (layer.triggerFrom?.sound) out.set(layer.triggerFrom.sound, `profile ${id}/${layer.name}`);
    }
    for (const key of ['horn', 'start', 'stop'] as const)
      if (p[key]) out.set(p[key] as string, `profile ${id}.${key}`);
  }
  for (const e of catalog.entries) out.set(e.sound, 'soundscape catalog');
  for (const s of [
    'street.horn.car',
    'street.horn.truck',
    'street.horn.scooter',
    'street.siren.north-america',
    'street.siren.europe',
    'street.siren.japan',
    'street.motorcycle-pass',
    'street.bus-pull-away',
    'street.dog',
    'street.crow.america',
    'street.crow.japan',
    'ambience.thunder.storm',
    'ambience.rain.roof',
    'vehicle.brake.air',
    'world.rail-crossing.north-america.457125',
    'world.rail-crossing.europe.574678',
    'world.rail-crossing.japan.872621',
  ])
    out.set(s, 'Earth host');
  return out;
}

describe('every vehicle has a voice', () => {
  it('validates the profile document', () => {
    const result = validate('sound-profiles', profilesDoc);
    expect(result.ok ? [] : result.formatted).toEqual([]);
  });

  it('builds a valid pack that provides the profiles where the client looks', () => {
    // A role the pack schema rejects fails the pack build, and the explorer keeps serving the
    // previous pack, in which no vehicle has a voice.
    const source = read<{ provides: Record<string, unknown> }>('sounds/molen-pack.source.json');
    const result = validate('pack-source', source);
    expect(result.ok ? [] : result.formatted).toEqual([]);
    expect(Object.keys(source.provides)).toEqual(
      expect.arrayContaining(['soundbank', 'sound-profiles', 'soundscape', 'birdsong']),
    );
  });

  it('matches every boardable entity type to a profile of its own family', () => {
    const set = mergeSoundProfiles([profilesDoc]);
    const unmatched: string[] = [];
    for (const file of TYPE_FILES) {
      const doc = read<{ types: Record<string, { components: Record<string, unknown> }> }>(
        `entities/types/${file}`,
      );
      for (const [id, type] of Object.entries(doc.types ?? doc)) {
        const ctx = entityContext(id, { ...type.components, renderable: { ref: id } });
        const rule = set.match.find((r) => evalWhen(r.when, ctx));
        // The explicit type lists come first; a type caught only by a generic fallback rule
        // means the generator has not seen it.
        if (!rule || !Array.isArray(rule.when['renderable.ref'])) unmatched.push(id);
      }
    }
    expect(unmatched).toEqual([]);
  });

  it('keeps every aircraft quiet when parked with its engine stopped', () => {
    // Curves hold their end values, so a gain curve that starts above rpm 0 leaves an engine loop
    // playing in a cold cockpit (the OH-6 thumped its rotor at a quarter, engine off).
    const ctx = entityContext('parked', {
      aircraftState: {
        rpm: 0,
        airspeed: 0,
        grounded: true,
        stalled: false,
        engines: [{ rpm: 0, afterburner: 0 }],
      },
      aircraftInput: { power: 0 },
    });
    const heard: string[] = [];
    for (const [id, profile] of Object.entries(profilesDoc.profiles)) {
      if (!id.startsWith('aircraft.')) continue;
      for (const layer of profile.layers ?? []) {
        if (!evalWhen(layer.when, ctx)) continue;
        let gain = layer.gain ?? 1;
        for (const b of audioSignalBindings(layer.gainFrom)) {
          const value = resolveSignal(b.signal, ctx);
          gain *= curve(b.curve, typeof value === 'number' ? value : 0);
        }
        if (gain > 0) heard.push(`${id}/${layer.name} ${gain.toFixed(3)}`);
      }
    }
    expect(heard).toEqual([]);
  });

  it('squeals and roars only on pavement, and rumbles over rough ground instead', () => {
    // On grass a car's tires slip all the time (a sedan held at full throttle sits at skid 1, its
    // wheels spinning), and the pavement squeal played there without a break; the tread's road
    // roar played there too. The kernel leaves `surfaceRoughness` out on pavement: there the
    // squeal and the roar stay and the rumble is silent.
    const gainOf = (profile: string, name: string, vehicleState: Record<string, unknown>) => {
      const ctx = entityContext('car', { vehicleState: { speed: 8, ...vehicleState } });
      (ctx.motion as Map<string, unknown>).set('car', { pos: [0, 0, 0], speed: 8, distance: 0 });
      // The road roar plays where the listener stands on mapped ground.
      (ctx.listener as { surface?: string }).surface = 'asphalt';
      const layer = profilesDoc.profiles[profile]?.layers?.find((l) => l.name === name);
      if (!layer || !evalWhen(layer.when, ctx)) return 0;
      let gain = layer.gain ?? 1;
      for (const b of audioSignalBindings(layer.gainFrom)) {
        const value = resolveSignal(b.signal, ctx);
        gain *= curve(b.curve, typeof value === 'number' ? value : 0);
      }
      return gain;
    };
    const cars = Object.entries(profilesDoc.profiles)
      .filter(([, p]) => p.layers?.some((l) => l.name === 'skid'))
      .map(([id]) => id);
    expect(cars.length).toBeGreaterThan(5);
    for (const car of cars) {
      expect(gainOf(car, 'skid', { skid: 1 }), car).toBeGreaterThan(0.5);
      expect(gainOf(car, 'skid', { skid: 1, surfaceRoughness: 0.6 }), car).toBe(0);
      expect(gainOf(car, 'rough', { skid: 1 }), car).toBe(0);
      expect(gainOf(car, 'rough', { surfaceRoughness: 0.6 }), car).toBeGreaterThan(0.2);
      // A small addition under the engine, never louder than the tires on the road at speed.
      expect(gainOf(car, 'rough', { surfaceRoughness: 1 }), car).toBeLessThan(0.6);
      const roar = gainOf(car, 'tires', {});
      expect(roar, car).toBeGreaterThan(0.2);
      expect(gainOf(car, 'tires', { surfaceRoughness: 0.2 }), car).toBeCloseTo(roar, 6);
      expect(gainOf(car, 'tires', { surfaceRoughness: 0.5 }), car).toBe(0);
    }
  });

  it('names only sounds the bank has', () => {
    const missing = [...referencedSounds()]
      .filter(([sound]) => !bank.sounds[sound])
      .map(([sound, where]) => `${sound} (${where})`);
    expect(missing).toEqual([]);
  });

  it('keeps every catalog entry well formed and every generated sound sourced', () => {
    for (const entry of catalog.entries)
      expect(soundscapeEntryIssue(entry), entry.sound).toBeUndefined();
    for (const [id, s] of Object.entries(bank.sounds)) {
      expect(s.source.license, id).toBe('CC0-1.0');
      if (s.source.site === 'molen') expect(s.source.generator, id).toMatch(/^tools\/synth\.mjs /);
      else expect(s.source.url, id).toMatch(/^https:\/\//);
    }
  });

  it('tells a city from a town, a village and open country', () => {
    expect(soundscapeSettlement({ kind: 'city', within: true })).toBe('city');
    // A large place the map calls a town is still a city.
    expect(soundscapeSettlement({ kind: 'town', population: 250_000, within: true })).toBe('city');
    expect(soundscapeSettlement({ kind: 'town', population: 20_000, within: true })).toBe('town');
    expect(soundscapeSettlement({ kind: 'village', within: true })).toBe('village');
    expect(soundscapeSettlement({ kind: 'hamlet', within: true })).toBe('village');
    // Near a city but outside it, or near nothing at all.
    expect(soundscapeSettlement({ kind: 'city', within: false })).toBe('countryside');
    expect(soundscapeSettlement(undefined)).toBe('countryside');
    expect(soundscapeEntryIssue({ ...catalog.entries[0], settlements: ['metropolis'] })).toMatch(
      /settlements/,
    );
  });
});
