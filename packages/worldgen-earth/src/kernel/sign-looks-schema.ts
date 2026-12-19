import {
  getSchema,
  type JsonValue,
  parseIgnoringUnknownKeys,
  registerSchema,
} from '@bendyline/molen-schema';
import type { StorefrontSignStyle } from '@bendyline/molen-worldgen/kernel';
import { z } from 'zod';
import { BUSINESS_CATEGORIES, type BusinessCategory } from './business-catalog-schema';

/**
 * `upper` capitalizes a name; `title` sets a name mapped all in capitals with only its initials
 * capital (PHO BAC as Pho Bac), for faces that do not read in capitals; default as mapped.
 */
export type SignCase = 'as-is' | 'upper' | 'title';

/** A sign's colors. */
export interface SignPalette {
  plate: string;
  ink: string;
  /** Accent band along the lower edge of a `plate` or `cabinet`. */
  stripe?: string;
  /**
   * The line of a `framed` board, the case of a `cabinet`, the shadow behind mounted `letters`.
   * Default the letter color for a frame, otherwise a dark shade of the plate.
   */
  trim?: string;
  /**
   * The storefront's fascia, canopy and pilasters. Default the plate color where the sign is a
   * flat `plate` or mounted `letters`, so sign and band read as one, and the letter color behind
   * a board with a shape of its own (`framed`, `cabinet`, `pill`).
   */
  accent?: string;
  /** Icon color; default the letter color. */
  iconInk?: string;
  /** Second line color; default the letter color. */
  secondInk?: string;
}

/** How a line of a sign is lettered. */
export interface SignLine {
  /** A glyph atlas role (`bold`, `serif`, `script`, …) or face id; default the default face. */
  font?: string;
  case?: SignCase;
  /** Extra advance between letters, em. */
  letterSpacing?: number;
}

/** A sign's lettering: the name, and how a descriptor split from it is set. */
export interface SignLettering extends SignLine {
  /**
   * With this, a name that ends or begins with descriptor words (the document's `descriptors`)
   * is set on two lines: the name large, the descriptor small under or over it, optionally
   * between thin rules. Without it, or for a name with no descriptor, the name stays whole.
   */
  second?: SignLine & { rules?: boolean };
}

/**
 * How a sign sets a name: colors, lettering and build. Never a mark, emblem or brand typeface: a
 * look gives a place the colors of its real counterpart, and the name is always set in the host's
 * own faces.
 */
export interface SignLook extends SignPalette, SignLettering {
  /** How the sign is built; default `plate`. */
  style?: StorefrontSignStyle;
}

/**
 * The looks of a category's named places. A place takes one palette, one lettering and one style,
 * each by its own hash of the place's normalized name: every branch of a local chain the catalog
 * does not know matches the others, and the three lists multiply into far more looks than any
 * one list holds.
 */
export interface SignFamily {
  palettes: SignPalette[];
  lettering: SignLettering[];
  /** Styles to draw from; list one more than once to favor it. Default every sign a `plate`. */
  styles?: StorefrontSignStyle[];
  /**
   * Share of the places an icon rule matches by name that show the icon beside the name
   * (default 0.6); a place matched only by its class shows one half as often.
   */
  icons?: number;
  /** Share of places that also hang a projecting sign (default 0). */
  blades?: number;
}

/**
 * When a sign shows a pictogram: a word of the place's name (compared without case or accents,
 * whole words only; a word in a script written without spaces matches anywhere in the name), or,
 * failing every rule's words, the place's mapped class.
 */
export interface SignIconRule {
  /** An icon of the glyph atlas set. */
  icon: string;
  words?: string[];
  classes?: string[];
}

export interface SignLooksDoc {
  /** @3 adds the `marquee` style and the casino, hotel, nightlife and theatre families. */
  format: 'molen/sign-looks@3' | 'molen/sign-looks@2';
  version: number;
  /** Looks for named places by category. */
  families: Partial<Record<BusinessCategory, SignFamily>>;
  /** Icon rules, most specific first: the first whose words match wins, then the first by class. */
  icons?: SignIconRule[];
  /**
   * Words that describe a place rather than name it (`kitchen`, `burgers`, `pizzeria`), lower
   * case and without accents: what a lettering's `second` line sets apart.
   */
  descriptors?: string[];
  /**
   * Catalog identities (business-catalog profile ids). A chain's look starts from its descriptor
   * sign's palette (plate = background, letters = foreground, band = mark); `look` overrides any
   * of it and `display` the name shown (default the profile's first alias, or a non-Latin alias
   * the map matched, such as マクドナルド). A chain shows no icon.
   */
  chains?: Record<string, { display?: string; look?: Partial<SignLook> }>;
}

