import { readFile } from 'node:fs/promises';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { createGlyphAtlasSet, type StorefrontSign } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { normalizeBusinessName } from '../src/kernel/business-names';
import { businessHours, OPEN_SIGN_SHARE, signNightShares } from '../src/kernel/businesses';
import { createPlacesContent } from '../src/kernel/places';
import { projectWgs84 } from '../src/kernel/projection';
import { roadsideBoards } from '../src/kernel/roadside-boards';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { createSignage, fictionalNumber } from '../src/kernel/signage';
import type { SignageDoc, SignageProfile } from '../src/kernel/signage-schema';
import { loadDefaultPack, loadNamedPlacesDocs } from './helpers/pack';

const json = async <T>(path: string): Promise<T> =>
  JSON.parse(await readFile(new URL(`../../../${path}`, import.meta.url), 'utf8')) as T;
const signageDoc = await json<SignageDoc>('content/earth/businesses/signage.json');
const advertisersDoc = await json<{ advertisers: { name: string }[] }>(
  'content/earth/businesses/advertisers.json',
);
const world = await json<{ regions: { id: string }[] }>('content/earth/world.atlas.json');
const docs = {
  ...(await loadNamedPlacesDocs()),
  signage: signageDoc,
  advertisers: advertisersDoc,
};
const places = createPlacesContent(docs);
const signage = places.signage;
if (signage === undefined || places.signs === undefined) throw new Error('expected signage');
const pack = await loadDefaultPack();

const at = (lon: number, lat: number, region?: string): string => {
  const [x, z] = projectWgs84(lon, lat);
  return signage.at(region, x, z, 1).id;
};

describe('regional signage', () => {
  it('binds every architectural region, or leaves it to the default on purpose', () => {
    const ids = world.regions.map((region) => region.id);
    expect(Object.keys(signageDoc.bindings).filter((id) => !ids.includes(id))).toEqual([]);
    // Pacific islands keep the neutral default: nothing was checked there.
    expect(ids.filter((id) => !Object.hasOwn(signageDoc.bindings, id)).sort()).toEqual([
      'library.fiji',
      'library.melanesia',
      'library.pacific',
      'library.remote_islands',
    ]);
    for (const profile of Object.values(signageDoc.profiles))
      expect(profile.notes.length, profile.title).toBeGreaterThan(40);
  });

  it('takes an area before its region, and the region before the default', () => {
    expect(at(135.768, 35.004, 'jp')).toBe('kyoto');
    expect(at(135.5013, 34.6687, 'jp')).toBe('east_asian_dense');
    expect(at(-157.86, 21.31, 'us.hawaii')).toBe('no_billboards');
    expect(at(-73.21, 44.48, 'us.northeast')).toBe('no_billboards');
    expect(at(-71.06, 42.36, 'us.northeast')).toBe('north_american');
    expect(at(114.17, 22.3, 'library.china')).toBe('hong_kong');
    expect(at(116.4, 39.9, 'library.china')).toBe('chinese');
    expect(at(77.21, 28.61, 'library.south_asia')).toBe('lutyens_delhi');
    expect(at(77.31, 28.67, 'library.south_asia')).toBe('south_asian');
    expect(at(-46.63, -23.55, 'library.brazil')).toBe('clean_city');
    // The Strip and Fremont Street sign as Las Vegas does; the rest of the valley as the region.
    expect(at(-115.172, 36.11, 'us.california')).toBe('las_vegas');
    expect(at(-115.143, 36.17, 'us.california')).toBe('las_vegas');
    expect(at(-115.28, 36.2, 'us.california')).toBe('north_american');
    expect(at(178.4, -18.1, 'library.fiji')).toBe('neutral');
    expect(at(0, 0)).toBe('neutral');
  });

  it('draws telephone numbers only from the ranges set aside for fiction', () => {
    const shapes: Record<string, RegExp> = {
      nanp: /^555-01\d\d$/,
      arcep: /^01 99 00 \d\d \d\d$/,
      bnetza: /^030 23125 \d{3}$/,
    };
    expect(Object.keys(signageDoc.phones ?? {}).sort()).toEqual(Object.keys(shapes).sort());
    for (const [id, phone] of Object.entries(signageDoc.phones ?? {}))
      for (let i = 0; i < 50; i++)
        expect(fictionalNumber(phone, `seed:${i}`)).toMatch(shapes[id] as RegExp);
  });

  it('can set every line of copy, every advertiser and every icon it names', async () => {
    const latin = await json('content/earth/fonts/signs.glyphs.json');
    const kyoto = await json('content/glyphs-kyoto/glyphs/kyoto.glyphs.json');
    const set = createGlyphAtlasSet([latin, kyoto]);
    const missing: string[] = [];
    const check = (text: string | undefined, font: string): void => {
      if (text !== undefined && set.faceFor(text, font) === undefined) missing.push(text);
    };
    for (const lines of Object.values(signageDoc.copy ?? {}))
      for (const line of lines) {
        check(line.text, 'bold');
        check(line.second, 'sans');
        if (line.icon !== undefined && set.icon(line.icon) === undefined) missing.push(line.icon);
      }
    for (const line of Object.values(signageDoc.vacant ?? {})) {
      check(line.text, 'bold');
      check(line.second, 'sans');
    }
    for (const advertiser of signage.advertisers) {
      check(advertiser.name, advertiser.font ?? 'bold');
      for (const slogans of Object.values(advertiser.slogans))
        for (const slogan of slogans) check(slogan, 'sans');
      if (advertiser.icon !== undefined && set.icon(advertiser.icon) === undefined)
        missing.push(advertiser.icon);
    }
    expect(missing).toEqual([]);
  });

  it('invents advertisers from the publisher’s own marks, never a catalogued business', () => {
    const aliases = new Set(
      places.businesses.profiles.flatMap((profile) => profile.aliases.map(normalizeBusinessName)),
    );
    for (const advertiser of signage.advertisers) {
      expect(advertiser.name).toMatch(/^(Bendy|Molen|Qualla) /);
      expect(aliases.has(normalizeBusinessName(advertiser.name)), advertiser.name).toBe(false);
    }
  });
});

