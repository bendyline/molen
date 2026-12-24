import { type Pack, packFromFiles } from '@bendyline/molen-pack';
import { createMapOverrideSet } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { loadEarthContent } from '../src/client/content';
import { readEarthDioramaScenes } from '../src/client/diorama-scenes';
import { EarthDioramaDirector, type EarthDioramaSpec } from '../src/client/dioramas';
import {
  bindMapOverrideEntities,
  EARTH_OVERRIDE_FEATURES,
  type EarthOverride,
  validateEarthOverride,
} from '../src/client/overrides';

const visuals = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('@bendyline/molen-dioramas/client', async (original) => ({
  ...(await original<typeof import('@bendyline/molen-dioramas/client')>()),
  createDioramaVisual: visuals.create,
}));

const json = (value: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(value));
const BOUNDS = { min: [-5, -2, -5], max: [5, 8, 5] };
const ride = {
  format: 'molen/scene@3',
  name: 'Ride',
  entities: [
    { id: 'config', components: { vars: { speed: 1 } } },
    { id: 'hub', components: { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } } },
  ],
};
const show = {
  format: 'molen/scene@3',
  name: 'Show',
  entities: [],
  scripts: [{ id: 'show', path: 'scripts/show.js', config: { color: 'red' } }],
};

/** A pack laid out as content/dioramas builds the molen.dioramas pack. */
function dioramasPack(id = 'molen.dioramas', extra: Record<string, unknown> = {}): Promise<Pack> {
  return packFromFiles(
    [
      { path: 'dist/ride/scene.json', bytes: json({ ...ride, ...extra }) },
      { path: 'dist/ride/bounds.json', bytes: json(BOUNDS) },
      { path: 'dist/show/scene.json', bytes: json(show) },
      { path: 'dist/show/bounds.json', bytes: json(BOUNDS) },
      { path: 'dist/show/scripts/show.js', bytes: new TextEncoder().encode('// show') },
      { path: 'dist/lonely/scene.json', bytes: json(ride) },
      { path: 'dist/placements.json', bytes: json({ placements: [{ id: 'demo' }] }) },
    ],
    {
      id,
      version: '0.0.1',
      provides: {
        scenes: ['dist/ride/scene.json', 'dist/show/scene.json', 'dist/lonely/scene.json'],
        'diorama-bounds': ['dist/ride/bounds.json', 'dist/show/bounds.json'],
        'diorama-placements': ['dist/placements.json'],
      },
    },
  );
}

describe('diorama scenes of the open content packs', () => {
  it('lists every scene by ref, tells data-only from scripted, and never reads the placements', async () => {
    const pack = await dioramasPack();
    const readJson = vi.spyOn(pack, 'readJson');
    const warnings: string[] = [];
    const content = await loadEarthContent([pack], {
      stylePack: false,
      onWarning: (message) => warnings.push(message),
    });
    expect(content.dioramaScenes).toEqual(['ride', 'show']);
    expect(content.dataDioramaScenes).toEqual(['ride']);
    // A scene without bounds beside it is left out, and said so.
    expect(warnings.some((message) => /lonely.*no bounds/.test(message))).toBe(true);
    expect(readJson.mock.calls.map((call) => call[0])).not.toContain('dist/placements.json');
    const definition = await content.dioramaScene('ride', { config: { speed: 3 } });
    expect(definition.scene.name).toBe('Ride');
    expect(definition.bounds).toEqual(BOUNDS);
    expect(definition.config).toEqual({ speed: 3 });
    // A scripted scene comes with its scripts read in, as inline code.
    const scripted = await content.dioramaScene('molen.dioramas/show');
    expect(scripted.scene.scripts?.[0]).toMatchObject({ id: 'show', code: '// show' });
    expect(scripted.scene.scripts?.[0]?.path).toBeUndefined();
    await expect(content.dioramaScene('nowhere')).rejects.toThrow(/no diorama scene "nowhere"/);
  });

  it('refuses a scripted scene before reading its scripts when scripts are not allowed', async () => {
    const pack = await dioramasPack();
    const readText = vi.spyOn(pack, 'readText');
    const catalog = await readEarthDioramaScenes([pack]);
    await expect(catalog.load('show', { allowScripts: false })).rejects.toThrow(
      /has scripts.*allowScripts: false/,
    );
    expect(readText.mock.calls.map((call) => call[0])).not.toContain('dist/show/scripts/show.js');
    expect((await catalog.load('ride', { allowScripts: false })).scene.name).toBe('Ride');
  });

  it('answers a short ref from the first pack, and <pack id>/<name> from that pack', async () => {
    const first = await dioramasPack('host.rides', { name: 'Host ride' });
    const second = await dioramasPack();
    const catalog = await readEarthDioramaScenes([first, second]);
    expect(catalog.refs).toEqual(['ride', 'show']);
    expect((await catalog.load('ride')).scene.name).toBe('Host ride');
    expect((await catalog.load('molen.dioramas/ride')).scene.name).toBe('Ride');
    expect(catalog.find('host.rides/show')).toEqual({ scripted: true });
    expect(catalog.find('other.pack/ride')).toBeUndefined();
  });
});

