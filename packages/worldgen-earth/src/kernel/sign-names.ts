/**
 * Real place names on storefront signs. A recognized place shows its name in a look with the
 * flavor of its real counterpart: a chain the catalog knows takes its descriptor sign's palette
 * and one display name for every branch; any other named place takes a palette, a lettering and
 * a style from its category's family, each chosen by its name so branches of a local chain match.
 * A name with a descriptor word (Lee's Kitchen) may set it apart on a second line, and one with a
 * word an icon rule knows (burgers, coffee) may show that icon. Names are set only in the glyph
 * atlas faces; a place whose name those faces cannot set, or that has no name, keeps its
 * descriptor sign.
 */
import { hashJson } from '@bendyline/molen-kernel/determinism';
import type { JsonValue } from '@bendyline/molen-schema';
import type { TerrainPoiFeature } from '@bendyline/molen-terrain/kernel';
import {
  type GlyphAtlasSet,
  hashString,
  type LandmarkDefinitions,
  type StorefrontSign,
} from '@bendyline/molen-worldgen/kernel';
import type { BusinessCatalog, BusinessProfile, ResolvedBusiness } from './business-catalog';
import { cleanBusinessName, isLatinText, normalizeBusinessName } from './business-names';
import {
  type SignCase,
  type SignFamily,
  type SignLine,
  type SignLook,
  type SignLooksDoc,
  validateSignLooks,
} from './sign-looks-schema';
import type { SignageStorefront } from './signage-schema';

/** A place's sign, and the color its storefront takes with it. */
export interface NamedSign {
  sign: StorefrontSign;
  /**
   * Fascia, canopy and pilaster color, where the look decides it; undefined leaves the
   * storefront its own (a chain's descriptor accent).
   */
  accent?: string;
}

export interface SignNamer {
  /** Hash of the looks, the glyph atlas set and the catalog: part of a tile's cache key. */
  readonly hash: string;
  readonly glyphs: GlyphAtlasSet;
  readonly looks: SignLooksDoc;
  /**
   * The sign for a recognized place, or undefined to keep its descriptor sign. A regional
   * `storefront` profile (`SignageStorefront`) scales how many hang a projecting sign and makes
   * some of those tall boards with the name set down them; without one, signs are as ever.
   */
  sign(
    poi: Pick<TerrainPoiFeature, 'name' | 'nameLatin' | 'class'>,
    business: ResolvedBusiness,
    storefront?: SignageStorefront,
  ): NamedSign | undefined;
}

const sameColor = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** A chain's look: its descriptor sign's palette, then the looks document's overrides. */
function chainLook(
  profile: BusinessProfile,
  definitions: LandmarkDefinitions,
  override: Partial<SignLook> | undefined,
): SignLook {
  const visual = definitions[`sign.${profile.sign}`];
  const sign = visual?.generator === 'sign' ? visual.sign : undefined;
  const base: SignLook = sign
    ? {
        plate: sign.background,
        ink: sign.foreground,
        ...(!sameColor(sign.mark, sign.background) && !sameColor(sign.mark, sign.foreground)
          ? { stripe: sign.mark }
          : {}),
        font: 'bold',
      }
    : { plate: profile.accent, ink: '#ffffff', font: 'bold' };
  return { ...base, ...override } as SignLook;
}