const geom: TileGeometry = {
  level: 15,
  x: 0,
  z: 0,
  originX: 0,
  originZ: 0,
  size: 1000,
  metersPerUnit: 1,
  levelBelowMax: 0,
};
/** A primary road across the tile on commercial land, and a shop set back from it. */
function strip(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation = [
    {
      class: 'major_road',
      subclass: 'primary',
      name: 'Main Street',
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
    },
  ];
  tile.landcover = [
    {
      class: 'commercial',
      polygons: [
        {
          outer: [
            [0, 0.3],
            [1, 0.3],
            [1, 0.7],
            [0, 0.7],
          ],
        },
      ],
    },
  ];
  tile.buildings = [
    {
      id: 7,
      class: 'building',
      height: 6,
      polygons: [
        {
          outer: [
            [0.4, 0.55],
            [0.44, 0.55],
            [0.44, 0.59],
            [0.4, 0.59],
          ],
        },
      ],
    },
  ];
  tile.pois = [{ id: 7, class: 'restaurant', name: 'Fat Hen', point: [0.42, 0.57] }];
  return tile;
}
const profile = (id: string): SignageProfile => signageDoc.profiles[id] as SignageProfile;
const boards = (id: string, tile = strip(), g = geom) =>
  semanticTileToBatch(tile, g, {
    pack,
    places: { ...places, signage: { ...signage, at: () => ({ id, profile: profile(id) }) } },
  }).boards ?? [];