describe('scenes by ref in an Earth view', () => {
  const frame = () => ({
    root: new THREE.Group(),
    camera: new THREE.PerspectiveCamera(),
    position: [0, 10, 0] as [number, number, number],
    dt: 0.1,
    timeMs: 0,
    toWorld: (): [number, number] => [0, 0],
    groundHeight: (): number => 0,
  });
  const at = (id: string, extra: Partial<EarthDioramaSpec>): EarthDioramaSpec => ({
    id,
    latitude: 0,
    longitude: 0,
    ...extra,
  });

  it('plays a ref from the content packs, the host resolver first, with its config', async () => {
    visuals.create.mockReset();
    visuals.create.mockImplementation(() => ({ update: vi.fn(), dispose: vi.fn() }));
    const content = await loadEarthContent([await dioramasPack()], { stylePack: false });
    const own = {
      scene: { format: 'molen/scene@3' as const, name: 'Own', entities: [] },
      bounds: { min: [-1, -1, -1], max: [1, 1, 1] } as never,
    };
    const scenes = vi.fn(async (ref: string) => (ref === 'own' ? own : undefined));
    const errors = vi.fn();
    const director = new EarthDioramaDirector(
      { content, scenes, maxActive: 4, allowScripts: false },
      errors,
    );
    expect(director.scenes()).toEqual(['ride']);
    director.add(at('a', { ref: 'ride', config: { speed: 2 } }));
    director.add(at('b', { ref: 'own', config: { colour: 'blue' } }));
    director.add(at('c', { ref: 'show' }));
    director.add(at('d', { ref: 'missing' }));
    director.update(frame());
    await vi.waitFor(() => expect(director.status('a')).toBe('playing'));
    await vi.waitFor(() => expect(director.status('b')).toBe('playing'));
    await vi.waitFor(() => expect(director.status('c')).toBe('failed'));
    await vi.waitFor(() => expect(director.status('d')).toBe('failed'));
    const created = new Map(
      visuals.create.mock.calls.map((call) => [call[1].id as string, call] as const),
    );
    expect(created.get('a')?.[0]).toMatchObject({ scene: { name: 'Ride' }, config: { speed: 2 } });
    expect(created.get('b')?.[0]).toMatchObject({
      scene: { name: 'Own' },
      config: { colour: 'blue' },
    });
    // The visual is told not to run scripts either.
    expect(created.get('a')?.[2]).toMatchObject({ allowScripts: false });
    expect(errors.mock.calls.map((call) => [call[1], String(call[0])])).toEqual(
      expect.arrayContaining([
        ['c', expect.stringMatching(/has scripts.*allowScripts: false/)],
        ['d', expect.stringMatching(/no diorama scene "missing"/)],
      ]),
    );
    expect(scenes).toHaveBeenCalledWith('own', expect.any(AbortSignal));
    // Scripts allowed: every scene is listed. No content: none.
    expect(new EarthDioramaDirector({ content }, vi.fn()).scenes()).toEqual(['ride', 'show']);
    expect(new EarthDioramaDirector({}, vi.fn()).scenes()).toEqual([]);
    director.dispose();
  });

  it('needs exactly one of a loader and a ref', () => {
    const director = new EarthDioramaDirector({}, vi.fn());
    expect(() => director.add(at('x', {}))).toThrow(/load or a ref/);
    expect(() => director.add(at('y', { ref: 'ride', load: async () => ({}) as never }))).toThrow(
      /load or a ref/,
    );
    expect(() => director.add(at('z', { ref: 'ride', config: [] as never }))).toThrow(/config/);
    director.dispose();
  });
});