/** Comparison form of a word: lower case, without accents or the marks round it. */
function fold(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .replace(/[’']s$/u, 's')
    .replace(/[’']/gu, '');
}

/** Words that join descriptors (Bar & Grill) without being one. */
const JOINERS = new Set(['&', '+', 'and', 'n', 'y', 'e', 'et', 'und', 'en']);
/** Words a name cannot end on, or a remainder begin with, once a descriptor is taken away. */
const DANGLING = new Set([
  ...JOINERS,
  'of',
  'the',
  'a',
  'an',
  'at',
  'by',
  'for',
  'on',
  'in',
  'to',
  'chez',
  'sur',
  'im',
  'auf',
  'bei',
  'von',
  'van',
  'de',
  'du',
  'des',
  'da',
  'di',
  'do',
  'del',
  'della',
  'la',
  'le',
  'les',
  'el',
  'los',
  'las',
  'il',
  'lo',
  'der',
  'die',
  'das',
  'am',
  'zum',
  'zur',
]);
/** A name shorter than this stays on one line, and so does a remainder with fewer letters. */
const SPLIT_LENGTH = 10;
const SPLIT_REMAINDER = 3;
/** A second line longer than this is no longer a tag under a name. */
const SPLIT_SECOND = 22;
/** Longest name a projecting sign shows without an icon, characters. */
const BLADE_NAME = 9;

/** A script written without spaces, where a word matches anywhere in the name. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

function applyCase(text: string, mode: SignCase | undefined): string {
  if (mode === 'upper') return text.toUpperCase();
  if (mode === 'title' && text === text.toUpperCase() && text !== text.toLowerCase())
    return text
      .toLowerCase()
      .replace(
        /(^|[\s\-/&+.(])(\p{L})/gu,
        (_all, lead: string, letter: string) => lead + letter.toUpperCase(),
      );
  return text;
}

/**
 * A red cross on a light ground is a protected emblem, not a pharmacy's to show: where a look
 * would draw the cross icon so, it is drawn in the green pharmacies use instead.
 */
const CROSS_ICON = 'cross';
const CROSS_GREEN = '#2a7d52';
function crossColor(color: string, plate: string): string | undefined {
  const bytes = (hex: string): [number, number, number] => {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
  };
  const [r, g, b] = bytes(color);
  const [pr, pg, pb] = bytes(plate);
  const red = r >= 140 && g <= 0.6 * r && b <= 0.6 * r;
  const light = 0.2126 * pr + 0.7152 * pg + 0.0722 * pb >= 150;
  return red && light ? CROSS_GREEN : undefined;
}

/** A hash of a name for one decision, so each is made independently of the others. */
const draw = (key: string, axis: string): number => hashString(`${key}|${axis}`) >>> 0;
const chance = (key: string, axis: string, share: number): boolean =>
  draw(key, axis) % 1000 < share * 1000;

export function createSignNamer(
  looksDoc: unknown,
  glyphs: GlyphAtlasSet,
  catalog: BusinessCatalog,
  definitions: LandmarkDefinitions,
): SignNamer {
  const looks = validateSignLooks(looksDoc, new Set(catalog.profiles.map((p) => p.id)));
  const descriptors = new Set((looks.descriptors ?? []).map(fold));
  const iconRules = (looks.icons ?? [])
    // An icon no loaded atlas draws is never asked for.
    .filter((rule) => glyphs.icon(rule.icon) !== undefined)
    .map((rule) => {
      const words = (rule.words ?? []).map((word) =>
        UNSPACED.test(word) ? word.normalize('NFKC').toLowerCase() : fold(word),
      );
      return {
        icon: rule.icon,
        // Single words, phrases (ice cream) as word runs, and words of unspaced scripts.
        single: new Set(words.filter((word) => !word.includes(' ') && !UNSPACED.test(word))),
        phrases: words.filter((word) => word.includes(' ')).map((word) => ` ${word} `),
        inside: words.filter((word) => UNSPACED.test(word)),
        classes: new Set(rule.classes ?? []),
      };
    });

  /** The icon a name's words call for, else the one its class does. */
  const iconFor = (
    text: string,
    kind: string | undefined,
  ): { icon: string; by: 'word' | 'class' } | undefined => {
    const words = text
      .split(/[\s\-/,.:;()]+/u)
      .map(fold)
      .filter(Boolean);
    const run = ` ${words.join(' ')} `;
    const plain = text.normalize('NFKC').toLowerCase();
    for (const rule of iconRules)
      if (
        words.some((word) => rule.single.has(word)) ||
        rule.phrases.some((phrase) => run.includes(phrase)) ||
        rule.inside.some((word) => plain.includes(word))
      )
        return { icon: rule.icon, by: 'word' };
    if (kind !== undefined)
      for (const rule of iconRules)
        if (rule.classes.has(kind)) return { icon: rule.icon, by: 'class' };
    return undefined;
  };

  /** A name as its name and the descriptor words after or before it, when it has both. */
  const split = (text: string): { name: string; second: string; above: boolean } | undefined => {
    if (Array.from(text).length < SPLIT_LENGTH) return undefined;
    const words = text.split(' ');
    if (words.length < 2) return undefined;
    const folded = words.map(fold);
    const describes = (i: number): boolean => descriptors.has(folded[i] as string);
    const joins = (i: number): boolean =>
      JOINERS.has(folded[i] as string) || words[i] === '&' || words[i] === '+';
    const accept = (name: string[], second: string[], above: boolean) => {
      if (name.length === 0) return undefined;
      const raw = (above ? name[0] : name[name.length - 1]) as string;
      const edge = fold(raw);
      const letters = Array.from(name.join('')).filter((char) => /[\p{L}\p{N}]/u.test(char));
      const tag = second.join(' ');
      // Nor a name left ending on a joining word or sign (Takos & | Beer).
      return letters.length >= SPLIT_REMAINDER &&
        !DANGLING.has(edge) &&
        /[\p{L}\p{N}]/u.test(raw) &&
        Array.from(tag).length <= SPLIT_SECOND
        ? { name: name.join(' '), second: tag, above }
        : undefined;
    };
    // Descriptors at the end (Lee's | Kitchen, Joe's | Bar & Grill).
    let start = words.length;
    while (start > 0 && (describes(start - 1) || (joins(start - 1) && start < words.length)))
      start--;
    while (start < words.length && joins(start)) start++;
    if (start < words.length) {
      const taken = accept(words.slice(0, start), words.slice(start), false);
      if (taken !== undefined) return taken;
    }
    // Or at the start (Pizzeria | Pulcinella).
    let end = 0;
    while (end < words.length && (describes(end) || (joins(end) && end > 0))) end++;
    while (end > 0 && joins(end - 1)) end--;
    if (end > 0) return accept(words.slice(end), words.slice(0, end), true);
    return undefined;
  };

  /** One line's text in its case, or undefined when no face holds it. */
  const line = (text: string, how: SignLine): string | undefined => {
    const cased = applyCase(text, how.case);
    if (cased !== text && glyphs.faceFor(cased, how.font) !== undefined) return cased;
    return glyphs.faceFor(text, how.font) !== undefined ? text : undefined;
  };

  /** Set `text` in `look`, or undefined when no face holds it. */
  const set = (
    text: string,
    look: SignLook,
    extras?: {
      kind: string | undefined;
      key: string;
      family: SignFamily;
      storefront: SignageStorefront | undefined;
    },
  ): NamedSign | undefined => {
    const style = look.style ?? 'plate';
    const parts = look.second !== undefined ? split(text) : undefined;
    let shown = line(parts?.name ?? text, look);
    let second: StorefrontSign['second'];
    if (parts !== undefined && shown !== undefined && look.second !== undefined) {
      const tag = line(parts.second, look.second);
      if (tag !== undefined)
        second = {
          text: tag,
          ...(parts.above ? { above: true } : {}),
          ...(look.second.font !== undefined ? { font: look.second.font } : {}),
          ...(look.second.letterSpacing !== undefined
            ? { letterSpacing: look.second.letterSpacing }
            : {}),
          ...(look.secondInk !== undefined ? { ink: look.secondInk } : {}),
          ...(look.second.rules === true && style !== 'letters' ? { rules: true } : {}),
        };
    }
    // A name that cannot be set in two parts is set whole.
    if (second === undefined) shown = line(text, look);
    if (shown === undefined) return undefined;
    const sign: StorefrontSign = {
      text: shown,
      plate: look.plate,
      ink: look.ink,
      ...(look.stripe !== undefined ? { stripe: look.stripe } : {}),
      ...(look.font !== undefined ? { font: look.font } : {}),
      ...(look.letterSpacing !== undefined ? { letterSpacing: look.letterSpacing } : {}),
      ...(style !== 'plate' ? { style } : {}),
      ...(look.trim !== undefined ? { trim: look.trim } : {}),
      ...(second !== undefined ? { second } : {}),
    };
    if (extras !== undefined) {
      const { key, family } = extras;
      const found = iconFor(text, extras.kind);
      // Beside the name an icon takes the look's icon color; on a projecting sign, the letters'.
      const cross = found?.icon === CROSS_ICON;
      const iconInk = cross
        ? (crossColor(look.iconInk ?? look.ink, look.plate) ?? look.iconInk)
        : look.iconInk;
      const bladeInk = cross ? crossColor(look.ink, look.plate) : undefined;
      if (found !== undefined) {
        const share = (family.icons ?? 0.6) * (found.by === 'word' ? 1 : 0.5);
        if (chance(key, 'icon', share)) {
          // Mostly before the name; a short name may stand between a pair.
          const where = draw(key, 'icon-side') % 100;
          const side =
            where < 18 && Array.from(shown).length <= 12 ? 'both' : where < 34 ? 'right' : 'left';
          sign.icon = {
            name: found.icon,
            ...(side !== 'left' ? { side } : {}),
            ...(iconInk !== undefined ? { color: iconInk } : {}),
          };
        }
      }
      // A projecting sign carries the icon, or a name short enough to read on a small board; where
      // the region hangs tall ones, some run up the wall with the name set down them.
      const projecting = Math.min(1, (family.blades ?? 0) * (extras.storefront?.projecting ?? 1));
      if (chance(key, 'blade', projecting)) {
        if (chance(key, 'vertical', extras.storefront?.vertical ?? 0))
          sign.blade = {
            form: 'vertical',
            ...(bladeInk !== undefined && found?.icon === CROSS_ICON ? { color: bladeInk } : {}),
          };
        else if (found !== undefined)
          sign.blade = {
            icon: found.icon,
            ...(bladeInk !== undefined ? { color: bladeInk } : {}),
          };
        else if (Array.from(text).length <= BLADE_NAME && isLatinText(text)) sign.blade = {};
      }
    }
    const accent =
      look.accent ??
      (style === 'letters'
        ? look.plate
        : extras === undefined
          ? undefined
          : style === 'plate'
            ? look.plate
            : look.ink);
    return { sign, ...(accent !== undefined ? { accent } : {}) };
  };

  return {
    hash: hashJson({
      looks: looks as unknown as JsonValue,
      glyphs: glyphs.hash,
      catalog: catalog.hash,
    }),
    glyphs,
    looks,
    sign(poi, business, storefront) {
      const profile = business.profile;
      if (profile !== undefined) {
        const chain = looks.chains?.[profile.id];
        const look = chainLook(profile, definitions, chain?.look);
        // A branch matched by a name in another script shows that name (マクドナルド); otherwise
        // every branch shows the chain's one display name.
        const alias = business.matchedAlias;
        const local = alias !== undefined && !isLatinText(alias) ? alias : undefined;
        for (const text of [local, chain?.display, profile.aliases[0]])
          if (text !== undefined) {
            const sign = set(text, look);
            if (sign !== undefined) return sign;
          }
        return undefined;
      }
      const family = looks.families[business.category];
      if (family === undefined) return undefined;
      for (const raw of [poi.name, poi.nameLatin]) {
        const text = raw !== undefined ? cleanBusinessName(raw) : undefined;
        if (text === undefined) continue;
        const key = normalizeBusinessName(text);
        const styles = family.styles ?? ['plate'];
        const look: SignLook = {
          ...(family.palettes[draw(key, 'palette') % family.palettes.length] as SignLook),
          ...family.lettering[draw(key, 'lettering') % family.lettering.length],
          style: styles[draw(key, 'style') % styles.length] as NonNullable<SignLook['style']>,
        };
        const sign = set(text, look, { kind: poi.class, key, family, storefront });
        if (sign !== undefined) return sign;
      }
      return undefined;
    },
  };
}
