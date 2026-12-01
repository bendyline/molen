import { readFile } from 'node:fs/promises';
import {
  buildSignMesh,
  createGlyphAtlasSet,
  type SignPlacement,
  type StorefrontSign,
} from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { createPlacesContent } from '../src/kernel/places';
import type { SignLooksDoc } from '../src/kernel/sign-looks-schema';
import { createSignNamer, type SignNamer } from '../src/kernel/sign-names';
import { loadNamedPlacesDocs } from './helpers/pack';

const docs = await loadNamedPlacesDocs();
const places = createPlacesContent(docs);
const shipped = places.signs;
if (shipped === undefined) throw new Error('expected a sign namer');
const kyoto = JSON.parse(
  await readFile(
    new URL('../../../content/glyphs-kyoto/glyphs/kyoto.glyphs.json', import.meta.url),
    'utf8',
  ),
);

/** One palette, one lettering and one style, so a test reads exactly what it set. */
function namer(
  family: Partial<SignLooksDoc['families']['restaurant']> = {},
  rest: Partial<SignLooksDoc> = {},
  glyphs = shipped?.glyphs,
): SignNamer {
  const one = {
    palettes: [{ plate: '#f4efe4', ink: '#1f5a46' }],
    lettering: [
      {
        font: 'script',
        case: 'title' as const,
        second: { font: 'sans', case: 'upper' as const, letterSpacing: 0.14, rules: true },
      },
    ],
    styles: ['framed' as const],
    icons: 1,
    blades: 1,
    ...family,
  };
  const looks: SignLooksDoc = {
    format: 'molen/sign-looks@2',
    version: 1,
    families: { restaurant: one, cafe: one, shop: one, pharmacy: one },
    icons: shipped?.looks.icons ?? [],
    descriptors: shipped?.looks.descriptors ?? [],
    ...rest,
  };
  if (glyphs === undefined) throw new Error('expected glyphs');
  return createSignNamer(looks, glyphs, places.businesses, places.landmarks.definitions);
}

function sign(from: SignNamer, name: string, kind = 'restaurant'): StorefrontSign | undefined {
  const business = places.businesses.resolve({ class: kind, name });
  if (business === undefined) throw new Error(`not a business: ${name}`);
  return from.sign({ name, class: kind }, business)?.sign;
}