describe('roadside boards', () => {
  it('stands boards along a main road where the region has them, the same each time', () => {
    const first = boards('north_american');
    expect(first.filter((board) => board.identity.startsWith('board:')).length).toBeGreaterThan(0);
    expect(boards('north_american')).toEqual(first);
    for (const board of first) {
      expect(board.at[0]).toBeGreaterThan(0);
      expect(board.at[1]).not.toBeCloseTo(500, 0);
    }
  });

  it('turns a board to the traffic, or square to the road, as its kind stands', () => {
    // The strip's road runs along +x. A board facing traffic stands across it, its first face
    // turned toward the road on whichever side it stands; one facing the road stands square to it.
    const stood = (facing: 'road' | 'traffic') => {
      const custom = structuredClone(profile('north_american'));
      for (const kind of custom.roadside?.boards ?? []) kind.facing = facing;
      return (
        semanticTileToBatch(strip(), geom, {
          pack,
          places: {
            ...places,
            signage: { ...signage, at: () => ({ id: 'north_american', profile: custom }) },
          },
        }).boards ?? []
      ).filter((board) => board.identity.startsWith('board:north_american:'));
    };
    const across = stood('traffic');
    expect(across.length).toBeGreaterThan(0);
    for (const board of across) {
      expect(Math.abs(Math.sin(board.yaw))).toBeGreaterThan(0.9);
      expect(Math.cos(board.yaw) * (500 - board.at[1])).toBeGreaterThan(0);
    }
    const square = stood('road');
    expect(square.length).toBeGreaterThan(0);
    for (const board of square) expect(Math.abs(Math.cos(board.yaw))).toBeCloseTo(1, 6);
    // The region's own boards stand to the traffic.
    expect(
      boards('north_american').filter((board) =>
        board.identity.startsWith('board:north_american:'),
      ),
    ).toEqual(across);
  });

  it('stands none where the law has none, and none without names on signs', () => {
    for (const id of ['no_billboards', 'kyoto', 'clean_city', 'hong_kong'])
      expect(boards(id).filter((board) => board.identity.startsWith('board:'))).toEqual([]);
    const generic = createPlacesContent({ ...docs, signNames: 'generic' });
    expect(generic.signage).toBeUndefined();
    expect(semanticTileToBatch(strip(), geom, { pack, places: generic }).boards).toBeUndefined();
  });

  it('gives a place only the map’s facts, and an invented one only fictional numbers', () => {
    const names = new Set(
      semanticTileToBatch(strip(), geom, { pack, places })
        .buildings.flatMap((building) => building.storefronts ?? [])
        .flatMap((front) => (front.sign !== undefined ? [front.sign.text] : [])),
    );
    let directions = 0;
    for (const id of Object.keys(signageDoc.profiles))
      for (const board of boards(id))
        for (const face of board.faces) {
          const foot = face.foot?.text;
          if (foot !== undefined && /[←↑→]$/u.test(foot)) {
            // A place: its own name, no slogan, and under it only its street and the way to it.
            directions++;
            expect(names.has(face.text ?? '')).toBe(true);
            expect(face.second).toBeUndefined();
            expect(foot).toMatch(/^(Main Street · )?[\d.]+ (m|km|ft|mi|yds) [←↑→]$/u);
          } else if (foot !== undefined)
            expect(foot).toMatch(/^(555-01\d\d|01 99 00 \d\d \d\d|030 23125 \d{3})$/);
          // A store's own pole sign carries its name in its own look, and nothing else.
          if (board.identity.startsWith('pylon:')) {
            expect(names.has(face.text ?? '')).toBe(true);
            expect(face.foot).toBeUndefined();
          }
        }
    expect(directions).toBeGreaterThan(0);
  });

  it('is owned by one tile where neighbouring tiles share a road', () => {
    const tile = strip();
    const left = roadsideBoards({
      tile,
      geom,
      buildings: [],
      signage,
      at: { id: 'north_american', profile: profile('north_american') },
      glyphs: places.signs?.glyphs as never,
    });
    // The same road seen from the tile to the east: the boards it stands are its own.
    const east: TerrainSemanticTile = {
      ...tile,
      transportation: [
        {
          ...tile.transportation[0],
          lines: [
            [
              [-1, 0.5],
              [1, 0.5],
            ],
          ],
        } as never,
      ],
      buildings: [],
      pois: [],
    };
    const right = roadsideBoards({
      tile: east,
      geom: { ...geom, x: 1, originX: 1000 },
      buildings: [],
      signage,
      at: { id: 'north_american', profile: profile('north_american') },
      glyphs: places.signs?.glyphs as never,
    });
    const names = new Set(left.map((board) => board.identity));
    expect(right.some((board) => names.has(board.identity))).toBe(false);
  });

  it('stands a mapped billboard where the map has one, and keeps seeded ones clear of it', () => {
    const tile = strip();
    tile.pois = [
      ...(tile.pois ?? []),
      { class: 'unknown', point: [0.2, 0.52], tags: { advertising: 'billboard' } },
    ];
    const kept = boards('no_billboards', tile);
    expect(kept.some((board) => board.identity.startsWith('board:mapped:'))).toBe(true);
    const all = boards('north_american', tile);
    const mapped = all.find((board) => board.identity.startsWith('board:mapped:'));
    expect(mapped?.mount).toBe('posts');
    for (const board of all)
      if (board !== mapped && board.identity.startsWith('board:'))
        expect(
          Math.hypot(board.at[0] - (mapped?.at[0] ?? 0), board.at[1] - (mapped?.at[1] ?? 0)),
        ).toBeGreaterThanOrEqual(60);
  });

  it('makes a mapped screen a screen of three slides, and a shop’s pole sign lit from inside', () => {
    const tile = strip();
    tile.pois = [
      ...(tile.pois ?? []),
      { class: 'unknown', point: [0.2, 0.52], tags: { advertising: 'screen' } },
    ];
    const all = boards('north_american', tile);
    const screen = all.find((board) => board.identity.startsWith('board:mapped:'));
    expect(screen?.light).toBe('screen');
    expect(screen?.slides).toHaveLength(2);
    // Its slides are other faces than its first.
    expect(
      new Set([screen?.faces[0], ...(screen?.slides ?? [])].map((f) => JSON.stringify(f))).size,
    ).toBeGreaterThan(1);
    for (const board of all) {
      if (board.identity.startsWith('pylon:')) expect(board.light).toBe('back');
      // Only screens carry slides.
      if (board.light !== 'screen') expect(board.slides).toBeUndefined();
    }
  });
});

