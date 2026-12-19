import {
  getSchema,
  type JsonValue,
  parseIgnoringUnknownKeys,
  registerSchema,
} from '@bendyline/molen-schema';
import type { BoardMount } from '@bendyline/molen-worldgen/kernel';
import { z } from 'zod';

/**
 * Where signs go and what free-standing ones show, by region: a document of profiles, bound to
 * the architectural regions (the world atlas's ids) and to small areas whose rules differ from
 * the country around them. Every number in a profile is a share or a count a reader can check
 * against the profile's sources.
 */
export interface SignageDoc {
  /** @2 adds each profile's `night`; @1 documents still read. */
  format: 'molen/signage@2' | 'molen/signage@1';
  version: number;
  profiles: Record<string, SignageProfile>;
  /** Architectural region ids (the world atlas's) to profile ids. */
  bindings: Record<string, string>;
  /** The profile wherever no area or binding names one. */
  default: string;
  /** Areas whose rules differ from the region round them, highest priority first to win. */
  areas?: SignageArea[];
  /** Telephone ranges set aside for fiction, by id. */
  phones?: Record<string, SignagePhone>;
  /** What a board for an unnamed advertiser says, by language (`en` the fallback). */
  copy?: Record<string, SignageCopy[]>;
  /** What an empty board says, by language (`en` the fallback). */
  vacant?: Record<string, SignageLine>;
}

export interface SignageProfile {
  title: string;
  /** What the profile models, and how its numbers were chosen. */
  notes: string;
  /** Pages the profile's rules and forms come from. */
  sources: string[];
  storefront?: SignageStorefront;
  roadside?: SignageRoadside;
  content?: SignageContent;
  night?: SignageNight;
}

/**
 * How a profile's signs light after dark, as shares; each omitted share keeps the engine's
 * default (worldgen `sign-night.ts`, worldgen-earth `roadside-boards.ts`).
 */
export interface SignageNight {
  /** Share of names in mounted letters that are neon tubes (default 0.35). */
  neon?: number;
  /** Share of neon signs that blink or pulse (default 0.1). */
  animated?: number;
  /** Share of roadside bulletins that are digital screens (default 0.2). */
  digital?: number;
}

export interface SignageStorefront {
  /** Multiplies a sign look family's share of projecting signs (default 1; 0 for none). */
  projecting?: number;
  /** Share of projecting signs that are tall boards up the wall, the name set down them. */
  vertical?: number;
  /** Bays an edge holds before its other storefronts stack (default every one a bay). */
  baysPerEdge?: number;
  /** Storefronts past the bays hang their names in a column up the wall. */
  stack?: boolean;
  /** Share of shop buildings with a free side wall facing a street that carry a sign on it. */
  wall?: number;
  /** Share of flat-roofed shop buildings that carry a sign on the roof. */
  roof?: number;
}

/** Roads a board stands by: motorways and expressways, trunk, primary and secondary roads, streets. */
export type SignageRoad = 'motorway' | 'trunk' | 'primary' | 'secondary' | 'street';

export interface SignageBoardKind {
  /** The kind's name, for identities and review (`bulletin`, `poster`). */
  id: string;
  mount: BoardMount;
  /** The panel's width and height, and its lower edge's height above the ground, meters. */
  width: number;
  height: number;
  clearance: number;
  roads: SignageRoad[];
  /** How many stand along a kilometer of such road, both sides together. */
  perKm: number;
  /** Land it stands on, as the place's land labels name it; default any but homes and parks. */
  contexts?: string[];
  /** From the carriageway's edge to the structure, meters. */
  setback: number;
  /** The structure's color. */
  frame: string;
  /**
   * How it stands to its road. `traffic`: across it, back to back, each face looking along the
   * road at the traffic coming and turned a little toward it, as roadside boards stand where
   * drivers read them. `road`: square to the road, one face to it, as a poster on a town street
   * stands against a wall or fence. Default `traffic` for a pole, `road` on posts; a stand or
   * pylon stands across the pavement, a face each way along it, unless this is given.
   */
  facing?: 'road' | 'traffic';
}

export interface SignageRoadside {
  boards: SignageBoardKind[];
  /** Share of free-standing shops by a main road that have their own pole sign at it. */
  pylons?: number;
}

/** What a free-standing board shows, as weights (any scale), and how it writes. */
export interface SignageContent {
  /** A mapped business nearby: its name in its own look, its street and the way to it. */
  place?: number;
  /** An invented advertiser (the advertisers document). */
  invented?: number;
  /** A generic offer with no name (the document's `copy`). */
  service?: number;
  vacant?: number;
  /** A picture alone. */
  abstract?: number;
  /** Copy language: a key of `copy`, `vacant` and the slogans; default `en`. */
  language?: string;
  /** Fictional telephone numbers: a key of the document's `phones`. Without it, no numbers. */
  phone?: string;
  /** How directions give distance: meters, feet and miles, or yards and miles. */
  units?: 'metric' | 'imperial' | 'yards';
}