describe('overrides with scenes by ref', () => {
  const NEEDLE: [number, number] = [-122.3493, 47.62051];
  const lot = (extra: Partial<EarthOverride> = {}): EarthOverride => ({
    id: 'lot',
    area: { center: NEEDLE, size: [80, 60] },
    ...extra,
  });

  it('reports the features a host composes for', () => {
    expect(EARTH_OVERRIDE_FEATURES).toEqual({
      sceneRefs: true,
      ground: true,
      paths: true,
      modelGround: true,
      maxProps: 1024,
      boxProps: true,
      boards: true,
      boardGraphics: true,
      wallBoards: true,
      groundWander: true,
      modelGroundCutout: true,
      modelWater: true,
      pitches: true,
      sceneGroundLift: true,
      corridors: true,
    });
    expect(Object.isFrozen(EARTH_OVERRIDE_FEATURES)).toBe(true);
  });

  it('checks a scene by ref as plain data, and a scene needs one of ref and load', () => {
    expect(
      validateEarthOverride(
        lot({
          scene: {
            ref: 'ferris-wheel',
            config: { speed: 2, palette: ['#fff'], nested: { on: true } },
            position: [10, 0],
            yaw: 0.2,
            groundFootprint: [12, 6],
            groundLift: 0,
            enterDistance: 300,
            exitDistance: 400,
            holdDistance: 1200,
          },
        }),
      ),
    ).toEqual({ ok: true });
    expect(validateEarthOverride(lot({ scene: { ref: 'molen.dioramas/carousel' } }))).toEqual({
      ok: true,
    });
    const load = async () => ({}) as never;
    const cases: Array<[RegExp, EarthOverride['scene']]> = [
      [/ref or a load/, {}],
      [/ref or a load/, { ref: 'ferris-wheel', load }],
      [/scene.ref/, { ref: 'Ferris Wheel' }],
      [/scene.config/, { ref: 'ride', config: { at: Number.NaN } }],
      [/scene.config/, { ref: 'ride', config: { when: new Date() } as never }],
      [/scene.position/, { ref: 'ride', position: [1] as never }],
      [/scene.groundFootprint/, { ref: 'ride', groundFootprint: [0, 4] }],
      [/scene.groundLift/, { ref: 'ride', groundLift: -0.1 }],
      [/scene.groundLift/, { ref: 'ride', groundLift: Number.NaN }],
      [/exitDistance/, { ref: 'ride', enterDistance: 300, exitDistance: 200 }],
      [/holdDistance/, { ref: 'ride', exitDistance: 400, holdDistance: 300 }],
      [/scene.load/, { load: 'scene.json' as never }],
    ];
    for (const [message, scene] of cases) {
      const result = validateEarthOverride(lot({ scene }));
      expect(result.ok, String(message)).toBe(false);
      expect(result.ok === false ? result.error : '').toMatch(message);
      expect(result.ok === false ? result.error : '').toMatch(/map override "lot"/);
    }
  });

  it('registers a scene by ref with its config, and replaces it when either changes', () => {
    const set = createMapOverrideSet<EarthOverride>([
      lot({ scene: { ref: 'ride', config: { speed: 1 }, holdDistance: 900 } }),
    ]);
    const added: EarthDioramaSpec[] = [];
    const removed: string[] = [];
    const binding = bindMapOverrideEntities(set, {
      dioramas: {
        add: (spec) => {
          added.push(spec);
        },
        remove: (id) => {
          removed.push(id);
        },
      },
    });
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({
      id: 'lot/scene',
      ref: 'ride',
      config: { speed: 1 },
      holdDistance: 900,
    });
    expect(added[0]?.load).toBeUndefined();
    set.set(lot({ scene: { ref: 'ride', config: { speed: 1 }, holdDistance: 900 } }));
    expect(added).toHaveLength(1);
    set.set(lot({ scene: { ref: 'ride', config: { speed: 2 } } }));
    expect(removed).toEqual(['lot/scene']);
    expect(added.at(-1)).toMatchObject({ ref: 'ride', config: { speed: 2 } });
    set.set(lot({ scene: { ref: 'carousel' } }));
    expect(added.at(-1)).toMatchObject({ ref: 'carousel' });
    expect(added.at(-1)?.config).toBeUndefined();
    binding.dispose();
  });
});