describe('storefront signage by region', () => {
  const named = (id: string) =>
    semanticTileToBatch(strip(), geom, {
      pack,
      places: { ...places, signage: { ...signage, at: () => ({ id, profile: profile(id) }) } },
    }).buildings.flatMap((building) => building.storefronts ?? []);
  it('ranks storefronts and turns some projecting signs tall where the region does', () => {
    const fronts = named('hong_kong');
    expect(fronts.every((front) => front.rank !== undefined)).toBe(true);
    const unsigned = createPlacesContent({ ...docs, signage: undefined, advertisers: undefined });
    const plain = semanticTileToBatch(strip(), geom, { pack, places: unsigned }).buildings.flatMap(
      (building) => building.storefronts ?? [],
    );
    // Without signage nothing is ranked, and no sign is changed.
    expect(plain.every((front) => front.rank === undefined)).toBe(true);
    const namer = places.signs;
    const business = places.businesses.resolve({ class: 'restaurant', name: 'Fat Hen' });
    if (namer === undefined || business === undefined) throw new Error('expected a namer');
    const tall = namer.sign({ name: 'Fat Hen', class: 'restaurant' }, business, {
      projecting: 4,
      vertical: 1,
    })?.sign as StorefrontSign;
    expect(tall.blade?.form).toBe('vertical');
    expect(
      namer.sign({ name: 'Fat Hen', class: 'restaurant' }, business, { projecting: 0 })?.sign.blade,
    ).toBeUndefined();
  });

  it('lights mounted names by the night shares of a profile, and leaves them alone without', () => {
    const letters = { style: 'letters' as const };
    const keys = Array.from({ length: 200 }, (_, i) => `node/${i}`);
    expect(signNightShares(letters, 'node/1', undefined)).toEqual({});
    // Boards keep the engine's choice: only mounted letters take the shares.
    expect(signNightShares({ style: 'cabinet' }, 'node/1', { neon: 1, animated: 1 })).toEqual({});
    for (const key of keys) {
      const all = signNightShares(letters, key, { neon: 1, animated: 1 });
      expect(all.light).toBe('neon');
      expect(['blink', 'pulse']).toContain(all.effect);
      expect(signNightShares(letters, key, { neon: 0, animated: 0 })).toEqual({
        light: 'letters',
        effect: 'neon',
      });
    }
    // A share is a share: about 70% neon at 0.7, the same each time.
    const neon = keys.filter(
      (key) => signNightShares(letters, key, { neon: 0.7 }).light === 'neon',
    );
    expect(neon.length / keys.length).toBeGreaterThan(0.6);
    expect(neon.length / keys.length).toBeLessThan(0.8);
    // Without signage night the storefronts carry no light or effect of their own.
    const plain = semanticTileToBatch(strip(), geom, { pack, places })
      .buildings.flatMap((building) => building.storefronts ?? [])
      .flatMap((front) => (front.sign !== undefined ? [front.sign] : []));
    expect(plain.some((sign) => sign.light !== undefined || sign.effect !== undefined)).toBe(false);
  });

  it('gives a named storefront its business hours, and OPEN signs only where they read', () => {
    // The fixture's one restaurant keeps a restaurant's hours on its name sign.
    for (const id of ['north_american', 'kyoto'])
      for (const front of named(id))
        if (front.sign !== undefined) expect(front.sign.hours).toBe('restaurant');
    // OPEN signs are English words: none where the signage's copy is in another language.
    expect(named('kyoto').some((front) => front.open !== undefined)).toBe(false);
    expect(businessHours('restaurant', 'bar')).toBe('nightlife');
    expect(businessHours('restaurant', 'fast_food')).toBe('fastFood');
    expect(businessHours('cafe', 'cafe')).toBe('cafe');
    expect(businessHours('mall', undefined)).toBe('retail');
    expect(businessHours('shop', 'fuel')).toBe('allHours');
    // Casinos and hotels never close; clubs and theatres keep the evening.
    expect(businessHours('casino', 'casino')).toBe('allHours');
    expect(businessHours('hotel', 'motel')).toBe('allHours');
    expect(businessHours('nightlife', 'nightclub')).toBe('nightlife');
    expect(businessHours('theatre', 'cinema')).toBe('nightlife');
    // About a third of small shops hang one, the same each time.
    expect(OPEN_SIGN_SHARE).toBeGreaterThan(0.2);
    expect(named('north_american')).toEqual(named('north_american'));
  });

  it('refuses a profile, binding or phone it does not know', () => {
    const broken = structuredClone(signageDoc);
    broken.bindings.jp = 'tokyo';
    expect(() => createSignage(broken)).toThrow(/unknown profile/);
    const phone = structuredClone(signageDoc);
    (phone.profiles.british as SignageProfile).content = { phone: 'ofcom' };
    expect(() => createSignage(phone)).toThrow(/unknown phone/);
  });
});