export interface SignageArea {
  id: string;
  title: string;
  profile: string;
  /** Higher wins where areas overlap. */
  priority: number;
  /** [minLon, minLat, maxLon, maxLat] in degrees; the area alone, without polygons. */
  bbox?: [number, number, number, number];
  /** Outer rings in degrees (lon, lat), no holes. */
  polygons?: Array<Array<[number, number]>>;
  /** Where the rule this area follows is set out. */
  source: string;
}

export interface SignagePhone {
  title: string;
  /** As written, each `#` a digit drawn by the board (`555-01##`). */
  pattern: string;
  /** The regulator's page that sets the range aside for fiction. */
  source: string;
}

export interface SignageLine {
  text: string;
  second?: string;
}

/** A board for an unnamed advertiser: an offer with no proper noun. */
export interface SignageCopy extends SignageLine {
  icon?: string;
  /** Show a fictional telephone number in the foot strip. */
  phone?: boolean;
}

/** Invented advertisers: every name is a fiction built from the owner's own marks. */
export interface AdvertisersDoc {
  format: 'molen/advertisers@1';
  version: number;
  /** Whose the names are, and why none is a real business. */
  notes: string;
  advertisers: Advertiser[];
}

export interface Advertiser {
  name: string;
  /** A pictogram of the glyph atlas set. */
  icon?: string;
  plate: string;
  ink: string;
  accent?: string;
  /** A glyph atlas role or face id. */
  font?: string;
  /** Lines it advertises with, by language (`en` the fallback). */
  slogans: Record<string, string[]>;
  /** Show a fictional telephone number where the place has a range for one. */
  phone?: boolean;
}

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const share = z.number().min(0).max(1);
const url = z.string().regex(/^https:\/\/\S+$/);
const icon = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]*$/)
  .max(40);
const lonLat = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);
const line = z.strictObject({
  text: z.string().min(1).max(48),
  second: z.string().min(1).max(48).optional(),
});

const profileSchema = z.strictObject({
  title: z.string().min(1).max(100),
  notes: z.string().min(1).max(4000),
  sources: z.array(url).max(20),
  storefront: z
    .strictObject({
      projecting: z.number().min(0).max(4).optional(),
      vertical: share.optional(),
      baysPerEdge: z.int().min(1).max(12).optional(),
      stack: z.boolean().optional(),
      wall: share.optional(),
      roof: share.optional(),
    })
    .optional(),
  roadside: z
    .strictObject({
      boards: z
        .array(
          z.strictObject({
            id: z.string().regex(/^[a-z0-9][a-z0-9_-]*$/),
            mount: z.enum(['pole', 'posts', 'pylon', 'stand']),
            width: z.number().positive().max(40),
            height: z.number().positive().max(20),
            clearance: z.number().nonnegative().max(30),
            roads: z.array(z.enum(['motorway', 'trunk', 'primary', 'secondary', 'street'])).min(1),
            perKm: z.number().nonnegative().max(40),
            contexts: z.array(z.string().min(1)).max(20).optional(),
            setback: z.number().nonnegative().max(60),
            frame: color,
            facing: z.enum(['road', 'traffic']).optional(),
          }),
        )
        .max(8),
      pylons: share.optional(),
    })
    .optional(),
  content: z
    .strictObject({
      place: z.number().nonnegative().optional(),
      invented: z.number().nonnegative().optional(),
      service: z.number().nonnegative().optional(),
      vacant: z.number().nonnegative().optional(),
      abstract: z.number().nonnegative().optional(),
      language: z
        .string()
        .regex(/^[a-z]{2}$/)
        .optional(),
      phone: z.string().min(1).optional(),
      units: z.enum(['metric', 'imperial', 'yards']).optional(),
    })
    .optional(),
  night: z
    .strictObject({
      neon: share.optional(),
      animated: share.optional(),
      digital: share.optional(),
    })
    .optional(),
});