const COLOR = /^#[0-9a-fA-F]{6}$/;
const color = z.string().regex(COLOR);
const STYLES = [
  'plate',
  'framed',
  'cabinet',
  'pill',
  'letters',
  'marquee',
] as const satisfies readonly StorefrontSignStyle[];
const paletteFields = {
  plate: color,
  ink: color,
  stripe: color.optional(),
  trim: color.optional(),
  accent: color.optional(),
  iconInk: color.optional(),
  secondInk: color.optional(),
};
const lineFields = {
  font: z.string().min(1).max(100).optional(),
  case: z.enum(['as-is', 'upper', 'title']).optional(),
  letterSpacing: z.number().min(-0.1).max(0.5).optional(),
};
const letteringFields = {
  ...lineFields,
  second: z.strictObject({ ...lineFields, rules: z.boolean().optional() }).optional(),
};
const lookFields = { ...paletteFields, ...letteringFields, style: z.enum(STYLES).optional() };
const share = z.number().min(0).max(1);
const familySchema = z.strictObject({
  palettes: z.array(z.strictObject(paletteFields)).min(1).max(64),
  lettering: z.array(z.strictObject(letteringFields)).min(1).max(64),
  styles: z.array(z.enum(STYLES)).min(1).max(32).optional(),
  icons: share.optional(),
  blades: share.optional(),
});
const word = z
  .string()
  .min(1)
  .max(40)
  .refine(
    (value) => value === value.toLowerCase().normalize('NFC') && value.trim() === value,
    'words are lower case, without spaces at either end',
  );
const CATEGORIES = BUSINESS_CATEGORIES as [BusinessCategory, ...BusinessCategory[]];

const signLooksSchema: z.ZodType<SignLooksDoc> = z.strictObject({
  format: z.enum(['molen/sign-looks@3', 'molen/sign-looks@2']),
  version: z.int().positive(),
  families: z.partialRecord(z.enum(CATEGORIES), familySchema),
  icons: z
    .array(
      z.strictObject({
        icon: z
          .string()
          .regex(/^[a-z0-9][a-z0-9_-]*$/)
          .max(40),
        words: z.array(word).max(200).optional(),
        classes: z.array(z.string().min(1).max(60)).max(60).optional(),
      }),
    )
    .max(200)
    .optional(),
  descriptors: z.array(word).max(1000).optional(),
  chains: z
    .record(
      z.string().min(1),
      z.strictObject({
        display: z.string().min(1).max(48).optional(),
        look: z.strictObject(lookFields).partial().optional(),
      }),
    )
    .optional(),
}) as z.ZodType<SignLooksDoc>;

/** Validate a sign looks document; `chains` must name identities `profiles` knows. */
export function validateSignLooks(data: unknown, profiles: ReadonlySet<string>): SignLooksDoc {
  const doc = parseIgnoringUnknownKeys(signLooksSchema, data);
  for (const id of Object.keys(doc.chains ?? {}))
    if (!profiles.has(id)) throw new Error(`Sign looks name unknown business identity: ${id}`);
  return doc;
}

// Documentation example only; the looks are content (the molen.earth pack).
const EXAMPLE: SignLooksDoc = {
  format: 'molen/sign-looks@3',
  version: 1,
  families: {
    cafe: {
      palettes: [
        { plate: '#4c4036', ink: '#f3e4c7' },
        { plate: '#efe9df', ink: '#1f5a46', stripe: '#1f5a46' },
      ],
      lettering: [
        { font: 'serif' },
        {
          font: 'script',
          case: 'title',
          second: { font: 'sans', case: 'upper', letterSpacing: 0.12, rules: true },
        },
      ],
      styles: ['plate', 'plate', 'framed', 'letters'],
      icons: 0.6,
      blades: 0.25,
    },
  },
  icons: [{ icon: 'cup', words: ['coffee', 'espresso', 'café'], classes: ['cafe'] }],
  descriptors: ['coffee', 'cafe', 'roasters'],
  chains: { neighborhood_grocery: { look: { plate: '#bc2530', ink: '#ffffff' } } },
};

export function registerSignLooksSchema(): void {
  if (getSchema('sign-looks')) return;
  registerSchema('sign-looks', signLooksSchema, {
    id: 'molen/sign-looks@3',
    title: 'Storefront sign looks',
    description:
      'Palettes, lettering and styles for signs that show mapped place names, the icons their words call for, and the descriptor words a second line sets apart.',
    examples: [EXAMPLE as unknown as JsonValue],
    docsRef: 'guide/recognizable-places.md',
  });
}