describe('sign looks', () => {
  it('sets a descriptor apart on a second line, after the name or before it', () => {
    const n = namer();
    expect(sign(n, 'Lee’s Kitchen')).toMatchObject({
      text: 'Lee’s',
      font: 'script',
      style: 'framed',
      second: { text: 'KITCHEN', font: 'sans', letterSpacing: 0.14, rules: true },
    });
    expect(sign(n, 'Joe’s Bar & Grill')).toMatchObject({
      text: 'Joe’s',
      second: { text: 'BAR & GRILL' },
    });
    expect(sign(n, 'Shake & Stack Burgers')).toMatchObject({
      text: 'Shake & Stack',
      second: { text: 'BURGERS' },
    });
    expect(sign(n, 'Samir’s Mediterranean Grill')).toMatchObject({
      text: 'Samir’s',
      second: { text: 'MEDITERRANEAN GRILL' },
    });
    expect(sign(n, 'Pizzeria Pulcinella')).toMatchObject({
      text: 'Pulcinella',
      second: { text: 'PIZZERIA', above: true },
    });
    // Not where it would leave no name, a name on a dangling word, or a short name in pieces.
    for (const whole of [
      'Bar & Grill',
      'House of Pizza',
      'The Coffee Shop',
      'Café de Flore',
      'Pho Bac',
      'The Pink Door',
    ])
      expect(sign(n, whole)).toMatchObject({ text: whole });
    for (const whole of ['Bar & Grill', 'House of Pizza', 'Pho Bac', 'Takos & Beer'])
      expect(sign(n, whole)?.second).toBeUndefined();
    // A lettering without a second line never splits.
    expect(sign(namer({ lettering: [{ font: 'bold' }] }), 'Lee’s Kitchen')).toMatchObject({
      text: 'Lee’s Kitchen',
    });
  });

  it('sets a name mapped in capitals in title case where the face asks for it', () => {
    const n = namer({ lettering: [{ font: 'script', case: 'title' }] });
    expect(sign(n, 'PORTAGE BAY CAFE')?.text).toBe('Portage Bay Cafe');
    expect(sign(n, 'McGinn’s Pub')?.text).toBe('McGinn’s Pub');
    expect(sign(namer({ lettering: [{ font: 'bold', case: 'upper' }] }), 'Thai Tom')?.text).toBe(
      'THAI TOM',
    );
  });

  it('shows the icon a word of the name calls for, whole words only', () => {
    const n = namer();
    const icon = (name: string, kind?: string) => sign(n, name, kind)?.icon?.name;
    expect(icon('Shake & Stack Burgers')).toBe('burger');
    expect(icon('Pagliacci Pizza')).toBe('pizza');
    expect(icon('Herkimer Coffee', 'cafe')).toBe('cup');
    // The most specific rule first: a hot dog is not a pet, a book store not a bag.
    expect(icon('Hot Dog Heaven')).toBe('hotdog');
    expect(icon('University Book Store', 'books')).toBe('book');
    expect(icon('Molly Moon’s Ice Cream')).toBe('cone');
    expect(icon('Bäckerei Müller', 'bakery')).toBe('bread');
    // "Barber" holds "bar" and "Grillparzer" holds "grill"; neither is the word.
    expect(icon('Rudy’s Barbershop', 'hairdresser')).toBe('scissors');
    expect(sign(n, 'Grillparzer Antiques', 'retail')?.icon).toBeUndefined();
    expect(sign(n, 'Bulldog News', 'retail')?.icon).toBeUndefined();
    // Travel trades: a trade's own word comes before a theme's (Sunset Travel is a plane, not a sun),
    // and a ship is a cruise, the anchor keeping boats.
    expect(icon('Sunset Travel', 'retail')).toBe('plane');
    expect(icon('Lakeside Camping Supply', 'retail')).toBe('tent');
    expect(icon('Puget Sound Cruises')).toBe('ship');
    expect(icon('Alpine Ski Shop', 'sports')).toBe('mountain');
    expect(icon('Tiki Hut')).toBe('palm');
    expect(icon('Elliott Bay Boats')).toBe('anchor');
    // With no word to go by, the place's class decides; the projecting sign always carries it.
    expect(sign(n, 'Solstice', 'cafe')?.blade).toEqual({ icon: 'cup' });
    expect(sign(n, 'Bulldog News', 'retail')?.blade).toBeUndefined();
    // A short name with no icon hangs its own name.
    expect(sign(n, 'Fat Hen', 'retail')?.blade).toEqual({});
    // A family that asks for none shows none.
    const none = namer({ icons: 0, blades: 0 });
    expect(sign(none, 'Shake & Stack Burgers')?.icon).toBeUndefined();
    expect(sign(none, 'Shake & Stack Burgers')?.blade).toBeUndefined();
  });

  it('finds words of scripts written without spaces inside a name', () => {
    const n = namer({}, {}, createGlyphAtlasSet([docs.glyphs?.[0], kyoto]));
    expect(sign(n, 'ラーメン横綱')?.icon?.name).toBe('bowl');
    expect(sign(n, '大垣書店', 'books')?.icon?.name).toBe('book');
    // The Latin faces alone cannot set these names: they keep their descriptor signs.
    expect(sign(namer(), 'ラーメン横綱')).toBeUndefined();
  });

  it('never draws a red cross on a light plate', () => {
    const red = namer({ palettes: [{ plate: '#f1efe9', ink: '#b8253a' }] });
    expect(sign(red, 'Corner Pharmacy', 'pharmacy')).toMatchObject({
      ink: '#b8253a',
      icon: { name: 'cross', color: '#2a7d52' },
      blade: { icon: 'cross', color: '#2a7d52' },
    });
    const accent = namer({ palettes: [{ plate: '#eef1f4', ink: '#1d4f8c', iconInk: '#c4392d' }] });
    expect(sign(accent, 'Corner Pharmacy', 'pharmacy')?.icon?.color).toBe('#2a7d52');
    // The projecting sign draws in the letter color, blue here, so it needs no change; and where
    // only the letters are red, it is the projecting sign that changes.
    expect(sign(accent, 'Corner Pharmacy', 'pharmacy')?.blade).toEqual({ icon: 'cross' });
    const redLetters = namer({
      palettes: [{ plate: '#f1efe9', ink: '#b8253a', iconInk: '#1d4f8c' }],
    });
    expect(sign(redLetters, 'Corner Pharmacy', 'pharmacy')).toMatchObject({
      icon: { name: 'cross', color: '#1d4f8c' },
      blade: { icon: 'cross', color: '#2a7d52' },
    });
    // Other icons keep the look's color, and a cross on a dark plate is no emblem.
    expect(sign(accent, 'Shake & Stack Burgers')?.icon?.color).toBe('#c4392d');
    const dark = namer({ palettes: [{ plate: '#b8253a', ink: '#ffffff' }] });
    const onDark = sign(dark, 'Corner Pharmacy', 'pharmacy');
    expect(onDark?.icon?.name).toBe('cross');
    expect(onDark?.icon?.color).toBeUndefined();
    expect(onDark?.blade).toEqual({ icon: 'cross' });
  });

  it('colors the storefront to suit the sign', () => {
    const accent = (style: 'plate' | 'framed' | 'cabinet' | 'pill' | 'letters', extra = {}) => {
      const n = namer({
        styles: [style],
        palettes: [{ plate: '#f4efe4', ink: '#1f5a46', ...extra }],
      });
      const business = places.businesses.resolve({ class: 'restaurant', name: 'Fat Hen' });
      return business && n.sign({ name: 'Fat Hen', class: 'restaurant' }, business)?.accent;
    };
    // Sign and band as one where the sign is flat or only letters; a shaped board stands out.
    expect(accent('plate')).toBe('#f4efe4');
    expect(accent('letters')).toBe('#f4efe4');
    for (const style of ['framed', 'cabinet', 'pill'] as const)
      expect(accent(style)).toBe('#1f5a46');
    expect(accent('pill', { accent: '#333333' })).toBe('#333333');
  });

  it('builds every style, the icon, the second line and the projecting sign into the mesh', () => {
    const base = { text: 'Lee’s', plate: '#f4efe4', ink: '#1f5a46', font: 'serif' };
    const build = (extra: Partial<StorefrontSign>, slot = true) => {
      const placement: SignPlacement = {
        identity: 'a',
        sign: { ...base, ...extra },
        x: 10,
        y: 4,
        z: 2,
        yaw: 0.6,
        maxWidth: 7.9,
        height: 1.26,
        ...(slot ? { blade: { side: 4.38, bottom: -0.75, top: 0.75 } } : {}),
        fallback: {
          model: 'builtin:sign.restaurant',
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
          scale: 1,
          color: [1, 1, 1],
        },
      };
      const { mesh, fallbacks } = buildSignMesh([placement], shipped.glyphs, 10);
      if (mesh === undefined) throw new Error('expected a mesh');
      expect(fallbacks).toEqual([]);
      return {
        solid: mesh.plateIndexCount / 3,
        inked: (mesh.indices.length - mesh.plateIndexCount) / 6,
        mesh,
      };
    };
    const plate = build({});
    // A board is a face and four sides; its five letters are five quads.
    expect([plate.solid, plate.inked]).toEqual([10, 5]);
    expect(build({ stripe: '#b8312f' }).solid).toBe(12);
    expect(build({ style: 'framed' }).solid).toBe(18);
    expect(build({ style: 'cabinet' }).solid).toBe(12);
    expect(build({ style: 'pill' }).solid).toBeGreaterThan(30);
    // Mounted letters have no board, and each letter stands over its shadow.
    expect([build({ style: 'letters' }).solid, build({ style: 'letters' }).inked]).toEqual([0, 10]);
    // An icon is one more quad a side; one the atlas does not draw is left out.
    expect(build({ icon: { name: 'cup' } }).inked).toBe(6);
    expect(build({ icon: { name: 'cup', side: 'both' } }).inked).toBe(7);
    expect(build({ icon: { name: 'unicorn' } }).inked).toBe(5);
    // A second line adds its letters, and rules where the name is the wider of the two.
    const second = build({ text: 'Samir’s Corner', second: { text: 'GRILL', rules: true } });
    expect([second.solid, second.inked]).toEqual([14, 14 - 1 + 5]);
    expect(second.mesh.capHeight).toBeLessThan(plate.mesh.capHeight);
    // A projecting sign draws on both faces, and only where the frontage has a place for one.
    const hung = build({ blade: { icon: 'cup' } });
    expect(hung.inked).toBe(5 + 2);
    expect(hung.solid).toBeGreaterThan(plate.solid + 20);
    expect(build({ blade: { icon: 'cup' } }, false).solid).toBe(plate.solid);
    // The board reaches out from the wall: the mesh is deeper with it than without.
    const depth = (m: typeof plate.mesh) =>
      Math.hypot(
        (m.bounds[3] as number) - (m.bounds[0] as number),
        (m.bounds[5] as number) - (m.bounds[2] as number),
      );
    expect(depth(hung.mesh)).toBeGreaterThan(depth(plate.mesh));
    // A name the atlas cannot set, in either line, leaves the storefront its model.
    const lost = buildSignMesh(
      [
        {
          ...({} as SignPlacement),
          identity: 'b',
          sign: { ...base, second: { text: '寿司' } },
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
          maxWidth: 7.9,
          height: 1.26,
          fallback: {
            model: 'builtin:sign.restaurant',
            x: 0,
            y: 0,
            z: 0,
            yaw: 0,
            scale: 1,
            color: [1, 1, 1],
          },
        },
      ],
      shipped.glyphs,
      10,
    );
    expect(lost.mesh).toBeUndefined();
    expect(lost.fallbacks).toHaveLength(1);
  });

  it('ships looks whose fonts and icons the shipped atlas holds', () => {
    const looks = shipped.looks;
    const atlas = shipped.glyphs.docs[0];
    const roles = new Set([...Object.keys(atlas?.roles ?? {}), ...Object.keys(atlas?.faces ?? {})]);
    for (const [category, family] of Object.entries(looks.families)) {
      for (const lettering of family.lettering) {
        expect(roles, `${category} font`).toContain(lettering.font);
        if (lettering.second?.font !== undefined) expect(roles).toContain(lettering.second.font);
        // A script or brush face in capitals does not read.
        if (lettering.font === 'script' || lettering.font === 'brush')
          expect(lettering.case, `${category} ${lettering.font}`).not.toBe('upper');
      }
    }
    for (const rule of looks.icons ?? [])
      expect(shipped.glyphs.icon(rule.icon), `icon ${rule.icon}`).toBeDefined();
    // Every icon the atlas draws has a rule that asks for it.
    const asked = new Set((looks.icons ?? []).map((rule) => rule.icon));
    expect(Object.keys(atlas?.icons?.glyphs ?? {}).filter((name) => !asked.has(name))).toEqual([]);
  });

  it('refuses the earlier looks format', () => {
    expect(() =>
      createSignNamer(
        { format: 'molen/sign-looks@1', version: 1, families: {} },
        shipped.glyphs,
        places.businesses,
        places.landmarks.definitions,
      ),
    ).toThrow();
  });
});