const signageSchema: z.ZodType<SignageDoc> = z.strictObject({
  format: z.enum(['molen/signage@2', 'molen/signage@1']),
  version: z.int().positive(),
  profiles: z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), profileSchema),
  bindings: z.record(z.string().min(1), z.string().min(1)),
  default: z.string().min(1),
  areas: z
    .array(
      z
        .strictObject({
          id: z.string().regex(/^[a-z][a-z0-9_.-]*$/),
          title: z.string().min(1).max(100),
          profile: z.string().min(1),
          priority: z.int().min(0).max(100),
          bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
          polygons: z.array(z.array(lonLat).min(3)).max(16).optional(),
          source: url,
        })
        .refine((area) => area.bbox !== undefined || area.polygons !== undefined, {
          message: 'an area needs a bbox or polygons',
        }),
    )
    .max(64)
    .optional(),
  phones: z
    .record(
      z.string().min(1),
      z.strictObject({
        title: z.string().min(1).max(100),
        pattern: z.string().regex(/^[0-9 +()#-]*#[0-9 +()#-]*$/),
        source: url,
      }),
    )
    .optional(),
  copy: z
    .record(
      z.string().regex(/^[a-z]{2}$/),
      z
        .array(line.extend({ icon: icon.optional(), phone: z.boolean().optional() }).strict())
        .max(200),
    )
    .optional(),
  vacant: z.record(z.string().regex(/^[a-z]{2}$/), line).optional(),
}) as z.ZodType<SignageDoc>;

const advertisersSchema: z.ZodType<AdvertisersDoc> = z.strictObject({
  format: z.literal('molen/advertisers@1'),
  version: z.int().positive(),
  notes: z.string().min(1).max(4000),
  advertisers: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(40),
        icon: icon.optional(),
        plate: color,
        ink: color,
        accent: color.optional(),
        font: z.string().min(1).max(100).optional(),
        slogans: z.record(
          z.string().regex(/^[a-z]{2}$/),
          z.array(z.string().min(1).max(48)).min(1).max(12),
        ),
        phone: z.boolean().optional(),
      }),
    )
    .max(200),
}) as z.ZodType<AdvertisersDoc>;

/** Validate a signage document: every profile it names exists, and every phone and language. */
export function validateSignage(data: unknown): SignageDoc {
  const doc = parseIgnoringUnknownKeys(signageSchema, data);
  const known = (id: string, where: string): void => {
    if (!Object.hasOwn(doc.profiles, id))
      throw new Error(`Signage ${where} names unknown profile: ${id}`);
  };
  known(doc.default, 'default');
  for (const [region, profile] of Object.entries(doc.bindings)) known(profile, `binding ${region}`);
  for (const area of doc.areas ?? []) known(area.profile, `area ${area.id}`);
  for (const [id, profile] of Object.entries(doc.profiles)) {
    const phone = profile.content?.phone;
    if (phone !== undefined && !Object.hasOwn(doc.phones ?? {}, phone))
      throw new Error(`Signage profile ${id} names unknown phone range: ${phone}`);
  }
  return doc;
}

/** Validate an advertisers document. */
export function validateAdvertisers(data: unknown): AdvertisersDoc {
  return parseIgnoringUnknownKeys(advertisersSchema, data);
}

// Documentation examples only; the documents are content (the molen.earth pack).
const EXAMPLE: SignageDoc = {
  format: 'molen/signage@2',
  version: 1,
  profiles: {
    neutral: {
      title: 'Neutral',
      notes: 'One sign a storefront, and a poster board now and then by a main road.',
      sources: [],
      roadside: {
        boards: [
          {
            id: 'poster',
            mount: 'posts',
            width: 6,
            height: 3,
            clearance: 2.2,
            roads: ['primary', 'secondary'],
            perKm: 0.5,
            setback: 4,
            frame: '#4a4f55',
          },
        ],
      },
      content: { place: 1, service: 1, vacant: 1 },
    },
  },
  bindings: {},
  default: 'neutral',
  copy: { en: [{ text: 'FRESH BREAD DAILY', icon: 'bread' }] },
  vacant: { en: { text: 'YOUR AD HERE' } },
};
const ADVERTISERS_EXAMPLE: AdvertisersDoc = {
  format: 'molen/advertisers@1',
  version: 1,
  notes: 'Invented advertisers named from the publisher’s own marks.',
  advertisers: [
    {
      name: 'Example Cola',
      icon: 'bottle',
      plate: '#b8312f',
      ink: '#ffffff',
      slogans: { en: ['Ice cold'] },
    },
  ],
};

export function registerSignageSchemas(): void {
  if (getSchema('signage') === undefined)
    registerSchema('signage', signageSchema, {
      id: 'molen/signage@2',
      title: 'Regional signage',
      description:
        'Where signs go and what free-standing ones show, by region: storefront sign forms, roadside boards, board content, fictional telephone ranges.',
      examples: [EXAMPLE as unknown as JsonValue],
      docsRef: 'guide/recognizable-places.md',
    });
  if (getSchema('advertisers') === undefined)
    registerSchema('advertisers', advertisersSchema, {
      id: 'molen/advertisers@1',
      title: 'Invented advertisers',
      description: 'Fictional advertisers, their colors and slogans, for free-standing boards.',
      examples: [ADVERTISERS_EXAMPLE as unknown as JsonValue],
      docsRef: 'guide/recognizable-places.md',
    });
}
