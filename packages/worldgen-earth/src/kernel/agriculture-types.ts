/** Compact agricultural recipes are independent of ecological scatter and building style.
 * Source crop observations select recipes before the regional mixture is consulted. Mixtures
 * describe plausible visual defaults, never a crop survey or a claim about annual rotation. */
import { z } from 'zod';

export interface AgricultureCrop {
  id: string;
  aliases: string[];
  model: string;
  variants?: string[];
  kind: 'annual' | 'orchard' | 'vineyard' | 'pasture' | 'fallow';
  /** Row spacing and along-row patch interval in meters. */
  spacing: number;
  interval: number;
  color: string;
  soil: string;
  ripe: string;
  /** Sowing month in the northern hemisphere; shifted six months in the south. */
  sowingMonth: number;
  growingMonths: number;
  /**
   * Grown in succession the year round, as a market garden's vegetables are: each field or plot
   * is at its own stage (just sown, growing, ready, cleared), whatever the month, instead of
   * following the crop's calendar.
   */
  continuous?: boolean;
}

/** Smallholdings: fields divided into plots, each with its own crop (see `AgricultureProfile`). */
export interface AgriculturePlots {
  /** Plot width across its rows, in meters. */
  width: number;
  /** Plot length along its rows, in meters. */
  length: number;
}

/**
 * The usual field where nobody has mapped one: farmland known only from a land-cover
 * classification is divided into fields about this size (see `inferredFields`).
 */
export interface AgricultureFields {
  /** Field width across its rows, in meters. */
  width: number;
  /** Field length along its rows, in meters. */
  length: number;
  /** Laid north and south, as surveyed townships are, instead of each neighborhood its own way. */
  compass?: boolean;
}

export interface AgricultureProfile {
  /** One crop is selected per field (or per plot), not independently for each plant. */
  crops: Array<{ crop: string; weight: number }>;
  /** Optional mixture for explicitly mapped permanent plantings. */
  orchards?: Array<{ crop: string; weight: number }>;
  /** Near-equatorial cultivation remains mature without an explicit source calendar. */
  tropical?: boolean;
  /**
   * The region's soil, between the rows and on bare ground, in place of each crop's own (a
   * generic light loam): dark volcanic andosols, red tropical clays.
   */
  soil?: string;
  /**
   * The region's own pasture and mown grass, in place of the crop's one color for the world:
   * Welsh grazing is not the Transvaal's.
   */
  pasture?: string;
  /**
   * Fields here are farmed as smallholdings: on the finest tiles each field is divided into plots
   * about this size, laid along the field's own edges, and each plot takes its own crop from
   * `crops` (and its own stage, for a `continuous` crop). The plots are a visual prior, never
   * surveyed parcels: the field's outline stays the map's.
   */
  plots?: AgriculturePlots;
  /** The region's usual field, for farmland no map outlines (`AGRICULTURE_FIELDS` by default). */
  fields?: AgricultureFields;
}

const id = z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const mixture = z.array(z.strictObject({ crop: id, weight: z.number().positive() })).min(1);
export const agricultureProfileSchema: z.ZodType<AgricultureProfile> = z.strictObject({
  crops: mixture,
  orchards: mixture.optional(),
  tropical: z.boolean().optional(),
  soil: color
    .optional()
    .describe("The region's soil between rows and on bare ground, in place of each crop's own."),
  pasture: color
    .optional()
    .describe("The color of the region's grazed and mown fields, in place of the crop's own."),
  plots: z
    .strictObject({
      width: z.number().min(4).max(500).describe('Plot width across its rows, in meters.'),
      length: z.number().min(4).max(1000).describe('Plot length along its rows, in meters.'),
    })
    .optional()
    .describe(
      'Smallholdings: on the finest tiles each field is divided into plots about this size, laid ' +
        "along the field's edges, each with its own crop from the mixture. A visual prior, not " +
        'surveyed parcels.',
    ),
  fields: z
    .strictObject({
      width: z.number().min(20).max(2000).describe('Field width across its rows, in meters.'),
      length: z.number().min(20).max(4000).describe('Field length along its rows, in meters.'),
      compass: z
        .boolean()
        .optional()
        .describe('Fields lie north and south, as in surveyed townships.'),
    })
    .optional()
    .describe(
      "The region's usual field. Farmland known only from a land-cover classification, with no " +
        'field mapped in it, is divided into fields about this size. A visual prior.',
    ),
});
export const agricultureCropSchema: z.ZodType<AgricultureCrop> = z.strictObject({
  id,
  aliases: z.array(z.string().min(1)).min(1),
  model: id,
  variants: z.array(id).min(1).optional(),
  kind: z.enum(['annual', 'orchard', 'vineyard', 'pasture', 'fallow']),
  spacing: z.number().min(0.25).max(30),
  interval: z.number().min(0.25).max(30),
  color,
  soil: color,
  ripe: color,
  sowingMonth: z.int().min(1).max(12),
  growingMonths: z.int().min(2).max(11),
  continuous: z
    .boolean()
    .optional()
    .describe(
      'Grown in succession the year round (market-garden vegetables): each field or plot is at ' +
        'its own stage, whatever the month.',
    ),
});
